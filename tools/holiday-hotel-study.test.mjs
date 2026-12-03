import test from "node:test";
import assert from "node:assert/strict";
import { readFileSync } from "node:fs";
import { STUDY_CITIES, holidayHotelStudy, pctChange } from "./page-generation/holiday-hotel-study.mjs";
import { holidayHotelStudyPage, holidayHotelStudyPath } from "./page-generation/holiday-hotel-study-page.mjs";

const text = (html) => html.slice(html.indexOf("<main"), html.indexOf("</main>")).replace(/<[^>]+>/g, " ").replace(/\s+/g, " ");

test("every study hotel uses the exact Google title its hotel page uses", () => {
  for (const city of STUDY_CITIES) {
    const source = readFileSync(new URL(`./page-generation/${city.source}`, import.meta.url), "utf8");
    for (const [, title] of city.hotels) assert.ok(source.includes(JSON.stringify(title).slice(1, -1)), `${city.id}: ${title} not in ${city.source}`);
  }
});

test("compares only hotels priced both nights of both weekends, with the observed figures (NYC re-observed Dec 2)", () => {
  const nyc = holidayHotelStudy("2026-11-13").find((c) => c.id === "nyc");
  const marquis = nyc.christmas.pairs.find((p) => p.title === "New York Marriott Marquis");
  assert.deepEqual([marquis.normal, marquis.holiday, marquis.change], [824, 1921, 133]);
  assert.equal(nyc.christmas.hotels, 4);
  assert.ok(!nyc.christmas.pairs.some((p) => p.title === "Residence Inn by Marriott New York Manhattan/Central Park"), "Residence Inn has no Christmas price on Dec 2");
  assert.deepEqual(nyc.seen, ["2026-12-02"]);
  assert.equal(pctChange(150, 100), 50);
});

test("page on Nov 13: Christmas lead, party, dates, estimate label and sources", () => {
  const html = holidayHotelStudyPage("2026-11-13");
  const t = text(html);
  assert.match(html, /<title>Christmas Hotel Prices for a Family of 4: 10 Places Compared<\/title>/);
  assert.match(t, /2 adults and kids 5 and 8/);
  assert.ok(t.includes("Biggest Christmas weekend jump (places with 3+ hotels) New York City: +128%"));
  assert.match(t, /An estimate, not a quote/);
  assert.match(t, /Cheaper: Las Vegas −10%/);
  assert.match(t, /Prices seen Dec 2, 2026 for New York City and Las Vegas; Nov 21, 2026 for Chicago, San Diego and San Antonio; Nov 22, 2026 for the other places\. They change fast/);
  assert.ok(!/sold out/i.test(t.replace(/never means sold out/, "")), "no price is never 'sold out'");
});

test("pairs a hotel page flags as doubtful stay out and are named", () => {
  const study = holidayHotelStudy("2026-11-13");
  const cancun = study.find((c) => c.id === "cancun");
  const pv = study.find((c) => c.id === "pv");
  assert.ok(!cancun.newYear.pairs.some((p) => /Moon Palace/i.test(p.title)));
  assert.equal(pv.christmas, null);
  assert.ok(pv.newYear.pairs.some((p) => /Hilton/.test(p.title)));
  const t = text(holidayHotelStudyPage("2026-11-13"));
  assert.match(t, /Left out of the New Year comparison: Moon Palace The Grand Cancun/);
  assert.doesNotMatch(t, /Left out of the Christmas comparison: Hilton Vallarta Riviera/, "Nov 22: Hilton Dec 26 has no price, so nothing is flagged");
  assert.match(t, /Left out of both comparisons: Dreams Sapphire Resort &amp; Spa, because its hotel page flags the Jan 22 and Jan 23 prices as far apart/);
  assert.ok(!cancun.christmas.pairs.some((p) => /Sapphire/.test(p.title)));
  const nyc = study.find((c) => c.id === "nyc");
  assert.equal(nyc.christmas.example.title, "New York Marriott Marquis"); // Dec 2: +133% vs a +128% median
  assert.equal(nyc.newYear.example, null); // Dec 2: −16% to +34%, no hotel close enough to the median
});

test("Christmas leaves on Dec 18, New Year on Dec 25, and the page falls back once both are gone", () => {
  const dec18 = holidayHotelStudyPage("2026-12-18");
  assert.ok(!/Dec 25–27/.test(dec18), "Christmas weekend shown within 7 days");
  assert.match(dec18, /<title>New Year Hotel Prices for a Family of 4/);
  const ny = text(dec18);
  assert.ok(ny.includes("New York City: +17%"));
  assert.ok(ny.includes("Hotels ranged from −16% to +34%"), "no example when no hotel sits near the typical change");
  // DC Nov 22: Pendry's New Year nights ($516 / $1,054) are flagged far apart on its hotel page, so they stay out here.
  assert.match(ny, /Left out of the New Year comparison: Pendry Washington DC - The Wharf/);
  const dec25 = holidayHotelStudyPage("2026-12-25");
  assert.ok(!/Jan 1–3|Dec 25–27/.test(text(dec25)));
  assert.match(dec25, /<title>Holiday Hotel Prices for a Family of 4, by City<\/title>/);
  assert.ok(!/\$\d/.test(text(dec25)), "no dollar figure once no holiday weekend is live");
});

test("the CSV lists every compared pair with party, dates and basis, and only a header once nothing is live", async () => {
  const { holidayHotelStudyCsv } = await import("./page-generation/holiday-hotel-study-page.mjs");
  const rows = holidayHotelStudyCsv("2026-12-03").trim().split("\n");
  const study = holidayHotelStudy("2026-12-03");
  assert.equal(rows.length - 1, study.reduce((n, c) => n + (c.christmas?.hotels ?? 0) + (c.newYear?.hotels ?? 0), 0));
  assert.ok(rows.some((r) => r.startsWith('"New York City","New York Marriott Marquis","Christmas weekend') && r.includes('"824","1921","+133%","2 adults, kids 5 and 8","2026-12-02"')));
  assert.equal(holidayHotelStudyCsv("2026-12-25").trim().split("\n").length, 1);
  assert.match(holidayHotelStudyPage("2026-12-03"), /href="\.\.\/downloads\/holiday-hotel-prices-family-of-4\.csv" download/);
});

test("committed page is built and carries Article markup", () => {
  const committed = readFileSync(new URL(`../site/${holidayHotelStudyPath}`, import.meta.url), "utf8");
  assert.match(committed, /holiday-hotel-prices-family-of-4\.html/);
  assert.match(committed, /"@type":"Article"|"@type": "Article"/);
});
