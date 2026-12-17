import assert from "node:assert/strict";
import { stripSiteChrome } from "./page-generation/site-chrome.mjs";
import { cpSync, mkdtempSync, readFileSync, readdirSync, rmSync, statSync } from "node:fs";
import { tmpdir } from "node:os";
import { dirname, join, relative } from "node:path";
import test from "node:test";
import { fileURLToPath } from "node:url";

import { upgradePriorityPages } from "./upgrade-priority-pages.mjs";
import { teenPages } from "./page-generation/upgrade-page-data.mjs";

const root = join(dirname(fileURLToPath(import.meta.url)), "..");
const target = "things-to-do/new-york-city-with-teens.html";

function schemas(html) {
  return [...html.matchAll(/<script type="application\/ld\+json">([\s\S]*?)<\/script>/g)].map((match) => JSON.parse(match[1]));
}

function filesUnder(directory, base = directory) {
  return readdirSync(directory).flatMap((name) => {
    const path = join(directory, name);
    return statSync(path).isDirectory() ? filesUnder(path, base) : [relative(base, path)];
  });
}

test("keeps one canonical, indexable twelve-choice New York City teen page", () => {
  const html = readFileSync(join(root, "site", target), "utf8");
  const sitemap = readFileSync(join(root, "site", "sitemap.xml"), "utf8");
  const names = [
    "High Line",
    "Nintendo NEW YORK and Harry Potter New York stores",
    "Brooklyn Bridge walk, DUMBO and the ferry back",
    "MoMA",
    "Museum of the Moving Image",
    "Tenement Museum tour",
    "Edge observation deck",
    "Intrepid Museum",
    "SPYSCAPE or SPYGAMES",
    "SUMMIT One Vanderbilt",
    "Yankee Stadium Classic Tour",
    "One Broadway show"
  ];

  assert.match(html, /<title>Things to Do in New York City With Teens: 12 Picks and Costs<\/title>/);
  assert.match(html, /<h1>Things to Do in New York City With Teens: 12 Picks With Costs<\/h1>/);
  assert.match(html, /<link rel="canonical" href="https:\/\/familytripwise\.com\/things-to-do\/new-york-city-with-teens\.html">/);
  assert.doesNotMatch(html, /<meta[^>]+name="robots"[^>]+noindex/i);
  assert.equal((sitemap.match(/https:\/\/familytripwise\.com\/things-to-do\/new-york-city-with-teens\.html/g) || []).length, 1);
  assert.match(html, /Prices and rules checked:<\/strong> December 15-16, 2026/);
  assert.doesNotMatch(html, /July 26, 2026|November 1, 2026/);
  for (const name of names) assert.ok(html.includes(name), `missing ${name}`);
  assert.equal((html.match(/<tbody>[\s\S]*?<\/tbody>/)?.[0].match(/<tr>/g) || []).length, 12);
});

test("uses a compact teen-choice flow with mixed-age and current-decision support", () => {
  const html = readFileSync(join(root, "site", target), "utf8");

  assert.equal((html.match(/<article class="quick-pick">/g) || []).length, 5);
  assert.equal((html.match(/<article class="detail-card">/g) || []).length, 5);
  assert.equal((html.match(/<article class="plan-card">/g) || []).length, 4);
  assert.match(html, /Check these before you buy/);
  assert.match(html, /teen choose one main stop/i);
  assert.match(html, /mixed-age/i);
  assert.match(html, /class="comparison-scroll ds-table teen-ds"/);
  assert.doesNotMatch(html, /<h4>Pair nearby<\/h4><p>(?:undefined)?<\/p>/);
  assert.doesNotMatch(html, /<p>undefined<\/p>/);
  assert.doesNotMatch(html, /Best overall|Best-fit activities for teens|More independence, fewer little-kid compromises/i);
  assert.doesNotMatch(html, /personally stayed|personally visited|personally verified|safe neighborhood/i);
});

test("aligns visible FAQ, schema, official checks, sources, and cluster routes", () => {
  const html = readFileSync(join(root, "site", target), "utf8");
  const blocks = schemas(html);
  const itemList = blocks.find((block) => block["@type"] === "ItemList");
  const faq = blocks.find((block) => block["@type"] === "FAQPage");

  assert.equal(itemList.itemListElement.length, 12);
  assert.equal(faq.mainEntity.length, 4);
  assert.equal((html.match(/<details class="detail-card hotel-card faq-card">/g) || []).length, 4); // D52 (#12): answers open on tap
  const visible = html.slice(0, html.indexOf('<script type="application/ld+json">'));
  for (const question of faq.mainEntity.map((item) => item.name)) {
    assert.ok(visible.includes(`<h3 class="hotel-card-title">${question}</h3>`), `FAQ is not visible: ${question}`);
  }

  for (const required of [
    "40 inches tall",
    "under 16 must stay with an adult the whole visit",
    "under 13 play with an adult, and under 18 need an adult to sign the waiver",
    "ages 14 and under need an adult",
    "16 and under free",
    "movingimage.org/visit/",
    "summitov.com/ticketterms/",
    "new-york-city-family-hotels.html",
    "new-york-city-with-kids.html",
    "family-itinerary/new-york-city-with-kids.html",
    "Main_Concourse,_Grand_Central_Terminal,_August_30,_2024_-_001.jpg"
  ]) assert.match(html, new RegExp(required));
});

test("family-of-4 totals add up from the posted prices", () => {
  const rows = teenPages[target].rows, cost = (name) => rows.find((r) => r[0].startsWith(name))[1];
  const total = (name) => Number(cost(name).split("\n")[0].match(/\$(\d+)/)[1]);
  assert.equal(total("Brooklyn Bridge"), 4 * 5);
  assert.equal(total("MoMA"), 2 * 30);
  assert.equal(total("Museum of the Moving"), 2 * 20 + 2 * 10 + 4 * 1.5);
  assert.equal(total("Tenement"), 4 * (30 + 3));
  assert.equal(total("Edge"), 4 * 36);
  assert.equal(total("Intrepid"), 4 * 38);
  assert.equal(total("SPYSCAPE"), 4 * 39);
  assert.equal(total("SUMMIT"), 4 * 39 + 3);
  assert.equal(total("Yankee"), 4 * 44);
  assert.equal(total("One Broadway"), Math.round(4 * 142.66));
  const order = rows.slice(2).map((r) => total(r[0]));
  assert.deepEqual(order, [...order].sort((a, b) => a - b), "rows run cheapest first");
  assert.match(cost("SUMMIT"), new RegExp(`-\\$${4 * 44 + 3} for 4`));
  const plans = JSON.stringify(teenPages[target].plans);
  assert.ok(plans.includes(`≈\u00a0$${total("MoMA") + total("Brooklyn Bridge") + total("Edge")} for 4`));
  assert.ok(plans.includes(`≈\u00a0$${224 + total("Intrepid")} for 4`));
  assert.ok(plans.includes(`≈\u00a0$${total("MoMA") + total("Museum of the Moving") + total("SPYSCAPE")}`));
  assert.ok(plans.includes(`≈\u00a0$${2 * 38 + 38 + 28} for 2 adults`));
});

test("no page text widens a minor rule or promises independent entry", () => {
  const html = readFileSync(join(root, "site", target), "utf8");
  assert.doesNotMatch(html, /SPYGAMES[^.]{0,40}under 16|17-year-old qualifies|can enter independently/i);
  assert.match(html, /No page says whether a 17-year-old counts as the adult/);
});

test("routes from the all-ages page and home while preserving one sitemap URL", () => {
  const home = stripSiteChrome(readFileSync(join(root, "site", "index.html"), "utf8"));
  const allAges = readFileSync(join(root, "site", "things-to-do/new-york-city-with-kids.html"), "utf8");
  const sitemap = readFileSync(join(root, "site", "sitemap.xml"), "utf8");

  assert.match(home, /href="\.\/things-to-do\/new-york-city-with-teens\.html"/);
  assert.match(allAges, /href="\.\/new-york-city-with-teens\.html"/);
  assert.match(allAges, /Use the specialist when an older child should choose/);
  assert.equal((sitemap.match(/new-york-city-with-teens\.html/g) || []).length, 1);
});

test("five-column comparison turns into phone cards", () => {
  const html = readFileSync(join(root, "site", target), "utf8");
  const css = readFileSync(join(root, "site", "styles.css"), "utf8");
  const table = html.match(/id="nyct-activity-comparison"[\s\S]*?<\/table>/)[0];
  assert.equal((table.match(/<th scope="col">/g) || []).length, 5);
  assert.equal((table.match(/role="rowheader"/g) || []).length, 12);
  assert.match(css, /:is\(#lv-activity-comparison, #nyct-activity-comparison(?:, #chit-activity-comparison)?(?:, #orl-activity-comparison)?\) \.comparison-table \{ min-width: 0; width: 100%/);
  assert.doesNotMatch(css, /nyc-teen-/);
});

test("priority regeneration is idempotent and changes no unrelated site file", () => {
  const temp = mkdtempSync(join(tmpdir(), "family-tripwise-nyc-teen-"));
  const copy = join(temp, "site");
  cpSync(join(root, "site"), copy, { recursive: true });

  try {
    const before = new Map(filesUnder(copy).map((path) => [path, readFileSync(join(copy, path))]));
    upgradePriorityPages(copy);
    const after = new Map(filesUnder(copy).map((path) => [path, readFileSync(join(copy, path))]));
    assert.deepEqual(after, before);
  } finally {
    rmSync(temp, { recursive: true, force: true });
  }
});
