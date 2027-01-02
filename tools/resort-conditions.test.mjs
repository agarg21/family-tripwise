import { test } from "node:test";
import assert from "node:assert/strict";
import { readdirSync, readFileSync } from "node:fs";
import { resortData, resortPage, validateResort, camRead, drawnRead, FEED_URL, FEED_URL_2, FEED_URLS, newerFeed, clientScript, conditionsTitle, TITLE_MAX, SMALL_MOUNTAIN_TITLES, S8_PAGES, noStatusList, noStatusTitle } from "./page-generation/resort-conditions-page.mjs";
// These tests pin the hand-kept records; the D64 sprint facts have their own tests (tools/resort-research.test.mjs).
process.env.NO_RESORT_RESEARCH = "1";

const visible = (html) => html.replace(/<head>[\s\S]*?<\/head>/, "").replace(/<[^>]+>/g, " ");
const okemo = () => resortData().resorts.okemo;
/** The first day a record's dollar figures must be gone: 31 days after its own price read (weekly re-reads move it). */
const dayPricesHide = (slug) => { const r = resortData().resorts[slug]; return new Date(Date.parse(`${r.prices_read ?? r.observed_on}T00:00:00Z`) + 31 * 864e5).toISOString().slice(0, 10); };
const now = new Date("2026-12-19T15:37:00Z");
const feed = (over = {}, generated_at = "2026-12-19T15:12:00Z") => ({ generated_at, resorts: { okemo: { publish: true, name: "Okemo", status: "Looks good", line: "Fresh snow on the summit cam", read_at: "2026-12-19T15:10:00Z", cams_used: 4, cams_total: 4,
  fields: { fresh_snow: { value: "light", conf: 0.8 }, visibility: { value: "low", conf: 0.5 }, base_busyness: { value: "busy", conf: 0.9 } }, stake_inches: 4.5,
  cams: [{ name: "Summit Cam", read_at: "2026-12-19T15:10:00Z", no_read: null }], ...over } } });

test("resort data validates", () => {
  for (const [slug, r] of Object.entries(resortData().resorts)) assert.deepEqual(validateResort(r), [], slug);
});

test("no feed or an unpublished resort shows No read and no condition claims", () => {
  for (const f of [null, feed({ publish: false })]) {
    const html = visible(resortPage("okemo", resortData(), "2026-11-14", f, now));
    // R5 (D84): no read yet names the resort's own cam and links it, not our process.
    assert.match(html, /On the cams\s+Okemo(?:'|&#39;)s webcams\s+Its own webcam pictures: look at today(?:'|&#39;)s snow before you go\./);
    assert.doesNotMatch(html, /No cam read from us yet|accuracy check/);
    assert.doesNotMatch(html, /Fresh snow:|Snow stake:|Looks good/);
    assert.match(html, /Opens Sat, Nov 21 at 9 a.m./);
  }
});

test("a published fresh read shows labelled fields, drops low-confidence ones, and keeps its time", () => {
  const page = visible(resortPage("okemo", resortData(), "2026-12-19", feed(), now));
  assert.doesNotMatch(page, /Looks good|Snow stake:/, "the HTML itself never carries a read");
  assert.match(page, /Our latest cam read shows here with JavaScript on/);
  assert.doesNotMatch(page, /No cam read from us yet|Once our reads start/, "a deploy-time read never reads as no read yet without JavaScript");
  const d = drawnRead("okemo", resortData(), "2026-12-19", feed(), now);
  const html = visible(d.card + d.table) + page;
  assert.match(html, /New snow\s+Light/);
  assert.match(html, /Couldn(&#39;|')t tell from the cams: [^<]*snow cover/, "unknown grades are named in one line (persona P1 11-29)");
  assert.doesNotMatch(html, /Snow looks good on cams/, "the grade pills replace the status chip");
  assert.match(html, /What our webcam check shows/);
  // S8 (D95): Okemo is a pilot page; with no count today the open question becomes one line with the resort's link.
  assert.match(html, /Open lifts today:\s+see Okemo/);
  assert.doesNotMatch(html, /Check the resort/);
  assert.match(html, /Snow stake\s+4\.5 in\./);
  assert.match(html, /Couldn(&#39;|')t tell from the cams: [^<]*visibility/, "conf under 0.6 is left out");
  assert.match(html, /What our webcam check shows · Sat, Dec 19 at 10:10am ET/);
  assert.match(html, /4 of 4 cams readable this time/);
  assert.doesNotMatch(html, /opening day is/, "opening line drops after the date");
  assert.match(html, /Dates now: Dec 17–Dec 20/);
  assert.match(visible(resortPage("okemo", resortData(), "2026-11-14")), /Next dates: Dec 17–Dec 20/);
});

test("every public status in the feed contract gets its own chip (snowcam 4174658: Thin cover, Lifts not moving)", () => {
  const cases = { "Looks good": /Snow looks good on cams/, Fair: /Fair on cams/, Busy: /Base looks busy on cams/,
    "Thin cover": /Thin snow cover on cams/, "Lifts not moving": /Lifts not moving on cams/ };
  for (const [status, chip] of Object.entries(cases)) {
    // With no grade to show, the status chip carries the read; with grades, the pills replace it (owner 11-25).
    const f = feed({ status, label: status, fields: {} });
    assert.equal(camRead(f.resorts.okemo, now).status, status);
    const card = visible(drawnRead("okemo", resortData(), "2026-12-19", f, now).card);
    assert.match(card, chip, status);
    const withCover = feed({ status, label: status, fields: { snow_cover: { value: status === "Thin cover" ? "thin" : "good", conf: 0.8 } } });
    const card2 = visible(drawnRead("okemo", resortData(), "2026-12-19", withCover, now).card);
    assert.match(card2, status === "Thin cover" ? /Snow cover\s+Thin or patchy/ : /Snow cover\s+Good/, status);
    assert.doesNotMatch(card2, chip, `${status}: the pills replace the chip`);
    assert.doesNotMatch(card, /No read\b/, `${status} never falls back to No read`);
  }
  const thin = visible(drawnRead("okemo", resortData(), "2026-12-19", feed({ status: "Thin cover", fields: { snow_cover: { value: "thin", conf: 0.8 }, lifts_moving: { value: "not moving", conf: 0.8 } } }), now).card);
  assert.match(thin, /Snow cover\s+Thin or patchy/);
  assert.match(thin, /Lifts\s+Not moving/);
});

test("reads go stale after 90 minutes and hide after 6 hours", () => {
  assert.equal(camRead(feed().resorts.okemo, new Date("2026-12-19T16:50:00Z")).state, "stale");
  assert.equal(camRead(feed().resorts.okemo, new Date("2026-12-19T21:20:00Z")).state, "none");
});

test("childcare prices hide 30 days after the read", () => {
  const r = okemo();
  assert.match(visible(resortPage("okemo", resortData(), r.observed_on)), /\$210 a full day/);
  assert.match(visible(resortPage("okemo", resortData(), "2027-01-25")), /\$210 a full day/, "a Dec 26 re-read shows for 30 days");
  assert.equal(dayPricesHide("okemo"), "2027-01-26");
  assert.doesNotMatch(visible(resortPage("okemo", resortData(), dayPricesHide("okemo"))), /\$\d/);
});

test("validation rejects a price in a field that never hides", () => {
  const r = structuredClone(okemo());
  r.plan[0].text = "Lessons $99";
  assert.ok(validateResort(r).some((x) => /holds a price/.test(x)));
});

test("feed words on the D47 never-list never reach the page", () => {
  const f = feed({ line: "Groomed and safe today", fields: { lifts_moving: { value: "open", conf: 0.9 }, snow_cover: { value: "icy", conf: 0.9 }, fresh_snow: { value: "light", conf: 0.9 } }, stake_conf: 0.4 });
  const card = visible(drawnRead("okemo", resortData(), "2026-12-19", f, now).card);
  assert.doesNotMatch(card, /Groomed|safe|Lifts\s+open|icy|Snow stake/i);
  assert.match(card, /New snow\s+Light/);
  assert.match(card, /Couldn(&#39;|')t tell from the cams: [^<]*snow cover/);
});

test("Mount Snow: no opening date claimed, childcare prices dated, five cams named", () => {
  const html = visible(resortPage("mount-snow", resortData(), "2026-11-15"));
  assert.doesNotMatch(html, /Not open yet|Opens /);
  assert.match(html, /\$199 a full day/);
  assert.match(html, /Snow Stake, Mount Snow Summit, Mount Snow Somerset, Carinthia Cam, Mount Snow Main Base Area/);
  assert.doesNotMatch(visible(resortPage("mount-snow", resortData(), dayPricesHide("mount-snow"))), /\$\d/);
});

// The hand-typed status_read path, without the daily code reads (resort-status.json), which supersede it
// once a resort's status page is read by code (D57; deploy failure 11-29: Mount Snow's Nov 29 code read led).
const NO_CODE_READS = { resorts: {} };
test("status_read dates the resort's own status apart from the other facts (Mount Snow status re-read Nov 23, facts Nov 14)", () => {
  const data = resortData();
  assert.match(visible(resortPage("mount-snow", data, "2026-11-23")), /No lifts open when we checked Nov\s23\s*Mount Snow&#39;s\s+lift and terrain status page\s+showed 0 of 19 lifts open and no opening date\./);
  const f = { resorts: { "mount-snow": { publish: true, status: "Thin cover", line: "", read_at: "2026-11-30T15:10:00Z", cams_used: 2, cams_total: 5, fields: {}, cams: [] } } };
  assert.match(visible(drawnRead("mount-snow", data, "2026-11-30", f, new Date("2026-11-30T15:30:00Z"), NO_CODE_READS).card), /when we checked Nov\s23[^]*0 of 19 lifts open/, "leads within 7 days of its own read");
  const old = { ...f, resorts: { "mount-snow": { ...f.resorts["mount-snow"], read_at: "2026-12-01T15:10:00Z" } } };
  assert.match(visible(drawnRead("mount-snow", data, "2026-12-01", old, new Date("2026-12-01T15:30:00Z"), NO_CODE_READS).card), /Open lifts today:\s+see Mount Snow/, "drops after 7 days (S8, D95: one line, no 'Check the resort' box)");
  assert.doesNotMatch(visible(drawnRead("mount-snow", data, "2026-12-01", old, new Date("2026-12-01T15:30:00Z"), NO_CODE_READS).card), /Check the resort|Is it open today\?/);
  assert.deepEqual(validateResort({ ...data.resorts["mount-snow"], status_read: "Nov 16" }).filter((x) => x.startsWith("status_read")).length, 1);
});

test("the resort's own status leads with a short dated chip (persona review 11-16)", () => {
  const data = resortData();
  const ms = visible(resortPage("mount-snow", data, "2026-11-23"));
  assert.match(ms, /Is it open\?\s+No lifts open when we checked Nov\s23\s*Mount Snow&#39;s\s+lift and terrain status page\s+showed 0 of 19 lifts/);
  assert.ok(ms.indexOf("Is it open?") < ms.indexOf("On the cams"), "status before the cam tile");
  assert.doesNotMatch(visible(resortPage("mount-snow", data, "2026-12-01", null, new Date("2026-12-01T15:30:00Z"), NO_CODE_READS)), /No lifts open/, "the hand-typed lift count drops 7 days after its read");
  const ok = visible(resortPage("okemo", data, "2026-11-16"));
  assert.match(ok, /Not open yet\s*Opens Sat, Nov 21 at 9 a.m./);
  assert.match(visible(resortPage("okemo", data, "2026-11-21")), /Opening day/);
  assert.doesNotMatch(visible(resortPage("okemo", data, "2026-11-22")), /Not open yet|Opening day/);
  assert.match(visible(resortPage("killington", data, "2026-11-17")), /Not open to the public today\s*Opens to everyone Wed, Nov 18/, "no 'Not open yet' on the passholder day");
  assert.match(visible(resortPage("killington", data, "2026-11-16")), /Not open yet/);
  const nr = { resorts: { "mount-snow": { publish: true, status: "No read", line: "no clear view (sun -8 deg below horizon, infrared mode)", read_at: "2026-11-16T22:10:00Z", cams_used: 0, cams_total: 5, fields: {}, cams: [] } } };
  const nrCard = visible(drawnRead("mount-snow", data, "2026-11-16", nr, new Date("2026-11-16T22:30:00Z")).card);
  assert.match(nrCard, /No cam read right now/);
  assert.doesNotMatch(nrCard, /infrared|Read from 0/, "a no-read never shows model wording or a 0-cam read line");
  assert.equal(validateResort({ ...data.resorts.windham, status_lifts_open: -1 }).filter((x) => x.startsWith("status_lifts_open")).length, 1);
  assert.equal(validateResort({ ...data.resorts.windham, status_not_open: "yes" }).filter((x) => x.startsWith("status_not_open")).length, 1);
});

test("Hunter: no opening date, no childcare prices, older lesson read dated, four cams named", () => {
  const html = visible(resortPage("hunter-mountain", resortData(), "2026-11-15"));
  // Hunter's own answer; the "Other hills nearby" tiles carry other resorts' openings (R8).
  assert.doesNotMatch(html.replace(/Other hills nearby[\s\S]*?Getting there/, ""), /Not open yet|Opens |\$\d|too old to show/);
  assert.match(html, /Other hills nearby/);
  assert.match(html, /childcare is not available/);
  assert.match(html, /Hunter first-timer lessons\s+\(read Nov 10\)/);
  assert.match(html, /Base Area, Midstation, Hunter East, Summit Cam/);
});

test("source footers never stack two read dates; undated lists keep the plain read date (G19 P3, 11-22)", () => {
  const data = resortData();
  for (const slug of Object.keys(data.resorts)) {
    const html = visible(resortPage(slug, data, "2026-11-22"));
    assert.doesNotMatch(html, /\(read [A-Z][a-z]{2} \d+\)\s*\(read /, `${slug}: stacked read dates`);
  }
  const hunter = visible(resortPage("hunter-mountain", data, "2026-11-22"));
  assert.match(hunter, /Hunter hours of operation\s+\(read Nov 22\)\. Read Nov 15 unless dated\. We haven't skied/);
  assert.match(visible(resortPage("okemo", data, "2026-11-22")), /\(read Nov \d+\)\. We haven't skied Okemo/);
});

test("Windham: public tickets, under-7 and tubing prices dated, posted opening date, no adult price, two cams named", () => {
  const html = visible(resortPage("windham", resortData(), "2026-11-15"));
  assert.doesNotMatch(html, /too old to show/);
  // Snow report updated Dec 18, 11:02 p.m.: "We will be opening tomorrow, December 19, 2026" (was tentative until then).
  assert.match(html, /Not open yet\s+Opens Sat, Dec 19, 8 a\.m\. to 4 p\.m\.: Wooly Bear for beginners, F lift for advanced only/);
  assert.match(html, /Kids&#39; ticket and tubing prices on Windham Mountain's pages, read Dec 26/);
  assert.match(html, /\$45 a ticket/);
  assert.match(html, /\$55 a ticket \(one rider\) for a 2-hour session/);
  assert.match(html, /open to the public/);
  assert.match(html, /Base Area, West Peak Summit/);
  assert.doesNotMatch(visible(resortPage("windham", resortData(), dayPricesHide("windham"))), /\$\d/);
});

test("feed wiring: feed keys and cam names map to our resorts (hunter-mountain reads the feed's hunter entry)", async () => {
  const { feedEntry } = await import("./page-generation/resort-conditions-page.mjs");
  const data = resortData();
  assert.equal(data.resorts["hunter-mountain"].feed_key, "hunter");
  const f = { resorts: { hunter: { publish: true, status: "Fair", line: "", read_at: "2026-12-19T15:10:00Z", cams_used: 1, cams_total: 4, fields: {},
    cams: [{ name: "Summit", read_at: "2026-12-19T15:10:00Z", no_read: null }, { name: "Midstation", read_at: null, no_read: "feed frozen" }] } } };
  assert.ok(feedEntry("hunter-mountain", data.resorts["hunter-mountain"], f));
  // A fixed old status read (9 days): the live daily file would make this fixture's result depend on the day it runs.
  const oldRead = { resorts: { "hunter-mountain": { url: "https://www.huntermtn.com/status", read_at: "2026-12-10T18:31:00.000Z", read_et: { date: "2026-12-10", time: "13:31" }, lifts: [0, 12], trails: [0, 7] } } };
  const dh = drawnRead("hunter-mountain", data, "2026-12-19", f, now, oldRead);
  const html = visible(dh.card + dh.table);
  assert.match(html, /Summit Cam\s+\S[^]*?10:10am/);
  assert.match(html, /No read: feed frozen/);
  const dw = drawnRead("windham", data, "2026-12-19", { resorts: { windham: { ...f.resorts.hunter, cams: [{ name: "Base", read_at: "2026-12-19T15:10:00Z", no_read: null }, { name: "West Peak Summit", no_read: "lift closed" }] } } }, now);
  const w = visible(dw.table);
  assert.match(w, /West Peak Summit\s[^]*?No read\s/);
  assert.doesNotMatch(w, /lift closed/, "never-list words in no_read are dropped");
  // Hunter's hand "not open" note is gone (lifts turning since December); a synthetic dated note still leads the card.
  assert.equal(data.resorts["hunter-mountain"].status_not_open, undefined);
  const closed = { ...data, resorts: { ...data.resorts, "hunter-mountain": { ...data.resorts["hunter-mountain"], status_not_open: true, status_read: "2026-11-25", status_note: "Hunter's hours page says lifts are closed" } } };
  assert.match(visible(drawnRead("hunter-mountain", closed, "2026-11-25", { resorts: { hunter: { ...f.resorts.hunter, read_at: "2026-11-25T15:10:00Z" } } }, new Date("2026-11-25T15:30:00Z")).card), /Not open when we checked Nov\s25\s*Hunter&#39;s hours page says lifts are closed/, "the resort's own dated status leads the card");
  assert.doesNotMatch(visible(drawnRead("hunter-mountain", data, "2026-11-22", f, now).card), /lifts? open on/, "no lift-count chip without a status-page count");
  // With no opening date and no code read yet, the dated status note leads (synthetic Nov 25 record: no live read then).
  const noOpen = { ...data, resorts: { ...data.resorts, windham: { ...data.resorts.windham, opening: undefined, status_read: "2026-11-25" } } };
  assert.match(visible(drawnRead("windham", noOpen, "2026-11-25", { resorts: {} }, new Date("2026-11-25T15:30:00Z")).card), /No lifts open when we checked Nov\s25[^]*0 of 9 lifts and 0 of 54 trails open/);
  assert.match(visible(drawnRead("hunter-mountain", data, "2026-11-16", { resorts: { hunter: { ...f.resorts.hunter, read_at: "2026-11-16T15:10:00Z" } } }, new Date("2026-11-16T15:30:00Z")).card), /Fair on cams/);
  assert.match(visible(dh.card), /Open lifts today:\s+see Hunter Mountain/, "a status read over 7 days old does not lead (S8: one line)");
  assert.doesNotMatch(visible(dh.card), /Check the resort/);
});

test("page script: committed copy matches the generator, requests only the feed, and re-ages the deploy-time read", async () => {
  const { readFileSync } = await import("node:fs");
  const vm = await import("node:vm");
  const { clientScript } = await import("./page-generation/resort-conditions-page.mjs");
  const client = readFileSync(new URL("../site/ski/cam-read.js", import.meta.url), "utf8");
  assert.equal(client, clientScript());
  assert.doesNotMatch(client, /XMLHttpRequest|sendBeacon|localStorage|sessionStorage|document\.cookie/);
  assert.deepEqual([...client.matchAll(/https?:\/\/[^"'\s`]+/g)].map((m) => m[0]), FEED_URLS, "the only requests are the snowcam feed's two copies (O53, SC1)");
  assert.equal([...client.matchAll(/\bfetch\(/g)].length, 1);
  for (const slug of Object.keys(resortData().resorts)) {
    const committed = readFileSync(new URL(`../site/ski/${slug}-conditions.html`, import.meta.url), "utf8");
    assert.match(committed, /<script src="\.\.\/ski\/cam-read\.js" defer><\/script>/);
    assert.doesNotMatch(committed, /&quot;entry&quot;/, `${slug}: committed pages carry no feed read`);
  }
  const unescape = (v) => v.replaceAll("&quot;", '"').replaceAll("&#39;", "'").replaceAll("&lt;", "<").replaceAll("&gt;", ">").replaceAll("&amp;", "&");
  const run = (page, at) => {
    const config = unescape(page.match(/data-cam-read="([^"]+)"/)[1]);
    const card = { outerHTML: "unchanged" }; const table = { innerHTML: "unchanged" };
    const T = at.getTime();
    vm.runInNewContext(clientScript(), { document: { querySelector: () => ({ dataset: { camRead: config } }), getElementById: (id) => (id === "ski-answer" ? card : id === "ski-days" ? {} : table) },
      Date: class extends Date { constructor(...a) { super(...(a.length ? a : [T])); } static now() { return T; } }, JSON, Set, Map, Number, String, Object });
    return { card: card.outerHTML, table: table.innerHTML };
  };
  const built = resortPage("okemo", resortData(), "2026-12-19", feed(), now);
  const same = run(built, now);
  const drawn = drawnRead("okemo", resortData(), "2026-12-19", feed(), now);
  assert.equal(same.card, drawn.card, "same clock: the build's card");
  assert.equal(same.table, drawn.table);
  assert.match(run(built, new Date("2026-12-19T16:50:00Z")).card, /Older read[\s\S]*more than 90 minutes ago/);
  assert.match(run(built, new Date("2026-12-19T21:20:00Z")).card, /No recent cam read from us\. The last one is more than 6 hours old\./);
  assert.equal(run(resortPage("okemo", resortData(), "2026-12-19", feed({ publish: false }), now), now).card, "unchanged", "no read, nothing to redraw");
});

test("page script: fetches the feed once on open (no cookies, no referrer), draws a newer read, keeps the read on failure (O53)", async () => {
  const vm = await import("node:vm");
  const unescape = (v) => v.replaceAll("&quot;", '"').replaceAll("&#39;", "'").replaceAll("&lt;", "<").replaceAll("&gt;", ">").replaceAll("&amp;", "&");
  const T = now.getTime();
  const run = async (page, respond) => {
    const config = unescape(page.match(/data-cam-read="([^"]+)"/)[1]);
    const card = { outerHTML: "unchanged" }; const table = { innerHTML: "unchanged" };
    const calls = [];
    const fetch = async (url, opts) => { calls.push([url, opts]); return respond(url); };
    vm.runInNewContext(clientScript(), { document: { hidden: false, querySelector: () => ({ dataset: { camRead: config } }), getElementById: (id) => (id === "ski-answer" ? card : id === "ski-days" ? {} : table) },
      fetch, Date: class extends Date { constructor(...a) { super(...(a.length ? a : [T])); } static now() { return T; } }, JSON, Set, Map, Number, String, Object, Error });
    await new Promise((res) => setImmediate(res));
    await new Promise((res) => setImmediate(res));
    return { card: card.outerHTML, calls };
  };
  const ok = (body) => () => ({ ok: true, text: async () => JSON.stringify(body) });
  const plain = resortPage("okemo", resortData(), "2026-12-19", null, now);
  const fresh = await run(plain, ok(feed()));
  assert.equal(fresh.calls.length, 1);
  assert.equal(fresh.calls[0][0], FEED_URL_2, "the copy that still updates is asked first; a fresh one needs no second request");
  assert.equal(fresh.calls[0][1].credentials, "omit");
  assert.equal(fresh.calls[0][1].referrerPolicy, "no-referrer");
  assert.equal(fresh.card, drawnRead("okemo", resortData(), "2026-12-19", feed(), now).card, "a page built with no read draws the fetched one");
  // SC1 (12-19): a stopped first copy never hides the other one; the newer generated_at wins in either order.
  for (const [stale, good] of [[FEED_URL_2, FEED_URL], [FEED_URL, FEED_URL_2]]) {
    const calls = [];
    const got = await run(plain, (url) => { calls.push(url); return ok(url === stale ? feed({ read_at: "2026-12-15T12:21:54Z" }, "2026-12-15T12:22:24Z") : feed())(); });
    assert.equal(got.card, fresh.card, `stale copy at ${stale}`);
    assert.equal(calls.length, good === FEED_URL ? 2 : 1);
  }
  assert.equal((await run(plain, (url) => { if (url === FEED_URL_2) throw new Error("offline"); return ok(feed())(); })).card, fresh.card, "one copy down: the other is drawn");
  assert.equal(newerFeed(null, { generated_at: "x" }).generated_at, "x");
  assert.equal(newerFeed({ generated_at: "2026-12-19T10:00:00Z" }, {}).generated_at, "2026-12-19T10:00:00Z");
  assert.equal((await run(plain, () => { throw new Error("offline"); })).card, "unchanged", "fetch failure, no read: static card stays");
  assert.equal((await run(plain, () => ({ ok: true, text: async () => "not json" }))).card, "unchanged");
  const built = resortPage("okemo", resortData(), "2026-12-19", feed(), now);
  const drawn = drawnRead("okemo", resortData(), "2026-12-19", feed(), now).card;
  assert.equal((await run(built, () => ({ ok: false, status: 503 }))).card, drawn, "fetch failure keeps the deploy-time read");
  assert.equal((await run(built, ok(feed({ read_at: "2026-12-19T14:00:00Z", status: "Busy" })))).card, drawn, "an older fetched read is ignored");
  assert.match((await run(built, ok(feed({ publish: false })))).card, /On the cams[\s\S]*mountain-cams\.aspx">Okemo(?:'|&#39;)s webcams<\/a>/, "an unpublished resort in the newer feed hides the read");
  // No new fetch result: the minute timer re-ages the read past 6 hours (integrity review 11-16).
  {
    const config = unescape(built.match(/data-cam-read="([^"]+)"/)[1]);
    const card = { outerHTML: "unchanged" }; const table = { innerHTML: "unchanged" };
    let t = T; const timers = [];
    vm.runInNewContext(clientScript(), { document: { hidden: false, querySelector: () => ({ dataset: { camRead: config } }), getElementById: (id) => (id === "ski-answer" ? card : id === "ski-days" ? {} : table) },
      fetch: async () => { throw new Error("offline"); }, setInterval: (fn, ms) => timers.push([fn, ms]),
      Date: class extends Date { constructor(...a) { super(...(a.length ? a : [t])); } static now() { return t; } }, JSON, Set, Map, Number, String, Object, Error });
    await new Promise((res) => setImmediate(res));
    assert.equal(card.outerHTML, drawn);
    const minute = timers.find(([, ms]) => ms === 60000);
    assert.ok(minute, "a minute re-age timer");
    t = new Date("2026-12-19T21:20:00Z").getTime(); minute[0]();
    assert.match(card.outerHTML, /No recent cam read from us\. The last one is more than 6 hours old/);
  }
  assert.match((await run(built, ok(feed({ read_at: "2026-12-19T15:20:00Z", status: "constructor" })))).card, /No cam read right now/, "a status that is not a listed one shows no read");
  const hunterPage = resortPage("hunter-mountain", resortData(), "2026-12-19", null, now);
  const h = await run(hunterPage, ok({ resorts: { hunter: { ...feed().resorts.okemo, name: "Hunter" } } }));
  assert.match(h.card, /New snow<\/span> <strong>Light/, "the feed key maps (hunter-mountain -> hunter)");
});

test("Killington: opening day lead, kids 6 and under free, tubing prices dated, priced lines hide after 30 days", () => {
  const html = visible(resortPage("killington", resortData(), "2026-11-16"));
  assert.match(html, /Opens Wed, Nov 18 \(passholders Tue, Nov 17\)/);
  assert.match(html, /\$25 regular dates, \$29 peak dates/);
  assert.match(html, /\$30 regular dates, \$34 peak dates/);
  assert.doesNotMatch(html, /our sum|same day \$/, "figures the Dec 19 read no longer shows are gone");
  assert.match(html, /on Dec 19 Killington set the tubing park to open Mon, Dec 28, conditions permitting; its Dec 26 page lists tubing prices from Dec 28 but gives no opening date/);
  assert.doesNotMatch(html, /remains closed/, "a site-wide alert, not a tubing fact (integrity P2 12-26)");
  assert.doesNotMatch(html, /walk back up/, "Dec 26 page: lift-served");
  assert.match(visible(resortPage("killington", resortData(), "2026-12-26")), /Snow tubing, Dec 28 to Jan 2 \(1-hour session\):\s+\$23 age 17 and under, \$27 adults 18\+/);
  assert.match(visible(resortPage("killington", resortData(), "2026-12-29")), /was set to open Mon, Dec 28, conditions permitting \(read Dec 19\)/);
  assert.doesNotMatch(visible(resortPage("killington", resortData(), "2027-01-03")), /Dec 28 to Jan 2/, "the holiday-week tubing price leaves after Jan 2");
  assert.doesNotMatch(visible(resortPage("killington", resortData(), "2027-01-04")), /Snow tubing, Jan 3/);
  assert.match(html, /Ages 4 to 6|ages 4 to 6/);
  assert.doesNotMatch(visible(resortPage("killington", resortData(), "2026-11-19")), /Not open yet/);
  assert.doesNotMatch(visible(resortPage("killington", resortData(), dayPricesHide("killington"))), /\$\d/);
});

test("Jay Peak: public opening Nov 28 with a passholder day, family-of-4 ticket sum, opening source named, prices hide after 30 days", () => {
  const data = resortData();
  assert.match(visible(resortPage("jay-peak", data, "2026-11-16")), /Not open yet\s*Opens Sat, Nov 28/);
  assert.match(visible(resortPage("jay-peak", data, "2026-11-16")), /Jay Peak's opening weekend post, read/);
  const none = { resorts: {} };
  assert.match(visible(resortPage("jay-peak", data, "2026-11-27", null, new Date("2026-11-27T19:05:00Z"), none)), /Not open to the public today\s*Opens to everyone Sat, Nov 28/);
  // Lifts turning on the passholder day keep the passholder chip first; the count follows (11-27 deploy failure).
  const turning = { resorts: { "jay-peak": { read_at: "2026-11-27T19:05:20Z", read_et: { date: "2026-11-27", time: "14:05" }, lifts: [1, 9], trails: [1, 82] } } };
  const earlyHtml = resortPage("jay-peak", data, "2026-11-27", null, new Date("2026-11-27T19:10:00Z"), turning);
  const early = visible(earlyHtml);
  assert.match(earlyHtml, /deal-verdict-only_for">Not open to the public today/);
  assert.match(early, /Not open to the public today\s*Opens to everyone Sat, Nov 28/);
  assert.match(early, /Open to passholders today: 1 of 9 lifts open\.\s*1 of 82 trails \(about 1%\) open\. Checked/);
  assert.doesNotMatch(earlyHtml, /deal-verdict-[a-z_]+">1 of 9 lifts open/);
  const still = { resorts: { "jay-peak": { ...turning.resorts["jay-peak"], lifts: [0, 9], trails: [0, 82] } } };
  const closed = visible(resortPage("jay-peak", data, "2026-11-27", null, new Date("2026-11-27T19:10:00Z"), still));
  assert.match(closed, /Not open to the public today\s*Opens to everyone Sat, Nov 28/);
  assert.doesNotMatch(closed, /Open to passholders today|No lifts open/, "a 0-lift read on the passholder day adds no count line");
  assert.match(visible(resortPage("jay-peak", data, "2026-11-16")), /One-day lift ticket, per person[\s\S]*\$125[\s\S]*\$102[\s\S]*\$50/);
  // Prices re-read Dec 26 carry that date and hide 30 days after it, not after the Nov 16 record date.
  assert.match(visible(resortPage("jay-peak", data, "2027-01-25")), /\$125[\s\S]*\$102[\s\S]*Read\s*Dec\s26/);
  assert.doesNotMatch(visible(resortPage("jay-peak", data, "2027-01-26")), /\$\d/);
  assert.doesNotMatch(visible(resortPage("jay-peak", data, "2026-12-19")), /Early-season tickets/, "the early-season price ended");
});

test("Stowe: no posted opening date, so no open/closed chip; childcare and parking priced, no invented ticket prices or NYC drive time", () => {
  const data = resortData();
  const page = visible(resortPage("stowe", data, "2026-11-16"));
  assert.doesNotMatch(page, /Not open yet|Opening day/);
  assert.doesNotMatch(page, /still to be determined/, "lifts are turning; the old no-date line is gone");
  assert.match(page, /holidays from Dec 26/);
  assert.match(page, /\$270 to \$285 a day/);
  assert.match(page, /posts no drive time from New York City/);
  assert.doesNotMatch(visible(resortPage("stowe", data, dayPricesHide("stowe"))), /\$\d/);
});

test("Sugarbush: Lincoln Peak opening Nov 21 conditions permitting; ticket deals priced, no kids' prices or family-of-4 sum invented", () => {
  const data = resortData();
  const page = visible(resortPage("sugarbush", data, "2026-11-17"));
  assert.match(page, /Not open yet/);
  assert.match(page, /conditions permitting/);
  assert.match(page, /from \$133/);
  assert.doesNotMatch(page, /Quad Pack|\$479|\$99 each/, "offers whose pages are gone (404) are not shown");
  assert.match(page, /no kids.{0,6} ticket, lesson or childcare prices/i);
  assert.match(page, /posts no drive time from New York City/);
  assert.doesNotMatch(visible(resortPage("sugarbush", data, dayPricesHide("sugarbush"))), /\$\d/);
});

test("Stratton: opening day set for Sat Dec 5 (Dec 2 update, read Dec 3) as a weather-dependent date; Kids Ski Free Week and childcare priced; no lift ticket prices or family-of-4 sum invented", () => {
  const data = resortData();
  const page = visible(resortPage("stratton", data, "2026-12-03"));
  assert.match(page, /Not open yet/);
  assert.match(page, /Opens Sat, Dec 5 \(new date, can change with weather\)/);
  assert.match(page, /opening day page, read\s+Dec\s3/);
  assert.doesNotMatch(page, /postponed from Wed, Nov 25; no new date yet/, "the old no-date status is gone");
  // On the day, a date the resort says can move gets only a neutral target chip, never "Opening day".
  const day = visible(resortPage("stratton", data, "2026-12-05"));
  assert.match(day, /Target opening day/);
  assert.doesNotMatch(day, /Not open yet/);
  assert.doesNotMatch(day, /cam-read-chip[^"]*">Opening day/, "no positive opening-day chip on a weather-dependent date");
  assert.match(resortPage("stratton", data, "2026-12-03"), /Stratton opening day<\/a> \(read Dec 3\)/);
  assert.match(page, /17 and under/);
  assert.match(page, /\$209/);
  assert.match(page, /can.{0,6}t sum a family-of-4 day/);
  assert.match(page, /From New York City, Stratton&#39;s route runs via Albany and Manchester, Vermont \(it posts no drive time\)/);
  assert.doesNotMatch(visible(resortPage("stratton", data, dayPricesHide("stratton"))), /\$\d/);
});

test("Seven Springs: dated 0-of-14 lift status, no opening date invented; lesson ages; parking the only price; no family-of-4 sum", () => {
  const data = resortData();
  const page = visible(resortPage("seven-springs", data, "2026-11-24"));
  assert.match(page, /No lifts open when we checked Nov\s24/);
  assert.match(page, /ages 3 to 6/);
  assert.match(page, /\$30 a day/);
  assert.match(page, /can.{0,6}t sum a family-of-4 day/);
  assert.match(page, /Car: take the Pennsylvania Turnpike[^<]*\(It posts no drive time from New York City\.\)/);
  assert.doesNotMatch(page, /Car: Seven Springs lists no drive time/);
  assert.doesNotMatch(page, /Opens (Sat|Sun|Mon|Tue|Wed|Thu|Fri)/);
  assert.doesNotMatch(visible(resortPage("seven-springs", data, dayPricesHide("seven-springs"))), /\$\d/);
});

test("Winter Park: season dates from the hours page, adult-only prices, Kids Ski Free 4-14, Denver getting-there, no NYC lines", () => {
  const data = resortData();
  const html = resortPage("winter-park", data, "2026-11-17");
  const page = visible(html);
  assert.match(page, /Open 7 days a week including all holidays/);
  assert.match(page, /through Apr 4, 2027/);
  assert.match(page, /from \$113/);
  assert.match(page, /ages 4 to 14/);
  assert.match(page, /can.{0,6}t sum a family-of-4 day/);
  assert.match(page, /Getting there from Denver/);
  assert.doesNotMatch(html.split("<main")[1].split("</main>")[0], /skiing-near-new-york-city-with-kids/);
  assert.doesNotMatch(html, /holiday-nudge|related-this-week|More New York City family guides/);
  assert.doesNotMatch(visible(resortPage("winter-park", data, dayPricesHide("winter-park"))), /\$\d/);
});

test("Bogus Basin: opening weekend from its conditions page, lesson prices, no daycare, Boise getting-there, no NYC lines", () => {
  const data = resortData();
  const html = resortPage("bogus-basin", data, "2026-11-17");
  const page = visible(html);
  assert.match(page, /the whole mountain is now open/);
  assert.match(page, /\$59 per child/);
  assert.match(page, /do not have daycare/);
  assert.match(page, /can.{0,6}t sum a family-of-4 day/);
  assert.match(page, /Getting there from Boise/);
  assert.doesNotMatch(html.split("<main")[1].split("</main>")[0], /skiing-near-new-york-city-with-kids/);
  assert.doesNotMatch(html, /holiday-nudge|related-this-week|More New York City family guides/);
  assert.doesNotMatch(visible(resortPage("bogus-basin", data, dayPricesHide("bogus-basin"))), /\$\d/);
});

test("Breckenridge: childcare rates and dates, lesson ages, no ticket prices, Denver getting-there, no NYC lines", () => {
  const data = resortData();
  const html = resortPage("breckenridge", data, "2026-11-17");
  const page = visible(html);
  assert.match(page, /6 months to 4 years/);
  assert.match(page, /\$250 booked ahead/);
  assert.match(page, /can.{0,6}t sum a family-of-4 day/);
  assert.match(page, /Getting there from Denver/);
  assert.match(page, /no opening date or lift count/);
  assert.doesNotMatch(html.split("<main")[1].split("</main>")[0], /skiing-near-new-york-city-with-kids/);
  assert.doesNotMatch(html, /holiday-nudge|related-this-week|More New York City family guides/);
  assert.doesNotMatch(visible(resortPage("breckenridge", data, dayPricesHide("breckenridge"))), /\$\d/);
});

test("Park City: season from the hours page, childcare and parking rates, lesson ages, no ticket prices, Salt Lake City getting-there, no NYC lines", () => {
  const data = resortData();
  const html = resortPage("park-city", data, "2026-11-17");
  const page = visible(html);
  assert.match(page, /Not open yet/);
  assert.match(page, /Opens Wed, Nov 25/);
  assert.match(page, /hours page, read.Nov.24/);
  const day = visible(resortPage("park-city", data, "2026-11-25"));
  assert.match(day, /Target opening day/);
  assert.doesNotMatch(day, /cam-read-chip deal-verdict-worth_it|>Opening day</);
  assert.match(page, /6 weeks to 6 years/);
  assert.match(page, /\$238 full day/);
  assert.match(page, /\$29 a car with a reservation/);
  assert.match(page, /can.{0,6}t sum a family-of-4 day/);
  assert.match(page, /Getting there from Salt Lake City/);
  assert.doesNotMatch(html.split("<main")[1].split("</main>")[0], /skiing-near-new-york-city-with-kids/);
  assert.doesNotMatch(html, /holiday-nudge|related-this-week|More New York City family guides/);
  assert.doesNotMatch(visible(resortPage("park-city", data, dayPricesHide("park-city"))), /\$\d/);
});

test("Vail: open-for-season line from the hours page, no childcare, lesson ages, parking rates only, Denver getting-there, no NYC lines", () => {
  const data = resortData();
  const html = resortPage("vail", data, "2026-11-17");
  const page = visible(html);
  assert.match(page, /Open For The Season!/);
  assert.match(page, /do not currently offer childcare/);
  assert.match(page, /9:30am to 3:30pm/);
  assert.match(page, /up to \$50/);
  assert.match(page, /can.{0,6}t sum a family-of-4 day/);
  assert.match(page, /Getting there from Denver/);
  assert.doesNotMatch(page, /lifts? open on/);
  assert.doesNotMatch(html.split("<main")[1].split("</main>")[0], /skiing-near-new-york-city-with-kids/);
  assert.doesNotMatch(html, /holiday-nudge|related-this-week|More New York City family guides/);
  assert.doesNotMatch(visible(resortPage("vail", data, dayPricesHide("vail"))), /\$\d/);
});

test("Keystone: open-for-season line from the hours page, childcare ages, lesson times, no dollar amounts, Denver getting-there, no NYC lines", () => {
  const data = resortData();
  const html = resortPage("keystone", data, "2026-11-17");
  const page = visible(html);
  assert.match(page, /We are open for Winter 26\/27 Season!/);
  assert.match(page, /6 months to 5 years/);
  assert.match(page, /9am to 3pm/);
  assert.match(page, /can.{0,6}t sum a family-of-4 day/);
  assert.match(page, /Getting there from Denver/);
  assert.doesNotMatch(page, /\$\d/);
  assert.doesNotMatch(page, /lifts? open on/);
  assert.doesNotMatch(html.split("<main")[1].split("</main>")[0], /skiing-near-new-york-city-with-kids/);
  assert.doesNotMatch(html, /holiday-nudge|related-this-week|More New York City family guides/);
});

test("Copper Mountain: opening-day line, lesson ages and prices with basis, kids 4 and under free, no family sum, Denver getting-there, no NYC lines", () => {
  const data = resortData();
  const html = resortPage("copper-mountain", data, "2026-11-17");
  const page = visible(html);
  assert.match(page, /open for skiing &amp; riding for the 26\/27 season/);
  assert.match(page, /ages 3 to 5 and 6 to 17/);
  assert.match(page, /\$364\.65/);
  assert.match(page, /doesn.{0,6}t say .{0,6}per child/);
  assert.match(page, /4 and under ski free/);
  assert.match(page, /can.{0,6}t sum a family-of-4 day/);
  assert.match(page, /Getting there from Denver/);
  assert.doesNotMatch(page, /lifts? open on/);
  assert.doesNotMatch(html.split("<main")[1].split("</main>")[0], /skiing-near-new-york-city-with-kids/);
  assert.doesNotMatch(html, /holiday-nudge|related-this-week|More New York City family guides/);
});

test("Telluride: targeted opening Dec 11 (read Dec 19), lesson ages and prices with basis, nursery from 2 months, no family sum, airport getting-there, no NYC lines", () => {
  const data = resortData();
  const html = resortPage("telluride", data, "2026-11-17");
  const page = visible(html);
  assert.match(page, /Not open yet/);
  assert.match(page, /Dec 11, 2026 as its target opening day/);
  assert.match(page, /Otters ages 3 to 4/);
  assert.match(page, /\$420 regular season/);
  assert.match(page, /don.{0,6}t state a unit \(we assume/);
  assert.match(page, /2 months to 4 years/);
  assert.match(page, /75-minute drive.*1 hour 30 minutes/);
  assert.match(page, /can.{0,6}t sum a family-of-4 day/);
  assert.doesNotMatch(html.split("<main")[1].split("</main>")[0], /skiing-near-new-york-city-with-kids/);
  assert.doesNotMatch(html, /holiday-nudge|related-this-week|More New York City family guides/);
});

test("Crested Butte: opens Nov 25, no childcare, lesson ages, meeting-point and helmet conflicts disclosed, garage rate, no family sum, no NYC lines", () => {
  const data = resortData();
  const html = resortPage("crested-butte", data, "2026-11-17");
  const page = visible(html);
  assert.match(page, /Not open yet/);
  assert.match(page, /Nov 25/);
  assert.match(page, /does not offer childcare services/);
  assert.match(page, /ages 7 to 14/);
  assert.match(page, /Magic Carpets/);
  assert.match(page, /\$30 per vehicle/);
  assert.match(page, /can.{0,6}t sum a family-of-4 day/);
  assert.doesNotMatch(html.split("<main")[1].split("</main>")[0], /skiing-near-new-york-city-with-kids/);
  assert.doesNotMatch(html, /holiday-nudge|related-this-week|More New York City family guides/);
});

test("Snowbird: opening moved up to Nov 25 (read Nov 27), group lessons from Dec 12, childcare 6 weeks-12 years, starting-at ticket sums, no NYC lines", async () => {
  const data = resortData();
  const html = resortPage("snowbird", data, "2026-11-17");
  const page = visible(html);
  assert.match(page, /Not open yet/);
  assert.match(page, /Opens Wed, Nov 25 \(moved up from Nov 27\)/);
  // After opening day: no chip from our read, a dated line pointing to today's mountain report.
  const after = visible(resortPage("snowbird", data, "2026-11-27"));
  assert.match(after, /Opening moved up to Nov 25\s*For lifts running today, see its\s+mountain report\s*\.[^]*up from Nov 27 to Wed, Nov 25 \(read\u00a0?\s?Nov\s?27\)/);
  assert.match(resortPage("snowbird", data, "2026-11-27"), /cam-read-chip deal-verdict-neutral">Opening moved up to Nov 25</);
  assert.doesNotMatch(visible(resortPage("snowbird", data, "2026-12-05")), /Opening moved up/, "the dated chip drops a week after the read");
  const { validateResort } = await import("./page-generation/resort-conditions-page.mjs");
  for (const bad of ["Opening today", "Now opening", "Open now", "Opening moved: open today"]) assert.ok(validateResort({ ...data.resorts.snowbird, status_chip: bad }).some((x) => /status_chip/.test(x)), bad);
  assert.ok(!validateResort(data.resorts.snowbird).some((x) => /status_chip/.test(x)));
  assert.doesNotMatch(after, /Target opening day|>Opening day</);
  assert.match(page, /Dec 12, 2026 to Apr 11, 2027/);
  assert.match(page, /6 weeks to 12 years/);
  assert.match(page, /from \$195[\s\S]*from \$117/);
  assert.match(page, /\$195 \/ \$117/);
  assert.match(page, /6 and under ski free but need a ticket/);
  assert.doesNotMatch(html.split("<main")[1].split("</main>")[0], /skiing-near-new-york-city-with-kids/);
  assert.doesNotMatch(html, /holiday-nudge|related-this-week|More New York City family guides/);
});

test("Alta: opens Nov 25, skiers only, childcare 2 months-12 years, $270 kids' lesson, no ticket sum, no NYC lines", () => {
  const data = resortData();
  const html = resortPage("alta", data, "2026-11-17");
  const page = visible(html);
  assert.match(page, /Not open yet/);
  assert.match(page, /Nov 25/);
  assert.match(page, /Snowboarding is not permitted/);
  assert.match(page, /2 months to 12 years/);
  assert.match(page, /\$270/);
  assert.match(page, /no lift ticket prices/);
  assert.doesNotMatch(page, /family of 4 lift tickets/i);
  assert.doesNotMatch(html.split("<main")[1].split("</main>")[0], /skiing-near-new-york-city-with-kids/);
  assert.doesNotMatch(html, /holiday-nudge|related-this-week|More New York City family guides/);
});

test("Jackson Hole: opens Nov 27, kids 4 and under free, nannies 5-36 months, $275-$449 lessons, kids-free sum only, no NYC lines", () => {
  const data = resortData();
  const html = resortPage("jackson-hole", data, "2026-11-17");
  const page = visible(html);
  assert.match(page, /Not open yet/);
  assert.match(page, /Nov 27/);
  assert.match(page, /Kids 4 and under ski free/);
  assert.match(page, /5 to 36 months/);
  assert.match(page, /\$275-\$449/);
  assert.match(page, /from \$170/);
  assert.match(page, /no youth or teen ticket price/);
  assert.doesNotMatch(html.split("<main")[1].split("</main>")[0], /skiing-near-new-york-city-with-kids/);
  assert.doesNotMatch(html, /holiday-nudge|related-this-week|More New York City family guides/);
});

test("Mt Bachelor: opens Dec 4, kids 5 and under free, childcare 6 weeks-10 years, $279 Mountain Rippers, weekend family sum, no NYC lines", () => {
  const data = resortData();
  const html = resortPage("mt-bachelor", data, "2026-11-17");
  const page = visible(html);
  assert.match(page, /Not open yet/);
  assert.match(page, /Dec 4/);
  assert.match(page, /5 and under ski free/);
  assert.match(page, /6 weeks to 10 years/);
  assert.match(page, /from \$279/);
  assert.match(page, /\$164–\$224[\s\S]*\$104–\$137/);
  assert.match(page, /Childcare, ages 6 weeks to 10 years:\s*from \$124 half day/);
  assert.match(page, /Childcare prices vary by date/);
  assert.doesNotMatch(html.split("<main")[1].split("</main>")[0], /skiing-near-new-york-city-with-kids/);
  assert.doesNotMatch(html, /holiday-nudge|related-this-week|More New York City family guides/);
});

test("Timberline: no stale closed note, night skiing dates, kids 6 and under free, Kids Club 4-12, peak family sum, no NYC lines", () => {
  const data = resortData();
  const html = resortPage("timberline", data, "2026-11-17");
  const page = visible(html);
  assert.doesNotMatch(page, /Waiting for Snow|isn't open yet|No opening date posted/);
  assert.match(page, /Friday and Saturday nights from Christmas, plus Dec 25 to Jan 2/);
  assert.match(page, /Night ticket, all ages, 4pm to 8pm:\s*\$60/);
  assert.doesNotMatch(page, /Not open yet/);
  assert.match(page, /6 and under ski free/);
  assert.match(page, /Kids Club, ages 4 to 12/);
  assert.match(page, /\$161[\s\S]*\$101/);
  assert.match(page, /no childcare/);
  assert.doesNotMatch(html.split("<main")[1].split("</main>")[0], /skiing-near-new-york-city-with-kids/);
  assert.doesNotMatch(html, /holiday-nudge|related-this-week|More New York City family guides/);
});

test("Heavenly: open for 2026/27 (hours read Nov 28), childcare 6 weeks-6 years with prices, free lodge parking, no ticket sum, no NYC lines", () => {
  const data = resortData();
  const html = resortPage("heavenly", data, "2026-11-28");
  const page = visible(html);
  assert.doesNotMatch(page, /Not open yet|plans to open|Until then/);
  assert.match(page, /now open for the 2026\/27 ski and ride season!(&quot;|") \(read Nov 28\)/);
  assert.match(page, /6 weeks to 6 years/);
  assert.match(page, /\$260/);
  assert.doesNotMatch(page, /\$353/, "not on the Dec 19 page");
  assert.match(page, /Free every day at Boulder and Stagecoach/);
  assert.match(page, /no lift ticket or lesson prices/);
  assert.doesNotMatch(html.split("<main")[1].split("</main>")[0], /skiing-near-new-york-city-with-kids/);
  assert.doesNotMatch(html, /holiday-nudge|related-this-week|More New York City family guides/);
});

test("Kirkwood: opened early Nov 23 (release), hours page re-read Dec 5 (old Dec 4 conflict gone), no childcare, lessons from 3, Timber Creek meeting spot, no prices, no NYC lines", () => {
  const data = resortData();
  const html = resortPage("kirkwood", data, "2026-11-28");
  const page = visible(html);
  assert.doesNotMatch(page, /Not open yet|Opens Fri, Dec 4/);
  // The subhead line was dropped in the D64 redesign (owner 11-29: "why the subhead line").
  assert.match(page, /set for Mon, Nov 23, nearly two weeks ahead of target/);
  assert.match(page, /hours page now says &quot;Open for Winter&quot;|hours page now says "Open for Winter"/);
  assert.match(page, /Village 8am to 4pm, Timber Creek 8am to close \(read Dec 5\)/);
  assert.doesNotMatch(page, /still lists the old Dec 4/);
  assert.match(html, /news\.vailresorts\.com\/2026-11-20-Kirkwood/);
  assert.match(page, /childcare is not offered/);
  assert.match(page, /Pre-Registration Tent/);
  assert.match(page, /no lift ticket, lesson or parking prices/);
  assert.doesNotMatch(page, /\$\d/);
  assert.doesNotMatch(html.split("<main")[1].split("</main>")[0], /skiing-near-new-york-city-with-kids/);
  assert.doesNotMatch(html, /holiday-nudge|related-this-week|More New York City family guides/);
});

test("Northstar: opens Nov 20, lessons from 3, no visitor day childcare, parking prices, no ticket sum, no NYC lines", () => {
  const data = resortData();
  const html = resortPage("northstar", data, "2026-11-17");
  const page = visible(html);
  assert.match(page, /Opens Fri, Nov 20/);
  assert.match(page, /No day childcare for visitors listed/);
  assert.match(page, /Group Lesson Building/);
  assert.match(page, /\$50/);
  assert.match(page, /no lift ticket or lesson prices/);
  assert.doesNotMatch(page, /\$10,000|\$12,000/);
  assert.doesNotMatch(html.split("<main")[1].split("</main>")[0], /skiing-near-new-york-city-with-kids/);
  assert.doesNotMatch(html, /holiday-nudge|related-this-week|More New York City family guides/);
});

test("Stevens Pass: season Dec 13 to April 11 from its hours page (read Dec 15), no childcare, lessons from 3, Daisy meeting area, $20 parking, no ticket sum, no NYC lines", () => {
  const data = resortData();
  const html = resortPage("stevens-pass", data, "2026-12-15");
  const page = visible(html);
  assert.match(page, /Dec 13 to April 11; lifts and ski school 9am to 4pm/);
  assert.doesNotMatch(html, /Dec 4|target opening/i);
  assert.match(page, /does not offer a daycare service/);
  assert.match(page, /Daisy chairlift side/);
  assert.match(html, /hours-of-operation\.aspx/);
  assert.match(page, /\$20/);
  assert.match(page, /no lift ticket or lesson prices/);
  assert.doesNotMatch(html.split("<main")[1].split("</main>")[0], /skiing-near-new-york-city-with-kids/);
  assert.doesNotMatch(html, /holiday-nudge|related-this-week|More New York City family guides/);
});

test("A target opening date gets a neutral chip on the day, never 'Opening day'", () => {
  const data = resortData();
  data.resorts.windham = { ...data.resorts.windham, opening: { ...data.resorts.windham.opening, target: true, when: "Sat, Dec 19 (tentative, can move with weather)" } };
  const html = resortPage("windham", data, "2026-12-19", null, new Date("2026-12-19T15:00:00Z"), { resorts: {} });
  assert.match(html, /Target opening day/);
  assert.doesNotMatch(html, /cam-read-chip[^>]*>Opening day</);
});

test("Windham's announced opening: 'Opening day' on the day, a same-day count of 0 lifts leads over it, and nothing reads as planned after it", async () => {
  const { findPastPlannedOpenings } = await import("./content-freshness.mjs");
  const data = resortData();
  const at = (day, live = {}) => resortPage("windham", data, day, null, new Date(`${day}T20:00:00Z`), { resorts: { windham: live } });
  assert.match(at("2026-12-19"), />Opening day<\/span>/);
  assert.match(at("2026-12-19"), /<strong>Set to open for the season today, 8 a\.m\. to 4 p\.m\.<\/strong>[^]*?advanced terrain only \(read/);
  const early = at("2026-12-21", { read_at: "2026-12-18T18:31:34Z", read_et: { date: "2026-12-18", time: "13:31" }, lifts: [0, 9], trails: [0, 54] });
  // S8 (D95): no box; the line links the report and keeps the dated opening for 7 days.
  assert.match(visible(early), /Open lifts today:[^]*?Was set to open Sat, Dec 19/);
  assert.doesNotMatch(visible(early), /Check the resort/);
  assert.doesNotMatch(early, /Last count read/);
  const none = at("2026-12-19", { read_at: "2026-12-19T18:31:34Z", read_et: { date: "2026-12-19", time: "13:31" }, lifts: [0, 9], trails: [0, 54] });
  assert.match(none, /No lifts open \(0 of 9\)/);
  assert.doesNotMatch(none, />Opening day<\/span>/);
  const after = at("2026-12-20");
  assert.match(visible(after), /On Dec 18 Windham&#39;s snow report said it would open the next day/);
  assert.match(visible(after), /Was set to open Sat, Dec 19/);
  assert.doesNotMatch(visible(after), /No lifts open when we checked Dec 18/);
  assert.deepEqual(findPastPlannedOpenings(after, { now: new Date("2026-12-20T20:00:00Z") }), []);
});

test("Conditions-permitting openings (Alta, Holiday Valley) get the neutral chip on the day; Alta's read is dated Nov 24", () => {
  const data = resortData();
  // Without a same-day code read (deploy failure 12-04: Holiday Valley's 1:42pm read, 0 of 13 lifts, led instead).
  for (const [slug, day] of [["alta", "2026-11-25"], ["holiday-valley", "2026-12-04"]]) {
    const html = resortPage(slug, data, day, null, new Date(`${day}T15:00:00Z`), { resorts: {} });
    assert.match(html, /Target opening day/, slug);
    assert.doesNotMatch(html, />Opening day</, slug);
  }
  // A same-day code read showing no lifts turning leads on a target day, so a postponed opening is never hidden.
  const hv = { resorts: { "holiday-valley": { url: "https://www.holidayvalley.com/snow-report/", read_at: "2026-12-04T18:42:24.271Z", read_et: { date: "2026-12-04", time: "13:42" }, lifts: [0, 13], evidence: { lifts: "0 of 13 OPEN LIFTS" } } } };
  const hvHtml = resortPage("holiday-valley", data, "2026-12-04", null, new Date("2026-12-04T19:00:00Z"), hv);
  assert.match(hvHtml, /No lifts open \(0 of 13\)/);
  assert.doesNotMatch(hvHtml, /Target opening day/);
  const alta = visible(resortPage("alta", data, "2026-11-25"));
  assert.match(alta, /no UTA ski bus that day/);
  assert.match(visible(resortPage("alta", data, "2026-11-24")), /read\u00a0?\s?Nov\s?24/);
});

test("Wolf Creek: 100% open note, pass road open, lessons from 5, no childcare named, family-of-4 ticket sums, no NYC lines", () => {
  const data = resortData();
  const html = resortPage("wolf-creek", data, "2026-11-18");
  const page = visible(html);
  assert.match(page, /says it is 100% open, 7 days a week/);
  assert.doesNotMatch(page, /closing Wolf Creek Pass/);
  assert.match(page, /\$96[\s\S]*\$47[\s\S]*\$6/);
  assert.match(page, /ages 5-8/);
  assert.match(page, /None named on the Wolf Creek pages we read/);
  assert.match(page, /No tax line/);
  assert.doesNotMatch(html.split("<main")[1].split("</main>")[0], /skiing-near-new-york-city-with-kids/);
  assert.doesNotMatch(html, /holiday-nudge|related-this-week|More New York City family guides/);
});

test("Wolf Creek's dated status note drops a week after the read", () => {
  const data = resortData();
  const tile = (day) => visible(resortPage("wolf-creek", data, day, null, new Date(`${day}T20:00:00Z`), { resorts: {} }).split('<section id="ski-answer"')[1]).match(/^[\s\S]*?New snow coming/)[0];
  assert.match(tile("2027-01-02"), /100% open[\s\S]*Dec\s26/); // status_read Dec 26 (was Dec 19: shown Dec 26, gone Dec 27)
  assert.doesNotMatch(tile("2027-01-03"), /100% open/);
});

test("Deer Valley: countdown opening (neutral target), ski only, childcare from 2 months, 26/27 childcare and lesson prices, no ticket sum, no NYC lines", () => {
  const data = resortData();
  const html = resortPage("deer-valley", data, "2026-11-18");
  const page = visible(html);
  assert.match(page, /Not open yet/);
  assert.match(page, /Sat, Dec 5 \(countdown target\)/);
  assert.match(page, /ski-only resort: no snowboards/);
  assert.match(page, /2 months to 12 years/);
  assert.match(page, /\$405 regular \/ \$450 high \/ \$470 holiday/);
  assert.match(page, /no daily lift ticket price/);
  assert.doesNotMatch(page, /family of 4[^.]*\$\d/i);
  assert.doesNotMatch(html.split("<main")[1].split("</main>")[0], /skiing-near-new-york-city-with-kids/);
  assert.doesNotMatch(html, /holiday-nudge|related-this-week|More New York City family guides/);
});

test("Deer Valley's countdown day gets the neutral target chip, never 'Opening day'", () => {
  const html = resortPage("deer-valley", resortData(), "2026-12-05");
  assert.match(html, /Target opening day/);
  assert.doesNotMatch(html, />Opening day</);
});

test("conditions pages list nearby ski conditions (own state first) and the all-resorts hub, not NYC city guides (D64)", async () => {
  const { relatedGuides } = await import("./page-generation/site-chrome.mjs");
  const west = relatedGuides("../", "ski/snowbird-conditions.html");
  assert.match(west, /<h2 id="related-guides-title">More ski conditions<\/h2>/);
  assert.doesNotMatch(west, /New York City guides|things-to-do\/new-york-city|where-to-stay\/new-york-city|family-itinerary\//);
  assert.match(west, /alta-conditions/);
  assert.doesNotMatch(west, /okemo-conditions/);
  assert.match(west, /href="\.\.\/ski\/index\.html"/);
  const east = relatedGuides("../", "ski/okemo-conditions.html");
  assert.ok(east.indexOf("stowe-conditions") > 0 && east.indexOf("stowe-conditions") < east.indexOf("index.html"));
});

test("cam by cam: sits after the planning facts, and an all-dark read is one line, not a table of No read rows", () => {
  const data = resortData();
  const html = resortPage("hunter-mountain", data, "2026-11-15");
  assert.ok(html.indexOf('id="plan-title"') < html.indexOf('id="cams-title"'), "plan before cam by cam");
  assert.ok(html.indexOf('id="backup-title"') < html.indexOf('id="cams-title"'), "backup before cam by cam");
  const dark = { resorts: { hunter: { publish: true, status: "No read", line: "", read_at: "2026-12-19T03:10:00Z", cams_used: 0, cams_total: 4, fields: {},
    cams: [{ name: "Summit", no_read: "dark" }, { name: "Midstation", no_read: "dark" }, { name: "Base Area", no_read: "lift closed" }] } } };
  const t = visible(drawnRead("hunter-mountain", data, "2026-12-19", dark, new Date("2026-12-19T03:30:00Z")).table);
  assert.doesNotMatch(drawnRead("hunter-mountain", data, "2026-12-19", dark, new Date("2026-12-19T03:30:00Z")).table, /<table/);
  assert.match(t, /No cam gave a usable picture at our last check \(10:10pm ET\): dark\./);
  assert.doesNotMatch(t, /lift closed/, "never-list words stay out");
  assert.match(t, /Hunter Mountain&#39;s cams: Base Area, Midstation, Hunter East, Summit Cam|Hunter Mountain's cams: Base Area, Midstation, Hunter East, Summit Cam/);
  const ok = { resorts: { hunter: { ...dark.resorts.hunter, status: "Fair", cams_used: 2, cams: [] } } };
  const t2 = drawnRead("hunter-mountain", data, "2026-12-19", ok, new Date("2026-12-19T03:30:00Z")).table;
  assert.match(t2, /<table/, "a read with cams used keeps the table, even with no per-cam rows");
  assert.doesNotMatch(t2, /No cam gave a usable picture/);
});

test("Holiday Valley: new tentative opening Dec 4 (re-read Dec 3), first-screen family-of-4 sum with RFID cards, no NYC drive time invented, prices hide after 30 days", () => {
  const data = resortData();
  const page = visible(resortPage("holiday-valley", data, "2026-11-18"));
  assert.match(page, /Not open yet\s*Opens Fri, Dec 4 \(new tentative date, weather permitting\)/);
  assert.match(visible(resortPage("holiday-valley", data, "2026-12-03")), /Not open yet\s*Opens Fri, Dec 4 \(new tentative date, weather permitting\)\s*\(Holiday Valley's opening day page, read\u00a0?\s?Dec\s?3\)/);
  assert.match(page, /\$120[\s\S]*\$95[\s\S]*doesn(&#39;|')t post junior ages/);
  assert.match(page, /lists no time from New York City/);
  assert.doesNotMatch(page, /before any tax/);
  assert.match(visible(resortPage("holiday-valley", data, "2027-01-25")), /\$120[\s\S]*Read\s*Dec\s26/);
  assert.doesNotMatch(visible(resortPage("holiday-valley", data, "2027-01-26")), /\$\d/);
});

test("cam read times use the resort's own clock (persona P2): Vail in MT, Heavenly in PT, Okemo stays ET", async () => {
  const { resortZone } = await import("./page-generation/resort-conditions-page.mjs");
  const data = resortData();
  assert.deepEqual(resortZone(data.resorts.vail), { tz: "America/Denver", tz_label: "MT" });
  assert.deepEqual(resortZone(data.resorts.heavenly), { tz: "America/Los_Angeles", tz_label: "PT" });
  assert.deepEqual(resortZone(data.resorts["bogus-basin"]), { tz: "America/Boise", tz_label: "MT" });
  assert.deepEqual(resortZone(data.resorts.okemo), { tz: "America/New_York", tz_label: "ET" });
  const at = "2026-12-19T15:10:00Z";
  const vail = { resorts: { vail: { publish: true, status: "Fair", line: "", read_at: at, cams_used: 1, cams_total: 3, fields: {},
    cams: [{ name: "Vail summit snowgun view", read_at: at, no_read: null }] } } };
  const d = drawnRead("vail", data, "2026-12-19", vail, new Date("2026-12-19T15:37:00Z"));
  assert.match(visible(d.card), /What our webcam check shows · Sat, Dec 19 at 8:10am MT \(Vail time\)/);
  assert.match(d.table, /Last read \(MT\)/);
  assert.match(d.table, /8:10am/);
  assert.doesNotMatch(d.card + d.table, /\bET\b/);
  // A read after midnight ET but before midnight MT keeps the resort's own day.
  const late = { resorts: { vail: { ...vail.resorts.vail, read_at: "2026-12-20T05:30:00Z", cams_used: 0, status: "No read" } } };
  assert.match(visible(drawnRead("vail", data, "2026-12-20", late, new Date("2026-12-20T05:40:00Z")).table), /\(10:30pm MT\)/);
  // The page script carries the zone, so the visitor's redraw matches the build.
  assert.match(resortPage("vail", data, "2026-11-18"), /&quot;tz&quot;:&quot;America\/Denver&quot;,&quot;tz_label&quot;:&quot;MT&quot;/);
  assert.match(clientScript(), /const localTime = /);
});

test("the resort's own status line always links its live lift report", () => {
  const data = resortData();
  for (const slug of Object.keys(data.resorts)) {
    const card = resortPage(slug, data, "2026-11-18").match(/<section id="ski-answer"[\s\S]*?<\/section>/)[0];
    assert.ok(card.includes(`href="${data.resorts[slug].status_page.replaceAll("&", "&amp;")}"`), slug);
  }
  const v = resortPage("vail", data, "2026-11-18");
  assert.match(v, /check its <a href="[^"]+">terrain and lift status page<\/a>/, "the page the note names is the link");
  assert.doesNotMatch(v, /Live lifts:/, "no second link when the note already names one");
  assert.match(resortPage("okemo", data, "2026-11-18"), /Live lifts: Okemo's <a href="[^"]+snow-and-weather-report[^"]*">snow report<\/a>/);
});

test("a status page that is an hours or ski page is never called a snow report or linked under another page's name (integrity review 11-18)", () => {
  const data = resortData();
  for (const slug of ["deer-valley", "telluride", "copper-mountain"]) {
    const card = resortPage(slug, data, "2026-11-18").match(/<section id="ski-answer"[\s\S]*?<\/section>/)[0];
    assert.doesNotMatch(card, /snow report<\/a>|trail report<\/a>/, slug);
  }
  assert.match(resortPage("copper-mountain", data, "2026-11-18"), /Updates: <a href="[^"]+lift-hours\/">Copper lift hours<\/a>\./);
  assert.match(resortPage("deer-valley", data, "2026-11-18"), /<a href="[^"]+hours-of-operation">Deer Valley hours of operation<\/a>/);
});

test("NYC-set pages keep western conditions pages out of the NYC guide list (persona P3 11-16/17)", async () => {
  const { readFile } = await import("node:fs/promises");
  for (const page of ["site/where-to-stay/new-york-city-family-hotels.html"]) {
    const html = await readFile(new URL(`../${page}`, import.meta.url), "utf8");
    const nav = html.match(/<nav class="related-guides"[\s\S]*?<\/nav>/)[0];
    const [cityList, eastList = ""] = nav.split("<h2>Eastern ski conditions</h2>");
    assert.match(cityList, /More New York City family guides/);
    assert.match(cityList, /Skiing near New York City with kids/);
    assert.doesNotMatch(cityList, /-conditions\.html/);
    assert.match(eastList, /holiday-valley-conditions\.html/);
    assert.doesNotMatch(nav, /(vail|alta|timberline|heavenly)-conditions\.html/);
  }
});

test("D57: today's count leads the status line, in the resort's own time; yesterday's is marked; partial totals hide", () => {
  const st = (date, at, lifts, trails) => ({ resorts: { vail: { read_et: { date, time: "13:31" }, read_at: at, lifts, trails } } });
  const now = new Date("2026-12-05T19:00:00Z");
  const page = visible(resortPage("vail", resortData(), "2026-12-05", null, now, st("2026-12-05", "2026-12-05T18:31:00Z", [8, 34], [13, 277])));
  assert.match(page, /8 of 34 lifts open\s+13 of 277 trails \(about 5%\) open too\. Checked 11:31am MT Dec\s?5 on Vail(&#39;|')s\s+status page/);
  const zero = visible(resortPage("vail", resortData(), "2026-12-05", null, now, st("2026-12-05", "2026-12-05T18:31:00Z", [0, 34], [0, 277])));
  assert.match(zero, /No lifts open \(0 of 34\)\s+No trails open either \(0 of 277\)\./);
  const yday = visible(resortPage("vail", resortData(), "2026-12-06", null, now, st("2026-12-05", "2026-12-05T18:31:00Z", [8, 34])));
  assert.match(yday, /8 of 34 lifts open yesterday\s+Yesterday(&#39;|')s count \(11:31am MT Dec\s?5\)\. Check today(&#39;|')s on Vail(&#39;|')s\s+status page/);
  const old = visible(resortPage("vail", resortData(), "2026-12-08", null, now, st("2026-12-05", "2026-12-05T18:31:00Z", [8, 34])));
  assert.doesNotMatch(old, /8 of 34 lifts/);
  const partial = visible(resortPage("vail", resortData(), "2026-12-05", null, now, st("2026-12-05", "2026-12-05T18:31:00Z", [8, 20], [5, 7])));
  assert.doesNotMatch(partial, /of 20 lifts|of 7 trails/);
});

test("D57: a trail-only count; and a count with lifts open beats a future opening date", () => {
  const now = new Date("2026-12-05T19:00:00Z");
  const k = { resorts: { killington: { read_et: { date: "2026-12-05", time: "13:31" }, read_at: "2026-12-05T18:31:00Z", trails: [3, 155] } } };
  assert.match(visible(resortPage("killington", resortData(), "2026-12-05", null, now, k)), /3 of 155 trails open \(about 2%\)\s+Checked 1:31pm ET Dec\s?5/);
  const data = resortData();
  data.resorts.vail = { ...data.resorts.vail, opening: { date: "2026-12-12", when: "Dec 12", read: "2026-11-20" } };
  const st = { resorts: { vail: { read_et: { date: "2026-12-05", time: "13:31" }, read_at: "2026-12-05T18:31:00Z", lifts: [4, 34] } } };
  assert.match(visible(resortPage("vail", data, "2026-12-05", null, now, st)), /4 of 34 lifts open/);
  const yday = { resorts: { vail: { ...st.resorts.vail, read_et: { date: "2026-12-04", time: "13:31" }, read_at: "2026-12-04T18:31:00Z" } } };
  assert.match(visible(resortPage("vail", data, "2026-12-05", null, now, yday)), /4 of 34 lifts open yesterday/);
  const closed = { resorts: { vail: { ...st.resorts.vail, lifts: [0, 34] } } };
  assert.match(visible(resortPage("vail", data, "2026-12-05", null, now, closed)), /Not open yet/);
});

test("D57: the page script keeps the count when it redraws the card from the feed", () => {
  const now = new Date("2026-12-05T19:00:00Z");
  const st = { resorts: { vail: { read_et: { date: "2026-12-05", time: "13:31" }, read_at: "2026-12-05T18:31:00Z", lifts: [8, 34] } } };
  const html = resortPage("vail", resortData(), "2026-12-05", null, now, st);
  const cfg = JSON.parse(html.match(/data-cam-read='([^']*)'/)?.[1]?.replaceAll("&#39;", "'").replaceAll("&quot;", '"').replaceAll("&amp;", "&") ?? html.match(/data-cam-read="([^"]*)"/)[1].replaceAll("&quot;", '"').replaceAll("&#39;", "'").replaceAll("&amp;", "&"));
  assert.deepEqual(cfg.live.lifts, [8, 34]);
  assert.equal(cfg.lifts_total, 34);
  const { card } = drawnRead("vail", resortData(), "2026-12-05", null, now, st);
  assert.match(card, /8 of 34 lifts open/);
});

test("with past reads below and no recent read, the card and cam table never say our reads have not started (Muse 2026-11-26 #6)", () => {
  const old = { ...feed().resorts.okemo, read_at: "2026-12-18T15:10:00Z" };
  const f = { resorts: { okemo: old }, history: { okemo: [old] } };
  const html = visible(resortPage("okemo", resortData(), "2026-12-19", f, now));
  assert.match(html, /Our webcam check, last/);
  assert.match(html, /No recent cam read from us\. The last one is more than 6 hours old\./);
  assert.match(html, /day by day, are below/);
  assert.doesNotMatch(html, /No cam read from us yet|Once our reads start/);
});

test("D57: a count read after the lifts close is ignored", () => {
  const now = new Date("2026-11-27T15:00:00Z");
  const night = { resorts: { vail: { read_et: { date: "2026-11-26", time: "20:52" }, read_at: "2026-11-27T01:52:00Z", lifts: [0, 34], trails: [14, 277] } } };
  assert.doesNotMatch(visible(resortPage("vail", resortData(), "2026-11-27", null, now, night)), /of 34 lifts/);
});

test("NWS snow forecast (D61): drawn only while 12 hours old or less, labelled a forecast, in the built page only while fresh (S2)", async () => {
  const vm = await import("node:vm");
  const { forecastHtml } = await import("./page-generation/resort-conditions-page.mjs");
  const fc = (over = {}) => ({ snow_next24_in: 2.2, snow_next72_in: 5.0, precip_chance_next24_pct: 96, fetched_at: "2026-12-19T13:18:00Z",
    source: "US National Weather Service forecast", source_url: "https://forecast.weather.gov/MapClick.php?lat=43.4&lon=-72.7", basis: "forecast for the resort's map point", ...over });
  const r = { name: "Okemo" };
  const txt = (h) => visible(h).replace(/\s+/g, " ");
  assert.match(txt(forecastHtml(fc(), r, now)), /About 2 in\. in the next 24 hours, about 5 in\. over the next 3 days\. NWS 8:18am ET \w+ \d+\./);
  assert.match(txt(forecastHtml(fc({ snow_next24_in: 0, snow_next72_in: 0, precip_chance_next24_pct: 10 }), r, now)), /No new snow in the forecast for the next 3 days\./);
  assert.match(txt(forecastHtml(fc({ snow_next24_in: 0, snow_next72_in: 0, precip_chance_next24_pct: 81 }), r, now)), /No new snow in the forecast for the next 3 days, but an 81% chance of precipitation, likely rain or a mix, in the next 24 hours\./);
  assert.match(txt(forecastHtml(fc({ snow_next24_in: 0, snow_next72_in: 0.3 }), r, now)), /No new snow in the next 24 hours \(a 96% chance of precipitation, likely rain or a mix\); under 1 in\./);
  assert.match(txt(forecastHtml(fc({ snow_next24_in: 0, snow_next72_in: 0.3, precip_chance_next24_pct: 10 }), r, now)), /No new snow in the next 24 hours; under 1 in\. over the next 3 days/);
  // R2 (12-28): a wet 24 hours with no rain in the ski-hours rows below says both in one line, never a contradiction.
  const sd = (date, precip, pc) => ({ date, temp_high_f: 38, temp_low_f: 28, wind_chill_low_f: 20, precip, precip_chance_pct: pc });
  const dryDays = [sd("2026-12-19", ["snow"], 20), sd("2026-12-20", [], 10), sd("2026-12-21", ["rain"], 70)];
  const rd = { name: "Okemo", tz: "America/New_York" };
  const wd = (over, at = now) => txt(forecastHtml(fc({ snow_next24_in: 0, snow_next72_in: 0, precip_chance_next24_pct: 92, days: dryDays, ...over }), rd, at));
  assert.match(wd({}), /None in the next 3 days No rain forecast 9am to 4pm Sat, Dec 19; rain or a mix likely outside those hours \(92% chance in 24 hours\)\./, "fetch 8:18am: window ends before Sunday 9am");
  assert.match(wd({ snow_next72_in: 0.3 }), /Under 1 in\. in 3 days None in the next 24 hours\. No rain forecast 9am to 4pm Sat, Dec 19; rain or a mix likely/);
  assert.match(wd({ precip_chance_next24_pct: 52 }), /rain or a mix possible outside those hours \(52% chance/, "under 60%: possible");
  assert.match(wd({ fetched_at: "2026-12-19T15:00:00Z" }, new Date("2026-12-19T16:00:00Z")), /9am to 4pm Sat, Dec 19 and Sun, Dec 20;/, "window into Sunday ski hours: both days");
  const old = /but a 92% chance of precipitation, likely rain or a mix, in the next 24 hours\./;
  assert.match(wd({ days: [sd("2026-12-19", ["rain"], 80), ...dryDays.slice(1)] }), old, "rain in ski hours: old line");
  assert.match(wd({ days: [sd("2026-12-19", ["sleet", "snow"], 90), ...dryDays.slice(1)] }), old, "sleet or a high chance in ski hours: old line");
  assert.match(wd({ days: [sd("2026-12-19", [], null), ...dryDays.slice(1)] }), old, "unknown chance: old line");
  assert.match(wd({ days: dryDays.slice(1) }), old, "a ski day missing from the window: old line");
  // Fetched 10am with rain in today's ski hours, seen after 4pm (today's row gone from the table): never "outside ski hours".
  assert.match(wd({ fetched_at: "2026-12-19T15:00:00Z", days: [sd("2026-12-19", ["rain"], 90), ...dryDays.slice(1)] }, new Date("2026-12-19T22:00:00Z")), old);
  assert.match(txt(forecastHtml(fc({ snow_next24_in: 0, snow_next72_in: 0, precip_chance_next24_pct: 92, fetched_at: "2026-12-19T18:00:00Z", days: dryDays }), { name: "Vail", tz: "America/Denver" }, new Date("2026-12-19T19:00:00Z"))), /9am to 4pm Sat, Dec 19 and Sun, Dec 20;/, "Mountain time");
  assert.match(txt(forecastHtml(fc({ snow_next24_in: 0, snow_next72_in: 0, precip_chance_next24_pct: 92, fetched_at: "2026-12-19T15:00:00Z", days: dryDays }), { name: "Vail", tz: "America/Denver" }, new Date("2026-12-19T16:00:00Z"))), /9am to 4pm Sat, Dec 19; rain/, "Mountain time, window ends 8am Sunday");
  assert.doesNotMatch(wd({ precip_chance_next24_pct: 10 }), /outside those hours/, "dry 24 hours: no extra line");
  assert.equal(forecastHtml(fc({ fetched_at: "2026-12-19T03:30:00Z" }), r, now), "", "over 12 hours old: hidden");
  assert.equal(forecastHtml(fc({ source_url: "https://example.com/" }), r, now), "", "NWS links only");
  assert.equal(forecastHtml(fc({ snow_next24_in: "2" }), r, now), "");
  assert.equal(forecastHtml(fc({ snow_next24_in: 6, snow_next72_in: 5 }), r, now), "", "3-day total below the 24-hour one: malformed");
  assert.equal(forecastHtml(null, r, now), "");
  // Shown in the card with or without a cam read; S2 (D84, 12-29): the built page shows it too, with its NWS read time,
  // only while it is 12 hours old or less at build time.
  const withRead = feed({ forecast: fc() });
  assert.match(visible(drawnRead("okemo", resortData(), "2026-12-19", withRead, now).card), /New snow coming\?[\s\S]*NWS/);
  const unpublished = feed({ publish: false, forecast: fc() });
  const dark = visible(drawnRead("okemo", resortData(), "2026-12-19", unpublished, now).card);
  assert.match(dark, /New snow coming\?[\s\S]*On the cams\s+Okemo(?:'|&#39;)s webcams/);
  for (const f of [withRead, unpublished]) assert.match(visible(resortPage("okemo", resortData(), "2026-12-19", f, now)), /New snow coming\?[\s\S]*next 24 hours[\s\S]*NWS\s+8:18am ET/);
  for (const f of [feed({ forecast: fc({ fetched_at: "2026-12-19T03:30:00Z" }) }), feed({ publish: false, forecast: fc({ fetched_at: "2026-12-19T03:30:00Z" }) })]) assert.doesNotMatch(visible(resortPage("okemo", resortData(), "2026-12-19", f, now)), /next 24 hours|NWS \d/, "over 12 hours old at build: not in the page text");
  // Page script: a stored forecast draws on an unpublished page, and is dropped once 12 hours old.
  const unescape = (v) => v.replaceAll("&quot;", '"').replaceAll("&#39;", "'").replaceAll("&lt;", "<").replaceAll("&gt;", ">").replaceAll("&amp;", "&");
  const run = (page, at) => {
    const config = unescape(page.match(/data-cam-read="([^"]+)"/)[1]);
    const card = { outerHTML: "unchanged" }; const table = { innerHTML: "unchanged" };
    const T = at.getTime();
    vm.runInNewContext(clientScript(), { document: { querySelector: () => ({ dataset: { camRead: config } }), getElementById: (id) => (id === "ski-answer" ? card : id === "ski-days" ? {} : table) },
      Date: class extends Date { constructor(...a) { super(...(a.length ? a : [T])); } static now() { return T; } }, JSON, Set, Map, Number, String, Object });
    return card.outerHTML;
  };
  const page = resortPage("okemo", resortData(), "2026-12-19", unpublished, now);
  assert.equal(run(page, now), drawnRead("okemo", resortData(), "2026-12-19", unpublished, now).card);
  assert.doesNotMatch(run(page, new Date("2026-12-20T02:00:00Z")), /Snow forecast/, "older than 12 hours on the visitor's clock: gone");
  assert.equal(run(resortPage("okemo", resortData(), "2026-12-19", feed({ publish: false }), now), now), "unchanged", "no read and no forecast: nothing to redraw");
});

test("before opening, the cam card says snow may be from snow guns (owner 11-29)", async () => {
  const { resortPage, resortData } = await import("./page-generation/resort-conditions-page.mjs");
  const data = resortData();
  const pre = Object.keys(data.resorts ?? data).find((k) => (data.resorts ?? data)[k].status_not_open === true);
  if (pre) assert.match(resortPage(pre, data, "2026-11-29"), /open yet, so white on its cams may be early or man-made snow/);
  assert.doesNotMatch(resortPage("vail", data, "2026-11-29"), /early or man-made snow/);
});

test("a hand plan line with `until` leaves the page the day after (Winter Park Kids Ski Free 'book by Feb 28, 2027', read 12-13)", () => {
  const data = resortData();
  const wp = data.resorts["winter-park"];
  const line = wp.plan.find((p) => p.until);
  assert.ok(line, "Winter Park keeps a dated plan line");
  assert.equal(line.until, "2027-02-28");
  const on = visible(resortPage("winter-park", data, "2026-12-13", null, now));
  const last = visible(resortPage("winter-park", data, line.until, null, now));
  const after = visible(resortPage("winter-park", data, "2027-03-01", null, now));
  // Dec 13 deals-page read: free kids lift ticket with all group kids lessons, book by Feb 28, 2027 (the Nov 30
  // deadline and the Dec 6 multi-week-only reading are both superseded; neither may show).
  for (const page of [on, last]) assert.ok(page.includes("book by Feb 28, 2027"));
  assert.ok(!after.includes("book by Feb 28, 2027"));
  // Every copy of the offer leaves with its deadline (integrity P1 12-13: an undated fact stayed for good).
  for (const gone of ["free lift ticket with any kids group lesson", "Younger kids:", "5-Pack", "Free with a kids lesson"]) assert.ok(!after.includes(gone), gone);
  // While it runs, the free offer leads the kid tile and the kids table (persona P1 12-13), not "Not listed".
  const html = resortPage("winter-park", data, "2026-12-13", null, now);
  assert.match(html, /<td>Free with a kids lesson<\/td>/);
  const built = readFileSync(new URL("../site/ski/winter-park-conditions.html", import.meta.url), "utf8");
  assert.match(built, /kid_tile&quot;:\{&quot;big&quot;:&quot;Free with a kids lesson&quot;/);
  for (const stale of ["November 30", "Nov 30 book-by", "the lessons page no longer ties", "Multi-Week Lessons (four full days"]) assert.ok(!on.includes(stale), stale);
  const bad = { ...wp, plan: [{ ...line, until: "Feb 28" }] };
  assert.ok(validateResort(bad).some((x) => /until must be an ISO date/.test(x)));
});

test("conditions titles ask 'Is <Resort> Open Today?' within 60 characters (picks 12-07 row 4, D68)", () => {
  assert.equal(conditionsTitle("Stratton"), "Is Stratton Open Today? Conditions, Cams, Kids Tips");
  assert.equal(conditionsTitle("Boston Mills Brandywine"), "Is Boston Mills Brandywine Open Today? Conditions, Cams");
  let checked = 0;
  for (const r of Object.values(resortData().resorts)) {
    if (!r?.name) continue;
    checked++;
    const t = conditionsTitle(r.name);
    assert.ok([...t].length <= TITLE_MAX, `${t} is over ${TITLE_MAX}`);
    assert.ok(t.startsWith(`Is ${r.name} Open Today?`), t);
  }
  assert.ok(checked > 0);
  // Built pages include research-record resorts the hand list above skips.
  const dir = new URL("../site/ski/", import.meta.url);
  for (const f of readdirSync(dir).filter((n) => n.endsWith("-conditions.html"))) {
    const t = readFileSync(new URL(f, dir), "utf8").match(/<title>([^<]*)<\/title>/)[1].replace(/&amp;/g, "&").replace(/&#39;/g, "'");
    // S4 (D84): the first 22 small mountains test webcam titles instead.
    const s4 = SMALL_MOUNTAIN_TITLES.includes(f.replace("-conditions.html", ""));
    // S8 (D95): pages on the stable no-status list drop the open-today promise (pilot 5, then every page from 01-02).
    const s8 = noStatusList().slugs.includes(f.replace("-conditions.html", ""));
    // S8 step 2 (integrity P2 01-02: Wolf Creek, Deer Valley hand descriptions): listed pages' descriptions drop it too.
    if (s8) for (const m of readFileSync(new URL(f, dir), "utf8").matchAll(/<meta (?:name="description"|property="og:description") content="([^"]*)"/g)) assert.doesNotMatch(m[1], /open today/i, `${f}: ${m[1]}`);
    assert.ok([...t].length <= TITLE_MAX && (s4 ? /^.+ Webcam(s| Links)[ ,]/.test(t) && !/Open Today\?/.test(t) : s8 ? /^.+ Snow Forecast/.test(t) && !/Open Today/i.test(t) : /^Is .+ Open Today\?/.test(t)), `${f}: ${t}`);
  }
});

test("no lift count today: one label, honest reader line, dated season-opening line for 7 days after the date (G19 P2 12-07, 12-13)", () => {
  const data = resortData();
  const st = (date, at) => ({ resorts: { okemo: { url: "https://www.okemo.com/", read_at: at, read_et: { date, time: "13:41" } } } });
  const card = (html) => visible(html.match(/<section id="ski-answer"[\s\S]*?<\/section>/)[0]);
  const today = card(resortPage("okemo", data, "2026-12-07", null, new Date("2026-12-07T19:00:00Z"), st("2026-12-07", "2026-12-07T18:41:00Z")));
  // S8 (D95, pilot page): no "Is it open today? Check the resort" box; the forecast leads and one line links the report.
  assert.doesNotMatch(today, /Check the resort|Is it open today\?/);
  assert.match(today, /^\s*Open lifts today:[^?]*?\s+New snow coming\?/, "the line stands where the box was, then the forecast");
  assert.match(today, /Open lifts today:\s+see Okemo(&#39;|')s\s+snow\s+report\s*\./);
  assert.doesNotMatch(today, /showed no lift count|No recent lift count|Lift count not read yet/);
  // Dec 7 is 16 days past Okemo's posted Nov 21: no season line (7-day window, persona P2 12-13).
  assert.doesNotMatch(today, /Posted opening|Was set to open/);
  // The tile stays under the 30-word first-screen paragraph limit (G13 audit 12-12).
  assert.ok(today.match(/Open lifts today:([^.]*\.)/)[1].trim().split(/\s+/).length <= 30);
  const never = card(resortPage("okemo", data, "2026-12-07", null, new Date("2026-12-07T19:00:00Z"), { resorts: {} }));
  assert.match(never, /Open lifts today:\s+see Okemo/);
  assert.doesNotMatch(never, /Check the resort/);
  // Before the posted date the page leads with "Not open yet", never a season line.
  const before = card(resortPage("okemo", data, "2026-11-20", null, new Date("2026-11-20T19:00:00Z"), { resorts: {} }));
  assert.doesNotMatch(before, /Posted opening|Was set to open/);
  // The passed date shows for 7 days after it (Nov 21 -> through Nov 28), then drops (persona P2 12-13).
  const week = card(resortPage("okemo", data, "2026-11-28", null, new Date("2026-11-28T19:00:00Z"), st("2026-11-28", "2026-11-28T18:41:00Z")));
  assert.match(week, /Was set to open Sat, Nov\s21 \(Okemo&#39;s site, read\s+Nov\s14\)\./);
  const later = card(resortPage("okemo", data, "2026-11-29", null, new Date("2026-11-29T19:00:00Z"), st("2026-11-29", "2026-11-29T18:41:00Z")));
  assert.doesNotMatch(later, /Posted opening|Was set to open/);
  assert.match(later, /Open lifts today:\s+see Okemo/);
  // The resort's own dated words (or a count) today bring the box back (the box is decided at each read; only the title waits for the 7-day list).
  const counted = card(resortPage("okemo", data, "2026-12-07", null, new Date("2026-12-07T19:00:00Z"), { resorts: { okemo: { ...st("2026-12-07", "2026-12-07T18:41:00Z").resorts.okemo, today_words: { quote: "Lifts open today at 9 AM.", state: "open" } } } }));
  assert.match(counted, /^\s*Is it open\?\s+Open today/);
  assert.doesNotMatch(counted, /Open lifts today:/);
});

test("no-JS forecast tile stays ≤30 words on every built conditions page (G13 audit 12-13)", () => {
  const dir = new URL("../site/ski/", import.meta.url);
  let seen = 0;
  for (const f of readdirSync(dir).filter((n) => n.endsWith("-conditions.html"))) {
    const html = readFileSync(new URL(f, dir), "utf8");
    const m = html.match(/Forecast not loaded[\s\S]*?<p class="ski-tile-meta">([\s\S]*?)<\/p>/);
    if (!m) continue;
    seen++;
    const words = m[1].replace(/<[^>]+>/g, " ").replace(/&[#\w]+;/g, "x").split(/\s+/).filter(Boolean).length;
    assert.ok(words <= 30, `${f}: forecast tile ${words} words`);
    assert.match(m[1], /JavaScript; see |See its /, f);
  }
  assert.ok(seen > 0);
});

test("kid ticket tile stays ≤30 words on every built conditions page (G13 audit 12-13)", () => {
  const dir = new URL("../site/ski/", import.meta.url);
  for (const f of readdirSync(dir).filter((n) => n.endsWith("-conditions.html"))) {
    const html = readFileSync(new URL(f, dir), "utf8");
    const m = html.match(/<p class="cam-read-label">Kid ticket<\/p>[\s\S]*?<p class="ski-tile-meta">([\s\S]*?)<\/p>/);
    if (!m) continue;
    const words = m[1].replace(/<[^>]+>/g, " ").replace(/&[#\w]+;/g, "x").split(/\s+/).filter(Boolean).length;
    assert.ok(words <= 30, `${f}: kid tile ${words} words`);
  }
});

test("a planned opening retires itself the day after: Windham tubing switches to past tense, prices_read is validated (rollover rehearsal 12-15)", async () => {
  const { findPastPlannedOpenings } = await import("./content-freshness.mjs");
  const data = resortData();
  const at = (day) => resortPage("windham", data, day, null, new Date(`${day}T15:00:00Z`));
  assert.match(visible(at("2026-12-26")), /tubing park is now set to open Dec 30, tentatively/);
  for (const day of ["2026-12-31", "2027-01-02"]) {
    assert.match(visible(at(day)), /tubing park was set to open Dec 30, tentatively \(read Dec 26\)/);
    assert.deepEqual(findPastPlannedOpenings(at(day), { now: new Date(`${day}T12:00:00Z`) }), []);
  }
  assert.ok(validateResort({ ...data.resorts.windham, prices_read: "2026-01-01" }).some((x) => /prices_read/.test(x)));
  assert.ok(validateResort({ ...data.resorts.windham, backup: [{ text: "x" }] }).some((x) => /backup/.test(x)));
});

test("the kids table never says Not listed beside a ticket or lesson price the same page shows (design and persona P2 12-15)", () => {
  const data = resortData();
  const row = (slug, label) => visible(resortPage(slug, data, "2026-12-15").match(/ski-kids-table[\s\S]*?<\/table>/)[0].split("<tr>").find((r) => r.includes(`scope="row">${label}`)));
  for (const [slug, label, price] of [["jay-peak", "Lessons", "from $219"], ["jay-peak", "Kids&#39; tickets", "$102"], ["mt-bachelor", "Lessons", "from $199"], ["timberline", "Kids&#39; tickets", "6 and under free"], ["snowbird", "Kids&#39; tickets", "from $117"], ["wolf-creek", "Lessons", "from $119"]]) {
    assert.ok(row(slug, label).includes(price), `${slug} ${label}: ${row(slug, label)}`);
  }
});

test("a count the resort's page prints shows once its known total is on file; a count that fails the checks is never called 'no count in 7 days' (Stevens Pass, live defect 12-15)", () => {
  const data = resortData();
  const at = (slug, live, d = data, today = "2026-12-15") => visible(resortPage(slug, d, today, null, new Date(`${today}T22:00:00Z`), { resorts: { [slug]: live } }));
  const read = { read_at: "2026-12-15T18:35:03Z", read_et: { date: "2026-12-15", time: "13:35" } };
  assert.match(at("stevens-pass", { ...read, lifts: [3, 14], trails: [4, 49] }), /3 of 14 lifts open[\s\S]*Posted lift hours: 9am to 4pm/);
  assert.match(at("killington", { ...read, lifts: [6, 19], trails: [20, 155] }), /6 of 19 lifts open/);
  // Windham's own pages now print 9 lifts and 54 trails (read Dec 15), so opening-day counts are not dropped.
  assert.match(at("windham", { read_at: "2026-12-20T18:35:03Z", read_et: { date: "2026-12-20", time: "13:35" }, lifts: [4, 9], trails: [12, 54] }, data, "2026-12-20"), /4 of 9 lifts open/);
  // A partial list (3 of 5) is withheld; with S8 (D95) no box asks the question, one line links the resort's page.
  const partial = at("stevens-pass", { ...read, lifts: [3, 5] });
  assert.match(partial, /Open lifts today:\s+see Stevens Pass/);
  assert.doesNotMatch(partial, /3 of 5|in 7 days/);
  const older = at("stevens-pass", { ...read, lifts: [3, 14] }, data, "2026-12-18");
  // S8: a 3-day-old count doesn't lead; the line links the resort's page.
  assert.match(older, /Open lifts today:\s+see Stevens Pass/);
  // A page that printed no count, or turned the reader away, never reads as a count we had (integrity P2 12-15).
  for (const live of [read, { ...read, kind: "denied" }]) {
    const none = at("stevens-pass", live, data, "2026-12-18");
    assert.match(none, /Open lifts today:\s+see Stevens Pass/);
    assert.doesNotMatch(none, /Last count read|Posted lift hours/);
  }
  assert.doesNotMatch(older, /lifts open|in 7 days/);
});

test("dated table rows, ticket lines and prices leave on their day (persona P2 12-19)", () => {
  const data = resortData();
  const page = (slug, day) => visible(resortPage(slug, data, day, null, new Date(`${day}T18:00:00Z`), { resorts: {} }));
  assert.match(page("killington", "2027-01-02"), /Dec 28 to Jan 2: kid \$23, adult \$27; opening day not confirmed/);
  assert.doesNotMatch(page("killington", "2027-01-03"), /kid \$23, adult \$27/);
  assert.match(page("deer-valley", "2027-01-02"), /\$470 to Jan 2 \(holiday dates\)/);
  assert.doesNotMatch(page("deer-valley", "2027-01-03"), /\$470 to Jan 2 \(holiday dates\)/);
  assert.match(page("jay-peak", "2026-12-24"), /\$369 plus tax, if you buy by Dec 24/);
  assert.doesNotMatch(page("jay-peak", "2026-12-25"), /\$369/);
  assert.doesNotMatch(page("deer-valley", "2027-01-26"), /\$\d/, "a table row never outlives the 30-day price limit"); // prices_read Dec 26 (was Dec 19 -> Jan 19)
});

test("SC3: NOAA's last-24-hours line shows only where the resort gave no number today, is labelled, and expires", async () => {
  const { observedLine } = await import("./page-generation/resort-conditions-page.mjs");
  const at = new Date("2026-12-19T19:00:00Z"), r = { name: "Okemo" };
  const obs = (over = {}) => ({ snow_24h_in: 19.5, period_end: "2026-12-19T12:00:00+00:00", fetched_at: "2026-12-19T18:05:00Z", source_url: "https://www.nohrsc.noaa.gov/snowfall/", ...over });
  assert.match(visible(observedLine(obs(), r, at)).replace(/\s+/g, " "), /Already fallen:\s+about 20 in\.\s+in the 24 hours to 7:00am ET Dec\s19 \( ?NOAA\sestimate ?\)\./);
  assert.match(observedLine(obs({ snow_24h_in: 0.05 }), r, at), /no new snow/);
  assert.match(visible(observedLine(obs({ snow_24h_in: 0.4 }), r, at)), /under 1 in\.\s+in the 24/);
  for (const bad of [{ snow_24h_in: "3" }, { snow_24h_in: -1 }, { source_url: "https://example.com/" }, { period_end: "soon" }, { period_end: "2026-12-19T03:00:00Z" }, { period_end: "2026-12-20T03:00:00Z" }]) assert.equal(observedLine(obs(bad), r, at), "", JSON.stringify(bad));
  assert.equal(observedLine(null, r, at), "");
  const forecast = { snow_next24_in: 0, snow_next72_in: 0, fetched_at: "2026-12-19T18:00:00Z", source_url: "https://forecast.weather.gov/MapClick.php?lat=1&lon=2" };
  const f = feed({ publish: false, forecast, observed_snow: obs() });
  const status = (live) => ({ resorts: { okemo: { read_et: { date: "2026-12-19", time: "13:41" }, read_at: "2026-12-19T18:41:00Z", ...live } } });
  const card = (live, today = "2026-12-19") => visible(drawnRead("okemo", resortData(), today, f, at, status(live)).card).replace(/\s+/g, " ");
  assert.match(card({}), /About 20 in\. fell in the last 24 hours/);
  assert.match(card({ base: [30] }), /About 20 in\. fell[\s\S]*own report: snow depth 30 in\./);
  const own = card({ new_24: 18, base: [30] });
  assert.match(own, /own report: 18 in\. past 24 h · snow depth 30 in\./);
  assert.doesNotMatch(own, /20 in\./);
  const zero = card({ new_24: 0, base: [30] });
  assert.match(zero, /About 20 in\.[\s\S]*own report: snow depth 30 in\./);
  assert.doesNotMatch(zero, /0 in\. past 24 h/, "a resort's 0 never hides NOAA's line");
  const yesterday = card({ new_24: 1, base: [30] }, "2026-12-20");
  assert.match(yesterday, /About 20 in\./);
  assert.doesNotMatch(yesterday, /1 in\. past 24 h/);
  assert.match(yesterday, /own report: snow depth 30 in\. \(read yesterday 1:41pm ET Dec 19\)/, "a day-old read says so");
  // S1b (R6): a resort that lists summit and mid-mountain numbers is shown per spot, and its new snow hides NOAA's line.
  const spots = card({ new_24_at: { summit: 7, mid: 9 }, new_48: 16, base_at: { mid: 43 } });
  assert.match(spots, /own report: 7 in\. summit, 9 in\. mid-mountain past 24 h · 16 in\. past 48 h · snow depth 43 in\. mid-mountain/);
  assert.doesNotMatch(spots, /20 in\./);
  // Deploy red 12-30: Tamarack's 24 h and 48 h spots matched, and two copies made the no-JS tile 32 words.
  const twice = card({ new_24_at: { summit: 2, mid: 3 }, new_48_at: { summit: 2, mid: 3 } });
  assert.match(twice, /own report: 2 in\. summit, 3 in\. mid-mountain past 24 and 48 h \(read/);
  assert.doesNotMatch(twice, /past 48 h/);
  assert.match(card({ new_24_at: { summit: 0, mid: 0 }, base: [30] }), /About 20 in\.[\s\S]*own report: snow depth 30 in\./, "spots of 0 give way to NOAA");
  // S2 (D84, 12-29): the built page carries the same line while it is current at build time.
  assert.match(visible(resortPage("okemo", resortData(), "2026-12-19", f, at)).replace(/\s+/g, " "), /About 20 in\. fell in the last 24 hours/);
  {
    // An observed-only page (no cam read, no forecast) is still redrawn, so the build's NOAA line ages out with the fetch failing.
    const vm = await import("node:vm");
    const page = resortPage("okemo", resortData(), "2026-12-19", feed({ publish: false, observed_snow: obs() }), at);
    assert.match(page, /&quot;observed&quot;/, "the page config carries the NOAA line");
    const config = page.match(/data-cam-read="([^"]+)"/)[1].replaceAll("&quot;", '"').replaceAll("&#39;", "'").replaceAll("&lt;", "<").replaceAll("&gt;", ">").replaceAll("&amp;", "&");
    const box = { outerHTML: "unchanged" };
    const T = at.getTime() + 20 * 3600e3;
    vm.runInNewContext(clientScript(), { document: { hidden: false, querySelector: () => ({ dataset: { camRead: config } }), getElementById: (id) => (id === "ski-answer" ? box : {}) },
      fetch: () => Promise.reject(new Error("offline")), setInterval: () => 0, setTimeout: () => 0, clearTimeout: () => {},
      Date: class extends Date { constructor(...a) { super(...(a.length ? a : [T])); } static now() { return T; } }, JSON, Set, Map, Number, String, Object, Math, Array, Error });
    assert.notEqual(box.outerHTML, "unchanged", "observed-only page is redrawn");
    assert.doesNotMatch(visible(box.outerHTML), /Already fallen|NOAA\s+estimate/, "20 hours later the NOAA line is gone");
  }
  // R10 (12-29): 3 in. or more in NOAA's shown line heads the snow tile, the forecast second; a cam "Light" it contradicts is left out.
  const camFeed = (o, fresh = "light") => feed({ publish: true, status: "Looks good", read_at: "2026-12-19T18:30:00Z", cams_used: 2, cams_total: 2, fields: { snow_cover: { value: "good", conf: 0.99 }, fresh_snow: { value: fresh, conf: 0.99 } }, forecast, observed_snow: o });
  const big = (o, live = {}, fresh) => visible(drawnRead("okemo", resortData(), "2026-12-19", camFeed(o, fresh), at, status(live)).card).replace(/\s+/g, " ");
  const head = big(obs());
  assert.match(head, /New snow\? About 20 in\. fell in the last 24 hours In the 24 hours to 7:00am ET Dec\s19 \( ?NOAA\sestimate ?\)\. Coming next: no new snow in the forecast for the next 3 days/);
  assert.doesNotMatch(head, /New snow coming\?|Already fallen/);
  assert.doesNotMatch(head, /New snow Light/, "the cam's Light is hidden beside 20 in.");
  assert.match(head, /Snow cover Good/);
  assert.match(big(obs(), {}, "heavy"), /New snow Heavy/, "a cam that agrees stays");
  const small = big(obs({ snow_24h_in: 2.4 }));
  assert.match(small, /New snow coming\? None in the next 3 days[\s\S]*Already fallen: about 2 in\./);
  assert.match(small, /New snow Light/);
  assert.match(big(obs({ snow_24h_in: 2.6 })), /About 3 in\. fell in the last 24 hours/);
  const deep = visible(drawnRead("okemo", resortData(), "2026-12-19", feed({ publish: false, forecast: { ...forecast, snow_next24_in: 27.3, snow_next72_in: 91 }, observed_snow: obs({ snow_24h_in: 4 }) }), at, status({})).card).replace(/\s+/g, " ");
  assert.match(deep, /About 4 in\. fell in the last 24 hours, about 27 in\. due in the next 24 [\s\S]*Coming next: about 27 in\. in the next 24 hours, about 91 in\. over the next 3 days/, "a bigger forecast shares the headline");
  // R11 (12-29): before fetched_at is 6 hours past period_end (or with none), the number is only an early estimate below.
  for (const first of [obs({ fetched_at: "2026-12-19T14:20:00Z" }), obs({ fetched_at: undefined }), obs({ fetched_at: "2026-12-19T17:59:00Z" })]) {
    const early = big(first);
    assert.match(early, /New snow\? Fresh snow overnight In the 24 hours to 7:00am ET Dec\s19 \(early NOAA\sestimate ?: about 20 in\., often revised\)\. Coming next:/);
    assert.doesNotMatch(early, /About 20 in\. fell|Already fallen/, "no first-issue number in the headline");
    assert.match(early, /New snow Light/, "an early number never hides the cam's word");
  }
  // DR6 (snowcam 45c36c2): `settled`, else `issued_at`, decides; a late refetch of an unrevised first issue stays early.
  const settledLine = (o) => visible(observedLine(obs(o), r, at)).replace(/\s+/g, " ");
  assert.match(settledLine({ settled: false, issued_at: "2026-12-19T14:00:00Z", fetched_at: "2026-12-19T18:05:00Z" }), /early NOAA\sestimate ?: about 20 in\./, "settled false wins over a late fetched_at");
  assert.match(settledLine({ settled: true, issued_at: "2026-12-19T18:01:00Z", fetched_at: "2026-12-19T18:05:00Z" }), /Already fallen: about 20 in\./, "settled true: the number");
  assert.match(settledLine({ issued_at: "2026-12-19T14:00:00Z", fetched_at: "2026-12-19T18:05:00Z" }), /early NOAA/, "no settled: issued_at, not fetched_at");
  assert.match(settledLine({ issued_at: "2026-12-19T18:00:00Z", fetched_at: "2026-12-19T18:05:00Z" }), /Already fallen: about 20 in\./, "issued 6 h after period_end: settled");
  assert.match(settledLine({ settled: false, issued_at: "2026-12-19T18:01:00Z" }), /early NOAA/, "settled false wins over a late issued_at");
  assert.match(settledLine({ settled: true, issued_at: "2026-12-19T13:00:00Z" }), /early NOAA/, "settled true still needs the 6 h gap");
  assert.match(settledLine({ settled: "true", issued_at: "2026-12-19T14:00:00Z" }), /early NOAA/, "a non-boolean settled is ignored");
  assert.match(settledLine({ issued_at: "garbage", fetched_at: "2026-12-19T18:05:00Z" }), /early NOAA/, "an unreadable issued_at stays early");
  assert.match(visible(observedLine(obs({ fetched_at: "2026-12-19T14:20:00Z" }), r, at)).replace(/\s+/g, " "), /Already fallen: fresh snow in the 24 hours to 7:00am ET Dec\s19 \(early NOAA\sestimate ?: about 20 in\., often revised\)\./);
  assert.match(visible(observedLine(obs({ snow_24h_in: 0.4, fetched_at: undefined }), r, at)), /under 1 in\.\s+in the 24 hours[\s\S]*early\s+NOAA\sestimate ?, often revised/);
  assert.match(visible(observedLine(obs({ snow_24h_in: 0, fetched_at: undefined }), r, at)), /no new snow in the 24 hours[\s\S]*early\s+NOAA\sestimate ?, often revised/);
  const evening = visible(drawnRead("okemo", resortData(), "2026-12-20", camFeed(obs({ period_end: "2026-12-20T00:00:00Z", fetched_at: "2026-12-20T01:00:00Z" })), new Date("2026-12-20T02:00:00Z"), status({})).card).replace(/\s+/g, " ");
  assert.match(evening, /Fresh snow in the last 24 hours In the 24 hours to 7:00pm ET Dec\s19/, "a 7pm period is not 'overnight'");
  const earlyDeep = visible(drawnRead("okemo", resortData(), "2026-12-19", feed({ publish: false, forecast: { ...forecast, snow_next24_in: 27.3, snow_next72_in: 91 }, observed_snow: obs({ snow_24h_in: 4, fetched_at: undefined }) }), at, status({})).card).replace(/\s+/g, " ");
  assert.match(earlyDeep, /Fresh snow overnight, about 27 in\. due in the next 24 /);
  assert.match(big(obs({ fetched_at: "2026-12-19T14:20:00Z" }), { new_24: 18 }), /own report: 18 in\. past 24 h/, "the resort's own number still leads");
  const ownNum = big(obs(), { new_24: 18 });
  assert.match(ownNum, /New snow coming\?/, "the resort's own number keeps the usual tile");
  assert.match(ownNum, /New snow Light/);
});

test("SC4: after dark the cam tile shows the day's last look with its own time, never as live, and drops it after 20 hours", () => {
  const dark = [{ name: "Summit", read_at: null, no_read: "dark" }];
  const field = (value, read_at = "2026-12-19T21:22:32+00:00", conf = 0.99) => ({ value, conf, read_at });
  const last = (fields) => ({ read_at: "2026-12-19T21:22:32+00:00", fields });
  const all = last({ snow_cover: field("good"), snowmaking: field("on"), fresh_snow: field("none", "2026-12-19T16:22:40+00:00"), visibility: field("clear") });
  const night = (over = {}) => feed({ status: "No read", line: "Okemo: no clear view right now (dark).", read_at: "2026-12-20T07:20:05Z", cams_used: 0, fields: {}, stake_inches: null, cams: dark, last_read: all, ...over }, "2026-12-20T07:20:33Z");
  const at = new Date("2026-12-20T08:00:00Z");
  const card = (f, when = at, slug = "okemo") => visible(drawnRead(slug, resortData(), "2026-12-20", f, when).card).replace(/\s+/g, " ");
  const shown = card(night());
  assert.match(shown, /Last daylight look at the cams Sat, Dec\s19 at 4:22pm ET Snow cover Good New snow, 11:22am None Snow guns Running Not live\. It's too dark for the cams now; we look again in daylight\./);
  assert.doesNotMatch(shown, /Visibility|No cam read right now|What our webcam check shows/, "only the three fields that hold over a day");
  assert.match(card(night({ cams: [{ name: "Summit", no_read: "fog" }] })), /Last clear look at the cams[\s\S]*The cams give no clear picture now/);
  assert.match(card(night({ cams: [...dark, { name: "Snow Stake", no_read: "not read yet" }] })), /too dark for the cams/, "a cam never read does not hide that it is dark");
  // Each value expires on its own clock; with none left the tile says no read.
  const late = card(night({ read_at: "2026-12-20T13:20:00Z" }), new Date("2026-12-20T13:30:00Z"));
  assert.match(late, /Snow cover Good/);
  assert.doesNotMatch(late, /New snow, 11:22am/);
  assert.match(card(night({ read_at: "2026-12-20T17:30:00Z" }), new Date("2026-12-20T17:40:00Z")), /No cam read right now/);
  for (const bad of [null, {}, last({}), last({ snow_cover: field("good", undefined, 0.5) }), last({ snow_cover: { value: "good", conf: 0.9 } }), last({ snow_cover: field("icy") }), last({ snow_cover: field("good", "2026-12-20T09:00:00Z") })])
    assert.match(card(night({ last_read: bad })), /No cam read right now/, JSON.stringify(bad));
  // A stalled feed never says what the cams show "now": it names its last check (integrity P2 12-20).
  for (const t of ["2026-12-20T09:30:00Z", "2026-12-20T15:00:00Z"]) {
    const old = card(night(), new Date(t));
    assert.match(old, /Not live\. Our last check \(2:20am ET\) was too dark; watch the live cams\./, t);
    assert.doesNotMatch(old, / now[;.]/, t);
  }
  assert.match(card(night({ last_read: last({ snow_cover: field("good"), fresh_snow: field("light", "2026-12-20T04:30:00Z"), snowmaking: field("on", "2026-12-20T05:10:00Z") }) })), /Sun, Dec\s20 at 12:10am ET Snow cover, Sat, Dec 19 at 4:22pm ET Good/, "a value from another day names its day");
  assert.doesNotMatch(card(night({ stake_inches: 4 })), /Last (daylight|clear) look/, "a live stake wins");
  assert.doesNotMatch(card(night({ fields: { snow_cover: { value: "thin", conf: 0.9 } } })), /Last (daylight|clear) look/, "a live value wins");
  assert.match(resortPage("okemo", resortData(), "2026-12-20", night(), new Date("2026-12-20T15:00:00Z")), /&quot;last_read&quot;/, "handed to the script while any value still stands");
  // DR7 (snowcam 7b279c9): a look taken after local sunset is never called "daylight".
  const twilight = (over = {}) => last({ snow_cover: field("good"), snowmaking: { ...field("on", "2026-12-19T21:40:00+00:00"), after_sunset: true }, ...over });
  const tw = card(night({ last_read: { ...twilight(), read_at: "2026-12-19T21:40:00+00:00", after_sunset: true } }));
  assert.match(tw, /Last look at the cams Sat, Dec\s19 at 4:40pm ET Snow cover, 4:22pm Good Snow guns Running Not live\. It's too dark/);
  assert.doesNotMatch(tw, /daylight look/);
  assert.match(card(night({ last_read: { ...last({ snow_cover: field("good") }), after_sunset: true } })), /Last look at the cams/, "the block flag counts when it is the shown read");
  assert.match(card(night({ last_read: { ...last({ snow_cover: field("good") }), read_at: "2026-12-19T22:10:00+00:00", after_sunset: true } })), /Last daylight look/, "a block flag for a value not shown does not count");
  assert.match(card(night({ last_read: { ...twilight(), after_sunset: true }, cams: [{ name: "Summit", no_read: "fog" }] })), /Last clear look at the cams/, "fog keeps 'clear'");
  assert.match(card(night({ last_read: last({ snow_cover: { ...field("good"), after_sunset: "true" } }) })), /Last look at the cams/, "a malformed flag never reads as daylight");
  // The twilight value has expired (20 h), so the older pre-sunset value is the newest shown and decides the heading.
  const older = last({ snow_cover: field("good", "2026-12-19T21:00:00+00:00"), snowmaking: { ...field("on", "2026-12-19T12:00:00+00:00"), after_sunset: true } });
  assert.match(card(night({ last_read: older, read_at: "2026-12-20T08:20:00Z" }), new Date("2026-12-20T08:30:00Z")), /Last daylight look at the cams/);
  assert.doesNotMatch(card(night({ publish: false })), /Last daylight look/, "an unpublished resort shows none");
  assert.doesNotMatch(card(feed({ last_read: all, read_at: "2026-12-20T07:20:05Z" })), /Last daylight look/, "a live read always wins");
  const html = resortPage("okemo", resortData(), "2026-12-20", night(), at);
  assert.doesNotMatch(visible(html), /Last daylight look|Snow cover Good/, "never in the static HTML");
  assert.match(html, /&quot;last_read&quot;/, "the page script has it");
});

test("SC4 page script: an open page goes from a live read to the night's last look, and a failed fetch never invents one", async () => {
  const vm = await import("node:vm");
  const unescape = (v) => v.replaceAll("&quot;", '"').replaceAll("&#39;", "'").replaceAll("&lt;", "<").replaceAll("&gt;", ">").replaceAll("&amp;", "&");
  const built = resortPage("okemo", resortData(), "2026-12-19", feed(), now);
  const config = unescape(built.match(/data-cam-read="([^"]+)"/)[1]);
  const open = async (respond) => {
    const card = { outerHTML: "unchanged" }, table = { innerHTML: "unchanged" }, timers = [];
    let t = now.getTime();
    vm.runInNewContext(clientScript(), { document: { hidden: false, querySelector: () => ({ dataset: { camRead: config } }), getElementById: (id) => (id === "ski-answer" ? card : id === "ski-days" ? {} : table) },
      fetch: async () => respond(), setInterval: (fn, ms) => timers.push([fn, ms]),
      Date: class extends Date { constructor(...a) { super(...(a.length ? a : [t])); } static now() { return t; } }, JSON, Set, Map, Number, String, Object, Error });
    const settle = async () => { for (let i = 0; i < 4; i++) await new Promise((res) => setImmediate(res)); };
    await settle();
    return { card, at: async (iso, ms) => { t = new Date(iso).getTime(); timers.find(([, m]) => m === ms)[0](); await settle(); } };
  };
  let body = feed();
  const live = await open(() => { if (!body) throw new Error("offline"); return { ok: true, text: async () => JSON.stringify(body) }; });
  assert.match(live.card.outerHTML, /What our webcam check shows/);
  body = feed({ status: "No read", read_at: "2026-12-19T23:20:00Z", cams_used: 0, fields: {}, stake_inches: null, cams: [{ name: "Summit", no_read: "dark" }],
    last_read: { read_at: "2026-12-19T21:22:32Z", fields: { snow_cover: { value: "good", conf: 0.99, read_at: "2026-12-19T21:22:32Z" } } } }, "2026-12-19T23:21:00Z");
  await live.at("2026-12-19T23:30:00Z", 60 * 60000);
  assert.match(live.card.outerHTML, /Last daylight look at the cams/);
  body = null;
  await live.at("2026-12-20T17:40:00Z", 60000);
  assert.match(live.card.outerHTML, /No cam read right now/, "gone 20 hours after the look");
  const offline = await open(() => { throw new Error("offline"); });
  await offline.at("2026-12-19T23:30:00Z", 60000);
  assert.doesNotMatch(offline.card.outerHTML, /Last daylight look/);
  assert.match(offline.card.outerHTML, /No cam read right now/);
});

test("SC6 ski-day outlook: rain and coldest day lead, past days and old forecasts drop, malformed days never show", async () => {
  const vm = await import("node:vm");
  const { skiDays, skiDaysHtml, forecastHtml } = await import("./page-generation/resort-conditions-page.mjs");
  const day = (date, over = {}) => ({ date, temp_high_f: 35, temp_low_f: 31, wind_chill_low_f: 18, wind_max_mph: 9, precip_chance_pct: 5, ...over });
  const fc = (over = {}) => ({ snow_next24_in: 0, snow_next72_in: 0, precip_chance_next24_pct: 6, fetched_at: "2026-12-21T13:26:00Z", source_url: "https://forecast.weather.gov/MapClick.php?lat=42.2&lon=-74.2", elev_ft: 2159, days_basis: "long note",
    days: [day("2026-12-21"), day("2026-12-22", { temp_high_f: -11, temp_low_f: -13, wind_chill_low_f: -39, precip_chance_pct: 71, precip: ["snow"], gust_max_mph: 43 }),
      day("2026-12-23", { precip_chance_pct: 49, precip: ["rain"], gust_max_mph: 21 }), day("2026-12-24", { temp_high_f: 56, temp_low_f: 54, wind_chill_low_f: 54, precip_chance_pct: 100, precip: ["rain"] })], ...over });
  const r = { name: "Okemo" }, at = new Date("2026-12-21T14:00:00Z");
  const txt = (h) => visible(h.replace(/<\/(td|th|li)>/g, " $&")).replace(/[\s\u00a0]+/g, " ");
  const t = txt(skiDaysHtml(fc(), r, at));
  assert.match(t, /Rain likely: Thu, Dec 24 \(100%\)\. Rain possible: Wed, Dec 23 \(49%\)\./, "a 49% chance is not called likely");
  assert.match(t, /Coldest: Tue, Dec 22, when wind can make it feel like \u221239\u00b0F\./);
  assert.match(t, /Forecast for 9am to 4pm at about 2,159 ft/);
  assert.match(t, /Today Dec 21 31\u00b0 to 35\u00b0 18\u00b0 5%/);
  assert.match(t, /Tue Dec 22 \u221213\u00b0 to \u221211\u00b0 \u221239\u00b0 Snow 71% ?gusts 43 mph/);
  assert.doesNotMatch(t, /gusts 21/);
  assert.match(t, /read 8:26am ET Dec 21/);
  assert.doesNotMatch(t, /frostbite|safe|dangerous/i);
  assert.match(txt(skiDaysHtml(fc({ days: fc().days.slice(0, 3) }), r, at)), /Rain possible: Wed, Dec 23 \(49%\)\./);
  assert.match(txt(skiDaysHtml(fc({ days: fc().days.slice(0, 2) }), r, at)), /No rain in the forecast for ski hours through Tue, Dec 22\./);
  // The percent covers any precipitation, so a rain-or-snow day is never "Rain likely"; unknowns never read as "No rain" (integrity P2 12-21).
  const mixed = fc({ days: [day("2026-12-22"), day("2026-12-23", { precip_chance_pct: 69, precip: ["rain", "snow"] })] });
  assert.match(txt(skiDaysHtml(mixed, r, at)), /Rain possible: Wed, Dec 23 \(rain or snow, 69%\)\./);
  assert.doesNotMatch(skiDaysHtml(mixed, r, at) + forecastHtml(mixed, r, at), /Rain likely|ski-day-rain/);
  const bare = (over) => txt(skiDaysHtml(fc({ days: [day("2026-12-22"), day("2026-12-23", { precip_chance_pct: undefined, ...over })] }), r, at));
  assert.match(bare({ precip: ["rain"] }), /Rain possible: Wed, Dec 23\./);
  assert.doesNotMatch(bare({}), /No rain/);
  assert.doesNotMatch(txt(skiDaysHtml(fc({ days: [day("2026-12-22"), day("2026-12-24")] }), r, at)), /No rain/, "a missing day in between");
  // The visitor's clock: today goes at 4 pm at the resort, a past day always, everything 12 hours after the fetch.
  const evening = fc({ fetched_at: "2026-12-21T18:00:00Z" });
  assert.equal(skiDays(evening, r, new Date("2026-12-21T20:59:00Z"))[0].date, "2026-12-21");
  assert.equal(skiDays(evening, r, new Date("2026-12-21T21:00:00Z"))[0].date, "2026-12-22");
  assert.equal(skiDays(evening, { ...r, tz: "America/Los_Angeles" }, new Date("2026-12-21T21:00:00Z"))[0].date, "2026-12-21");
  assert.equal(skiDaysHtml(fc(), r, new Date("2026-12-22T01:30:00Z")), "");
  assert.equal(skiDaysHtml(fc({ source_url: "https://example.com/" }), r, at), "");
  assert.equal(skiDaysHtml(fc({ days: undefined }), r, at), "");
  assert.deepEqual(skiDays(fc({ days: [day("2026-12-22", { wind_chill_low_f: 40 }), day("2026-12-23", { temp_high_f: "35" }), day("bad"), null] }), r, at), []);
  // The answer tile points to it, and only when there is something to point to.
  assert.match(txt(forecastHtml(fc(), r, at)), /Rain likely Thu, Dec 24\. Can feel like \u221239\u00b0F Tue, Dec 22\. See each day\u2019s weather ?\./);
  assert.match(forecastHtml(fc(), r, at), /href="#ski-days"/);
  assert.doesNotMatch(forecastHtml(fc({ days: [] }), r, at), /#ski-days/);
  // S2 (D84, 12-29): the built page holds the section as of the build; the script redraws it once on open, then does not
  // rewrite it while nothing changed. A forecast over 12 hours old at build leaves the box empty.
  const f = feed({ publish: false, forecast: fc() });
  const html = resortPage("okemo", resortData(), "2026-12-21", f, at);
  assert.ok(html.includes(`<div id="ski-days">${drawnRead("okemo", resortData(), "2026-12-21", f, at).days}</div>`));
  assert.match(drawnRead("okemo", resortData(), "2026-12-21", f, at).days, /ski-days-title/);
  assert.match(resortPage("okemo", resortData(), "2026-12-21", f, new Date("2026-12-22T01:30:00Z")), /<div id="ski-days"><\/div>/);
  // Malformed totals with valid days: no forecast in the page config, so none in the built table either (integrity P2 12-29).
  assert.match(resortPage("okemo", resortData(), "2026-12-21", feed({ publish: false, forecast: fc({ snow_next24_in: 6, snow_next72_in: 5 }) }), at), /<div id="ski-days"><\/div>/);
  assert.doesNotMatch(html, /days_basis|wind_max_mph/);
  const config = html.match(/data-cam-read="([^"]+)"/)[1].replaceAll("&quot;", '"').replaceAll("&#39;", "'").replaceAll("&lt;", "<").replaceAll("&gt;", ">").replaceAll("&amp;", "&");
  let writes = 0, body = "", tick = null;
  const box = { set innerHTML(v) { writes += 1; body = v; } };
  let clock = at.getTime();
  vm.runInNewContext(clientScript(), { document: { querySelector: () => ({ dataset: { camRead: config } }), getElementById: (id) => (id === "ski-days" ? box : { outerHTML: "", innerHTML: "" }) },
    fetch: () => Promise.reject(new Error("offline")), setInterval: (fn, ms) => { if (ms === 60000) tick = fn; }, setTimeout: () => 0, clearTimeout: () => {}, AbortController,
    Date: class extends Date { constructor(...a) { super(...(a.length ? a : [clock])); } static now() { return clock; } }, JSON, Set, Map, Number, String, Object, Math, Array });
  assert.equal(body, drawnRead("okemo", resortData(), "2026-12-21", f, at).days);
  tick();
  assert.equal(writes, 1);
  clock += 13 * 3600e3;
  tick();
  assert.equal(body, "", "12 hours after the fetch the open page drops it");
});

test("SC6 ski hub outlook: rain and cold by region, script only, never from an old or half-missing feed", async () => {
  const vm = await import("node:vm");
  const { hubOutlook, hubConfig, hubClientScript, resortHub } = await import("./page-generation/resort-conditions-page.mjs");
  const at = new Date("2026-12-21T14:00:00Z");
  const day = (date, over = {}) => ({ date, temp_high_f: 35, temp_low_f: 31, wind_chill_low_f: 18, precip_chance_pct: 5, ...over });
  const rain = (pc, precip = ["rain"]) => ({ precip_chance_pct: pc, precip });
  const fc = (...days) => ({ fetched_at: "2026-12-21T13:26:00Z", source_url: "https://forecast.weather.gov/MapClick.php?lat=42.2&lon=-74.2", days });
  const r = (slug, region, f, over = {}) => ({ slug, name: slug, region, feed_key: slug, f, ...over });
  const list = [
    r("a", "Northeast", fc(day("2026-12-23"), day("2026-12-24", rain(100)))),
    r("b", "Northeast", fc(day("2026-12-23", rain(49)), day("2026-12-24", rain(69, ["rain", "snow"])))),
    r("c", "Rockies", fc(day("2026-12-23", { wind_chill_low_f: -39 }), day("2026-12-24")), { tz: "America/Denver" }),
  ];
  const txt = (h) => visible(h.replace(/<\/(td|th|li|span)>/g, " $&")).replace(/[\s\u00a0]+/g, " ").replace(/ ([.,:;])/g, "$1").trim();
  const o = hubOutlook(list, at);
  assert.equal(txt(o.lead), "Rain likely: Thu, Dec 24 (Christmas Eve) at 1 of 3 resorts, Northeast.");
  assert.equal(txt(o.points), "Rain possible: Wed, Dec 23 at 1, Northeast. Coldest: it can feel like \u221239\u00b0F at c Wed, Dec 23.", "a day with possible rain is never listed as dry");
  assert.match(txt(o.rows), /Northeast Thu 24: 1 of 2 Possible: Wed 23 \(1\), Thu 24 \(1\) 18\u00b0F/, "a mix or a 49% chance is only possible");
  assert.match(txt(o.rows), /Rockies None likely \u221239\u00b0F/);
  assert.equal(txt(o.resorts.a), "Rain likely Thu 24");
  assert.equal(txt(o.resorts.b), "Rain possible Wed 23, Thu 24");
  assert.equal(txt(o.resorts.c), "No rain through Thu 24 \u00b7 can feel like \u221239\u00b0F Wed 23");
  assert.equal(txt(hubOutlook([{ ...list[0], f: fc(day("2026-12-23", rain(49)), day("2026-12-24", rain(100))) }], at).resorts.a), "Rain likely Thu 24; possible Wed 23");
  assert.equal(hubOutlook(list, new Date("2026-12-22T01:30:00Z")), null, "12 hours after the fetch");
  assert.equal(hubOutlook([list[0], { ...list[1], f: undefined }, { ...list[2], f: undefined }], at), null, "under half the resorts");
  // A mostly dry region says so once; a resort without a full forecast there says that, never nothing.
  const c = (slug, f) => r(slug, "Rockies", f, { tz: "America/Denver" });
  const gap = fc(day("2026-12-22"), day("2026-12-24")), blank = fc(day("2026-12-23", { precip_chance_pct: undefined }), day("2026-12-24"));
  const dry = hubOutlook([list[2], c("d", fc(day("2026-12-23"), day("2026-12-24"))), c("g", fc(day("2026-12-23"), day("2026-12-24"))), c("u", blank), c("m", undefined)], at);
  assert.match(txt(dry.regions.Rockies), /^No rain in the forecast through Thu, Dec 24, unless/);
  assert.equal(dry.resorts.d, "");
  assert.equal(txt(dry.resorts.c), "Can feel like \u221239\u00b0F Wed 23");
  assert.equal(dry.resorts.u, "Forecast incomplete");
  assert.equal(dry.resorts.m, "No current forecast");
  assert.equal(dry.missing, 1);
  for (const f of [gap, blank]) {
    const x = hubOutlook([c("d", f)], at);
    assert.match(txt(x.rows), /Forecast incomplete/);
    assert.doesNotMatch(txt(x.lead + x.points + x.rows + x.resorts.d), /[Nn]o rain|None likely/, "a missing day or chance never reads as dry");
  }
  // 5pm in the East: today is over there but not on the West Coast, so its rain still blocks "no rain likely" (integrity P2 12-21).
  const five = new Date("2026-12-21T22:00:00Z"), later = (f) => ({ ...f, fetched_at: "2026-12-21T20:00:00Z" });
  const west = r("w", "Pacific Northwest", later(fc(day("2026-12-21", rain(90)), day("2026-12-22"), day("2026-12-23"))), { tz: "America/Los_Angeles" });
  const pm = hubOutlook([west, r("a", "Northeast", later(fc(day("2026-12-21"), day("2026-12-22"), day("2026-12-23"))))], five);
  assert.match(txt(pm.lead), /^Rain likely: Mon, Dec 21 at 1 of 2 resorts, Pacific Northwest\.$/);
  assert.equal(hubOutlook([r("z", "Rockies", fc(day("2027-99-99"), day("2027-99-98")))], at), null, "an impossible date");
  // The built page never states a forecast; the script draws it and hides it once it is old.
  const f = { generated_at: "2026-12-21T13:30:00Z", resorts: Object.fromEntries(hubConfig().map((x) => [x.feed_key, { forecast: { ...fc(day("2026-12-23"), day("2026-12-24", rain(100))), basis: "long" } }])) };
  const html = resortHub(resortData(), "2026-12-21", f);
  assert.doesNotMatch(visible(html), /Rain likely:|Dec 24/);
  assert.match(html, /<div id="ski-rain"><\/div>/);
  assert.doesNotMatch(html, /&quot;basis&quot;/);
  assert.doesNotMatch(resortHub(resortData(), "2026-12-21"), /&quot;f&quot;:/, "the committed page holds no forecast");
  const config = html.match(/data-ski-outlook="([^"]+)"/)[1].replaceAll("&quot;", '"').replaceAll("&#39;", "'").replaceAll("&lt;", "<").replaceAll("&gt;", ">").replaceAll("&amp;", "&");
  const els = {}, el = (id) => (els[id] ??= { hidden: true, innerHTML: "", textContent: "" });
  const cell = { dataset: { skiRow: "okemo" }, innerHTML: "" };
  let clock = at.getTime(), tick = null, asked = 0;
  vm.runInNewContext(hubClientScript(), { document: { hidden: false, querySelector: () => ({ dataset: { skiOutlook: config, nws: "https://www.weather.gov/" } }), querySelectorAll: (q) => (q === "[data-ski-row]" ? [cell] : []), getElementById: el },
    fetch: async () => { asked += 1; throw new Error("offline"); }, setInterval: (fn, ms) => { if (ms === 60000) tick = fn; },
    Date: class extends Date { constructor(...a) { super(...(a.length ? a : [clock])); } static now() { return clock; } }, JSON, Set, Map, Number, String, Object, Math, Array });
  assert.match(txt(els["ski-rain"].innerHTML), /National Weather Service forecasts, read Dec 21 from 8:26am ET\. Each is for one spot on the mountain/);
  assert.match(txt(cell.innerHTML), /^Rain likely Thu 24$/);
  assert.equal(asked, 0, "a forecast under 3 hours old needs no request");
  clock += 13 * 3600e3;
  tick();
  assert.equal(els["ski-rain"].innerHTML, "");
  assert.equal(els["ski-rain-lead"].hidden, true);
  assert.equal(cell.innerHTML, "");
});

test("S4: the first 22 small mountains get webcam titles that promise only what the page shows (D84, reviews 12-29)", async () => {
  const { smallMountainTitle, titleFacts, SMALL_MOUNTAIN_TITLES } = await import("./page-generation/resort-conditions-page.mjs");
  assert.equal(SMALL_MOUNTAIN_TITLES.length, 22);
  assert.equal(smallMountainTitle("Holiday Valley", { snow: true, lifts: true }), "Holiday Valley Webcam Links, Snow Report & Lift Status");
  assert.equal(smallMountainTitle("Bromley", { snow: true }), "Bromley Webcam Links, Snow Report & Forecast");
  assert.equal(smallMountainTitle("Liberty", { lifts: true }), "Liberty Webcam Links, Snow Forecast & Lift Status");
  assert.equal(smallMountainTitle("Greek Peak", {}), "Greek Peak Webcam Links & Snow Forecast");
  for (const name of ["Jack Frost Big Boulder", "Hidden Valley PA", "Lutsen Mountains", "Windham Mountain"]) for (const snow of [true, false]) for (const lifts of [true, false]) {
    const t = smallMountainTitle(name, { snow, lifts });
    assert.ok([...t].length <= TITLE_MAX && !/Today|Open/.test(t), t);
  }
  // Facts: depth (not new snow alone, which a NOAA line hides) earns "Snow Report"; any dated count or own words, open or not, a "Lift Status".
  const tz = { tz: "America/New_York", lifts_total: 7, name: "X" };
  const at = (date, extra) => ({ ...tz, live: { read_at: `${date}T18:30:00Z`, read_et: { date, time: "13:30" }, ...extra } });
  assert.deepEqual(titleFacts(at("2026-12-28", { new_24: 0 }), "2026-12-29"), { snow: false, lifts: false });
  assert.deepEqual(titleFacts(at("2026-12-28", { base: [12], lifts: [0, 7] }), "2026-12-29"), { snow: true, lifts: true });
  assert.deepEqual(titleFacts(at("2026-12-26", { base: [12], lifts: [3, 7] }), "2026-12-29"), { snow: false, lifts: false });
  const { existsSync } = await import("node:fs");
  for (const slug of SMALL_MOUNTAIN_TITLES) assert.ok(existsSync(new URL(`../site/ski/${slug}-conditions.html`, import.meta.url)), slug);
});

// Ski R7 (D84): each resort page links its nearest city ski guide; Liberty's directions start from DC and Baltimore.
test("R7: city guide line and directions follow the guide that lists the resort, then its state", async () => {
  const { cityGuidesFor, cityGuideLine, SLUG_GATEWAYS } = await import("./page-generation/resort-conditions-page.mjs");
  const { gatewayLinks } = await import("./page-generation/resort-research.mjs");
  assert.deepEqual(cityGuidesFor("liberty", { town: "Fairfield, Pennsylvania" }), { listed: ["washington-dc"], near: [] });
  assert.match(cityGuideLine("liberty", { town: "Fairfield, Pennsylvania" }), /More hills near Washington, DC: <a href="\.\/skiing-near-washington-dc-with-kids\.html">/);
  assert.doesNotMatch(cityGuideLine("liberty", { town: "Fairfield, Pennsylvania" }), /new-york-city/);
  assert.match(cityGuideLine("wilmot", { town: "Wilmot, Wisconsin" }), /More hills near Chicago/);
  assert.match(cityGuideLine("brian-head", { town: "Brian Head, Utah" }), /More hills near Las Vegas/);
  assert.match(cityGuideLine("mount-sunapee", { town: "Newbury, New Hampshire" }), /Closer hills for a day trip: <a href="\.\/skiing-near-boston-with-kids\.html">/);
  assert.doesNotMatch(cityGuideLine("mount-sunapee", { town: "Newbury, New Hampshire" }), /new-york-city/);
  assert.match(cityGuideLine("killington", { town: "Killington, Vermont" }), /new-york-city-with-kids\.html">skiing near New York City with kids<\/a> or <a href="\.\/skiing-near-boston/);
  assert.equal(cityGuideLine("snowbird", { town: "Little Cottonwood Canyon, Utah", nyc_link: false }), "");
  assert.equal(cityGuideLine("lutsen-mountains", { town: "Lutsen, Minnesota" }), "");
  const dirs = gatewayLinks({ name: "Liberty", town: "Fairfield, Pennsylvania", gateways: SLUG_GATEWAYS.liberty });
  assert.match(dirs, /From Washington, DC<\/a> · <a [^>]+>From Baltimore<\/a>$/);
});

test("R7: every city guide named for resort pages exists and every guide-listed resort links back", async () => {
  const { CITY_GUIDES, cityGuideLine } = await import("./page-generation/resort-conditions-page.mjs");
  const { existsSync } = await import("node:fs");
  for (const c of Object.keys(CITY_GUIDES)) assert.ok(existsSync(new URL(`../site/ski/skiing-near-${c}-with-kids.html`, import.meta.url)), c);
  const cities = JSON.parse(readFileSync(new URL("./page-generation/ski-near-cities.json", import.meta.url), "utf8")).cities;
  for (const [c, v] of Object.entries(cities)) {
    assert.ok(CITY_GUIDES[c], `guide ${c} missing from CITY_GUIDES`);
    for (const [f] of v.conditions_links?.pages ?? []) {
      const slug = f.replace(/-conditions\.html$/, "");
      const html = readFileSync(new URL(`../site/ski/${f}`, import.meta.url), "utf8");
      assert.match(html, new RegExp(`skiing-near-${c}-with-kids\\.html">skiing near`), `${slug} → ${c}`);
      assert.notEqual(cityGuideLine(slug, { town: "" }), "", slug);
    }
  }
});

test("R8 nearby hills: nearest covered resorts, absolute dates, small mountains only", async () => {
  const m = await import("./page-generation/resort-conditions-page.mjs");
  const data = m.resortData();
  const all = new Set(m.allResortSlugs(data));
  assert.equal(m.nearbyResorts("windham", data)[0].slug, "hunter-mountain");
  for (const s of m.SMALL_MOUNTAIN_TITLES) for (const n of m.nearbyResorts(s, data)) {
    assert.ok(all.has(n.slug) && n.slug !== s, `${s} -> ${n.slug}`);
    assert.ok(n.mi <= m.NEARBY_MAX_MI);
  }
  const status = { resorts: { "hunter-mountain": { read_at: "2026-12-29T18:32:43Z", read_et: { date: "2026-12-29", time: "13:32" }, lifts: [6, 12], base: [30, 45] } } };
  const n = m.nearbyStatus("hunter-mountain", data, "2026-12-30", status);
  assert.equal(n.lines.length, 1);
  assert.match(n.lines[0], /^Dec 29: <strong>6 of 12 lifts open<\/strong> · snow depth 30–45\u00a0in\. <small>\(Hunter Mountain's own page, read 1:32pm ET\)<\/small>$/);
  assert.doesNotMatch(n.lines.join(" "), /today|yesterday/);
  // A read older than a day gives no count and no depth.
  const old = m.nearbyStatus("hunter-mountain", data, "2027-01-02", status);
  assert.doesNotMatch(old.lines.join(" "), /of 12 lifts|snow depth/i);
  assert.equal(m.nearbySection("vail", {}, data, "2026-12-30", status), "");
  const sec = m.nearbySection("windham", {}, data, "2026-12-30", status);
  assert.match(sec, /<h2 id="nearby-title">Other hills nearby<\/h2>/);
  assert.match(sec, /href="\.\/hunter-mountain-conditions\.html">Hunter Mountain<\/a>/);
  assert.match(sec, /Under 10 miles away, New York/);
});

test("R8: far neighbours are not called nearby", async () => {
  const m = await import("./page-generation/resort-conditions-page.mjs");
  const data = m.resortData();
  let far = 0;
  for (const s of m.SMALL_MOUNTAIN_TITLES) {
    const l = m.nearbyResorts(s, data);
    const sec = m.nearbySection(s, {}, data, "2026-12-30", { resorts: {} });
    if (!l.length) { assert.equal(sec, ""); continue; }
    if (l[0].mi > 60) far++;
    assert.match(sec, l[0].mi > 60 ? /<h2 id="nearby-title">Closest other hills we cover<\/h2>/ : /<h2 id="nearby-title">Other hills nearby<\/h2>/, s);
  }
  assert.equal(m.nearbySection("liberty", {}, data, "2026-12-30", { resorts: {} }).includes("Other hills nearby"), false);
});

test("S8 (D95): stable no-status list joins after 7 of 7 quiet reads, leaves after 5 of 7 with status; quiet titles stay short", async () => {
  const { decide, readsByDay } = await import("./ski-status-list.mjs");
  const day = (d, st) => [d, { a: { st }, b: { st: !st } }];
  const days = (flags) => flags.map((f, i) => day(`2026-12-${String(20 - i).padStart(2, "0")}`, f));
  const has = (slug, live) => live.st;
  assert.deepEqual(decide(["a"], days([false, false, false, false, false, false, false]), has), ["a"]);
  assert.deepEqual(decide(["a"], days([true, false, false, false, false, false, false]), has), [], "one read with status keeps it off");
  assert.deepEqual(decide(["a"], days([true, true, true, true, false, false, false]), has, ["a"]), ["a"], "4 of 7 keeps it on");
  assert.deepEqual(decide(["a"], days([true, true, true, true, true, false, false]), has, ["a"]), [], "5 of 7 takes it off");
  assert.deepEqual(decide(["a"], days([false, false, false]), has), [], "fewer than 7 days: no change");
  const r = readsByDay([{ resorts: { x: { read_at: "2026-12-01T15:00:00Z", read_et: { date: "2026-12-01" } } } }, { resorts: { x: { read_at: "2026-12-01T18:00:00Z", read_et: { date: "2026-12-01" } } } }]);
  assert.equal(r[0][1].x.read_at, "2026-12-01T18:00:00Z", "the day's latest read");
  for (const n of ["Alta", "Beech Mountain", "Whitefish Mountain Resort Big Mountain"]) assert.ok([...noStatusTitle(n)].length <= TITLE_MAX && !/Open Today/.test(noStatusTitle(n)));
});
