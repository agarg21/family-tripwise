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

const root = join(dirname(fileURLToPath(import.meta.url)), "..");
const pagePath = join(root, "site", "where-to-stay", "chicago-family-hotels.html");

function schemas(html) {
  return [...html.matchAll(/<script type="application\/ld\+json">([\s\S]*?)<\/script>/g)].map((match) => JSON.parse(match[1]));
}

function filesUnder(directory, base = directory) {
  return readdirSync(directory).flatMap((name) => {
    const path = join(directory, name);
    return statSync(path).isDirectory() ? filesUnder(path, base) : [relative(base, path)];
  });
}

test("portable Chicago comparison retains the same records, dated samples and caveats", () => {
  const pages = createFamilyHotelPages({ esc: (value) => String(value), pageShell: (value) => value });
  const expected = pages.hotelCatalog.chicago;
  const csv = readFileSync(join(root, "site/downloads/chicago-family-hotels.csv"), "utf8");
  const rows = csv.trimEnd().split("\n").map((line) => [...line.matchAll(/"((?:[^"]|"")*)"(?:,|$)/g)].map((match) => match[1].replaceAll('""', '"')));
  assert.equal(csv, pages.chicagoHotelComparisonCsv());
  assert.equal(rows.length, 11);
  assert.ok(rows.every((row) => row.length === 17 + holidayColumns));
  assert.deepEqual(rows.slice(1).map((row) => row[0]), expected.map((hotel) => hotel.name));
  // G18 (D39): weekend price, party, weekend, seen date; Christmas, New Year and facts-read columns follow.
  for (const [index, row] of rows.slice(1).entries()) {
    const hotel = expected[index];
    assert.deepEqual(row.slice(0, 3), [hotel.name, hotel.category, hotel.area]);
    assert.equal(row[4], "2 adults + kids 5 and 8");
    assert.equal(row[5], "Fri–Sun, Jan 22–24, 2027");
    assert.match(row[7], /Google Hotels listing prices per night for 2 adults \+ kids 5 and 8/);
    assert.match(row[7], /estimates, not quotes or prices for a family suite or the Kids Suite/);
    assert.doesNotMatch(row.join(" "), /research pack|Older 1-night|Tuesday|Jan 19|2027-01-19/);
    assert.deepEqual(row.slice(8, 13), [hotel.priceNote, hotel.familySetup, "2026-07-23", hotel.reviewSignal, hotel.parentCheck]);
    assert.equal(row[13], `https://www.google.com/maps/search/?api=1&query=${encodeURIComponent(hotel.mapQuery)}`);
    assert.equal(row[14], "https://familytripwise.com/where-to-stay/chicago-family-hotels.html#sources-checked");
    assert.equal(row[15], "https://familytripwise.com/where-to-stay/chicago-family-hotels.html#hotel-comparison");
    assert.match(row.at(-1), /November|Nov 5, 2026/); // official facts date, not the price date
    assert.ok(row.every((cell) => !/^\s*[=+\-@]/.test(cell)));
  }
  assert.match(rows[1][3], /^≈ \$283 per night \(Fri \$249, Sat \$317/);
  assert.match(rows[10][3], /^No price shown on Nov 21/); // Langham: no family-of-4 listing either night on Nov 21
  assert.equal(rows[10][6], "");
  assert.equal(rows[1][6], "2026-11-21");
  assert.match(rows[6][9], /Notice rechecked November 5, 2026/);
  assert.match(rows[6][9], /completion and current access are unconfirmed/);
  assert.match(rows[6][9], /7am-10pm.*5am-10pm/);
  assert.match(rows[5][8], /not a Kids Suite quote/);
  const html = readFileSync(pagePath, "utf8");
  assert.match(html, /href="\.\/chicago-with-kids.html">Compare stay areas/);
  assert.match(html, /class="band" id="hotel-comparison"/);
  assert.match(html, /href="\.\.\/downloads\/chicago-family-hotels\.csv" download/);
  assert.match(html, /source-section" id="sources-checked"/);
  assert.match(html, /class="comparison-scroll" role="region" aria-label="Chicago hotel comparison" tabindex="0"/);
});

test("publishes one canonical ten-hotel Chicago comparison", () => {
  const html = readFileSync(pagePath, "utf8");
  const sitemap = readFileSync(join(root, "site", "sitemap.xml"), "utf8");
  const names = [
    "Embassy Suites by Hilton Chicago Downtown Magnificent Mile",
    "Homewood Suites by Hilton Chicago-Downtown",
    "Residence Inn Chicago Downtown/River North",
    "Sable at Navy Pier Chicago, Curio Collection by Hilton",
    "Swissotel Chicago",
    "InterContinental Chicago Magnificent Mile",
    "Hilton Chicago",
    "Hotel Zachary Chicago, a Tribute Portfolio Hotel",
    "Four Seasons Hotel Chicago",
    "The Langham, Chicago"
  ];

  assert.match(html, /<title>Top Family Hotels in Chicago: 10 Options by Trip Style<\/title>/);
  assert.match(html, /<h1>Chicago Family Hotels<\/h1>/);
  assert.match(html, /<link rel="canonical" href="https:\/\/familytripwise\.com\/where-to-stay\/chicago-family-hotels\.html">/);
  assert.doesNotMatch(html, /<meta[^>]+name="robots"[^>]+noindex/i);
  assert.equal((sitemap.match(/https:\/\/familytripwise\.com\/where-to-stay\/chicago-family-hotels\.html/g) || []).length, 1);
  for (const name of names) assert.ok(html.includes(name), `missing ${name}`);
  assert.equal((html.match(/<details class="detail-card hotel-card" id="chicago-hotel-\d+"/g) || []).length, 10);
  assert.equal((html.match(/<summary>Themes in sampled online reviews<\/summary>/g) || []).length, 10);
  assert.equal((html.match(/https:\/\/www\.google\.com\/maps\/search\/\?api=1&amp;query=/g) || []).length, 10);
  assert.match(html, /<th>Weekend price \(family of 4\)<\/th>/);
  assert.match(html, /Google Hotels listing prices per night for 2 adults \+ kids 5 and 8, seen November 21, 2026/);
  assert.doesNotMatch(html, /research pack \(two with unclear date labels\)|Older 1-night sample/);
  assert.ok(html.indexOf("Per night, family of 4 (2 adults + kids 5 and 8), Fri–Sun, Jan 22–24, 2027") < html.indexOf("<table class=\"comparison-table hotel-comparison"));
  for (const range of ["$280-$550+", "$210-$450+", "$270-$500+", "$310-$650+", "$240-$550+", "$300-$600+", "$320-$650+", "$360-$750+", "$630-$1,200+", "$600-$1,200+"]) {
    assert.ok(!html.includes(range), `retired price band still shown ${range}`);
  }
  assert.match(html, /<section id="chicago-budget-glance"[\s\S]*?From ≈ \$229<\/strong> Kitchens and breakfast suites <small>\(Homewood, 2 nights ≈ \$457; group up to \$283 a night\)/);
  assert.match(html, /InterContinental: pool access unconfirmed, so check/);
  assert.match(html, /Hotel facts: official pages re-read November 5, 2026/);
  assert.match(html, /Notice rechecked November 5, 2026/);
  assert.match(html, /notice omits the year/);
  assert.match(html, /published window has passed, but completion and current access are unconfirmed/);
  assert.match(html, /relocated pool movies, not verified conditions today/);
  assert.match(html, /7am-10pm on the pool page versus 5am-10pm on amenities/);
  assert.doesNotMatch(html, /locker rooms are unavailable|Occasional daytime construction may continue/);
  assert.doesNotMatch(html, /August 10-12 closure|scheduled to reopen after August 12|checked August 13/);
  assert.match(html, /Kids Suite page, re-read December 8, 2026, lists an 8th-floor play room for hotel guests/);
  assert.match(html, /rooms page, read December 8, 2026, lists two-room suites with a separate living room, a king or two double beds/);
  assert.match(html, /amenities list, read December 8, 2026, names no pool/);
  assert.match(html, /added fees for children 6 and older in Club rooms and suites/);
  assert.doesNotMatch(html, /In July the hotel had no pool|exact bedding last read July 23/);
  assert.match(html, /still says the Kids Suite is suspended, so ask/);
  assert.match(html, /The Google price is not a specialty-layout quote/);
  assert.match(html, /The Google price is not a Kids Suite quote/);
  assert.doesNotMatch(html, /current public example was about \$308|recent standard-room example was about \$235/);
  assert.doesNotMatch(html, /approximate total nightly price|rough total nightly price/);
  assert.match(html, /images\/chicago-millennium-park\.webp/);
  assert.match(html, /width="1600" height="1200"/);
  assert.match(html, /Behnazkhazai/);
  assert.match(html, /creativecommons\.org\/licenses\/by-sa\/3\.0\//);
  assert.doesNotMatch(html, /Special:Redirect\/file\/Millennium/);
  assert.doesNotMatch(html, /review[- ]signal/i);
  assert.doesNotMatch(html, /recur positively|recur as conflicts/i);
  assert.doesNotMatch(html, /no pool or included breakfast/i);
  assert.doesNotMatch(html, /personally stayed|safest|quietest|best overall/i);
});

test("keeps visible FAQ and schema aligned", () => {
  const html = readFileSync(pagePath, "utf8");
  const blocks = schemas(html);
  const itemList = blocks.find((block) => block["@type"] === "ItemList");
  const faq = blocks.find((block) => block["@type"] === "FAQPage");

  assert.equal(itemList.itemListElement.length, 10);
  assert.equal(faq.mainEntity.length, 3);
  assert.equal((html.match(/<details class="detail-card hotel-card faq-card">/g) || []).length, 3);
  const visible = html.slice(0, html.indexOf('<script type="application/ld+json">'));
  for (const question of faq.mainEntity.map((item) => item.name)) {
    assert.ok(visible.includes(`<h3 class="hotel-card-title">${question}</h3>`), `FAQ is not visible: ${question}`);
  }
  const poolAnswer = faq.mainEntity.find((item) => item.name.includes("indoor pool")).acceptedAnswer.text;
  assert.match(poolAnswer, /completion, changing facilities, current hours and pass availability remain unconfirmed/);
  assert.ok(visible.includes(poolAnswer), "pool FAQ text matches schema");
  const priceAnswer = faq.mainEntity.find((item) => item.name.includes("taxes and fees")).acceptedAnswer.text;
  assert.match(priceAnswer, /treat them as estimates, not prices for a family suite or Kids Suite/);
  assert.ok(visible.includes(priceAnswer), "price FAQ text matches schema");
  for (const item of itemList.itemListElement) assert.match(item.description, /; (Google Hotels listing .*per night.* for 2 adults \+ kids 5 and 8 \(Fri–Sun, Jan 22–24, 2027\), seen November 21, 2026; estimate, not a quote|no current family-of-4 price shown; check live rate)$/);
});

test("routes from home and the existing stay guide without changing the activity page", () => {
  const home = stripSiteChrome(readFileSync(join(root, "site", "index.html"), "utf8"));
  const stay = stripSiteChrome(readFileSync(join(root, "site", "where-to-stay", "chicago-with-kids.html"), "utf8"));
  const activity = stripSiteChrome(readFileSync(join(root, "site", "things-to-do", "chicago-with-kids.html"), "utf8"));

  assert.match(home, /href="\.\/where-to-stay\/chicago-family-hotels\.html"/);
  assert.match(stay, /href="(?:\.\/|\.\.\/where-to-stay\/)chicago-family-hotels\.html"/);
  assert.doesNotMatch(activity, /chicago-family-hotels\.html/);
});

test("full generation is idempotent and leaves unrelated output unchanged", () => {
  const temp = mkdtempSync(join(tmpdir(), "family-tripwise-chicago-hotels-"));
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
