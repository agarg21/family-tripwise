import test from "node:test";
import assert from "node:assert/strict";
import { readFileSync } from "node:fs";
import { STUDY_CITIES, holidayHotelStudy, pctChange } from "./page-generation/holiday-hotel-study.mjs";
import { holidayHotelStudyPage, holidayHotelStudyPath, holidayHotelStudyCsv } from "./page-generation/holiday-hotel-study-page.mjs";

const text = (html) => html.slice(html.indexOf("<main"), html.indexOf("</main>")).replace(/<[^>]+>/g, " ").replaceAll("&nbsp;", " ").replace(/\s+/g, " ");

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
  assert.ok(t.includes("It depends on the city. Biggest Christmas weekend jump (places with 3+ hotels): New York City: +128%"));
  assert.match(t, /An estimate, not a quote/);
  assert.match(t, /Cheaper: Las Vegas −10%/);
  assert.match(t, /Prices seen Dec 2, 2026 for New York City and Las Vegas; Nov 22, 2026 for Cancun and Puerto Vallarta; Dec 17, 2026 for the other places\. They change fast/);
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
  assert.ok(ny.includes("San Antonio: +19%"), "Dec 17: San Antonio leads the New Year comparison");
  assert.ok(ny.includes("New York City +17%"));
  assert.match(ny, /Left out of the New Year comparison: Four Seasons Hotel Chicago, because Google showed more than five times its January price/);
  assert.ok(ny.includes("Hotels ranged from −16% to +34%"), "no example when no hotel sits near the typical change");
  // DC Dec 17: Pendry shows no New Year price at all, so nothing is flagged for it (Nov 22 had a far-apart pair).
  assert.doesNotMatch(ny, /Left out of[^.]*Pendry/);
  const dec25 = holidayHotelStudyPage("2026-12-25");
  assert.ok(!/Holiday weekend vs a January weekend|City by city/.test(text(dec25)), "no live holiday table once both have left");
  assert.match(dec25, /<title>New Year Hotel Prices for a Family of 4: 10 Places Compared<\/title>/, "New Year's is still ahead on Dec 25");
  assert.match(holidayHotelStudyPage("2027-01-04"), /<title>Holiday Hotel Prices for a Family of 4: What We Found<\/title>/);
  assert.ok(!/\$\d/.test(text(dec25)), "no dollar figure once no holiday weekend is live (past results are percentages)");
});

test("the CSV lists every compared pair with party, dates and basis, and only a header once nothing is live", async () => {
  const { holidayHotelStudyCsv } = await import("./page-generation/holiday-hotel-study-page.mjs");
  const rows = holidayHotelStudyCsv("2026-12-03").trim().split("\n");
  const study = holidayHotelStudy("2026-12-03");
  assert.equal(rows.length - 1, study.reduce((n, c) => n + (c.christmas?.hotels ?? 0) + (c.newYear?.hotels ?? 0), 0));
  assert.ok(rows.some((r) => r.startsWith('"New York City","New York Marriott Marquis","Christmas weekend') && r.includes('"824","1921","+133%","2 adults, kids 5 and 8","2026-12-02"')));
  const statuses = (day) => new Set(holidayHotelStudyCsv(day).trim().split("\n").slice(1).map((r) => r.match(/"([^"]*)"$/)[1]));
  assert.deepEqual(statuses("2026-12-18"), new Set(["live", "last seen (Christmas 2026), no longer updated"]));
  assert.deepEqual(statuses("2026-12-27"), new Set(["last seen (Christmas 2026), no longer updated", "last seen (New Year's 2027), no longer updated"]));
  assert.deepEqual(statuses("2027-01-03"), new Set(["past (Christmas 2026), older observation", "last seen (New Year's 2027), no longer updated"]));
  assert.deepEqual(statuses("2027-01-04"), new Set(["past (Christmas 2026), older observation", "past (New Year's 2027), older observation"]));
  assert.ok(rows.slice(1).every((r) => r.endsWith('"live"')), "live rows marked live");
  assert.match(holidayHotelStudyPage("2026-12-03"), /href="\.\.\/downloads\/holiday-hotel-prices-family-of-4\.csv" download/);
});

test("committed page is built and carries Article markup", () => {
  const committed = readFileSync(new URL(`../site/${holidayHotelStudyPath}`, import.meta.url), "utf8");
  assert.match(committed, /holiday-hotel-prices-family-of-4\.html/);
  assert.match(committed, /"@type":"Article"|"@type": "Article"/);
});

// OWNER D67: dated past results once a holiday weekend leaves the live comparison.
import { HOLIDAY_SETS, readPastStudyFile, studyLeavesOn, studySnapshot, studyToday, pastStudySets } from "./page-generation/holiday-hotel-study.mjs";
import { findPastStaySamples, findExpiredOperationalNotices } from "./content-freshness.mjs";

test("D67: each holiday set has a frozen snapshot equal to its last live render while it is still live", () => {
  const today = studyToday();
  const file = readPastStudyFile();
  for (const set of HOLIDAY_SETS) {
    const snap = file.sets.find((p) => p.set === set);
    assert.ok(snap, `${set}: no snapshot; run node tools/holiday-hotel-study-snapshot.mjs`);
    assert.equal(snap.leftOn, studyLeavesOn(set));
    // Same rule as the live page: the set is shown on its last live day and gone on leftOn.
    if (today >= snap.leftOn) continue; // frozen: later re-pricing may replace its receipts
    assert.ok(holidayHotelStudy(snap.lastLive).some((c) => c[set]) && !holidayHotelStudy(snap.leftOn).some((c) => c[set]));
    assert.deepEqual(JSON.parse(JSON.stringify(studySnapshot(set))), snap, `${set}: receipts changed since the snapshot; run node tools/holiday-hotel-study-snapshot.mjs`);
  }
});

test("D67: past section appears only after a set leaves, below live content, labelled, without booking links", () => {
  assert.ok(!/What we found: /.test(holidayHotelStudyPage("2026-12-17")), "no past section yet (the footer's \"What we found\" hub link is not one)");
  const dec18 = holidayHotelStudyPage("2026-12-18");
  const main = dec18.slice(dec18.indexOf("<main"), dec18.indexOf("</main>"));
  assert.ok(main.indexOf("What we found: Christmas 2026") > main.indexOf("City by city"), "past results sit below the live comparison");
  const past = main.slice(main.indexOf('id="past-christmas-2026"'), main.indexOf("</section>", main.indexOf('id="past-christmas-2026"')));
  const t = text(`<main>${past}</main>`);
  assert.match(t, /Last prices we saw: Nov 22, Dec 2 and Dec 17, 2026, for Christmas 2026\. We stop updating a week before the stay; check live rates before booking\./);
  assert.doesNotMatch(text(dec18), /Past prices|past Christmas/, "Christmas is not called past before Dec 27 is over");
  assert.match(text(holidayHotelStudyPage("2026-12-27")), /Last prices we saw: Nov 22/);
  assert.match(text(holidayHotelStudyPage("2026-12-28")), /Past prices, seen Nov 22, Dec 2 and Dec 17, 2026, for Christmas 2026\. Not current and not for booking/);
  assert.match(t, /New York City Seen Dec 2 \+128% all 4 cost more \+55% to \+168%/, "same figures the live page showed");
  assert.match(t, /Christmas weekend, Fri Dec 25 – Sun Dec 27, 2026 vs Fri–Sun, Jan 22–24, 2027/);
  assert.ok(!/<a\s/i.test(past), "no links (booking or live rates) in the past section");
  const dec25 = holidayHotelStudyPage("2026-12-25");
  const m25 = text(dec25);
  assert.ok(m25.indexOf("What we found: New Year's 2027") < m25.indexOf("What we found: Christmas 2026"), "newest past set first");
  assert.ok(m25.indexOf("What we found: New Year") < m25.indexOf("Planning a holiday trip?"), "past summary leads the page");
  assert.ok(dec25.indexOf('id="holiday-answer"') < dec25.indexOf("hero-photo"), "lead mode: the glance sits above the photo");
  assert.ok(m25.includes("It depends on the city. Biggest jump (places with 3+ hotels): San Antonio: +19%"), "the weekend still ahead leads");
  assert.ok(text(holidayHotelStudyPage("2027-01-04")).includes("Biggest Christmas 2026 jump (places with 3+ hotels) New York City: +128%"));
  assert.match(t, /Puerto Vallarta — no hotel compared/, "a place with no pair stays as a row");
});

test("D67: past results stay QA-clean long after the stay dates pass", () => {
  const later = new Date("2027-03-01T12:00:00Z");
  const html = holidayHotelStudyPage("2027-03-01");
  assert.match(html, /What we found: Christmas 2026/);
  assert.deepEqual(findPastStaySamples(html, { now: later }), []);
  assert.deepEqual(findExpiredOperationalNotices(html, { now: later }), []);
  for (const line of holidayHotelStudyCsv("2027-03-01").split("\n")) assert.deepEqual(findPastStaySamples(`<p>${line}</p>`, { now: later }), []);
  assert.deepEqual(pastStudySets("2027-03-01").map((p) => p.set), ["newYear", "christmas"]);
});

test("D67: until Jan 3 is over the page answers for New Year's with last-seen prices, never as past results", () => {
  for (const day of ["2026-12-25", "2026-12-27", "2026-12-28", "2026-12-31", "2027-01-03"]) {
    const html = holidayHotelStudyPage(day);
    const t = text(html);
    const top = t.slice(0, t.indexOf("What we found:"));
    assert.match(t, /Do hotels cost more on New Year&#39;s weekend\?/, day);
    assert.ok(!/Past results only|Past prices, not for booking|planning next year/.test(top), `${day}: calls an upcoming stay past`);
    assert.match(top, /seen Dec 17, 2026\. Google Hotels estimates, not quotes; check the live total with taxes and fees/);
    assert.match(top, /Pricier: San Antonio \+19% \(9 hotels, Dec 17\) , New York City \+17% \(4 hotels, Dec 2\)/);
    assert.match(top, /Cheaper: Chicago −19%/);
    assert.match(top, /Not included: New Year's Eve night; we priced the nights of Jan 1 and 2 only\. 5 of the places had too few hotels to call/);
    assert.equal(/Past prices, seen [^.]* for Christmas 2026/.test(t), day >= "2026-12-28", `${day}: Christmas is past only once Dec 27 is over`);
    assert.match(html, /Last Google Hotels prices we saw, dated\./);
    for (const city of STUDY_CITIES) assert.ok(html.includes(`href="../${city.page}"`), `${day}: no link to ${city.page}`);
    const now = new Date(`${day}T17:00:00Z`);
    assert.deepEqual(findPastStaySamples(html, { now }), []);
    for (const line of holidayHotelStudyCsv(day).split("\n")) assert.deepEqual(findPastStaySamples(`<p>${line}</p>`, { now }), []);
  }
  assert.match(text(holidayHotelStudyPage("2027-01-04")), /Past results only/);
});
