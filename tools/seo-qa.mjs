import { fetchWithRetry } from "./production-fetch.mjs";
import { existsSync, readFileSync, readdirSync, statSync } from "node:fs";
import { basename, dirname, join, normalize, relative, resolve, sep } from "node:path";
import { fileURLToPath } from "node:url";
import { findExpiredOperationalNotices, findPastPlannedOpenings, findPastStaySamples, findReviewDueDates, findYearlessOperationalNotices } from "./content-freshness.mjs";

const rootDir = process.env.SEO_QA_ROOT ? resolve(process.env.SEO_QA_ROOT) : fileURLToPath(new URL("../", import.meta.url)); // SEO_QA_ROOT: test fixtures only
const siteDir = join(rootDir, "site");
const sitemapPath = join(siteDir, "sitemap.xml");
const productionFlag = process.argv.includes("--production");
const thresholdArg = process.argv.find((arg) => arg.startsWith("--min-words="));
const minWords = Number(thresholdArg?.split("=")[1] ?? process.env.MIN_WORDS ?? 900);
const siteOrigin = "https://familytripwise.com";
const LOOKAHEAD_DAYS = 7;

const errors = [];
const warnings = [];

function walkHtml(dir) {
  return readdirSync(dir)
    .flatMap((entry) => {
      const path = join(dir, entry);
      const stats = statSync(path);
      if (stats.isDirectory()) return walkHtml(path);
      return path.endsWith(".html") ? [path] : [];
    })
    .sort();
}

function toSitePath(filePath) {
  const rel = relative(siteDir, filePath).split(sep).join("/");
  return rel === "index.html" ? "/" : `/${rel}`;
}

function localFileForUrl(url) {
  const parsed = new URL(url);
  let pathname = decodeURIComponent(parsed.pathname);
  if (pathname.endsWith("/")) pathname = `${pathname}index.html`;
  return join(siteDir, pathname.replace(/^\//, ""));
}

function stripHtml(html) {
  return html
    .replace(/<script\b[\s\S]*?<\/script>/gi, " ")
    .replace(/<style\b[\s\S]*?<\/style>/gi, " ")
    .replace(/<[^>]+>/g, " ")
    .replace(/&[a-z0-9#]+;/gi, " ");
}

function wordCount(html) {
  const text = stripHtml(html);
  return (text.match(/[A-Za-z0-9]+(?:[-'][A-Za-z0-9]+)?/g) ?? []).length;
}

function extractAttributes(html, attr) {
  const pattern = new RegExp(`\\b${attr}\\s*=\\s*["']([^"']+)["']`, "gi");
  return [...html.matchAll(pattern)].map((match) => match[1]);
}

function extractJsonLd(html) {
  const pattern = /<script\b[^>]*type=["']application\/ld\+json["'][^>]*>([\s\S]*?)<\/script>/gi;
  return [...html.matchAll(pattern)].map((match) => match[1].trim());
}

function extractSitemapUrls() {
  const sitemap = readFileSync(sitemapPath, "utf8");
  return [...sitemap.matchAll(/<loc>([^<]+)<\/loc>/g)].map((match) => match[1].trim());
}

function isLocalRelativeLink(value) {
  if (
    !value ||
    value.startsWith("#") ||
    value.startsWith("mailto:") ||
    value.startsWith("tel:") ||
    value.startsWith("javascript:")
  ) {
    return false;
  }
  if (/^[a-z][a-z0-9+.-]*:/i.test(value)) return false;
  return true;
}

function resolveLocalLink(fromFile, href) {
  const withoutHash = href.split("#")[0].split("?")[0];
  if (!withoutHash) return null;
  const resolved = normalize(resolve(dirname(fromFile), withoutHash));
  if (!resolved.startsWith(siteDir)) {
    return { path: resolved, outsideSite: true };
  }
  const target = withoutHash.endsWith("/") ? join(resolved, "index.html") : resolved;
  return { path: target, outsideSite: false };
}

async function checkProduction(urls) {
  for (const url of urls) {
    try {
      const response = await fetchWithRetry(url, { method: "HEAD", redirect: "manual" });
      if (response.status !== 200) {
        errors.push(`Production URL returned ${response.status}: ${url}`);
      }
    } catch (error) {
      errors.push(`Production URL check failed for ${url}: ${error.message}`);
    }
  }
}

const htmlFiles = walkHtml(siteDir);
const sitemapUrls = extractSitemapUrls();
const sitemapSitePaths = new Set(sitemapUrls.map((url) => new URL(url).pathname));
const sitemapFiles = new Set(sitemapUrls.map((url) => localFileForUrl(url)));

for (const url of sitemapUrls) {
  const parsed = new URL(url);
  if (parsed.origin !== siteOrigin) {
    errors.push(`Sitemap URL has unexpected origin: ${url}`);
  }
  const filePath = localFileForUrl(url);
  if (!existsSync(filePath)) {
    errors.push(`Sitemap URL does not map to a local HTML file: ${url} -> ${relative(rootDir, filePath)}`);
  }
}

const downloadsDir = join(siteDir, "downloads");
for (const entry of existsSync(downloadsDir) ? readdirSync(downloadsDir) : []) {
  if (!/\.(?:csv|txt)$/i.test(entry)) continue;
  for (const excerpt of findReviewDueDates(readFileSync(join(downloadsDir, entry), "utf8"))) {
    errors.push(`site/downloads/${entry} shows a forward review/recheck date: ${excerpt}`);
  }
  for (const line of readFileSync(join(downloadsDir, entry), "utf8").split(/\r?\n/)) {
    for (const sample of findPastStaySamples(`<p>${line.replaceAll("<", " ")}</p>`)) {
      errors.push(`site/downloads/${entry} has a past-stay sample without "older observation; dates passed": ${sample}`);
    }
  }
}

for (const filePath of htmlFiles) {
  const html = readFileSync(filePath, "utf8");
  const rel = relative(rootDir, filePath);

  for (const notice of findExpiredOperationalNotices(html)) {
    errors.push(`${rel} has an expired operational notice ending ${notice.endDate}: ${notice.excerpt}`);
  }
  for (const excerpt of findReviewDueDates(html)) {
    errors.push(`${rel} shows a forward review/recheck date; state the observation date instead: ${excerpt}`);
  }
  for (const sample of findPastStaySamples(html)) {
    errors.push(`${rel} shows a past-stay price sample without "older observation; dates passed": ${sample}`);
  }
  // Early warning: text that is fine today but will fail this QA (and so block every deploy) within the next
  // LOOKAHEAD_DAYS. A false positive or a real expiry can then be fixed before it blocks releases.
  const soon = new Date(Date.now() + LOOKAHEAD_DAYS * 86400000);
  const nowKeys = new Set(findExpiredOperationalNotices(html).map((notice) => notice.excerpt));
  for (const notice of findExpiredOperationalNotices(html, { now: soon })) {
    if (!nowKeys.has(notice.excerpt)) warnings.push(`${rel} will fail QA within ${LOOKAHEAD_DAYS} days (notice ends ${notice.endDate}); refresh it or fix the detector: ${notice.excerpt}`);
  }
  const nowSamples = new Set(findPastStaySamples(html));
  for (const sample of findPastStaySamples(html, { now: soon })) {
    if (!nowSamples.has(sample)) warnings.push(`${rel} will fail QA within ${LOOKAHEAD_DAYS} days (price sample stay dates pass): ${sample}`);
  }
  for (const opening of findPastPlannedOpenings(html)) {
    errors.push(`${rel} shows a planned opening date that has passed (${opening.date}); re-read the source and say what happened: ${opening.excerpt}`);
  }
  const nowOpenings = new Set(findPastPlannedOpenings(html).map((opening) => opening.excerpt));
  for (const opening of findPastPlannedOpenings(html, { now: soon })) {
    if (!nowOpenings.has(opening.excerpt)) warnings.push(`${rel} will fail QA within ${LOOKAHEAD_DAYS} days (planned opening ${opening.date} passes): ${opening.excerpt}`);
  }
  for (const notice of findYearlessOperationalNotices(html)) {
    warnings.push(`${rel} needs operational date review (year missing; expiry UNKNOWN) for ${notice.dateText}: ${notice.excerpt}`);
  }

  for (const href of extractAttributes(html, "href")) {
    if (!isLocalRelativeLink(href)) continue;
    const target = resolveLocalLink(filePath, href);
    if (!target) continue;
    if (target.outsideSite) {
      errors.push(`${rel} links outside site with a relative href: ${href}`);
      continue;
    }
    if (!existsSync(target.path)) {
      errors.push(`${rel} has unresolved internal link: ${href}`);
    }
  }

  // Rhea picks 2026-12-07 row 3: Google truncates snippets past ~160 characters. Generators aim for 155
  // (tools/page-generation/meta-description.mjs); redirect stubs and noindex pages are skipped.
  if (!/<meta\s+name=["']robots["'][^>]*noindex/i.test(html) && !/http-equiv=["']refresh/i.test(html)) {
    const meta = html.match(/<meta\s+name="description"\s+content="([^"]*)"/i)?.[1];
    const text = meta && meta.replace(/&quot;/g, '"').replace(/&#39;/g, "'").replace(/&lt;/g, "<").replace(/&gt;/g, ">").replace(/&amp;/g, "&");
    if (text && [...text].length > 160) errors.push(`${rel} meta description is ${[...text].length} characters (max 160; aim for 155, answer first)`);
  }

  extractJsonLd(html).forEach((json, index) => {
    try {
      JSON.parse(json);
    } catch (error) {
      errors.push(`${rel} has invalid JSON-LD block ${index + 1}: ${error.message}`);
    }
  });

  if (sitemapFiles.has(filePath)) {
    const count = wordCount(html);
    if (count < minWords) {
      warnings.push(`${rel} is in sitemap with ${count} words below min ${minWords}; review for thin-page risk.`);
    }
  } else if (basename(filePath).startsWith("san-diego")) {
    const hasNoindex = /<meta\s+name=["']robots["'][^>]*content=["'][^"']*noindex/i.test(html);
    if (!hasNoindex) {
      warnings.push(`${rel} is outside the sitemap and looks like a legacy San Diego shim; review redirect or noindex, follow.`);
    }
  }
}

if (productionFlag) {
  await checkProduction(sitemapUrls);
}

console.log("Family Tripwise static SEO QA");
console.log(`- Sitemap URLs checked locally: ${sitemapUrls.length}`);
console.log(`- HTML files checked: ${htmlFiles.length}`);
console.log(`- Word-count warning threshold: ${minWords}`);
console.log(`- Production checks: ${productionFlag ? "enabled" : "skipped (use --production)"}`);
console.log("");
console.log(`Errors: ${errors.length}`);
errors.forEach((error) => console.log(`  ERROR ${error}`));
console.log(`Warnings: ${warnings.length}`);
warnings.forEach((warning) => console.log(`  WARN ${warning}`));

if (errors.length > 0) {
  process.exitCode = 1;
}
