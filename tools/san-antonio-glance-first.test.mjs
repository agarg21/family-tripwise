import test from "node:test";
import assert from "node:assert/strict";
import { readFileSync } from "node:fs";
import { createFamilyHotelPages } from "./page-generation/family-hotel-pages.mjs";

const read = path => readFileSync(new URL(`../${path}`, import.meta.url), "utf8");
const html = read("site/where-to-stay/san-antonio-family-hotels.html");
const hotels = createFamilyHotelPages({}).hotelCatalog["san-antonio"];
const esc = value => String(value).replaceAll("&", "&amp;").replaceAll("<", "&lt;").replaceAll(">", "&gt;").replaceAll('"', "&quot;");

test("San Antonio comparison leads retained routing, media and hotel disclosures", () => {
  assert.match(html, /<h1>San Antonio Family Hotels<\/h1>/);
  assert.match(html, /<title>Top Family Hotels in San Antonio: 12 Options by Trip Style<\/title>/);
  assert.ok(html.includes('id="san-antonio-hotel-answer"') && html.indexOf('id="san-antonio-hotel-answer"') < html.indexOf('</table>'));
  // G14 (owner 2026-10-29): the credited photo sits at the top, after the h1 and before the comparison.
  assert.ok(html.indexOf('</h1>') < html.indexOf('<figure class="licensed-photo hero-photo">'));
  assert.ok(html.indexOf('<figure class="licensed-photo hero-photo">') < html.indexOf("Pick the closest version of your trip"));
  assert.ok(html.indexOf('<figure class="licensed-photo hero-photo">') < html.indexOf('id="san-antonio-hotel-1"'));
  assert.equal((html.match(/<article class="quick-pick">/g) || []).length, 6);
  assert.match(html, /san-antonio-hyatt-regency-atrium-2017\.webp"[^>]+loading="eager"/);
  assert.match(html, /CC BY 2\.0/);
  assert.doesNotMatch(html, /downloads\/.*\.csv|Spreadsheet copy/);
});

test("every unique room, water, rest and historical-price limit remains", () => {
  assert.equal(hotels.length, 12);
  for (const hotel of hotels) for (const value of [hotel.name,hotel.category,hotel.area,hotel.familySetup,hotel.reviewSignal,...hotel.strengths]) assert.ok(html.includes(esc(value)), value);
  assert.match(html, /Official resort page re-read December 8, 2026/);
  assert.match(html, /studios and one-bedroom villas sleep up to four/);
  assert.match(html, /two-bedroom villas up to eight \(a September 30 check also listed a six-adult limit\)/);
  assert.match(html, /not a five-person quote/);
  assert.match(html, /Room-rest notice checked September 22, 2026/);
  assert.match(html, /five entry wristbands per room/);
  assert.match(html, /Older samples are no longer shown because their stays have passed/);
  assert.match(html, /Official hotel pages:<\/strong> 9 of 12 read October 23 to December 8, 2026/);
});

test("existing native card links and keyboard region keep their stable targets", () => {
  assert.match(html, /role="region" aria-label="San Antonio hotel comparison" tabindex="0"/);
  for (let index=1;index<=12;index++) {
    assert.equal((html.match(new RegExp(`href="#san-antonio-hotel-${index}"`,"g")) || []).length, 1);
    assert.equal((html.match(new RegExp(`id="san-antonio-hotel-${index}"`,"g")) || []).length, 1);
  }
  const css = read("site/styles.css");
  assert.match(css, /#san-antonio-hotel-intro h1 \{\s*font-size: var\(--t-2xl\)/);
  assert.match(css, /#san-antonio-hotel-intro ~ section details\.hotel-card \{\s*scroll-margin-top: 80px/);
  assert.match(css, /#hotel-comparison\[data-glance-first\] td:first-child \{\s*position: sticky/);
});
