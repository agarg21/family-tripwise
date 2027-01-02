import { test } from "node:test";
import assert from "node:assert/strict";
import { readFileSync, readdirSync, statSync } from "node:fs";
import { join, relative, dirname, posix } from "node:path";
import { fileURLToPath } from "node:url";
import { destinations, allGuidePaths, NO_HOLIDAY_NUDGE, skiRegion } from "./page-generation/site-chrome.mjs";

const root = fileURLToPath(new URL("..", import.meta.url));
const site = join(root, "site");
const base = "https://familytripwise.com/";
const sitemap = readFileSync(join(site, "sitemap.xml"), "utf8");
const sitemapPaths = [...sitemap.matchAll(/<loc>([^<]+)<\/loc>/g)].map((m) => m[1].slice(base.length) || "index.html").map((p) => (p.endsWith("/") ? `${p}index.html` : p));

function htmlFiles(dir) {
  return readdirSync(dir).flatMap((name) => {
    const full = join(dir, name);
    return statSync(full).isDirectory() ? htmlFiles(full) : name.endsWith(".html") ? [full] : [];
  });
}

function resolveHref(href, fromPath) {
  const clean = href.split("#")[0].split("?")[0];
  if (!clean || /^[a-z]+:/i.test(clean)) {
    if (!clean.startsWith(base)) return null;
    const path = clean.slice(base.length) || "index.html";
    return path.endsWith("/") ? `${path}index.html` : path;
  }
  const resolved = clean.startsWith("/") ? clean.slice(1) : posix.normalize(posix.join(posix.dirname(fromPath), clean));
  if (resolved === "" || resolved === "." || resolved === "./") return "index.html";
  return clean.endsWith("/") ? `${resolved.replace(/\/$/, "")}/index.html` : resolved;
}

const pages = Object.fromEntries(htmlFiles(site).map((f) => [relative(site, f).split("\\").join("/"), readFileSync(f, "utf8")]));

test("every guide in the sitemap is registered once in the shared chrome", () => {
  const guides = sitemapPaths.filter((p) => !["index.html", "about.html", "privacy.html", "terms.html", "contributors/miles-rowan.html", "contributors/apoorva-garg.html", "this-week/index.html", "findings/index.html"].includes(p) && !p.startsWith("deals/") && !p.startsWith("holidays/") && !p.startsWith("findings/") && !p.startsWith("cheapest-time/") && !p.startsWith("free-museum-days/") && !p.startsWith("theme-parks/") && !p.startsWith("flying-with-a-baby/") && !p.startsWith("news/"));
  assert.deepEqual([...allGuidePaths].sort(), [...guides].sort());
  assert.equal(new Set(allGuidePaths).size, allGuidePaths.length);
});

test("every sitemap page carries the one shared header reaching all destinations", () => {
  for (const path of sitemapPaths) {
    const html = pages[path];
    assert.ok(html, path);
    const headers = html.match(/<header class="site-header">[\s\S]*?<\/header>/g) || [];
    assert.equal(headers.length, 1, path);
    const targets = new Set([...headers[0].matchAll(/href="([^"]+)"/g)].map((m) => resolveHref(m[1], path)));
    for (const d of destinations) assert.ok(targets.has(d.guides[0][0]), `${path} header misses ${d.name}`);
  }
});

test("every sitemap URL has at least 3 internal inbound links from other pages", () => {
  const inbound = Object.fromEntries(sitemapPaths.map((p) => [p, new Set()]));
  for (const [from, html] of Object.entries(pages)) {
    for (const m of html.matchAll(/<a\b[^>]*href="([^"]+)"/g)) {
      const to = resolveHref(m[1], from);
      if (to && inbound[to] && to !== from) inbound[to].add(from);
    }
  }
  for (const [path, set] of Object.entries(inbound)) assert.ok(set.size >= 3, `${path} has ${set.size} inbound pages`);
});

test("each guide lists its destination's other guides, and hotel lists link itinerary and stay areas", () => {
  // The D64 sprint resorts list 12 nearby resorts and the hub instead (tested below).
  for (const d of destinations.filter((x) => !x.skiHub)) {
    for (const [path] of d.guides.filter(([p]) => !/^ski\/.+-conditions\.html$/.test(p))) {
      const html = pages[path];
      const related = html.match(/<nav class="related-guides"[\s\S]*?<\/nav>/);
      assert.ok(related, `${path} lacks related guides`);
      const targets = new Set([...related[0].matchAll(/href="([^"]+)"/g)].map((m) => resolveHref(m[1], path)));
      // Far ski pages (NO_HOLIDAY_NUDGE) list every other ski page, not the city's own guides (persona P2 11-18).
      // Other pages list the city's guides and the eastern conditions pages; western ones sit on the /ski/ hub (S5: the footer lists the 22 small mountains)
      // western row (persona P3 11-16/17: Utah resorts under "More New York City family guides").
      const western = (p, label) => /^ski\/.+-conditions\.html$/.test(p) && skiRegion(p, label) === "west";
      for (const [other, label] of d.guides) if (other !== path && (NO_HOLIDAY_NUDGE.has(path) ? other.startsWith("ski/") : !western(other, label))) assert.ok(targets.has(other), `${path} misses ${other}`);
      if (/family-(hotels|resorts)\.html$/.test(path)) {
        for (const [other] of d.guides.filter(([p]) => /family-itinerary\/|where-to-stay\/[^/]+-with-kids\.html$/.test(p))) {
          assert.ok(targets.has(other), `${path} hotel list misses ${other}`);
        }
      }
    }
  }
});

test("every internal link in the shared chrome points at an existing page", () => {
  for (const [path, html] of Object.entries(pages)) {
    const chrome = (html.match(/<header class="site-header">[\s\S]*?<\/header>|<nav class="related-guides"[\s\S]*?<\/nav>|<footer class="site-footer">[\s\S]*?<\/footer>/g) || []).join("");
    for (const m of chrome.matchAll(/href="([^"]+)"/g)) {
      const to = resolveHref(m[1], path);
      if (to) assert.ok(pages[to], `${path} chrome links missing ${to}`);
    }
  }
});

test("every page with the shared header opens with one skip link to its single <main id=\"main\">", () => {
  for (const [path, html] of Object.entries(pages)) {
    if (!html.includes('<header class="site-header">')) continue;
    assert.equal((html.match(/<a class="skip-link" href="#main">[^<]+<\/a><header class="site-header">/g) || []).length, 1, `${path} skip link`);
    assert.equal((html.match(/class="skip-link"/g) || []).length, 1, `${path} has a duplicate skip link`);
    assert.equal((html.match(/<main\b/g) || []).length, 1, `${path} main count`);
    assert.match(html, /<main id="main"[\s>]/, `${path} main id`);
    assert.equal((html.match(/\bid="main"/g) || []).length, 1, `${path} duplicate id="main"`);
  }
});

test("shared chrome styles outrank page stylesheets' h2/ul/li rules and align with each layout", () => {
  const css = readFileSync(join(site, "styles.css"), "utf8");
  for (const selector of ["body .related-guides h2", "body .related-guides ul", "body .related-guides li", ".site-footer .guide-directory h2", ".site-footer .guide-directory ul", ".site-footer .guide-directory li"]) {
    assert.ok(css.includes(`${selector} {`), selector);
  }
  assert.doesNotMatch(css, /^\.related-guides (h2|ul|li) \{/m, "unprefixed related-guides rules lose to page h2/ul rules");
  for (const [file, cls] of [["washington-dc-comparison.css", "dc-page"], ["orlando-suites.css", "orlando-page"], ["cancun-resorts.css", "cancun-page"]]) {
    assert.match(readFileSync(join(site, file), "utf8"), new RegExp(`\\.${cls} \\.related-guides \\{ ?width:`), file);
  }
  assert.match(css, /\.london-page \.related-guides \{ width:/);
  assert.doesNotMatch(readFileSync(join(site, "cancun-resorts.css"), "utf8"), /\.cancun-page \.skip-link(?::focus)? \{/, "Cancun must use the shared skip-link style");
});

test("G17: every guide page of a holiday city links its holiday guide right under the first photo", async () => {
  const { destinations, holidayGuides, NO_HOLIDAY_NUDGE, holidayNudgeOn } = await import("./page-generation/site-chrome.mjs");
  const on = holidayNudgeOn();
  const { readFileSync, existsSync } = await import("node:fs");
  const cities = holidayGuides.filter((g) => g[2]);
  assert.equal(cities.length, 8);
  for (const [path, , name] of cities) {
    const city = destinations.find((d) => d.name === name);
    assert.ok(city, name);
    assert.ok(existsSync(new URL(`../site/${path}`, import.meta.url)), path);
    for (const [guide] of city.guides) {
      if (NO_HOLIDAY_NUDGE.has(guide)) { assert.ok(!readFileSync(new URL(`../site/${guide}`, import.meta.url), "utf8").includes("holiday-nudge"), guide); continue; }
      const html = readFileSync(new URL(`../site/${guide}`, import.meta.url), "utf8");
      if (!on) { assert.ok(!html.includes("holiday-nudge"), guide); continue; }
      assert.match(html, new RegExp(`</figure><p class="holiday-nudge">Coming for the holidays\\? <a href="\\.\\./${path}">`), guide);
    }
  }
  for (const d of destinations.filter((d) => !cities.some((c) => c[2] === d.name))) {
    for (const [guide] of d.guides) assert.ok(!readFileSync(new URL(`../site/${guide}`, import.meta.url), "utf8").includes("holiday-nudge"), guide);
  }
});

test("G17: the menu lists the holiday guides and marks only the current one", async () => {
  const { siteHeader, holidayGuides } = await import("./page-generation/site-chrome.mjs");
  const header = siteHeader("../", holidayGuides[1][0]);
  for (const [path] of holidayGuides) assert.ok(header.includes(`href="../${path}"`), path);
  assert.equal(header.match(/aria-current="page"/g).length, 1);
  assert.ok(header.includes(`href="../${holidayGuides[1][0]}" aria-current="page"`));
  assert.ok(header.includes('aria-label="Christmas with kids: Chicago"'));
});

test("G19/S5: the footer's ski rows link the 22 small mountains, not the famous resorts, never under New York City", async () => {
  const { siteFooter, SMALL_MOUNTAINS } = await import("./page-generation/site-chrome.mjs");
  const footer = siteFooter("../", "ski/wisp-conditions.html");
  const rows = [...footer.matchAll(/<li><span class="guide-directory-city">([^<]+):<\/span>(.*?)<\/li>/g)].map((m) => [m[1], m[2]]);
  const nyc = rows.find(([n]) => n === "New York City")[1];
  assert.doesNotMatch(nyc, /-conditions\.html/);
  assert.match(nyc, /skiing-near-new-york-city-with-kids\.html/);
  const east = rows.find(([n]) => n === "Eastern ski conditions")[1];
  const west = rows.find(([n]) => n === "Midwest and western ski conditions")[1];
  assert.match(east, /wisp-conditions\.html" aria-current="page"/);
  assert.match(east, /hunter-mountain-conditions\.html/);
  assert.match(west, /lutsen-mountains-conditions\.html/);
  assert.doesNotMatch(east, /lutsen|terry-peak|tamarack|wilmot|snow-trails/);
  assert.doesNotMatch(west, /hunter|wisp|bromley|beech-mountain/);
  const cams = [...footer.matchAll(/href="\.\.\/(ski\/[^"]+-conditions\.html)"/g)].map((m) => m[1]);
  assert.deepEqual(cams.sort(), SMALL_MOUNTAINS.map((s) => `ski/${s}-conditions.html`).sort());
  for (const famous of ["breckenridge", "vail", "park-city", "stowe", "alta"]) assert.ok(!footer.includes(`ski/${famous}-conditions.html`), famous);
  // The famous resorts stay one click from every page through the hub link in the "Ski resorts" row.
  assert.match(footer, /href="\.\.\/ski\/index\.html"/);
});

test("G19 P3: the NYC ski guide link names itself in the footer (no vague \"Skiing nearby\")", () => {
  const nyc = destinations.find((d) => d.name === "New York City");
  assert.deepEqual(nyc.guides.find(([p]) => p === "ski/skiing-near-new-york-city-with-kids.html"), ["ski/skiing-near-new-york-city-with-kids.html", "Skiing near New York City with kids"]);
  for (const path of ["where-to-stay/chicago-family-hotels.html", "ski/vail-conditions.html", "things-to-do/new-york-city-with-kids.html"]) {
    const html = readFileSync(join(site, path), "utf8");
    const footer = html.split('<footer class="site-footer">')[1];
    assert.match(footer, />Skiing near New York City with kids<\/a>/, path);
    assert.doesNotMatch(html, /Skiing nearby/, path);
  }
});

test("D64 sprint resort pages link up to 12 nearby resorts and the all-resorts hub, which lists every resort page", () => {
  const hub = destinations.find((d) => d.skiHub);
  const all = pages["ski/index.html"];
  for (const [path] of hub.guides.slice(1)) {
    const related = pages[path].match(/<nav class="related-guides"[\s\S]*?<\/nav>/)[0];
    assert.match(related, /href="\.\.\/ski\/index\.html"/, path);
    assert.ok((related.match(/<li>/g) ?? []).length <= 12, path);
    assert.ok(all.includes(`href="./${path.replace("ski/", "")}"`), `hub misses ${path}`);
  }
});

test("the holiday line shows through CHRISTMAS_UNTIL and is removed after it, even from pages that already carry it", async () => {
  const { addHolidayLink, CHRISTMAS_UNTIL, destinations, holidayGuides, NO_HOLIDAY_NUDGE } = await import("./page-generation/site-chrome.mjs");
  const city = destinations.find((d) => d.name === holidayGuides.find((g) => g[2])[2]);
  const path = city.guides.map(([p]) => p).find((p) => !NO_HOLIDAY_NUDGE.has(p));
  const page = '<main id="main"><figure><img alt=""></figure><p>Body</p></main>';
  const during = addHolidayLink(page, path, CHRISTMAS_UNTIL);
  assert.match(during, /<\/figure><p class="holiday-nudge">Coming for the holidays\?/);
  assert.equal(addHolidayLink(page, path, "2027-01-04"), page);
  assert.equal(addHolidayLink(during, path, "2027-01-04"), page);
});
