#!/usr/bin/env node
// Weekly ranked page audit (QUEUE G13 step 1; docs/plan/quality-program-2026-12.md §1).
// Read-only over site/: one score per sitemap page from code-checkable signals, joined to the
// newest public GSC page summary (ops/gsc-snapshots/*.json), ranked so the operator works the
// highest-impression, lowest-scoring pages first. Review agents still run only on pages it changes.
//
//   node tools/page-audit.mjs              print the ranked top 25
//   node tools/page-audit.mjs --write      also write ops/page-quality/<ET date>-audit.json and -audit.md
//   node tools/page-audit.mjs --json       print the full report as JSON
//
// Signals are heuristics, not verdicts: "fact dates" are dates written next to checked/read/
// observed/verified/updated/as of in the visible text; phone page height needs a browser and is
// not measured here (tools/browser-check.mjs).

import { existsSync, readdirSync, readFileSync, writeFileSync } from "node:fs";
import { dirname, join, resolve } from "node:path";
import { fileURLToPath } from "node:url";
import { SITE_DIR, ORIGIN, CHECKS, aboveFold, auditSite, localFile, sitemapPages, stripTags } from "./site-quality.mjs";

const ROOT = resolve(dirname(fileURLToPath(import.meta.url)), "..");
const GSC_DIR = join(ROOT, "ops", "gsc-snapshots");
const OUT_DIR = join(ROOT, "ops", "page-quality");

const MONTHS = ["january", "february", "march", "april", "may", "june", "july", "august", "september", "october", "november", "december"];
const MON_RE = "Jan(?:uary)?|Feb(?:ruary)?|Mar(?:ch)?|Apr(?:il)?|May|June?|July?|Aug(?:ust)?|Sep(?:t(?:ember)?)?|Oct(?:ober)?|Nov(?:ember)?|Dec(?:ember)?";
const FACT_DATE_RE = new RegExp(
  `\\b(?:checked|read|observed|verified|updated|as of|re-read|seen)\\b[^.;|]{0,40}?\\b(?:(${MON_RE})\\.? (\\d{1,2})(?!\\d)(?:st|nd|rd|th)?(?:,? (\\d{4}))?|(\\d{4})-(\\d{2})-(\\d{2}))`,
  "gi",
);
const RAW_COLOR_RE = /#[0-9a-f]{3,8}\b|\brgba?\(/gi;
const RAW_SIZE_RE = /font-size\s*:\s*[\d.]+(?:px|rem|em)/gi;

export function monthIndex(name) {
  const n = name.toLowerCase().replace(/\.$/, "");
  return MONTHS.findIndex(m => m.startsWith(n.slice(0, 3)));
}

function daysBetween(a, b) {
  return Math.round((Date.parse(`${b}T00:00:00Z`) - Date.parse(`${a}T00:00:00Z`)) / 86400000);
}

/** ISO dates written next to "checked/read/observed/verified/updated/as of" in the visible text. */
/** A date written without a year ("read Nov 16") is taken as its latest occurrence on or before `today`. */
export function factDates(text, today = null) {
  const out = [];
  for (const m of text.matchAll(FACT_DATE_RE)) {
    let iso;
    if (m[1]) {
      const mi = monthIndex(m[1]);
      if (mi < 0) continue;
      const md = `${String(mi + 1).padStart(2, "0")}-${m[2].padStart(2, "0")}`;
      if (m[3]) iso = `${m[3]}-${md}`;
      else if (today) {
        const year = Number(today.slice(0, 4));
        // "whether it opens Dec 24", four days before: words between the verb and a date just ahead make it an event date.
        const ahead = daysBetween(today, `${`${year}-${md}` < today ? year + 1 : year}-${md}`);
        if (ahead > 0 && ahead <= 60 && !/^(?:checked|read|observed|verified|updated|as of|re-read|seen)\W*[A-Z][a-z]+\.? \d/i.test(m[0])) continue;
        iso = `${year}-${md}` > today ? `${year - 1}-${md}` : `${year}-${md}`;
      } else continue;
    } else iso = `${m[4]}-${m[5]}-${m[6]}`;
    if (!Number.isNaN(Date.parse(`${iso}T00:00:00Z`))) out.push(iso);
  }
  return out.sort();
}

function mainHtml(html) {
  return html.match(/<main\b[\s\S]*<\/main>/i)?.[0] ?? html.match(/<body\b[\s\S]*<\/body>/i)?.[0] ?? html;
}

/** Links from a page (whole body, like tools/seo-qa.mjs inbound counts) to other sitemap pages (deduplicated). */
export function internalLinks(html, page, pageSet, siteDir = SITE_DIR) {
  const out = new Set();
  for (const m of (html.match(/<body\b[\s\S]*<\/body>/i)?.[0] ?? html).matchAll(/<a\b[^>]*\shref\s*=\s*"([^"]+)"/gi)) {
    const href = m[1];
    if (href.startsWith("#") || /^(?:mailto|tel):/i.test(href)) continue;
    const file = localFile(href, page, siteDir);
    if (!file) continue;
    const rel = file.slice(siteDir.replace(/\/$/, "").length + 1);
    if (rel !== page && pageSet.has(rel)) out.add(rel);
  }
  return [...out];
}

/** Code-checkable signals for one page. */
export function pageSignals(html, page, { today, siteDir = SITE_DIR, pageSet = new Set() } = {}) {
  const main = mainHtml(html);
  const text = stripTags(main);
  const fold = aboveFold(html);
  // Paragraphs inside a closed <details> are not on the first screen (G13 12-08: NYC hotels scored 3 long paragraphs,
  // 2 of them the glance's collapsed "Hotels in each group" lines), so they do not count; an open one does.
  const longFoldParas = (fold.replace(/<details\b(?![^>]*\bopen\b)[^>]*>[\s\S]*?<\/details>/gi, "").match(/<p\b[\s\S]*?<\/p>/gi) || [])
    .map(p => stripTags(p).split(/\s+/).filter(Boolean).length)
    .filter(n => n > 30).length;
  const dates = factDates(text, today);
  const oldest = dates[0] ?? null;
  const styles = [...html.matchAll(/<style\b[^>]*>([\s\S]*?)<\/style>/gi)].map(m => m[1]).join("\n")
    + [...html.matchAll(/\sstyle\s*=\s*"([^"]*)"/gi)].map(m => m[1]).join("\n");
  return {
    words: text.split(/\s+/).filter(Boolean).length,
    photos: (main.match(/<img\b/gi) || []).length,
    long_paragraphs_above_fold: longFoldParas,
    not_stated: (text.match(/\bnot stated\b/gi) || []).length,
    dollar_figures: (text.match(/\$\s?\d/g) || []).length,
    fact_dates: dates.length,
    oldest_fact_date: oldest,
    newest_fact_date: dates.at(-1) ?? null,
    facts_over_90_days: today ? dates.filter(d => daysBetween(d, today) > 90).length : 0,
    oldest_fact_age_days: oldest && today ? daysBetween(oldest, today) : null,
    raw_design_values: (styles.match(RAW_COLOR_RE) || []).length + (styles.match(RAW_SIZE_RE) || []).length,
    links_out: internalLinks(html, page, pageSet, siteDir),
  };
}

const PENALTIES = {
  site_check: 8, // each failing tools/site-quality.mjs check
  facts_over_90: 12, // oldest dated fact older than 90 days
  facts_over_180: 6, // extra, older than 180 days
  long_paragraph: 4, // each paragraph over 30 words above the first section (max 3)
  not_stated: 1, // each "Not stated" (max 10)
  no_photo: 10,
  one_photo: 3,
  few_links_in: 8, // fewer than 3 sitemap pages link here
  raw_design: 2, // each raw color/font size in page styles (max 4)
  no_fact_date: 5, // content page with no dated check at all
};

/** 0-100 score (higher is better) and the reasons that cost points. */
export function scorePage(row) {
  const s = row.signals;
  const reasons = [];
  let score = 100;
  const hit = (pts, why) => { score -= pts; reasons.push(`-${pts} ${why}`); };
  for (const c of row.failing_checks) hit(PENALTIES.site_check, `site check ${c}`);
  if (s.oldest_fact_age_days !== null && s.oldest_fact_age_days > 90) hit(PENALTIES.facts_over_90, `oldest dated fact ${s.oldest_fact_date} (${s.oldest_fact_age_days} days; ${s.facts_over_90_days} over 90)`);
  if (s.oldest_fact_age_days !== null && s.oldest_fact_age_days > 180) hit(PENALTIES.facts_over_180, "a dated fact is over 180 days old");
  if (s.long_paragraphs_above_fold) hit(PENALTIES.long_paragraph * Math.min(3, s.long_paragraphs_above_fold), `${s.long_paragraphs_above_fold} paragraph(s) over 30 words above the first section`);
  if (s.not_stated) hit(Math.min(10, s.not_stated * PENALTIES.not_stated), `${s.not_stated} "Not stated" unknown(s) to research (never delete the label)`);
  if (s.photos === 0) hit(PENALTIES.no_photo, "no photo");
  else if (s.photos === 1) hit(PENALTIES.one_photo, "one photo");
  if (row.links_in < 3) hit(PENALTIES.few_links_in, `${row.links_in} sitemap page(s) link here`);
  if (s.raw_design_values) hit(PENALTIES.raw_design * Math.min(4, s.raw_design_values), `${s.raw_design_values} raw color/font size(s) in page styles`);
  if (s.fact_dates === 0 && row.kind === "content") hit(PENALTIES.no_fact_date, "no dated check in the visible text");
  return { score: Math.max(0, score), reasons };
}

/** Work order: low score weighs more on pages people already see in search. */
export function priority(score, impressions) {
  return Math.round((100 - score) * (1 + Math.log2(1 + (impressions || 0))) * 10) / 10;
}

export function pageKind(page) {
  if (/^(?:about|privacy|terms)\.html$|^contributors\//.test(page)) return "site";
  if (page === "index.html" || /(?:^|\/)index\.html$/.test(page)) return "hub";
  return "content";
}

export function newestGsc(dir = GSC_DIR) {
  if (!existsSync(dir)) return null;
  const files = readdirSync(dir).filter(f => /^\d{4}-\d{2}-\d{2}\.json$/.test(f)).sort();
  for (const f of files.reverse()) {
    const d = JSON.parse(readFileSync(join(dir, f), "utf8"));
    const perf = d.gsc?.performance;
    if (perf?.page_rows?.length) return { file: f, period_start: perf.period_start, period_end: perf.period_end, rows: perf.page_rows };
  }
  return null;
}

function urlToPage(url) {
  let p = url.replace(ORIGIN, "").replace(/^\//, "").split(/[?#]/)[0];
  if (p === "" || p.endsWith("/")) p += "index.html";
  return p;
}

export function auditPages({ siteDir = SITE_DIR, today, gsc = null } = {}) {
  const pages = sitemapPages(siteDir);
  const pageSet = new Set(pages);
  const checks = new Map(auditSite(siteDir).map(r => [r.page, r.failing]));
  const perf = new Map((gsc?.rows ?? []).map(r => [urlToPage(r.url), r]));
  const rows = pages.filter(p => existsSync(join(siteDir, p))).map(page => {
    const html = readFileSync(join(siteDir, page), "utf8");
    return { page, kind: pageKind(page), failing_checks: checks.get(page) ?? [], signals: pageSignals(html, page, { today, siteDir, pageSet }) };
  });
  const inbound = new Map(pages.map(p => [p, 0]));
  for (const r of rows) for (const to of r.signals.links_out) inbound.set(to, (inbound.get(to) ?? 0) + 1);
  for (const r of rows) {
    r.links_in = inbound.get(r.page) ?? 0;
    const g = perf.get(r.page);
    r.gsc = g ? { impressions: g.impressions, clicks: g.clicks, position: g.average_position } : { impressions: 0, clicks: 0, position: null };
    Object.assign(r, scorePage(r));
    r.priority = priority(r.score, r.gsc.impressions);
    r.signals.links_out = r.signals.links_out.length;
  }
  rows.sort((a, b) => b.priority - a.priority || a.page.localeCompare(b.page));
  rows.forEach((r, i) => { r.rank = i + 1; });
  return rows;
}

/** GSC page rows for URLs that are not in the sitemap (ended deals, old URLs): impressions the audit cannot score. */
export function offSitemapGsc(rows, gsc) {
  const seen = new Set(rows.map(r => r.page));
  return (gsc?.rows ?? []).filter(r => !seen.has(urlToPage(r.url))).map(r => ({ page: urlToPage(r.url), impressions: r.impressions, clicks: r.clicks, position: r.average_position })).sort((a, b) => b.impressions - a.impressions);
}

export function markdown(rows, { today, gsc }) {
  const lines = [
    `# Page audit ${today} (G13 step 1; tools/page-audit.mjs)`,
    "",
    `${rows.length} sitemap pages. Score 0-100 from code checks (higher is better); priority weighs (100 - score) by GSC impressions${gsc ? ` (${gsc.file}, ${gsc.period_start} to ${gsc.period_end})` : " (no GSC page rows found)"}. Heuristics, not verdicts; phone page height is not measured here. Work top-down; review agents run only on pages a change touches.`,
    "",
    "| Rank | Page | Score | Impr. | Pos. | Main reasons |",
    "|---:|---|---:|---:|---:|---|",
  ];
  for (const r of rows.slice(0, 40)) {
    lines.push(`| ${r.rank} | ${r.page} | ${r.score} | ${r.gsc.impressions} | ${r.gsc.position ?? "-"} | ${r.reasons.slice(0, 3).map(x => x.replace(/\|/g, "/")).join("; ") || "none"} |`);
  }
  const avg = rows.length ? Math.round(rows.reduce((s, r) => s + r.score, 0) / rows.length) : 0;
  lines.push("", `Average score ${avg}. Pages scoring 100: ${rows.filter(r => r.score === 100).length}. Full rows: the -audit.json file.`, "");
  const off = offSitemapGsc(rows, gsc);
  if (off.length) {
    lines.push("GSC pages not in the sitemap (not scored; check they still answer or point somewhere useful):", "");
    for (const o of off) lines.push(`- ${o.page}: ${o.impressions} impressions, position ${o.position}`);
    lines.push("");
  }
  return lines.join("\n");
}

function main(argv) {
  const today = new Date().toLocaleDateString("en-CA", { timeZone: "America/New_York" });
  const gsc = newestGsc();
  const rows = auditPages({ today, gsc });
  if (argv.includes("--json")) { console.log(JSON.stringify(rows, null, 2)); return; }
  if (argv.includes("--write")) {
    const base = join(OUT_DIR, `${today}-audit`);
    writeFileSync(`${base}.json`, `${JSON.stringify({ generated_on: today, tool: "tools/page-audit.mjs", checks: CHECKS, penalties: PENALTIES, gsc: gsc && { file: gsc.file, period_start: gsc.period_start, period_end: gsc.period_end }, off_sitemap_gsc: offSitemapGsc(rows, gsc), pages: rows }, null, 1)}\n`);
    writeFileSync(`${base}.md`, markdown(rows, { today, gsc }));
    console.log(`wrote ops/page-quality/${today}-audit.json and .md`);
  }
  console.log(`page-audit ${today}: ${rows.length} pages; GSC ${gsc?.file ?? "none"}`);
  for (const r of rows.slice(0, 25)) console.log(`${String(r.rank).padStart(3)} p${String(r.priority).padStart(6)} s${String(r.score).padStart(3)} i${String(r.gsc.impressions).padStart(4)} ${r.page} :: ${r.reasons.slice(0, 3).join("; ")}`);
}

if (process.argv[1] && resolve(process.argv[1]) === fileURLToPath(import.meta.url)) main(process.argv.slice(2));
