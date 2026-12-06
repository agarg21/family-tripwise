import { test } from "node:test";
import assert from "node:assert/strict";
import { buildHistory, camHistory, resortData, resortPage } from "./page-generation/resort-conditions-page.mjs";

const snap = (at, extra = {}) => ({ resorts: { "mount-snow": { publish: true, cams_used: 3, status: "Thin cover", line: "Mount Snow: thin cover, not snowing.", read_at: at, fields: { snow_cover: { value: "thin", conf: 0.9 }, snowmaking: { value: "on", conf: 0.9 } }, ...extra } } });

test("history keeps only publishable, readable reads, newest first, deduped", () => {
  const h = buildHistory([
    snap("2026-11-23T21:18:00Z"),
    snap("2026-11-23T21:18:00Z"),
    snap("2026-11-24T21:18:00Z"),
    snap("2026-11-24T22:30:00Z", { status: "No read", cams_used: 0 }),
    snap("2026-11-22T21:18:00Z", { publish: false }),
  ]);
  assert.deepEqual(h["mount-snow"].map((x) => x.read_at), ["2026-11-24T21:18:00Z", "2026-11-23T21:18:00Z"]);
});

test("one row per local day, last 5 days, dated, no 'today' wording, resort name trimmed", () => {
  const r = { ...resortData().resorts["mount-snow"], name: "Mount Snow", tz: "America/New_York" };
  const entries = buildHistory(["2026-11-18", "2026-11-20", "2026-11-21", "2026-11-22", "2026-11-23", "2026-11-24"].flatMap((d) => [snap(`${d}T14:00:00Z`), snap(`${d}T21:00:00Z`)]))["mount-snow"];
  const html = camHistory(r, entries, new Date("2026-11-24T23:00:00Z"));
  const rows = html.match(/<tr><th scope="row">/g) ?? [];
  assert.equal(rows.length, 5);
  assert.match(html, /Tue Nov 24/);
  assert.doesNotMatch(html, /Nov 18|Today/);
  assert.doesNotMatch(html, /\d:\d\dpm|\d:\d\dam/, "no time of day (owner 11-25)");
  // A column no day could tell is left out (persona P2 11-30): this fixture never reads new snow.
  assert.match(html, /<td class="cam-grade-watch">Thin or patchy<\/td><td class="cam-grade-plain">Running<\/td>/);
  assert.match(html, /<th scope="col">Snow cover<\/th><th scope="col">Snow guns<\/th>/);
  assert.equal(camHistory(r, [], new Date()), "");
});

test("a resort page shows the history table and points the empty card to it", () => {
  const feed = { resorts: { "mount-snow": { publish: true, cams_used: 0, cams_total: 5, status: "No read", read_at: "2026-11-24T22:30:00Z", cams: [] } },
    history: { "mount-snow": [{ read_at: "2026-11-24T21:18:00Z", status: "Thin cover", line: "Mount Snow: thin cover.", fields: { snow_cover: { value: "thin", conf: 0.9 } } }] } };
  const html = resortPage("mount-snow", resortData(), "2026-11-24", feed, new Date("2026-11-24T22:40:00Z"));
  assert.match(html, /id="cam-history"/);
  assert.match(html, /history_below/);
  const plain = resortPage("mount-snow", resortData(), "2026-11-24", null, new Date("2026-11-24T22:40:00Z"));
  assert.doesNotMatch(plain, /id="cam-history"/);
});

test("a gap keeps the fixed 5-day heading; Closed and withdrawn reads never show", () => {
  const r = { ...resortData().resorts["mount-snow"], name: "Mount Snow", tz: "America/New_York" };
  const entries = buildHistory([snap("2026-11-24T20:00:00Z"), snap("2026-11-20T20:00:00Z"), snap("2026-11-22T20:00:00Z", { status: "Closed" }),
    snap("2026-11-23T20:00:00Z"), snap("2026-11-23T20:00:00Z", { publish: false }), snap("2026-11-21T20:00:00Z", { cams_used: 0 }), snap("2026-11-21T21:00:00Z", { status: "Snowy" })])["mount-snow"];
  const html = camHistory(r, entries, new Date("2026-11-24T23:00:00Z"));
  assert.match(html, /last 5 days/);
  assert.equal((html.match(/<tr><th scope="row">/g) ?? []).length, 2);
  assert.doesNotMatch(html, /Nov 23|Nov 22|Nov 21|Resort says closed/);
});

test("days follow the resort's own time zone (Mountain time)", () => {
  const r = { ...resortData().resorts["vail"], name: "Vail", tz: "America/Denver" };
  const entries = buildHistory([{ resorts: { vail: { publish: true, cams_used: 2, status: "Fair", line: "Vail Mountain: good cover.", read_at: "2026-11-25T03:00:00Z", fields: { snow_cover: { value: "good", conf: 0.9 } } } } }]).vail;
  const html = camHistory(r, entries, new Date("2026-11-25T05:17:00Z"));
  assert.match(html, /Tue Nov 24/);
  assert.match(html, /<td class="cam-grade-good">Good<\/td>/);
});

test("the empty card points to the table only when the table is there", () => {
  const base = { resorts: { "mount-snow": { publish: true, cams_used: 0, cams_total: 5, status: "No read", read_at: "2026-11-24T22:30:00Z", cams: [] } } };
  const now = new Date("2026-11-24T22:40:00Z");
  const withHist = resortPage("mount-snow", resortData(), "2026-11-24", { ...base, history: { "mount-snow": [{ read_at: "2026-11-24T21:18:00Z", status: "Thin cover", line: "x", fields: { snow_cover: { value: "thin", conf: 0.9 } } }] } }, now);
  assert.match(withHist, /&quot;history_below&quot;:true/);
  assert.doesNotMatch(resortPage("mount-snow", resortData(), "2026-11-24", base, now), /history_below/);
});

test("a status line with no chip keeps its own checked date", () => {
  // No code-read count (D57) for this case: a live count, when present, replaces the hand-read line.
  const html = resortPage("park-city", resortData(), "2026-11-26", null, new Date("2026-11-26T15:00:00Z"), { resorts: {} }).replace(/<[^>]+>/g, " ");
  assert.match(html, /first day[^]*?\(checked\s+Nov\s24\)/);
});

test("a day's row is its last read with a gradable field, not a later all-Can't-tell read (Muse 2026-11-26 #6)", () => {
  const r = { ...resortData().resorts["mount-snow"], name: "Mount Snow", tz: "America/New_York" };
  const entries = buildHistory([snap("2026-11-24T15:00:00Z"), snap("2026-11-24T21:00:00Z", { status: "Fair", fields: { snow_cover: { value: "thin", conf: 0.3 } } }),
    snap("2026-11-23T21:00:00Z", { status: "Fair", fields: {} })])["mount-snow"];
  const html = camHistory(r, entries, new Date("2026-11-24T23:00:00Z"));
  assert.equal((html.match(/<tr><th scope="row">/g) ?? []).length, 1, "a day with no clear read gets no row");
  assert.match(html, /Tue Nov 24<\/th><td class="cam-grade-watch">Thin or patchy/);
});

test("retracted fields (snowcam DR4) are dropped from history; a read left with no gradable field is skipped", () => {
  const r = { ...resortData().resorts["mount-snow"], name: "Mount Snow", tz: "America/New_York" };
  const good = { fields: { snow_cover: { value: "good", conf: 0.9 } } };
  const latest = { resorts: {}, retracted: { "mount-snow": { "2026-11-24T21:00:00Z": ["snow_cover"], "2026-11-23T21:00:00Z": ["snow_cover", "snowmaking"] } } };
  const entries = buildHistory([snap("2026-11-24T15:00:00Z", good), snap("2026-11-24T21:00:00Z"), snap("2026-11-23T21:00:00Z"), latest])["mount-snow"];
  assert.deepEqual(entries.find((x) => x.read_at === "2026-11-24T21:00:00Z").fields, { snowmaking: { value: "on", conf: 0.9 } });
  const html = camHistory(r, entries, new Date("2026-11-24T23:00:00Z"));
  assert.match(html, /Tue Nov 24<\/th><td class="cam-grade-good">Good/, "the day's earlier, unretracted cover read shows");
  assert.doesNotMatch(html, /Thin or patchy/);
  assert.doesNotMatch(html, /Mon Nov 23/, "a read with every gradable field retracted gives no row");
  // Lists for one read merge across snapshots.
  const two = buildHistory([snap("2026-11-24T21:00:00Z"), { resorts: {}, retracted: { "mount-snow": { "2026-11-24T21:00:00Z": ["snow_cover"] } } }, { resorts: {}, retracted: { "mount-snow": { "2026-11-24T21:00:00Z": ["snowmaking"] } } }])["mount-snow"];
  assert.deepEqual(two[0].fields, {});
  // Malformed lists are ignored, not fatal.
  assert.deepEqual(buildHistory([snap("2026-11-24T15:00:00Z"), { resorts: {}, retracted: { "mount-snow": ["x"] } }, { retracted: [] }])["mount-snow"][0].fields, snap("x").resorts["mount-snow"].fields);
});
