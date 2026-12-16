import test from 'node:test';
import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';
import { createFamilyHotelPages } from './page-generation/family-hotel-pages.mjs';

const read = path => readFileSync(new URL(`../${path}`, import.meta.url), 'utf8');
const html = read('site/where-to-stay/las-vegas-family-hotels.html');
const lvPages = createFamilyHotelPages({});
const hotels = lvPages.hotelCatalog['las-vegas'];
const fact = lvPages.lasVegasFact;
const esc = value => String(value).replaceAll('&', '&amp;').replaceAll('<', '&lt;').replaceAll('>', '&gt;').replaceAll('"', '&quot;');

test('comparison leads retained routing, larger-room branch and licensed media', () => {
  assert.match(html, /<h1>Las Vegas Family Hotels<\/h1>/);
  assert.match(html, /<title>Top Family Hotels in Las Vegas: 10 Options by Trip Style<\/title>/);
  assert.ok(html.indexOf('id="las-vegas-hotel-answer"') < html.indexOf('id="hotel-comparison"'));
  // G14 (owner 2026-10-29): the credited photo sits at the top, after the h1 and before the comparison.
  assert.ok(html.indexOf('</h1>') < html.indexOf('<figure class="licensed-photo hero-photo">'));
  assert.ok(html.indexOf('<figure class="licensed-photo hero-photo">') < html.indexOf('id="las-vegas-hotel-answer"'));
  assert.ok(html.indexOf('<figure class="licensed-photo hero-photo">') < html.indexOf('id="las-vegas-hotel-1"'));
  assert.ok(html.indexOf('href="#las-vegas-room-fit"') < html.indexOf('<table'));
  assert.match(html, /las-vegas-excalibur-2022\.webp"[^>]+loading="eager"/);
  const spreadsheet = html.match(/<details><summary>Spreadsheet copy<\/summary>([\s\S]*?)<\/details>/)?.[1];
  assert.ok(spreadsheet?.includes('href="../downloads/las-vegas-family-hotels.csv" download'));
  assert.match(spreadsheet, /each hotel(&#39;|')s Google prices, dates, party and price limits/);
});

test('keeps all room, water, sampled-review and historical-price constraints', () => {
  assert.equal(hotels.length, 10);
  for (const hotel of hotels) {
    for (const value of [hotel.name, hotel.category, hotel.area, hotel.priceRange, fact(hotel, 'familySetup'), fact(hotel, 'priceNote'), hotel.reviewSignal, fact(hotel, 'parentCheck'), ...fact(hotel, 'strengths')]) assert.ok(html.includes(esc(value)), value);
  }
  assert.match(html, /so a family of 5 should price two rooms and ask if they connect/);
  assert.equal((html.match(/No cribs and no rollaways/g) || []).length, 2);
  assert.match(html, /Hilton says cribs are not available, while Travelocity lists free cribs/);
  // Q18 (D25, 2026-11-01): the older samples became Google Hotels family-of-four listing prices.
  assert.match(html, /Google does not show the room type, the number of rooms, or which taxes and resort fees are included, so these are estimates, not quotes or family-suite prices/);
});

test('native hotel targets and keyboard region remain stable and scoped', () => {
  assert.match(html, /role="region" aria-label="Las Vegas hotel comparison" tabindex="0"/);
  for (let index = 1; index <= 10; index++) {
    assert.equal((html.match(new RegExp(`href="#las-vegas-hotel-${index}"`, 'g')) || []).length, 1);
    assert.equal((html.match(new RegExp(`id="las-vegas-hotel-${index}"`, 'g')) || []).length, 1);
  }
  const css = read('site/styles.css');
  assert.match(css, /#las-vegas-hotel-intro h1 \{\s*font-size: var\(--t-2xl\)/);
  assert.match(css, /#las-vegas-hotel-intro ~ section #las-vegas-room-fit \{\s*scroll-margin-top: 80px/);
  assert.match(css, /#hotel-comparison\[data-glance-first\] td:first-child \{\s*position: sticky/);
});
