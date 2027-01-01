#!/usr/bin/env node
// Daily lift and trail counts from each resort's own status page (owner D57, 2026-11-26: read every
// resort's status page once a day through 2027-04-15). Plain code, no model: fetch with the deal
// watcher's robots.txt, Crawl-delay and block-page rules, then read "X / Y Lifts Open" style counts
// that the page prints as text. A page that loads its counts with JavaScript gives no count; we never
// guess one. Output: tools/page-generation/resort-status.json, one entry per resort, dated.
//
// Run during lift hours (the workflow runs at 18:31 UTC: 1:31 pm ET, 11:31 am MT, 10:31 am PT; plus the S7 morning
// pilot, 9:10-9:45am ET, five Eastern resorts into resort-status-morning.json), since
// Vail Resorts pages show 0 lifts open overnight.
import fs from "node:fs";
import path from "node:path";
import { fileURLToPath } from "node:url";
import { fetchSource, pageText } from "./deal-watch.mjs";
import { FEED_URLS, newerFeed, resortData } from "./page-generation/resort-conditions-page.mjs";
import { researchFor, researchOnlySlugs, statusPageFor } from "./page-generation/resort-research.mjs";

const ROOT = path.resolve(path.dirname(fileURLToPath(import.meta.url)), "..");
export const DATA = path.join(ROOT, "tools/page-generation/resort-conditions.json");
export const OUT = path.join(ROOT, "tools/page-generation/resort-status.json");
// Snow-report lines (new snow, base depth, open/closed, surface), kept short and dated so the next parsers are written
// from each resort's real wording (owner D63: open/closed, new snow and base depth on the pages). Not shown on pages.
export const LINES_OUT = path.join(ROOT, "tools/page-generation/resort-status-lines.json");
// S7 morning read (owner D86, 2026-12-29): a second read for Eastern and Midwest resorts, about 8:00-9:45am ET (plan); this reader uses 9:10-9:45, after first lift.
// Pilot first ("start with 5 resorts for a day, compare with the resort pages by eye"): these five only, written to
// their own file that no page reads yet, so the afternoon read (OUT) stays the only answer pages show.
export const MORNING_OUT = path.join(ROOT, "tools/page-generation/resort-status-morning.json");
export const MORNING_PILOT = ["hunter-mountain", "mount-snow", "killington", "holiday-valley", "seven-springs"];
const MORNING_KEEP = 14; // reads kept per resort, for the by-eye comparison with the afternoon read
// Which read an ET clock time belongs to: afternoon 12:30-15:29 (D57), morning 09:10-09:45 (D86), else none.
// Morning starts 09:10, after first lift at all five pilot resorts (latest 9am; Dec 31 08:04 read had Hunter and Seven
// Springs at 0 lifts before opening: docs/research/ski-morning-read-compare-2026-12-31.md).
export function readWindow(time) {
  if (time >= "12:30" && time <= "15:29") return "afternoon";
  if (time >= "09:10" && time <= "09:45") return "morning";
  return null;
}
// Denied reads only, so a page one read was refused is parked for the other read too.
export const deniedOnly = (reads) => Object.fromEntries(Object.entries(reads ?? {}).filter(([, v]) => v?.kind === "denied"));
// This read's previous entries, with the other read's denials laid over them (a denial wins over an older ok read; a
// denied URL is never read again, so no later ok read at that URL exists).
export const parkedFor = (own, other) => ({ ...(own ?? {}), ...deniedOnly(other) });
// S7 step 3: each pilot resort's first lift by date, from its own hours page (resort-first-lift.json, read 2026-12-31).
// Returns { time, kind } or null when no quoted rule covers that date (unknown: the read goes ahead and records none).
export const FIRST_LIFT = path.join(ROOT, "tools/page-generation/resort-first-lift.json");
const DAY_NAMES = ["sun", "mon", "tue", "wed", "thu", "fri", "sat"];
export function firstLiftOn(entry, date) {
  if (!entry?.rules || !/^\d{4}-\d{2}-\d{2}$/.test(date ?? "")) return null;
  const day = DAY_NAMES[new Date(`${date}T12:00:00Z`).getUTCDay()];
  const rule = entry.rules.find((r) => (r.dates ? r.dates.includes(date) : true) && (r.from ? date >= r.from : true) && (r.to ? date <= r.to : true) && (r.days ? r.days.includes(day) : true) && (r.dates || r.from || r.to || r.days));
  return rule && /^\d{2}:\d{2}$/.test(rule.time) ? { time: rule.time, kind: entry.kind === "resort" ? "resort" : "lift" } : null;
}
// The plan's "skip a resort whose lifts open later than the read": true only when a known first lift is after the read time.
export const beforeFirstLift = (first, time) => Boolean(first && time && time < first.time);
// Merge a morning read into the pilot file: newest read per resort plus a short dated history (lifts, trails, time).
// A morning 0 is kept as read; it may mean "not updated yet" (D86), so nothing here turns it into "no lifts open".
export function mergeMorning(prev, fresh) {
  const resorts = { ...(prev?.resorts ?? {}) };
  for (const [slug, v] of Object.entries(fresh)) {
    const row = { date: v.read_et?.date, time: v.read_et?.time, kind: v.kind ?? "ok", ...(v.lifts ? { lifts: v.lifts } : {}), ...(v.trails ? { trails: v.trails } : {}), ...(v.today_words ? { today_words: v.today_words.state } : {}), ...(v.first_lift ? { first_lift: v.first_lift } : {}) };
    const history = [row, ...(resorts[slug]?.history ?? []).filter((h) => h.date !== row.date)].slice(0, MORNING_KEEP);
    resorts[slug] = { latest: v, history };
  }
  return { note: "S7 morning pilot (D86): read about 9:10-9:45am ET by tools/resort-status.mjs for five Eastern resorts. Not shown on pages; compare with resort-status.json (afternoon read). A morning 0 can mean the page is not updated yet.", resorts };
}
const SNOW_LINE = /\b(new snow|snowfall|fresh snow|overnight|24[ -]?h(ou)?rs?|48[ -]?h(ou)?rs?|72[ -]?h(ou)?rs?|7[ -]?day|base depth|base|mid[- ]mountain|summit|season (total|to date)|surface|conditions|open(ing)? (for|day|today)|closed|operating status|status)\b/i;
export function snowLines(text) {
  const out = [];
  const all = text.split("\n").map((l) => l.replace(/\s+/g, " ").trim()).filter(Boolean);
  all.forEach((t, i) => {
    if (out.length >= 40) return;
    if (t.length >= 3 && t.length <= 120 && SNOW_LINE.test(t) && /\d|\b(open|closed|powder|groomed|packed|icy|machine|spring|variable)\b/i.test(t) && !out.includes(t)) out.push(t);
    // A label line ("24 Hour", "Base Depth") with its value on the next line ("5\"", "18 - 24 in") is kept as "label | value".
    const next = all[i + 1];
    if (next && t.length <= 40 && SNOW_LINE.test(t) && !/\d\s*("|in|cm)/i.test(t) && /^[\d.\-– ]+\s*("|”|in\.?|inches|cm)?$/i.test(next)) {
      const pair = `${t} | ${next}`;
      if (!out.includes(pair)) out.push(pair);
    }
  });
  return out;
}
/** New snow, base depth and the site's own open/closed word from the kept lines (D63; owner 11-29 "add the
 * automation"). Only a labelled value counts: "24 Hour | 0\"", "Base Depth | 12 - 36\"", "script total24hr: 3",
 * "script status: closed". Anything else stays unread. */
export function parseSnow(lines) {
  // Every labelled value is collected; a field whose values disagree (summit vs base, a mislabelled cell) is
  // dropped rather than guessed (integrity: Diamond Peak lists "24HR | 30"" and "New Snow 24H Total | 0").
  const got = { new_24: [], new_48: [], base: [], site_status: [] };
  const UNIT = String.raw`\s*(?:"|”|in\b|inches)`;
  // S1b (R6, 12-29): "Last 24 hrs." (Wisp, Wintergreen), "Last 48hr" and "New Snow (24H)" (Terry Peak) too.
  const H = (n) => String.raw`(?:${n} ?h(?:ours?|rs?)?\.?|(?:last|past) ${n} ?h(?:ours?|rs?)?\.?|${n}-hour|new snow \(?${n} ?h(?:ours?|rs?)?\)?(?: total)?)(?: snow(?:fall)?| total)?`;
  // Base labels: "Base", "Base Depth", "Base Area Depth", and (S1b) "Current Base" (Wisp, Wintergreen), "Snow Base" (Mt.
  // Ashland, Winterplace "Snow Base:"), "Settled Base" (Whitefish).
  const B = String.raw`(?:(?:current|snow|settled) )?base(?: depth)?:?|base area depth`;
  // A value for one named spot ("24 HRS Summit | 7"", "Mid Base Depth | 43", Tamarack) is kept per spot, never merged
  // into the resort's one number (owner session R6: name the spot when a resort lists several).
  const SPOT = String.raw`(summit|mid(?:[- ]mountain)?)`;
  const spotOf = (x) => (/^summit$/i.test(x) ? "summit" : "mid");
  const spots = { new_24: {}, new_48: {}, base: {} };
  // Every labelled number counts toward the conflict check, with or without a unit (integrity 11-30, Diamond
  // Peak "Base | 12"" and "Base Depth | 6"); only a value with an inch unit can be shown.
  const seen = { new_24: [], new_48: [], base: [] };
  for (const l of lines ?? []) {
    let m;
    if ((m = l.match(new RegExp(String.raw`^${H(24)}\s*\|\s*(\d+(?:\.\d+)?)\b`, "i")))) seen.new_24.push(String(Number(m[1])));
    else if ((m = l.match(new RegExp(String.raw`^${H(48)}\s*\|\s*(\d+(?:\.\d+)?)\b`, "i")))) seen.new_48.push(String(Number(m[1])));
    else if ((m = l.match(new RegExp(String.raw`^(?:${B})\s*\|\s*(\d+)\s*(?:(?:-|–)\s*(\d+))?`, "i")))) seen.base.push(m[2] ? `${m[1]}-${m[2]}` : m[1]);
    // Spot values: every labelled number counts toward that spot's conflict check; only one with an inch unit is kept.
    else if ((m = l.match(new RegExp(String.raw`^(?:${H(24)}\s+${SPOT}|${H(48)}\s+${SPOT}|${SPOT} (?:${B}))\s*\|\s*(\d+(?:\.\d+)?)(${UNIT})?\s*$`, "i")))) {
      const k = m[1] ? "new_24" : m[2] ? "new_48" : "base", spot = spotOf(m[1] || m[2] || m[3]);
      (spots[k][spot] ??= []).push(m[5] ? Number(m[4]) : null);
    }
  }
  for (const l of lines ?? []) {
    let m;
    if ((m = l.match(new RegExp(String.raw`^${H(24)}\s*\|\s*(\d+(?:\.\d+)?)${UNIT}`, "i")))) got.new_24.push(Number(m[1]));
    else if ((m = l.match(new RegExp(String.raw`^${H(48)}\s*\|\s*(\d+(?:\.\d+)?)${UNIT}`, "i")))) got.new_48.push(Number(m[1]));
    else if ((m = l.match(new RegExp(String.raw`^(?:${B})\s*\|\s*(\d+)\s*(?:(?:-|–)\s*(\d+))?${UNIT}`, "i")))) got.base.push(m[2] ? `${m[1]}-${m[2]}` : m[1]);
    else if ((m = l.match(/^script (?:total24hr|newSnow24Hours?|snow24h(?:ours)?): (\d+(?:\.\d+)?)$/i))) got.new_24.push(Number(m[1]));
    else if ((m = l.match(/^script (?:total48hr|newSnow48Hours?|snow48h(?:ours)?): (\d+(?:\.\d+)?)$/i))) got.new_48.push(Number(m[1]));
    else if ((m = l.match(/^script (?:baseDepth|base): (\d+(?:\.\d+)?)$/i))) got.base.push(m[1]);
    else if ((m = l.match(/^script status: (open|closed)$/))) got.site_status.push(m[1]);
  }
  // Vail Resorts pages carry per-lift and per-trail "Status" keys in their scripts: no single site status there.
  if ((lines ?? []).some((l) => /^script (IsOpen|TrailType|Status|IsSeasonOpen):/.test(l))) got.site_status = [];
  // A bare script "status" key counts only when the page's own text says the same word (integrity P3 11-30).
  // ...and only with a site-level line: a lone "Closed" line or "not be able to open" (integrity P3 11-30;
  // "Uphill travel is closed" doesn't count).
  if (got.site_status.length && !(lines ?? []).some((l) => !l.startsWith("script ") && (l.trim().toLowerCase() === got.site_status[0] || (got.site_status[0] === "closed" && /not be able to open/i.test(l))))) got.site_status = [];
  const out = {};
  // The resort's own "not open yet this season" line (S1a R3, Liberty 12-28). Only words about a season that has not
  // started ("Opening Day Announcement", "not yet open for the season"); a bare "Closed" or "closed for the season"
  // (which also ends a season) never counts.
  // A line about one part of the resort (tubing, a park, a lodge) or a leftover news link never counts (integrity P2 12-29).
  const notYet = (lines ?? []).find((l) => !l.startsWith("script ") && l.length <= 120
    && !/\b(tub(e|ing)|terrain parks?|parks?|uphill|lodges?|bik(e|es|ing)|golf|zip|coaster|rentals?|lessons?|school|read (?:the|our|more))\b/i.test(l)
    && /\bstay tuned for (?:our |the )?opening day announcement\b|\bnot (?:yet )?open(?:ed)? (?:yet )?for the (?:(?:\d{2}|\d{4})(?:[-\/]\d{2,4})? )?(?:winter )?season\b|\bopening day (?:is )?(?:tbd|to be announced)\b/i.test(l));
  if (notYet) out.season_not_open = notYet;
  // S1c (12-29): the resort's own words that the whole mountain is open or closed today ("Lifts open today at 8 AM." Okemo;
  // "All mountain terrain is open today" Bogus Basin; "... Will be Closed to all Guests Today" Mt. Ashland). The line must
  // say "today", name the lifts, terrain, mountain or guests, and not be about one part (gondola, tubing, a bar), a
  // question ("are open today?") or a news teaser. Open and closed lines together, or a site status that disagrees: none.
  const today = { open: [], closed: [] };
  for (const l of lines ?? []) {
    if (l.startsWith("script ") || l.length > 120 || /\?\s*$/.test(l)) continue;
    if (/\b(tub(e|ing)|terrain parks?|parks?|uphill|lodges?|bik(e|es|ing)|golf|zip|coaster|rentals?|lessons?|school|gondola|tram|chair ?\d|lift|room|club|kids|beginner|upper|lower|opening day|parts? of|some|several|select|below|above|on the mountain|passholders?|members?|only|bar|grill|caf[eé]|espresso|restaurant|nordic|snowshoe|night skiing|read (?:the|our|more)|click here|learn more)\b/i.test(l)) continue;
    // Open: a sentence, not a stat label ("Lifts Open Today | 0", "Lifts open today: 0 of 7"; integrity P2 12-29): a verb
    // before "open today" or a clock time after it, and no count or table cell on the line.
    if (/\|/.test(l) || /open today\s*[:|]?\s*\d|\d+\s*(?:of|\/)\s*\d+/i.test(l)) continue;
    if (/\b(?:lifts|all (?:mountain )?terrain|the mountain|the slopes|the ski area|the resort)\b(?:[^.!?]{0,20}\b(?:is|are|will be)\s+open today\b|\s+open today\s+(?:at|from)\s+\d)/i.test(l) && !/\b(not|won'?t|closed|no lifts)\b/i.test(l)) today.open.push(l);
    else if (/\bclosed (?:to all guests |to the public |for operations )?today\b/i.test(l) && /\b(?:the mountain|the resort|the ski area|all lifts|all terrain)\s+(?:is |are |will be )?closed\b|closed to all guests\b|\b(?:mt\.?|mount) [a-z]+ will be closed\b/i.test(l)) today.closed.push(l);  // the whole mountain is the subject (integrity P2 12-29)
  }
  const state = today.open.length && !today.closed.length ? "open" : today.closed.length && !today.open.length ? "closed" : null;
  if (state && !(out.site_status && out.site_status !== state) && !(got.site_status.length && got.site_status[0] !== state)) {
    out.today_words = { state, quote: today[state][0].replace(/[\s\u{1F300}-\u{1FAFF}\u2600-\u27BF\uFE0F]+$/u, "").trim() };
  }
  // More than 24" in a day is implausible unless the 48-hour figure backs it.
  if (got.new_24.some((x) => x > 24) && !got.new_48.some((x) => x >= Math.max(...got.new_24))) got.new_24 = [];
  // More new snow in a day or two than the page's own season total is impossible (Sipapu, SC2 12-19: "24 Hr | 24"" beside
  // "Season Total | 16""; the 24 never changed).
  const season = (lines ?? []).map((l) => l.match(new RegExp(String.raw`^season total\s*\|\s*(\d+(?:\.\d+)?)${UNIT}`, "i"))).filter(Boolean).map((m) => Number(m[1]));
  // A season total of 0 is a page nobody updates (Wintergreen), so it is not compared.
  if (season.some((x) => x > 0)) for (const k of ["new_24", "new_48"]) if (got[k].some((x) => x > Math.max(...season))) got[k] = [];
  // Spot values with no plain value for the same field: one number when every spot agrees, else each spot named
  // ("new_24_at": {summit: 7, mid: 9}). A spot whose values disagree or lack an inch unit drops the whole field; the
  // same plausibility rules as the plain numbers apply.
  const seasonMax = season.some((x) => x > 0) ? Math.max(...season) : Infinity;
  for (const [k, bySpot] of Object.entries(spots)) {
    if (!Object.keys(bySpot).length || got[k].length || seen[k].length) continue;
    const vals = Object.values(bySpot);
    if (vals.some((v) => v.includes(null) || new Set(v).size !== 1)) continue;
    const one = Object.fromEntries(Object.entries(bySpot).map(([sp, v]) => [sp, v[0]]));
    const listed = Object.keys(one).length;
    if (k === "base") { for (const sp of Object.keys(one)) if (!(one[sp] > 0)) delete one[sp]; if (!Object.keys(one).length) continue; }
    else if (Object.values(one).some((x) => x > seasonMax || (k === "new_24" && x > 24))) continue;
    // One plain number only when two or more spots were listed and every one agrees; a lone spot (or one left after a
    // 0 base is dropped) keeps its name (integrity P2 12-29: "Mid Base Depth | 43"" is not the resort's base).
    const uniq = [...new Set(Object.values(one))];
    if (listed >= 2 && Object.keys(one).length === listed && uniq.length === 1) out[k] = k === "base" ? [uniq[0]] : uniq[0];
    else out[`${k}_at`] = one;
  }
  for (const [k, v] of Object.entries(got)) {
    const uniq = [...new Set(v.map(String))];
    if (uniq.length !== 1) continue;
    if (seen[k] && seen[k].some((x) => x !== uniq[0])) continue;
    if (k === "base") { const b = uniq[0].split("-").map(Number); if (b.some((x) => x > 0)) out.base = b; }
    else out[k] = k === "site_status" ? uniq[0] : Number(uniq[0]);
  }
  return out;
}

/** SC2 (12-19): drops a resort's own 24 h or 48 h number that NOAA's snowfall analysis for the same morning plainly
 * contradicts: 0 in. where NOAA has 1 in. or more (a page nobody updates, Holiday Valley), or 6 in. or more where NOAA
 * has under half an inch. Only a NOAA period that ended in the 12 hours before our read is compared, so both cover
 * about the same 24 hours; with no such period the numbers stay. What was dropped is kept in `snow_dropped`. */
export function crossCheckSnow(entry, observed) {
  const inches = observed?.snow_24h_in, gap = (Date.parse(entry?.read_at ?? "") - Date.parse(observed?.period_end ?? "")) / 36e5;
  if (typeof inches !== "number" || !Number.isFinite(inches) || !(gap >= 0 && gap <= 12)) return entry;
  const bad = { new_24: (x) => (x === 0 && inches >= 1) || (x >= 6 && inches < 0.5), new_48: (x) => x === 0 && inches >= 1 };
  const dropped = Object.fromEntries(Object.entries(bad).filter(([k, test]) => typeof entry[k] === "number" && test(entry[k])).map(([k]) => [k, entry[k]]));
  // Per-spot values (S1b): one implausible spot drops that field's spots together.
  for (const [k, test] of Object.entries(bad)) if (entry[`${k}_at`] && Object.values(entry[`${k}_at`]).some(test)) dropped[`${k}_at`] = entry[`${k}_at`];
  if (!Object.keys(dropped).length) return entry;
  for (const k of Object.keys(dropped)) delete entry[k];
  entry.snow_dropped = { ...dropped, noaa_24h_in: inches, noaa_period_end: observed.period_end };
  return entry;
}
/** The snowcam feed's NOAA block per resort slug (feed keys can differ, e.g. hunter-mountain -> hunter). No feed: none. */
async function observedBySlug(fetchImpl = fetch) {
  let feed = null;
  for (const url of FEED_URLS) try {
    const res = await fetchImpl(url, { signal: AbortSignal.timeout(15000) });
    if (res.ok) feed = newerFeed(feed, await res.json());
  } catch { /* try the other copy */ }
  const hand = resortData().resorts;
  return (slug) => feed?.resorts?.[hand[slug]?.feed_key ?? researchFor(slug)?.feed_key ?? slug]?.observed_snow ?? null;
}

/** Snow and lift numbers some resorts keep only in page scripts (Vail Resorts pages print none as text):
 * "key: value" pairs whose key names snow, depth, base or lifts, from JSON-like script text. Short, for parsers. */
export function scriptSnowPairs(html) {
  const out = [];
  for (const m of String(html).matchAll(/"([A-Za-z0-9_]{2,40})"\s*:\s*("?)(-?\d+(?:\.\d+)?|[A-Za-z][A-Za-z ]{0,30})\2/g)) {
    const [, key, , value] = m;
    if (!/snow|depth|base|lift|trail|terrain|open|status|surface|24|48|72|overnight/i.test(key)) continue;
    const pair = `${key}: ${value}`;
    if (!out.includes(pair)) out.push(pair);
    if (out.length >= 40) break;
  }
  return out;
}
export const UA_TOKEN = "FamilyTripwiseStatus";
export const UA = `${UA_TOKEN}/1.0 (+https://familytripwise.com/)`;
export const LAST_DAY = "2027-04-15";

const LIMITS = { lifts: [1, 80], trails: [2, 450] };
const WORD = { lifts: "lifts?", trails: "(?:trails?|runs?)" };
const FRACTION = /^(\d{1,3})\s*(?:\/|of|out of)\s*(\d{1,3})$/i;

// Layouts seen on resort pages (11-26 dry runs). Only labels that say "open" count: Killington's
// "Scheduled Lifts" is not an open count, and a bare number with no total ("Lifts Open 10") gives nothing.
//   Vail Resorts:   "8" | "/ 34" | "Lifts Open" | "See Lifts"   (number above the label)
//   Windham, Jay:   "Lifts Open" | "0/12"   or  "Open Lifts" | "0 / 9"   (number below the label)
//   Holiday Valley: "0 of 13 OPEN LIFTS"   (one line)
//   Bromley:        "Trails Open:" | "6 / 48" | "Lifts Open:" | "2 / 8"   (label with a colon, number below)
//   Lutsen:         "Lifts" | "Open" | "5" | "/10"   (label split over two lines)
// When a page gives one kind several different counts (Holiday Valley counts trails per difficulty),
// the count is ambiguous and we report none for that kind. The page then checks each total against the
// resort's known total (lifts_total / trails_total in resort-conditions.json) before showing it.
export function parseCounts(text) {
  const raw = String(text).split("\n").map((l) => l.replace(/\s+/g, " ").trim()).filter(Boolean);
  const lines = [];
  for (let i = 0; i < raw.length; i++) {  // join a fraction split over lines ("8" | "/ 34", "8" | "/" | "34")
    const [a, b, c] = [raw[i], raw[i + 1] ?? "", raw[i + 2] ?? ""];
    if (/^\d{1,3}$/.test(a) && /^\/\s*\d{1,3}$/.test(b)) { lines.push(`${a} ${b}`); i += 1; }
    else if (/^\d{1,3}$/.test(a) && b === "/" && /^\d{1,3}$/.test(c)) { lines.push(`${a} / ${c}`); i += 2; }
    // A label split over two lines ("Lifts" | "Open" | "5" | "/10", Lutsen 01-01) is one label: "Lifts Open".
    else if (/^(?:lifts?|trails?|runs?)$/i.test(a) && /^open$/i.test(b)) { lines.push(`${a} ${b}`); i += 1; }
    else lines.push(a);
  }
  // A trailing colon is still the label ("Lifts Open:" | "2 / 8", Bromley 01-01).
  const isLabel = (kind, l) => new RegExp(`^(?:open\\s+${WORD[kind]}|${WORD[kind]}\\s+open):?$`, "i").test(l);
  // Which side of its label a page prints the number on, decided by labels with only one fraction next
  // to them (or Vail's "See Lifts" line below). A label with fractions on both sides follows the page.
  const votes = { above: 0, below: 0 };
  // Any count label votes, including ones we don't report ("Scheduled Lifts", "Open Terrain Parks").
  const anyLabel = /^(?:open\s+|scheduled\s+)?(?:lifts?|trails?|runs?|terrain parks?|uphill trails?)(?:\s+open)?:?$/i;
  lines.forEach((l, i) => {
    if (!anyLabel.test(l)) return;
    const above = FRACTION.test(lines[i - 1] ?? ""), below = FRACTION.test(lines[i + 1] ?? "");
    if (/^see\s/i.test(lines[i + 1] ?? "") && above) votes.above++;
    else if (above !== below) votes[above ? "above" : "below"]++;
  });
  const side = votes.above > votes.below ? "above" : votes.below > votes.above ? "below" : null;
  const out = {};
  for (const kind of ["lifts", "trails"]) {
    const w = WORD[kind];
    // One count per line, and the line is only that count: "Trails Open 0/60 Lifts Open 0/12" on one
    // line gives nothing rather than a trails number read as lifts (integrity review 11-26).
    const inline = [
      new RegExp(`^(\\d{1,3})\\s*(?:/|of|out of)\\s*(\\d{1,3})\\s+(?:open\\s+${w}|${w}\\s+open)(?:\\s+(?:today|now))?$`, "i"),
      new RegExp(`^(?:open\\s+${w}|${w}\\s+open)\\s*:?\\s*(\\d{1,3})\\s*(?:/|of|out of)\\s*(\\d{1,3})$`, "i"),
    ];
    const found = [];
    lines.forEach((l, i) => {
      if (isLabel(kind, l)) {
        const prev = lines[i - 1] ?? "", next = lines[i + 1] ?? "";
        const above = FRACTION.test(prev), below = FRACTION.test(next);
        const pick = above && below ? (side === "above" ? prev : side === "below" ? next : "") : above ? prev : below ? next : "";
        const m = pick.match(FRACTION);
        if (m) found.push([Number(m[1]), Number(m[2]), side === "below" || (!above && below) ? `${l} ${pick}` : `${pick} ${l}`]);
        return;
      }
      for (const re of inline) { const m = l.match(re); if (m) { found.push([Number(m[1]), Number(m[2]), l]); break; } }
    });
    const [lo, hi] = LIMITS[kind];
    const ok = found.filter(([o, t]) => o <= t && t >= lo && t <= hi);
    if (!ok.length || new Set(ok.map(([o, t]) => `${o}/${t}`)).size > 1) continue;
    out[kind] = [ok[0][0], ok[0][1]];
    out.evidence = { ...(out.evidence || {}), [kind]: ok[0][2].slice(0, 60) };
  }
  return out;
}

/** S1d: for a page with no lift count, the daily read logs (Actions log only, never a page) short lines that name
 * lifts, chairs, trails or runs with their neighbours, so a parser can be written from the one daily read (D57)
 * instead of a second fetch. At most 25 lines of 160 characters. */
export function countContext(text) {
  const L = String(text).split("\n").map((l) => l.replace(/\s+/g, " ").trim()).filter(Boolean);
  const out = [];
  L.forEach((l, i) => {
    if (out.length >= 25 || l.length > 80 || !/\b(lifts?|chairs?|chairlifts?|quads?|trails?|runs?|slopes?)\b/i.test(l)) return;
    const c = L.slice(Math.max(0, i - 1), i + 3).join(" | ").slice(0, 160);
    if (!out.includes(c)) out.push(c);
  });
  return out;
}

export function textOf(html) {
  const t = pageText(html);
  return [t.title, t.h1, ...t.lines].join("\n");
}

function etStamp(d) {
  const f = new Intl.DateTimeFormat("en-CA", { timeZone: "America/New_York", year: "numeric", month: "2-digit", day: "2-digit", hour: "2-digit", minute: "2-digit", hour12: false });
  const p = Object.fromEntries(f.formatToParts(d).map((x) => [x.type, x.value]));
  return { date: `${p.year}-${p.month}-${p.day}`, time: `${p.hour === "24" ? "00" : p.hour}:${p.minute}` };
}

export async function readAll({ resorts, prev = {}, fetchImpl = fetch, now = () => Date.now(), sleep = (ms) => new Promise((r) => setTimeout(r, ms)), log = () => {} }) {
  const robotsCache = new Map(), lastFetchAt = new Map(), out = {};
  for (const [slug, r] of Object.entries(resorts)) {
    if (!r.status_page) continue;
    // A page that denied us stays parked: never retried unchanged (AGENTS.md). Delete its entry to retry.
    if (prev[slug]?.kind === "denied" && prev[slug].url === r.status_page) { out[slug] = prev[slug]; log(`${slug}: parked (denied ${prev[slug].read_et?.date})`); continue; }
    const res = await fetchSource(r.status_page, { fetchImpl, robotsCache, lastFetchAt, sleep, now, userAgent: UA, token: UA_TOKEN });
    const at = new Date(now());
    const stamp = etStamp(at);
    if (res.kind !== "ok") { out[slug] = { url: r.status_page, read_at: at.toISOString(), read_et: stamp, kind: res.kind, error: res.reason || res.kind }; log(`${slug}: ${res.kind} ${res.reason || ""}`); continue; }
    const text = textOf(res.html);
    const counts = parseCounts(text);
    if (process.env.STATUS_CONTEXT) {
      const L = text.split("\n");
      L.forEach((l, i) => { if (/\b(lifts?|trails?|runs?)\b/i.test(l) && /open/i.test(l) && l.length < 80) log(`   ${slug} ctx: ${L.slice(Math.max(0, i - 2), i + 3).join(" | ")}`); });
    } else if (!counts.lifts) for (const c of countContext(text)) log(`   ${slug} ctx: ${c}`);
    const lines = [...snowLines(text), ...scriptSnowPairs(res.html).map((p) => `script ${p}`)];
    out[slug] = { url: r.status_page, read_at: at.toISOString(), read_et: stamp, ...counts, ...parseSnow(lines) };
    Object.defineProperty(out[slug], "lines", { value: lines, enumerable: false });
    log(`${slug}: ${counts.lifts ? `lifts ${counts.lifts.join("/")}` : "no lift count"}${counts.trails ? `, trails ${counts.trails.join("/")}` : ""} ${JSON.stringify(counts.evidence || {})}`);
  }
  return out;
}

async function main() {
  // --reparse: apply parseSnow to the kept lines of today's reads, without fetching anything.
  if (process.argv.includes("--reparse")) {
    const status = JSON.parse(fs.readFileSync(OUT, "utf8"));
    const kept = JSON.parse(fs.readFileSync(LINES_OUT, "utf8")).resorts ?? {};
    const observed = await observedBySlug();
    let n = 0;
    for (const [slug, k] of Object.entries(kept)) {
      const r = status.resorts?.[slug];
      if (!r || r.read_et?.date !== k.read_et?.date) continue;
      const before = r.snow_dropped;
      for (const f of ["new_24", "new_48", "base", "new_24_at", "new_48_at", "base_at", "site_status", "snow_dropped", "season_not_open", "today_words"]) delete r[f];
      crossCheckSnow(Object.assign(r, parseSnow(k.lines)), observed(slug));
      // A drop made at read time stands when the feed no longer has that morning's period.
      if (before && !r.snow_dropped) { for (const f of ["new_24", "new_48"]) if (r[f] === before[f]) delete r[f]; for (const f of ["new_24_at", "new_48_at"]) if (before[f]) delete r[f]; r.snow_dropped = before; }
      n++;
    }
    fs.writeFileSync(OUT, `${JSON.stringify(status, null, 2)}\n`);
    console.log(`reparsed ${n} reads`);
    return;
  }
  const today = etStamp(new Date()).date;
  if (today > LAST_DAY) { console.log(`D57 daily reads end ${LAST_DAY}; nothing to do.`); return; }
  // Read only while lifts turn coast to coast: 12:30-3:29pm ET is 9:30am-12:29pm PT in either season,
  // inside the pages' 9:30am-3:30pm resort-time window. A late cron start reads nothing rather than a
  // closed-for-the-night 0 (11-26 ran at 01:51 UTC).
  const { time } = etStamp(new Date());
  const readKind = process.env.STATUS_DRY_RUN ? "afternoon" : readWindow(time);
  if (!readKind) { console.log(`outside the read windows (${time} ET); nothing read.`); return; }
  const { resorts: hand } = JSON.parse(fs.readFileSync(DATA, "utf8"));
  // D64: the sprint resorts' snow report pages (links.report in their research files) are read the same way.
  const resorts = { ...hand };
  for (const slug of researchOnlySlugs()) { const page = statusPageFor(researchFor(slug)); if (page && !resorts[slug]) resorts[slug] = { status_page: page }; }
  if (readKind === "morning") {
    // S7 pilot: at most one morning read per resort per ET day; pages and the afternoon file are not touched.
    const prevM = fs.existsSync(MORNING_OUT) ? JSON.parse(fs.readFileSync(MORNING_OUT, "utf8")) : { resorts: {} };
    const firsts = fs.existsSync(FIRST_LIFT) ? JSON.parse(fs.readFileSync(FIRST_LIFT, "utf8")).resorts ?? {} : {};
    const firstOf = Object.fromEntries(MORNING_PILOT.map((slug) => [slug, firstLiftOn(firsts[slug], today)]));
    const early = MORNING_PILOT.filter((slug) => beforeFirstLift(firstOf[slug], time));
    if (early.length) console.log(`morning pilot: skipped before first lift: ${early.map((s) => `${s} (${firstOf[s].time})`).join(", ")}`);
    const dueM = Object.fromEntries(MORNING_PILOT.filter((slug) => !early.includes(slug) && resorts[slug]?.status_page && prevM.resorts?.[slug]?.latest?.read_et?.date !== today).map((slug) => [slug, resorts[slug]]));
    // A denial from either read stays parked for both (never retry an unchanged denial; integrity P2 12-31).
    const prevA = fs.existsSync(OUT) ? JSON.parse(fs.readFileSync(OUT, "utf8")).resorts ?? {} : {};
    const parked = parkedFor(Object.fromEntries(Object.entries(prevM.resorts ?? {}).map(([k, v]) => [k, v.latest])), prevA);
    const freshM = await readAll({ resorts: dueM, prev: parked, log: console.log });
    for (const [slug, v] of Object.entries(freshM)) if (firstOf[slug] && v) v.first_lift = firstOf[slug];
    fs.writeFileSync(MORNING_OUT, JSON.stringify(mergeMorning(prevM, freshM), null, 2) + "\n");
    console.log(`morning pilot: read ${Object.keys(freshM).length} status pages`);
    return;
  }
  const prev = fs.existsSync(OUT) ? JSON.parse(fs.readFileSync(OUT, "utf8")) : { resorts: {} };
  // At most one read per resort per ET day (D57); a second run the same day keeps the first read.
  // A dry run reads one resort (STATUS_ONLY, default vail) so testing never re-reads every page (review 11-26).
  const only = process.env.STATUS_DRY_RUN ? (process.env.STATUS_ONLY || "vail") : null;
  const due = Object.fromEntries(Object.entries(resorts).filter(([slug]) => (!only || slug === only) && prev.resorts?.[slug]?.read_et?.date !== today));
  const morningLatest = fs.existsSync(MORNING_OUT) ? Object.fromEntries(Object.entries(JSON.parse(fs.readFileSync(MORNING_OUT, "utf8")).resorts ?? {}).map(([k, v]) => [k, v.latest])) : {};
  const fresh = await readAll({ resorts: due, prev: parkedFor(prev.resorts || {}, morningLatest), log: console.log });
  const observed = await observedBySlug();
  for (const [slug, v] of Object.entries(fresh)) if (v.read_at) crossCheckSnow(v, observed(slug));
  console.log(`NOAA check: ${Object.entries(fresh).filter(([slug, v]) => { const gap = (Date.parse(v.read_at) - Date.parse(observed(slug)?.period_end ?? "")) / 36e5; return gap >= 0 && gap <= 12; }).length} reads had a period to compare; dropped ${Object.entries(fresh).filter(([, v]) => v.snow_dropped).map(([k]) => k).join(", ") || "none"}`);
  const merged = { note: "Lift and trail counts printed on each resort's own status page, read once a day by tools/resort-status.mjs (D57). Missing count = the page did not print one as text.", resorts: { ...prev.resorts, ...fresh } };
  for (const slug of Object.keys(merged.resorts)) if (!resorts[slug]) delete merged.resorts[slug];
  fs.writeFileSync(OUT, JSON.stringify(merged, null, 2) + "\n");
  const prevLines = fs.existsSync(LINES_OUT) ? JSON.parse(fs.readFileSync(LINES_OUT, "utf8")).resorts || {} : {};
  const lines = { ...prevLines };
  for (const [slug, v] of Object.entries(fresh)) if (v.lines) lines[slug] = { read_et: v.read_et, lines: v.lines };
  for (const slug of Object.keys(lines)) if (!resorts[slug]) delete lines[slug];
  fs.writeFileSync(LINES_OUT, JSON.stringify({ note: "Short snow-report lines from each resort's status page, for writing parsers (not shown on pages).", resorts: lines }, null, 2) + "\n");
  const n = Object.values(fresh).filter((x) => x.lifts).length;
  console.log(`read ${Object.keys(fresh).length} status pages; ${n} with a lift count`);
}

if (process.argv[1] && fileURLToPath(import.meta.url) === path.resolve(process.argv[1])) await main();
