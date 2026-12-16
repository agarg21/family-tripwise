import assert from "node:assert/strict";
import { execFileSync } from "node:child_process";
import { cpSync, mkdtempSync, readFileSync, readdirSync, rmSync, statSync } from "node:fs";
import { tmpdir } from "node:os";
import { dirname, join, relative } from "node:path";
import test from "node:test";
import { fileURLToPath } from "node:url";
import { createFamilyHotelPages } from "./page-generation/family-hotel-pages.mjs";
import { stripSiteChrome } from "./page-generation/site-chrome.mjs";
import { easternDate } from "./page-generation/sitemap.mjs";

// Holiday price columns in the download: Christmas leaves on Dec 18, New Year's on Dec 25 (7 days before arrival).
const buildDay = process.env.FT_BUILD_DATE || easternDate();
const holidayColumns = (buildDay < "2026-12-18") + (buildDay < "2026-12-25");

// Q17b: the Google Hotels family listings leave the committed page on 2027-01-08 (tools/nyc-google-sample.test.mjs).
const listingsLive = (process.env.FT_BUILD_DATE || easternDate()) < "2027-01-15";

const root = join(dirname(fileURLToPath(import.meta.url)), "..");
const pagePath = join(root, "site", "where-to-stay", "new-york-city-family-hotels.html");

function schemas(html) {
  return [...html.matchAll(/<script type="application\/ld\+json">([\s\S]*?)<\/script>/g)].map((match) => JSON.parse(match[1]));
}

function filesUnder(directory, base = directory) {
  return readdirSync(directory).flatMap((name) => {
    const path = join(directory, name);
    return statSync(path).isDirectory() ? filesUnder(path, base) : [relative(base, path)];
  });
}

test("publishes one canonical 12-hotel New York City comparison", () => {
  const html = readFileSync(pagePath, "utf8");
  const sitemap = readFileSync(join(root, "site", "sitemap.xml"), "utf8");
  const names = [
    "Hotel Beacon",
    "Homewood Suites by Hilton New York/Midtown Manhattan Times Square-South",
    "Residence Inn by Marriott New York Manhattan/Central Park",
    "Radio City Apartments",
    "Embassy Suites by Hilton New York Manhattan Times Square",
    "TRYP by Wyndham New York City Times Square / Midtown",
    "The Kimberly Hotel",
    "New York Marriott Marquis",
    "Conrad New York Downtown",
    "Lotte New York Palace",
    "1 Hotel Brooklyn Bridge",
    "Four Seasons Hotel New York Downtown"
  ];

  assert.match(html, /<title>Top Family Hotels in New York City: 12 Options by Trip Style<\/title>/);
  assert.match(html, /<h1>New York City Family Hotels<\/h1>/);
  assert.match(html, /<link rel="canonical" href="https:\/\/familytripwise\.com\/where-to-stay\/new-york-city-family-hotels\.html">/);
  assert.doesNotMatch(html, /<meta[^>]+name="robots"[^>]+noindex/i);
  assert.equal((sitemap.match(/https:\/\/familytripwise\.com\/where-to-stay\/new-york-city-family-hotels\.html/g) || []).length, 1);
  for (const name of names) assert.ok(html.includes(name), `missing ${name}`);
  assert.equal((html.match(/<details class="detail-card hotel-card" id="nyc-hotel-\d+"/g) || []).length, 12);
  assert.equal((html.match(/<summary>Themes in sampled online reviews<\/summary>/g) || []).length, 12);
  assert.equal((html.match(/https:\/\/www\.google\.com\/maps\/search\/\?api=1&amp;query=/g) || []).length, 12);
  assert.match(html, /Hotel pages were read November 5 to December 15, 2026\. Booking-site listings were read December 15; several are stored copies from late September and October/);
  assert.doesNotMatch(html, /last read July 25|July 25 inventory|In July|Room check, October 11/);
  assert.match(html, /Review themes: July 25, 2026/);
  assert.match(html, /Do not assume the classic Embassy Suites two-room layout/);
  assert.match(html, /Hilton lists cribs among the amenities/);
  assert.doesNotMatch(html, /no-crib/i);
  assert.match(html, /not a default family of four/);
  assert.match(html, /most public slices did not expose a reliable family-only count/);
  assert.doesNotMatch(html, /editorial (?:planning )?ceilings?|\$\d[\d,]*-\$\d[\d,]*\+/);
  assert.match(html, /Older samples are no longer shown because their stays have passed/);
  assert.match(html, /src="\.\.\/images\/new-york-city-central-park\.webp"/);
  assert.match(html, /public domain via/);
  assert.doesNotMatch(html, /review[- ]signal/i);
  assert.doesNotMatch(html, /personally stayed|safest|quietest|best overall/i);
  assert.doesNotMatch(html, /Book now|Reserve now|affiliate/i);
});

test("keeps visible FAQ and schema aligned", () => {
  const html = readFileSync(pagePath, "utf8");
  const blocks = schemas(html);
  const itemList = blocks.find((block) => block["@type"] === "ItemList");
  const faq = blocks.find((block) => block["@type"] === "FAQPage");

  assert.equal(itemList.itemListElement.length, 12);
  assert.equal(faq.mainEntity.length, 3);
  assert.equal((html.match(/<details class="detail-card hotel-card faq-card">/g) || []).length, 3);
  const visible = html.slice(0, html.indexOf('<script type="application/ld+json">'));
  for (const question of faq.mainEntity) {
    assert.ok(visible.includes(`<h3 class="hotel-card-title">${question.name}</h3></summary><p>${question.acceptedAnswer.text}</p>`), `FAQ is not aligned: ${question.name}`);
  }
});

test("G18: shows the Fri-Sun family-of-4 weekend; no lone weeknight; the July samples are gone", () => {
  const html = readFileSync(pagePath, "utf8");
  // Rows run lowest weekend price first, unpriced last (G13).
  const expected = ["≈ $311", "$373", "≈ $381", "$398", "≈ $412", "≈ $669", "≈ $686", "$781", "≈ $2,642", "No price shown", "No price shown", "No price shown"];
  const table = html.match(/<table class="comparison-table hotel-comparison nyc-compare[^"]*">([\s\S]*?)<\/table>/)[1];
  const rows = [...table.matchAll(/<tr>\s*<td>([\s\S]*?)<\/tr>/g)];
  assert.equal(rows.length, 12);
  rows.forEach((row, index) => assert.ok(row[0].includes(`<strong>${expected[index]}`), `row ${index}`));
  // Dec 2 re-run (R3): every hotel found; Beacon, Embassy Suites and Kimberly show no price; one-night figures say which night.
  assert.doesNotMatch(table, /did not find this hotel/);
  assert.match(table, /\$398 a night<\/strong> <small>\(Saturday only\)<\/small>/);
  assert.match(table, /\$373 a night<\/strong> <small>\(Friday only\)<\/small>/);
  // D52 (#12): the table keeps the nightly figure, 2-night sum and a live-rate link; the Fri/Sat split and other-search figures live in the card.
  assert.match(html, /Fri \$669, Sat \$669 · 2 nights ≈ \$1,338\. Sat also \$580 in another search/);
  assert.match(html, /Fri \$395, Sat \$429 · 2 nights ≈ \$824\. Google Hotels estimate/);
  assert.match(rows[5][0], /2 nights ≈ \$1,338 · <a href="https:\/\/www\.google\.com\/travel\/search\?q=[^"]*">live rate<\/a>/);
  // Integrity P1 (11-20): every hotel keeps a Google Hotels live-rate link in the table and in its card.
  assert.equal((html.match(/https:\/\/www\.google\.com\/travel\/search\?q=/g) || []).length, 24);
  assert.doesNotMatch(table, /Family of 5/);
  assert.doesNotMatch(html, /Tuesday|Jan 19|room for 5/);
  assert.match(table, /<th>Weekend price \(family of 4\)<\/th>/);
  const cards = [...html.matchAll(/<details class="detail-card hotel-card" id="nyc-hotel-\d+"[^>]*>([\s\S]*?)<\/details>\n(?=\s*(?:<details class="detail-card|<\/div>))/g)];
  assert.equal(cards.length, 12);
  for (const card of cards) assert.match(card[1], /href="#price-basis"/);
  assert.match(html, /<details id="price-basis"[^>]*><summary>Full price basis<\/summary><p>Prices are Google Hotels listing prices per night for 2 adults \+ kids 5 and 8/);
  assert.match(html, /a second room may be extra/);
  assert.doesNotMatch(html, /second room are separate/);
  // Past-stay and two-adult July figures leave every public surface, JSON-LD included.
  assert.doesNotMatch(html, /Older 2-adult|two-adult|Expedia, checked|\$(?:331|226|227|190|221|205|352|375|593|664|904|654)\b/);
  const blocks = schemas(html);
  const items = blocks.find((block) => block["@type"] === "ItemList").itemListElement;
  assert.match(items[2].description, /Google Hotels listing ≈ \$311 per night for 2 adults \+ kids 5 and 8 \(Fri–Sun, Jan 22–24, 2027\)/);
  assert.match(items[1].description, /Google Hotels listing \$373 per night, Friday only for 2 adults \+ kids 5 and 8/);
  assert.match(items[4].description, /no current family-of-4 price shown; check live rate/);
  assert.doesNotMatch(JSON.stringify(blocks), /Jul(?:y)? 25, 2026.*price|not a family-room quote/);
});

test("glance leads with labelled family-of-4 prices; family of 5 stays separate", { skip: !listingsLive && "Weekend prices left the page on 2027-01-15" }, () => {
  const html = readFileSync(pagePath, "utf8");
  const glance = html.match(/<section id="nyc-budget-glance"[^>]*>([\s\S]*?)<\/section>/)[1];
  assert.match(glance, /Family of 4, Fri–Sun, Jan 22–24, 2027 \(estimate\)/);
  assert.match(glance, /<strong>From ≈ \$311<\/strong> Central Park and Upper West Side <small>\(Residence Inn, 2 nights ≈ \$622; no price shown: Beacon\)<\/small>/);
  assert.match(glance, /<strong>From ≈ \$669<\/strong> Midtown East <small>\(Lotte Palace, 2 nights ≈ \$1,338; no price shown: Kimberly\)<\/small>/);
  assert.match(glance, /<strong>From ≈ \$686<\/strong> Downtown and Brooklyn <small>\(Conrad, 2 nights ≈ \$1,371; Four Seasons up to \$2,642 a night; 1 more with one night priced, listed below\)<\/small>/);
  // From compares both-night prices (persona P2 12-04).
  assert.match(glance, /<strong>From ≈ \$381<\/strong> Midtown and Times Square <small>\(TRYP, 2 nights ≈ \$762; group up to \$412 a night; 2 more with one night priced, listed below\)<\/small>/);
  // A long bracket moves its one-night figures to the details line (design P2 12-04), still labelled with their night.
  assert.match(glance, /One night priced: Homewood \$373, Friday only, no Saturday price; Radio City \$398, Saturday only\./);
  const box = html.match(/<section id="nyc-hotel-answer"[^>]*>([\s\S]*?)<\/section>/)[1];
  // Dec 2 (R3): only Radio City showed a family-of-5 price; the block shows it and names the two with none (integrity P2 12-04).
  assert.match(box, /<details class="price-more"><summary>Family of 5\? Prices for 1 hotel<\/summary>/);
  assert.match(box, /<span class="pick-chip">≈ \$609\/night<\/span> <span><a href="#nyc-hotel-4">Radio City Apartments<\/a> · Fri \$666, Sat \$551 · 2 nights ≈ \$1,217<\/span>/);
  assert.match(box, /3 kids not confirmed\.<\/p><p class="price-basis">No price shown for 5: Hotel Beacon, TRYP Times Square \(not sold out\)\.<\/p>/);
  assert.match(box, /Residence Inn ≈ \$311, Homewood \$373 \(Friday only\), Radio City \$398 \(Saturday only, apartment type not shown\), Beacon<\/span>/);
  assert.match(box, /Four Seasons Downtown ≈ \$2,642 \(may be a larger room or two rooms\)<\/span>/);
  assert.match(box, /<strong>Main catch:<\/strong> booking sites list a nightly hotel fee of about \$27–\$56 at Embassy Suites, TRYP, Marquis, Lotte Palace and 1 Hotel\. Google may not include it/);
  assert.match(box, /<span class="pick-chip">Start here<\/span> <span>Residence Inn ≈ \$311: lowest 2-night price here/);
  assert.match(box, /Residence Inn, 2 nights ≈ \$622\. With a car, add 2 days of valet parking \(\$130\): ≈ \$752 \(estimate\), before any tax/);
  assert.match(box, /Beacon 2-bedroom \(6; hotel says 2 kids at most\)/);
  for (const p of box.matchAll(/<p[^>]*>([\s\S]*?)<\/p>/g)) assert.ok(p[1].replace(/<[^>]+>|·/g, "").trim().split(/\s+/).length <= 30, p[1]);
  assert.ok(html.indexOf('id="nyc-budget-glance"') < html.indexOf('id="hotel-comparison"'));
  assert.ok(html.indexOf('id="nyc-hotel-answer"') < html.indexOf('id="hotel-comparison"'));
});

test("G13: every hotel shows the room that fits 4, the nightly fee and parking in the table, card and CSV", () => {
  const html = readFileSync(pagePath, "utf8");
  const table = html.match(/<table class="comparison-table hotel-comparison nyc-compare[^"]*">([\s\S]*?)<\/table>/)[1];
  const row = (index) => table.match(new RegExp(`<tr>\\s*<td><a href="#nyc-hotel-${index}">[\\s\\S]*?</tr>`))[0];
  const card = (index) => html.match(new RegExp(`id="nyc-hotel-${index}"[\\s\\S]*?</dl>`))[0];
  for (const label of ["Room for 4", "Nightly hotel fee", "Parking a day", "Breakfast", "Pool"]) assert.equal((html.match(new RegExp(`<dt>${label}</dt>`, "g")) || []).length, 12, label);
  assert.match(row(1), /No hotel fee[\s\S]*Studios take 3/);
  assert.match(row(5), /Hotel fee: about \$34[\s\S]*No room for 4 listed/);
  assert.match(row(8), /Hotel fee: about \$52[\s\S]*sleeps 7/);
  assert.match(row(4), /No fee listed[\s\S]*No parking on site/);
  assert.match(card(11), /About \$56 a night[\s\S]*Rooftop, closed in winter/);
  assert.match(card(12), /Liberty Suite: king \+ sofa bed \(2 adults \+ 2 kids\)\. 2-double rooms take 3/);
  // A missing fee is never called "no fee" unless the hotel itself says so (Beacon).
  assert.equal((table.match(/>No hotel fee</g) || []).length, 1);
  const csv = readFileSync(join(root, "site/downloads/new-york-city-family-hotels.csv"), "utf8");
  assert.match(csv, /"Room for 4","Nightly hotel fee \(booking sites\)","Parking a day","Breakfast","Pool"/);
});

test("routes from home and the existing stay guide without changing the activity page", () => {
  const home = stripSiteChrome(readFileSync(join(root, "site", "index.html"), "utf8"));
  const stay = stripSiteChrome(readFileSync(join(root, "site", "where-to-stay", "new-york-city-with-kids.html"), "utf8"));
  const activity = stripSiteChrome(readFileSync(join(root, "site", "things-to-do", "new-york-city-with-kids.html"), "utf8"));

  assert.match(home, /href="\.\/where-to-stay\/new-york-city-family-hotels\.html"/);
  assert.match(stay, /href="(?:\.\/|\.\.\/where-to-stay\/)new-york-city-family-hotels\.html"/);
  assert.doesNotMatch(activity, /new-york-city-family-hotels\.html/);
});

test("portable comparison preserves same records, current prices and source routes", () => {
  const pages = createFamilyHotelPages({});
  const hotels = pages.hotelCatalog["new-york-city"];
  const html = readFileSync(pagePath, "utf8");
  const csv = readFileSync(join(root, "site/downloads/new-york-city-family-hotels.csv"), "utf8");
  const rows = csv.trimEnd().split("\n").map((line) => [...line.matchAll(/"((?:[^"]|"")*)"(?:,|$)/g)].map((match) => match[1].replaceAll('""', '"')));
  assert.equal(csv, pages.newYorkCityHotelComparisonCsv());
  assert.equal(rows.length, 13);
  assert.ok(rows.every((row) => row.length === 23 + holidayColumns));
  assert.doesNotMatch(csv, /\r/);
  assert.doesNotMatch(csv, /two-adult|Expedia, checked|2026-07-25 to|\$(?:331|226|227|190|221|205|352|375|593|664|904|654)\b/);
  for (const [index, row] of rows.slice(1).entries()) {
    const hotel = hotels[index];
    assert.deepEqual(row.slice(0, 3), [hotel.name, hotel.category, hotel.area]);
    assert.equal(rows[0][3], "Weekend price, Jan 22-24, 2027 (USD, Google Hotels listing)");
    assert.equal(row[4], "2 adults + kids 5 and 8");
    assert.doesNotMatch(row.join(" "), /November 8|2,544|631/);
    assert.match(row[8], /Google Hotels listing prices per night/);
    assert.ok(row[9].includes(hotel.priceAsk));
    assert.equal(row[10], hotel.familySetup);
    assert.equal(row[11], "2026-07-25");
    assert.equal(row[12], hotel.reviewSignal);
    assert.equal(row[13], hotel.parentCheck);
    assert.equal(row[14], `https://www.google.com/maps/search/?api=1&query=${encodeURIComponent(hotel.mapQuery)}`);
    assert.equal(row[15], "https://familytripwise.com/where-to-stay/new-york-city-family-hotels.html#sources-checked");
    assert.equal(row[16], "https://familytripwise.com/where-to-stay/new-york-city-family-hotels.html#hotel-comparison");
    if (["Hotel Beacon", "Radio City Apartments", "TRYP by Wyndham New York City Times Square / Midtown"].includes(hotel.name)) assert.ok(row[7].length > 0);
    else assert.equal(row[7], "");
    if (listingsLive && hotel.name === "Hotel Beacon") assert.equal(row[7], "No family-of-5 price shown on Dec 2 (not sold out); check live rate.");
    if (listingsLive && hotel.name === "Radio City Apartments") assert.match(row[7], /^Google Hotels, family of 5 \(2 adults and kids 4, 8 and 12\), Fri–Sun, Jan 22–24, 2027: ≈ \$609 a night/);
    assert.ok(!row.some((cell) => /^\s*[=+\-@]/.test(cell)));
  }
  assert.match(html, /<section id="hotel-comparison" class="band" data-glance-first>/);
  assert.match(html, /<section id="sources-checked" class="container page-section source-section">/);
  assert.match(html, /href="\.\.\/downloads\/new-york-city-family-hotels\.csv" download/);
  assert.match(html, /<details><summary>Spreadsheet copy<\/summary>/);
});

test("full generation is idempotent and leaves current output unchanged", () => {
  const temp = mkdtempSync(join(tmpdir(), "family-tripwise-nyc-hotels-"));
  const siteCopy = join(temp, "site");
  cpSync(join(root, "site"), siteCopy, { recursive: true });
  cpSync(join(root, "tools"), join(temp, "tools"), { recursive: true });
  cpSync(join(root, "docs/research"), join(temp, "docs/research"), { recursive: true });
  cpSync(join(root, "src/prototypes/cancun-resort-comparison"), join(temp, "src/prototypes/cancun-resort-comparison"), { recursive: true });
  cpSync(join(root, "src/shared"), join(temp, "src/shared"), { recursive: true });

  try {
    const before = new Map(filesUnder(siteCopy).map((path) => [path, readFileSync(join(siteCopy, path))]));
    execFileSync(process.execPath, [join(temp, "tools", "generate-pages.mjs")], { cwd: temp, stdio: "ignore" });
    const afterFirst = new Map(filesUnder(siteCopy).map((path) => [path, readFileSync(join(siteCopy, path))]));
    execFileSync(process.execPath, [join(temp, "tools", "generate-pages.mjs")], { cwd: temp, stdio: "ignore" });
    const afterSecond = new Map(filesUnder(siteCopy).map((path) => [path, readFileSync(join(siteCopy, path))]));

    assert.deepEqual(afterSecond, afterFirst);
    const changed = [...afterFirst]
      .filter(([path, contents]) => !before.get(path)?.equals(contents))
      .map(([path]) => path);
    assert.deepEqual(changed, []);
  } finally {
    rmSync(temp, { recursive: true, force: true });
  }
});
