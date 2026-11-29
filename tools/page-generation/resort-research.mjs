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
  return researchSlugs().filter((s) => { const r = researchFor(s); return !hand[s] && r?.publish !== false && r?.feed_key && (r.facts ?? []).length >= 3; });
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
  for (const f of rec?.facts ?? []) {
    const tag = `fact ${f.field}`;
    if (!FIELDS.includes(f.field)) errors.push(`${tag}: unknown field`);
    if (!f.text || !f.quote || !official(f.url, rec) || !ISO.test(f.observed_on ?? "")) errors.push(`${tag}: needs text, quote, https url and observed_on`);
    if (hasPrice(f.text) && !PRICE_FIELDS.has(f.field)) errors.push(`${tag}: price in a non-price field`);
    if (hasPrice(f.text) && !f.price_basis) errors.push(`${tag}: price needs price_basis`);
    // A dollar figure on the page must be in the quote (no arithmetic or rounding of our own).
    for (const m of String(f.text).match(/\$\d{1,3}(?:,\d{3})+(?:\.\d+)?|\$\d+(?:\.\d+)?/g) ?? []) if (!String(f.quote).replace(/\s/g, "").includes(m.replace(/\s/g, ""))) errors.push(`${tag}: ${m} not in quote`);
  }
  return errors;
}

/** Facts fit to show today: prices older than 30 days drop out; anything without its source is never kept. */
export function shownFacts(rec, today) {
  // A fact read after "today" (a test or replay date) is not shown either.
  return (rec?.facts ?? []).filter((f) => f.text && f.url && f.quote && ageDays(f.observed_on, today) >= 0 && !(hasPrice(f.text) && ageDays(f.observed_on, today) > MAX_PRICE_AGE_DAYS));
}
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

export function costCard(rec, facts) {
  const fc = familyCost(rec, facts);
  const name = rec.name;
  const tix = rec.links?.tickets;
  const check = tix ? ` <a href="${e(tix)}">${poss(name)} ticket page</a>` : ` ${poss(name)} ticket page`;
  if (!fc.ok) {
    const one = fc.a ?? fc.c;
    const known = one ? ` ${e(one.text)} (${srcLink(one)}).` : "";
    return `<div class="spend-save spend-save-missing" role="group" aria-label="Lift tickets for a family of 4"><p class="ss-title">Lift tickets for 2 adults + 2 kids, one day</p><p class="ss-lead">No family total yet</p><p>${poss(name)} prices change by date or weren't both listed.${known} Check${check} for your dates.</p></div>`;
  }
  const n = (x) => `$${x.toLocaleString("en-US")}`;
  return `<div class="spend-save" role="group" aria-label="Lift tickets for a family of 4"><p class="ss-title">Lift tickets for 2 adults + 2 kids, one day (estimate)</p>
          <div class="ss-row"><div><p>Adult</p><p><strong>${fc.from ? "from " : ""}${n(fc.A)}</strong></p></div><div><p>Child</p><p><strong>${fc.from ? "from " : ""}${n(fc.C)}</strong></p></div><div><p>Family of 4</p><p><strong>≈ ${fc.from ? "from " : ""}${n(fc.total)}</strong></p></div></div>
          <p class="holiday-note">${e(fc.a.price_basis)}${fc.c.price_basis !== fc.a.price_basis ? `; child: ${e(fc.c.price_basis)}` : ""}. Our sum of ${poss(name)} listed prices, read ${e(short(fc.a.observed_on))}; check${check} for your dates.</p></div>`;
}

const KIDS_ROWS = [
  ["lesson_ages", "Lessons"], ["lesson_price", "Lesson price"], ["childcare", "Childcare"], ["beginner_area", "Learning area"],
  ["child_ticket_ages", "Kids' tickets"], ["kids_ski_free", "Kids ski free"], ["tubing", "Tubing"], ["indoor_backup", "If the snow is thin"],
];
const DEAL_ROWS = [["deal", "Deal"], ["season_pass", "Passes"]];
const TRAVEL_ROWS = [["drive_estimate", "Drive"], ["nearest_airport", "Fly"], ["train", "Train"], ["shuttle", "Shuttle"], ["parking", "Parking"]];

function rows(facts, spec) {
  return spec.flatMap(([field, label]) => pick(facts, field).slice(0, 2).map((f) => `<div><dt>${e(label)}</dt><dd>${e(f.text)} <small>${srcLink(f)}</small></dd></div>`)).join("\n          ");
}
export function kidsFacts(facts) { return rows(facts, KIDS_ROWS); }
export function dealFacts(facts) { return rows(facts, DEAL_ROWS); }
export function travelFacts(facts) { return rows(facts, TRAVEL_ROWS); }

// Directions links from the nearest big gateways by region (a Google Maps route for the family to check, never a time we state).
const GATEWAYS = {
  Northeast: ["New York City", "Boston"], "Mid-Atlantic": ["New York City", "Washington, DC"], Southeast: ["Washington, DC", "Charlotte"],
  Midwest: ["Chicago", "Minneapolis"], Rockies: ["Denver", "Salt Lake City"], Southwest: ["Albuquerque", "Phoenix"],
  "West Coast": ["San Francisco", "Los Angeles"], "Pacific Northwest": ["Seattle", "Portland"], Alaska: ["Anchorage"],
};
export function gatewayLinks(rec) {
  const g = GATEWAYS[rec.region] ?? ["New York City"];
  const dest = encodeURIComponent(`${rec.name}, ${rec.town}`);
  return g.map((city) => `<a href="https://www.google.com/maps/dir/?api=1&amp;origin=${encodeURIComponent(city)}&amp;destination=${dest}">From ${e(city)}</a>`).join(" · ");
}

/** The resort's own pages as one-tap buttons (owner 11-29: "easy links to the resort's cam and conditions pages"). */
export function quickLinks(rec, camPage, statusPage) {
  const l = rec?.links ?? {};
  const items = [[camPage || l.cams, "Live cams"], [statusPage || l.report, "Snow report"], [l.trail_map, "Trail map"], [l.tickets, "Lift tickets"]].filter(([u]) => u);
  return items.length ? `<nav class="ski-links" aria-label="${e(rec.name)} official pages">${items.map(([u, t], i) => `<a class="button ${i === 0 ? "primary" : "secondary"}" href="${e(u)}">${e(t)}</a>`).join("")}</nav>` : "";
}
