// G18 (OWNER D39, docs/plan/hotel-price-samples.md): Las Vegas hotels show a Fri-Sun weekend plus Christmas and New Year.
import assert from "node:assert/strict";
import { readFileSync } from "node:fs";
import test from "node:test";
import { readReceipt } from "./page-generation/google-hotel-samples.mjs";
import { weekendPrice } from "./page-generation/weekend-hotel-samples.mjs";
import { easternDate } from "./page-generation/sitemap.mjs";
import { createFamilyHotelPages } from "./page-generation/family-hotel-pages.mjs";

const searches = [..."abcdefgh".split(""), "retry"].flatMap((part) => readReceipt(`dataforseo-g18-lv-${part}-2026-12-02.json`).searches);
const page = readFileSync(new URL("../site/where-to-stay/las-vegas-family-hotels.html", import.meta.url), "utf8");
const pages = createFamilyHotelPages({ esc: (value) => String(value), pageShell: (value) => value });
const html = (today) => pages.lasVegasFamilyHotelPage(today).body;
const weekend = (prefix, title) => weekendPrice(searches, { prefix, title, tags: ["jan22", "jan23"], childAges: [5, 8] });

test("figures come from the receipts; one priced night is never doubled; unpriced hotels say so", () => {
  const excalibur = weekend("lv-excalibur", "Excalibur Hotel & Casino");
  assert.deepEqual([excalibur.fri.nightly, excalibur.sat.nightly, excalibur.average, excalibur.total], [162, 237, 200, 399]);
  const nyny = weekend("lv-new-york-new-york", "New York-New York Hotel & Casino");
  assert.deepEqual([nyny.fri.nightly, nyny.sat.nightly, nyny.both, nyny.total], [254, null, false, null]);
  const built = html("2026-12-03");
  assert.match(built, /\$254 a night<\/strong> <small>\(Friday only\)/);
  for (const name of ["Tahiti Village", "Hilton Vacation Club Cancun Resort Las Vegas", "Marriott's Grand Chateau"]) assert.equal(weekend(pages.hotelCatalog["las-vegas"].find((hotel) => hotel.google.title === name).google.prefix, name).any, false, name);
  assert.equal((built.match(/No price shown on Dec 2/g) || []).length, 5, "3 unpriced hotel cards, plus 2 holiday notes");
  assert.equal((built.match(/<strong>No price shown<\/strong><br><small>on Dec 2/g) || []).length, 3, "3 unpriced table rows (D52 compact cell)");
});

test("committed page has no weeknight, leads with the weekend and never says sold out as a fact", () => {
  const today = process.env.FT_BUILD_DATE || easternDate();
  assert.doesNotMatch(page, /Tuesday|Jan 19|January 19|weeknight|Feb 23|February 23/);
  if (today < "2027-01-15") assert.match(page.match(/<section id="las-vegas-budget-glance"[\s\S]*?<\/section>/)[0], /Family of 4, Fri–Sun, Jan 22–24, 2027 \(estimate\)/);
  else assert.doesNotMatch(page, /Jan 22/); // From January 15, 2027 this fails until `node tools/generate-pages.mjs` re-renders the page; the page tests accept the re-render.
  if (today < "2026-12-18") assert.match(page, /<section id="las-vegas-holiday-prices"/);
  else assert.doesNotMatch(page, /Dec 25–27/);
  if (today >= "2026-12-25") assert.doesNotMatch(page, /Jan 1–3/);
  assert.doesNotMatch(page.replace(/not sold out|does not mean sold out/g, ""), /sold out/i);
});

test("the table ranks both-night averages, then one-night figures, then unpriced; From compares like with like", () => {
  const built = html("2026-12-03");
  const table = built.match(/<table class="comparison-table hotel-comparison[^"]*">[\s\S]*?<\/table>/)[0];
  const both = [...table.matchAll(/<td><strong>≈ \$([\d,]+) a night/g)].map((match) => Number(match[1].replace(",", "")));
  assert.deepEqual(both, [200, 340, 424, 587]);
  const one = [...table.matchAll(/<td><strong>\$([\d,]+) a night<\/strong> <small>\((Friday|Saturday) only\)/g)].map((match) => Number(match[1].replace(",", "")));
  assert.deepEqual(one, [254, 429, 3571]);
  assert.ok(table.indexOf("≈ $587") < table.indexOf("$254 a night") && table.indexOf("$3,571 a night") < table.indexOf("No price shown"));
  const glance = built.match(/<section id="las-vegas-budget-glance"[\s\S]*?<\/section>/)[0];
  assert.match(glance, /From ≈ \$340<\/strong> Strip resorts and suites <small>\(Mandalay Bay, 2 nights ≈ \$679, or ≈\u00a0\$832 with hotel fee and parking; both-night prices up to \$587 a night\)/);
  // One-night prices above the lead move to the group's details line (LV persona P2, 11-22), still labelled with their night.
  assert.match(glance, /<details>[\s\S]*One night priced: Four Seasons \$3,571, Friday only\. No price shown: Grand Chateau\./ /* a bracket over ~25 words moves its unpriced names here (design P2 12-04) */);
  // The glance's 2-night sum is the table's Fri + Sat sum for the same hotel (never a nightly figure doubled).
  for (const [, name, total] of glance.matchAll(/[(;] ?([^,;()]+), 2 nights ≈ \$([\d,]*\d)/g)) assert.ok(table.includes(`2 nights ≈ $${total}`), `${name} 2-night sum ${total} not in table`);
  assert.equal([...glance.matchAll(/2 nights ≈/g)].length, 2);
  // A one-night figure is never shown beside a "From" without saying it covers one night only.
  assert.match(glance, /\(Excalibur, 2 nights ≈ \$399, or ≈\u00a0\$541 with hotel fee and parking\)/);
  assert.match(glance, /One night priced: New York-New York \$254, Friday only\./);
  assert.match(glance, /Not shown: room type, taxes, fees, parking\./);
  // G13 audit (12-24): the basis line stays at 30 words or fewer, counted like tools/page-audit.mjs.
  const basis = page.match(/<p class="q18-basis">Google Hotels[\s\S]*?<\/p>/)[0].replace(/<[^>]+>/g, " ");
  assert.ok(basis.split(/\s+/).filter(Boolean).length <= 30, basis);
  assert.match(glance, /5 of the 10 list no open pool this winter/);
});

test("holiday tables and the weekend leave a week before arrival", () => {
  assert.doesNotMatch(html("2026-12-18"), /Christmas weekend, Dec 25/);
  assert.match(html("2026-12-18"), /New Year's weekend, Jan 1/);
  assert.doesNotMatch(html("2026-12-25"), /las-vegas-holiday-prices"/);
  assert.doesNotMatch(html("2027-01-15"), /Jan 22|\$\d[\d,]* a night<\/strong>/);
});

test("every holiday cell, and every also figure, comes from its own night in the receipts", () => {
  const section = html("2026-11-22").match(/<section id="las-vegas-holiday-prices"[\s\S]*?<\/section>/)[0];
  const tables = section.split(/<h3[^>]*>/).slice(1);
  assert.equal(tables.length, 2);
  const nights = [["2026-12-25", "2026-12-26"], ["2027-01-01", "2027-01-02"]];
  const money = (cell) => [...cell.matchAll(/\$([\d,]+)/g)].map((match) => Number(match[1].replace(",", ""))).sort((a, b) => a - b);
  let cells = 0;
  tables.forEach((table, index) => {
    for (const [, name, fri, sat] of table.matchAll(/<tr><td>([^<]+)<\/td><td>([\s\S]*?)<\/td><td>([\s\S]*?)<\/td>/g)) {
      const hotel = pages.hotelCatalog["las-vegas"].find((entry) => entry.shortName === name);
      assert.ok(hotel, name);
      [fri, sat].forEach((cell, night) => {
        const expected = [...new Set(searches.filter((search) => search.check_in === nights[index][night] && search.party.child_ages.join() === "5,8").flatMap((search) => search.results).filter((row) => row.title === hotel.google.title && row.price > 0).map((row) => row.price))].sort((a, b) => a - b);
        assert.deepEqual(money(cell), expected, `${name} ${nights[index][night]}`);
        cells += 1;
      });
    }
  });
  assert.ok(cells >= 14, `${cells} cells`);
});

test("hotel downloads drop a holiday column, heading included, the day its prices leave (12-15 rehearsal)", () => {
  for (const csv of ["lasVegasHotelComparisonCsv", "sanDiegoHotelComparisonCsv", "chicagoHotelComparisonCsv", "newYorkCityHotelComparisonCsv"]) {
    const head = (day) => pages[csv](day).split("\n")[0];
    const width = (day) => pages[csv](day).trimEnd().split("\n").map((line) => [...line.matchAll(/"(?:[^"]|"")*"(?:,|$)/g)].length);
    assert.match(head("2026-12-17"), /Christmas weekend[^]*New Year's weekend/, csv);
    assert.doesNotMatch(head("2026-12-18"), /Christmas weekend/, csv);
    assert.match(head("2026-12-18"), /New Year's weekend/, csv);
    assert.doesNotMatch(head("2026-12-25"), /Christmas weekend|New Year's weekend/, csv);
    for (const day of ["2026-12-17", "2026-12-18", "2026-12-25"]) assert.equal(new Set(width(day)).size, 1, `${csv} ${day}: every row keeps the same columns`);
  }
});
