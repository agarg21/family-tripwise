// G18 (OWNER D39, docs/plan/hotel-price-samples.md): Chicago hotels show a Fri-Sun weekend plus Christmas and New Year.
import assert from "node:assert/strict";
import { readFileSync } from "node:fs";
import test from "node:test";
import { readReceipt } from "./page-generation/google-hotel-samples.mjs";
import { weekendPrice } from "./page-generation/weekend-hotel-samples.mjs";
import { easternDate } from "./page-generation/sitemap.mjs";
import { createFamilyHotelPages } from "./page-generation/family-hotel-pages.mjs";

const searches = "abcdefghi".split("").flatMap((part) => readReceipt(`dataforseo-g18-chicago-${part}-2026-12-17.json`).searches);
const kids = [5, 8];
const page = readFileSync(new URL("../site/where-to-stay/chicago-family-hotels.html", import.meta.url), "utf8");
const csv = readFileSync(new URL("../site/downloads/chicago-family-hotels.csv", import.meta.url), "utf8");
const pages = createFamilyHotelPages({ esc: (value) => String(value), pageShell: (value) => value });

test("figures come from the receipts; one priced night is never averaged", () => {
  const w = weekendPrice(searches, { prefix: "chi-embassy-suites", title: "Embassy Suites by Hilton Chicago Downtown Magnificent Mile", tags: ["jan22", "jan23"], childAges: kids });
  assert.deepEqual([w.fri.nightly, w.sat.nightly, w.average, w.total], [198, 333, 266, 531]);
  // Dec 17: Hotel Zachary shows no price either January night and a New Year Friday only; the Langham is priced again.
  const zach = weekendPrice(searches, { prefix: "chi-zachary", title: "Hotel Zachary, Chicago, a Tribute Portfolio Hotel", tags: ["jan22", "jan23"], childAges: kids });
  assert.deepEqual([zach.fri.nightly, zach.sat.nightly, zach.any], [null, null, false]);
  const zachNewYear = weekendPrice(searches, { prefix: "chi-zachary", title: "Hotel Zachary, Chicago, a Tribute Portfolio Hotel", tags: ["jan01", "jan02"], childAges: kids });
  assert.deepEqual([zachNewYear.fri.nightly, zachNewYear.sat.nightly, zachNewYear.both, zachNewYear.total], [330, null, false, null]);
  const langham = weekendPrice(searches, { prefix: "chi-langham", title: "The Langham, Chicago", tags: ["jan22", "jan23"], childAges: kids });
  assert.deepEqual([langham.fri.nightly, langham.sat.nightly, langham.both], [797, 2177, true]);
});

test("committed page says no Tuesday, leads with the weekend and never says sold out as a fact", () => {
  const today = process.env.FT_BUILD_DATE || easternDate();
  assert.doesNotMatch(page + csv, /Tuesday|Jan 19|January 19|weeknight|October 31, 2026/);
  if (today < "2027-01-15") {
    const glance = page.match(/<section id="chicago-budget-glance"[\s\S]*?<\/section>/)[0];
    assert.match(glance, /Family of 4, Fri–Sun, Jan 22–24, 2027 \(estimate\)/);
    assert.match(glance, /<strong>From ≈ \$381<\/strong> Navy Pier[^<]*<small>\(Swissotel, 2 nights ≈ \$762; group up to \$456 a night; no price shown: Hotel Zachary\)/);
    assert.ok(page.indexOf('id="chicago-budget-glance"') < page.indexOf('class="licensed-photo hero-photo"'));
  } else {
    // From January 15, 2027 this fails until `node tools/generate-pages.mjs` re-renders the page.
    assert.doesNotMatch(page + csv, /Jan 22/);
  }
  if (today < "2026-12-18") {
    const section = page.match(/<section id="chicago-holiday-prices"[\s\S]*?<\/section>/)[0];
    assert.match(section, /<td>Hilton Chicago<\/td><td>\$311<\/td><td>\$291<\/td><td>Dec 17<\/td>/);
    assert.match(section, /<td>Homewood<\/td><td>\$228<\/td><td>\$237<\/td><td>Dec 17<\/td>/);
    assert.match(section, /means none was shown on Dec 17, not sold out/);
  } else {
    assert.doesNotMatch(page, /Dec 25–27/);
  }
});

test("all ten CSV weekend prices match the receipts, and the table is cheapest first", () => {
  const rows = csv.trimEnd().split("\n").slice(1).map((line) => [...line.matchAll(/"((?:[^"]|"")*)"(?:,|$)/g)].map((match) => match[1])[3].split(" per night")[0]);
  assert.deepEqual(rows, ["≈ $266", "≈ $229", "≈ $239", "≈ $456", "≈ $381", "≈ $465", "≈ $301", "No price shown on Dec 17", "≈ $1,398", "≈ $1,487"]);
  const table = page.match(/<table class="comparison-table hotel-comparison[^"]*">[\s\S]*?<\/table>/)[0];
  assert.deepEqual([...table.matchAll(/href="#chicago-hotel-(\d+)"/g)].map((match) => Number(match[1])), [2, 3, 1, 7, 5, 4, 6, 9, 10, 8]);
});

test("holiday tables leave a week before arrival", () => {
  const dec18 = pages.chicagoFamilyHotelPage("2026-12-18").body;
  assert.doesNotMatch(dec18, /Christmas weekend, Dec 25/);
  assert.match(dec18, /New Year's weekend, Jan 1/);
  const dec25 = pages.chicagoFamilyHotelPage("2026-12-25").body;
  assert.doesNotMatch(dec25, /chicago-holiday-prices/);
  assert.match(dec25, /\$229/);
  assert.doesNotMatch(pages.chicagoFamilyHotelPage("2027-01-15").body + pages.chicagoHotelComparisonCsv("2027-01-15"), /Jan 22/);
});

test("re-read corrections stay on the page", () => {
  assert.match(page, /standard Lake-View Room takes 2 adults \+ 1 child/);
  assert.match(page, /Deluxe and Premier rooms for three guests/);
  assert.match(page, /daily destination charge includes a \$10 food and drink credit/);
  assert.match(page, /cribs as not available/);
});

// G13 (2026-12-15): fees are a booking site's, so "none listed" never reads as "no fee", and the answer box names every hotel with one.
test("room for 4, nightly fee and parking agree between table, cards, answer box and download", () => {
  const fees = { "Embassy Suites": 29, "Hilton Chicago": 29, InterContinental: 35, Swissotel: 35, Sable: 34 };
  const table = page.match(/<table class="comparison-table hotel-comparison chi-compare">[\s\S]*?<\/table>/)[0].replaceAll("&shy;", "");
  const csv = pages.chicagoHotelComparisonCsv();
  for (const hotel of pages.hotelCatalog.chicago) {
    const row = table.split("<tr>").find((part) => part.includes(`>${hotel.shortName}</a>`));
    const card = page.split('<details class="detail-card hotel-card" id="chicago-hotel-').find((part) => part.includes(`<h3 class="hotel-card-title">${hotel.name}</h3>`));
    const line = csv.split("\n").find((part) => part.startsWith(`"${hotel.name}"`));
    const fee = fees[hotel.shortName];
    assert.ok(row.includes(fee ? `Hotel fee: about $${fee}<` : "No fee listed"), hotel.shortName);
    assert.ok(card.includes(fee ? `<dd>About $${fee} a night</dd>` : "<dd>None listed</dd>"), hotel.shortName);
    assert.ok(line.includes(fee ? `"About $${fee} a night"` : `"None listed"`), hotel.shortName);
    const room = card.match(/<dt>Room for 4<\/dt><dd>([^<]+)/)[1], parking = card.match(/<dt>Parking a day<\/dt><dd>([^<]+)/)[1];
    for (const part of [row, line]) assert.ok(part.includes(room) && part.includes(parking), hotel.shortName);
  }
  const answer = page.match(/<section id="chicago-hotel-answer"[\s\S]*?<\/section>/)[0];
  assert.match(answer, /Travelocity lists nightly hotel fees of about \$29–\$35 at [^;]+; Google may not include them\. Parking: from \$58–\$88 a day\./);
  for (const name of Object.keys(fees)) assert.ok(answer.match(/Main catch[\s\S]*/)[0].includes(name), name);
  assert.match(page, /Nightly fees are from Travelocity, whose list may be incomplete and leave out tax\. "No fee listed" means we saw none there, so ask/);
  assert.match(page, /Google does not name the room it priced, so the room shown may cost more/);
  assert.match(answer, /Embassy Suites, 2 nights ≈ \$531 \+ 2 days' self-parking \$130 ≈ \$661 \(estimate\), plus tax and about \$29 a night in fees if Google left them out/);
  const expired = pages.chicagoFamilyHotelPage("2027-01-20").body;
  assert.doesNotMatch(expired, /\$531|\$661|may cost more than this|Google does not name the room it priced/);
});
