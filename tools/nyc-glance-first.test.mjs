import test from "node:test";
import assert from "node:assert/strict";
import { readFileSync } from "node:fs";
import { createFamilyHotelPages } from "./page-generation/family-hotel-pages.mjs";

const read = p => readFileSync(new URL(`../${p}`, import.meta.url), "utf8");
const html = read("site/where-to-stay/new-york-city-family-hotels.html");
const hotels = createFamilyHotelPages({}).hotelCatalog["new-york-city"];

test("comparisons precede the photo and detailed cards without repeated starter layers", () => {
  assert.match(html, /<h1>New York City Family Hotels<\/h1>/);
  assert.ok(html.indexOf('id="nyc-hotel-answer"') < html.indexOf('id="hotel-comparison"'));
  // G14 (owner 2026-10-29): the credited photo sits at the top, after the h1 and before the comparison.
  assert.ok(html.indexOf('</h1>') < html.indexOf('<figure class="licensed-photo hero-photo">'));
  assert.ok(html.indexOf('<figure class="licensed-photo hero-photo">') < html.indexOf('id="hotel-comparison"'));
  assert.ok(html.indexOf('<figure class="licensed-photo hero-photo">') < html.indexOf('id="nyc-hotel-1"'));
  assert.doesNotMatch(html, /Trip-style starts|Hotels covered|Choose the room function before the hotel brand/);
  assert.match(html, /href="\.\/new-york-city-with-kids.html">Compare stay areas/);
  assert.match(html, /alt="A cast-iron bridge among trees in Central Park, New York City\."[^>]+loading="eager"/);
});

test("full price basis occurs once and every price card keeps direct access", () => {
  assert.equal((html.match(/<summary>Full price basis<\/summary>/g) || []).length, 1);
  const cards = [...html.matchAll(/<details class="detail-card hotel-card"[^>]*>([\s\S]*?)<\/details>\n(?=\s*(?:<details class="detail-card|<\/div>))/g)];
  assert.equal(cards.length, 12);
  for (const c of cards) assert.match(c[1], /href="#price-basis"/);
  for (const hotel of hotels) for (const value of [hotel.name, hotel.category, hotel.area, hotel.priceAsk, hotel.familySetup, hotel.reviewSignal, hotel.parentCheck, ...hotel.strengths]) assert.ok(html.includes(value.replaceAll("&", "&amp;").replaceAll('"', "&quot;")), value);
});

test("native scroll region and twelve distinct card destinations need no script", () => {
  assert.match(html, /role="region" aria-label="NYC twelve-hotel comparison" tabindex="0"/);
  for (let i = 1; i <= 12; i++) {
    const table = html.match(/<table class="comparison-table hotel-comparison nyc-compare[^"]*">[\s\S]*?<\/table>/)[0];
    assert.equal((table.match(new RegExp(`href="#nyc-hotel-${i}"`, "g")) || []).length, 1);
    assert.equal((html.match(new RegExp(`id="nyc-hotel-${i}"`, "g")) || []).length, 1);
  }
  const css = read("site/styles.css");
  assert.match(css, /#hotel-comparison\[data-glance-first\] td:first-child \{\s*position: sticky;/);
  assert.match(css, /#nyc-hotel-intro h1 \{\s*font-size: var\(--t-2xl\);/);
});

test("existing CSV is secondary, with historical scope explicit and no new export", () => {
  const disclosure = html.match(/<details><summary>Spreadsheet copy<\/summary>[\s\S]*?<\/details>/)[0];
  assert.doesNotMatch(disclosure, /<details[^>]*\bopen/);
  assert.match(disclosure, /href="\.\.\/downloads\/new-york-city-family-hotels.csv" download/);
  assert.match(disclosure, /Same prices as this page/);
  assert.ok(html.indexOf(disclosure) > html.indexOf('</table>'));
  assert.equal(read("site/downloads/new-york-city-family-hotels.csv"), createFamilyHotelPages({}).newYorkCityHotelComparisonCsv());
});

test("Q17b: the withdrawn October 11 samples for the passed November 8-13 stay are gone; older room checks are replaced", () => {
  for (const id of ["dated-family-budgets", "beacon-suite-budget-rest", "radio-city-dated-price", "tryp-family-budget"]) assert.doesNotMatch(html, new RegExp(`id="${id}"`));
  assert.doesNotMatch(html, /November 8|Nov 8|12,718|4,251|3,154|2,543|2,544|\$631|850\.23|630\.87|\$30\.00/);
  // $250 may return only as the two deposits read on Travelocity (docs/research/nyc-hotel-rooms-fees-2026-12-15.md).
  assert.doesNotMatch(html.replaceAll("a $250 deposit per stay", "").replaceAll("a deposit of $250 a night", ""), /\$250/);
  assert.doesNotMatch(html, /class="hotel-room-note"/);
  assert.match(html, /up to eight with at most two children/);
  assert.match(html, /Google may not include it/);
});
