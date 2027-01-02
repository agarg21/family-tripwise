// /ski/<resort>-conditions.html (QUEUE G19; owner D47/D48; spec docs/plan/resort-conditions-pages.md).
// One data file (resort-conditions.json) for official dated facts; the cam read comes only from the snowcam
// feed (`feed` argument), never from typed text. With no feed, an unpublished resort, or a read older than
// 6 hours the card says "No read" and makes no condition claim. Dollar figures hide 30 days after their read.
import { readFileSync } from "node:fs";
import { contributorCredit } from "./contributors.mjs";
import { siteHeader, siteEnd, addHolidayLink, SMALL_MOUNTAINS } from "./site-chrome.mjs";
import { placeSitePageHero } from "./hero-photos.mjs";
import { easternDate } from "./sitemap.mjs";
import { withLinkPreview } from "./link-previews.mjs";
import { capMeta, META_MAX } from "./meta-description.mjs";
import { researchFor, researchSlugs, researchOnlySlugs, validateResearch, shownFacts, namedDates, costCard, familyCost, ticketPrices, kidsFacts, dealFacts, travelFacts, gatewayLinks, quickLinks, kidItems, kidsTable, agesIn, statusPageFor, ticketAlert } from "./resort-research.mjs";

export const resortData = () => JSON.parse(readFileSync(new URL("./resort-conditions.json", import.meta.url), "utf8"));
// Daily lift and trail counts read by code from each resort's own status page (tools/resort-status.mjs, D57).
export const statusData = () => {
  try { return JSON.parse(readFileSync(new URL("./resort-status.json", import.meta.url), "utf8")); } catch { return { resorts: {} }; }
};

// S8 (owner D95, 2027-01-01; ski-small-mountains-2027-01.md "S8"): a page must not ask a question it can't answer.
// Pilot pages first (D85 rule 4: Winter Park, Okemo, Beech Mountain, Alta, Sugarbush; live 59e96220, 01-02); every page
// from the next run (plan step 4: a fix that removes a failing element, no one-week wait).
export const S8_PAGES = ["winter-park", "okemo", "beech-mountain", "alta", "sugarbush"];
/** S8 is on for every ski page (the pilot list stays for the record and its tests). */
export const isS8 = () => true;
// Stable title list (S8 step 2): pages with no count or dated status on any of their last 7 daily reads, written by
// tools/ski-status-list.mjs (reviewed Mondays), so titles don't flip day to day.
export const noStatusList = () => {
  try { return JSON.parse(readFileSync(new URL("./resort-no-status.json", import.meta.url), "utf8")); } catch { return { slugs: [] }; }
};
/** S8 step 2 title for a page on the no-status list: no "open today" promise. ≤60 characters. */
export function noStatusTitle(name) {
  const options = [`${name} Snow Forecast, Webcams & Kids Tips`, `${name} Snow Forecast & Webcams`, `${name} Snow Forecast`];
  return options.find((o) => [...o].length <= TITLE_MAX) ?? options.at(-1);
}
/** S8 step 2 description for a page on the no-status list (the open question only where the page can answer it). */
export function noStatusMeta(name, kidsBits, ticketPricesShown = true) {
  const kids = kidsBits ? "kids' lesson ages, " : "";
  const what = ticketPricesShown === "partial" ? "the lift ticket prices it lists" : "adult and kid lift ticket prices";
  const options = ticketPricesShown ? [
    `${name} snow forecast from the National Weather Service, our dated webcam read, ${kids}${what}, and links to its own cams and snow report.`,
    `${name} snow forecast, our dated webcam read, ${kids}${what} and links to its cams and snow report.`
  ] : [
    `${name} snow forecast from the National Weather Service, our dated webcam read, ${kids}and links to its own cams, snow report and ticket page.`,
    `${name} snow forecast, our dated webcam read, ${kids}and links to its cams, snow report and ticket page.`
  ];
  return options.find((o) => [...o].length <= META_MAX) ?? capMeta(options.at(-1));
}

// Ski R7 (D84): each resort page links back to the city ski guide for its nearest guide city. A resort a guide
// lists by name (its conditions_links) says "More hills near <city>"; the rest of a state's resorts get the guide
// as "Closer hills for a day trip". Liberty says it is one hour from the Baltimore and Washington beltways, so it
// goes to the DC guide, not New York. No drive time is stated here.
export const CITY_GUIDES = {
  "new-york-city": "New York City", boston: "Boston", chicago: "Chicago", "washington-dc": "Washington, DC", "las-vegas": "Las Vegas",
};
const STATE_GUIDES = {
  Vermont: ["new-york-city", "boston"], "New Hampshire": ["boston"], Maine: ["boston"], Massachusetts: ["boston"],
  "New York": ["new-york-city"], "New Jersey": ["new-york-city"], Connecticut: ["new-york-city"], Pennsylvania: ["new-york-city"],
  Maryland: ["washington-dc"], Virginia: ["washington-dc"], "West Virginia": ["washington-dc"], Wisconsin: ["chicago"], Illinois: ["chicago"],
};
const guideListed = () => {
  try {
    const cities = JSON.parse(readFileSync(new URL("./ski-near-cities.json", import.meta.url), "utf8")).cities;
    return Object.fromEntries(Object.entries(cities).map(([c, v]) => [c, (v.conditions_links?.pages ?? []).map(([f]) => f.replace(/-conditions\.html$/, ""))]));
  } catch { return {}; }
};
export function cityGuidesFor(slug, r) {
  if (r.nyc_link === false) return { listed: [], near: [] };
  const lists = guideListed();
  const listed = Object.keys(CITY_GUIDES).filter((c) => (lists[c] ?? []).includes(slug));
  // A guide that lists the resort decides its city (Liberty, Brian Head); otherwise the state's guide city.
  const st = String(r.town ?? "").split(",").pop().trim();
  const near = (listed.some((c) => !(STATE_GUIDES[st] ?? []).includes(c)) ? [] : STATE_GUIDES[st] ?? []).filter((c) => !listed.includes(c));
  return { listed, near };
}
// Directions start where the resort's own page or our city guide puts its families (Ski R7): Liberty's getting-here
// page names the Baltimore and Washington beltways; Brian Head is in the Las Vegas guide, Wilmot in Chicago's.
export const SLUG_GATEWAYS = { liberty: ["Washington, DC", "Baltimore"], "brian-head": ["Las Vegas", "Salt Lake City"], wilmot: ["Chicago", "Milwaukee"] };
export function cityGuideLine(slug, r) {
  const { listed, near } = cityGuidesFor(slug, r);
  const a = (c) => `<a href="./skiing-near-${c}-with-kids.html">skiing near ${e(CITY_GUIDES[c])} with kids</a>`;
  const lines = [];
  if (listed.length && !near.length) lines.push(`More hills near ${listed.map((c) => e(CITY_GUIDES[c])).join(" and ")}: ${listed.map(a).join(" or ")}.`);
  else if (listed.length || near.length) lines.push(`Closer hills for a day trip: ${Object.keys(CITY_GUIDES).filter((c) => listed.includes(c) || near.includes(c)).map(a).join(" or ")}.`);
  return lines.map((l) => `        <p>${l}</p>\n`).join("");
}

export const resortPath = (slug) => `ski/${slug}-conditions.html`;
// The snowcam feed (docs/plan/resort-conditions-pages.md): the only interface to the cam pipeline.
export const FEED_URL = "https://raw.githubusercontent.com/agarg21/snowcam-feed/main/conditions.json";
// The same file at its second address (snowcam SC1, contract "Second address"): its token never expires; the first
// one stopped on 2026-12-15. Readers ask this one first and the other only when it fails or is over 6 hours old.
export const FEED_URL_2 = "https://raw.githubusercontent.com/agarg21/snowcam/feed/conditions.json";
export const FEED_URLS = [FEED_URL_2, FEED_URL];
/** The copy with the newer generated_at; a missing or undated copy never wins over a dated one. */
export function newerFeed(a, b) {
  const at = (f) => (f ? Date.parse(f.generated_at ?? "") || 0 : -1);
  return at(b) > at(a) ? b : a;
}
export const CLIENT_PATH = "ski/cam-read.js";
/** This resort's entry in the feed (keys may differ from our slugs, e.g. hunter-mountain -> hunter). */
export const feedEntry = (slug, r, feed) => feed?.resorts?.[r.feed_key ?? slug] ?? null;
export const HUB_PATH = "ski/index.html";
export const HUB_CLIENT_PATH = "ski/hub-forecast.js";
export const resortUrls = () => [...allResortSlugs().map((s) => `https://familytripwise.com/${resortPath(s)}`), "https://familytripwise.com/ski/"];

const imageLock = JSON.parse(readFileSync(new URL("../images/commons-images.lock.json", import.meta.url), "utf8"));
const MAX_PRICE_AGE_DAYS = 30;
const STALE_MIN = 90;
const HIDE_MIN = 360;
const MIN_CONF = 0.6;
const MONTHS = ["Jan", "Feb", "Mar", "Apr", "May", "Jun", "Jul", "Aug", "Sep", "Oct", "Nov", "Dec"];
// Public labels from the feed contract (snowcam 4174658, 2026-11-16); "Closed" is no longer sent but stays harmless.
const STATUSES = { "Looks good": "worth_it", Fair: "neutral", Busy: "only_for", "Thin cover": "only_for", "Lifts not moving": "only_for", Closed: "skip", "No read": "neutral" };
// What each status chip says on the page: names what it refers to (persona review 11-15).
const CHIP_LABELS = { "Looks good": "Snow looks good on cams", Fair: "Fair on cams", Busy: "Base looks busy on cams", "Thin cover": "Thin snow cover on cams", "Lifts not moving": "Lifts not moving on cams", Closed: "Resort says closed", "No read": "No read" };
const FIELD_LABELS = {
  fresh_snow: "Fresh snow", snow_cover: "Snow cover", snowmaking: "Snowmaking", lifts_moving: "Lifts",
  base_busyness: "Base area", visibility: "Visibility", falling_snow: "Falling snow",
};
const ALLOWED_BUSY = new Set(["quiet", "normal", "busy"]);
// The same six things graded on every read, in the same order, each with a short value or "Can't tell"
// (owner 11-25: "not clear/consistent what all we grade on"). Values seen in the feed Nov 16-25 plus the
// contract's others; an unknown value shows as sent. Lifts only when the feed sends it.
const GRADES = [
  ["snow_cover", "Snow cover", { good: "Good", thin: "Thin or patchy", patchy: "Thin or patchy", bare: "Bare" }],
  ["fresh_snow", "New snow", { none: "None", dusting: "Dusting", light: "Light", moderate: "Some", heavy: "Heavy" }],
  ["falling_snow", "Snowing", { yes: "Yes", no: "No", "rain or mix": "Rain or mix" }],
  ["snowmaking", "Snow guns", { on: "Running", off: "None seen" }],
  ["visibility", "Visibility", { clear: "Clear", hazy: "Hazy", fog: "Fog", whiteout: "Whiteout" }],
  ["base_busyness", "Base area", { quiet: "Quiet", normal: "Normal", busy: "Busy" }],
];
const LIFTS_GRADE = ["lifts_moving", "Lifts", { moving: "Moving", "not moving": "Not moving" }];
// Pill colour for a parent planning a ski day (owner 11-25 "add some color"): good = green, watch = amber,
// poor = coral; anything else stays plain. Keyed by the shown value.
const TONES = {
  snow_cover: { Good: "good", "Thin or patchy": "watch", Bare: "poor" },
  fresh_snow: { Dusting: "good", Light: "good", Some: "good", Heavy: "good" },
  falling_snow: { "Rain or mix": "watch" },
  visibility: { Clear: "good", Hazy: "watch", Fog: "poor", Whiteout: "poor" },
  base_busyness: { Quiet: "good", Busy: "watch" },
  lifts_moving: { "Not moving": "watch" },
};
const HISTORY_GRADES = ["snow_cover", "fresh_snow", "snowmaking"];
// D47 "never" list: no safety, ice, grooming, open/closed or trail claims from the feed's own words
// ("Closed" may still arrive as the status, which the page attributes to the resort).
const BANNED = /\b(safe|unsafe|safety|ic[ey]|iced|groom\w*|open\w*|closed?|trails?|runs?|people|person|crowd\w*)\b/i;
const e = (v) => String(v ?? "").replaceAll("&", "&amp;").replaceAll("<", "&lt;").replaceAll(">", "&gt;").replaceAll('"', "&quot;").replaceAll("'", "&#39;");
const short = (iso) => { const [, m, d] = iso.split("-").map(Number); return `${MONTHS[m - 1]} ${d}`; };
const ageDays = (from, to) => (Date.parse(`${to}T00:00:00Z`) - Date.parse(`${from}T00:00:00Z`)) / 86400000;
// "Seven Springs'", not "Seven Springs's" (review 11-17).
const poss = (name) => `${e(name)}${/s$/.test(name) ? "'" : "'s"}`;
const hasPrice = (s) => /\$\d/.test(String(s ?? ""));
const etTime = (iso) => new Date(iso).toLocaleTimeString("en-US", { timeZone: "America/New_York", hour: "numeric", minute: "2-digit" }).replace(" AM", "am").replace(" PM", "pm");
const etDay = (iso) => new Date(iso).toLocaleDateString("en-CA", { timeZone: "America/New_York" });
// Cam read times in the resort's own clock (persona P2, repeat since 11-16: "9:05am ET" on a Colorado page).
// Unknown or eastern states keep ET; r.tz/r.tz_label come from resortZone().
const localTime = (iso, r) => new Date(iso).toLocaleTimeString("en-US", { timeZone: r.tz ?? "America/New_York", hour: "numeric", minute: "2-digit" }).replace(" AM", "am").replace(" PM", "pm");
const localDay = (iso, r) => new Date(iso).toLocaleDateString("en-CA", { timeZone: r.tz ?? "America/New_York" });
const zoneLabel = (r) => r.tz_label ?? "ET";
const ZONES = {
  Colorado: ["America/Denver", "MT"], Utah: ["America/Denver", "MT"], Wyoming: ["America/Denver", "MT"], Idaho: ["America/Boise", "MT"],
  Oregon: ["America/Los_Angeles", "PT"], California: ["America/Los_Angeles", "PT"], Washington: ["America/Los_Angeles", "PT"],
  Nevada: ["America/Los_Angeles", "PT"], Montana: ["America/Denver", "MT"], "New Mexico": ["America/Denver", "MT"], "South Dakota": ["America/Denver", "MT"],
  Arizona: ["America/Phoenix", "MT"], Alaska: ["America/Anchorage", "AKT"], Minnesota: ["America/Chicago", "CT"], Wisconsin: ["America/Chicago", "CT"],
  Illinois: ["America/Chicago", "CT"], Iowa: ["America/Chicago", "CT"],
};
/** The resort's time zone from the state at the end of its town ("Vail, Colorado"); eastern resorts keep ET. */

export const TITLE_MAX = 60;
/** Searchers ask "is <resort> open today?", so the title asks it; ≤60 characters, dropping the tail words when the name is long (Rhea picks 12-07 row 4, owner D68). */
export function conditionsTitle(name) {
  const options = [`Is ${name} Open Today? Conditions, Cams, Kids Tips`, `Is ${name} Open Today? Conditions, Cams`, `Is ${name} Open Today?`];
  return options.find((o) => [...o].length <= TITLE_MAX) ?? options.at(-1);
}

// S4 (owner D84, 2026-12-28): the first 22 small-mountain pages test the words parents search for ("Holiday Valley
// webcam", "Bromley snow report") against "Is <Resort> Open Today?" on the other 63. Replaces D68 on these only.
export const SMALL_MOUNTAIN_TITLES = SMALL_MOUNTAINS;
/** S4 title, promising only what the page shows whatever the hour (reviews 12-29: a morning visitor sees yesterday's
 * read, so no "Today"; a closed resort's count is a "Lift Status", not "Lifts Open"; the cams are links and our read,
 * not pictures): "Snow Report" only beside the resort's own dated snow depth (resort-conditions-pages.md; a NOAA line
 * hides its new-snow figures, never its depth), "Lift Status" only beside a count or its own words about the day, and
 * the NWS snow forecast every page draws. ≤60 characters. */
export function smallMountainTitle(name, { snow = false, lifts = false } = {}) {
  const tail = snow && lifts ? "Snow Report & Lift Status" : snow ? "Snow Report & Forecast" : lifts ? "Snow Forecast & Lift Status" : "Snow Forecast";
  const options = [`${name} Webcam Links, ${tail}`.replace(/, (Snow Forecast)$/, " & $1"), `${name} Webcam Links & ${lifts ? "Lift Status" : snow ? "Snow Report" : "Snow Forecast"}`, `${name} Webcam Links & Snow Forecast`];
  return options.find((o) => [...o].length <= TITLE_MAX) ?? `${name} Webcam Links`;
}

/** Answer first ("Is X open today?"), then the most useful facts that fit in 155 characters (Rhea picks 12-07 row 3). */
// Prices are promised only when the page shows them (persona P2 12-27, Park City: the snippet promised adult and kid
// lift ticket prices while the page said "Day prices not listed"); otherwise the snippet offers the ticket page link.
export function conditionsMeta(name, kidsBits, ticketPricesShown = true) {
  const kids = kidsBits ? "kids' lesson ages, " : "";
  // "partial": the card shows only an adult or only a kid price (integrity P3 12-27: Windham, Greek Peak, Jackson Hole).
  const what = ticketPricesShown === "partial" ? "the lift ticket prices it lists" : "adult and kid lift ticket prices";
  const options = ticketPricesShown ? [
    `Is ${name} open today? Our dated webcam read, the snow forecast, ${kids}${what}, and links to its own cams.`,
    `Is ${name} open today? Our dated webcam read, snow forecast, ${kids}${what} and its own cams.`
  ] : [
    `Is ${name} open today? Our dated webcam read, the snow forecast, ${kids}and links to its own cams and lift ticket page.`,
    `Is ${name} open today? Our dated webcam read, snow forecast, ${kids}and links to its cams and ticket page.`
  ];
  return options.find((o) => [...o].length <= META_MAX) ?? capMeta(options.at(-1));
}

/** What the page's lift ticket card shows: true (adult and kid prices), "partial" (one says "Not listed") or false. */
export function ticketSnippet(body) {
  const card = body.match(/<div class="spend-save ski-cost"[\s\S]*?<\/div>\s*<\/div>/)?.[0];
  if (!card) return false;
  return /<strong>Not listed<\/strong>/.test(card) ? "partial" : true;
}

export function resortZone(r) {
  if (r.tz && r.tz_label) return { tz: r.tz, tz_label: r.tz_label };
  const [tz, tz_label] = ZONES[String(r.town ?? "").split(",").pop().trim()] ?? ["America/New_York", "ET"];
  return { tz, tz_label };
}
/** When the resort's status_page is one of its sources that is not a live report (an hours page, a ski page),
 * that source's label, so the page never calls it a "snow report" (integrity review 11-18); otherwise null. */
export function statusLabel(r) {
  const src = Object.values(r.sources ?? {}).find((s) => s.url === r.status_page);
  return src && !/snow report|status/i.test(src.label) ? src.label : null;
}
const withZone = (r) => ({ ...r, ...resortZone(r), status_label: statusLabel(r) });

export function validateResort(r) {
  const errors = [];
  if (!imageLock[r.hero_slug]) errors.push(`hero ${r.hero_slug} not self-hosted`);
  if (r.hero_position !== undefined && !/^\d{1,3}% \d{1,3}%$/.test(r.hero_position)) errors.push("hero_position must be like '50% 20%'");
  if (r.opening && !r.opening.when) errors.push("opening.when");
  if (r.opening?.early && !(/^\d{4}-\d{2}-\d{2}$/.test(r.opening.early) && r.opening.early < r.opening.date)) errors.push("opening.early must be an ISO date before opening.date");
  if (r.opening?.read && !/^\d{4}-\d{2}-\d{2}$/.test(r.opening.read)) errors.push("opening.read must be an ISO date");
  if (r.status_lifts_open !== undefined && (!r.status_note || !Number.isInteger(r.status_lifts_open) || r.status_lifts_open < 0)) errors.push("status_lifts_open needs status_note and a whole number");
  if (r.status_not_open !== undefined && (r.status_not_open !== true || !r.status_note)) errors.push("status_not_open must be true and needs status_note");
  // A short neutral chip of our own words for a dated note with no count (Snowbird moved up, design review 11-27); never "open".
  if (r.status_chip !== undefined && (typeof r.status_chip !== "string" || !r.status_note || !r.status_read || r.status_lifts_open !== undefined || r.status_not_open || !/^Opening (moved|delayed|postponed)\b/.test(r.status_chip) || /\bopen(s|ed)?\b|\b(today|now)\b/i.test(r.status_chip))) errors.push("status_chip needs status_note and status_read, no count, and must start 'Opening moved/delayed/postponed' without saying open, today or now");
  for (const b of r.backup ?? []) if (typeof b !== "string" && !(b?.text && b.after && /^\d{4}-\d{2}-\d{2}$/.test(b.until ?? ""))) errors.push("a backup line is text or { text, until, after }");
  if (r.prices_read !== undefined && (!/^\d{4}-\d{2}-\d{2}$/.test(r.prices_read) || r.prices_read < r.observed_on)) errors.push("prices_read must be an ISO date on or after observed_on");
  if (r.status_read && (!r.status_note || !/^\d{4}-\d{2}-\d{2}$/.test(r.status_read))) errors.push("status_read needs status_note and an ISO date");
  for (const k of ["name", "town", "observed_on", "drive", "subhead", "cam_page", "status_page", "unpriced", "hero_alt", "hero_place"]) if (!r[k]) errors.push(`missing ${k}`);
  if ((r.prices ?? []).length && !r.price_basis) errors.push("missing price_basis");
  if (!r.cams?.length) errors.push("cams");
  for (const k of ["name", "town", "drive", "subhead", "unpriced", "status_note", "price_heading", "price_meta"]) if (hasPrice(r[k])) errors.push(`${k} holds a price`);
  for (const p of r.plan ?? []) { if (p.until !== undefined && !/^\d{4}-\d{2}-\d{2}$/.test(p.until)) errors.push(`plan ${p.label}: until must be an ISO date`); if (p.after !== undefined && (!p.after || !p.until || hasPrice(p.after))) errors.push(`plan ${p.label}: after needs until and holds no price`); if (p.replaces !== undefined && p.replaces !== "kids_ski_free") errors.push(`plan ${p.label}: replaces`); if (hasPrice(p.text)) errors.push(`plan ${p.label} holds a price`); if (!r.sources[p.source]) errors.push(`plan ${p.label}: source`); }
  for (const p of r.prices ?? []) if (!hasPrice(p.value) || !r.sources[p.source]) errors.push(`price ${p.label}`);
  // Optional first-screen cost cue (persona P2, repeat): a sum already in prices, labelled estimate and dated.
  // Owner D65 (11-30): per-adult and per-kid prices, not family sums; a sum would still need the word estimate.
  if (r.cost_cue && !(hasPrice(r.cost_cue) && (r.prices ?? []).length && (/estimate/.test(`${r.cost_cue} ${r.cost_cue_basis ?? ""}`) || (/\badult\b/i.test(r.cost_cue) && /posted/i.test(r.cost_cue_basis ?? "") && !/family|our sum/i.test(r.cost_cue))))) errors.push("cost_cue needs a price, a prices list and either the word estimate or per-adult posted prices");
  if (r.cost_cue_basis && !r.cost_cue) errors.push("cost_cue_basis needs cost_cue");
  // D65 per-person tickets: every dollar figure must already be in this resort's own dated prices list.
  if (r.tickets) {
    const listed = (r.prices ?? []).map((p) => `${p.label} ${p.value}`).join(" ");
    for (const m of [r.tickets.adult, r.tickets.kid, r.tickets.young, r.tickets.other, r.tickets.now].join(" ").match(/\$\d[\d,]*/g) ?? []) if (!listed.includes(m)) errors.push(`tickets ${m} not in prices`);
    if (!r.tickets.adult || !r.tickets.kid || !r.tickets.when) errors.push("tickets needs adult, kid and when");
  }
  for (const line of [...(r.getting_there ?? []), ...(r.backup ?? []).flatMap((b) => (typeof b === "string" ? [b] : [b?.text, b?.after]))]) if (hasPrice(line)) errors.push("line holds a price");
  for (const k of [...(r.extra_sources ?? []), ...(r.backup_sources ?? [])]) if (!r.sources?.[k]) errors.push(`source ${k}`);
  for (const s of Object.values(r.sources ?? {})) if (!/^https:\/\//.test(s.url ?? "") || !s.label) errors.push("source");
  return errors;
}

/** The publishable cam read for one resort, or a reason there is none. Applies the D47 limits. */
/** [{key, label, value|null}] for the fixed grades; null = "Can't tell" (missing, low confidence or never-list words). */
function gradeValues(fields) {
  const list = [...GRADES, ...(fields?.lifts_moving ? [LIFTS_GRADE] : [])];
  return list.map(([key, label, words]) => {
    const f = fields?.[key];
    const raw = f && typeof f.conf === "number" && f.conf >= MIN_CONF ? String(f.value ?? "").trim() : "";
    const ok = raw && !hasPrice(raw) && !BANNED.test(raw) && (key !== "base_busyness" || ALLOWED_BUSY.has(raw.toLowerCase()));
    const value = ok ? words[raw.toLowerCase()] ?? raw : null;
    return { key, label, value, tone: value ? TONES[key]?.[value] ?? "plain" : "unknown" };
  });
}
// The day's last clear look, from the feed's `last_read` block (snowcam SC4, contract "Last daylight read"; DR7: a look
// read after local sunset is headed "Last look", never "daylight"): sent only
// while a published resort has no live field (night, fog). Past, never current: every value keeps its own time and
// drops 20 hours after it by the visitor's clock. Drawn only by the page script.
const LAST_LOOK_HIDE_MIN = 1200;
export function lastLook(block, now = new Date()) {
  const fields = block && typeof block === "object" && block.fields && typeof block.fields === "object" ? block.fields : null;
  if (!fields) return null;
  const grades = gradeValues(fields).filter((g) => g.value && HISTORY_GRADES.includes(g.key)).map((g) => ({ ...g, read_at: fields[g.key].read_at }))
    .filter((g) => { const mins = (now.getTime() - Date.parse(g.read_at ?? "")) / 60000; return mins >= -5 && mins <= LAST_LOOK_HIDE_MIN; });
  if (!grades.length) return null;
  const newest = grades.reduce((a, b) => (Date.parse(b.read_at) > Date.parse(a.read_at) ? b : a));
  // DR7 (snowcam 7b279c9, 12-31): a value read after local sunset carries `after_sunset: true` (the block too, when its
  // newest value does). Such a look is kept but never called "daylight". The shown newest value decides; the block's flag
  // counts only when it is that same read.
  const flag = fields[newest.key]?.after_sunset;
  // Only an absent or `false` flag may read as daylight; any other value gets the neutral heading (integrity P3 12-31).
  const after_sunset = flag === undefined ? block.after_sunset === true && Date.parse(block.read_at ?? "") === Date.parse(newest.read_at) : flag !== false;
  return { grades, read_at: newest.read_at, after_sunset };
}
export function camRead(feedResort, now = new Date()) {
  if (!feedResort) return { state: "none", reason: "Cam reads show here only when a recent one has passed a separate automated accuracy check." };
  if (feedResort.publish !== true) return { state: "none", reason: "Cam reads show here only when a recent one has passed a separate automated accuracy check." };
  const at = Date.parse(feedResort.read_at ?? "");
  if (!Number.isFinite(at)) return { state: "none", reason: "No recent read." };
  const mins = (now.getTime() - at) / 60000;
  if (mins < -5) return { state: "none", reason: "No recent read." };
  // Only beside an empty live part (contract): any live value or stake wins.
  const last = feedResort.status === "No read" && typeof feedResort.stake_inches !== "number" && !gradeValues(feedResort.fields).some((g) => g.value) ? lastLook(feedResort.last_read, now) : null;
  if (mins > HIDE_MIN) return { state: "none", had: true, reason: "The last one is more than 6 hours old.", last, read_at: feedResort.read_at, cams: feedResort.cams ?? [] };
  const status = Object.hasOwn(STATUSES, String(feedResort.status)) ? feedResort.status : "No read";
  const fields = [];
  const grades = gradeValues(feedResort.fields);
  for (const [key, f] of Object.entries(feedResort.fields ?? {})) {
    if (!Object.hasOwn(FIELD_LABELS, key) || !f || typeof f.conf !== "number" || f.conf < MIN_CONF) continue;
    const value = String(f.value ?? "").trim();
    if (!value || hasPrice(value) || BANNED.test(value)) continue;
    if (key === "base_busyness" && !ALLOWED_BUSY.has(value.toLowerCase())) continue;
    fields.push(`${FIELD_LABELS[key]}: ${value}`);
  }
  const stakeConf = feedResort.stake_conf ?? feedResort.fields?.stake?.conf;
  const stake = typeof feedResort.stake_inches === "number" && feedResort.stake_inches >= 0 && !(typeof stakeConf === "number" && stakeConf < MIN_CONF) ? `Snow stake: ${feedResort.stake_inches} in.` : "";
  if (stake) fields.unshift(stake);
  return {
    state: mins > STALE_MIN ? "stale" : "fresh", status, line: BANNED.test(String(feedResort.line ?? "")) || hasPrice(feedResort.line) ? "" : String(feedResort.line ?? ""), fields, grades, stake,
    read_at: feedResort.read_at, cams_used: feedResort.cams_used, cams_total: feedResort.cams_total,
    cams: feedResort.cams ?? [], last,
  };
}

// NWS snow forecast from the feed's `forecast` block (owner D61, 11-29; spec docs/plan/resort-conditions-pages.md):
// a forecast, never measured snow or a resort report. S2 (D84, 12-29): the build writes it into the page text when it is
// 12 hours old or less at build time, always with its read time; the page script then redraws it and hides it once it is
// 12 hours old by the visitor's clock.
const FORECAST_HIDE_MIN = 720;
export function forecastHtml(f, r, now = new Date()) {
  if (!f || typeof f !== "object") return "";
  const n24 = f.snow_next24_in, n72 = f.snow_next72_in;
  const ok = (x) => typeof x === "number" && Number.isFinite(x) && x >= 0 && x < 200;
  if (!ok(n24) || !ok(n72) || n72 + 0.05 < n24) return "";
  if (!/^https:\/\/forecast\.weather\.gov\//.test(String(f.source_url ?? ""))) return "";
  const at = Date.parse(f.fetched_at ?? "");
  if (!Number.isFinite(at)) return "";
  const mins = (now.getTime() - at) / 60000;
  if (mins < -5 || mins > FORECAST_HIDE_MIN) return "";
  const amt = (x) => (x < 0.5 ? "under 1 in." : `about ${Math.round(x)} in.`);
  const pc = f.precip_chance_next24_pct;
  const wet = typeof pc === "number" && Number.isFinite(pc) && pc >= 50 && pc <= 100;
  const aPct = (n) => `${/^(8|11$|18$)/.test(String(n)) ? "an" : "a"} ${n}%`;
  const days = skiDays(f, r, now), rain = rainDays(days);
  // R2 (ski-small-mountains, owner session 12-28): a wet 24 hours and "No rain ... for ski hours" below read as a
  // contradiction. When every ski day inside the same 24 hours has a known chance and no rain, say both in one line.
  // Ski days whose ski hours fall inside the forecast's 24 hours (fetched_at + 24 h at the resort), taken as of the fetch
  // (not the visitor's clock, which drops today after 4pm); every such day must be present, valid, low-chance and rain-free.
  const hourAt = (iso) => Number(new Date(iso).toLocaleTimeString("en-GB", { timeZone: r.tz ?? "America/New_York", hour: "2-digit", hour12: false }).slice(0, 2)) % 24;
  const endIso = new Date(at + 864e5).toISOString(), end = localDay(endIso, r), first = localDay(new Date(at).toISOString(), r);
  const want = [];
  for (let t = Date.parse(`${first}T12:00:00Z`); t <= Date.parse(`${end}T12:00:00Z`); t += 864e5) want.push(new Date(t).toISOString().slice(0, 10));
  const expect = want.filter((d) => !(d === first && hourAt(new Date(at).toISOString()) >= 16) && !(d === end && hourAt(endIso) < 9));
  const atFetch = skiDays(f, r, new Date(at)), near = expect.map((d) => atFetch.find((x) => x.date === d));
  const dryHours = wet && near.length && near.every((d) => d && !d.wet && d.pc !== null && d.pc < 30 && !d.precip.includes("sleet")) ? near.map((d) => d.name).join(" and ") : "";
  const wetDry = `No rain forecast 9am to 4pm ${dryHours}; rain or a mix ${pc >= 60 ? "likely" : "possible"} outside those hours (${Math.round(pc)}% chance in 24 hours)`;
  // Owner 11-29: "no snow" with a high precipitation chance read as "bare mountain"; say the wet part too.
  const what = n72 < 0.05 ? (dryHours ? `${wetDry}` : wet ? `No new snow in the forecast for the next 3 days, but ${aPct(Math.round(pc))} chance of precipitation, likely rain or a mix, in the next 24 hours` : "No new snow in the forecast for the next 3 days")
    : n24 < 0.05 ? (dryHours ? `None in the next 24 hours. ${wetDry}` : `No new snow in the next 24 hours${wet ? ` (${aPct(Math.round(pc))} chance of precipitation, likely rain or a mix)` : ""}; ${amt(n72)} over the next 3 days`)
      : `${amt(n24).replace(/^./, (c) => c.toUpperCase())} in the next 24 hours, ${amt(n72)} over the next 3 days`;
  const day = ` ${short(localDay(f.fetched_at, r))}`;
  // Answer tile (owner 11-30): a short answer, then the forecast sentence and its source; the "forecast, not snow
  // on the ground" caveat sits in the card's "How we read this" list.
  const big = n72 < 0.05 ? "None in the next 3 days" : n24 < 0.05 ? `${amt(n72).replace(/^./, (c) => c.toUpperCase())} in 3 days` : `${amt(n24).replace(/^./, (c) => c.toUpperCase())} in 24 hours`;
  return `<div class="ski-tile"><p class="cam-read-label">New snow coming?</p>
          <p class="ski-tile-big">${e(big)}</p>
          <p class="ski-tile-meta">${e(what)}. <a href="${e(f.source_url)}">NWS</a> ${e(localTime(f.fetched_at, r))} ${zoneLabel(r)}${e(day)}.</p>${days.length > 1 ? `<p class="ski-tile-meta">${rain.likely.length ? `<strong>Rain likely ${e(rain.likely[0].name)}.</strong> ` : ""}${coldestDay(days).feels < 0 ? `<strong>Can feel like ${degF(coldestDay(days).feels)}F ${e(coldestDay(days).name)}.</strong> ` : ""}<a href="#ski-days">See each day\u2019s weather</a>.</p>` : ""}</div>
        `;
}

// Ski-day outlook (snowcam SC6, contract "Ski-day outlook"): the `days` of the same NWS forecast block, 9 am to 4 pm at the
// resort. Same 12-hour rule and drawn only by the page script. A day drops once its ski hours are over at the resort by
// the visitor's clock. A malformed day is left out; no safety advice is drawn from a temperature or wind chill.
export function skiDays(f, r, now = new Date()) {
  if (!f || !Array.isArray(f.days) || !/^https:\/\/forecast\.weather\.gov\//.test(String(f.source_url ?? ""))) return [];
  const mins = (now.getTime() - Date.parse(f.fetched_at ?? "")) / 60000;
  if (!(mins >= -5 && mins <= FORECAST_HIDE_MIN)) return [];
  const today = localDay(now.toISOString(), r);
  const hour = Number(now.toLocaleTimeString("en-GB", { timeZone: r.tz ?? "America/New_York", hour: "2-digit", hour12: false }).slice(0, 2)) % 24;
  const temp = (x) => typeof x === "number" && x >= -100 && x <= 130;
  const kinds = ["rain", "snow", "sleet", "freezing rain"];
  return f.days.filter((d) => d && /^\d{4}-\d{2}-\d{2}$/.test(d.date ?? "") && Date.parse(d.date) && (d.date > today || (d.date === today && hour < 16))
    && temp(d.temp_high_f) && temp(d.temp_low_f) && temp(d.wind_chill_low_f) && d.temp_low_f <= d.temp_high_f && d.wind_chill_low_f <= d.temp_low_f)
    .slice(0, 7).map((d) => {
      const precip = Array.isArray(d.precip) ? kinds.filter((k) => d.precip.includes(k)) : [];
      const pc = typeof d.precip_chance_pct === "number" && d.precip_chance_pct >= 0 && d.precip_chance_pct <= 100 ? Math.round(d.precip_chance_pct) : null;
      const name = `${new Date(`${d.date}T12:00:00Z`).toLocaleDateString("en-US", { weekday: "short", timeZone: "UTC" })}, ${short(d.date).replace(" ", "\u00a0")}`;
      return { date: d.date, name, today: d.date === today, high: Math.round(d.temp_high_f), low: Math.round(d.temp_low_f), feels: Math.round(d.wind_chill_low_f), precip, pc,
        wet: precip.includes("rain") || precip.includes("freezing rain"), gust: typeof d.gust_max_mph === "number" && d.gust_max_mph >= 30 && d.gust_max_mph < 200 ? Math.round(d.gust_max_mph) : null };
    });
}
/** Rain in ski hours: "likely" only for rain-only days from a 60% chance (the NWS's own word for 60 to 70%); the percent
 * covers any precipitation, so a rain-or-snow day is "possible". `none` only when every day in a row has a known chance. */
function rainDays(days) {
  const wet = days.filter((d) => d.wet);
  const likely = wet.filter((d) => d.pc >= 60 && !d.precip.includes("snow") && !d.precip.includes("sleet"));
  const row = days.every((d, i) => i === 0 || Date.parse(d.date) - Date.parse(days[i - 1].date) === 864e5);
  return { likely, possible: wet.filter((d) => !likely.includes(d)), none: !wet.length && row && days.every((d) => d.pc !== null) };
}
const degF = (n) => `${n < 0 ? "\u2212" : ""}${Math.abs(n)}\u00b0`;
const coldestDay = (days) => days.reduce((a, b) => (b.feels < a.feels ? b : a));
export function skiDaysHtml(f, r, now = new Date()) {
  const days = skiDays(f, r, now);
  if (days.length < 2) return "";
  const list = (a) => (a.length < 2 ? a.join("") : `${a.slice(0, -1).join("; ")} and ${a[a.length - 1]}`);
  const rain = rainDays(days);
  const cold = coldestDay(days);
  const wetDay = (d) => { const bits = [d.precip.length > 1 ? d.precip.join(" or ") : "", d.pc === null ? "" : `${d.pc}%`].filter(Boolean).join(", "); return `${d.name}${bits ? ` (${bits})` : ""}`; };
  const feet = typeof f.elev_ft === "number" && f.elev_ft > 0 && f.elev_ft < 15000 ? ` at about ${Math.round(f.elev_ft).toLocaleString("en-US")} ft` : "";
  const rows = days.map((d) => {
    const what = d.precip.length ? `${d.precip.join(" or ").replace(/^./, (c) => c.toUpperCase())}${d.pc === null ? "" : ` ${d.pc}%`}` : d.pc === null ? "Not given" : `${d.pc}%`;
    const temps = d.low === d.high ? degF(d.high) : `${degF(d.low)} to ${degF(d.high)}`;
    return `<tr><th scope="row">${d.today ? "Today" : e(d.name.split(",")[0])} <small>${e(d.name.split(", ")[1])}</small></th><td>${temps}</td><td${d === cold && d.feels < 0 ? ` class="ski-day-cold"` : ""}>${degF(d.feels)}</td><td${rain.likely.includes(d) ? ` class="ski-day-rain"` : ""}>${e(what)}${d.gust ? `<br><small>gusts\u00a0${d.gust}\u00a0mph</small>` : ""}</td></tr>`;
  }).join("");
  return `<section class="container page-section ski-days" aria-labelledby="ski-days-title">
        <h2 id="ski-days-title">How cold, and will it rain?</h2>
        <ul>
${[rain.likely.length ? `<strong>Rain likely:</strong> ${e(list(rain.likely.map(wetDay)))}.` : "", rain.possible.length ? `<strong>Rain possible:</strong> ${e(list(rain.possible.map(wetDay)))}.` : "", rain.none ? `<strong>No rain</strong> in the forecast for ski hours through ${e(days[days.length - 1].name)}.` : ""].filter(Boolean).map((x) => `          <li>${x}</li>`).join("\n")}
          <li><strong>Coldest:</strong> ${e(cold.name)}, when wind can make it feel like ${degF(cold.feels)}F.</li>
        </ul>
        <div class="holiday-table-wrap">
          <table class="holiday-table ski-days-table">
            <caption>Forecast for 9am to 4pm${feet}; higher up is usually colder and windier. "Feels like" is the day's lowest with wind. % is the chance of any rain or snow.</caption>
            <thead><tr><th scope="col">Day</th><th scope="col">Temp</th><th scope="col">Feels like</th><th scope="col">Rain, snow, gusts</th></tr></thead>
            <tbody>${rows}</tbody>
          </table>
        </div>
        <p class="holiday-source"><a href="${e(f.source_url)}">National Weather Service</a> forecast, read ${e(localTime(f.fetched_at, r))} ${zoneLabel(r)} ${e(short(localDay(f.fetched_at, r)).replace(" ", "\u00a0"))}. Gusts show from 30 mph.</p>
      </section>`;
}

// Snow that fell in the last 24 hours, from the feed's `observed_snow` block (NOAA's National Gridded Snowfall Analysis;
// snowcam SC3, contract "Observed snow"): an estimate for the resort's map point, never a resort report, so the line says
// NOAA estimate and names the hour it runs to. Drawn only by the page script and only while that period ended 15 hours
// ago or less by the visitor's clock.
const OBSERVED_HIDE_MIN = 900;
const OBSERVED_FINAL_MIN = 360;
export function observedLine(o, r, now = new Date()) {
  const x = o && typeof o === "object" ? o.snow_24h_in : null;
  if (typeof x !== "number" || !Number.isFinite(x) || x < 0 || x >= 120) return "";
  if (!/^https:\/\/www\.nohrsc\.noaa\.gov\//.test(String(o.source_url ?? ""))) return "";
  const mins = (now.getTime() - Date.parse(o.period_end ?? "")) / 60000;
  if (!(mins >= -5 && mins <= OBSERVED_HIDE_MIN)) return "";
  const to = `in the 24 hours to ${e(localTime(o.period_end, r))} ${zoneLabel(r)} ${e(short(localDay(o.period_end, r)).replace(" ", "\u00a0"))}`;
  const noaa = `<a href="${e(o.source_url)}">NOAA\u00a0estimate</a>`;
  // R11 (owner session 12-29): NOAA's first issue of a period is often revised hours later (Hunter 16.1 in. -> 4.3 in.;
  // snowcam SC9: 103 of 2,345 resort-days moved by 3 in. or more). Until the NOAA issue is settled (DR6 below)
  // (or unknown), the line leads with "fresh snow" and gives the number only as an early estimate, often revised.
  // DR6 (snowcam 45c36c2, 12-30): the feed now says which NOAA issue it carries. `settled: false` is always early;
  // otherwise the issue time (`issued_at`, fetched_at only for feeds without it) must be 6 h past period_end.
  const early = o.settled === false || !((Date.parse(o.issued_at ?? o.fetched_at ?? "") - Date.parse(o.period_end)) / 60000 >= OBSERVED_FINAL_MIN);
  if (early) return x < 1
    ? `<strong>Already fallen:</strong> ${x < 0.1 ? "no new snow" : "under 1 in."} ${to} (early ${noaa}, often revised).`
    : `<strong>Already fallen:</strong> <strong>fresh snow</strong> ${to} (early ${noaa}: about ${Math.round(x)} in., often revised).`;
  const what = x < 0.1 ? "no new snow" : x < 1 ? "<strong>under 1 in.</strong>" : `<strong>about ${Math.round(x)} in.</strong>`;
  return `<strong>Already fallen:</strong> ${what} ${to} (${noaa}).`;
}

// A hand plan line with a dated deadline ("book by November 30") carries `until` and leaves every page and
// the /ski/ hub tags the day after (Winter Park Kids Ski Free showed "book by November 30" on Dec 1).
// With `after`, the line stays and changes to that text the day after `until` (Mount Snow childcare holiday dates).
// A backup line may be { text, until, after }: from the day after `until` the `after` text replaces it, so a planned
// opening never stands once its date has passed (rollover rehearsal 12-15, Windham tubing).
const currentPlan = (h, today) => (h?.plan ? { ...h, plan: h.plan.filter((p) => !p.until || p.until >= today || p.after).map((p) => (p.after && p.until < today ? { ...p, text: p.after } : p)), ...(h.backup ? { backup: h.backup.map((b) => (typeof b === "string" ? b : b.until >= today ? b.text : b.after)) } : {}) } : h);
/** Also drops dated prices, the dated ticket line (`now_until`) and dated table rows once their day has passed. */
export function currentHand(h, today) {
  const r = currentPlan(h, today);
  if (!r) return r;
  const on = (x) => !x?.until || x.until >= today;
  return { ...r, ...(r.prices ? { prices: r.prices.filter(on) } : {}),
    ...(r.tickets?.now_until && r.tickets.now_until < today ? { tickets: { ...r.tickets, now: undefined } } : {}),
    ...(r.table_rows ? { table_rows: Object.fromEntries(Object.entries(r.table_rows).filter(([, x]) => on(x))) } : {}) };
}
/** The day a record's prices were read: `prices_read` when they were re-read after the rest of its facts. */
export const pricesRead = (r) => r.prices_read ?? r.observed_on;
const nextTubing = (t, today) => t.blocks.find(([, end]) => end >= today);

/** The resort's own dated status as a short chip plus its line, or null (persona review 11-16: a one-word
 * open/closed chip, attributed and dated). "Not open yet" only before an opening date the resort posted;
 * a lift count only from the resort's status page and only within 7 days of that read. */
// A count read by code from the resort's own status page (tools/resort-status.mjs, D57): today's or
// yesterday's, and only when its total is within 20% of the resort's known total, so a partial list
// ("0 / 7 trails" before the season) or a misread number never shows (integrity review 11-26).
function liveStatus(r, today) {
  const live = r.live;
  if (!live?.read_et || !live.read_at) return null;
  const age = ageDays(live.read_et.date, today);
  if (age < 0 || age > 1) return null;
  // Only a count read in lift hours (9:30am to 3:30pm at the resort) means anything: after closing,
  // resort pages show 0 lifts open (11-26: GitHub started the read at 8:52pm ET).
  const [hh, mm] = new Date(live.read_at).toLocaleTimeString("en-GB", { timeZone: r.tz ?? "America/New_York", hour: "2-digit", minute: "2-digit", hour12: false }).split(":").map(Number);
  const mins = (hh % 24) * 60 + mm;
  if (mins < 9 * 60 + 30 || mins > 15 * 60 + 30) return null;
  // A research-only resort has no known totals yet (D64): its count shows when the page's own total is 2 or more.
  const near = (got, known) => Array.isArray(got) && (typeof known === "number" ? Math.abs(got[1] - known) <= known * 0.2 : r.research_only === true && got[1] >= 2 && got[0] <= got[1]);
  const lifts = near(live.lifts, r.lifts_total) ? live.lifts : null;
  const trails = near(live.trails, r.trails_total) ? live.trails : null;
  const when = `${localTime(live.read_at, r)} ${zoneLabel(r)} ${short(localDay(live.read_at, r)).replace(" ", "\u00a0")}`;
  // The resort's own one-word status, where its page states one (D63: Bromley "closed").
  // The resort's own "not open yet this season" words (S1a R3, Liberty 12-28: "Currently CLOSED for snow sports. Stay tuned
  // for our Opening Day Announcement!" beside 0 of 7 lifts). Quoted with our read time; any lift turning wins.
  // Only beside a count read as 0 (no count: the usual tile), and only for reads Sep to Jan: resorts keep "stay tuned for
  // opening day" up after closing, and a spring read would call a season that happened "not open yet" (integrity P2 12-29).
  const month = Number(live.read_et.date.slice(5, 7));
  if (live.season_not_open && (month >= 9 || month === 1) && (lifts || trails) && !(lifts && lifts[0] > 0) && !(trails && trails[0] > 0)) {
    const n = lifts ? ` Its status page lists 0 of ${lifts[1]} lifts open.` : ` Its status page lists 0 of ${trails[1]} trails open.`;
    return { chip: age === 1 ? "Not open yet as of yesterday" : "Not open yet this season", variant: "skip", open: false, today: age === 0,
      text: `${poss(r.name)} page said \u201c${e(live.season_not_open)}\u201d (${age === 1 ? "yesterday, " : ""}${when}).${n}` };
  }
  // S1c (12-29): with no count, the resort's own line about the whole mountain today ("Lifts open today at 8 AM.",
  // "Mt. Ashland Will be Closed to all Guests Today"), quoted with our read time (tools/resort-status.mjs todayWords).
  if (!lifts && !trails && live.today_words?.quote && /^(open|closed)$/.test(live.today_words.state)) {
    const o = live.today_words.state === "open";
    return { chip: o ? (age === 1 ? "Open yesterday" : "Open today") : (age === 1 ? "Closed yesterday" : "Closed today"), variant: o ? (age === 1 ? "only_for" : "neutral") : "skip", open: o, today: age === 0,
      text: age === 1 ? `Yesterday (${when}), ${poss(r.name)} page said \u201c${e(live.today_words.quote)}\u201d${/[.!?]$/.test(live.today_words.quote) ? "" : "."} Check today's on ${poss(r.name)} status page.` : `${poss(r.name)} page said \u201c${e(live.today_words.quote)}\u201d (${when}).` };
  }
  if (!lifts && !trails && live.site_status === "closed") return { chip: age === 1 ? "Closed yesterday" : "Closed", variant: "skip", open: false, today: age === 0, text: `${poss(r.name)} site said closed (${when}).` };
  if (!lifts && !trails) return null;
  const page = `${poss(r.name)} status page`;
  const pct = (x) => (x[0] > 0 && x[1] >= 20 ? ` (about ${Math.max(1, Math.round((100 * x[0]) / x[1]))}%)` : "");
  if (age === 1) {
    const what = lifts ? `${lifts[0]} of ${lifts[1]} lifts` : `${trails[0]} of ${trails[1]} trails`;
    return { chip: `${what} open yesterday`, variant: "only_for", open: (lifts ?? trails)[0] > 0, today: false,
      text: `Yesterday's count (${when}). Check today's on ${page}.` };
  }
  if (lifts) {
    const t = !trails ? "" : lifts[0] > 0 ? `${trails[0]} of ${trails[1]} trails${pct(trails)} open too. `
      : trails[0] === 0 ? `No trails open either (0 of ${trails[1]}). ` : `Its page also lists ${trails[0]} of ${trails[1]} trails open. `;
    return { chip: lifts[0] === 0 ? `No lifts open (0 of ${lifts[1]})` : `${lifts[0]} of ${lifts[1]} lifts open`, variant: lifts[0] === 0 ? "skip" : "neutral",
      open: lifts[0] > 0, today: true, text: `${t}Checked ${when} on ${page}.` };
  }
  return { chip: trails[0] === 0 ? `No trails open (0 of ${trails[1]})` : `${trails[0]} of ${trails[1]} trails open${pct(trails)}`, variant: trails[0] === 0 ? "skip" : "neutral",
    open: trails[0] > 0, today: true, text: `Checked ${when} on ${page}.` };
}

/** S8 step 2: did this daily read give the page a count or the resort's own dated open/closed words, on the read's own day? */
export function readHasStatus(slug, live, data = resortData()) {
  if (!live?.read_et?.date) return false;
  const day = live.read_et.date;
  const rec = researchFor(slug);
  const hand = currentHand(data.resorts[slug], day);
  if (!hand && !rec) return false;
  return Boolean(liveStatus({ ...withZone(hand ?? researchRecord(rec)), live }, day));
}

/** The resort's own snow numbers from today's or yesterday's status read (D63): "Its page reports 0 in. of new
 * snow in 24 hours, 5 in. in 48 hours; base 12–36 in." Read by code, dated with the read. */
function siteSnow(r, today, observed = "") {
  const read = r.live;
  if (!read?.read_et || ageDays(read.read_et.date, today) > 1 || ageDays(read.read_et.date, today) < 0) return "";
  // Beside NOAA's line only the resort's base depth stays, unless the resort gave new snow of its own today.
  const live = observed ? { ...read, new_24: undefined, new_48: undefined, new_24_at: undefined, new_48_at: undefined } : read;
  // No break between a number and its unit (design P3 12-29, "12–24 / in." at 390 px).
  const inch = (x) => `${x}\u00a0in.`;
  // A resort that lists several spots (S1b R6, Tamarack "24 HRS Summit | 7"", "24 HRS Mid | 9"") is shown per spot:
  // "7 in. summit, 9 in. mid-mountain past 24 h".
  const SPOT = { summit: "summit", mid: "mid-mountain" };
  const atSpots = (o) => Object.entries(o).map(([sp, x]) => `${inch(x)} ${SPOT[sp] ?? sp}`).join(", ");
  const amount = (k) => (typeof live[k] === "number" ? inch(live[k]) : live[`${k}_at`] && typeof live[`${k}_at`] === "object" ? atSpots(live[`${k}_at`]) : "");
  // "snow depth", not ski-speak "base", inside a tile about new snow (persona P2 12-29: "base 12 in." under "about 12 in."
  // fallen read as new snow).
  const baseText = Array.isArray(live.base) ? `snow depth ${inch(live.base.join("–"))}` : live.base_at && typeof live.base_at === "object" ? `snow depth ${atSpots(live.base_at)}` : "";
  // One compact line, plainly past amounts with our read time (design + integrity reviews 11-30):
  // "0 in. past 24 h · 2 in. past 48 h · base 12–36 in. (read 1:41pm ET Nov 30)".
  // The same amount in both windows says it once (Tamarack Dec 30: two per-spot copies made the no-JS tile 32 words).
  const same = amount("new_24") && amount("new_24") === amount("new_48");
  const parts = same ? [`${amount("new_24")} past 24 and 48 h`, baseText].filter(Boolean)
    : [amount("new_24") ? `${amount("new_24")} past 24 h` : "", amount("new_48") ? `${amount("new_48")} past 48 h` : "", baseText].filter(Boolean);
  if (!parts.length) return "";
  // A day-old read says so, like the open tile (persona P3 12-29).
  // "yesterday" plus the date: with S8 the open tile and its date are gone, so this is the tile's only dated read (site-quality dated_sources, Tamarack 01-02).
  const day = ageDays(live.read_et.date, today) === 1 ? "yesterday" : short(live.read_et.date);
  return `${parts.join(" · ")} (read ${day === "yesterday" ? `yesterday ${localTime(live.read_at, r)} ${zoneLabel(r)} ${short(live.read_et.date)}` : `${localTime(live.read_at, r)} ${zoneLabel(r)} ${day}`})`;
}

/** What the page shows, for the S4 title: the resort's own dated snow depth, and a lift or trail count or its own words. */
export function titleFacts(r, today) {
  const read = r.live;
  const age = read?.read_et ? ageDays(read.read_et.date, today) : -1;
  const depth = age >= 0 && age <= 1 && (Array.isArray(read.base) || (read.base_at && typeof read.base_at === "object"));
  return { snow: Boolean(depth && siteSnow(r, today)), lifts: Boolean(liveStatus(r, today)) };
}

function resortStatus(r, today) {
  const nb = (iso) => short(iso).replace(" ", "\u00a0");
  // Today's count leads when lifts or trails are open, or from opening day on, so an early opening or a
  // postponed one is never hidden behind a date chip (integrity review 11-26).
  const live = liveStatus(r, today);
  // A passholder-only day leads even when lifts turn: "1 of 9 lifts open" alone would send a family
  // without passes up the mountain (deploy failure 11-27, Jay Peak). Today's count follows as a line.
  if (r.opening && r.opening.early && today >= r.opening.early && today < r.opening.date) {
    // Own line, so today's count scans apart from the opening date (design review 11-27).
    const count = live?.today && live.open ? `<br><strong>Open to passholders today: ${live.chip}.</strong> ${live.text.replace(" open too. ", " open. ")}` : "";
    // Not "Passholders only": some resorts also let package guests ski the early day (persona review 11-27).
    return { chip: "Not open to the public today", variant: "only_for", text: `<strong>Opens to everyone ${e(r.opening.when)}</strong> (${poss(r.name)} ${e(r.opening.source ?? "hours page")}, read\u00a0${nb(r.opening.read ?? r.observed_on)}).${count}` };
  }
  if (live && (live.open || (live.today && (!r.opening || today >= r.opening.date)))) return live;
  if (r.opening && today < r.opening.date) return { chip: "Not open yet", variant: "skip", text: `<strong>Opens ${e(r.opening.when)}</strong> (${poss(r.name)} ${e(r.opening.source ?? "hours page")}, read\u00a0${nb(r.opening.read ?? r.observed_on)}).` };
  // A target date the resort says can move with weather never earns a positive chip on the day (integrity review 11-18).
  if (r.opening && r.opening.target && today === r.opening.date) return { chip: "Target opening day", variant: "neutral", text: `${e(r.opening.text)} Check ${poss(r.name)} own status before you drive (read\u00a0${nb(r.opening.read ?? r.observed_on)}).` };
  if (r.opening && today === r.opening.date) return { chip: "Opening day", variant: "worth_it", text: `${r.opening.day ? `<strong>${e(r.opening.day)}</strong> ` : ""}${e(r.opening.text.replace(/\.$/, ""))} (read\u00a0${nb(r.opening.read ?? r.observed_on)}).` };
  if (live && !(r.opening && today < r.opening.date)) return live;
  const read = r.status_read ?? r.observed_on;
  // A hand count read before the posted opening says nothing once that day has come (Windham 12-18: "No lifts open
  // when we checked Dec 18" would have led after a Dec 19 opening); the season-opening line shows instead.
  if (r.opening && read < r.opening.date && today >= r.opening.date && (typeof r.status_lifts_open === "number" || r.status_not_open)) return null;
  if (!r.status_note || (Date.parse(`${today}T00:00:00Z`) - Date.parse(`${read}T00:00:00Z`)) / 864e5 > 7) return null;
  // The chip carries its own date, so a week-old count never reads as today's (integrity review 11-16).
  const n = r.status_lifts_open;
  // A resort page that says it has not opened (no lift count) gets a dated "Not open" chip (Stratton postponed, 11-23).
  const chip = typeof n === "number" ? `${n === 0 ? "No" : n} lift${n === 1 ? "" : "s"} open when we checked ${nb(read)}` : r.status_not_open ? `Not open when we checked ${nb(read)}` : r.status_chip ? e(r.status_chip) : "";
  // The chip carries the date; with no chip (or our own undated chip) the line keeps its own (integrity review 11-25).
  if (r.status_chip && typeof n !== "number" && !r.status_not_open) return { chip, variant: "neutral", text: `${e(r.status_note)} (read\u00a0${nb(read)}).` };
  return { chip, variant: n === 0 || (typeof n !== "number" && r.status_not_open) ? "skip" : "neutral", text: chip ? `${e(r.status_note)}.` : `${e(r.status_note)} (checked\u00a0${nb(read)}).` };
}

/** R8 (D84, ski-small-mountains-2027-01.md): the nearest other resorts we cover, each with its own dated
 * "open?" answer and snow depth from the same daily read, linked. Straight-line distance from the snowcam
 * feed's map points (resort-coords.json), so it never claims a drive time. Small-mountain pages first. */
const coords = JSON.parse(readFileSync(new URL("./resort-coords.json", import.meta.url), "utf8")).resorts;
const miles = ([a, b], [c, d]) => {
  const rad = Math.PI / 180, x = Math.sin(((c - a) * rad) / 2) ** 2 + Math.cos(a * rad) * Math.cos(c * rad) * Math.sin(((d - b) * rad) / 2) ** 2;
  return 3958.8 * 2 * Math.asin(Math.sqrt(x));
};
export const NEARBY_MAX_MI = 150;
export function nearbyResorts(slug, data = resortData(), max = 4) {
  const here = coords[slug];
  if (!here) return [];
  return allResortSlugs(data).filter((s) => s !== slug && coords[s]).map((s) => ({ slug: s, mi: miles(here, coords[s]) }))
    .filter((x) => x.mi <= NEARBY_MAX_MI).sort((a, b) => a.mi - b.mi).slice(0, max);
}
/** One neighbour's line: the same answer its own page leads with, with absolute dates (this page is not rebuilt
 * when the neighbour's read changes, so no "today"/"yesterday"). */
export function nearbyStatus(slug, data, today, status) {
  const rec = researchFor(slug);
  const hand = currentHand(data.resorts[slug], today);
  const nb = { ...withZone(hand ?? researchRecord(rec)), live: status.resorts?.[slug] };
  const live = liveStatus(nb, today);
  const st = resortStatus(nb, today);
  // Date first, so a day-old count never reads as today's (persona P2 12-30); the source is the neighbour's own page.
  const day = nb.live?.read_at ? short(localDay(nb.live.read_at, nb)) : "";
  const time = nb.live?.read_at ? `${localTime(nb.live.read_at, nb)} ${zoneLabel(nb)}` : "";
  const plain = (c) => c.replace(/ as of yesterday$| yesterday$| today$/, "");
  const read = nb.live;
  const fresh = read?.read_et && ageDays(read.read_et.date, today) >= 0 && ageDays(read.read_et.date, today) <= 1;
  const depth = !fresh ? "" : Array.isArray(read.base) ? `${read.base.join("\u2013")}\u00a0in.` : read.base_at && typeof read.base_at === "object" ? Object.entries(read.base_at).map(([k, v]) => `${v}\u00a0in. ${k === "mid" ? "mid-mountain" : k}`).join(", ") : "";
  const when = `<small>(${poss(nb.name)} own page, read ${e(time)})</small>`;
  const snow = depth ? `snow depth ${e(depth)}` : "";
  const lines = [];
  if (st?.chip && live && st.chip === live.chip && st.text === live.text) lines.push(`${e(day)}: <strong>${e(plain(st.chip))}</strong>${snow ? ` \u00b7 ${snow}` : ""} ${when}`);
  else {
    const ph = !st?.chip && postedHoursToday(nb, today);
    lines.push(st?.chip ? `<strong>${e(st.chip)}</strong>` : ph ? `Lift hours posted for ${short(today)}: <strong>${e(ph.hours)}</strong> <small>(its hours page, read ${short(ph.read)}; a schedule, not a live check)</small>` : "No lift count we could read");
    // A dated opening line ("Opens Fri, Dec 19 (Windham's hours page, read Dec 1).") goes under its chip; hand counts carry their date in the chip.
    if (st?.chip && /^<strong>Opens (?!to everyone)/.test(st.text ?? "")) lines.push(st.text);
    if (snow) lines.push(`${e(day)}: ${snow} ${when}`);
  }
  return { name: nb.name, state: (nb.town ?? "").split(",").pop().trim(), lines };
}
export function nearbySection(slug, r, data, today, status) {
  if (!SMALL_MOUNTAINS.includes(slug)) return "";
  const list = nearbyResorts(slug, data);
  if (!list.length) return "";
  const tiles = list.map(({ slug: s, mi }) => {
    const n = nearbyStatus(s, data, today, status);
    return `<div class="ski-tile">
            <p class="cam-read-label">${mi < 10 ? "Under 10" : `About ${Math.round(mi / 5) * 5}`} miles away${n.state ? `, ${e(n.state)}` : ""}</p>
            <p class="ski-tile-big"><a href="./${s}-conditions.html">${e(n.name)}</a></p>
            ${n.lines.map((l) => `<p class="ski-tile-meta">${l}</p>`).join("\n            ")}
          </div>`;
  }).join("\n          ");
  return `      <section class="container page-section" aria-labelledby="nearby-title">
        <h2 id="nearby-title">${list[0].mi > 60 ? "Closest other hills we cover" : "Other hills nearby"}</h2>
        <p>The closest other resorts we cover, measured in a straight line (the drive is longer), with what each one's own page said when we last read it.</p>
        <div class="ski-tiles ski-nearby">
          ${tiles}
        </div>
      </section>
`;
}

/** The resort's own posted season opening, for 7 days once that date has passed (G19 row 4 P2, 12-07): a dated statement of
 * what the resort posted, never a claim that it opened or is open today. Built in resortPage as r.season_open. */
function seasonLine(r, today, brief = false) {
  const s = r.season_open;
  if (!s || (s.date && s.date >= today) || (s.until && today > s.until)) return "";
  // Brief form names the source as "its site" (still linked) so the tile stays at 30 words or fewer (G13 audit 12-12).
  const name = brief ? "its site" : s.src;
  const src = s.href ? `<a href="${e(s.href)}">${e(name)}</a>` : e(name);
  const read = `read\u00a0${short(s.read).replace(" ", "\u00a0")}`;
  return s.quote ? ` ${src} said \u201c${e(s.quote)}\u201d (${read}).`
    : ` Was set to open ${e(s.when.replace(" (a target date)", ""))} (${s.when.includes("(a target date)") ? "target; " : ""}${src}, ${read}).`;
}

/** S1c slice 2 (D84, ski-small-mountains S1): the lift hours a resort's own hours page posts for today, when we
 * could read no count. Only a row naming today's date (and weekday, when it lists weekdays), and only for 7 days after
 * the read: a schedule is what the resort planned, never a claim that lifts are turning (the tile says so). */
export function postedHoursToday(r, today) {
  const h = r.posted_hours;
  if (!h || !today || !h.observed_on || ageDays(h.observed_on, today) < 0 || ageDays(h.observed_on, today) > 7) return null;
  const dow = new Date(`${today}T12:00:00Z`).getUTCDay();
  const row = (h.days ?? []).find((d) => d.from <= today && today <= d.to && (!d.dow || d.dow.includes(dow)));
  return row ? { hours: row.hours, url: h.url, read: h.observed_on } : null;
}

/** Words a reader sees in a tile line (tags and entities stripped). */
const tileWords = (h) => h.replace(/<[^>]+>/g, " ").replace(/&[#\w]+;/g, "x").split(/\s+/).filter(Boolean).length;

/** Snowcam SC8 (12-24): the resort's public cam pictures stopped changing, so no read can come. Shown for 14 days
 * after snowcam's dated check, then the page falls back to the plain no-read lines (a check is never renewed by a date). */
const STALLED_DAYS = 14;
function stalledCams(r, today) {
  const s = r.cams_stalled;
  if (!s || !today) return "";
  const age = ageDays(s.checked, today);
  return age >= 0 && age <= STALLED_DAYS ? `${poss(r.name)} public cam pictures haven't changed since ${short(s.since)} (our check, ${short(s.checked)}), so we can't read them.` : "";
}
// The stall line shows only when no usable read exists: never beside a real read, a last clear look, or (no-JS
// placeholder) a deploy-time read that had values (integrity P2s 12-24).
const stallApplies = (read) => !read.last && (read.js ? read.no_read === true : read.state === "none" || (!read.fields?.length && !read.stake && (read.status === "No read" || !read.cams_used)));
function readCard(r, read, today, fc = "", observed = "") {
  // Answer tiles (owner 11-30): Is it open? · New snow coming? · On the cams · Kid ticket, each a short answer
  // with a small source/time line; the long explanations sit in one "How we read this" dropdown.
  const camLink = `<a class="button primary" href="${e(r.cam_page)}">Watch ${poss(r.name)} own cams</a>`;
  const st = resortStatus(r, today);
  // Before opening day, cams often show snow-gun snow while our grade says thin and the forecast says none (owner 11-29).
  const preOpen = (r.status_not_open === true || (r.opening?.date && today < r.opening.date)) && !/^[1-9]\d*( of \d+)? lifts? open/.test(st?.chip ?? "");
  const named = /(lift and terrain status page|terrain and lift status page|status page|mountain report|trail report|conditions page|snow report)/i;
  // The resort's posted lift hours follow a count read today (persona P2 12-15: they sat only in a closed section).
  const hours = r.lift_hours && st?.today && st.open ? ` Posted lift hours: ${e(r.lift_hours)}.` : "";
  const statusText = !st ? "" : r.status_label
    ? `${st.text} Updates: <a href="${e(r.status_page)}">${e(r.status_label)}</a>.`
    : named.test(st.text)
      ? `${st.text.replace(named, (m) => `<a href="${e(r.status_page)}">${m}</a>`)}${hours}`
      : `${st.text} Live lifts: ${poss(r.name)} <a href="${e(r.status_page)}">snow report</a>.`;
  const tile = (q, big, meta) => `<div class="ski-tile"><p class="cam-read-label">${q}</p>
          <p class="ski-tile-big">${big}</p>
          <p class="ski-tile-meta">${meta}</p></div>`;
  // The resort's own dated status leads, so a good cam read never reads as "open today".
  // One past-snow line: the resort's own 24 h number when it gave new snow today, else NOAA's estimate (SC3). A resort's
  // 0 always gives way to NOAA's line, so a page nobody updates can't hide new snow (integrity P3 12-20).
  const fell = observed && !(r.live?.read_et?.date === today && (r.live.new_24 > 0 || Object.values(r.live.new_24_at ?? {}).some((x) => x > 0))) ? observed : "";
  const snowNow = siteSnow(r, today, fell);
  // R10 (owner session 12-29): after a storm the snow that fell is the news. From about 3 in. in NOAA's line (the one shown,
  // so never beside the resort's own number), it heads the snow tile and the forecast follows; a cam "None", "Dusting" or
  // "Light" for new snow that NOAA's line contradicts by that much is left out (snowcam is told, ops/data-requests.md).
  // R11: an early NOAA number (observedLine marks it "early") heads the tile as "Fresh snow overnight" with no number, the
  // number below as the early estimate; it never hides a cam's new-snow word, since the revision can go either way.
  const earlyIn = /<strong>fresh snow<\/strong>/.exec(fell) ? Number((/early <a [^>]*>NOAA\u00a0estimate<\/a>: about (\d+) in\./.exec(fell) ?? [])[1] ?? 0) : 0;
  const fellIn = earlyIn || Number((/Already fallen:<\/strong> <strong>about (\d+) in\.<\/strong>/.exec(fell) ?? [])[1] ?? 0);
  const bigFell = fellIn >= 3;
  if (bigFell && !earlyIn) read = { ...read, grades: (read.grades ?? []).filter((g) => !(g.key === "fresh_snow" && /^(None|Dusting|Light)$/.test(g.value ?? ""))), fields: (read.fields ?? []).filter((x) => !/^Fresh snow: (none|dusting|light)$/i.test(x)),
    ...(read.last ? { last: read.last.grades.some((g) => g.key !== "fresh_snow" || !/^(None|Dusting|Light)$/.test(g.value)) ? { ...read.last, grades: read.last.grades.filter((g) => !(g.key === "fresh_snow" && /^(None|Dusting|Light)$/.test(g.value))) } : null } : {}) };
  // When more is due in the next 24 hours than fell (Kirkwood 12-29: 4 in. fell, 27 in. due), the headline says both.
  const fcHead = (html) => html.replace(/<p class="cam-read-label">New snow coming\?<\/p>\s*<p class="ski-tile-big">([^<]*)<\/p>\s*<p class="ski-tile-meta">([A-Z])/, (m, was, c) => `<p class="cam-read-label">New snow?</p>
          <p class="ski-tile-big">${earlyIn ? (/ to \d{1,2}:\d\dam /.test(fell) ? "Fresh snow overnight" : "Fresh snow in the last 24 hours") : `About ${fellIn} in. fell in the last 24 hours`}${Number((/^About (\d+) in\. in 24 hours$/.exec(was) ?? [])[1] ?? 0) > fellIn ? `, about ${/^About (\d+)/.exec(was)[1]} in. due in the next 24` : ""}</p>
          <p class="ski-tile-meta">${fell.replace(/^<strong>Already fallen:<\/strong> <strong>(about \d+ in\.|fresh snow)<\/strong> in the/, "In the")}</p>
          <p class="ski-tile-meta"><strong>Coming next:</strong> ${c.toLowerCase()}`);
  const fcShown = fc && bigFell ? fcHead(fc) : fc, headed = fcShown !== fc;
  // Read today or yesterday, but the page carried no count (not the same as "never read", integrity 11-30).
  const recentNoCount = Boolean(r.live?.read_et && ageDays(r.live.read_et.date, today) >= 0 && ageDays(r.live.read_et.date, today) <= 1 && !r.live.lifts && !r.live.trails);
  const openTile = st
    ? tile("Is it open?", st.chip ? `<span class="cam-read-chip deal-verdict-${e(st.variant)}">${e(st.chip)}</span>` : "See its report", statusText)
    // No dated count yet (owner 11-30: "what does check live mean?"): say so plainly and link the resort's page.
    // "No lift count today" read as closed (persona P2 12-19), so the answer sends the parent to the resort; the line says what we could read.
    // One label for every "no count today" case (persona P2 12-07: the "Is <Resort> Open Today?" title met three
    // different labels). The reader takes counts from the page's text only, so the line says what we could read,
    // not what the page shows in a browser; a dated, sourced season-opening line follows where we have one.
    : (() => {
      const lead = r.status_label ? `Open lifts: see <a href="${e(r.status_page)}">${e(r.status_label)}</a>.` : `Open lifts: see its <a href="${e(r.status_page)}">snow report</a>.`;
      const at = () => `${ageDays(r.live.read_et.date, today) === 1 ? "yesterday, " : ""}${e(localTime(r.live.read_at, r))} ${zoneLabel(r)} ${short(r.live.read_et.date)}`;
      const age = r.live?.read_et && r.live.read_at ? ageDays(r.live.read_et.date, today) : null;
      // A count that was read but fails the checks in liveStatus (partial list, after hours) is not "no count" (Stevens Pass, 12-15).
      const reader = recentNoCount ? `No count we could read (${at()}).` : age === 0 || age === 1 ? `No count we could confirm (${at()}).` : age > 1 && age <= 7 ? `${r.live.lifts || r.live.trails ? "Last count read" : "No count we could read"} (${short(r.live.read_et.date)}).` : r.live?.read_at ? `No count from its site in 7 days.` : `No count read from its site yet.`;
      // A count read before the posted opening is not news after it (persona P2 12-18): the opening line leads instead.
      const line = (brief) => {
        const season = seasonLine(r, today, brief);
        const early = season && r.opening && age > 1 && r.live.read_et.date < r.opening.date;
        return early ? `${season.trim()} We haven't read a lift count since. ${lead}` : `${lead} ${reader}${season}`;
      };
      const ph = postedHoursToday(r, today);
      if (ph && !(seasonLine(r, today) && r.opening && age > 1 && r.live.read_et.date < r.opening.date)) {
        // The answer is the resort's own schedule for today, labelled as posted; the count line says what we could not read.
        const src = (brief) => `From ${brief ? "its" : poss(r.name)} <a href="${e(ph.url)}">hours page</a> (read\u00a0${short(ph.read).replace(" ", "\u00a0")}): a schedule, not a live check. ${lead} ${reader}`;
        return tile("Is it open today?", `Lift hours posted for today: ${e(ph.hours)}`, tileWords(src(false)) <= 30 ? src(false) : src(true));
      }
      // S8 (D95): with no count, no dated words and no posted hours, no "Is it open today?" box; one plain line below the tiles.
      if (r.s8) return "";
      return tile("Is it open today?", "Check the resort", tileWords(line()) <= 30 ? line() : line(true));
    })()
  // S8: the line that stands in for the box (same in the HTML and after the script runs).
  const openLine = openTile ? "" : `<p class="ski-open-line">${(r.status_label ? `<strong>Open lifts today:</strong> see <a href="${e(r.status_page)}">${e(r.status_label)}</a>.` : `<strong>Open lifts today:</strong> see ${poss(r.name)} <a href="${e(r.status_page)}">snow\u00a0report</a>.`)}${seasonLine(r, today)}</p>
        `
  // No-JS forecast fallback, ≤30 words (G13 12-13 audit: Jay Peak/Killington tiles ran 34 words above the fold).
  const noForecastTile = (() => {
    const own = snowNow ? `<strong>${e(poss(r.name))} own report:</strong> ${e(snowNow)}.<br>` : "";
    const link = (who) => r.status_label ? `<a href="${e(r.status_page)}">${e(r.status_label)}</a>` : `${who} <a href="${e(r.status_page)}">snow report</a>`;
    // A long own report (Tamarack 01-01: summit and mid-mountain, 24 h and 48 h ran 32 words) keeps its first part
    // (its first part, usually the 24 h figures) with the read time; with none that fits, the tile keeps only the link.
    const first = snowNow && / · /.test(snowNow) ? snowNow.replace(/ · [^(]*?(?= \(read |$)/, "") : "";
    const ownShort = first ? `<strong>${e(poss(r.name))} own report:</strong> ${e(first)}.<br>` : "";
    const tries = [`${own}The NWS forecast loads with JavaScript; see ${link(poss(r.name))}.`, `${own}Forecast loads with JavaScript; see ${link("its")}.`, `${own}See ${link("its")}.`, `${ownShort}See ${link("its")}.`];
    return tile("New snow coming?", "Forecast not loaded", tries.find((t) => tileWords(t) <= 30) ?? `See ${link("its")}.`);
  })();
  const kt = r.kid_tile;
  const kidTile = kt ? tile(e(kt.label ?? "Kid ticket"), e(kt.big), `${e(kt.sub)}${kt.href ? ` <a href="${e(kt.href)}">${e(kt.link ?? "Ticket page")}</a>.` : ""}`) : "";
  const howTo = (camNote) => `<details class="review-more ski-how"><summary>How we read this</summary>
          <ul>${camNote ? `<li>${camNote}</li>` : ""}<li>The snow forecast is the National Weather Service's for the resort's map point: new snow, not snow already on the ground; the base and summit can differ.</li><li>Snow already fallen is NOAA's estimate from observers' reports and radar for a few miles around the resort's map point, so the summit can get more. NOAA revises it through the day, so for its first few hours we give a new number only as an early estimate. When ${poss(r.name)} own page gave its own 24-hour number above 0 today, we show that instead.</li><li>${openTile ? `"Is it open?" comes from ${poss(r.name)} own site, with the time we checked` : `Open lifts: only ${poss(r.name)} own page says; we couldn't read a count or status from it today`}; our cam read never says whether terrain is open.</li></ul></details>`;
  const wrap = (camTile, camNote, extra = "") => `<section id="ski-answer" class="container answer-box cam-read" aria-label="${e(r.name)} today">
        ${openLine}<div class="ski-tiles${r.s8 ? " ski-tiles-s8" : ""}">${openTile}${fc ? (snowNow || (fell && !headed) ? fcShown.replace(/<\/div>\s*$/, `${fell && !headed ? `<p class="ski-tile-meta">${fell}</p>` : ""}${snowNow ? `<p class="ski-tile-meta"><strong>${e(poss(r.name))} own report:</strong> ${e(snowNow)}</p>` : ""}</div>
        `) : fcShown) : noForecastTile}${camTile}${kidTile}</div>
        ${preOpen ? `<p class="holiday-note">${e(r.name)} isn't open yet, so white on its cams may be early or man-made snow rather than fresh snowfall; early cover is often thin and on only some trails.</p>
        ` : ""}${extra}${howTo(camNote)}
        <p>${camLink}</p>
      </section>`;
  const hist = r.history_below ? ` Our last clear reads, <a href="#cam-history">day by day, are below</a>.` : "";
  const dayTime = (iso) => `${new Date(`${localDay(iso, r)}T12:00:00Z`).toLocaleDateString("en-US", { weekday: "short", timeZone: "UTC" })}, ${short(localDay(iso, r))} at ${localTime(iso, r)} ${zoneLabel(r)}`;
  const camNote = `We look at ${poss(r.name)} public webcams about once an hour in daylight and describe what the pictures show: what's visible then, so it can differ from the snow totals ${e(r.name)} reports. It's our reading, not ${poss(r.name)} own report.`;
  // After dark or in fog: the day's last clear look, headed with its own time, never as a live read (SC4).
  if (read.last) {
    const { grades: seen, read_at: at, after_sunset: afterSunset } = read.last;
    const why = read.cams.map((c) => c?.no_read).filter((x) => x && x !== "not read yet");
    const dark = why.length > 0 && why.every((x) => x === "dark");
    // "now" only while the last check is 90 minutes old or less; a stalled feed names its check time instead.
    const note = read.state === "fresh" ? (dark ? "It's too dark for the cams now; we look again in daylight." : "The cams give no clear picture now; we look again about once an hour in daylight.")
      : `Our last check (${e(localTime(read.read_at, r))} ${zoneLabel(r)}) ${dark ? "was too dark" : "gave no clear picture"}; watch the live cams.`;
    const stamp = (g) => localDay(g.read_at, r) !== localDay(at, r) ? `, ${e(dayTime(g.read_at))}` : localTime(g.read_at, r) !== localTime(at, r) ? `, ${e(localTime(g.read_at, r))}` : "";
    return wrap(`<div class="ski-tile ski-tile-cams ski-tile-last"><p class="cam-read-label">Last ${dark ? (afterSunset ? "" : "daylight ") : "clear "}look at the cams<br><strong>${e(dayTime(at)).replace(/([A-Z][a-z]{2}) (\d)/, "$1\u00a0$2")}</strong></p>
          <div class="ski-tile-big"><ul class="cam-grades">${seen.map((g) => `<li class="cam-grade-${e(g.tone)}"><span>${e(g.label)}${stamp(g)}</span> <strong>${e(g.value)}</strong></li>`).join("")}</ul></div>
          <p class="ski-tile-meta"><strong>Not live.</strong> ${note}${r.history_below ? ` <a href="#cam-history">Past\u00a0days</a>.` : ""}</p></div>`, `${camNote} When the cams are dark or unclear we show the day's last clear look with its time; snow can change after it, and the cams and NOAA's estimate can disagree.`);
  }
  const stall = stallApplies(read) ? stalledCams(r, today) : "";
  if (stall) return wrap(tile("What our webcam check shows", "Cam pictures not updating", `${stall} Its cam page also has video views; we don't read those.`), "");
  // R5 (D84): never read (or not published) means our process is no answer: link the resort's own cam page.
  // No cam names or counts here: many are our reader's own descriptive labels, not the resort's (integrity P2 12-30).
  if (read.state === "none" && !read.js && !read.had && !r.history_below) {
    return wrap(tile("On the cams", `<a href="${e(r.cam_page)}">${poss(r.name)} webcams</a>`, "Its own webcam pictures: look at today's snow before you go."), "");
  }
  if (read.state === "none") {
    return wrap(tile("What our webcam check shows", "No cam read right now", `${read.js ? "" : "No recent cam read from us. "}${e(read.reason)}${hist}`), "");
  }
  if (read.status === "No read" || !read.cams_used) {
    return wrap(tile("What our webcam check shows", "No cam read right now", `Our program could not read the pictures (checked ${e(localTime(read.read_at, r))} ${zoneLabel(r)}).${hist}`), "");
  }
  const stale = read.state === "stale";
  const chip = stale ? "Older read" : CHIP_LABELS[read.status];
  const variant = stale ? "only_for" : STATUSES[read.status];
  const when = `${dayTime(read.read_at)}${zoneLabel(r) === "ET" ? "" : ` (${r.name} time)`}`;
  const closed = read.status === "Closed" ? `<p><strong>${e(r.name)} says it is closed.</strong> The cam read is context only.</p>
        ` : "";
  const grades = read.grades ?? [];
  const known = grades.some((g) => g.value);
  // Only what the cams showed gets a pill; the rest is one quiet line (persona P1 11-29: five "Can't tell" cards).
  const unknown = grades.filter((g) => !g.value).map((g) => g.label.toLowerCase());
  const pills = known ? `<ul class="cam-grades">${read.stake ? `<li><span>Snow stake</span> <strong>${e(read.stake.replace(/^Snow stake: /, ""))}</strong></li>` : ""}${grades.filter((g) => g.value).map((g) => `<li class="cam-grade-${e(g.tone)}"><span>${e(g.label)}</span> <strong>${e(g.value)}</strong></li>`).join("")}</ul>` : "";
  const big = known && !stale ? pills : `<span class="cam-read-chip deal-verdict-${e(variant)}">${e(chip)}</span>${!known && read.line ? ` ${e(read.line)}` : ""}${known ? pills : ""}`;
  const meta = `${stale ? "Older read, more than 90 minutes ago: check the live cams before you leave. " : ""}${e(read.cams_used)} of ${e(read.cams_total)} cams readable this time.${unknown.length && known ? ` Couldn't tell from the cams: ${e(unknown.join(", "))}.` : ""}${!known && read.fields.length ? ` ${e(read.fields.join("; "))}.` : ""}`;
  return wrap(`<div class="ski-tile ski-tile-cams"><p class="cam-read-label">What our webcam check shows · ${e(when)}${stale ? " (older read)" : ""}</p>
          <div class="ski-tile-big">${big}</div>
          <p class="ski-tile-meta">${meta}</p></div>`, camNote, closed);
}

function camTable(r, read, today) {
  const stall = stallApplies(read) ? stalledCams(r, today) : "";
  if (stall) return `<p>${stall} See its video views on its <a href="${e(r.cam_page)}">own cam page</a>.</p>`;
  if (read.state === "none") {
    return `<p>${r.cams_note ? `${e(r.cams_note)} (see ${poss(r.name)} own <a href="${e(r.cam_page)}">cam page</a>, ${r.cams_from_feed ? "as listed in our cam feed" : "read"} ${short(r.observed_on)})` : `${poss(r.name)} ${r.cams.length} public cam${r.cams.length === 1 ? "" : "s"}, as named on its <a href="${e(r.cam_page)}">cam page</a> (read ${short(r.observed_on)})`}: ${r.cams.map((c) => e(c.name)).join(", ")}. ${read.js ? "Each cam's last read time shows here with JavaScript on." : r.history_below || read.had ? "Each cam's last read time shows here at our next recent read." : "Once our reads start, each cam's last read time shows here."}</p>`;
  }
  const byName = new Map((read.cams ?? []).map((c) => [c.name, c]));
  // No cam readable at the last check (night, frozen feeds): one line instead of a table of "No read" rows (persona P2, 11-18).
  // Only when the read itself found no usable cam, so the table never contradicts the card (integrity review 11-18).
  if (read.status === "No read" || !read.cams_used) {
    const why = [...new Set(r.cams.map((c) => byName.get(c.feed_name ?? c.name)?.no_read).filter((x) => x && !BANNED.test(String(x)) && !hasPrice(x)).map(String))];
    return `<p>No cam gave a usable picture at our last check${read.read_at ? ` (${e(localTime(read.read_at, r))} ${zoneLabel(r)})` : ""}${why.length ? `: ${e(why.join(", "))}` : ""}. ${poss(r.name)} cams: ${r.cams.map((c) => e(c.name)).join(", ")}. Each cam's read time shows here once a picture is readable, or watch ${poss(r.name)} <a href="${e(r.cam_page)}">own cams</a>.</p>`;
  }
  const rows = r.cams.map((c) => {
    const f = byName.get(c.feed_name ?? c.name);
    const last = read.state === "none" || !f ? "No read yet" : f.no_read ? (BANNED.test(String(f.no_read)) || hasPrice(f.no_read) ? "No read" : `No read: ${f.no_read}`) : f.read_at ? localTime(f.read_at, r) : "No read";
    return `              <tr><th scope="row">${e(c.name)}</th><td>${e(c.reads)}</td><td class="cam-read-time">${e(last)}</td></tr>`;
  }).join("\n");
  return `<div class="holiday-table-wrap">
          <table class="holiday-table">
            <caption><span>${r.cams_note ? e(r.cams_note) : `${poss(r.name)} ${r.cams.length} public cam${r.cams.length === 1 ? "" : "s"}, as named on its cam page`} (read ${short(r.observed_on)}).</span></caption>
            <thead><tr><th scope="col">Cam</th><th scope="col">What we read from it</th><th scope="col" class="cam-read-time">Last read (${zoneLabel(r)})</th></tr></thead>
            <tbody>
${rows}
            </tbody>
          </table>
        </div>`;
}

/** Recent days (owner 11-25: "mention what we saw in the last few days" instead of an empty card at night).
 * Built at deploy from the feed's own snapshot history: only reads the feed marked publishable, from a
 * usable picture, with a known status; one row per resort-local day (that day's latest read), newest first,
 * at most HISTORY_DAYS days back counting today. */
export const HISTORY_DAYS = 5;
export function buildHistory(snapshots) {
  const out = {};
  // A read any snapshot marked unpublishable is withdrawn everywhere (integrity P3, 11-25).
  const withdrawn = new Set();
  for (const snap of snapshots ?? []) for (const [key, f] of Object.entries(snap?.resorts ?? {})) if (f && f.publish !== true && f.read_at) withdrawn.add(`${key} ${f.read_at}`);
  // Retracted fields (snowcam DR4, 12-04; contract in docs/plan/resort-conditions-pages.md): resort -> earlier
  // read_at -> field names whose published value was a known artifact. Treated as never published; any
  // snapshot's list counts (entries stay 7 days, longer than the table). Only `fields` are filtered: history
  // rows show grades only; `status`/`line` of a partly retracted read must never be shown (integrity P3).
  const retracted = new Map();
  for (const snap of snapshots ?? []) {
    const r = snap?.retracted;
    if (!r || typeof r !== "object" || Array.isArray(r)) continue;
    for (const [key, reads] of Object.entries(r)) {
      if (!reads || typeof reads !== "object" || Array.isArray(reads)) continue;
      for (const [at, names] of Object.entries(reads)) {
        if (!Array.isArray(names)) continue;
        const set = retracted.get(`${key} ${at}`) ?? new Set();
        for (const n of names) set.add(String(n));
        retracted.set(`${key} ${at}`, set);
      }
    }
  }
  for (const snap of snapshots ?? []) {
    for (const [key, f] of Object.entries(snap?.resorts ?? {})) {
      if (!f || f.publish !== true || !f.cams_used || !Object.hasOwn(STATUSES, String(f.status)) || f.status === "No read" || f.status === "Closed") continue;
      if (withdrawn.has(`${key} ${f.read_at}`)) continue;
      if (!Number.isFinite(Date.parse(f.read_at ?? ""))) continue;
      const gone = retracted.get(`${key} ${f.read_at}`);
      const fields = gone ? Object.fromEntries(Object.entries(f.fields ?? {}).filter(([name]) => !gone.has(name))) : f.fields ?? {};
      (out[key] ??= new Map()).set(f.read_at, { read_at: f.read_at, status: f.status, line: String(f.line ?? ""), fields });
    }
  }
  return Object.fromEntries(Object.entries(out).map(([k, m]) => [k, [...m.values()].sort((a, b) => Date.parse(b.read_at) - Date.parse(a.read_at))]));
}

export function camHistory(r, entries, now = new Date()) {
  const todayLocal = localDay(now.toISOString(), r);
  const minDay = new Date(Date.parse(`${todayLocal}T12:00:00Z`) - (HISTORY_DAYS - 1) * 864e5).toISOString().slice(0, 10);
  const byDay = new Map();
  for (const h of entries ?? []) {
    const at = Date.parse(h.read_at ?? "");
    if (!Number.isFinite(at) || at > now.getTime() + 5 * 60000) continue;
    const day = localDay(h.read_at, r);
    if (day < minDay || day > todayLocal || !Object.hasOwn(STATUSES, String(h.status)) || h.status === "No read" || h.status === "Closed") continue;
    // A read with no gradable history field is not a clear read, so a late "Can't tell" never hides an
    // earlier clear one that day (Muse review 2026-11-26 #6).
    if (!gradeValues(h.fields).some((g) => HISTORY_GRADES.includes(g.key) && g.value)) continue;
    // Per item, the day's latest read that could tell it (owner 11-30: Breckenridge's last read of the day had
    // no snow-cover answer, so the row said "Can't tell" though earlier reads that day did).
    const row = byDay.get(day) ?? new Map();
    for (const g of gradeValues(h.fields)) if (g.value && HISTORY_GRADES.includes(g.key) && (!row.has(g.key) || row.get(g.key).at < at)) row.set(g.key, { ...g, at });
    byDay.set(day, row);
  }
  const days = [...byDay.keys()].sort().reverse();
  if (!days.length) return "";
  // Same grades as the card, one row per day, no time of day (owner 11-25: conditions hold over a day).
  // A column no day could tell is left out (persona P2 11-30).
  const cols = GRADES.filter(([key]) => HISTORY_GRADES.includes(key) && days.some((d) => byDay.get(d).has(key)));
  const rows = days.map((day) => {
    const label = new Date(`${day}T12:00:00Z`).toLocaleDateString("en-US", { weekday: "short", month: "short", day: "numeric", timeZone: "UTC" }).replace(",", "");
    const g = byDay.get(day);
    return `              <tr><th scope="row">${e(label)}</th>${cols.map(([key]) => `<td class="cam-grade-${e(g.get(key)?.tone ?? "unknown")}">${e(g.get(key)?.value ?? "Can't tell")}</td>`).join("")}</tr>`;
  }).join("\n");
  return `      <section id="cam-history" class="container page-section" aria-labelledby="cam-history-title">
        <h2 id="cam-history-title">Our webcam check, last ${HISTORY_DAYS} days</h2>
        <div class="holiday-table-wrap">
          <table class="holiday-table">
            <caption><span>For each item, the day's latest clear read from our webcam check, not ${poss(r.name)} own report.</span></caption>
            <thead><tr><th scope="col">Day</th>${cols.map(([, label]) => `<th scope="col">${e(label)}</th>`).join("")}</tr></thead>
            <tbody>
${rows}
            </tbody>
          </table>
        </div>
      </section>
`;
}

/** Every resort with a page: the hand-kept records plus research-only resorts from the D64 sprint. */
export function allResortSlugs(data = resortData()) {
  return [...Object.keys(data.resorts), ...researchOnlySlugs()];
}
// What each snowcam cam role can show (feed contract docs/plan/resort-conditions-pages.md).
const ROLE_READS = { base: "Snow cover, lifts moving, how busy", summit: "Falling snow, visibility, snow cover", trail: "Snow cover, snowmaking", stake: "New snow on the stake, in inches" };
const openWhen = (iso) => `${new Date(`${iso}T12:00:00Z`).toLocaleDateString("en-US", { weekday: "short", timeZone: "UTC" })}, ${short(iso)}`;
/** Source of the season-opening line: the page's own opening record, else the research file's quoted opening
 * (a dated opening day, or the site's own "open for the season" words). Undated, other wording: nothing. */
function seasonOpenFor(r, rec) {
  const iso = (d) => /^\d{4}-\d{2}-\d{2}$/.test(d ?? "");
  const src = `${r.name}${/s$/.test(r.name) ? "'" : "'s"} site`;
  const target = (t) => /target|tentativ|weather|permitting/i.test(t ?? "");
  // Short tile line (design P2 12-08): the date only; the posted wording stays in the page's own opening record.
  const hand = r.opening && iso(r.opening.date) ? { date: r.opening.date, when: `${openWhen(r.opening.date)}${r.opening.target || target(r.opening.when) ? " (a target date)" : ""}`, src: `${r.name}${/s$/.test(r.name) ? "'" : "'s"} ${r.opening.source ?? "site"}`, read: r.opening.read ?? r.observed_on } : null;
  const o = rec?.opening?.quote && rec.opening.url ? rec.opening : null;
  // Only season-opening wording: "We're open again today" or a weekend of limited operations is not a season
  // opening (integrity P2 12-08, Spirit Mountain / Crystal).
  const res = o && iso(o.date) && /opening day|for the season|target|tentativ/i.test(o.quote) ? { date: o.date, when: `${openWhen(o.date)}${target(o.quote) ? " (a target date)" : ""}`, src, href: o.url, read: rec.observed_on } : null;
  // Two dated sources that disagree: the later read wins (integrity P2 12-08, Telluride Nov 26 read Nov 17 vs Dec 5 read Nov 29).
  // A passed opening date shows for 7 days after it, then drops (persona P2 12-13: "Posted opening: Wed, Nov 25
  // (target ...)" still led the tile weeks later; 7 days, like seo-qa's 7-day planned-opening look-ahead). The line
  // runs only after the date, so it reads in the past tense: "Was set to open Sat, Dec 12" (persona P3 12-13).
  const week = (s) => s && { ...s, until: new Date(Date.parse(`${s.date}T00:00:00Z`) + 7 * 864e5).toISOString().slice(0, 10) };
  if (hand && res && hand.date !== res.date) return week(res.read > hand.read ? res : hand);
  if (hand || res) return week(hand ?? res);
  // The site's own "open for the season" words, shown for 14 days after the read, never all season (integrity P3).
  if (o && /open for the season/i.test(o.quote) && o.quote.length <= 80) return { quote: o.quote, src, href: o.url, read: rec.observed_on, until: new Date(Date.parse(`${rec.observed_on}T00:00:00Z`) + 14 * 864e5).toISOString().slice(0, 10) };
  return null;
}

/** A page record for a research-only resort: official links and cams from the research file, no hand-kept extras. */
function researchRecord(rec) {
  return {
    name: rec.name, town: rec.town, feed_key: rec.feed_key, observed_on: rec.observed_on, research_only: true,
    cam_page: rec.links?.cams ?? rec.cam_page, status_page: statusPageFor(rec) ?? rec.links?.cams ?? rec.cam_page,
    cams: [...new Map((rec.feed_cams ?? []).map((c) => [c.name, { name: c.name, reads: ROLE_READS[c.role] ?? "Snow cover", feed_name: c.name }])).values()],
    sources: {}, plan: [], getting_there: [], backup: [],
    // The resort's own posted opening date, quoted in the research file, drives "Not open yet" before it.
    // Only a date still ahead when read: a past date says nothing about today. "Target"/"tentative" stays a target.
    ...(/^\d{4}-\d{2}-\d{2}$/.test(rec.opening?.date ?? "") && rec.opening.date > rec.observed_on && rec.opening.quote && rec.opening.url ? { opening: { date: rec.opening.date, when: `${openWhen(rec.opening.date)}${/target|tentativ/i.test(rec.opening.quote) ? " (a target date)" : ""}`, text: `${/target|tentativ/i.test(rec.opening.quote) ? "Target opening day" : "Opening day"}: ${openWhen(rec.opening.date)}.`, source: "site", read: rec.observed_on, ...(/target|tentativ/i.test(rec.opening.quote) ? { target: true } : {}) } } : {}),
    // The resort's own "not open yet, no date" words (Snow Trails 12-19): a dated chip for 7 days after the read.
    ...(rec.not_open ? { status_note: rec.not_open.text, status_not_open: true, status_read: rec.not_open.observed_on } : {}),
    ...(rec.tz ? { tz: rec.tz, tz_label: rec.tz_label } : {}),
    // S1c slice 2 (D84): the resort's own posted lift hours for named days, quoted from its hours page.
    ...(rec.posted_hours ? { posted_hours: rec.posted_hours } : {}),
    ...(rec.cams_stalled ? { cams_stalled: { since: rec.cams_stalled.since, checked: rec.cams_stalled.checked } } : {}),
    // A derived lift status page is named as one, not as a snow report (integrity review 11-30).
    ...(/(terrain-and-lift|lift-and-terrain)-status\.aspx/.test(statusPageFor(rec) ?? "") ? { status_label: `${rec.name}'s lift and terrain status page` } : {}),
  };
}
function validateResearchOnly(r) {
  const errors = [];
  for (const k of ["name", "town", "cam_page", "status_page", "observed_on"]) if (!r[k]) errors.push(`missing ${k}`);
  if (!r.cams.length) errors.push("cams");
  return errors;
}

/** A kids-ski-free week from the resort's own page that is on now or starts within 14 days (persona P2 12-03,
 * Stratton: the tile led "Price not listed" the week kids ski free). Only an unconditional "ski free" with one
 * short date range; a free week tied to a stay, pass or adult purchase stays in the plain fact text. */
export function freeWeekFor(facts, hand, today) {
  if ((hand?.plan ?? []).some((p) => p.replaces === "kids_ski_free")) return null;
  const weeks = facts.filter((f) => f.field === "kids_ski_free" && /\b(ski|ride)s?\b[^.]*\bfree\b/i.test(f.text)
    && !/\b(book|stay|lodging|night|purchase|buy|bought|pass|package|with (a|an|each|every|the|one)|accompan\w*|paying|ticketed|per|lessons?|residents?|students?|grade\w*|register\w*|proof|card|members?)\b/i.test(`${f.text} ${f.quote}`))
    .map((f) => ({ f, d: namedDates(f.text, f.observed_on) }))
    .filter(({ d }) => d.length === 2 && d[1] > d[0] && ageDays(d[0], d[1]) <= 14 && d[1] >= today && ageDays(today, d[0]) <= 14)
    .sort((x, y) => x.d[0].localeCompare(y.d[0]));
  if (!weeks.length) return null;
  const { f, d } = weeks[0];
  // An age limit the fact states; without one the tile would make every kid look eligible (integrity P3 12-03).
  const who = f.text.match(/\b(\d+ and (?:under|younger)|under \d+)\b/i)?.[1];
  if (!who) return null;
  const [m0, m1] = [short(d[0]), short(d[1])];
  const range = m0.split(" ")[0] === m1.split(" ")[0] ? `${m0}\u2013${m1.split(" ")[1]}` : `${m0}\u2013${m1}`;
  return { fact: f, range, who: `Kids ${who}`, on: d[0] <= today };
}

/** The "Kid ticket" answer tile (owner 11-30): the kid day price with its ages, else the kid ticket ages; dated.
 * A free week on now or within 14 days leads the tile; the usual answer follows as "other days". */
function kidTileFor(r, hand, rec, today) {
  const alert = ticketAlert(rec, today);
  if (alert) return { label: "Lift tickets", big: alert.big, sub: `${alert.text} Read ${short(alert.observed_on)}.`, href: alert.url };
  const base = kidTileBase(r, hand, rec, today);
  const fw = rec && freeWeekFor(shownFacts(rec, today), hand, today);
  if (!fw) return base;
  const other = !base ? "price not listed" : /^Free for /.test(base.big) ? base.big.replace(/^Free/, "free") : `kid ${base.big}`;
  return { big: `Free ${fw.range}`, sub: `${fw.who} ski free ${fw.range}${fw.on ? " (on now)" : ""}, per ${poss(r.name)} own page. Other days: ${other}. Read ${short(fw.fact.observed_on)}.`, href: fw.fact.url, link: "Offer\u00a0page" };
}
function kidTileBase(r, hand, rec, today) {
  const t = hand?.tickets;
  if (t && ageDays(pricesRead(r), today) <= MAX_PRICE_AGE_DAYS) return { big: t.kid, sub: `${t.kid_label ?? `Kid ${t.kid_ages}`}; adult ${t.adult}. ${t.short ?? ""}, read ${short(pricesRead(r))}.`.replace(/\. ,/, ","), href: hand.sources?.tickets?.url };
  // R4 (D84, ski plan 12-29): "Price not listed" is not an answer; with no price and no free age the tile goes and the
  // ticket link stays in the lift ticket section below.
  if (!rec) return null;
  const facts = shownFacts(rec, today);
  const tp = ticketPrices(facts);
  // A weekday-only "from" price says so (persona P2 12-06, Bear Creek: weekends cost more).
  const from = (f) => (/\bfrom\b|starting/i.test(`${f.price_basis} ${f.text}`) ? (/\bweekdays?\b/i.test(f.text) ? "weekdays from " : "from ") : "");
  const amt = (f) => String(f.value ?? f.text).match(/\$\d[\d,]*/)?.[0];
  if (tp.c && amt(tp.c)) {
    const ages = agesIn(`${tp.c.text} ${tp.c.price_basis}`) || agesIn(tp.c.quote);
    return { big: `${from(tp.c)}${amt(tp.c)}`, sub: `Kid${ages ? ` ${ages}` : ""}${tp.a && amt(tp.a) ? `; adult ${from(tp.a)}${amt(tp.a)}` : ""}${tp.c.card_note ? `. ${tp.c.card_note.replace(/\.$/, "")}` : ""}. Read ${short(tp.c.observed_on)}.`, href: rec.links?.tickets ?? hand?.sources?.tickets?.url };
  }
  const ages = facts.find((f) => f.field === "child_ticket_ages" && agesIn(f.text));
  // A hand line marked `replaces: "kids_ski_free"` (with its own caveat) speaks for the offer, so the tile doesn't
  // repeat the sprint fact bare (integrity P2 12-01, Winter Park: deals page said book by Nov 30).
  const free = !(hand?.plan ?? []).some((p) => p.replaces === "kids_ski_free") && facts.find((f) => f.field === "kids_ski_free");
  // One sentence about free skiing, not two (persona P2 11-30, Grand Targhee).
  let bits = (ages && free && /\bfree\b/i.test(ages.text) ? [free] : [ages, free]).filter(Boolean);
  // The tile stays ≤30 words with its "Ticket page" link (G13 audit 12-13: Buck Hill/Wisp ran 36-37); when both
  // sentences don't fit, the free-skiing one stays (the ages are in the tickets section below).
  const subOf = (b) => `${b.map((f) => f.text.replace(/\.$/, "")).join(". ")}. Read ${short(b[0].observed_on)}.`;
  if (bits.length > 1 && tileWords(subOf(bits)) + 3 > 30) bits = [free];
  // Always a tile (persona P1 11-30): with no price, what the resort's own pages say about kids' tickets.
  // A free offer with its own short label leads the tile and links its own page (persona P1 12-13, Winter Park:
  // "Price not listed" buried a free-with-lesson ticket).
  if (free?.short && bits.includes(free)) return { big: free.short, sub: subOf(bits), href: free.url, link: "Offer\u00a0page" };
  // R4 (D84, ski plan 12-29): with no price, an everyday free age leads ("Free for 5 and under"); its condition (paying
  // adult, one child per adult, ticket still needed) stays in the resort's own words below. No free age: no tile.
  const freeAge = [free, ages].filter(Boolean).map((f) => ({ f, age: everydayFreeAge(f.text) })).find((x) => x.age);
  if (freeAge) return { big: `Free for ${freeAge.age}`, sub: subOf([freeAge.f]), href: freeAge.f.url ?? rec.links?.tickets ?? hand?.sources?.tickets?.url };
  return null;
}

const NUM_WORDS = { two: 2, three: 3, four: 4, five: 5, six: 6, seven: 7, eight: 8 };
/** "Kids 5 and under ski free with a ticketed adult" -> "5 and under". Only an every-day free ticket by age: a dated week, a
 * stay, pass or lesson offer, a grade or residents' program, or a range of ages ("ages 0-6") is not one. */
export function everydayFreeAge(text) {
  const t = String(text ?? "");
  if (!/\bfree\b/i.test(t)) return null;
  if (/\b(week|weekends?|book|stay|lodging|nights?|package|season pass|passport|grade\w*|students?|residents?|lessons?|rentals?|january|february|march|april|may|june|july|august|september|october|november|december|jan|feb|mar|apr|jun|jul|aug|sep|sept|oct|nov|dec)\b|\d+\s*(?:-|–|to)\s*\d+/i.test(t)) return null;
  const n = (x) => (/^\d+$/.test(x) ? Number(x) : NUM_WORDS[x.toLowerCase()]);
  let m = t.match(/\b(?:ages? )?(\d+|two|three|four|five|six|seven|eight) (?:and|&) (?:under|younger)\b/i);
  if (m && n(m[1])) return `${n(m[1])} and under`;
  m = t.match(/\b(?:kids|children) under (\d+)\b/i);
  if (m) return `kids under ${m[1]}`;
  return null;
}

/** Hand-kept per-person ticket card (owner D65): adult, kid and youngest-kid tiles from the resort's posted prices. */
function handTicketCard(r, ticketLink, obs) {
  const t = r.tickets;
  const tile = (label, v) => `<div><p>${e(label)}</p><p><strong>${e(v)}</strong></p></div>`;
  // One short line under the tiles; other days and caveats sit in "Price basis" (design review 11-30: 57-word note).
  return `<div class="spend-save ski-cost" role="group" aria-label="Lift ticket prices"><p class="ss-title">One-day lift ticket, per person</p>
          <div class="ss-row ski-cost-row${t.young ? " ski-cost-3" : ""}">${tile("Adult", t.adult)}${tile(t.kid_label ?? `Kid ${t.kid_ages}`, t.kid)}${t.young ? tile(t.young_label ?? t.young_ages, t.young) : ""}</div>
          <p class="holiday-note">${e(t.short ?? t.when)}. Read ${obs}; check ${ticketLink} for your dates.</p>${t.now ? `
          <p class="ski-cost-free">${e(t.now)}</p>` : ""}
          <details class="review-more"><summary>Price basis and other days</summary><p>${e(t.when)}.</p>${t.other ? `<p>${e(t.other)}</p>` : ""}${t.note ? `<p>${e(t.note)}</p>` : ""}</details></div>`;
}

export function resortPage(slug, data = resortData(), today = easternDate(), feed = null, now = new Date(), status = statusData()) {
  const rec = researchFor(slug);
  const hand = currentHand(data.resorts[slug], today);
  if (!hand && !rec) throw new Error(`no record for ${slug}`);
  const base = { ...withZone(hand ?? researchRecord(rec)), live: status.resorts?.[slug] };
  base.kid_tile = kidTileFor(base, hand, rec, today);
  if (isS8(slug)) base.s8 = true;
  const so = seasonOpenFor(base, rec);
  if (so) base.season_open = so;
  const history = camHistory(base, feed?.history?.[base.feed_key ?? slug], now);
  const r = history ? { ...base, history_below: true } : base;
  const errors = [...(hand ? validateResort(r) : validateResearchOnly(r)), ...(rec ? validateResearch(rec).map((x) => `research ${x}`) : [])];
  if (errors.length) throw new Error(`resort ${slug}: ${errors.join("; ")}`);
  const path = resortPath(slug);
  const url = `https://familytripwise.com/${path}`;
  const entry = feedEntry(slug, r, feed);
  const read = camRead(entry, now);
  // The HTML itself never carries a read (it could be hours old by the time someone opens it); the page
  // script draws the deploy-time read only while it is 6 hours old or less, then the feed's latest (O53).
  // Without JavaScript the card never says "no read yet" when a read exists (Muse review 2026-11-26 #6).
  const shown = read.state === "none" && !read.last ? read : { state: "none", js: true, reason: "Our latest cam read shows here with JavaScript on.", ...(read.state !== "none" && !read.last && stallApplies({ ...read, js: false }) ? { no_read: true } : {}) };
  const fresh = ageDays(pricesRead(r), today) <= MAX_PRICE_AGE_DAYS;
  const obs = short(r.observed_on);
  const priceObs = short(pricesRead(r));
  const src = (k) => `<a href="${e(r.sources[k].url)}">${e(r.sources[k].label)}</a>`;
  const srcd = (k) => `${src(k)}${r.sources[k].read && r.sources[k].read !== r.observed_on ? ` (read ${short(r.sources[k].read)})` : ""}`;
  const allFacts = rec ? shownFacts(rec, today) : [];
  const alert = ticketAlert(rec, today);
  const shortSrc = (k) => r.sources[k] ? ` <small><a href="${e(r.sources[k].url)}">${e(r.sources[k].label)}</a>, read&nbsp;${e(short(r.sources[k].read ?? r.observed_on))}</small>` : "";
  // Hand-kept plan lines (checked earlier, kept) first, then the sprint's quoted facts.
  const handRows = [...(r.plan ?? []).map((p) => `<div><dt>${e(p.label)}</dt><dd>${e(p.text)}${shortSrc(p.source)}</dd></div>`)];
  const tub = r.tubing && nextTubing(r.tubing, today);
  if (tub) handRows.push(`<div><dt>Tubing</dt><dd>${e(r.tubing.text)} ${tub[0] <= today ? "Dates now" : "Next dates"}: ${short(tub[0])}${tub[1] !== tub[0] ? `–${short(tub[1])}` : ""}. Ages not listed.${shortSrc(r.tubing.source)}</dd></div>`);
  // On a hand-kept page, a sprint fact on a topic the page already covers is left out ("Skis and boards ride free"
  // on a train line is not a kids-ski-free topic: Winter Park, 12-01), so the two never read
  // as conflicting (persona P1 11-29: Okemo lessons, childcare, drive, train and parking twice).
  const handText = [...(r.plan ?? []).map((p) => `${p.label} ${p.text}`), ...(r.getting_there ?? []), r.drive ?? "", ...(r.prices ?? []).map((p) => p.label)].join(" ");
  const covered = hand ? [[/lesson/i, ["lesson_ages", "lesson_price", "beginner_area"]], [/child ?care|nursery|daycare/i, ["childcare"]], [/parking/i, ["parking"]], [/train|amtrak/i, ["train"]],
    [/airport|fly/i, ["nearest_airport"]], [/shuttle|bus/i, ["shuttle"]], [/tubing/i, ["tubing"]], [/hours'? drive|drive|by car|car:/i, ["drive_estimate"]], [/ski free|kids? ride free/i, ["kids_ski_free"]], [/./, (r.backup ?? []).length ? ["indoor_backup", "snowmaking"] : []]]
    .filter(([re]) => re.test(handText)).flatMap(([, f]) => f) : [];
  // A hand-kept "Kids' tickets" line covers the ticket age bands (Timberline showed two Kids' tickets rows, 12-27);
  // matched on plan labels only, so a deal sentence naming a free kids' ticket hides nothing (integrity P3).
  if (hand && (r.plan ?? []).some((p) => /kids'? tickets?/i.test(p.label))) covered.push("child_ticket_ages");
  // A hand-kept family sum (cost_cue) wins over sprint ticket prices, which may be early-season (integrity P2 Jay Peak).
  const facts = allFacts.filter((f) => !covered.includes(f.field) && !(hand && (r.cost_cue || r.tickets) && ["adult_day_ticket", "child_day_ticket"].includes(f.field)));
  const kidRows = [...handRows, kidsFacts(facts)].filter(Boolean).join("\n          ");
  // The hand-kept price list feeds the table too (owner 11-30: Breckenridge childcare showed "Not listed").
  // Hand prices route by their own label; ticket lines stay in the ticket card (integrity review 11-30).
  const priceTopic = (l) => (/child ?care|daycare|nursery|infant care|pre-?k care|toddler care/i.test(l) ? "Childcare" : /lesson|school|rippers|cubs|adventures|camp|kids club|pups/i.test(l) ? "Lessons" : /tub/i.test(l) ? "Tubing" : null);
  const priceItems = fresh ? (r.prices ?? []).filter((p) => priceTopic(p.label) && !/^Family of 4|^Same family/.test(p.label)).map((p) => ({ label: priceTopic(p.label), text: p.table ?? `${p.label}: ${p.value}` })) : [];
  // The table repeats the ticket tiles' kid price, never "Not listed" beside a price the page shows (design P2 12-15).
  if (fresh && r.tickets) priceItems.push({ label: "Kids' tickets", text: `ages ${r.tickets.kid_ages ?? ""}`, price: false, short: `${r.tickets.kid}${r.tickets.basis ? ` ${r.tickets.basis}` : ""}${r.tickets.young === "Free" ? `; ${r.tickets.young_label} free${r.tickets.free_note ? ` ${r.tickets.free_note}` : ""}` : ""}` });
  const kidTable = kidsTable([...(r.plan ?? []).filter((p) => /lesson|child ?care|kids'? tickets?|tubing|ski free/i.test(p.label)).map((p) => ({ label: /lesson/i.test(p.label) ? "Lessons" : /care/i.test(p.label) ? "Childcare" : /tubing/i.test(p.label) ? "Tubing" : "Kids' tickets", text: p.text, price: false, ...(p.short ? { short: p.short } : {}) })), ...priceItems, ...kidItems(facts)], fresh ? r.table_rows : {});
  // When the cost card already lists the hand prices (no ticket total, no cost cue), they aren't repeated below.
  const pricesInCard = rec && !r.cost_cue && !r.tickets && !ticketPrices(allFacts).any && (r.prices ?? []).length <= 2;
  const prices = !(r.prices ?? []).length || pricesInCard ? "" : fresh
    ? `<details class="review-more"><summary>${e(r.price_heading ?? "Childcare prices")} on ${poss(r.name)} ${r.price_heading ? "pages" : "page"}, read ${priceObs}</summary><ul>${r.prices.map((p) => `<li>${e(p.label)}: <strong>${e(p.value)}</strong></li>`).join("")}</ul><p class="holiday-note">${e(r.price_basis)}</p></details>`
    : "";
  const deals = rec ? dealFacts(facts) : "";
  // One drive line: a hand "Car:" line carries more (routes, other cities), so the short drive summary steps aside.
  const travel = [r.drive && !(/\d[\d¼½¾.]*\s*hours?|[¼½¾]\s*hours?/i.test(r.drive) && (r.getting_there ?? []).some((l) => /^Car\b/i.test(l))) ? `<div><dt>Drive</dt><dd>${e(r.drive)}.${shortSrc("getting-here")}</dd></div>` : "", rec ? travelFacts(facts) : "", ...(r.getting_there ?? []).map((l) => `<div><dt>${/^Car\b/i.test(l) ? "Drive" : /^(Train|Amtrak)\b|Amtrak/i.test(l) ? "Train" : /^(Fly|Air)/i.test(l) ? "Fly" : /^Bus\b|shuttle/i.test(l) ? "Bus" : /^Parking/i.test(l) ? "Parking" : "Getting there"}</dt><dd>${e(l)}${shortSrc("getting-here")}</dd></div>`)].filter(Boolean).join("\n          ");
  const place = r.town.startsWith(`${r.name},`) ? e(r.town) : `${e(r.name)}, ${e(r.town)}`;
  const handKnown = fresh ? (r.prices ?? []).slice(0, 2).map((p) => `<li><strong>${e(p.label)}:</strong> ${e(p.value)} <small>${r.sources[p.source] ? `<a href="${e(r.sources[p.source].url)}">${e(r.sources[p.source].label)}</a>, ` : ""}read&nbsp;${priceObs}</small></li>`) : [];
  const recLinks = { name: r.name, town: r.town, region: rec?.region, gateways: SLUG_GATEWAYS[slug], blocked: rec?.blocked, extra_known: handKnown, links: { ...(rec?.links ?? {}), ...(!rec?.links?.tickets && r.sources?.tickets ? { tickets: r.sources.tickets.url } : {}) } };
  const usedKeys = ["cams", "hours", "first-timers", "childcare", "getting-here", "mountain-info", "home", ...(r.extra_sources ?? [])].filter((k) => r.sources[k]);
  const usedSources = usedKeys.map(srcd).join(" · ");
  const readObs = (keys) => (keys.some((k) => r.sources[k]?.read && r.sources[k].read !== r.observed_on) ? `read ${obs} unless dated` : `read ${obs}`);
  const body = `    <main id="main" class="holiday-page ski-page" data-cam-read="${e(JSON.stringify(clientConfig(slug, r, entry, read, now)))}">
      <section class="page-hero ski-hero">
        <div class="container">
          <p class="eyebrow">${place} · Ski conditions</p>
          <h1>${e(r.name)} Conditions and Webcams Today</h1>
          ${contributorCredit()}
          ${quickLinks(recLinks, r.cam_page, r.status_page)}
        </div>
      </section>
      ${readCard(r, shown, today, forecastHtml(entry?.forecast, r, now), observedLine(entry?.observed_snow, r, now))}
      <div id="ski-days">${forecastHtml(entry?.forecast, r, now) ? skiDaysHtml(entry?.forecast, r, now) : ""}</div>
${history}      <section class="container page-section" aria-labelledby="cost-title">
        <h2 id="cost-title">Lift ticket prices</h2>
        ${alert ? `<p><strong>${e(alert.big)}:</strong> ${e(alert.text)} <small><a href="${e(alert.url)}">${e(r.name)} lift tickets</a>, read&nbsp;${e(short(alert.observed_on))}</small></p>${alert.note ? `
        <p class="holiday-note">${e(alert.note)}</p>` : ""}
        ` : ""}${r.tickets && fresh ? `${handTicketCard(r, src("tickets"), priceObs)}${r.unpriced ? `
        <p class="holiday-note">${e(r.unpriced)}</p>` : ""}` : rec && !(hand && r.cost_cue) && ticketPrices(allFacts).any ? costCard(recLinks, allFacts) : `${r.cost_cue && fresh ? (r.cost_cue_basis
    ? `<p class="cost-cue"><strong>${e(r.cost_cue)}</strong></p>
        <p class="cost-cue-basis">${e(r.cost_cue_basis)} Read ${priceObs}.</p>`
    : `<p><strong>${e(r.cost_cue)}</strong> (read ${priceObs}).</p>`) : ""}
        ${hand && !rec ? `<p><strong>Lift tickets and lessons:</strong> ${e(r.unpriced)} See ${src("tickets")} (read ${short(r.sources.tickets.read ?? r.observed_on)}).</p>` : r.cost_cue && fresh ? "" : costCard(recLinks, facts)}`}
      </section>
      <section class="container page-section" aria-labelledby="kids-title">
        <h2 id="kids-title">${e(r.name)} with kids</h2>
        ${kidTable}${kidRows ? `${kidTable ? `<details class="review-more ski-kids-details"><summary>Details and sources</summary>` : ""}<dl class="hotel-facts ski-facts">
          ${kidRows}
        </dl>${kidTable ? "</details>" : ""}` : `<p>We haven't found ${poss(r.name)} kids' lesson and ticket details yet; see its <a href="${e(r.status_page)}">own site</a>.</p>`}
        ${prices}
      </section>
${deals ? `      <section class="container page-section" aria-labelledby="deals-title">
        <h2 id="deals-title">Passes and deals</h2>
        <dl class="hotel-facts ski-facts">
          ${deals}
        </dl>
      </section>
` : ""}${nearbySection(slug, r, data, today, status)}      <section class="container page-section" aria-labelledby="getting-title">
        <h2 id="getting-title">${e(r.getting_heading ?? (hand ? "Getting there from New York City" : "Getting there"))}</h2>
        ${travel ? `<dl class="hotel-facts ski-facts">
          ${travel}
        </dl>` : ""}
        <p>Directions on Google Maps: ${gatewayLinks(recLinks)}.</p>
        <p>Compare other resorts: <a href="./index.html">ski conditions for every resort we cover, by region</a>.</p>
${cityGuideLine(slug, r)}      </section>
${(r.backup ?? []).length ? `      <section class="container page-section" aria-labelledby="backup-title">
        <h2 id="backup-title">If the snow is thin</h2>
        <ul>${r.backup.map((l) => `<li>${e(l).replace(e(`${r.name}'s policies page`), r.sources.policies ? src("policies") : e(`${r.name}'s policies page`)).replace("its tubing page", r.sources.tubing ? `its ${src("tubing")} page` : "its tubing page")}</li>`).join("")}</ul>
        <p class="holiday-source">From ${(r.backup_sources ?? ["mountain-info", "hours"]).filter((k) => r.sources[k]).map(srcd).join(" and ")}, ${readObs((r.backup_sources ?? ["mountain-info", "hours"]).filter((k) => r.sources[k]))}.</p>
      </section>
` : ""}      <section class="container page-section" aria-labelledby="cams-title">
        <h2 id="cams-title">Cam by cam</h2>
        <div id="cam-table">${camTable(r, shown, today)}</div>
      </section>
      <section class="container trust-panel" aria-label="How we read the cams">
        <p><strong>How we check:</strong> a program looks at ${poss(r.name)} public webcam pictures and notes only what a picture can show: fresh snow, snow cover, snowmaking, moving lifts, how busy the base looks, visibility and the snow stake. Each read shows its time; after 90 minutes it is marked older, after 6 hours it is hidden. When the cams are dark or unclear, we show the day's last clear look, marked not live, for up to 20 hours. We never say whether terrain is safe, icy, groomed or open; ${poss(r.name)} own report decides that. A forecast, when shown, is the National Weather Service's for the resort's map point, with the time it was read; with JavaScript on, it is hidden once it is 12 hours old. Snow already fallen, when shown as a NOAA estimate, comes from its National Gridded Snowfall Analysis. Kids, ticket and travel facts are copied from ${poss(r.name)} own pages, each linked with the day we read it.</p>
        <p class="holiday-source">${usedKeys.length ? `Sources: ${usedSources}${readObs(usedKeys) === `read ${obs}` ? ` (read ${obs})` : `. Read ${obs} unless dated`}. ` : "Each fact above links the resort page it came from. "}We haven't skied ${e(r.name)}.</p>
      </section>
    </main>`;
  // S8 step 2: on the stable no-status list.
  const quiet = isS8(slug) && noStatusList().slugs.includes(slug);
  const kidsBits = facts.some((f) => f.field === "lesson_ages") || (r.plan ?? []).some((p) => p.label === "Lessons") ? "kids' lesson ages, " : "";
  const html = `<!doctype html>
<html lang="en">
  <head>
    <meta charset="utf-8">
    <meta name="viewport" content="width=device-width, initial-scale=1">
    <title>${e(SMALL_MOUNTAIN_TITLES.includes(slug) ? smallMountainTitle(r.name, titleFacts(r, today)) : quiet ? noStatusTitle(r.name) : conditionsTitle(r.name))}</title>
    <meta name="description" content="${e(r.meta_description && !(quiet && /open today/i.test(r.meta_description)) ? capMeta(r.meta_description) : quiet ? noStatusMeta(r.name, kidsBits, ticketSnippet(body)) : conditionsMeta(r.name, kidsBits, ticketSnippet(body)))}">
    <link rel="canonical" href="${url}">
    <link rel="stylesheet" href="../styles.css">
  </head>
  <body>
    ${siteHeader("../", path)}
${body}
    <script src="../${CLIENT_PATH}" defer></script>
    ${siteEnd("../", path)}
  </body>
</html>
`;
  if (!r.hero_slug) return addHolidayLink(withLinkPreview(html, path), path);
  const img = imageLock[r.hero_slug];
  // The page sits in the NYC guide set, which carries a one-line holiday link under the photo.
  return addHolidayLink(withLinkPreview(placeSitePageHero(html, path, `<img src="../${e(img.path)}"${r.hero_position ? ` style="object-position:${e(r.hero_position)}"` : ""} alt="${e(r.hero_alt)}" width="${img.width}" height="${img.height}" loading="lazy" decoding="async">
          <figcaption class="ski-photo-credit">${e(r.hero_place)} Photo: ${e(img.artist.split(" from ")[0])} · <a href="${e(img.source_page)}">Wikimedia Commons</a> · ${img.license_url ? `<a href="${e(img.license_url)}">${e(img.license)}</a>` : e(img.license)} · resized, cropped</figcaption>`), path), path);
}

// What the page script needs to redraw the card and cam table (no prices, no typed condition text).
// `entry` is the deploy-time feed read, only when it was publishable then.
const ENTRY_KEYS = ["publish", "status", "line", "read_at", "cams_used", "cams_total", "fields", "stake_inches", "stake_conf", "cams", "last_read"];
// The forecast fields the script draws; the feed's repeated notes stay out of the page (99 pages).
const DAY_KEYS = ["date", "temp_high_f", "temp_low_f", "wind_chill_low_f", "gust_max_mph", "precip_chance_pct", "precip"];
const pick = (o, keys) => Object.fromEntries(keys.filter((k) => o[k] !== undefined).map((k) => [k, o[k]]));
const slimForecast = (f) => ({ ...pick(f, ["snow_next24_in", "snow_next72_in", "precip_chance_next24_pct", "fetched_at", "source_url", "elev_ft"]), ...(Array.isArray(f.days) ? { days: f.days.map((d) => pick(d ?? {}, DAY_KEYS)) } : {}) });
function clientConfig(slug, r, entry, read, now = new Date()) {
  const keep = ["kid_tile", "name", "observed_on", "cam_page", "status_page", "status_note", "status_read", "status_lifts_open", "status_not_open", "status_chip", "opening", "cams_note", "cams_stalled", "tz", "tz_label", "status_label", "history_below", "live", "lifts_total", "trails_total", "lift_hours", "season_open", "research_only", "posted_hours", "s8"];
  return { ...Object.fromEntries(keep.filter((k) => r[k] !== undefined).map((k) => [k, r[k]])), feed_key: r.feed_key ?? slug,
    ...(entry?.forecast && forecastHtml(entry.forecast, r, now) ? { forecast: slimForecast(entry.forecast) } : {}),
    ...(entry?.observed_snow && observedLine(entry.observed_snow, r, now) ? { observed: entry.observed_snow } : {}),
    ...(read.state === "none" && read.had ? { had: true } : {}),
    ...(read.state !== "none" || read.last ? { entry: Object.fromEntries(ENTRY_KEYS.filter((k) => entry[k] !== undefined).map((k) => [k, entry[k]])) } : {}),
    cams: r.cams.map((c) => ({ name: c.name, reads: c.reads, ...(c.feed_name ? { feed_name: c.feed_name } : {}) })) };
}

/** The card and cam table the page script draws for a feed read (tests and fixture QA). */
export function drawnRead(slug, data, today, feed, now = new Date(), status = statusData()) {
  const r = { ...withZone(data.resorts[slug]), live: status.resorts?.[slug] };
  r.kid_tile = kidTileFor(r, data.resorts[slug], researchFor(slug), today);
  if (isS8(slug)) r.s8 = true;
  const so = seasonOpenFor(r, researchFor(slug));
  if (so) r.season_open = so;
  const entry = feedEntry(slug, r, feed);
  const read = camRead(entry, now);
  return { card: readCard(r, read, today, forecastHtml(entry?.forecast, r, now), observedLine(entry?.observed_snow, r, now)), table: camTable(r, read, today), days: skiDaysHtml(entry?.forecast, r, now) };
}

/** Page script: re-checks the read written in at deploy time against the visitor's clock with the same D47
 * rules as the build (the functions are copied from this module, so the two cannot disagree): older than
 * 90 minutes it shows as older, past 6 hours it is hidden. It then asks the feed for the latest read when
 * the page opens and about once an hour while it stays open (OWNER O53, 2026-11-15; the privacy page names
 * this request, id="snowcam-feed"): no cookies, no referrer, nothing stored. A failed or malformed fetch
 * keeps the deploy-time read; a fetched read older than it is ignored. */
export const REFRESH_MIN = 60;
export function clientScript() {
  const consts = { STALLED_DAYS, FORECAST_HIDE_MIN, OBSERVED_HIDE_MIN, OBSERVED_FINAL_MIN, LAST_LOOK_HIDE_MIN, STALE_MIN, HIDE_MIN, MIN_CONF, MONTHS, STATUSES, CHIP_LABELS, FIELD_LABELS, GRADES, LIFTS_GRADE, HISTORY_GRADES, TONES, FEED_URLS, REFRESH_MIN };
  const fns = { e, poss, short, hasPrice, etTime, etDay, localTime, localDay, zoneLabel, gradeValues, ageDays, tileWords, stallApplies, newerFeed, degF, coldestDay };
  // resortStatus is copied in below with readCard.
  return `// Generated by tools/page-generation/resort-conditions-page.mjs (QUEUE G19). Do not edit.
(() => {
${Object.entries(consts).map(([k, v]) => `  const ${k} = ${JSON.stringify(v)};`).join("\n")}
  const ALLOWED_BUSY = new Set(${JSON.stringify([...ALLOWED_BUSY])});
  const BANNED = ${BANNED};
${Object.entries(fns).map(([k, v]) => `  const ${k} = ${v};`).join("\n")}
  ${lastLook}
  ${stalledCams}
  ${camRead}
  ${skiDays}
  ${rainDays}
  ${skiDaysHtml}
  ${forecastHtml}
  ${observedLine}
  ${liveStatus}
  ${siteSnow}
  ${resortStatus}
  ${seasonLine}
  ${postedHoursToday}
  ${readCard}
  ${camTable}
  const main = document.querySelector("[data-cam-read]");
  if (!main) return;
  const r = JSON.parse(main.dataset.camRead);
  let entry = r.entry ?? null;
  let forecast = r.forecast ?? null;
  let observed = r.observed ?? null;
  // null, so the first draw always replaces the build-time days table (it may be stale by now).
  let drawnDays = null;
  const draw = () => {
    // S2: the build also writes the NOAA line, so an observed-only page must redraw too (integrity P2 12-29).
    if (!entry && !forecast && !observed) return;
    const now = new Date();
    // With no stored read, redraw the same "none" card the build wrote (now with the forecast).
    const read = entry ? camRead(entry, now) : { ...camRead(null, now), ...(r.had ? { had: true, reason: "The last one is more than 6 hours old." } : {}) };
    const card = document.getElementById("ski-answer");
    const table = document.getElementById("cam-table");
    if (card) card.outerHTML = readCard(r, read, etDay(now.toISOString()), forecastHtml(forecast, r, now), observedLine(observed, r, now));
    if (table) table.innerHTML = camTable(r, read, etDay(now.toISOString()));
    // Written only when it changes, so a reader's place in the table holds through the minute-by-minute redraw.
    const days = skiDaysHtml(forecast, r, now);
    const box = days === drawnDays ? null : document.getElementById("ski-days");
    if (box) { box.innerHTML = days; drawnDays = days; }
  };
  draw();
  if (typeof fetch !== "function" || !r.feed_key) return;
  let last = 0;
  const refresh = async () => {
    last = Date.now();
    try {
      let body = null;
      for (const url of FEED_URLS) {
        try {
          const ctl = typeof AbortController === "function" ? new AbortController() : null;
          const timer = ctl && typeof setTimeout === "function" ? setTimeout(() => ctl.abort(), 10000) : null;
          const res = await fetch(url, { cache: "no-store", credentials: "omit", referrerPolicy: "no-referrer", ...(ctl ? { signal: ctl.signal } : {}) });
          if (!res.ok) throw new Error("feed " + res.status);
          const got = JSON.parse(await res.text());
          if (timer) clearTimeout(timer);
          if (!got || !got.resorts || typeof got.resorts !== "object" || Array.isArray(got.resorts)) throw new Error("feed shape");
          body = newerFeed(body, got);
        } catch (err) { /* try the other copy */ }
        if (body && Date.now() - Date.parse(body.generated_at ?? "") <= HIDE_MIN * 60000) break;
      }
      if (!body) throw new Error("no feed");
      const next = body.resorts[r.feed_key];
      const fc = next && typeof next === "object" ? next.forecast : null;
      if (fc && typeof fc === "object" && !(forecast && Date.parse(fc.fetched_at ?? "") <= Date.parse(forecast.fetched_at ?? ""))) forecast = fc;
      const os = next && typeof next === "object" ? next.observed_snow : null;
      if (os && typeof os === "object" && !(observed && Date.parse(os.period_end ?? "") < Date.parse(observed.period_end ?? ""))) observed = os;
      if (next && typeof next === "object" && (!next.cams || Array.isArray(next.cams)) && !(entry && Date.parse(next.read_at ?? "") < Date.parse(entry.read_at ?? ""))) entry = next;
    } catch (err) { /* keep the read we have */ }
    draw();
  };
  refresh();
  if (typeof setInterval !== "function") return;
  // Re-age the read every minute (no request), so the 90-minute and 6-hour rules hold on an open page.
  setInterval(draw, 60000);
  setInterval(() => { if (!document.hidden) refresh(); }, REFRESH_MIN * 60000);
  if (typeof document.addEventListener === "function") document.addEventListener("visibilitychange", () => {
    if (!document.hidden && Date.now() - last > REFRESH_MIN * 60000) refresh();
  });
})();
`;
}

export function writeResortPages(writeSite, today = easternDate(), feed = null) {
  const data = resortData(), status = statusData();
  writeSite(CLIENT_PATH, clientScript());
  writeSite(HUB_CLIENT_PATH, hubClientScript());
  writeSite(HUB_PATH, resortHub(data, today, feed));
  for (const slug of allResortSlugs(data)) writeSite(resortPath(slug), resortPage(slug, data, today, feed, new Date(), status));
}

// D64 hub: every resort page, by region, with what each page has (owner 11-29: "get to 100s of ski resorts").
const REGION_OF = { Vermont: "Northeast", "New York": "Northeast", "New Hampshire": "Northeast", Maine: "Northeast", Massachusetts: "Northeast", Pennsylvania: "Mid-Atlantic",
  Maryland: "Mid-Atlantic", Virginia: "Mid-Atlantic", "West Virginia": "Mid-Atlantic", Colorado: "Rockies", Utah: "Rockies", Wyoming: "Rockies", Idaho: "Rockies", Montana: "Rockies",
  Oregon: "Pacific Northwest", Washington: "Pacific Northwest", California: "West Coast", Nevada: "West Coast" };
const REGIONS = ["Northeast", "Mid-Atlantic", "Southeast", "Midwest", "Rockies", "Southwest", "West Coast", "Pacific Northwest", "Alaska"];
export function hubRows(data = resortData(), today = easternDate()) {
  return allResortSlugs(data).map((slug) => {
    const hand = currentHand(data.resorts[slug], today);
    const rec = researchFor(slug);
    const town = hand?.town ?? rec.town;
    const state = town.split(",").pop().trim();
    const facts = rec ? shownFacts(rec, today) : [];
    const kids = (hand?.plan ?? []).some((p) => /lesson/i.test(p.label)) || facts.some((f) => ["lesson_ages", "childcare", "child_ticket_ages"].includes(f.field));
    const free = facts.some((f) => f.field === "kids_ski_free") || (hand?.plan ?? []).some((p) => /ski free|ride free|free lift/i.test(p.text));
    const total = (rec ? ticketPrices(facts).any : false) || Boolean(hand?.cost_cue || hand?.tickets);
    const tags = [kids && "Kids lessons", free && "Kids ski free", facts.some((f) => f.field === "deal") && "Deals", total && "Ticket prices"].filter(Boolean);
    return { slug, name: hand?.name ?? rec.name, state, region: REGION_OF[state] ?? rec?.region ?? "Northeast", kids, free, total, tags };
  }).sort((a, b) => REGIONS.indexOf(a.region) - REGIONS.indexOf(b.region) || a.state.localeCompare(b.state) || a.name.localeCompare(b.name));
}
// Hub outlook (snowcam SC6, 2026-12-21): the same NWS ski-day forecasts, counted by region. Drawn only by the page
// script under the resort pages' rules (skiDays: 12 hours, the visitor's clock, resort time; rainDays: "likely" is
// rain only from a 60% chance). Hidden while under half the resorts have a current forecast.
const HOLIDAYS = { "12-24": "Christmas Eve", "12-25": "Christmas Day", "12-31": "New Year's Eve", "01-01": "New Year's Day" };
export function hubOutlook(list, now = new Date()) {
  const got = list.map((r) => ({ ...r, days: skiDays(r.f, r, now) })).filter((r) => r.days.length > 1).map((r) => ({ ...r, rain: rainDays(r.days),
    // Every day in a row with a known chance (or a wet kind named): only then may the page say a place is dry.
    whole: r.days.every((d, i) => (d.wet || d.pc !== null) && (i === 0 || Date.parse(d.date) - Date.parse(r.days[i - 1].date) === 864e5)) }));
  if (!got.length || got.length < list.length / 2) return null;
  const join = (a) => (a.length < 2 ? a.join("") : `${a.slice(0, -1).join("; ")} and ${a[a.length - 1]}`);
  const nb = (v) => v.replaceAll(" ", "\u00a0");
  const day = (d) => nb(d.name.replace(/,\s[A-Za-z]+\s/, " "));
  const count = (group) => [...new Set(group.flatMap((r) => r.days.map((d) => d.date)))].sort().map((date) => {
    const has = (k) => group.filter((r) => r.rain[k].some((d) => d.date === date));
    const at = group.flatMap((r) => r.days).find((d) => d.date === date);
    return { date, name: nb(at.name), n: group.filter((r) => r.days.some((d) => d.date === date)).length, likely: has("likely"), possible: has("possible") };
  });
  const coldest = (group) => group.map((r) => ({ r, d: coldestDay(r.days) })).reduce((a, b) => (b.d.feels < a.d.feels ? b : a));
  const named = (d) => `${d.name}${HOLIDAYS[d.date.slice(5)] ? ` (${nb(HOLIDAYS[d.date.slice(5)])})` : ""}`;
  const link = (r) => `<a href="./${e(r.slug)}-conditions.html">${e(r.name)}</a>`;
  const mostly = (at) => {
    const top = [...new Set(at.map((r) => r.region))].find((g) => at.filter((r) => r.region === g).length > at.length / 2);
    return top ? `, ${at.length === 1 ? "" : at.every((r) => r.region === top) ? "all " : "mostly "}${e(nb(top))}` : "";
  };
  const whole = got.every((r) => r.whole);
  const all = count(got);
  const rainy = all.filter((d) => d.likely.length);
  const wet = [...rainy].sort((a, b) => b.likely.length - a.likely.length || a.date.localeCompare(b.date)).slice(0, 2).sort((a, b) => a.date.localeCompare(b.date));
  // A day some time zones have already finished, or some forecasts leave out, never counts as dry everywhere.
  const shared = all.filter((d) => d.n === got.length);
  const maybe = all.filter((d) => !d.likely.length && d.possible.length), dry = shared.filter((d) => !d.likely.length && !d.possible.length);
  const cold = coldest(got);
  const lead = wet.length ? `<strong>Rain likely:</strong> ${wet.map((d, i) => `${e(named(d))} at ${d.likely.length}${i ? "" : ` of ${got.length}\u00a0resorts`}${mostly(d.likely)}`).join("; ")}${rainy.length > 2 ? `; and ${rainy.length - 2} more ${rainy.length === 3 ? "day" : "days"} below` : ""}.`
    : whole && shared.length ? `<strong>No rain likely</strong> at any of ${got.length} resorts through ${e(named(shared[shared.length - 1]))}.` : "";
  const points = [
    dry.length && whole ? `<strong>No rain in the forecast at any resort:</strong> ${e(join(dry.map(named)))}.` : "",
    maybe.length ? `<strong>Rain possible:</strong> ${maybe.map((d) => `${e(named(d))} at ${d.possible.length}${mostly(d.possible)}`).join("; ")}.` : "",
    `<strong>Coldest:</strong> it can feel like ${degF(cold.d.feels)}F at ${link(cold.r)} ${e(named(cold.d))}.`,
  ].filter(Boolean).map((x) => `<li>${x}</li>`).join("");
  const regions = {};
  const rows = [...new Set(got.map((r) => r.region))].map((region) => {
    const group = got.filter((r) => r.region === region), days = count(group), c = coldest(group);
    const likely = days.filter((d) => d.likely.length), some = days.filter((d) => d.possible.length);
    const full = group.every((r) => r.whole);
    const lines = likely.map((d) => `<span class="ski-rain-day"><strong>${e(day(d))}:</strong> ${d.likely.length} of ${d.n}</span>`);
    if (!lines.length) lines.push(`<span class="ski-rain-day">${full ? "None likely" : "Forecast incomplete"}</span>`);
    if (some.length) lines.push(`<small>Possible: ${some.map((d) => `${e(day(d))}\u00a0(${d.possible.length})`).join(", ")}</small>`);
    // Mostly dry region: one line under its heading instead of the same words on every row.
    const none = group.filter((r) => r.rain.none);
    if (none.length > group.length / 2 && none.length > 1) regions[region] = `No rain in the forecast through ${e(none.map((r) => r.days[r.days.length - 1]).reduce((a, b) => (b.date < a.date ? b : a)).name)}, unless noted.`;
    return `<tr><th scope="row"><a href="#${region.toLowerCase().replace(/[^a-z]+/g, "-")}-title">${e(region)}</a></th><td>${lines.join("")}</td><td><span class="ski-rain-day">${degF(c.d.feels)}F</span><small>${e(day(c.d))}, ${link(c.r)}</small></td></tr>`;
  }).join("");
  const oldest = got.map((r) => r.f.fetched_at).reduce((a, b) => (Date.parse(b) < Date.parse(a) ? b : a));
  const resorts = Object.fromEntries(list.map((x) => {
    const r = got.find((g) => g.slug === x.slug);
    if (!r) return [x.slug, "No current forecast"];
    const { likely, possible, none } = r.rain, c = coldestDay(r.days), names = (a) => a.map(day).join(", ");
    const wetLine = likely.length ? `<strong>Rain likely ${e(names(likely))}</strong>${possible.length ? `; possible ${e(names(possible))}` : ""}` : possible.length ? `Rain possible ${e(names(possible))}`
      : !none ? "Forecast incomplete" : regions[r.region] ? "" : `No rain through ${e(day(r.days[r.days.length - 1]))}`;
    const coldLine = c.feels < 0 ? `can feel like ${degF(c.feels)}F ${e(day(c))}` : "";
    return [r.slug, wetLine && coldLine ? `${wetLine} · ${coldLine}` : wetLine || coldLine.replace(/^./, (x1) => x1.toUpperCase())];
  }));
  return { lead, points, rows, resorts, regions, read: `${short(etDay(oldest))} from ${etTime(oldest)} ET`, missing: list.length - got.length };
}
/** The hub's outlook section, written by the page script only (the built page has an empty box). */
export function hubSection(o, nws) {
  return `<section class="container page-section ski-days" aria-labelledby="ski-rain-title">
        <h2 id="ski-rain-title">Rain and cold this week, by region</h2>
        <ul>${o.points}</ul>
        <div class="holiday-table-wrap">
          <table class="holiday-table ski-days-table ski-rain-table">
            <caption>Number of resorts, 9am to 4pm. "Likely": a 60% or higher chance of rain with no snow. "Possible": a lower chance, or rain mixed with snow. Cold includes wind.</caption>
            <thead><tr><th scope="col">Region</th><th scope="col">Rain likely</th><th scope="col">Coldest resort</th></tr></thead>
            <tbody>${o.rows}</tbody>
          </table>
        </div>
        <p class="holiday-source"><a href="${e(nws)}">National Weather Service</a> forecasts, read ${e(o.read)}${o.missing ? `; ${o.missing} ${o.missing === 1 ? "resort has" : "resorts have"} no current forecast` : ""}. Each is for one spot on the mountain; higher up is usually colder and windier. In the lists below, cold shows when it can feel below 0°F.</p>
      </section>`;
}
/** What the hub script needs per resort; the forecast only when the deploy step has a feed. */
export function hubConfig(data = resortData(), today = easternDate(), feed = null) {
  return hubRows(data, today).map(({ slug, name, region }) => {
    const r = withZone(currentHand(data.resorts[slug], today) ?? researchRecord(researchFor(slug)));
    const f = feedEntry(slug, r, feed)?.forecast;
    return { slug, name, region, feed_key: r.feed_key ?? slug, ...(r.tz ? { tz: r.tz } : {}), ...(f ? { f: hubForecast(f) } : {}) };
  });
}
const HUB_DAY_KEYS = ["date", "temp_high_f", "temp_low_f", "wind_chill_low_f", "precip_chance_pct", "precip"];
function hubForecast(f) {
  const only = (o, keys) => Object.fromEntries(keys.filter((k) => o?.[k] !== undefined).map((k) => [k, o[k]]));
  return { ...only(f, ["fetched_at", "source_url"]), ...(Array.isArray(f.days) ? { days: f.days.map((d) => only(d, HUB_DAY_KEYS)) } : {}) };
}
// The deploy-time forecasts draw at once; the feed is asked only when the newest of them is over 3 hours old.
const HUB_STALE_MIN = 180;
export function hubClientScript() {
  const consts = { FORECAST_HIDE_MIN, HIDE_MIN, MONTHS, HOLIDAYS, HUB_DAY_KEYS, HUB_STALE_MIN, FEED_URLS, REFRESH_MIN };
  const fns = { e, short, etTime, etDay, localDay, newerFeed, degF, coldestDay };
  return `// Generated by tools/page-generation/resort-conditions-page.mjs (QUEUE G19). Do not edit.
(() => {
${Object.entries(consts).map(([k, v]) => `  const ${k} = ${JSON.stringify(v)};`).join("\n")}
${Object.entries(fns).map(([k, v]) => `  const ${k} = ${v};`).join("\n")}
  ${skiDays}
  ${rainDays}
  ${hubOutlook}
  ${hubSection}
  ${hubForecast}
  const main = document.querySelector("[data-ski-outlook]");
  if (!main) return;
  const list = JSON.parse(main.dataset.skiOutlook);
  const el = (id) => document.getElementById(id);
  let drawn = "";
  const draw = () => {
    const o = hubOutlook(list, new Date());
    const key = JSON.stringify(o);
    if (key === drawn) return;
    drawn = key;
    el("ski-rain").innerHTML = o ? hubSection(o, main.dataset.nws) : "";
    el("ski-rain-lead").hidden = !(o && o.lead);
    el("ski-rain-lead").innerHTML = o && o.lead ? o.lead + ' <a href="#ski-rain-title">By\u00a0region</a>' : "";
    for (const line of document.querySelectorAll("[data-ski-region]")) { line.innerHTML = (o && o.regions[line.dataset.skiRegion]) || ""; line.hidden = !line.innerHTML; }
    for (const cell of document.querySelectorAll("[data-ski-row]")) cell.innerHTML = (o && o.resorts[cell.dataset.skiRow]) || "";
  };
  // Runs right after the empty box, before the lists below it exist, so they never jump; their lines follow.
  draw();
  if (typeof document.addEventListener === "function") document.addEventListener("DOMContentLoaded", () => { drawn = ""; draw(); });
  if (typeof fetch !== "function") return;
  const refresh = async () => {
    const newest = Math.max(0, ...list.map((r) => Date.parse(r.f?.fetched_at ?? "") || 0));
    if (Date.now() - newest < HUB_STALE_MIN * 60000) return;
    let body = null;
    for (const url of FEED_URLS) {
      try {
        const res = await fetch(url, { cache: "no-store", credentials: "omit", referrerPolicy: "no-referrer" });
        if (!res.ok) throw new Error("feed " + res.status);
        const got = JSON.parse(await res.text());
        if (!got || !got.resorts || typeof got.resorts !== "object" || Array.isArray(got.resorts)) throw new Error("feed shape");
        body = newerFeed(body, got);
      } catch (err) { /* try the other copy */ }
      if (body && Date.now() - Date.parse(body.generated_at ?? "") <= HIDE_MIN * 60000) break;
    }
    if (!body) return;
    for (const r of list) {
      const f = body.resorts[r.feed_key]?.forecast;
      if (f && typeof f === "object" && !(r.f && Date.parse(f.fetched_at ?? "") <= Date.parse(r.f.fetched_at ?? ""))) r.f = hubForecast(f);
    }
    draw();
  };
  refresh();
  if (typeof setInterval !== "function") return;
  setInterval(draw, 60000);
  setInterval(() => { if (!document.hidden) refresh(); }, REFRESH_MIN * 60000);
})();
`;
}
export function resortHub(data = resortData(), today = easternDate(), feed = null) {
  const rows = hubRows(data, today);
  const url = "https://familytripwise.com/ski/";
  const sections = REGIONS.map((reg) => {
    const list = rows.filter((r) => r.region === reg);
    if (!list.length) return "";
    const id = reg.toLowerCase().replace(/[^a-z]+/g, "-");
    return `      <section class="container page-section" aria-labelledby="${id}-title">
        <h2 id="${id}-title">${e(reg)} (${list.length})</h2>
        <p class="ski-region-outlook" data-ski-region="${e(reg)}" hidden></p>
        <div class="holiday-table-wrap">
          <table class="holiday-table">
            <thead><tr><th scope="col">Resort</th><th scope="col" class="ski-hub-facts">Kids info</th></tr></thead>
            <tbody>
${list.map((r) => `              <tr><th scope="row"><a href="./${e(r.slug)}-conditions.html">${e(r.name)}</a><br><small>${e(r.state)}</small></th><td class="ski-hub-facts">${e(r.tags.join(" · ") || "Cams and forecast")}<span class="ski-row-outlook" data-ski-row="${e(r.slug)}"></span></td></tr>`).join("\n")}
            </tbody>
          </table>
        </div>
      </section>`;
  }).filter(Boolean).join("\n");
  const body = `    <main id="main" class="holiday-page ski-page brand-hero-beside" data-nws="https://www.weather.gov/" data-ski-outlook="${e(JSON.stringify(hubConfig(data, today, feed)))}">
      <section class="page-hero ski-hero">
        <div class="container">
          <div class="brand-hero-grid">
          <div>
          <p class="eyebrow">Ski conditions · ${rows.length} US resorts</p>
          <h1>Ski Resort Conditions Today, With Kids Facts</h1>
          ${contributorCredit()}
          <p>Pick a resort to see if it's open, our webcam read, the forecast, and kids' lesson and ticket facts.</p>
          <p id="ski-rain-lead" class="ski-rain-lead" hidden></p>
          </div>
          <!--hub-hero-photo-->
          </div>
          <nav class="ski-links ski-regions" aria-label="Regions">${REGIONS.filter((reg) => rows.some((r) => r.region === reg)).map((reg) => `<a class="button secondary" href="#${reg.toLowerCase().replace(/[^a-z]+/g, "-")}-title">${e(reg)}</a>`).join("")}</nav>
        </div>
      </section>
      <section class="container media-section hero-photo-section">
        <figure class="licensed-photo hero-photo">
          <!--hub-photo-->
        </figure>
      </section>
      <div id="ski-rain"></div>
      <script src="../ski/hub-forecast.js"></script>
${sections}
      <section class="container trust-panel" aria-label="How we check">
        <p><strong>How we check:</strong> each resort page reads the resort's public webcams about once an hour, shows the National Weather Service snow forecast, and copies kids, ticket and travel facts from the resort's own pages, each linked with the day we read it. "Kids ski free" means the resort's page names an offer; check its terms. We haven't skied these resorts.</p>
      </section>
    </main>`;
  const photo = data.resorts.keystone, img = imageLock[photo.hero_slug];
  const picture = (extra) => `<img src="../${e(img.path)}" alt="${e(photo.hero_alt)}" width="${img.width}" height="${img.height}" ${extra} decoding="async">
          <figcaption class="ski-photo-credit">${e(photo.hero_place)} Photo: ${e(img.artist.split(" from ")[0])} · <a href="${e(img.source_page)}">Wikimedia Commons</a> · ${img.license_url ? `<a href="${e(img.license_url)}">${e(img.license)}</a>` : e(img.license)} · resized, cropped</figcaption>`;
  const html = withLinkPreview(`<!doctype html>
<html lang="en">
  <head>
    <meta charset="utf-8">
    <meta name="viewport" content="width=device-width, initial-scale=1">
    <title>Ski Resort Conditions Today: ${rows.length} US Resorts With Webcams and Kids Facts</title>
    <meta name="description" content="Conditions for ${rows.length} US ski resorts by region: open status, our dated webcam reads, the snow forecast, and kids' lesson and ticket facts from resort pages.">
    <link rel="canonical" href="${url}">
    <link rel="stylesheet" href="../styles.css">
    <link rel="preload" href="../ski/hub-forecast.js" as="script">
  </head>
  <body>
    ${siteHeader("../", HUB_PATH)}
${body}
    ${siteEnd("../", HUB_PATH)}
  </body>
</html>
`, HUB_PATH);
  return html.replace("<!--hub-hero-photo-->", () => `<figure class="licensed-photo brand-hero-photo">
          ${picture('loading="eager" fetchpriority="high"')}
          </figure>`).replace("<!--hub-photo-->", () => picture('loading="lazy"'));
}
