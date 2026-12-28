// /findings/ hub (OWNER D74): cards come from each finding's own frozen record, never typed in; no empty slots.
import test from "node:test";
import assert from "node:assert/strict";
import { christmasHotelFinding, findingsHubPage, findings } from "./page-generation/findings-hub-page.mjs";
import { readPastStudyFile } from "./page-generation/holiday-hotel-study.mjs";
import { siteFooter } from "./page-generation/site-chrome.mjs";

test("Christmas hotel card matches the frozen D67 record", () => {
  const f = christmasHotelFinding("2026-12-28");
  const set = readPastStudyFile().sets.find((s) => s.set === "christmas");
  const nyc = set.cities.find((c) => c.name === "New York City");
  const lv = set.cities.find((c) => c.name === "Las Vegas");
  assert.equal(f.figure, `+${nyc.medianChange}%`);
  assert.equal(f.headline, "Christmas weekend: the typical New York City hotel price more than doubled");
  assert.equal(f.lowFigure, `−${Math.abs(lv.medianChange)}%`);
  assert.match(f.sample, new RegExp(`The same ${nyc.hotels} hotels in New York City`));
  assert.match(f.example, /New York Marriott Marquis, 2 nights ≈ \$824 in January vs ≈ \$1,921 at Christmas/);
  assert.equal(lv.medianChange, -10);
});

test("hub shows only published findings, no empty slots", () => {
  const html = findingsHubPage("2026-12-28");
  assert.equal(findings("2026-12-28").length, (html.match(/class="container answer-box"/g) || []).length);
  assert.doesNotMatch(html, /coming soon/i);
  assert.match(html, /<link rel="canonical" href="https:\/\/familytripwise.com\/findings\/">/);
  assert.match(html, /href="\.\.\/holidays\/holiday-hotel-prices-family-of-4\.html#past-christmas-2026"/);
  assert.doesNotMatch(html, /holiday-family-travel-deals-checked/, "the D72 offer list is not a finding (plan, 12-28)");
});

test("hub refuses to render without a finding", () => {
  assert.throws(() => findingsHubPage("2026-12-01"), /no finding/);
});

test("site footer links the hub", () => {
  assert.match(siteFooter("../", "x.html"), /<a href="\.\.\/findings\/">What we found<\/a>/);
});
