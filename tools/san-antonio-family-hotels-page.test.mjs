import assert from "node:assert/strict";
import { execFileSync } from "node:child_process";
import { cpSync, mkdtempSync, readFileSync, readdirSync, rmSync, statSync } from "node:fs";
import { tmpdir } from "node:os";
import { dirname, join, relative } from "node:path";
import test from "node:test";
import { fileURLToPath } from "node:url";
import { createFamilyHotelPages } from "./page-generation/family-hotel-pages.mjs";
import { easternDate } from "./page-generation/sitemap.mjs";
import { stripSiteChrome } from "./page-generation/site-chrome.mjs";

const root = join(dirname(fileURLToPath(import.meta.url)), "..");
const pagePath = join(root, "site", "where-to-stay", "san-antonio-family-hotels.html");
const buildDay = process.env.FT_BUILD_DATE || easternDate();
// The Jan 22 weekend leaves the page Jan 15, 2027 (a week before arrival); the "Pool in winter" label leaves March 1, 2027.
const weekendLive = buildDay < "2027-01-15";
const poolLabel = buildDay < "2027-03-01" ? "Pool in winter" : "Pool";

function schemas(html) {
  return [...html.matchAll(/<script type="application\/ld\+json">([\s\S]*?)<\/script>/g)].map((match) => JSON.parse(match[1]));
}

function filesUnder(directory, base = directory) {
  return readdirSync(directory).flatMap((name) => {
    const path = join(directory, name);
    return statSync(path).isDirectory() ? filesUnder(path, base) : [relative(base, path)];
  });
}

test("publishes one canonical 12-hotel San Antonio comparison", () => {
  const html = readFileSync(pagePath, "utf8");
  const sitemap = readFileSync(join(root, "site", "sitemap.xml"), "utf8");
  const names = [
    "Hyatt Regency Hill Country Resort and Villas",
    "JW Marriott San Antonio Hill Country Resort and Spa",
    "Signia by Hilton La Cantera Resort and Spa",
    "Hyatt Vacation Club at Wild Oak Ranch",
    "Embassy Suites by Hilton San Antonio Riverwalk Downtown",
    "Homewood Suites by Hilton San Antonio-Riverwalk/Downtown",
    "Home2 Suites by Hilton San Antonio Riverwalk",
    "Drury Plaza Hotel San Antonio Riverwalk",
    "Hotel Contessa",
    "Hyatt Regency San Antonio Riverwalk",
    "San Antonio Marriott Rivercenter on the River Walk",
    "Omni La Mansion del Rio"
  ];

  assert.match(html, /<title>Top Family Hotels in San Antonio: 12 Options by Trip Style<\/title>/);
  assert.match(html, /<h1>San Antonio Family Hotels<\/h1>/);
  assert.match(html, /<link rel="canonical" href="https:\/\/familytripwise\.com\/where-to-stay\/san-antonio-family-hotels\.html">/);
  assert.doesNotMatch(html, /<meta[^>]+name="robots"[^>]+noindex/i);
  assert.equal((sitemap.match(/https:\/\/familytripwise\.com\/where-to-stay\/san-antonio-family-hotels\.html/g) || []).length, 1);
  for (const name of names) assert.ok(html.includes(name), `missing ${name}`);
  assert.equal((html.match(/<details class="detail-card hotel-card" id="san-antonio-hotel-/g) || []).length, 12);
  assert.equal((html.match(/<summary style="cursor: pointer;">/g) || []).length, 12);
  assert.equal((html.match(/href="#san-antonio-hotel-\d+"/g) || []).length, 12);
  assert.equal((html.match(/<summary>Themes in online reviews sampled July 2026<\/summary>/g) || []).length, 12);
  assert.equal((html.match(/https:\/\/www\.google\.com\/maps\/search\/\?api=1&amp;query=/g) || []).length, 12);
  assert.match(html, /<div class="comparison-scroll" role="region" aria-label="San Antonio hotel comparison" tabindex="0">\s*<table class="comparison-table hotel-comparison nyc-compare chi-compare">/);
  // Q19 (OWNER D26, 2026-11-02): July samples dropped; Google Hotels family-of-4 listing prices with a no-price fallback.
  assert.match(html, /<th>Weekend price \(family of 4\)<\/th>/);
  for (const label of ["Room for 4", "Weekend price", "Nightly hotel fee", "Parking a day", "Breakfast", poolLabel]) assert.equal((html.match(new RegExp(`<dt>${label}</dt>`, "g")) || []).length, 12, label);
  if (weekendLive) assert.match(html, /class="review-label">Cheapest first where both nights were priced\. Google Hotels per night, Fri–Sun, Jan 22–24, 2027, 2 adults \+ kids 5 and 8, seen Dec 17\. Estimates, not quotes\./);
  if (weekendLive) assert.equal((html.match(/<td><strong>(?:≈ )?\$[\d,]+ a night<\/strong>/g) || []).length, 12);
  assert.doesNotMatch(html, /Older 1-night sample|July 26 price evidence|\$437|\$505 total/);
  for (const band of ["$360-$700+", "$450-$850+", "$280-$600+", "$260-$500+", "$150-$320+", "$145-$300+", "$135-$280+", "$180-$380+", "$230-$450+"]) {
    assert.ok(!html.includes(band), `retired editorial band still shown: ${band}`);
  }
  assert.doesNotMatch(html, /planning band|planning ceiling|planning range/);
  assert.doesNotMatch(html, /approximate total nightly price|rough total nightly price/);
  assert.match(html, /Rooms, fees and pools checked:<\/strong> December 16, 2026 \(some from pages saved Sept\.–early Dec\.; see each card\)/);
  assert.match(html, /Online-review themes sampled:<\/strong> July 2026/);
  assert.equal((html.match(/class="hotel-facts-date"/g) || []).length, 12);
  assert.match(html, /Hyatt's page, last readable September 5, 2026/);
  if (weekendLive) assert.match(html, /Google family prices seen:<\/strong> December 17, 2026/);
  assert.match(html, /at most five water-park wristbands per room/);
  assert.match(html, /Rooftop, outdoor; ask if it is heated/);
  assert.match(html, /Indoor; ask about the outdoor one/);
  assert.match(html, /hilton\.com\/en\/hotels\/satcnsa-signia-la-cantera-resort-and-spa\/resort\//);
  assert.match(html, /Book the 118 Soledad Street hotel/);
  assert.match(html, /This is a vacation club: some low offers require a 120-minute sales presentation/);
  assert.match(html, /pool was under construction/);
  assert.match(html, /hotel-card-grid" style="grid-template-columns: 1fr;"/);
  assert.match(html, /Older samples are no longer shown because their stays have passed/);
  assert.match(html, /src="\.\.\/images\/san-antonio-hyatt-regency-atrium-2017\.webp"/);
  assert.match(html, /Phil Roeder[\s\S]*CC BY 2\.0/);
  assert.doesNotMatch(html, /san-antonio-river-walk\.webp/);
  assert.doesNotMatch(html, /review[- ]signal/i);
  assert.doesNotMatch(html, /personally stayed|safest|quietest|best overall/i);
  assert.doesNotMatch(html, /Book now|Reserve now|affiliate/i);
});

test("keeps the dated building-work notice scoped to JW with direct sources", () => {
  if (buildDay >= "2027-04-01") return; // the listed work ends March 31, 2027
  const html = readFileSync(pagePath, "utf8");
  const card = html.match(/<details[^>]+id="san-antonio-hotel-2">([\s\S]*?)<p class="hotel-facts-date">/)[1];
  assert.match(card, /July 9, 2026 to March 31, 2027, in business hours/);
  assert.match(card, /Marriott's notice \(read September 22\) says there may be daytime noise and limits on balconies/);
  assert.match(card, /Ask about your exact room/);
  assert.match(card, /rooms\/">Marriott room notice<\/a>/);
  assert.match(card, /overview\/enhancements\/">Enhancement FAQ<\/a>/);
  assert.match(card, /at most five water-park wristbands per room/);
  assert.equal((html.match(/Building work:/g) || []).length, 1);
});

test("routes five or more to rooms that sleep them without implying price or availability", () => {
  const html = readFileSync(pagePath, "utf8");
  const pick = html.match(/<li id="san-antonio-room-fit">([\s\S]*?)<\/li>/)[1];
  const card = html.match(/<details[^>]+id="san-antonio-hotel-4">([\s\S]*?)<p class="hotel-facts-date">/)[1];
  assert.match(pick, /Home2 studios or Embassy two-queen suites \(6\), or a two-bedroom villa at Wild Oak \(8\)/);
  assert.doesNotMatch(pick, /\$|guaranteed|available for your dates|best for every family/i);
  assert.match(card, /Two-bedroom villas sleep 8, with no more than six adults; three-bedroom villas sleep 12/);
  assert.match(card, /No cribs and no rollaways/);
  assert.match(card, /Ask whether the rate needs a sales presentation/);
  if (weekendLive) assert.match(card, /≈ \$226 a night<\/strong>/);
});

test("fees, parking and 2-night car totals come from one record", () => {
  const pages = createFamilyHotelPages({ esc: (value) => String(value), pageShell: ({ body }) => body });
  const { sanAntonioBasics: basics, hotelCatalog } = pages;
  assert.deepEqual(Object.keys(basics).sort(), hotelCatalog["san-antonio"].map((hotel) => hotel.shortName).sort());
  assert.deepEqual(Object.fromEntries(Object.entries(basics).map(([name, item]) => [name, [item.fee, item.park]])), { // docs/research/san-antonio-hotel-rooms-fees-pools-2026-12-16.md
    "Hyatt Hill Country": [70.05, 25], "JW Marriott": [65.38, 34], "La Cantera": [57, 25], "Wild Oak": [41.3, 0], "Embassy Suites": [null, 62], Homewood: [null, 61.7], Home2: [null, 60], Drury: [null, 43], Contessa: [26.02, 59], "Hyatt Regency Riverwalk": [32.69, 55], "Marriott Rivercenter": [35.46, 47], Omni: [null, 65]
  });
  const built = pages.sanAntonioFamilyHotelPage("2026-12-16");
  // 2-night price + 2 nights of the fee + 2 days of the cheapest parking.
  for (const [name, total] of [["Embassy Suites", 468], ["Drury", 469], ["Homewood", 476], ["Home2", 487], ["Wild Oak", 535], ["Omni", 638], ["Contessa", 761], ["Hyatt Riverwalk", 772], ["Rivercenter", 773], ["Hill Country", 1006], ["La Cantera", 1042], ["JW", 1279]]) {
    assert.ok(built.includes(`<b>≈\u00a0$${total.toLocaleString("en-US")}</b>`), `${name} ${total}`);
  }
  assert.equal((built.match(/class="with-car"/g) || []).length, 12, "all twelve have both nights priced on Dec 17");
  assert.match(built, /Seven of the 12 also list a nightly hotel fee in dollars, about \$26–\$70/);
  assert.equal(Object.values(basics).filter((item) => item.fee !== null).length, 7);
  const unpriced = pages.sanAntonioFamilyHotelPage("2027-01-15");
  assert.doesNotMatch(unpriced, /With car|2 nights with|lowest 2-night|Start here|sample weekend/i);
  assert.match(built, /studios have a kitchenette/);
  assert.match(built, /Embassy Suites ≈\u00a0\$468 plus Hilton's unlisted fee; JW Marriott ≈\u00a0\$1,279 with its hotel fee\. Tax extra unless shown\./);
  // Crib pick: every hotel named as free says so in its own card; five say none are available.
  assert.equal((built.match(/cribs are not available|No cribs/g) || []).length, 5);
  assert.doesNotMatch(pages.sanAntonioFamilyHotelPage("2027-03-01"), /<th>Pool in winter/);
});

test("keeps visible FAQ and schema aligned", () => {
  const html = readFileSync(pagePath, "utf8");
  const blocks = schemas(html);
  const itemList = blocks.find((block) => block["@type"] === "ItemList");
  const faq = blocks.find((block) => block["@type"] === "FAQPage");

  assert.equal(itemList.itemListElement.length, 12);
  assert.equal(faq.mainEntity.length, 5);
  assert.equal((html.match(/<details class="detail-card hotel-card faq-card">/g) || []).length, 5);
  const visible = html.slice(0, html.indexOf('<script type="application/ld+json">'));
  for (const question of faq.mainEntity.map((item) => item.name)) {
    assert.ok(visible.includes(`<h3 class="hotel-card-title">${question}</h3>`), `FAQ is not visible: ${question}`);
  }
  const priceAnswer = faq.mainEntity.find((item) => item.name.includes("include hotel fees")).acceptedAnswer.text;
  if (weekendLive) assert.match(priceAnswer, /2 adults and kids 5 and 8, Fri–Sun, Jan 22–24, 2027, seen December 17, 2026/);
  assert.ok(visible.includes(priceAnswer), "price FAQ text matches schema");
  for (const item of itemList.itemListElement) assert.match(item.description, /Google Hotels listing (?:≈ )?\$[\d,]+ per night(?:, Friday only)? for 2 adults \+ kids 5 and 8|no current family-of-4 price shown/);
});

test("routes from home and the existing stay guide without changing the activity page", () => {
  const home = stripSiteChrome(readFileSync(join(root, "site", "index.html"), "utf8"));
  const stay = stripSiteChrome(readFileSync(join(root, "site", "where-to-stay", "san-antonio-with-kids.html"), "utf8"));
  const activity = stripSiteChrome(readFileSync(join(root, "site", "things-to-do", "san-antonio-with-kids.html"), "utf8"));

  assert.match(home, /href="\.\/where-to-stay\/san-antonio-family-hotels\.html"/);
  assert.match(stay, /href="(?:\.\/|\.\.\/where-to-stay\/)san-antonio-family-hotels\.html"/);
  assert.doesNotMatch(activity, /san-antonio-family-hotels\.html/);
});

test("full generation is idempotent and leaves current output unchanged", () => {
  const temp = mkdtempSync(join(tmpdir(), "family-tripwise-san-antonio-hotels-"));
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

test("first-screen paragraphs stay at 30 words or fewer (G13 audit 12-21, rank 4)", async () => {
  const { aboveFold, stripTags } = await import("./site-quality.mjs");
  {
    const html = readFileSync(pagePath, "utf8");
    const fold = aboveFold(html).replace(/<details\b(?![^>]*\bopen\b)[^>]*>[\s\S]*?<\/details>/gi, "");
    const long = (fold.match(/<p\b[\s\S]*?<\/p>/gi) || []).map(p => stripTags(p).trim()).filter(t => t.split(/\s+/).filter(Boolean).length > 30);
    assert.deepEqual(long, []);
  }
});
