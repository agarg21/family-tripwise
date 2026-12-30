import assert from "node:assert/strict";
import { readFileSync } from "node:fs";
import { dirname, join } from "node:path";
import test from "node:test";
import { fileURLToPath } from "node:url";
import { createFamilyHotelPages } from "./page-generation/family-hotel-pages.mjs";
import { stripSiteChrome } from "./page-generation/site-chrome.mjs";
import { easternDate } from "./page-generation/sitemap.mjs";

// Holiday price columns in the download: Christmas leaves on Dec 18, New Year's on Dec 25 (7 days before arrival).
const buildDay = process.env.FT_BUILD_DATE || easternDate();
const holidayColumns = (buildDay < "2026-12-18") + (buildDay < "2026-12-25");

const root = join(dirname(fileURLToPath(import.meta.url)), "..");
const pagePath = join(root, "site", "where-to-stay", "las-vegas-family-hotels.html");

// The Jan 22 weekend leaves the page Jan 15, 2027 (a week before arrival); holiday tables leave Dec 18 and Dec 25.
const weekendLive = buildDay < "2027-01-15";
// Winter pool wording (read Dec 15, 2026) leaves the page March 1, 2027.
const winterLive = buildDay < "2027-03-01";

function schemas(html) {
  return [...html.matchAll(/<script type="application\/ld\+json">([\s\S]*?)<\/script>/g)].map((match) => JSON.parse(match[1]));
}

test("publishes one canonical ten-hotel Las Vegas comparison", () => {
  const html = readFileSync(pagePath, "utf8");
  const sitemap = readFileSync(join(root, "site", "sitemap.xml"), "utf8");
  const names = [
    "Mandalay Bay Resort and Casino",
    "Four Seasons Hotel Las Vegas",
    "Vdara Hotel &amp; Spa",
    "Marriott's Grand Chateau",
    "Tahiti Village Resort",
    "Hilton Vacation Club Cancun Resort Las Vegas",
    "Excalibur Hotel &amp; Casino",
    "New York-New York Hotel &amp; Casino",
    "Las Vegas Hilton at Resorts World",
    "Red Rock Casino Resort &amp; Spa"
  ];

  assert.match(html, /<title>Top Family Hotels in Las Vegas: 10 Options by Trip Style<\/title>/);
  assert.match(html, /<h1>Las Vegas Family Hotels<\/h1>/);
  assert.match(html, /<link rel="canonical" href="https:\/\/familytripwise\.com\/where-to-stay\/las-vegas-family-hotels\.html">/);
  assert.doesNotMatch(html, /<meta[^>]+name="robots"[^>]+noindex/i);
  assert.equal((sitemap.match(/https:\/\/familytripwise\.com\/where-to-stay\/las-vegas-family-hotels\.html/g) || []).length, 1);
  for (const name of names) assert.ok(html.includes(name), `missing ${name}`);
  assert.equal((html.match(/<details class="detail-card hotel-card" id="las-vegas-hotel-\d+"/g) || []).length, 10);
  assert.equal((html.match(/<summary>Themes in online reviews sampled July 2026<\/summary>/g) || []).length, 10);
  assert.equal((html.match(/https:\/\/www\.google\.com\/maps\/search\/\?api=1&amp;query=/g) || []).length, 10);
  // G18 (D39): a Fri-Sun weekend for 2 adults + kids 5 and 8; figures tested in tools/las-vegas-weekend-prices.test.mjs.
  assert.match(html, /<th>Weekend price \(family of 4\)<\/th>/);
  if (weekendLive) assert.match(html, /Google Hotels listing prices per night for 2 adults \+ kids 5 and 8/);
  if (weekendLive) assert.ok(html.indexOf("Cheapest first where both nights were priced") < html.indexOf('<table class="comparison-table hotel-comparison'));
  for (const label of ["Room for 4", "Weekend price", "Nightly hotel fee", "Parking a day", "Breakfast", winterLive ? "Pool this winter" : "Pool"]) assert.equal((html.match(new RegExp(`<dt>${label}</dt>`, "g")) || []).length, 10, label);
  assert.doesNotMatch(html, /\$\d[\d,]*-\$\d[\d,]*\+|planning band|Planning USD|Older sample\b|\(Jul 22\)|\$106\b|\$119\b|September 16|Room capacity checked/);
  assert.doesNotMatch(html, /rough total nightly price|Rough total\/night/);
  if (weekendLive) assert.match(html, /Google family prices seen:<\/strong> December 2, 2026/);
  assert.match(html, /MGM's own pages \(Mandalay Bay, Vdara, Excalibur, New York-New York\) could not be read again\.[^<]*July 22, 2026/);
  assert.match(html, /Hilton says cribs are not available, while Travelocity lists free cribs, so ask the resort/);
  assert.match(html, /images\/las-vegas-excalibur-2022\.webp/);
  assert.match(html, /width="1600" height="1068"/);
  assert.match(html, /Alberto-g-rovi/);
  assert.match(html, /creativecommons\.org\/licenses\/by\/3\.0\//);
  assert.match(html, /Excalibur, one of the 10 hotels below[^<]*September 2022\./);
  assert.match(html, /CC BY 3\.0<\/a>\. Resized and cropped\.<\/figcaption>/);
  assert.doesNotMatch(html, /Special:Redirect\/file\/Bellagio/);
  assert.doesNotMatch(html, /review[- ]signal/i);
  assert.doesNotMatch(html, /personally stayed|safest|quietest|best overall/i);
});

test("keeps visible FAQ and schema aligned", () => {
  const html = readFileSync(pagePath, "utf8");
  const blocks = schemas(html);
  const itemList = blocks.find((block) => block["@type"] === "ItemList");
  const faq = blocks.find((block) => block["@type"] === "FAQPage");

  assert.equal(itemList.itemListElement.length, 10);
  assert.equal(faq.mainEntity.length, winterLive ? 4 : 3);
  assert.equal((html.match(/<details class="detail-card hotel-card faq-card">/g) || []).length, winterLive ? 4 : 3);
  const visible = html.slice(0, html.indexOf('<script type="application/ld+json">'));
  for (const question of faq.mainEntity.map((item) => item.name)) {
    assert.ok(visible.includes(`<h3 class="hotel-card-title">${question}</h3>`), `FAQ is not visible: ${question}`);
  }
  const priceAnswer = faq.mainEntity.find((item) => item.name.includes("resort fees and taxes")).acceptedAnswer.text;
  if (weekendLive) assert.match(priceAnswer, /Google Hotels listing prices per night for 2 adults and kids 5 and 8, Fri–Sun, Jan 22–24, 2027, seen December 2, 2026/);
  assert.ok(visible.includes(priceAnswer));
  for (const item of itemList.itemListElement) assert.match(item.description, /(; Google Hotels listing (≈ )?\$[\d,]+ per night(, (Friday|Saturday) only)? for 2 adults \+ kids 5 and 8 \(Fri–Sun, Jan 22–24, 2027\), seen December 2, 2026; estimate, not a quote|no current family-of-4 price shown; check live rate)$/);
});

test("routes from home, the stay guide, and the activity decision flow", () => {
  const home = stripSiteChrome(readFileSync(join(root, "site", "index.html"), "utf8"));
  const stay = stripSiteChrome(readFileSync(join(root, "site", "where-to-stay", "las-vegas-with-kids.html"), "utf8"));
  const activity = stripSiteChrome(readFileSync(join(root, "site", "things-to-do", "las-vegas-with-kids.html"), "utf8"));

  assert.match(home, /href="\.\/where-to-stay\/las-vegas-family-hotels\.html"/);
  assert.match(stay, /href="\.\/las-vegas-family-hotels\.html"/);
  assert.equal((activity.match(/href="\.\.\/where-to-stay\/las-vegas-family-hotels\.html"/g) || []).length, 1);
});

test("routes a party of five or more to two-bedroom units without implying price or availability", () => {
  const html = readFileSync(pagePath, "utf8");
  const pick = html.match(/<li id="las-vegas-room-fit">([\s\S]*?)<\/li>/)[1];
  assert.match(pick, /Two-bedroom units at Grand Chateau \(8\), Tahiti Village \(8\) or Cancun Resort \(6\)/);
  assert.match(pick, /href="\.\/las-vegas-family-hotel-rooms\.html"/);
  assert.doesNotMatch(pick, /\$|guaranteed|available for your dates|best for every family/i);
  for (const text of ["two-bedroom villas sleep 8 (Travelocity)", "The two-bedroom suite sleeps 8 (Travelocity)", "two-bedroom suites sleep 6 (Travelocity)", "a family of 5 should price two rooms and ask if they connect"]) assert.ok(html.includes(text), text);
});

test("fees, car totals and winter pools come from one record, and winter wording expires", () => {
  const pages = createFamilyHotelPages({ esc: (value) => String(value), pageShell: ({ body }) => body });
  const { lasVegasBasics: basics, hotelCatalog } = pages;
  assert.deepEqual(Object.keys(basics).sort(), hotelCatalog["las-vegas"].map((hotel) => hotel.shortName).sort());
  const built = pages.lasVegasFamilyHotelPage("2026-12-16");
  assert.match(built, /9 of the 10 charge a nightly hotel fee, about \$40–\$62\./);
  // 2-night price + 2 nights of the fee + 2 days of the cheapest parking.
  assert.deepEqual(Object.fromEntries(Object.entries(basics).map(([name, item]) => [name, [item.fee, item.park]])), { // docs/research/las-vegas-hotel-rooms-fees-pools-2026-12-15.md
    "Mandalay Bay": [56.69, 20], "Four Seasons": [62.36, 45], Vdara: [62.36, 40], "Grand Chateau": [null, 25], "Tahiti Village": [44.07, 0], "Cancun Resort": [39.55, 0], Excalibur: [51.02, 20], "New York-New York": [51.02, 20], "Resorts World Hilton": [62.36, 25], "Red Rock": [62.15, 0]
  });
  for (const [name, total] of [["Excalibur", 541], ["Mandalay Bay", 832], ["Vdara", 1053], ["Resorts World Hilton", 1348]]) {
    assert.ok(built.includes(`<b>≈ $${total.toLocaleString("en-US")}</b>`), `${name} ${total}`);
  }
  assert.equal((built.match(/class="with-car"/g) || []).length, 4, "only hotels with both nights priced get a total");
  for (const item of Object.values(basics)) if (item.park) assert.ok(item.parking.includes(`$${item.park}`), item.parking);
  assert.match(built, /5 list no open pool this winter/);
  assert.match(built, /Which Las Vegas hotel pools are open in winter\?/);
  assert.match(built, /Heated main pool closed for repairs, expected back Jan 4, 2027/); // docs/research/las-vegas-tahiti-pool-2026-12-29.md
  assert.match(pages.lasVegasFamilyHotelPage("2027-01-03"), /expected back Jan 4, 2027/);
  const january = pages.lasVegasFamilyHotelPage("2027-01-04");
  assert.match(january, /Ask if the heated main pool has reopened after winter work/);
  assert.doesNotMatch(january, /due back|closed until Jan|expected back Jan 4|\(heated main pool due back|expects its heated/);
  const unpriced = pages.lasVegasFamilyHotelPage("2027-01-15");
  assert.doesNotMatch(unpriced, /lowest 2-night price|Lowest weekend price|Lowest price|With car \+ fee/i);
  const spring = pages.lasVegasFamilyHotelPage("2027-03-01");
  assert.doesNotMatch(spring, /this winter|for the winter|for winter|Closed until|in January|due back|closed for the season/);
  assert.doesNotMatch(pages.lasVegasHotelComparisonCsv("2027-03-01"), /this winter|Closed until|due back/);
});

test("renders the page from the same hotel room records used in the branch", () => {
  const esc = (value) => String(value).replaceAll("&", "&amp;").replaceAll("<", "&lt;").replaceAll(">", "&gt;").replaceAll('"', "&quot;");
  const pages = createFamilyHotelPages({ esc, pageShell: ({ body }) => body });
  const rendered = pages.lasVegasFamilyHotelPage();
  assert.ok(readFileSync(pagePath, "utf8").replace(/<p class="holiday-nudge">.*?<\/p>/, "").includes(rendered), "generated body differs from the record renderer"); // the G17 holiday nudge is placed after rendering
  assert.equal((rendered.match(/<th>/g) || []).length, 4 + 4 * (buildDay < "2026-12-18" ? 2 : buildDay < "2026-12-25" ? 1 : 0)); // comparison + each live holiday table
  for (const source of ["https://tahitivillage.com/resort-experiences-amenities/pool-lazy-river/", "https://www.rwlasvegas.com/pools/", "https://redrockresort.com/see-and-do/pool/", "https://www.fourseasons.com/lasvegas/services-and-amenities/"]) assert.ok(rendered.includes(`href="${source}"`), source);
});

test("exports the same ten hotels with dated price and capacity limits", () => {
  const esc = (value) => String(value).replaceAll("&", "&amp;").replaceAll("<", "&lt;").replaceAll(">", "&gt;").replaceAll('"', "&quot;");
  const pages = createFamilyHotelPages({ esc, pageShell: ({ body }) => body });
  const html = readFileSync(pagePath, "utf8");
  const csv = readFileSync(join(root, "site", "downloads", "las-vegas-family-hotels.csv"), "utf8");
  const rows = csv.trimEnd().split("\n").map((line) => [...line.matchAll(/"((?:[^"]|"")*)"(?:,|$)/g)].map((match) => match[1].replaceAll('""', '"')));

  assert.equal(csv, pages.lasVegasHotelComparisonCsv());
  assert.equal(rows.length, 11);
  assert.equal(rows[0].length, 19 + holidayColumns);
  assert.ok(rows.every((row) => row.length === 19 + holidayColumns));
  for (const [heading, pattern] of [["Nightly hotel fee", /^(About \$\d+ a night|None \(Marriott\))$/], ["Parking a day", /Free|\$\d+/], ["Room for 4", /queens|king/i]]) for (const row of rows.slice(1)) assert.match(row[rows[0].indexOf(heading)], pattern);
  for (const row of rows.slice(1)) {
    if (weekendLive) assert.match(row[3], /^((≈ )?\$[\d,]+ per night|No price shown on Dec 2)/);
    assert.equal(row[4 + holidayColumns], "2 adults + kids 5 and 8");
    assert.equal(row[5 + holidayColumns], "December 2, 2026");
    if (weekendLive) assert.match(row[6 + holidayColumns], /these are estimates, not quotes or family-suite prices/);
    assert.equal(row.at(-1), "https://familytripwise.com/where-to-stay/las-vegas-family-hotels.html#hotel-comparison");
    assert.ok(html.includes(esc(row[0])));
  }
  assert.match(html, /<section id="hotel-comparison" class="band" data-glance-first>/);
  assert.match(html, /href="\.\.\/downloads\/las-vegas-family-hotels\.csv" download/);
  assert.match(html, /href="https:\/\/familytripwise\.com\/where-to-stay\/las-vegas-family-hotels\.html#hotel-comparison"/);
});
