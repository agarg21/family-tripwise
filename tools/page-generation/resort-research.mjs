// Per-resort research records for the ski sprint (owner D64; schema docs/plan/ski-sprint-2026-11-29.md).
// Each fact carries a verbatim quote, its official URL and the day it was read; prices hide 30 days after
// their read. The page shows the parent-facing `text`, with the source linked next to it.
import { readFileSync, readdirSync, existsSync } from "node:fs";

const DIR = new URL("./resort-research/", import.meta.url);
const MAX_PRICE_AGE_DAYS = 30;
const MONTHS = ["Jan", "Feb", "Mar", "Apr", "May", "Jun", "Jul", "Aug", "Sep", "Oct", "Nov", "Dec"];
const e = (v) => String(v ?? "").replaceAll("&", "&amp;").replaceAll("<", "&lt;").replaceAll(">", "&gt;").replaceAll('"', "&quot;").replaceAll("'", "&#39;");
const short = (iso) => { const [, m, d] = iso.split("-").map(Number); return `${MONTHS[m - 1]} ${d}`; };
const ageDays = (from, to) => (Date.parse(`${to}T00:00:00Z`) - Date.parse(`${from}T00:00:00Z`)) / 86400000;
const poss = (name) => `${e(name)}${/s$/.test(name) ? "'" : "'s"}`;
const hasPrice = (s) => /\$\d/.test(String(s ?? ""));
const ISO = /^\d{4}-\d{2}-\d{2}$/;

export const PRICE_FIELDS = new Set(["lesson_price", "adult_day_ticket", "child_day_ticket", "childcare", "season_pass", "deal", "kids_ski_free", "tubing", "parking"]);
export const FIELDS = ["lesson_ages", "lesson_price", "childcare", "child_ticket_ages", "kids_ski_free", "adult_day_ticket", "child_day_ticket",
  "season_pass", "deal", "nearest_airport", "shuttle", "train", "drive_estimate", "parking", "tubing", "indoor_backup", "snowmaking", "beginner_area"];

// The hand-record tests in tools/resort-conditions.test.mjs pin dated text and set this to read without the sprint files.
const OFF = () => process.env.NO_RESORT_RESEARCH === "1";
export function researchSlugs() {
  if (OFF() || !existsSync(DIR)) return [];
  return readdirSync(DIR).filter((f) => /^[a-z0-9-]+\.json$/.test(f)).map((f) => f.replace(/\.json$/, "")).sort();
}
export function researchFor(slug) {
  if (OFF()) return null;
  const p = new URL(`./${slug}.json`, DIR);
  return existsSync(p) ? JSON.parse(readFileSync(p, "utf8")) : null;
}

const HAND = () => JSON.parse(readFileSync(new URL("./resort-conditions.json", import.meta.url), "utf8")).resorts;
/** Research-only resorts that get a page: not hand-kept, publish not false, a feed key and at least 3 quoted facts (D64 data bar). */
export function researchOnlySlugs() {
  const hand = HAND();
  // Bar (integrity review 11-29 P3): 5+ usable facts, 2+ of them for kids, 1+ on tickets or getting there.
  const KIDS = ["lesson_ages", "lesson_price", "childcare", "child_ticket_ages", "kids_ski_free", "beginner_area"];
  const TRIP = ["adult_day_ticket", "child_day_ticket", "season_pass", "deal", "nearest_airport", "drive_estimate", "shuttle", "train", "parking"];
  return researchSlugs().filter((s) => {
    const r = researchFor(s);
    const f = usableFacts(r);
    return !hand[s] && r?.publish !== false && r?.feed_key && f.length >= 5 && f.filter((x) => KIDS.includes(x.field)).length >= 2 && f.some((x) => TRIP.includes(x.field));
  });
}
const STATE_SHORT = { "New York": "NY" };
/** [path, label, region] for the site chrome, sorted by region then name. */
export function researchGuides() {
  return researchOnlySlugs().map((s) => { const r = researchFor(s); const st = String(r.town).split(",").pop().trim(); return [`ski/${s}-conditions.html`, `${r.name} conditions (${STATE_SHORT[st] ?? st})`, r.region ?? ""]; })
    .sort((a, b) => a[2].localeCompare(b[2]) || a[1].localeCompare(b[1]));
}
const official = (url, rec) => /^https:\/\//.test(url ?? "");
/** Errors for one research record: every shown fact must carry a quote, an https source and a read date. */
export function validateResearch(rec) {
  const errors = [];
  for (const k of ["slug", "name", "town", "observed_on"]) if (!rec?.[k]) errors.push(`missing ${k}`);
  if (rec?.observed_on && !ISO.test(rec.observed_on)) errors.push("observed_on");
  for (const [k, u] of Object.entries(rec?.links ?? {})) if (u && !/^https?:\/\//.test(u)) errors.push(`link ${k}`);
  for (const k of ["ticket_alert", "not_open"]) {
    const a = rec?.[k];
    if (a && (!a.text || !a.quote || !official(a.url, rec) || !ISO.test(a.observed_on ?? ""))) errors.push(`${k}: needs text, quote, https url and observed_on`);
    if (a && hasPrice(a.text)) errors.push(`${k} holds a price`);
  }
  // Posted lift hours (S1c slice 2): an https hours page, its words, its own words that the season is running (a seasonal
  // table alone is no sign the hill opened: integrity P3 12-30), the read date and dated rows (weekday 0 = Sunday).
  const ph = rec?.posted_hours;
  if (ph && (!official(ph.url, rec) || !ph.quote || !ph.operating_quote || !ISO.test(ph.observed_on ?? "") || !Array.isArray(ph.days) || !ph.days.length)) errors.push("posted_hours: needs https url, quote, observed_on and days");
  for (const d of ph?.days ?? []) if (!ISO.test(d.from ?? "") || !ISO.test(d.to ?? "") || d.from > d.to || !/^\d{1,2}(:\d\d)?(am|pm) to \d{1,2}(:\d\d)?(am|pm)$/.test(d.hours ?? "") || (d.dow && !(Array.isArray(d.dow) && d.dow.every((x) => Number.isInteger(x) && x >= 0 && x <= 6)))) errors.push(`posted_hours: bad day row ${JSON.stringify(d)}`);
  const st = rec?.cams_stalled;
  if (st && (!ISO.test(st.since ?? "") || !ISO.test(st.checked ?? "") || st.since > st.checked || !st.source)) errors.push("cams_stalled: needs since <= checked (ISO) and source");
  if (rec?.ticket_alert && (!rec.ticket_alert.big || !ISO.test(rec.ticket_alert.until ?? ""))) errors.push("ticket_alert: needs big and an ISO until date");
  for (const f of rec?.facts ?? []) {
    const tag = `fact ${f.field}`;
    if (!FIELDS.includes(f.field)) errors.push(`${tag}: unknown field`);
    if (!f.text || !f.quote || !official(f.url, rec) || !ISO.test(f.observed_on ?? "")) errors.push(`${tag}: needs text, quote, https url and observed_on`);
    if (hasPrice(f.text) && !PRICE_FIELDS.has(f.field)) errors.push(`${tag}: price in a non-price field`);
    if (hasPrice(f.text) && !f.price_basis) errors.push(`${tag}: price needs price_basis`);
    // A dollar figure on the page must be in the quote (no arithmetic or rounding of our own).
    for (const m of String(f.text).match(/\$\d{1,3}(?:,\d{3})+(?:\.\d+)?|\$\d+(?:\.\d+)?/g) ?? []) if (!String(f.quote).replace(/\s/g, "").includes(m.replace(/\s/g, ""))) errors.push(`${tag}: ${m} not in quote`);
    // Vail Resorts home pages list "Children (Ages 0-12)" in a second age picker after the lift-ticket one
    // (which says "Child (Ages 5 - 12)"); it is not a lift ticket age band (Dec 26 read, 5 resorts).
    if (f.field === "child_ticket_ages" && /children \(ages 0\s*-\s*12\)/i.test(String(f.quote))) errors.push(`${tag}: "Children (Ages 0-12)" is not the lift ticket age picker`);
  }
  return errors;
}

/** Facts fit to show today: prices older than 30 days drop out; anything without its source is never kept. */
const MONTH_IX = { jan: 1, feb: 2, mar: 3, apr: 4, may: 5, jun: 6, jul: 7, aug: 8, sep: 9, oct: 10, nov: 11, dec: 12 };
/** ISO dates a deal line names ("11/30", "Nov 30", "December 7"), in the season that starts in the read's year. */
export function namedDates(text, read) {
  const y = Number(read.slice(0, 4)), out = [];
  const iso = (m, d) => `${m < 7 && Number(read.slice(5, 7)) >= 7 ? y + 1 : y}-${String(m).padStart(2, "0")}-${String(d).padStart(2, "0")}`;
  for (const m of String(text).matchAll(/\b(1[0-2]|0?[1-9])\/([0-3]?\d)\b/g)) out.push(iso(Number(m[1]), Number(m[2])));
  for (const m of String(text).matchAll(/\b(Jan|Feb|Mar|Apr|May|Jun|Jul|Aug|Sep|Oct|Nov|Dec)[a-z]*\.?\s+([0-3]?\d)(?:st|nd|rd|th)?\b(?:\s*(?:to|through|thru|-|–|—)\s*([0-3]?\d)\b(?!\s*(?:am|pm|:)))?/gi)) {
    const mo = MONTH_IX[m[1].slice(0, 3).toLowerCase()];
    out.push(iso(mo, Number(m[2])));
    // The end of a "December 12 to 18" range (integrity review cycle 2).
    if (m[3] && Number(m[3]) >= Number(m[2])) out.push(iso(mo, Number(m[3])));
  }
  return out;
}
/** A deal shows only while a date it names is today or later; a deal with no date shows with "no end date posted". */
// Integrity review 11-29 (P1): anything dated drops once its last named date passes; a sale with no end date
// is not shown; an undated temporary price ("until more terrain opens") shows for 7 days after its read.
const TIMED = /\b(through|thru|until|ends?|ending|valid|book (by|before)|sale|offer|deal|special|week|weekend|only|limited|event|\d+\s*-\s*\d+)\b/i;
function dealLive(f, today) {
  const both = `${f.text} ${f.quote}`;
  const d = namedDates(both, f.observed_on);
  // Any fact whose named dates have all passed is old news (integrity cycle 2: "book … by Dec 1", "opens Dec 18").
  if (d.length) return d.some((x) => x >= today);
  if (/\b(sale|black friday|cyber|limited[- ]time|flash)\b/i.test(both)) return false;
  if (/\buntil\b|early[- ]season|this (week|weekend)\b/i.test(both)) return ageDays(f.observed_on, today) <= 7;
  return true;
}
/** Every number in the parent-facing text must be in the quote, whole (integrity review 11-29 P2: 95 facts said more). */
export function numbersBacked(f) {
  const nums = (x) => String(x ?? "").replace(/(\d),(\d{3})/g, "$1$2").match(/\d+(?:\.\d+)?/g) ?? [];
  const q = new Set(nums(f.quote));
  return nums(f.text).every((n) => q.has(n));
}
// A bare menu label ("Free Tubing", "Ikon Add On") is page chrome, not a fact.
const substantive = (f) => String(f.quote).trim().split(/\s+/).length >= 3 || /\d/.test(f.quote);
export const usableFacts = (rec) => (rec?.facts ?? []).filter((f) => f.text && f.url && f.quote && numbersBacked(f) && substantive(f));
export function shownFacts(rec, today) {
  // A fact read after "today" (a test or replay date) is not shown either.
  return usableFacts(rec).filter((f) => ageDays(f.observed_on, today) >= 0 && !(hasPrice(f.text) && ageDays(f.observed_on, today) > MAX_PRICE_AGE_DAYS) && dealLive(f, today))
    .map((f) => (f.field === "deal" && !namedDates(`${f.text} ${f.quote}`, f.observed_on).length ? { ...f, text: `${f.text.replace(/\.$/, "")} (no end date posted).` } : f));
}
/** A resort's own sold-out notice for named dates (12-19, Deer Valley Dec 28 to Jan 1): leads the kid-ticket tile and the
 * ticket section until its last date, then drops. */
export const ticketAlert = (rec, today) => (rec?.ticket_alert && rec.ticket_alert.observed_on <= today && rec.ticket_alert.until >= today ? rec.ticket_alert : null);
const pick = (facts, field) => facts.filter((f) => f.field === field);
const dollars = (s) => { const m = String(s ?? "").match(/\$(\d[\d,]*(?:\.\d+)?)/); return m ? Number(m[1].replaceAll(",", "")) : null; };
const host = (u) => { try { return new URL(u).hostname.replace(/^www\./, ""); } catch { return ""; } };
const srcLink = (f) => `<a href="${e(f.url)}">${e(host(f.url))}</a>, read&nbsp;${e(short(f.observed_on))}`;

/** Family-of-4 day-ticket estimate: 2 adults + 2 kids, only from an adult and a child price read the same day
 * on the resort's own page with the same stated basis; otherwise the card says what to check. */
export function familyCost(rec, facts) {
  const a = pick(facts, "adult_day_ticket").find((f) => dollars(f.value ?? f.text) !== null);
  const c = pick(facts, "child_day_ticket").find((f) => dollars(f.value ?? f.text) !== null);
  if (!a || !c || a.observed_on !== c.observed_on) return { ok: false, a, c };
  const A = dollars(a.value ?? a.text), C = dollars(c.value ?? c.text);
  const from = /\bfrom\b|starting/i.test(`${a.price_basis} ${c.price_basis} ${a.text} ${c.text}`);
  return { ok: true, a, c, A, C, total: 2 * A + 2 * C, from };
}

/** Day-ticket prices per adult and per kid, so a family mixes and matches its own party (owner D65, 11-30:
 * "show price per adult and per kid"), with the free age for small kids; no family sum. */
// A price fact may carry `card_note`: a short buying condition shown on the card and kid tile (persona P2 12-10,
// Windham: "$45" read as buyable online, but the 6 & Under ticket is sold in person only).
export function ticketPrices(facts) {
  const a = pick(facts, "adult_day_ticket").find((f) => dollars(f.value ?? f.text) !== null);
  const c = pick(facts, "child_day_ticket").find((f) => dollars(f.value ?? f.text) !== null);
  return { a, c, free: pick(facts, "kids_ski_free")[0], any: Boolean(a || c) };
}
export function costCard(rec, facts) {
  const name = rec.name;
  const tix = rec.links?.tickets;
  const check = tix ? ` <a href="${e(tix)}">${poss(name)} ticket page</a>` : ` ${poss(name)} ticket page`;
  const tp = ticketPrices(facts);
  if (tp.any) {
    // A weekday-only "from" price says so (persona P2 12-06, Bear Creek: weekends cost more).
    const from = (f) => (/\bfrom\b|starting/i.test(`${f.price_basis} ${f.text}`) ? (/\bweekdays?\b/i.test(f.text) ? "weekdays from " : "from ") : "");
    const n = (f) => `$${dollars(f.value ?? f.text).toLocaleString("en-US")}`;
    const ages = tp.c && (String(`${tp.c.text} ${tp.c.price_basis}`).match(/\(?(?:ages?\s*)?(\d{1,2}\s*[-–]\s*\d{1,2})\)?/i)?.[1]?.replace(/\s*[-–]\s*/, "–") ?? String(`${tp.c.text} ${tp.c.price_basis}`).match(/\b(\d{1,2} and (?:under|younger))\b/i)?.[1]);
    const tile = (label, f) => `<div><p>${label}</p><p><strong>${f ? `${from(f)}${n(f)}` : "Not listed"}</strong></p></div>`;
    const read = (tp.a ?? tp.c).observed_on;
    return `<div class="spend-save ski-cost" role="group" aria-label="Lift ticket prices"><p class="ss-title">One-day lift ticket, per person</p>
          <div class="ss-row ski-cost-row">${tile("Adult", tp.a)}${tile(`Kid${ages ? ` ${e(ages)}` : ""}`, tp.c)}</div>
          ${tp.free ? `<p class="ski-cost-free"><strong>${/\bpass\b/i.test(tp.free.text) ? "Kids' season pass" : "Younger kids"}:</strong> ${e(tp.free.text)}</p>` : ""}${[["Adult ticket", tp.a], ["Kid ticket", tp.c]].filter(([, f]) => f?.card_note).map(([l, f]) => `<p class="ski-cost-free"><strong>${l}:</strong> ${e(f.card_note)}</p>`).join("")}
          <p class="holiday-note">${poss(name)} listed prices, read ${e(short(read))}; mix and match for your family and check${check} for your dates.</p>
          <details class="review-more"><summary>Price basis</summary>${tp.a ? `<p>Adult: ${e(tp.a.price_basis)}.</p>` : ""}${tp.c ? `<p>Kid: ${e(tp.c.price_basis)}.</p>` : ""}</details></div>`;
  }
  // What was read, even without ticket prices (persona P1 11-29), each line labelled with what it prices.
  const LBL = { lesson_price: "Lesson", childcare: "Childcare" };
  const known = [...pick(facts, "lesson_price"), ...pick(facts, "childcare").filter((f) => hasPrice(f.text))].slice(0, 2)
    .map((f) => `<li><strong>${LBL[f.field]}:</strong> ${e(f.text)} <small>${srcLink(f)}</small></li>`);
  const extra = (rec.extra_known ?? []).slice(0, Math.max(0, 2 - known.length));
  const blocked = (rec.blocked ?? []).some((u) => rec.links?.tickets && String(u).includes(String(rec.links.tickets).replace(/^https?:\/\/(www\.)?/, "").split(/[?#]/)[0]));
  const why = blocked ? `${poss(name)} ticket page doesn't allow automated readers like ours` : `${poss(name)} ticket page didn't list adult and kid day prices as text when we read it (some resorts price by date in a booking tool)`;
  // Lesson and childcare prices live in the kids table now (persona P2 11-30: "no lift ticket prices" then childcare).
  const list = [];
  // Still useful without prices (persona P2 11-30): the free age and a current ticket deal, if the page lists them.
  const deal = pick(facts, "deal").find((f) => /ticket/i.test(f.text));
  const more = [tp.free && `<p><strong>${/\bpass\b/i.test(tp.free.text) ? "Kids' season pass" : "Younger kids"}:</strong> ${e(tp.free.text)} <small>${srcLink(tp.free)}</small></p>`, deal && `<p><strong>Ticket deal:</strong> ${e(deal.text)} <small>${srcLink(deal)}</small></p>`].filter(Boolean).join("");
  return `<div class="spend-save spend-save-missing" role="group" aria-label="Lift ticket prices"><p class="ss-title">One-day lift ticket, per person</p><p class="ss-lead">Day prices not listed</p>${list.length ? `<ul class="ski-cost-known">${list.join("")}</ul>` : ""}${more}<p>${why}. Check${check} for your dates.</p></div>`;
}

const KIDS_ROWS = [
  ["lesson_ages", "Lessons"], ["lesson_price", "Lesson price"], ["childcare", "Childcare"], ["beginner_area", "Learning area"],
  ["child_ticket_ages", "Kids' tickets"], ["kids_ski_free", "Kids ski free"], ["tubing", "Tubing"], ["indoor_backup", "If the snow is thin"],
];
const DEAL_ROWS = [["deal", "Deal"], ["season_pass", "Passes"]];
const TRAVEL_ROWS = [["drive_estimate", "Drive"], ["nearest_airport", "Fly"], ["train", "Train"], ["shuttle", "Shuttle"], ["parking", "Parking"]];

// One card per topic (persona P3 11-29: two "Lessons" cards); each fact keeps its own source and read date (shown once per run of same-source facts).
function rows(facts, spec) {
  return spec.map(([field, label]) => {
    const list = pick(facts, field).slice(0, 3);
    // Dedupe sources (G19 P2): consecutive facts from the same page and read date show that source once, after the last of them.
    const same = (a, b) => b && a.url === b.url && a.observed_on === b.observed_on;
    return list.length ? `<div><dt>${e(label)}</dt><dd>${list.map((f, i) => `<span class="ski-fact">${e(f.text)}${same(f, list[i + 1]) ? "" : ` <small>${srcLink(f)}</small>`}</span>`).join("")}</dd></div>` : "";
  }).filter(Boolean).join("\n          ");
}
export function kidsFacts(facts) { return rows(facts, KIDS_ROWS); }
/** Kids facts as table items: one per fact, labelled by topic, with its dated source link. */
export function kidItems(facts) {
  // One row per product (persona P2 11-30): lesson prices join Lessons, kid day prices join Kids' tickets.
  const JOIN = { "Lesson price": "Lessons", "Kids ski free": "Kids' tickets" };
  const PRICED = new Set(["lesson_price", "childcare", "child_day_ticket", "tubing"]);
  return [...KIDS_ROWS, ["child_day_ticket", "Kids' tickets"]].flatMap(([field, label]) => pick(facts, field).slice(0, 3).map((f) => ({ label: JOIN[label] ?? label, text: f.text, src: srcLink(f), price: PRICED.has(field) ? undefined : false, ...(f.short ? { short: f.short } : {}) })));
}
// Ages and prices pulled verbatim out of each fact's text, so the table never states more than the fact
// (integrity review 11-30): only age-labelled numbers ("ages 3-6", "6 and under", "18 to 36 months"), never dates,
// heights, clock times or booking windows; adult bands (13+) never land in a kids row.
const AGE_PATTERNS = [
  /\bages?\s+(\d{1,2}\s+and\s+\d{1,2})\b/gi,
  /\bfrom (?:the )?ages?\s+(\d{1,2})\b(?!\s*(?:-|–|to|and|&|months?|years?|weeks?))/gi,
  /\bages?\s+(\d{1,2}(?:\.\d)?(?:\s*(?:weeks?|months?|years?))?(?:\s*(?:-|–|to|through)\s*\d{1,2}(?:\.\d)?(?:\s*(?:months?|years?))?|\s*(?:and|&)\s*(?:under|up|older|younger)|\+)?)/gi,
  /(?<![\d.])(\d{1,2}\s*(?:weeks?|months?)\s*(?:-|–|to)\s*\d{1,2}\s*(?:months?|years?))/gi,
  /(?<![\d.])(\d{1,2}(?:\.\d)?\s*(?:-|–|to)\s*\d{1,2}\s*(?:years?|yrs?|months?)(?:\s*old)?)/gi,
  /\b(?:kids|children|child|toddlers?)\s+(\d{1,2}\s+(?:and|&)\s+(?:under|younger))/gi,
];
export function agesIn(text) {
  const t = String(text);
  if (/\bno (childcare|daycare|child care)\b|doesn't offer|does not offer|don't mention|doesn't mention|not mention|none named|not offered|isn't offered/i.test(t)) return "";
  const out = [];
  for (const re of AGE_PATTERNS) for (const m of t.matchAll(re)) {
    let x = m[1].replace(/\s*(?:-|to|through|and)\s*(?=\d)/i, "–").replace(/\s+/g, " ").trim();
    if (/^from/i.test(m[0])) x = `${x} and up`;
    const lo = Number(x.match(/\d+/)?.[0]);
    if (!/months?|weeks?/i.test(x) && lo >= 13) continue;
    if (!out.some((o) => o.includes(x) || x.includes(o))) out.push(x);
  }
  return out.slice(0, 2).join(", ");
}
const MONEY = /\$\d{1,3}(?:,\d{3})+(?:\.\d\d)?|\$\d+(?:\.\d\d)?/g;
const NOT_KID_PRICE = /adult|parent|senior|card\b|fee\b|pack\b|quad|save|\boff\b(?!-)|discount|add-on|added|additional|\bmore\b|extended|extra\b|surcharge|upgrade|deposit|processing|parking|teen|box lunch|lunch add-on|lunch:/i;
/** "$X" for one listed price, "from $X" for several (the lowest), so unrelated amounts are never shown as a range. */
export function pricesIn(text) {
  const n = (String(text).match(MONEY) ?? []).map((x) => [x, Number(x.slice(1).replaceAll(",", ""))]);
  if (!n.length) return "";
  const lo = n.reduce((a, b) => (b[1] < a[1] ? b : a));
  return n.length === 1 || n.every((x) => x[1] === lo[1]) ? lo[0] : `from ${lo[0]}`;
}
export const kidPriceText = (text) => (NOT_KID_PRICE.test(String(text)) ? "" : String(text));
/** "What · Ages · Prices listed" table (owner 11-30), one row per topic with ages or prices; every fact, with its
 * source, stays in the "Details and sources" list below it. */
// `rows` (hand record `table_rows`): what a row should say when the picked-out ages or lowest price mislead, for example
// tubing that isn't open yet or holiday lesson prices (persona P2 12-19); used until its date, then the row computes again.
export function kidsTable(items, rows = {}) {
  const byTopic = new Map();
  for (const it of items) {
    const a = agesIn(it.text), p = it.price === false ? "" : pricesIn(kidPriceText(it.text));
    // A hand row (`table_rows`, dated or not) keeps its topic even when the text has no ages or prices (Winter Park tubing sold out, 12-26).
    if (!a && !p && !it.short && !rows[it.label]) continue;
    const row = byTopic.get(it.label) ?? { ages: [], prices: [], short: [] };
    if (a) row.ages.push(a);
    if (p) row.prices.push(kidPriceText(it.text));
    // A no-price offer's own short label ("Free with a kids lesson"), so the cell doesn't read "Not listed" beside
    // a free offer (persona P1 12-13, Winter Park).
    if (it.short) row.short.push(it.short);
    byTopic.set(it.label, row);
  }
  if (!byTopic.size) return "";
  const cell = (xs, none) => e([...new Set(xs)].slice(0, 2).join("; ") || none);
  return `<div class="holiday-table-wrap"><table class="holiday-table ski-kids-table"><thead><tr><th scope="col">What</th><th scope="col">Ages</th><th scope="col">Prices listed</th></tr></thead><tbody>
${[...byTopic].map(([label, r]) => `            <tr><th scope="row">${e(label)}</th><td>${e(rows[label]?.ages ?? ([...new Set(r.ages.join(", ").split(", "))].slice(0, 3).join(", ") || "–"))}</td><td>${e(rows[label]?.price ?? (pricesIn(r.prices.join(" ")) || r.short[0] || "Not listed"))}</td></tr>`).join("\n")}
          </tbody></table></div>`;
}
export function dealFacts(facts) { return rows(facts, DEAL_ROWS); }
export function travelFacts(facts) { return rows(facts, TRAVEL_ROWS); }

// Directions links from the nearest big gateways by region (a Google Maps route for the family to check, never a time we state).
const GATEWAYS = {
  Northeast: ["New York City", "Boston"], "Mid-Atlantic": ["New York City", "Washington, DC"], Southeast: ["Washington, DC", "Charlotte"],
  Midwest: ["Chicago", "Minneapolis"], Rockies: ["Denver", "Salt Lake City"], Southwest: ["Albuquerque", "Phoenix"],
  "West Coast": ["San Francisco", "Los Angeles"], "Pacific Northwest": ["Seattle", "Portland"], Alaska: ["Anchorage"],
};
const STATE_GATEWAYS = {
  Vermont: ["New York City", "Boston"], "New Hampshire": ["Boston", "New York City"], Maine: ["Boston", "Portland, Maine"], "New York": ["New York City", "Buffalo"],
  Pennsylvania: ["Philadelphia", "Pittsburgh", "New York City"], Maryland: ["Washington, DC", "Baltimore"], Virginia: ["Washington, DC", "Richmond"], "West Virginia": ["Washington, DC", "Pittsburgh"],
  "North Carolina": ["Charlotte", "Raleigh"], Michigan: ["Detroit", "Grand Rapids"], Ohio: ["Cleveland", "Columbus"], Minnesota: ["Minneapolis"], Wisconsin: ["Milwaukee", "Chicago"],
  "South Dakota": ["Rapid City", "Denver"], Colorado: ["Denver"], Utah: ["Salt Lake City"], Wyoming: ["Jackson", "Salt Lake City"], Idaho: ["Boise", "Spokane"], Montana: ["Bozeman", "Missoula"],
  "New Mexico": ["Albuquerque", "Santa Fe"], Arizona: ["Phoenix"], Nevada: ["Reno", "Las Vegas"], California: ["San Francisco", "Los Angeles", "Sacramento"], Oregon: ["Portland, Oregon"],
  Washington: ["Seattle", "Spokane"], Alaska: ["Anchorage"],
};
export function gatewayLinks(rec) {
  const st = String(rec.town ?? "").split(",").pop().trim();
  const g = rec.gateways ?? STATE_GATEWAYS[st] ?? GATEWAYS[rec.region] ?? ["New York City"];
  const dest = encodeURIComponent(`${rec.name}, ${rec.town}`);
  return g.map((city) => `<a href="https://www.google.com/maps/dir/?api=1&amp;origin=${encodeURIComponent(city)}&amp;destination=${dest}">From ${e(city)}</a>`).join(" · ");
}

/** The resort's own pages as one-tap buttons (owner 11-29: "easy links to the resort's cam and conditions pages"). */
export function quickLinks(rec, camPage, statusPage) {
  const l = rec?.links ?? {};
  const items = [[camPage || l.cams, "Live cams"], [statusPage || l.report, /status\.aspx/.test(statusPage || l.report || "") ? "Lift status" : "Snow report"], [l.trail_map, "Trail map"], [l.tickets, "Lift tickets"]].filter(([u]) => u);
  return items.length ? `<nav class="ski-links${items.length % 2 ? " ski-links-odd" : ""}" aria-label="${e(rec.name)} official pages">${items.map(([u, t], i) => `<a class="button secondary" href="${e(u)}">${e(t)}</a>`).join("")}</nav>` : "";
}

/** The page "Is it open?" reads (owner 11-30: Beaver Creek showed "Check live" because it had none). Vail Resorts
 * sites keep lift counts on their status page, not the snow report or cams page: the western brands at
 * terrain-and-lift-status.aspx (as Breckenridge, Vail and Keystone do), the eastern ones at lift-and-terrain-status.aspx
 * (as Hunter and Seven Springs do). Other resorts keep their own report page. */
export function statusPageFor(rec) {
  const report = rec?.links?.report, cams = rec?.links?.cams ?? rec?.cam_page;
  const vail = [report, cams].find((u) => /\/the-mountain\/mountain-conditions\//.test(u ?? ""));
  if (vail && !/(terrain-and-lift|lift-and-terrain)-status\.aspx/.test(report ?? "")) {
    const base = `${new URL(vail).origin}/the-mountain/mountain-conditions/`;
    return `${base}${/snow-and-weather-report|mountain-cams\.aspx/.test(report ?? "") ? "lift-and-terrain-status.aspx" : "terrain-and-lift-status.aspx"}`;
  }
  return report ?? null;
}
