import assert from "node:assert/strict";
import { readFileSync } from "node:fs";
import { dirname, join } from "node:path";
import test from "node:test";
import { fileURLToPath } from "node:url";
import { createFamilyHotelPages } from "./page-generation/family-hotel-pages.mjs";
import { easternDate } from "./page-generation/sitemap.mjs";

// R1 step 1 (OWNER D44): the Las Vegas stay page lists each area's hotels with the hotel page's own weekend figure.
const root = join(dirname(fileURLToPath(import.meta.url)), "..");
const stay = readFileSync(join(root, "site", "where-to-stay", "las-vegas-with-kids.html"), "utf8");
const hotels = readFileSync(join(root, "site", "where-to-stay", "las-vegas-family-hotels.html"), "utf8");
const sectionOf = (html) => html.match(/<section[^>]+id="las-vegas-area-hotels"[\s\S]*?<\/section>/)?.[0] ?? "";
const section = sectionOf(stay);
const esc = (value) => String(value).replaceAll("&", "&amp;").replaceAll("<", "&lt;").replaceAll(">", "&gt;").replaceAll('"', "&quot;");
const pages = createFamilyHotelPages({ esc, pageShell: () => "" });
const today = process.env.FT_BUILD_DATE || easternDate();
const cardOf = (id) => hotels.match(new RegExp(`id="${id}"[\\s\\S]*?</summary>`))?.[0] ?? "";

test("Las Vegas area hotel cards sit after the quick picks and before the base matrix", () => {
  assert.ok(section, "area hotel section present");
  assert.ok(stay.indexOf("Pick your area in one minute") < stay.indexOf('id="las-vegas-area-hotels"'));
  assert.ok(stay.indexOf('id="las-vegas-area-hotels"') < stay.indexOf("What each area is like with kids"));
  assert.equal((section.match(/<article class="quick-pick area-hotel-card/g) || []).length, 6);
});

test("every Las Vegas hotel link resolves to a card on the hotel page and all 10 hotels appear once", () => {
  const ids = [...section.matchAll(/href="\.\/las-vegas-family-hotels\.html#(las-vegas-hotel-\d+)"/g)].map((m) => m[1]);
  assert.equal(ids.length, 10);
  assert.equal(new Set(ids).size, 10);
  for (const id of ids) assert.ok(hotels.includes(`id="${id}"`), id);
});

test("placed Las Vegas hotels match their record's area; Resorts World Hilton sits outside", () => {
  const catalog = pages.hotelCatalog["las-vegas"];
  const areaWords = {
    "Center Strip": ["Center Strip"],
    "North Strip": ["North Strip"],
    "South Strip": ["South Strip"],
    "South of the Strip": ["South Las Vegas Boulevard"],
    "Summerlin (west side)": ["Summerlin"]
  };
  for (const [, area, body] of section.matchAll(/<span>([^<]+)<\/span>\s*([\s\S]*?)<\/article>/g)) {
    for (const [, n] of body.matchAll(/#las-vegas-hotel-(\d+)"/g)) {
      assert.ok(areaWords[area]?.some((word) => catalog[n - 1].area.includes(word)), `${catalog[n - 1].name} in ${area}`);
    }
  }
  assert.doesNotMatch(section, /Outside these/);
  // Hotels outside the guide link to the listing their facts came from and never show a price.
  for (const [name, url] of [["Circus Circus", "ho118583"], ["Golden Nugget", "ho152625/"]]) {
    const row = section.match(new RegExp(`<li><a href="https://www\\.hotels\\.com/${url}">${name}</a>.*?</li>`))?.[0] ?? "";
    assert.match(row, /price not checked/, name);
    assert.doesNotMatch(row.replace(/Hotel fee:<\/b> about \$\d+/, ""), /\$\d/, name);
  }
});

test("Las Vegas prices match the hotel page while live; the expired render shows none and keeps the links", () => {
  if (today < "2027-01-15") {
    const prices = [...section.matchAll(/#(las-vegas-hotel-\d+)">[^<]+<\/a><b>(≈\s\$[\d,]+|\$[\d,]+)/g)];
    assert.equal(prices.length, 7, "seven hotels carry a price (Dec 2)");
    for (const [, id, price] of prices) assert.ok(cardOf(id).includes(`<strong>${price.replace(/\s/, " ")} a night`), `${id} ${price}`);
    // Dec 2 receipts (R3): Grand Chateau, Tahiti Village and Cancun Resort show no price, so the area south of the Strip says so (not sold out).
    const southOfStrip = section.match(/<span>South of the Strip<\/span>[\s\S]*?<\/article>/)[0];
    assert.match(southOfStrip, /<strong class="area-hotel-from area-hotel-none">No price shown<\/strong>\s*<p class="area-hotel-unit">Google listed no price for our sample weekend \(not sold out\)/);
    for (const n of [5, 6]) {
      assert.match(southOfStrip, new RegExp(`#las-vegas-hotel-${n}">[^<]+</a><b><small>no price shown`));
      assert.ok(cardOf(`las-vegas-hotel-${n}`).includes("No price shown"), `hotel ${n}`);
    }
    assert.match(section, /Center Strip<\/span>\s*<strong class="area-hotel-from">from ≈\s\$[\d,]+<\/strong>\s*<p class="area-hotel-unit">a night, family of 4 · hotel fee may be extra/);
    assert.match(section, /Summerlin \(west side\)<\/span>\s*<strong class="area-hotel-from">\$[\d,]+<\/strong>\s*<p class="area-hotel-unit">a night, Saturday only, family of 4 · 1 hotel in our guide/);
    assert.match(section, /which taxes and resort fees are included/);
    assert.equal((section.match(/hotel fee may be extra<\/p>/g) || []).length, 4);
    assert.match(section, /Family of 4 \(2 adults \+ kids 5 and 8\), Fri–Sun, Jan 22–24, 2027 · ≈ is the average of the Friday and Saturday nights · Google Hotels, seen December 2, 2026 · estimates, not quotes\./);
  } else {
    // From January 15, 2027 this fails until `node tools/generate-pages.mjs` re-renders the page.
    assert.doesNotMatch(section.replace(/<span class="area-hotel-facts">.*?<\/li>/g, ""), /Jan 22|\$\d/);
  }
  const expired = sectionOf(pages.lasVegasStayAreaHotels("2027-01-15"));
  assert.doesNotMatch(expired.replace(/<span class="area-hotel-facts">.*?<\/li>/g, ""), /Jan 22|\$\d/);
  assert.equal((expired.match(/#las-vegas-hotel-\d+"/g) || []).length, 10);
});

test("the Las Vegas stay page dates its re-read sources and no longer promises total-night ranges", () => {
  assert.match(stay, /read December 15, 2026, listed on our Las Vegas family hotels page \(New York-New York from a May 2026 copy; .*read November 5\); Golden Nugget and Circus Circus listings were read December 16/);
  assert.match(stay, /bus fares, Fremont Street and Red Rock Canyon December 9; High Roller and the Downtown curfew guide November 12; the Strip curfew and Bellagio fountains December 15-16\. Shark Reef and the coaster come from MGM pages checked July 22, 2026/);
  assert.doesNotMatch(stay, /rough total-night ranges|rough nightly total/);
});

// R1 step 1 (LV persona P2, 11-12): the cost sits on the first phone screen, under the page top and above the photo.
test("the Las Vegas stay cost glance sits under the page top and repeats the area cards' head figures", () => {
  const glance = stay.match(/<section id="las-vegas-stay-glance"[\s\S]*?<\/section>/)?.[0] ?? "";
  assert.ok(glance, "glance present");
  assert.ok(stay.indexOf("</h1>") < stay.indexOf('id="las-vegas-stay-glance"'));
  assert.ok(stay.indexOf('id="las-vegas-stay-glance"') < stay.indexOf('class="container media-section"'));
  assert.ok(stay.indexOf('class="container media-section"') < stay.indexOf('class="container trust-panel"'), "photo before the review note");
  assert.equal((stay.match(/-stay-glance"/g) || []).length, 1);
  if (today < "2027-01-15") {
    const items = [...glance.matchAll(/<li><strong>([^<]+)<\/strong> ([^<]+) <small>/g)];
    assert.ok(items.length >= 1 && items.length <= 4);
    for (const [, figure, area] of items) {
      const head = section.match(new RegExp(`<span>${area.replace(/[/()]/g, "\\$&")}</span>\\s*<strong class="area-hotel-from">([^<]+)</strong>`))?.[1];
      assert.equal(figure.replace("From", "from"), head, area);
    }
    assert.match(glance, /Family of 4 \(2 adults \+ kids 5 and 8\), Fri–Sun, Jan 22–24, 2027\. Estimates; taxes, hotel fees and parking not shown:/);
    assert.match(glance, /<p class="q18-basis">Google Hotels, seen December 2, 2026; ≈ is the Fri–Sat average\. Room size and count not shown: confirm it sleeps 4\. <a/);
    assert.doesNotMatch(glance, /room type not shown|price for 4 guests/);
    assert.match(glance, />All\u00a0\d+\u00a0hotels</);
    assert.match(glance, />Hotels\u00a0by\u00a0area</);
    assert.match(glance, /<small>\(Red\u00a0Rock, Saturday only\)<\/small>/, "hotel names do not wrap in rooms mode");
    assert.match(glance, /<p class="q18-basis">South of the Strip: no price for this weekend\. Downtown \/ Fremont: price not checked\.<\/p>/); // Dec 2
  }
  const expired = pages.lasVegasStayAreaGlance("2027-01-15");
  assert.doesNotMatch(expired, /Jan 22|\$\d/);
  assert.match(expired, /No current family price is shown/);
});

// Dec 16 rebuild: fee, parking and pool come from the hotel page's record, so the two pages cannot disagree.
test("each Las Vegas hotel row repeats the hotel page's nightly fee and pool status, and the cost line its 2-night total", () => {
  const rows = [...section.matchAll(/#(las-vegas-hotel-\d+)">[^<]+<\/a>.*?<span class="area-hotel-facts">(.*?)<\/span><\/li>/g)];
  assert.equal(rows.length, 10);
  const fees = [];
  for (const [, id, text] of rows) {
    const full = hotels.slice(hotels.indexOf(`id="${id}"`)).split("</article>")[0].toLowerCase();
    const fee = text.match(/Hotel fee:<\/b> about \$(\d+) a night/)?.[1];
    if (fee) { fees.push(Number(fee)); assert.ok(full.includes(`about $${fee} a night`), `${id} fee`); } else assert.match(text, /Hotel fee:<\/b> none/);
    assert.ok(full.includes(text.split("Pool:</b> ")[1].replace("</span>", "").toLowerCase()), `${id} pool`);
  }
  // The booking check's static numbers match the record.
  assert.equal(fees.length, 9);
  assert.match(stay, new RegExp(`Nine of our 10 hotels charge one, about \\$${Math.min(...fees)} to \\$${Math.max(...fees)} a night`));
  if (today < "2027-01-15") {
    const total = stay.match(/2 nights with a car, if the hotel fee is extra:<\/strong> <strong>≈\u00a0(\$[\d,]+)<\/strong> Excalibur, <strong>≈\u00a0\$1,053<\/strong> Vdara\. Before any tax not shown/)?.[1];
    assert.ok(total && hotels.includes(`≈\u00a0${total}`), "2-night total is on the hotel page");
  }
  assert.doesNotMatch(pages.lasVegasStayAreaGlance("2027-01-15"), /2 nights with a car|Winter pools/);
  const spring = sectionOf(pages.lasVegasStayAreaHotels("2027-03-01"));
  assert.doesNotMatch(spring, /closed until|2027|\bmarch to/);
  // The static text never names a lowest price, so nothing is left to expire when the prices do.
  assert.doesNotMatch(stay, /lowest (weekend )?price/i);
});
