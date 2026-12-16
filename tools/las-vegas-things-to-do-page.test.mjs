import assert from "node:assert/strict";
import { cpSync, mkdtempSync, readFileSync, readdirSync, rmSync, statSync } from "node:fs";
import { tmpdir } from "node:os";
import { dirname, join, relative } from "node:path";
import test from "node:test";
import { fileURLToPath } from "node:url";

import { activityPages } from "./page-generation/upgrade-page-data.mjs";
import { upgradePriorityPages } from "./upgrade-priority-pages.mjs";

const root = join(dirname(fileURLToPath(import.meta.url)), "..");
const target = "things-to-do/las-vegas-with-kids.html";
const activityNames = [
  "Bellagio garden and fountains",
  "Flamingo Wildlife Habitat",
  "Pinball Hall of Fame",
  "Red Rock Canyon Scenic Drive",
  "Neon Museum",
  "Springs Preserve",
  "High Roller observation wheel",
  "DISCOVERY Children's Museum",
  "Shark Reef Aquarium",
  "Omega Mart at AREA15",
  "Adventuredome and free circus acts",
  "Tournament of Kings",
];

function filesUnder(directory, base = directory) {
  return readdirSync(directory).flatMap((name) => {
    const path = join(directory, name);
    return statSync(path).isDirectory() ? filesUnder(path, base) : [relative(base, path)];
  });
}

function schemas(html) {
  return [...html.matchAll(/<script type="application\/ld\+json">([\s\S]*?)<\/script>/g)]
    .map((match) => JSON.parse(match[1]));
}

test("publishes one canonical 12-choice Las Vegas activity page, cheapest first", () => {
  const html = readFileSync(join(root, "site", target), "utf8");
  const sitemap = readFileSync(join(root, "site", "sitemap.xml"), "utf8");

  assert.match(html, /<title>Things to Do in Las Vegas With Kids: 12 Picks With Costs<\/title>/);
  assert.match(html, /<h1>Things to Do in Las Vegas With Kids: 12 Picks With Costs<\/h1>/);
  assert.match(html, /Prices checked:<\/strong> December 9-16, 2026 .*Pinball game prices last read:<\/strong> November 6, 2026/);
  assert.match(html, /<link rel="canonical" href="https:\/\/familytripwise\.com\/things-to-do\/las-vegas-with-kids\.html">/);
  assert.doesNotMatch(html, /<meta[^>]+name="robots"[^>]+noindex/i);
  assert.equal((sitemap.match(/https:\/\/familytripwise\.com\/things-to-do\/las-vegas-with-kids\.html/g) || []).length, 1);

  const table = html.match(/<!-- activity-front:start -->[\s\S]*?<!-- activity-front:end -->/)[0];
  assert.deepEqual([...table.matchAll(/role="rowheader"><a href="https:[^"]+">([^<]+)</g)].map((m) => m[1].replaceAll("&#39;", "'")), activityNames);
  assert.deepEqual(activityPages[target].costFrictionIndex.map(({ name }) => name), activityNames);
  // Cheapest first: the first $ figure of each cost label never falls.
  const lows = activityPages[target].costFrictionIndex.map((r) => Number(r.familyAdmissionEstimate.match(/\$(\d+)/)?.[1] ?? 0));
  assert.deepEqual(lows, [...lows].sort((a, b) => a - b));
  // Each pick is listed once: the old filter cards and the audit-style wording are gone.
  assert.doesNotMatch(html, /data-filter=|map-ready-activities|VARIABLE \/ VERIFY|reset block|anchor/i);
});

test("the top box, plans and FAQ state the same three-day total as the itinerary", () => {
  const html = readFileSync(join(root, "site", target), "utf8");
  const main = html.slice(html.indexOf("<main"), html.indexOf("</main>"));
  assert.ok(main.indexOf("activity-glance") < main.indexOf("hero-photo-section"));
  assert.equal((main.match(/≈\s\$190/g) || []).length, 2);
  assert.match(main, /About \$190 in tickets/);
  assert.equal(Math.round(80 + 2 * 29.99 + 2 * 24.99), 190);
  assert.equal(Math.round(80 + 2 * 29.99), 140);
  assert.match(readFileSync(join(root, "site", "family-itinerary/las-vegas-with-kids.html"), "utf8"), /\$190/);
  for (const href of ["../family-itinerary/las-vegas-with-kids.html", "../where-to-stay/las-vegas-family-hotels.html", "../where-to-stay/las-vegas-with-kids.html", "../things-to-do/las-vegas-with-teens.html", "../ski/skiing-near-las-vegas-with-kids.html"]) {
    assert.ok(main.includes(`href="${href}"`), `missing ${href}`);
  }
});

test("keeps schema, visible FAQ and sources aligned with the 12 choices", () => {
  const html = readFileSync(join(root, "site", target), "utf8");
  const blocks = schemas(html);
  const itemList = blocks.find((block) => block["@type"] === "ItemList");
  const faq = blocks.find((block) => block["@type"] === "FAQPage");
  assert.deepEqual(itemList.itemListElement.map((item) => item.name), activityNames);
  assert.equal(faq.mainEntity.length, 4);
  const visibleHtml = html.slice(0, html.indexOf("<!-- schema:start -->"));
  for (const { name } of faq.mainEntity) assert.ok(visibleHtml.includes(`${name}</h3>`), `FAQ is not visible: ${name}`);
  const sources = activityPages[target].sources.map(([, url]) => url);
  for (const r of activityPages[target].costFrictionIndex) assert.ok(sources.includes(r.officialUrl), `${r.name} source is not listed`);
});

test("priority upgrade regeneration is idempotent and changes no unrelated site file", () => {
  const temp = mkdtempSync(join(tmpdir(), "family-tripwise-las-vegas-activities-"));
  const copy = join(temp, "site");
  cpSync(join(root, "site"), copy, { recursive: true });

  try {
    const before = new Map(filesUnder(copy).map((path) => [path, readFileSync(join(copy, path))]));
    upgradePriorityPages(copy);
    const afterFirst = new Map(filesUnder(copy).map((path) => [path, readFileSync(join(copy, path))]));
    upgradePriorityPages(copy);
    const afterSecond = new Map(filesUnder(copy).map((path) => [path, readFileSync(join(copy, path))]));

    assert.deepEqual(afterSecond, afterFirst);
    const changed = [...afterFirst].filter(([path, contents]) => !before.get(path)?.equals(contents)).map(([path]) => path);
    assert.deepEqual(changed, []);
  } finally {
    rmSync(temp, { recursive: true, force: true });
  }
});
