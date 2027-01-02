import { test } from "node:test";
import assert from "node:assert/strict";
import { readFileSync } from "node:fs";
import { hillStatus, skiData, skiPage, skiPath, validateSkiCity, pricesFresh } from "./page-generation/ski-page.mjs";

const visible = (html) => html.replace(/<head>[\s\S]*?<\/head>/, "").replace(/<[^>]+>/g, " ");

test("ski data validates for every city", () => {
  const data = skiData();
  for (const [slug, city] of Object.entries(data.cities)) assert.deepEqual(validateSkiCity(city), [], slug);
});

test("NYC ski page shows dated prices while fresh and none once the read is over 30 days old", () => {
  const data = skiData();
  const city = data.cities["new-york-city"];
  // Build day moved to Dec 26 (12-27 re-read: prices dated Dec 26; a build before observed_on throws). Same figures as the Dec 14 read.
  // 12-28: statuses re-read Dec 28 (a build before a read throws), so the build day is Dec 28.
  const freshDay = "2026-12-30";
  const html = skiPage("new-york-city", data, freshDay);
  assert.ok(pricesFresh(city, freshDay));
  for (const x of ["$283", "$348", "$359.97", "$89", "$99.99", "$45 processing fee", "Family of 4: 2 adults + 2 kids, ages 5 and 8"]) assert.ok(html.includes(x), x);
  const stale = new Date(Date.parse(`${city.observed_on}T00:00:00Z`) + 31 * 864e5).toISOString().slice(0, 10);
  const old = visible(skiPage("new-york-city", data, stale));
  assert.equal(pricesFresh(city, stale), false);
  assert.doesNotMatch(old, /\$\d/, "no dollar figure once stale");
  assert.match(old, /Check live/);
  // G16 row 12 (12-14): the headline and the "cheapest" pick promise prices only while the page shows them.
  assert.match(html, /<h1>[^<]*Lift Ticket Prices<\/h1>/);
  assert.doesNotMatch(skiPage("new-york-city", data, stale), /<h1>[^<]*Prices<\/h1>|Cheapest Saturday|priced below|Prices from each hill|rates\. Weekend prices/);
});

test("NYC family-of-4 Saturday totals are the sums of the posted tickets (2 adults, ages 8 and 5)", () => {
  const city = skiData().cities["new-york-city"];
  const hill = (id) => city.hills.find((h) => h.id === id);
  const price = (id, start) => Number(hill(id).price_rows.find(([k]) => k.startsWith(start))[1].match(/\$([\d.]+)/)[1]);
  const four = (id, adult, eight, five) => `$${(2 * adult + eight + five).toFixed(2).replace(/\.00$/, "")}`;
  const tr = four("tr", price("thunder-ridge", "Weekend or holiday, full day, adult"), price("thunder-ridge", "Weekend or holiday, full day, ages 6"), price("thunder-ridge", "5 and under"));
  assert.equal(tr, city.answer.figure);
  const wk = price("thunder-ridge", "Non-holiday weekday");
  assert.match(city.answer.basis, new RegExp(`weekdays \\${four("wk", wk, wk, price("thunder-ridge", "5 and under"))}\\.`));
  assert.equal(tr, hill("thunder-ridge").card_figure.figure);
  const junior = price("mount-peter", "Weekend all day, junior");
  assert.equal(four("mp", price("mount-peter", "Weekend all day, adult"), junior, junior), hill("mount-peter").card_figure.figure);
  const mc = price("mountain-creek", "Weekend or holiday, full day");
  assert.equal(four("mc", mc, mc, 0), hill("mountain-creek").card_figure.figure);
  const bs = price("big-snow", "SNOW Day, ages 7+");
  assert.equal(four("bs", bs, bs, price("big-snow", "Little SNOW Day")), hill("big-snow").card_figure.figure);
});

test("a hill without readable prices shows none, and last season's stay off", () => {
  const html = visible(skiPage("new-york-city", skiData(), "2026-12-30"));
  assert.match(html, /Belleayre[\s\S]*Not on its page/);
  for (const id of ["belleayre", "camelback", "hunter"]) assert.deepEqual(skiData().cities["new-york-city"].hills.find((h) => h.id === id).price_rows, [], id);
  assert.doesNotMatch(html, /\$82|\$72\b/, "Thunder Ridge's 2025-26 rates stay off the page");
});

test("validation rejects a price outside the fields that hide", () => {
  const city = structuredClone(skiData().cities["new-york-city"]);
  city.hills[0].kids.push("Lessons $50");
  city.hills[1].getting_there = "Bus $10";
  const errors = validateSkiCity(city);
  assert.ok(errors.some((x) => /kid line holds a price/.test(x)));
  assert.ok(errors.some((x) => /getting_there holds a price/.test(x)));
});

test("ski path", () => assert.equal(skiPath("new-york-city"), "ski/skiing-near-new-york-city-with-kids.html"));

test("G13 (12-13): the top answer figure stays at 30 words or fewer (DC 45, Chicago 50, NYC tubing 41 before)", async () => {
  const { tubingData } = await import("./page-generation/ski-page.mjs");
  const words = (html) => {
    const fig = html.match(/<p class="holiday-answer-figure">[\s\S]*?<\/p>/);
    return fig ? fig[0].replace(/<[^>]+>/g, " ").replace(/&[a-z#0-9]+;/g, "x").trim().split(/\s+/).length : 0;
  };
  const day = "2026-12-14";
  // Boston (40 before) and Las Vegas (54 before) joined on 12-13 (second release).
  for (const slug of ["chicago", "washington-dc", "boston", "las-vegas"]) {
    const n = words(skiPage(slug, skiData(), slug === "washington-dc" ? "2026-12-31" : slug === "chicago" ? "2026-12-31" : slug === "boston" ? "2027-01-02" : slug === "las-vegas" ? "2026-12-27" : day));
    assert.ok(n > 0 && n <= 30, `${slug}: ${n} words`);
  }
  // Chicago's everyday answer returns after Dec 27.
  assert.ok(words(skiPage("chicago", skiData(), "2026-12-31")) <= 30);
  const tubing = tubingData();
  const t = words(skiPage("new-york-city", tubing, "2026-12-30"));
  assert.ok(t > 0 && t <= 30, `NYC tubing: ${t} words`);
  // Grand Geneva's $306 includes the 5.5% tax: (2 × $100 + $75 + $15) × 1.055 = $305.95.
  assert.match(visible(skiPage("chicago", skiData(), "2026-12-31")), /\$306[\s\S]*with 5\.5% tax/);
});

test("Rhea picks 12-14 row 2: NYC kids' lessons table shows dated lesson prices for 30 days, then none", () => {
  const data = skiData();
  const city = data.cities["new-york-city"];
  assert.equal(city.lessons.rows.length, city.hills.length, "one lesson row per hill");
  const on = visible(skiPage("new-york-city", data, "2026-12-30"));
  assert.match(on, /Kids' ski lessons by hill/);
  assert.match(on, /Belleayre[\s\S]*Lesson page\s*, read Dec 14[\s\S]*Ages 4–6[\s\S]*\$139 online/);
  assert.match(on, /Thunder Ridge[\s\S]*\$75 weekends, \$55 midweek/);
  assert.doesNotMatch(on, /2026–27 not posted/, "Belleayre's lesson line is current");
  const lessons = (html) => html.match(/<section id="lessons"[\s\S]*?<\/section>/)[0];
  const late = lessons(skiPage("new-york-city", data, "2027-01-14"));
  assert.doesNotMatch(visible(late), /\$\d/, "no lesson price 31 days after the read");
  assert.match(late, /Ages 4–6/, "ages stay");
  const bad = structuredClone(city);
  bad.lessons.rows[0].youngest = "Ages 4, $10";
  assert.ok(validateSkiCity(bad).some((x) => /youngest holds a price/.test(x)));
});

test("G16 row 12: Boston family-of-4 totals match the posted ticket prices and hide after 30 days", () => {
  const data = skiData();
  // 12-28 re-read: Pats Peak read Dec 28, Blue Hills and Wachusett Dec 27, Nashoba kept from Dec 14 (its ticket page lists no prices now).
  const on = visible(skiPage("boston", data, "2027-01-02"));
  const totals = { "Blue Hills": 3 * 62 + 30, Nashoba: 3 * 80 + 39, Wachusett: 2 * 75 + 70 + 25, "Wachusett twilight": 2 * 58 + 52 + 25, "Pats Peak": 2 * 105 + 95 + 24, "Pats Peak Mon–Thu": 2 * 76 + 66 };
  for (const [hill, sum] of Object.entries(totals)) assert.ok(on.includes(`$${sum}`), `${hill}: $${sum}`);
  assert.doesNotMatch(on, /not posted yet/);
  assert.match(on, /Nashoba&#39;s are from Dec 14/);
  // Nashoba's Dec 14 figure hides first (Jan 14); the Dec 27-28 reads still show.
  const jan14 = visible(skiPage("boston", data, "2027-01-14"));
  assert.ok(!jan14.includes("$279") && jan14.includes("$216") && jan14.includes("$329"));
  const late = visible(skiPage("boston", data, "2027-01-28"));
  for (const sum of Object.values(totals)) assert.ok(!late.includes(`$${sum}`), `$${sum} hidden 31 days after the read`);
});

test("G16 row 12: Chicago family-of-4 totals match the posted prices, hide after 30 days, and dated lines drop", () => {
  const data = skiData();
  // The build day is never before the newest read (statuses Dec 26); prices were re-read Dec 23 (unchanged from Dec 14).
  const on = visible(skiPage("chicago", data, "2026-12-31"));
  const totals = {
    "Alpine Valley all area": 3 * 82 + 82 / 2, "Alpine Valley beginner area": 3 * 56 + 56 / 2, "Alpine Valley with rentals": 3 * 82 + 41 + 3 * 53 + 27, "Alpine Valley beginner day, all in": 3 * 56 + 28 + 3 * 53 + 27 + 3 * 15 + 2 * 100,
    "Grand Geneva": Math.round((2 * 100 + 75 + 15) * 1.055), "Grand Geneva 3-9 p.m.": Math.round((2 * 75 + 55 + 15) * 1.055), "Grand Geneva with rentals": Math.round((2 * 100 + 75 + 60 + 3 * 70) * 1.055),
    Chestnut: 3 * 89, "Chestnut Sunday p.m.": 3 * 53, "Villa Olivia, both kids": 2 * 200
  };
  for (const [hill, sum] of Object.entries(totals)) assert.ok(on.includes(`$${sum}`), `${hill}: $${sum}`);
  assert.match(on, /Friday nights: \$45 online/);
  const late = visible(skiPage("chicago", data, "2027-01-23"));
  assert.doesNotMatch(late, /\$\d/);
  // Wilmot's Friday price was read Dec 13, so it hides from Jan 13; the rest (re-read Dec 23) show through Jan 22.
  const edge = visible(skiPage("chicago", data, "2027-01-13"));
  assert.ok(edge.includes("$287") && !edge.includes("$45 online"));
  assert.ok(visible(skiPage("chicago", data, "2027-01-22")).includes("$287"));
  // Dec 23 re-read: the lessons table carries the new read date, and Alpine Valley's lesson page now matches its ticket page.
  const lessons = visible(skiPage("chicago", data, "2026-12-31").match(/<section id="lessons"[\s\S]*?<\/section>/)[0]);
  assert.match(lessons, /read Dec 23/);
  assert.doesNotMatch(lessons, /read Dec 14|differ from the ticket page/);
  // The Dec 14 planned-opening line is gone.
  assert.doesNotMatch(on, /none of the five was running|plans Friday, Dec 18/);
});

// Christmas-week status tests: built on Dec 29 against the Dec 29 daily code reads, pinned here (counts copied from
// resort-status.json, read 13:32-13:35 ET; all six feeds, also used by the DC test) so a later automatic read cannot change them. They used the live file
// and stopped at Dec 31, which turned every deploy red from the first Jan 1 read (QUEUE live defect, 12-29).
const PINNED_DAY = "2026-12-29";
const pinnedRead = (counts) => ({ read_et: { date: PINNED_DAY, time: "13:35" }, ...counts });
const PINNED_READS = {
  "hunter-mountain": pinnedRead({ lifts: [6, 12], trails: [16, 71] }),
  wilmot: pinnedRead({ lifts: [3, 12], trails: [8, 26] }),
  wisp: pinnedRead({ trails: [7, 33] }),
  wintergreen: pinnedRead({ trails: [12, 28] }),
  liberty: pinnedRead({ lifts: [0, 7], trails: [0, 20] }),
  "brian-head": pinnedRead({ trails: [73, 73] })
};
const readDay = () => PINNED_DAY;
// Dec reads are gone 8 days after the read day (Jan 6 for the Dec 29 reads; the Chicago test uses Jan 8 for the Dec 31 hand reads).
const readGone = () => new Date(Date.parse(`${readDay()}T12:00:00Z`) + 8 * 86400000).toISOString().slice(0, 10);

test("G16 row 12 (12-21): Chicago says which hills are open in Christmas week, and dated lines leave", () => {
  const data = skiData();
  const chi = data.cities.chicago;
  const flat = (day) => visible(skiPage("chicago", data, day, PINNED_READS)).replace(/\s+/g, " ");
  assert.ok(chi.hills.every((h) => h.status), "every hill says open or not");
  // 12-26 status re-read (OnTheSnow, Dec 26): a build before a read throws, so the page is built from Dec 26; the
  // Christmas Eve and Day lines (to Dec 24 and Dec 25) can no longer render and are only checked as gone.
  // 12-29: the daily code read now carries Dec 29 reads (Wilmot), so build on the read day; a Dec 28 build skips a later read.
  const now = flat("2026-12-31"); // 12-31 re-read: hand statuses Dec 30-31
  const day = now;
  // Wilmot's daily code read lands after Dec 26 from Dec 27 on, so a Dec 26 build falls back to its Dec 20 hand read
  // ("checked Dec 20–26"; 12-27 deploy red on the fixed "25–26|26").
  // 12-28 re-read (OnTheSnow, Dec 28): Grand Geneva listed open again, Villa Olivia still about Dec 31.
  assert.match(now, /Open, checked Dec (?:2[789]–)?(?:2[89]|3[01]): Alpine Valley ?, The Mountain Top at Grand Geneva ?, Chestnut ?(?:,| and) Wilmot Mountain/);
  assert.doesNotMatch(now, /bunny slope|copy from Dec 20/);
  assert.doesNotMatch(now, /temporarily closed|Closed for now/);
  assert.match(now, /Not open yet on Dec 31; OnTheSnow expects about Jan 8/);
    assert.match(now, /Not open yet, checked Dec 31: Villa Olivia \(about Jan 8\)\. Dates, and some statuses, from OnTheSnow/);
  assert.match(now, /Alpine Valley, open Dec 31: beginner tickets for 4 to Jan 3 ?\$196/);
  // A code read with 0 lifts turning is not "Open", even when one trail is listed (Wilmot, Dec 23: 0 of 12 lifts, 1 of 26 trails).
  // The daily code read (resort-status.json) moves the date, so take it from there (12-24 deploy went red on "Dec 23").
  const wilmot = JSON.parse(readFileSync(new URL("./page-generation/resort-status.json", import.meta.url), "utf8")).resorts?.wilmot;
  if (wilmot?.lifts?.[0] === 0 && wilmot.read_et.date <= "2026-12-26") {
    const read = new Date(`${wilmot.read_et.date}T12:00:00Z`).toLocaleDateString("en-US", { month: "short", day: "numeric", timeZone: "UTC" });
    assert.match(day, new RegExp(`Closed for now, checked [^:]*${read}[^:]*: [^.]*Wilmot Mountain`));
  }
  assert.doesNotMatch(day, /Open, checked Dec \d+\. 0 of 12 lifts/);
  assert.ok(now.indexOf("Galena, IL") < now.indexOf("Bartlett, IL") && now.indexOf("Galena, IL") < now.indexOf("Wilmot, WI"), "open hills lead");
  // The lead is the beginner-area total: 3 x $56 and one half price.
  assert.equal(chi.answer_now.figure, `$${3 * 56 + 28}`);
  const after = flat("2026-12-31");
  assert.doesNotMatch(after, /Christmas Eve|Christmas Day|Thursday and Friday closed|Dec 24\) closed/);
  assert.doesNotMatch(after, /was expected/);
  assert.match(flat("2027-01-01"), /Villa Olivia \(about Jan 8\)/);
  assert.doesNotMatch(flat("2026-12-31"), /open Dec 26|Open Dec 20|This week with a beginner|bunny slope/);
  // Hand reads age out, so the table never promises an open-first order; Alpine's hours keep their caveat.
  for (const d of ["2026-12-31", "2027-01-02"]) assert.doesNotMatch(flat(d), /Open hills first/);
  assert.match(after, /New Year(?:'|&#39;)s Eve and Day: 9 a\.m\. to 10 p\.m\., usual hours, not announced/);
  assert.match(flat("2027-01-04"), /First ski Saturday for 4: Alpine Valley beginner area \$196/);
  assert.doesNotMatch(flat("2027-01-08"), /checked Dec|Check first|was expected|every day Dec 26/);
});

test("G16 row 12: DC family-of-4 totals match the posted prices, hide after 30 days, and dated lines drop", () => {
  const data = skiData();
  // Build day moved to Dec 26 (12-26 status re-reads; a build before a read throws). Wisp's day-price total
  // ($332, read Nov 24) hid on Dec 25, so only its hiding is checked below.
  const on = visible(skiPage("washington-dc", data, "2026-12-31"));
  const totals = {
    Bryce: 2 * 102 + 87, "Bryce with rentals": 2 * 102 + 87 + 4 * 70,
    Massanutten: 2 * 99 + 90, "Massanutten, 5-year-old pays": 2 * 99 + 2 * 90, "Massanutten holidays": 2 * 112 + 102, "Bryce, kids in lessons": 2 * 102 + 2 * 70 + 260 + 275, "Massanutten with rentals": 2 * 99 + 90 + 2 * 57 + 2 * 55,
    "Massanutten holidays, 5-year-old pays": 2 * 112 + 2 * 102, "Wisp Kids, two": 2 * 299, "Wintergreen full Saturday, two, with ticket and gear": 2 * (234 + 29 + 29)
  };
  for (const [hill, sum] of Object.entries(totals)) assert.ok(on.includes(`$${sum}`), `${hill}: $${sum}`);
  assert.equal(data.cities["washington-dc"].lessons.rows.length, data.cities["washington-dc"].hills.length);
  // Prices re-read Dec 26 (dc-ski-lift-prices-2026-12-26.md): still shown Jan 14, gone after 30 days.
  assert.match(visible(skiPage("washington-dc", data, "2027-01-14")), /\$291/);
  const late = visible(skiPage("washington-dc", data, "2027-01-26"));
  assert.doesNotMatch(late, /\$\d/);
  // The four-pack sale ends Dec 17 (its line left the data Dec 19).
  assert.doesNotMatch(on, /\$319/);
  // Each figure hides 30 days after its own read: Wisp's day prices Nov 24, Whitetail's and the picks' Dec 26.
  assert.doesNotMatch(visible(skiPage("washington-dc", data, "2026-12-31")), /\$332/);
  assert.match(visible(skiPage("washington-dc", data, "2027-01-25")), /\$879/);
  assert.doesNotMatch(visible(skiPage("washington-dc", data, "2027-01-26")), /\$49|\$19\b|\$14\b|\$879/);
});

test("G16 row 12: Las Vegas starting totals match the posted prices, hide after 30 days, and dated lines drop", () => {
  const data = skiData();
  // Prices re-read Dec 26 (las-vegas-ski-lift-prices-2026-12-26.md); build day Dec 27.
  const on = visible(skiPage("las-vegas", data, "2026-12-27"));
  const totals = { "Lee Canyon lowest first day": 2 * 9 + 4 * 10 + 2 * 12 + 2 * 39, "Lee Canyon top lesson price": 2 * 9 + 4 * 10 + 2 * 12 + 2 * 99, "Brian Head walk-up gear": 2 * 46 + 2 * 35 + 2 * 11 };
  for (const [name, sum] of Object.entries(totals)) assert.ok(on.includes(`$${sum}`), `${name}: $${sum}`);
  assert.equal(data.cities["las-vegas"].lessons.rows.length, data.cities["las-vegas"].hills.length);
  assert.match(on, /Eagle Point[^.]*won't open for 2026–27|Eagle Point[^.]*won&#39;t open for 2026–27/);
  assert.doesNotMatch(visible(skiPage("las-vegas", data, "2026-12-26")), /Christmas week/);
  // The open line (read Dec 21) ages out after a week.
  assert.doesNotMatch(visible(skiPage("las-vegas", data, "2026-12-29")), /22 of 34/);
  // Brian Head's Dec 26 snow report no longer has the Dec 18 "tubing open" line: the page gives posted tubing hours instead.
  for (const day of ["2026-12-27", "2027-01-14"]) {
    assert.match(visible(skiPage("las-vegas", data, day)), /10 a\.m\. to 4 p\.m\., later on Fridays, Saturdays and holidays/);
    assert.doesNotMatch(visible(skiPage("las-vegas", data, day)), /open as of Dec 18|ticket window also has a free/);
    assert.doesNotMatch(visible(skiPage("las-vegas", data, day)), /planned to open|Check that (it|tubing) has opened/);
  }
  // A status read may be newer than the price reads, but only when marked, and never after the build day.
  const brian = data.cities["las-vegas"].hills.find((h) => h.id === "brian-head");
  assert.throws(() => skiPage("las-vegas", data, "2026-12-25"), /after today/);
  const report = brian.sources.find((x) => x.label === "Snow report");
  const was = report.read;
  report.read = "2026-12-27";
  delete report.status;
  assert.throws(() => skiPage("las-vegas", data, "2026-12-27"), /source read/);
  report.status = true;
  assert.doesNotThrow(() => skiPage("las-vegas", data, "2026-12-27"));
  report.read = was;
  // Each price hides 30 days after its Dec 26 read.
  assert.match(visible(skiPage("las-vegas", data, "2027-01-25")), /\$160/);
  assert.doesNotMatch(visible(skiPage("las-vegas", data, "2027-01-26")), /\$\d/);
});

test("G16 row 12 (12-19): DC open-or-not lines and holiday prices show in Christmas week, then leave", () => {
  const data = skiData();
  const dc = data.cities["washington-dc"];
  const flat = (day) => visible(skiPage("washington-dc", data, day, PINNED_READS)).replace(/\s+/g, " ");
  const hill = (id) => dc.hills.find((h) => h.id === id);
  // Build day moved from Dec 20 to Dec 25, then Dec 26 (12-26 status re-reads). The 40% sale (to Dec 20) and the
  // Christmas Day line (to Dec 25) can no longer render; the second is checked as gone below.
  const day = flat("2026-12-31");
  assert.match(day, /Bryce, open Dec 30: tickets for 4, any day to Jan 3/);
  assert.doesNotMatch(day, /Past the bunny slope|Christmas week with a beginner/);
  assert.match(day, /any day to Jan 3/);
  assert.ok(day.includes(`From $${2 * 112 + 102} for 4, to Jan 4`) && day.includes(`from $${2 * 112 + 102 + 2 * 57 + 2 * 55} with rentals`));
  assert.doesNotMatch(day, /40% off/);
  assert.doesNotMatch(flat("2026-12-31"), /Christmas Day:|Dec 23–24|may close/);
  const jan = flat("2027-01-05");
  assert.match(jan, /Saturday lift tickets for 4: Bryce, VA/);
  assert.doesNotMatch(jan, /any day to Jan 3|to Jan 4|New Year's Eve: |Christmas week/);
  assert.ok(jan.includes("From $288 for 4, Saturday"));
  // 12-31 re-read: Liberty and Whitetail expected about Jan 9 (OnTheSnow); those hand reads show to Jan 7.
  assert.doesNotMatch(flat("2027-01-08"), /OnTheSnow expects/);
  // A hand-read status shows for a week; a passed expected date drops.
  // 12-28 re-read (OnTheSnow, Dec 28): Bryce open, Massanutten open again, Whitetail "opening date to come".
  assert.equal(hillStatus(hill("bryce"), "2027-01-06", {}).open, true);
  assert.equal(hillStatus(hill("bryce"), "2027-01-07", {}), null);
  assert.equal(hillStatus(hill("liberty"), "2026-12-31", {}).projected, "2027-01-09");
  // No expected date any more: no "about" date and never "was expected".
  assert.equal(hillStatus(hill("whitetail"), "2026-12-31", {}).projected, "2027-01-09");
  assert.equal(hillStatus(hill("whitetail"), "2027-01-07", {}).overdue, undefined);
  // Massanutten and Wintergreen, temporarily closed on Dec 26, were listed open again on Dec 28.
  const mass = hillStatus(hill("massanutten"), "2026-12-31", {});
  assert.ok(mass.open && !mass.closed);
  assert.match(flat("2026-12-31"), /Open, checked Dec 29–31: Bryce ?, Massanutten ?, Wisp ?and Wintergreen/);
  assert.doesNotMatch(flat("2026-12-31"), /was expected|Closed for now/);
  // A newer code read replaces it, both ways; an older or uncounted one does not.
  const read = (date, lifts) => ({ liberty: { read_et: { date }, ...(lifts ? { lifts } : {}) } });
  // Hand read moved to Dec 28 (OnTheSnow), so the code reads here move with it.
  assert.deepEqual(hillStatus(hill("liberty"), "2027-01-01", read("2027-01-01", [3, 7])), { open: true, read: "2027-01-01", note: "3 of 7 lifts open", projected: null, alert: null });
  assert.equal(hillStatus(hill("liberty"), "2027-01-01", read("2027-01-01", [0, 7])).projected, "2027-01-09");
  assert.equal(hillStatus(hill("liberty"), "2027-01-01", read("2027-01-01")).read, "2026-12-31");
  assert.equal(hillStatus(hill("liberty"), "2027-01-01", read("2026-12-30", [3, 7])).open, false);
  // A hill that had opened and later reads 0 is "closed", never "not open yet".
  const shut = hillStatus(hill("wintergreen"), "2027-01-01", { wintergreen: { read_et: { date: "2027-01-01" }, trails: [0, 28] } });
  assert.ok(!shut.open && shut.closed);
  assert.doesNotMatch(flat("2026-12-31"), /Wisp's, from Nov 24/);
});

test("G16 row 12 (12-21): NYC says which hills are open in Christmas week, and dated lines leave", () => {
  const data = skiData();
  const ny = data.cities["new-york-city"];
  const flat = (day) => visible(skiPage("new-york-city", data, day, PINNED_READS)).replace(/\s+/g, " ");
  const hill = (id) => ny.hills.find((h) => h.id === id);
  assert.ok(ny.hills.every((h) => h.status), "every hill says open or not");
  // Build day moved to Dec 25: Mountain Creek's status is now read on its own pages that day (validation rejects a read after the build day).
  // 12-27: build day moved to Dec 26 (prices re-read, dated Dec 26); the Christmas Day line (until Dec 25) can no longer be rendered, its drop is checked below.
  // 12-28 re-read (OnTheSnow NY + Mid-Atlantic, Dec 28; Big SNOW hours page, copy Dec 27): Camelback open again,
  // Belleayre 4 of 8 lifts, Mount Peter and Mountain Creek about Dec 31, Thunder Ridge no date. Build day Dec 28, or the daily code read day if later (12-29: Hunter read Dec 29).
  // 12-30 (G27, D90): Thunder Ridge, Mount Peter, Mountain Creek, Belleayre and Camelback statuses now come from each hill's own
  // report (read Dec 29-30), not OnTheSnow, so the build day is Dec 30; OnTheSnow's "about Dec 31" dates are gone.
  // 12-31 re-read (nyc-ski-status-2026-12-31.md): Mount Peter's report for Dec 30 (read Dec 31), Mountain Creek's copy Dec 30: build day Dec 31.
  const nyDay = "2026-12-31";
  const day = flat(nyDay);
  assert.match(day, /Open, checked Dec 27–(?:2[89]|3[01]): Big SNOW American Dream\s?, Belleayre\s?, Camelback and Hunter Mountain/);
  assert.match(day, /Not open yet, checked Dec 30–31: Thunder Ridge ?, Mount Peter and Mountain Creek/);
  assert.doesNotMatch(day, /OnTheSnow|about Dec 31/);
  assert.match(day, /Open, checked Dec 27\. Indoor slope\. [\s\S]{0,400}Dec 26–30: 9 a\.m\. to 9 p\.m\.; Dec 31: 10 a\.m\. to 6 p\.m\./);
  assert.match(day, /Under 6, outdoors:[^.]*Mountain Creek[\s\S]{0,400}Not open yet when we checked its own report on Dec 30 \(updated Dec 28\); it gives no opening date\./, "the pick says the same as the card");
  assert.doesNotMatch(day, /not open Dec 14|opening date as of Dec|stay tuned|Dec 23 report|temporarily closed|not open Dec 25/, "older lines are gone");
  // Open hills lead the table, and the figure matches the open hill's own card.
  assert.ok(day.indexOf("East Rutherford, NJ") < day.indexOf("Patterson, NY"));
  // To Jan 1 the lead is the cheapest holiday-week price (Thunder Ridge uses weekend prices in holiday weeks), saying it was not open and which hills were.
  assert.ok(ny.answer_now.figure.startsWith(hill("thunder-ridge").card_figure.figure));
  assert.match(day, /Holiday week to Jan 1, lowest we priced for 4: Thunder Ridge \(not open yet\) \$283 Its weekend-or-holiday rate, read Dec 26: \$86 adult, \$76 age 8, \$35 age 5\. Estimate; rentals extra\. Open hills post no holiday price\./);
  assert.match(flat("2027-01-02"), /Cheapest Saturday we could price for 4: Thunder Ridge \$283/);
  assert.doesNotMatch(flat("2027-01-02"), /Not open yet when we checked|None of the three was open/);
  // Hand reads age out after a week; those hills are named instead of vanishing.
  const reads = flat("2027-01-01");
  assert.match(reads, /Holiday week to Jan 1, lowest we priced for 4: Thunder Ridge/);
  assert.doesNotMatch(reads, /Not open yet when we checked|This week, outdoors|tubing was closed|Open now and priced/);
  assert.match(flat("2027-01-04"), /Check first, no read this week: Big SNOW American Dream/);
  assert.doesNotMatch(day, /Christmas Day: |Christmas Eve: /);
  // Hand reads of Dec 31 show through Jan 7, so they are gone from Jan 8.
  assert.doesNotMatch(flat("2027-01-08"), /checked Dec|was expected|Christmas Eve/);
  assert.equal(hillStatus(hill("camelback"), "2027-01-06", {}), null, "a hand read shows for a week (Camelback read Dec 29)");
  assert.ok(hillStatus(hill("camelback"), "2027-01-05", {}).open);
  // Hunter follows the daily lift count.
  const later = hillStatus(hill("hunter"), "2026-12-24", { "hunter-mountain": { read_et: { date: "2026-12-23" }, lifts: [7, 12] } });
  assert.deepEqual([later.open, later.read, later.note], [true, "2026-12-23", "7 of 12 lifts open"]);
});

test("G16 (12-22): Boston Christmas week leads with open hills, then the everyday answer", () => {
  // Build day moved to Dec 26 (12-27 re-read: statuses and sources dated Dec 26; a build before a read throws).
  // The Christmas Eve/Day lines (until Dec 25) can no longer be rendered; their drop is checked below.
  // Build day Dec 28 (12-28 price re-read; Pats Peak and Wachusett paused skiing that day for rain).
  // 12-30 (G27, D90): Pats Peak's status is now its own snow report (read Dec 29), so the build day is Dec 29; the
  // Dec 28 rain-pause notes can no longer render and are checked as gone.
  // 01-02 re-read (Jan 1 copies): Blue Hills' home page lists opening day Sat Jan 2, Wachusett 4 of 8 lifts,
  // Nashoba's own report still 0 of 12; the build day moves to Jan 1.
  const jan1 = skiPage("boston", skiData(), "2027-01-01");
  // Pats Peak's holiday lead ended Jan 1 (replaced 01-02); Blue Hills' opening days (Jan 2-3, beginner area only)
  // get their own line under the everyday answer, which returns from Jan 4.
  assert.doesNotMatch(jan1, /Open this weekend/);
  assert.match(skiPage("boston", skiData(), "2027-01-02"), /Open this weekend, Saturday morning for 4: Wachusett[\s\S]{0,300}\$245[\s\S]{0,300}Blue Hills plans beginner-area-only opening days Jan 2–3/);
  assert.match(skiPage("boston", skiData(), "2027-01-04"), /Cheapest daytime Saturday for 4[\s\S]{0,400}check it has opened/);
  const flatJan1 = visible(jan1).replace(/\s+/g, " ");
  assert.match(flatJan1, /Open, checked Dec 29–Jan 1: Wachusett Mountain \(vacation-week hours 8 a\.m\. to 9:30 p\.m\.\) and Pats Peak/);
  assert.doesNotMatch(flatJan1, /no skiing Mon Dec 28|skiing paused Mon Dec 28|OnTheSnow lists/);
  assert.match(flatJan1, /Open, checked Dec 29\. Its snow report: day and night skiing all through holiday vacation week/);
  assert.match(flatJan1, /Not open yet, checked Jan 1: Blue Hills Ski Area and Nashoba Valley Ski Area/);
  assert.match(flatJan1, /Open, checked Jan 1 by its own snow report\. 4 of 8 lifts and 5 of 27 trails open/);
  assert.match(flatJan1, /Opening Jan 2 \(planned\), checked Jan 1 by its home page\. Its home page plans opening day for Sat Jan 2: beginner area only/);
  assert.doesNotMatch(flatJan1, /Closed for now|planned to reopen Dec 26|was expected about/);
  // Open hills lead the table; Blue Hills (planned opening) and Nashoba follow.
  const table = jan1.slice(jan1.indexOf("ski-table-title"), jan1.indexOf("</table>"));
  assert.ok(["#pats-peak", "#wachusett"].every((id) => table.indexOf(id) > 0 && table.indexOf(id) < table.indexOf("#blue-hills") && table.indexOf(id) < table.indexOf("#nashoba")));
  assert.doesNotMatch(flatJan1, /Open from Jan 2/);
  // The opening-day note leaves after Jan 3; the status stays a week after the Jan 1 read.
  const jan4 = visible(skiPage("boston", skiData(), "2027-01-04")).replace(/\s+/g, " ");
  assert.doesNotMatch(jan4, /planned opening day Sat Jan 2|vacation-week hours|Open this weekend/);
  assert.match(jan4, /Opening Jan 2 \(planned\)/);
  assert.doesNotMatch(visible(skiPage("boston", skiData(), "2027-01-09")), /Opening Jan 2|checked Jan 1/);
  assert.doesNotMatch(jan1, /to Dec 24: Pats Peak/);
  assert.match(jan1, /school-break days: 8 a.m. to 9:30/);
  assert.doesNotMatch(jan1, /Christmas Day: 4 p\.m\./);
  assert.match(jan1, /charge Saturday prices every day Dec 26 to Jan 1/);
  // Hand reads age out after a week, so nothing claims a hill is open on stale reads.
  assert.doesNotMatch(skiPage("boston", skiData(), "2027-01-03"), /Open, checked Dec 2[0156]/);
});

test("G16 (12-22): Las Vegas says both hills are open in Christmas week, with holiday hours", () => {
  // Build day moved from Dec 22 to Dec 27 (prices re-read Dec 26).
  const dec22 = skiPage("las-vegas", skiData(), "2026-12-27");
  assert.match(dec22, /Open, checked Dec 21/);
  assert.match(dec22, /22 of 34 trails open/);
  assert.match(dec22, /holidays included, 9 a\.m\. to 4 p\.m\./);
  assert.doesNotMatch(dec22, /last read Dec 14/);
  // Hand reads age out after a week; holiday-hours lines leave after Jan 1.
  assert.doesNotMatch(skiPage("las-vegas", skiData(), "2027-01-02"), /holidays included, 9 a\.m\./);
});
