import test from "node:test";
import assert from "node:assert/strict";
import { readFileSync } from "node:fs";
import { skiData, skiPage, skiPath } from "./page-generation/ski-page.mjs";
import { dealsHubPage, blackFridayPage, readDealChecks } from "./page-generation/deals-pages.mjs";

// R1 step 2 (D44): the ski page and the two deal hubs keep <title>s ≤60 chars, open with their query
// family and carry no "| Family Tripwise" suffix; og:title (when present) matches the title.
const unesc = (s) => s.replace(/&amp;/g, "&").replace(/&#39;/g, "'").replace(/&quot;/g, '"');
const titleOf = (html) => unesc(html.match(/<title>([\s\S]*?)<\/title>/)[1].trim());
const ogOf = (html) => html.match(/<meta property="og:title" content="([^"]*)">/)?.[1];

const committed = {
  "ski/skiing-near-new-york-city-with-kids.html": "Skiing Near NYC With Kids",
  "deals/index.html": "Family Travel Deals",
  "deals/black-friday-family-travel-deals.html": "Black Friday Family Travel Deals"
};
for (const [page, prefix] of Object.entries(committed)) {
  test(`${page} title is ≤60 chars, starts with the query family and matches og:title`, () => {
    const html = readFileSync(new URL(`../site/${page}`, import.meta.url), "utf8");
    const title = titleOf(html);
    assert.ok(title.length <= 60, `${title} is ${title.length} chars`);
    assert.ok(title.startsWith(prefix), title);
    assert.doesNotMatch(title, /\| Family Tripwise/);
    const og = ogOf(html);
    if (og) assert.equal(unesc(og), title);
  });
}

test("ski title names lift ticket prices only while the page shows them, and counts the hills", () => {
  const data = skiData();
  for (const [slug, city] of Object.entries(data.cities)) {
    // A status source (open or closed) can be read after the prices, so render on the latest read day.
    const lastRead = [city.observed_on, ...city.hills.flatMap((h) => h.sources.map((s) => s.read ?? ""))].sort().at(-1);
    const freshHtml = skiPage(slug, data, lastRead);
    const stale = new Date(Date.parse(`${city.observed_on}T00:00:00Z`) + 31 * 864e5).toISOString().slice(0, 10);
    const staleHtml = skiPage(slug, data, stale);
    for (const [html, prices] of [[freshHtml, true], [staleHtml, false]]) {
      const title = titleOf(html);
      assert.ok(title.length <= 60, `${skiPath(slug)}: ${title} is ${title.length} chars`);
      assert.match(title, new RegExp(`: ${city.hills.length} Hills, `));
      assert.equal(/Prices/.test(title), prices, title);
      const desc = html.match(/<meta name="description" content="([^"]*)">/)[1];
      if (city.description) assert.doesNotMatch(desc, /\$\d|family of 4/, desc);
      else assert.equal(/lift ticket prices for a family of 4/.test(desc), prices, desc);
    }
  }
});

test("deal hub titles stay short on any day", () => {
  const checks = readDealChecks();
  // From the newest check read on; Dec 28 is the first day only the later-offer fallback is open on the Black Friday page.
  // A check's sources can be read a day after its main page (scored_on is the latest), so take the later of both.
  const newest = checks.flatMap((c) => [c.observed_on, c.score?.scored_on].filter(Boolean)).sort().at(-1);
  for (const day of [newest, ...["2026-12-28", "2027-01-10"].filter((d) => d > newest)]) {
    for (const html of [dealsHubPage(checks, day), blackFridayPage(checks, day)]) {
      const title = titleOf(html);
      assert.ok(title.length <= 60, `${day}: ${title}`);
      assert.doesNotMatch(title, /\| Family Tripwise/);
    }
  }
});
