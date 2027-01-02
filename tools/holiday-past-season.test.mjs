import test from "node:test";
import assert from "node:assert/strict";
import { holidayCityPage, pastSeason } from "./page-generation/holiday-city-page.mjs";
import { readFileSync } from "node:fs";

const data = JSON.parse(readFileSync(new URL("./page-generation/holiday-cities.json", import.meta.url)));

// G23 row 1: a city whose outings have all ended keeps the season as a dated record, not an empty page.
test("ended holiday city shows a dated past-season table instead of an empty page", () => {
  const [slug, city] = Object.entries(data.cities).find(([, c]) => c.events.length);
  const after = city.events.map((ev) => ev.end_on).sort().at(-1);
  const day = new Date(`${after}T12:00:00Z`); day.setUTCDate(day.getUTCDate() + 1);
  const html = holidayCityPage(slug, data, day.toISOString().slice(0, 10));
  const r = pastSeason(city);
  assert.match(html, new RegExp(`What Ran in ${r.year}`));
  assert.match(html, /id="holiday-past-title"/);
  assert.equal((html.match(/<tr><th scope="row">/g) ?? []).length, city.events.filter((ev) => !ev.end_unconfirmed).length);
  assert.doesNotMatch(html, /This season's events have ended/);
  // Every priced row keeps its read date; no undated price.
  for (const cell of html.match(/<td class="holiday-cost">[^\n]*?<\/td>/g) ?? []) if (/≈/.test(cell)) assert.match(cell, /read [A-Z][a-z]{2}/);
});

test("pastSeason orders free first and priced low to high", () => {
  const city = { events: [
    { id: "b", start_on: "2026-12-01", end_on: "2026-12-02", cost_low: 90, cost_high: 90, observed_on: "2026-11-20" },
    { id: "a", start_on: "2026-12-05", end_on: "2026-12-06", free: true, observed_on: "2026-11-20" },
    { id: "c", start_on: "2026-11-01", end_on: "2027-01-03", cost_low: 20, cost_high: 40, observed_on: "2026-11-21" },
  ] };
  const r = pastSeason(city);
  assert.deepEqual(r.list.map((ev) => ev.id), ["a", "c", "b"]);
  assert.equal(r.low, 20); assert.equal(r.high, 90); assert.equal(r.year, "2026"); assert.equal(r.last, "2027-01-03");
});

test("outings with no posted end date are never called over", () => {
  const city = { events: [
    { id: "a", name: "Lights", start_on: "2026-12-01", end_on: "2027-01-03", end_unconfirmed: true, free: true, observed_on: "2026-11-20" },
    { id: "b", name: "Show", start_on: "2026-12-05", end_on: "2026-12-06", cost_low: 50, cost_high: 60, observed_on: "2026-11-20", price_observed_on: "2026-12-01" },
    { id: "c", name: "Tree", start_on: "2026-11-05", end_on: "2026-12-06", free: true, observed_on: "2026-10-28" },
  ] };
  const r = pastSeason(city);
  assert.deepEqual(r.list.map((ev) => ev.id), ["c", "b"]);
  assert.deepEqual(r.maybeOpen.map((ev) => ev.id), ["a"]);
  assert.equal(r.last, "2026-12-06");
  assert.equal(r.readFirst, "2026-12-01"); // price reads only, not free cards' reads
});
