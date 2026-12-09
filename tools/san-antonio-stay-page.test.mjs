import assert from "node:assert/strict";
import { cpSync, mkdtempSync, readFileSync, readdirSync, rmSync, statSync, writeFileSync } from "node:fs";
import { tmpdir } from "node:os";
import { dirname, join, relative } from "node:path";
import test from "node:test";
import { fileURLToPath } from "node:url";

import { upgradePriorityPages } from "./upgrade-priority-pages.mjs";

const root = join(dirname(fileURLToPath(import.meta.url)), "..");
const target = "where-to-stay/san-antonio-with-kids.html";
const areas = [
  "Downtown / River Walk",
  "Pearl / Museum Reach",
  "Broadway / Brackenridge / Alamo Heights",
  "Westover Hills / SeaWorld",
  "La Cantera / Six Flags",
];

function schemas(html) {
  return [...html.matchAll(/<script type="application\/ld\+json">([\s\S]*?)<\/script>/g)]
    .map((match) => JSON.parse(match[1]));
}

function filesUnder(directory, base = directory) {
  return readdirSync(directory).flatMap((name) => {
    const path = join(directory, name);
    return statSync(path).isDirectory() ? filesUnder(path, base) : [relative(base, path)];
  });
}

test("keeps one canonical, indexable five-area San Antonio stay page", () => {
  const html = readFileSync(join(root, "site", target), "utf8");
  const sitemap = readFileSync(join(root, "site", "sitemap.xml"), "utf8");

  assert.match(html, /<title>Where to Stay in San Antonio With Kids: 5 Areas Compared<\/title>/);
  assert.match(html, /<h1>Where to Stay in San Antonio With Kids: 5 Areas Compared<\/h1>/);
  assert.match(html, /<link rel="canonical" href="https:\/\/familytripwise\.com\/where-to-stay\/san-antonio-with-kids\.html">/);
  assert.doesNotMatch(html, /<meta[^>]+name="robots"[^>]+noindex/i);
  assert.equal((sitemap.match(/https:\/\/familytripwise\.com\/where-to-stay\/san-antonio-with-kids\.html/g) || []).length, 1);
  assert.match(html, /Area and transport sources checked:<\/strong> November 7-9, 2026 \(DoSeum and zoo visit pages: December 8, 2026\)/);
  assert.doesNotMatch(html, /July 26, 2026/); // G13 rank 11: no undated-renewal of the July link-only label
  assert.match(html, /Downtown area page read November 9, 2026: it calls the River Walk “our most popular attraction”/);
  assert.match(html, /suggests walking the River Walk(&#39;|'|&rsquo;|’)s Museum Reach to Pearl \(read Nov 8\)/);
  assert.equal((html.match(/<tbody>[\s\S]*?<\/tbody>/)?.[0].match(/<tr>/g) || []).length, 5);
  for (const area of areas) assert.ok(html.includes(area), `missing ${area}`);
});

test("uses one compact area-to-hotel flow without repeated or unsupported sections", () => {
  const html = readFileSync(join(root, "site", target), "utf8");

  assert.equal((html.match(/<article class="quick-pick">/g) || []).length, 5);
  // D52 (#12): booking checks and FAQ open on tap; the cluster cards became a link list (title, link and note kept).
  assert.equal((html.match(/<details class="detail-card hotel-card"><summary><h3 class="hotel-card-title">/g) || []).length, 3);
  assert.equal((html.match(/<ul class="tap-link-list">[\s\S]*?<\/ul>/)?.[0].match(/<li>/g) || []).length, 4);
  assert.equal((html.match(/<details class="detail-card hotel-card faq-card">/g) || []).length, 3);
  assert.match(html, /Compare the base before the hotel/);
  assert.match(html, /class="comparison-scroll teen-comparison"/);
  assert.match(html, /12 family hotel options/);
  assert.match(html, /\.\/san-antonio-family-hotels\.html/);

  for (const blocked of [
    "Best areas for families",
    "Best areas by family need",
    "Best overall area",
    "Family verdict",
    "Noise</th>",
    "Stroller</th>",
    "Excellent</span>",
    "No firm San Antonio hotel recommendations",
    "Airport / North San Antonio",
  ]) assert.doesNotMatch(html, new RegExp(blocked, "i"));
});

test("aligns visible FAQ, schema, image attribution, sources, and cluster routes", () => {
  const html = readFileSync(join(root, "site", target), "utf8");
  const blocks = schemas(html);
  const itemList = blocks.find((block) => block["@type"] === "ItemList");
  const faq = blocks.find((block) => block["@type"] === "FAQPage");

  assert.equal(itemList.name, "San Antonio family stay area options");
  assert.deepEqual(itemList.itemListElement.map((item) => item.name), areas);
  assert.equal(faq.mainEntity.length, 3);
  const visible = html.slice(0, html.indexOf('<script type="application/ld+json">'));
  for (const question of faq.mainEntity.map((item) => item.name)) {
    assert.ok(visible.includes(`<h3 class="hotel-card-title">${question}</h3>`), `FAQ is not visible: ${question}`);
  }

  for (const required of [
    "san-antonio-family-hotels.html",
    "san-antonio-with-teens.html",
    "family-itinerary/san-antonio-with-kids.html",
    "www.viainfo.net/fares/",
    "thedoseum.org/plan-your-visit",
    "DoSeum parking and the zoo garage are free",
    "thesanantonioriverwalk.com/plan-your-trip/maps/",
    "neighborhood-guide/la-cantera-district/",
    "The_San_Antonio_River_Walk.jpg",
    "Matt Harriger",
    'width="1280" height="960"',
  ]) assert.match(html, new RegExp(required));
});

test("priority upgrade regeneration is idempotent and changes no unrelated site file", () => {
  const temp = mkdtempSync(join(tmpdir(), "family-tripwise-san-antonio-stay-"));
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
