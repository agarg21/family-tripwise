import assert from "node:assert/strict";
import { cpSync, mkdtempSync, readFileSync, readdirSync, rmSync, statSync, writeFileSync } from "node:fs";
import { tmpdir } from "node:os";
import { dirname, join, relative } from "node:path";
import test from "node:test";
import { fileURLToPath } from "node:url";

import { upgradePriorityPages } from "./upgrade-priority-pages.mjs";

const root = join(dirname(fileURLToPath(import.meta.url)), "..");
const target = "family-itinerary/new-york-city-with-kids.html";

function schemas(html) {
  return [...html.matchAll(/<script type="application\/ld\+json">([\s\S]*?)<\/script>/g)].map((match) => JSON.parse(match[1]));
}

function filesUnder(directory, base = directory) {
  return readdirSync(directory).flatMap((name) => {
    const path = join(directory, name);
    return statSync(path).isDirectory() ? filesUnder(path, base) : [relative(base, path)];
  });
}

test("keeps one canonical, indexable New York City family-itinerary page", () => {
  const html = readFileSync(join(root, "site", target), "utf8");
  const sitemap = readFileSync(join(root, "site", "sitemap.xml"), "utf8");

  assert.match(html, /<title>New York City Itinerary With Kids: 1, 2 and 3 Day Plans<\/title>/);
  assert.match(html, /<h1>New York City Itinerary With Kids: Realistic 1, 2 and 3 Day Plans<\/h1>/);
  assert.match(html, /<link rel="canonical" href="https:\/\/familytripwise\.com\/family-itinerary\/new-york-city-with-kids\.html">/);
  assert.doesNotMatch(html, /<meta[^>]+name="robots"[^>]+noindex/i);
  assert.equal((sitemap.match(/https:\/\/familytripwise\.com\/family-itinerary\/new-york-city-with-kids\.html/g) || []).length, 1);
  assert.match(html, /Prices checked:<\/strong> November 2, 2026 \(Intrepid November 1\)\. <strong>Ferry facts:<\/strong> November 3, 2026\. <strong>Museum and Bronx Zoo hours:<\/strong> December 17, 2026\. <strong>Parks, ferry schedule and museum stroller rules:<\/strong> December 8, 2026/);
  assert.doesNotMatch(html, /July 26, 2026/);
});

test("renders one compact selection, execution, pivot, and stop-rule flow", () => {
  const html = readFileSync(join(root, "site", target), "utf8");

  assert.equal((html.match(/<article class="quick-pick">/g) || []).length, 3);
  assert.equal((html.match(/<article class="detail-card itinerary-plan">/g) || []).length, 3);
  assert.equal((html.match(/<article class="plan-card">/g) || []).length, 4);
  assert.equal((html.match(/<article class="activity-card faq-card">/g) || []).length, 3);
  assert.equal((html.match(/<tbody>[\s\S]*?<\/tbody>/)?.[0].match(/<tr>/g) || []).length, 5);

  for (const required of [
    "One-day first look",
    "Two-day first trip",
    "Three-day balanced trip",
    "Change the plan for age, weather, budget or your hotel",
    "Four rules that protect the itinerary",
    "Finish the activity and lodging decisions"
  ]) assert.match(html, new RegExp(required));

  for (const blocked of [
    "Nap-friendly structure",
    "Condensed weekend plan",
    "1-day, 2-day, 3-day, toddler, teen, and rainy-day variants",
    "Best 1-day plan",
    "Best toddler pace",
    "safest",
    "stroller-friendly"
  ]) assert.doesNotMatch(html, new RegExp(blocked, "i"));
});

test("aligns schema, visible FAQ, sources, image, and all four cluster routes", () => {
  const html = readFileSync(join(root, "site", target), "utf8");
  const styles = readFileSync(join(root, "site", "styles.css"), "utf8");
  const blocks = schemas(html);
  const itemList = blocks.find((block) => block["@type"] === "ItemList");
  const faq = blocks.find((block) => block["@type"] === "FAQPage");

  assert.equal(itemList.name, "New York City family itinerary lengths");
  assert.deepEqual(itemList.itemListElement.map((item) => item.name), [
    "One-day first look",
    "Two-day first trip",
    "Three-day balanced trip"
  ]);
  assert.equal(faq.mainEntity.length, 3);
  const visible = html.slice(0, html.indexOf('<script type="application/ld+json">'));
  for (const question of faq.mainEntity.map((item) => item.name)) {
    assert.ok(visible.includes(`<h3>${question}</h3>`), `FAQ is not visible: ${question}`);
  }

  for (const required of [
    "../things-to-do/new-york-city-with-kids.html",
    "../things-to-do/new-york-city-with-teens.html",
    "../where-to-stay/new-york-city-with-kids.html",
    "../where-to-stay/new-york-city-family-hotels.html",
    "mta.info/accessibility/stations",
    "mta.info/elevator-escalator-status",
    "amnh.org/plan-your-visit/accessibility/sensory-resources-for-visitors",
    "images/new-york-city-staten-island-ferry-2012.webp",
    "InSapphoWeTrust",
    "creativecommons.org/licenses/by-sa/2.0/"
  ]) assert.match(html, new RegExp(required));

  assert.match(html, /class="comparison-scroll itinerary-pivot-comparison"/);
  assert.match(styles, /\.itinerary-pivot-comparison \.comparison-table \{/);
  assert.match(styles, /\.itinerary-pivot-comparison \.comparison-table th:first-child,[\s\S]*?position: sticky;/);
});

test("regeneration is idempotent and changes no unrelated site file", () => {
  const temp = mkdtempSync(join(tmpdir(), "family-tripwise-nyc-itinerary-"));
  const copy = join(temp, "site");
  cpSync(join(root, "site"), copy, { recursive: true });

  try {
    const targetPath = join(copy, target);
    const stale = readFileSync(targetPath, "utf8")
      .replace(/<!-- priority-upgrade:start -->[\s\S]*?<!-- priority-upgrade:end -->\n?/, "")
      .replace(/<!-- schema:start -->[\s\S]*?<!-- schema:end -->\n?/g, "");
    writeFileSync(targetPath, stale);
    const before = new Map(filesUnder(copy).map((path) => [path, readFileSync(join(copy, path))]));
    upgradePriorityPages(copy);
    const afterFirst = new Map(filesUnder(copy).map((path) => [path, readFileSync(join(copy, path))]));
    upgradePriorityPages(copy);
    const afterSecond = new Map(filesUnder(copy).map((path) => [path, readFileSync(join(copy, path))]));

    assert.deepEqual(afterSecond, afterFirst);
    const changed = [...afterFirst].filter(([path, contents]) => !before.get(path)?.equals(contents)).map(([path]) => path);
    assert.deepEqual(changed, [target]);
  } finally {
    rmSync(temp, { recursive: true, force: true });
  }
});

test("leads with a family-of-4 ticket plan computed from dated official prices", () => {
  const html = readFileSync(join(root, "site", target), "utf8");
  const box = html.match(/<section id="new-york-city-itinerary-answer" class="container answer-box"[\s\S]*?<\/section>/)?.[0] || "";
  assert.ok(html.indexOf('id="new-york-city-itinerary-answer"') < html.indexOf('class="container media-section"'));
  assert.match(box, /2 adults, kids 4 and 8/);
  // Children's Museum 4 x 17 = 68; ferry free; Bronx Zoo 2 x 28.95 + 2 x 20.95 = 99.80.
  assert.match(box, /1 day ≈ \$68/);
  assert.match(box, /2 days ≈ \$68/);
  assert.match(box, /3 days ≈ \$168/);
  assert.match(box, /Intrepid for kids 6\+ \(≈\s\$172 total\)/);
  assert.match(box, /through Mar 25, 2027/);
  const facts = html.match(/<section id="new-york-city-itinerary-answer-facts"[\s\S]*?<\/section>/)?.[0] || "";
  assert.equal((facts.match(/<li>/g) || []).length, 20);
  assert.match(facts, /Children's Museum food rules:<\/strong>[\s\S]*?No café[\s\S]*?checked December 31, 2026/);
  assert.match(facts, /Bronx Zoo food:<\/strong>[\s\S]*?Dancing Crane[\s\S]*?checked December 31, 2026/);
  const plans = html.match(/One-day first look[\s\S]*?Three-day balanced trip[\s\S]*?Day 3 food/)?.[0] || "";
  assert.match(plans, /Lower Level Food Court/);
  assert.match(plans, /Wafels &amp; Dinges/);
  assert.match(facts, /Subway and bus fares:<\/strong>[\s\S]*?under 44 inches[\s\S]*?checked December 31, 2026/);
  assert.doesNotMatch(facts, /&lt;a/);
  assert.match(facts, /Bronx Zoo winter hours:<\/strong>[\s\S]*?ends at noon[\s\S]*?checked December 17, 2026/);
  // Dec 8 reads: park hours, ferry timetable and AMNH stroller rules, each dated.
  assert.match(facts, /Central Park:<\/strong> Open 6 a\.m\. to 1 a\.m\.[\s\S]*?checked December 8, 2026/);
  assert.match(facts, /Natural history museum with a stroller:<\/strong>[\s\S]*?81st Street\/Rose Center[\s\S]*?checked December 8, 2026/);
  assert.match(facts, /href="https:\/\/cmom\.org\/plan-your-visit\/"/);
  assert.match(facts, /sif-traveler-info/);
  assert.match(facts, /bronxzoo\.com/);
});

test("each day plan has a map section with Google Maps links built from place names only (D83 day map)", () => {
  const html = readFileSync(join(root, "site", target), "utf8");
  const maps = [...html.matchAll(/<section class="plan-map"><h4>Map<\/h4><p>([\s\S]*?)<\/p><\/section>/g)].map((match) => match[1]);
  assert.equal(maps.length, 3);
  for (const map of maps) {
    const hrefs = [...map.matchAll(/href="([^"]+)"/g)].map((match) => match[1]);
    assert.ok(hrefs.length >= 2);
    for (const href of hrefs) assert.match(href, /^https:\/\/www\.google\.com\/maps\/(dir\/\?api=1&amp;origin=[^"]+&amp;travelmode=walking|search\/\?api=1&amp;query=)/);
    assert.match(map, /Opens Google Maps/);
  }
  assert.match(maps[1], /Day 2: ferry terminal, then The Battery/);
  assert.match(maps[2], /Day 3: Bronx Zoo/);
});
