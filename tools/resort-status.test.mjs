import test from "node:test";
import assert from "node:assert/strict";
import { parseCounts, textOf, readAll, countContext } from "./resort-status.mjs";

test("reads Vail Resorts style counts", () => {
  const html = `<html><head><title>Terrain and Lift Status</title></head><body><div class="terrain-status">
    <div><span class="c">0</span> / <span>34</span></div><p>Lifts Open</p>
    <div><span>13</span>/<span>277</span></div><p>trails Open</p></div></body></html>`;
  const c = parseCounts(textOf(html)); delete c.evidence;
  assert.deepEqual(c, { lifts: [0, 34], trails: [13, 277] });
});

const strip2 = (c) => { delete c.evidence; return c; };
test("layouts from the 11-26 dry runs", () => {
  // Vail Resorts: number above the label, then "See Lifts"
  assert.deepEqual(strip2(parseCounts("7\n/ 44\nLifts Open\nSee Lifts\n6\n/ 349\ntrails Open\nSee Trails")), { lifts: [7, 44], trails: [6, 349] });
  // Windham: label above the number; the trails number must not be read as the lift count
  assert.deepEqual(strip2(parseCounts("28°F\nTrails Open\n0/60\nLifts Open\n0/12\nTemperature")), { lifts: [0, 12], trails: [0, 60] });
  // Jay Peak: "Open Trails" / "Open Lifts" above the numbers
  assert.deepEqual(strip2(parseCounts("Base Depth\nOpen Trails\n0 / 82\nOpen Lifts\n0 / 9\nTerrain Parks\n0 / 3")), { lifts: [0, 9], trails: [0, 82] });
  // Killington: "Scheduled Lifts" is not an open count; terrain parks are not trails
  assert.deepEqual(strip2(parseCounts("Scheduled Lifts\n2/19\nOpen Trails\n3/155\nOpen Terrain Parks\n1/7")), { trails: [3, 155] });
  // Holiday Valley: one-line lifts; trails counted per difficulty, so no single trail total
  assert.deepEqual(strip2(parseCounts("Lifts\n0 of 13 OPEN LIFTS\nEasiest\n0 of 24 OPEN TRAILS\nMore Difficult\n0 of 14 OPEN TRAILS")), { lifts: [0, 13] });
  // Wolf Creek: a count with no total; Stevens Pass: 0 / 0
  assert.deepEqual(parseCounts("Lifts Open\n10\nPick of the Hill"), {});
  assert.deepEqual(parseCounts("0\n/ 0\nLifts Open\nSee Lifts"), {});
});

test("reads 'of' phrasings and ignores impossible counts", () => {
  const strip = (c) => { delete c.evidence; return c; };
  assert.deepEqual(strip(parseCounts("Lifts open: 8 of 21\nRuns open 45/155")), { lifts: [8, 21], trails: [45, 155] });
  assert.deepEqual(strip(parseCounts("12 of 20 lifts open today")), { lifts: [12, 20] });
  assert.deepEqual(parseCounts("Lifts open 30/20"), {});          // open > total
  assert.deepEqual(parseCounts("2026 / 2027 lifts open"), {});     // a season, not a count
  assert.deepEqual(parseCounts("Check the lift status page"), {});
  assert.deepEqual(parseCounts("Trails Open 0/60 Lifts Open 0/12"), {});              // two counts on one line
  assert.deepEqual(parseCounts("3 of 12 lifts open\n0 of 12 lifts open"), {});       // same total, different counts
});

test("readAll obeys robots.txt, records the ET date and never invents a count", async () => {
  const pages = {
    "https://a.example/robots.txt": [200, "User-agent: *\nAllow: /"],
    "https://a.example/status": [200, "<p>3 / 10 Lifts Open</p>"],
    "https://b.example/robots.txt": [200, "User-agent: *\nDisallow: /"],
    "https://c.example/robots.txt": [404, ""],
    "https://c.example/status": [200, "<p>Loading…</p>"],
  };
  const fetchImpl = async (url) => {
    const [status, body] = pages[url] ?? [404, ""];
    return new Response(body, { status, headers: { "content-type": "text/html" } });
  };
  let t = Date.parse("2026-11-26T18:31:00Z");
  const out = await readAll({
    resorts: { a: { status_page: "https://a.example/status" }, b: { status_page: "https://b.example/status" }, c: { status_page: "https://c.example/status" } },
    fetchImpl, now: () => (t += 1000), sleep: async () => {},
  });
  assert.deepEqual(out.a.lifts, [3, 10]);
  assert.equal(out.a.read_et.date, "2026-11-26");
  assert.match(out.b.error, /robots/);
  assert.equal(out.c.lifts, undefined);
  assert.equal(out.c.error, undefined);
});

test("a denied page stays parked and is not fetched again", async () => {
  let fetched = 0;
  const fetchImpl = async () => { fetched++; return new Response("", { status: 200 }); };
  const prev = { a: { url: "https://a.example/status", kind: "denied", error: "HTTP 403", read_et: { date: "2026-11-25" } } };
  const out = await readAll({ resorts: { a: { status_page: "https://a.example/status" } }, prev, fetchImpl, sleep: async () => {} });
  assert.equal(fetched, 0);
  assert.equal(out.a.kind, "denied");
  // Realistic case (integrity P2): an ok read in this file, a denial in the other file: stays parked.
  const { parkedFor } = await import("./resort-status.mjs");
  const both = parkedFor({ a: { kind: "ok", url: "https://a.example/", lifts: [2, 9] } }, { a: { kind: "denied", url: "https://a.example/" } });
  assert.equal(both.a.kind, "denied");
  const out2 = await readAll({ resorts: { a: { status_page: "https://a.example/" } }, prev: both, fetchImpl: async () => { fetched++; return new Response(""); } });
  assert.equal(fetched, 0); assert.equal(out2.a.kind, "denied");
  assert.equal(parkedFor({ b: { kind: "ok" } }, { b: { kind: "ok", lifts: [1, 2] } }).b.lifts, undefined, "the other read's ok entries never replace this read's");
});

test("snowLines keeps short dated snow-report lines with a number or a condition word", async () => {
  const { snowLines } = await import("./resort-status.mjs");
  const text = ["New Snow 24 Hrs 3\"", "Base Depth 18\" - 24\"", "Surface: Machine Groomed", "Buy tickets now", "Status: Open for the season", "x".repeat(200) + " base 2"].join("\n");
  assert.deepEqual(snowLines(text), ["New Snow 24 Hrs 3\"", "Base Depth 18\" - 24\"", "Surface: Machine Groomed", "Status: Open for the season"]);
});

test("D63: label lines keep their value from the next line, and script snow numbers are captured as key: value", async () => {
  const { snowLines, scriptSnowPairs } = await import("./resort-status.mjs");
  assert.ok(snowLines('24 Hour\n5"\nBase Depth\n18 - 24 in').includes('Base Depth | 18 - 24 in'));
  assert.deepEqual(scriptSnowPairs('{"NewSnow24Hours":"3","Name":"x","LiftsOpen":5}'), ["NewSnow24Hours: 3", "LiftsOpen: 5"]);
});

test("D63 parseSnow: labelled new snow, base and the site's own closed word; conflicting values are dropped", async () => {
  const { parseSnow } = await import("./resort-status.mjs");
  assert.deepEqual(parseSnow(['Last 24 Hours | 0 "', 'Last 48 Hours | 2 "', 'Base Depth | 12 - 36 "']), { new_24: 0, new_48: 2, base: [12, 36] });
  assert.deepEqual(parseSnow(["24 hours | 2”", "24 hours | 1”", "Base | 35”"]), { base: [35] }, "two different 24-hour values: dropped");
  assert.deepEqual(parseSnow(['24HR | 30"']), {}, "30 in. in a day with no 48-hour figure behind it");
  assert.deepEqual(parseSnow(["script status: closed", "script seasonSnowfallTotal: 4", "Closed"]), { site_status: "closed" });
  // S1b (R6, 12-29): labels the reader missed on Dec 28 (Wisp, Wintergreen, Terry Peak, Whitefish, Winterplace).
  assert.deepEqual(parseSnow(["Overnight | 6”", "Last 24 hrs. | 6”", "Last 48 hrs. | 6”", "Current Base | 12”", "Season Total | 10.5”"]), { new_24: 6, new_48: 6, base: [12] });
  assert.deepEqual(parseSnow(["Last 24 hrs. | 14”", "Current Base | 10-18”"]), { new_24: 14, base: [10, 18] });
  assert.deepEqual(parseSnow(['New Snow (24H) | 0"', 'Last 48hr | 1"', 'Last 72hr | 1"']), { new_24: 0, new_48: 1 });
  assert.deepEqual(parseSnow(['Settled Base | 68"', 'Snow Base: | 30"']), {}, "two different base labels with different values: dropped");
  assert.deepEqual(parseSnow(['Snow Base: | 30"']), { base: [30] });
  // Several named spots (Tamarack): kept per spot, one number when they agree; a spot value without an inch unit
  // ("Mid Base Depth | 43") drops that field; a 0 base at one spot is not shown.
  assert.deepEqual(parseSnow(['24 HRS Summit | 7"', '48 HRS Summit | 16"', 'Summit Base Depth | 0"', '24 HRS Mid | 9"', '48 HRS Mid | 16"', "Mid Base Depth | 43"]),
    { new_24_at: { summit: 7, mid: 9 }, new_48: 16 });
  assert.deepEqual(parseSnow(['Summit Base Depth | 50"', 'Mid Base Depth | 43"']), { base_at: { summit: 50, mid: 43 } });
  assert.deepEqual(parseSnow(['24 HRS Summit | 7"', '24 HRS Summit | 5"']), {}, "one spot with two values: dropped");
  assert.deepEqual(parseSnow(['Summit Base Depth | 0"', 'Mid Base Depth | 43"']), { base_at: { mid: 43 } }, "the spot left after a 0 keeps its name");
  assert.deepEqual(parseSnow(['24 HRS Summit | 7"']), { new_24_at: { summit: 7 } }, "a lone spot keeps its name");
  assert.deepEqual(parseSnow(['48 HRS Summit | 30"', '48 HRS Mid | 28"']), { new_48_at: { summit: 30, mid: 28 } }, "48 h spots have no 24-inch cap, like plain values");
  assert.deepEqual(parseSnow(['24 HRS Summit | 7"', '24 Hour | 6"']), { new_24: 6 }, "a plain value wins; spots are not mixed in");
  assert.deepEqual(parseSnow(["script status: closed"]), {}, "the page's own text must say closed too");
  assert.deepEqual(parseSnow(["script status: closed", "Uphill travel is closed"]), {}, "a lift or trail line is not the site");
  assert.deepEqual(parseSnow(['Base | 12"', "Base Depth | 6"]), {}, "a unitless conflicting base still conflicts");
  assert.deepEqual(parseSnow(['24h Snowfall | 0 "']), { new_24: 0 });
  assert.deepEqual(parseSnow(["script status: closed", "script IsOpen: true"]), {}, "Vail Resorts per-lift status is not the site's status");
  assert.deepEqual(parseSnow(["script total24hr: null", 'Base | 0"']), {});
});

test("SC2: a 24-hour number above the page's own season total is dropped (Sipapu)", async () => {
  const { parseSnow } = await import("./resort-status.mjs");
  assert.deepEqual(parseSnow(['24 Hr | 24"', 'Season Total | 16"']), {});
  assert.deepEqual(parseSnow(['24 Hr | 8"', 'Season Total | 16"']), { new_24: 8 });
  assert.deepEqual(parseSnow(['24 Hr | 4"', 'Season Total | 0"']), { new_24: 4 }, "a season total of 0 is not kept up");
  assert.deepEqual(parseSnow(['24 Hr | 8"', "Season Total | 2"]), { new_24: 8 }, "a season total with no inch unit is not compared");
});

test("SC2: a resort number NOAA plainly contradicts for the same morning is dropped and recorded", async () => {
  const { crossCheckSnow } = await import("./resort-status.mjs");
  const read_at = "2026-12-19T18:42:39Z";
  const noaa = (snow_24h_in, period_end = "2026-12-19T12:00:00+00:00") => ({ snow_24h_in, period_end });
  assert.deepEqual(crossCheckSnow({ read_at, new_24: 0, new_48: 0, base: [10] }, noaa(2.2)),
    { read_at, base: [10], snow_dropped: { new_24: 0, new_48: 0, noaa_24h_in: 2.2, noaa_period_end: "2026-12-19T12:00:00+00:00" } });
  assert.equal(crossCheckSnow({ read_at, new_24: 8 }, noaa(0)).new_24, undefined);
  assert.equal(crossCheckSnow({ read_at, new_24: 2, new_48: 2 }, noaa(0.3)).new_24, 2, "small differences stay");
  assert.equal(crossCheckSnow({ read_at, new_24: 0 }, noaa(0.9)).new_24, 0);
  assert.equal(crossCheckSnow({ read_at, new_24_at: { summit: 7, mid: 9 } }, noaa(0.2)).new_24_at, undefined, "S1b: an implausible spot drops the spots");
  assert.deepEqual(crossCheckSnow({ read_at, new_24_at: { summit: 7, mid: 9 } }, noaa(3)).new_24_at, { summit: 7, mid: 9 });
  assert.equal(crossCheckSnow({ read_at, new_24: 0 }, noaa(5, "2026-12-18T12:00:00+00:00")).new_24, 0, "another day's snow is not compared");
  assert.equal(crossCheckSnow({ read_at, new_24: 0 }, noaa(5, "2026-12-20T00:00:00+00:00")).new_24, 0, "snow after our read is not compared");
  assert.equal(crossCheckSnow({ read_at, new_24: 0 }, null).new_24, 0);
});

test("S1a R3 parseSnow: the resort's own 'not open yet this season' words, never a bare or season-end closed", async () => {
  const { parseSnow } = await import("./resort-status.mjs");
  const liberty = "Currently CLOSED for snow sports. Stay tuned for our Opening Day Announcement!";
  assert.deepEqual(parseSnow([liberty, "CLOSED", "script total24hr: null"]), { season_not_open: liberty });
  assert.deepEqual(parseSnow(["We are not yet open for the 2026-27 season."]), { season_not_open: "We are not yet open for the 2026-27 season." });
  assert.deepEqual(parseSnow(["Not yet open for the 26/27 season"]), { season_not_open: "Not yet open for the 26/27 season" });
  for (const l of ["Tubing Park is not yet open for the season", "Stay tuned for the opening of the terrain park!", "Read the Opening Day Announcement", "Stay tuned for the opening!", "Closed", "Closed for the season", "closed today", "Telluride Opening Day – April 4, 2027", "Crotched will be closed on 12/28 & 12/29 due to inclement weather!"])
    assert.deepEqual(parseSnow([l]), {}, l);
  assert.deepEqual(parseSnow([`script note: ${liberty}`]), {}, "script values never count");
});

test("S1c parseSnow: the resort's own words that the whole mountain is open or closed today, never a part, a question or a teaser", async () => {
  const { parseSnow } = await import("./resort-status.mjs");
  assert.deepEqual(parseSnow(["Lifts open today at 8 AM."]), { today_words: { state: "open", quote: "Lifts open today at 8 AM." } });
  assert.deepEqual(parseSnow(["All mountain terrain is open today 🌎"]), { today_words: { state: "open", quote: "All mountain terrain is open today" } });
  const ashland = "Due to Current & Predicted High Wind Conditions, Mt. Ashland Will be Closed to all Guests Today";
  assert.deepEqual(parseSnow([ashland, "Closed"]), { today_words: { state: "closed", quote: ashland } });
  for (const l of ["are open today?", "Snowdon Six will be closed today", "The gondola is open today", "Tubing is closed today", "Lift 3 closed today", "closed today",
    "All terrain is not open today", "28″ of Fresh Snow. 100% Open. Click Here to Read More", "Copper is open for skiing & riding for the 26/27 season!", "Old 40 Bar & Grill: open 7 days a week", "Closed for the Day",
    "Lifts Open Today", "Lifts Open Today | 0", "Lifts open today: 0 of 7", "Opening Day! Lifts open today at 9", "Beginner lifts open today at 9",
    "Bear Mountain closed today", "Summit Express lift will be closed for operations today", "North Peak lift closed for operations today", "Mountain Room closed today", "Mountain Kids Club closed today",
    "Parts of the mountain closed today", "Terrain on the mountain is closed today below midstation", "Several lifts on the mountain will be closed today", "Snowmaking on the mountain is closed today",
    "Some lifts are open today", "Lifts open today at 10 for passholders only"])
    assert.equal(parseSnow([l]).today_words, undefined, l);
  assert.equal(parseSnow(["Lifts open today at 9", "The mountain is closed today"]).today_words, undefined, "open and closed together: none");
  assert.equal(parseSnow(["Lifts open today at 9", "closed", "script status: closed"]).today_words, undefined, "a site status that disagrees: none");
  assert.deepEqual(parseSnow(["The mountain is closed today due to wind"]).today_words, { state: "closed", quote: "The mountain is closed today due to wind" });
  assert.deepEqual(parseSnow(["The resort is open today, 9am to 4pm"]).today_words, { state: "open", quote: "The resort is open today, 9am to 4pm" });
  assert.equal(parseSnow(["Mount Snow will be closed today"]).today_words?.state, "closed");
  assert.equal(parseSnow(["script note: Lifts open today"]).today_words, undefined, "script values never count");
});

test("S7 read windows: morning 9:10-9:45 ET, afternoon 12:30-15:29 ET, else nothing", async () => {
  const { readWindow } = await import("./resort-status.mjs");
  assert.equal(readWindow("07:59"), null);
  assert.equal(readWindow("08:04"), null); // before first lift at the pilot resorts (Dec 31 read)
  assert.equal(readWindow("09:09"), null);
  assert.equal(readWindow("09:10"), "morning");
  assert.equal(readWindow("09:31"), "morning");
  assert.equal(readWindow("09:46"), null);
  assert.equal(readWindow("12:29"), null);
  assert.equal(readWindow("12:30"), "afternoon");
  assert.equal(readWindow("15:29"), "afternoon");
  assert.equal(readWindow("15:30"), null);
  assert.equal(readWindow("01:51"), null);
});

test("S7 morning pilot: five Eastern resorts, own file, one row per day, morning 0 kept as read", async () => {
  const { mergeMorning, MORNING_PILOT, MORNING_OUT, OUT } = await import("./resort-status.mjs");
  const { default: fs } = await import("node:fs");
  assert.equal(MORNING_PILOT.length, 5);
  assert.notEqual(MORNING_OUT, OUT, "the morning pilot never writes the file pages read");
  const pages = JSON.parse(fs.readFileSync(new URL("./page-generation/resort-conditions.json", import.meta.url), "utf8")).resorts;
  for (const slug of MORNING_PILOT) assert.ok(pages[slug]?.status_page, `${slug} has a status page`);
  for (const f of ["resort-conditions-page.mjs", "ski-page.mjs"]) assert.doesNotMatch(fs.readFileSync(new URL(`./page-generation/${f}`, import.meta.url), "utf8"), /resort-status-morning|resort-first-lift/, `${f} does not read the pilot`);
  const read = (date, time, lifts) => ({ url: "https://example.com/", read_et: { date, time }, lifts });
  let m = mergeMorning({ resorts: {} }, { killington: read("2026-12-31", "08:31", [0, 19]) });
  assert.deepEqual(m.resorts.killington.history, [{ date: "2026-12-31", time: "08:31", kind: "ok", lifts: [0, 19] }]);
  m = mergeMorning(m, { killington: read("2026-12-31", "09:06", [4, 19]) });
  assert.equal(m.resorts.killington.history.length, 1, "one row per ET day");
  m = mergeMorning(m, { killington: read("2027-01-01", "08:31", [5, 19]) });
  assert.deepEqual(m.resorts.killington.history.map((h) => h.date), ["2027-01-01", "2026-12-31"]);
  assert.deepEqual(m.resorts.killington.latest.lifts, [5, 19]);
  for (let i = 2; i <= 20; i++) m = mergeMorning(m, { killington: read(`2027-01-${String(i).padStart(2, "0")}`, "08:31", [1, 19]) });
  assert.equal(m.resorts.killington.history.length, 14);
});

test("S7 first lift: quoted rules by date, unknown stays unknown, skip only before a known first lift", async () => {
  const { firstLiftOn, beforeFirstLift, FIRST_LIFT, MORNING_PILOT, mergeMorning } = await import("./resort-status.mjs");
  const { default: fs } = await import("node:fs");
  const f = JSON.parse(fs.readFileSync(FIRST_LIFT, "utf8")).resorts;
  for (const slug of MORNING_PILOT) {
    assert.ok(f[slug]?.url?.startsWith("https://") && f[slug].quote && /^\d{4}-\d{2}-\d{2}$/.test(f[slug].read), `${slug} has a quoted, dated source`);
    assert.ok(["lift", "resort"].includes(f[slug].kind), `${slug} says lift or resort hours`);
  }
  // Fixed fixture dates (the quoted rules), not today's date.
  assert.deepEqual(firstLiftOn(f["hunter-mountain"], "2026-12-31"), { time: "09:00", kind: "lift" }, "Thursday: weekday 9am");
  assert.deepEqual(firstLiftOn(f["hunter-mountain"], "2027-01-02"), { time: "08:30", kind: "lift" }, "Saturday 8:30");
  assert.deepEqual(firstLiftOn(f["hunter-mountain"], "2027-01-18"), { time: "08:30", kind: "lift" }, "MLK Monday 8:30");
  assert.deepEqual(firstLiftOn(f.killington, "2026-12-31"), { time: "08:00", kind: "lift" }, "peak day");
  assert.equal(firstLiftOn(f["mount-snow"], "2026-12-31"), null, "Mount Snow holidays are not listed: holiday week stays unknown");
  assert.equal(firstLiftOn(f["mount-snow"], "2027-01-18"), null);
  assert.deepEqual(firstLiftOn(f["mount-snow"], "2027-01-05"), { time: "09:00", kind: "lift" });
  assert.equal(firstLiftOn(f["hunter-mountain"], "2027-11-27"), null, "a Dec 31 read does not cover next season");
  assert.equal(firstLiftOn(f.killington, "2027-01-05"), null, "Killington weekday time was not recorded: unknown");
  assert.deepEqual(firstLiftOn(f["seven-springs"], "2027-01-02"), { time: "08:00", kind: "resort" }, "Jan 2 is the 8am exception");
  assert.deepEqual(firstLiftOn(f["seven-springs"], "2026-12-31"), { time: "09:00", kind: "resort" });
  assert.equal(firstLiftOn(f["seven-springs"], "2027-01-03"), null, "after the quoted week: unknown");
  assert.equal(firstLiftOn(f["holiday-valley"], "2027-01-02"), null);
  assert.equal(firstLiftOn({ rules: [{ time: "08:00" }] }, "2027-01-02"), null, "a rule with no date or day matches nothing");
  assert.equal(firstLiftOn(f.killington, "bad"), null);
  assert.equal(beforeFirstLift({ time: "09:00" }, "08:59"), true);
  assert.equal(beforeFirstLift({ time: "09:00" }, "09:00"), false);
  assert.equal(beforeFirstLift(null, "08:00"), false, "unknown first lift never skips");
  const m = mergeMorning({ resorts: {} }, { killington: { url: "https://example.com/", read_et: { date: "2026-12-31", time: "09:20" }, lifts: [9, 19], first_lift: { time: "08:00", kind: "lift" } } });
  assert.deepEqual(m.resorts.killington.history[0].first_lift, { time: "08:00", kind: "lift" }, "the row keeps that day's first lift");
});

test("S7: a denial from either read parks the page for the other", async () => {
  const { deniedOnly, readAll } = await import("./resort-status.mjs");
  const prev = deniedOnly({ a: { kind: "denied", url: "https://a.example/" }, b: { kind: "ok", url: "https://b.example/" } });
  assert.deepEqual(Object.keys(prev), ["a"]);
  let fetched = 0;
  const out = await readAll({ resorts: { a: { status_page: "https://a.example/" } }, prev, fetchImpl: async () => { fetched++; return new Response(""); } });
  assert.equal(fetched, 0, "denied page not fetched again");
  assert.equal(out.a.kind, "denied");
  // Realistic case (integrity P2): an ok read in this file, a denial in the other file: stays parked.
  const { parkedFor } = await import("./resort-status.mjs");
  const both = parkedFor({ a: { kind: "ok", url: "https://a.example/", lifts: [2, 9] } }, { a: { kind: "denied", url: "https://a.example/" } });
  assert.equal(both.a.kind, "denied");
  const out2 = await readAll({ resorts: { a: { status_page: "https://a.example/" } }, prev: both, fetchImpl: async () => { fetched++; return new Response(""); } });
  assert.equal(fetched, 0); assert.equal(out2.a.kind, "denied");
  assert.equal(parkedFor({ b: { kind: "ok" } }, { b: { kind: "ok", lifts: [1, 2] } }).b.lifts, undefined, "the other read's ok entries never replace this read's");
});

test("countContext keeps short lift/trail lines with neighbours, capped (S1d)", () => {
  const text = ["Long paragraph ".repeat(10) + "lifts", "Mountain Report", "Chairlifts", "Sun Chair", "Open", "Trails", "12", ...Array.from({ length: 40 }, (_, i) => `Run ${i}`)].join("\n");
  const c = countContext(text);
  assert.equal(c[0], "Mountain Report | Chairlifts | Sun Chair | Open");
  assert.ok(c.includes("Open | Trails | 12 | Run 0"));
  assert.deepEqual(countContext("Long paragraph ".repeat(10) + "lifts"), []);
  assert.equal(c.length, 25);
  assert.ok(c.every((x) => x.length <= 160));
  assert.deepEqual(countContext("no counts here"), []);
});

test("parseCounts: Bromley colon labels and Lutsen split label (S1d, read 2027-01-01)", () => {
  const bromley = ["Menu", "Trails: 6", "Lifts: 2", "Buy", "Updated: Friday, January 1st, 2027 at 2:22:03 PM", "Trails Open:", "6 / 48", "Lifts Open:", "2 / 8", "Machine Groomed",
    "Lifts", "Trails", "Lifts", "Open", "Scheduled", "Double", "Quad", "Sun Mountain Express"].join("\n");
  assert.deepEqual(parseCounts(bromley).lifts, [2, 8]);
  assert.deepEqual(parseCounts(bromley).trails, [6, 48]);
  const lutsen = ["Our Webcams", "Snow & Weather", "Lifts", "Open", "5", "/10", "Trails", "Primary", "23", "/58", "Lift & Trail Status",
    "Grab-and-go available 9:00 AM–4:30 PM.", "Lifts", "5", "/10", "Primary Trails", "23", "/58", "Sidecountry Trails", "3", "/29"].join("\n");
  const l = parseCounts(lutsen);
  assert.deepEqual(l.lifts, [5, 10]);
  assert.equal(l.trails, undefined); // "Primary Trails" is not an open label
  // Bare numbers with no total still give nothing (Tamarack, Bear Creek 01-01).
  assert.deepEqual(parseCounts(["49", "Runs Open", "6", "Lifts Open", "1", "Parks Open"].join("\n")), {});
  assert.deepEqual(parseCounts(["0", "Open Lifts", "0", "Updated"].join("\n")), {});
});
