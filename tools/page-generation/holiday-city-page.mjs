// /holidays/<city>-christmas-with-kids.html (QUEUE G16 step 4, OWNER D32).
// One validated data file (holiday-cities.json) feeds every city. An event leaves after its end_on
// (America/New_York), re-rendered daily by tools/this-week.mjs. No year in the URL: refreshed each season.
import { readFileSync } from "node:fs";
import { contributorCredit } from "./contributors.mjs";
import { siteHeader, siteFooter } from "./site-chrome.mjs";
import { easternDate } from "./sitemap.mjs";
import { withLinkPreview } from "./link-previews.mjs";
import { placeSitePageHero } from "./hero-photos.mjs";

export const holidayCitiesData = () => JSON.parse(readFileSync(new URL("./holiday-cities.json", import.meta.url), "utf8"));
export const holidayCityPath = (slug) => `holidays/${slug}-christmas-with-kids.html`;
export const holidayCityUrls = () => Object.keys(holidayCitiesData().cities).map((s) => `https://familytripwise.com/${holidayCityPath(s)}`);
const imageLock = JSON.parse(readFileSync(new URL("../images/commons-images.lock.json", import.meta.url), "utf8"));
const MAX_PRICE_AGE_DAYS = 30;
const ISO = /^\d{4}-\d{2}-\d{2}$/;
const MONTHS = ["Jan", "Feb", "Mar", "Apr", "May", "Jun", "Jul", "Aug", "Sep", "Oct", "Nov", "Dec"];
const e = (v) => String(v ?? "").replaceAll("&", "&amp;").replaceAll("<", "&lt;").replaceAll(">", "&gt;").replaceAll('"', "&quot;").replaceAll("'", "&#39;");
const short = (iso) => { const [, m, d] = iso.split("-").map(Number); return `${MONTHS[m - 1]} ${d}`; };
const ageDays = (from, to) => (Date.parse(`${to}T00:00:00Z`) - Date.parse(`${from}T00:00:00Z`)) / 86400000;
// price_until: a sale price with no stated end hides after this date even inside the age limit.
const priceReadOn = (ev) => ev.price_observed_on ?? ev.observed_on;
export const priceIsFresh = (ev, today = easternDate()) => ageDays(priceReadOn(ev), today) <= MAX_PRICE_AGE_DAYS && !(ev.price_until && today > ev.price_until);
const priced = (ev) => ev.cost_low > 0;
// A field may be a string or dated parts: [{ text, until }, "always"]. Parts past their date drop, and a part-list that ends up empty renders nothing.
// A part may also carry `from`, so stepped parts (a shrinking "nights left" list) show one at a time.
const dated = (v, today) => (Array.isArray(v) ? v.filter((p) => typeof p === "string" || (today <= p.until && !(p.from && today < p.from))).map((p) => (typeof p === "string" ? p : p.text)).join(" ") : v ?? "");

// forecast: a dated National Weather Service line for Dec 24 and 25 (12-20: rain all day on Christmas Eve in three cities). It opens the answer
// box (box may be dated parts; link renames the link), links the plan's rain swap and repeats at the top of that plan. Forecasts change, so it leaves two days after the read at the latest.
export const MAX_FORECAST_AGE_DAYS = 2;
const LOCAL_FORECASTS = { "KSAT TV": "https://www.ksat.com/" };
export function validateForecast(city) {
  const f = city.forecast, errors = [];
  if (!f) return errors;
  if (!ISO.test(f.read ?? "") || !ISO.test(f.until ?? "") || f.until < f.read || ageDays(f.read, f.until) > MAX_FORECAST_AGE_DAYS) errors.push(`forecast: read and until must be dates at most ${MAX_FORECAST_AGE_DAYS} days apart`);
  if (!f.label || !f.box || !f.plan) errors.push("forecast: needs label, box and plan");
  if (Array.isArray(f.box) && [f.read, f.until].some((day) => !dated(f.box, day))) errors.push("forecast: box needs a line on every day it shows");
  // plan may be dated parts too (12-24: the Dec 24 read carries New York and Boston into Christmas Day, so Thursday's plan must not show on Friday).
  if (Array.isArray(f.plan) && [f.read, f.until].some((day) => !dated(f.plan, day))) errors.push("forecast: plan needs a line on every day it shows");
  // source_name: a named local weather desk, when the National Weather Service page could not be read (San Antonio 12-20).
  if (f.source_name ? !f.source_url?.startsWith(LOCAL_FORECASTS[f.source_name] ?? "-") : !/^https:\/\/forecast\.weather\.gov\//.test(f.source_url ?? "")) errors.push("forecast: source_url must be the National Weather Service page, or a page of the named source");
  if (city.picks.some((p) => p.in_days) && !city.picks.some((p) => p.in_days && RAIN_LINE.test((p.lines ?? []).map((x) => x.label).join("|")))) errors.push("forecast: needs a day plan with a rain line to link to");
  return errors;
}
const RAIN_LINE = /(?:^|\|)(?:Wet|Rain|(?:Too c|C)old or wet)/;
const forecastOn = (city, today) => Boolean(city.forecast && city.christmas_days && today >= city.forecast.read && today <= city.forecast.until);
const forecastSource = (f) => `<a href="${e(f.source_url)}">${e(f.source_name ?? "National Weather Service")}</a>, read ${short(f.read).replace(" ", "&nbsp;")}`;

// A step's text is a string, or dated parts with at least one part that always shows, so a step never goes fully blank.
const stepText = (v) => (Array.isArray(v) ? v.some((p) => typeof p === "string" && p) && v.every((p) => typeof p === "string" || (p.text && ISO.test(p.until ?? ""))) : typeof v === "string" && v !== "");

export function validateHolidayCity(city) {
  const errors = validateForecast(city);
  // A dated line without an until date never shows, so it would blank the answer figure's note in silence.
  if (Array.isArray(city.answer_note) && city.answer_note.some((p) => typeof p !== "string" && !ISO.test(p.until ?? ""))) errors.push("answer_note: each dated part needs an until date");
  for (const ev of city.events) {
    for (const key of ["id", "name", "place", "dates", "cost_note", "extra", "watch"]) if (!ev[key]) errors.push(`${ev.id}: missing ${key}`);
    for (const key of ["start_on", "end_on", "observed_on"]) if (!ISO.test(ev[key] ?? "")) errors.push(`${ev.id}: bad ${key}`);
    if (ev.cost_label_until && !(ev.cost_label && ev.cost_label_until.text && ISO.test(ev.cost_label_until.until ?? ""))) errors.push(`${ev.id}: cost_label_until needs cost_label, text and an ISO until`);
    if (/\$\d/.test(ev.cost_label ?? "") && ageDays(priceReadOn(ev), ev.end_on) > MAX_PRICE_AGE_DAYS) errors.push(`${ev.id}: cost_label holds a price that goes stale before end_on`);
    if (!ev.kids?.length) errors.push(`${ev.id}: kid lines`);
    if (priced(ev) && !(ev.cost_high >= ev.cost_low)) errors.push(`${ev.id}: cost range`);
    if (!ev.sources?.length) errors.push(`${ev.id}: sources`);
    for (const src of ev.sources ?? []) if (!/^https:\/\//.test(src.url ?? "") || !src.label) errors.push(`${ev.id}: source`);
    for (const src of ev.sources ?? []) if ((src.from && !ISO.test(src.from)) || (src.until && !ISO.test(src.until)) || (src.from && src.until && src.from > src.until)) errors.push(`${ev.id}: source from/until must be ISO dates in order`);
    // Dollar text must be able to hide when the read goes stale.
    if (Boolean(ev.ticket_price) !== Boolean(ev.ticket_price_note) || (ev.ticket_price && priced(ev))) errors.push(`${ev.id}: ticket_price needs ticket_price_note and no family-of-4 cost`);
    for (const key of ["cost_note", "watch", "dates", "figure_note_priced", "place", "table_when", "answer_when"]) if (/\$\d/.test(Array.isArray(ev[key]) ? ev[key].map((x) => (typeof x === "string" ? x : x.text)).join(" ") : ev[key] ?? "")) errors.push(`${ev.id}: ${key} holds a price`);
    for (const key of ["watch", "extra", "cost_note", "cost_priced", "dates", "table_when", "answer_when"]) for (const x of Array.isArray(ev[key]) ? ev[key] : []) if (typeof x !== "string" && (!x.text || !ISO.test(x.until ?? "") || (x.from && !(ISO.test(x.from) && x.from <= x.until)))) errors.push(`${ev.id}: ${key} part needs text and an ISO until`);
    if (/\$\d/.test(Array.isArray(ev.extra) ? ev.extra.map((x) => (typeof x === "string" ? x : x.text)).join(" ") : ev.extra) && !ev.extra_stale) errors.push(`${ev.id}: extra needs extra_stale`);
    // A dated-part list must not run dry before the event ends (an empty When line or Ticket line).
    for (const key of ["dates", "cost_note", "extra", "watch", "table_when", "answer_when"]) if (Array.isArray(ev[key]) && (!ev[key].length || (ev[key].every((x) => typeof x !== "string") && ev[key].reduce((m, x) => (x.until > m ? x.until : m), "") < ev.end_on && ["dates", "cost_note", "extra", "table_when"].includes(key)))) errors.push(`${ev.id}: ${key} parts end before end_on`);
    if (ev.paused && (!ISO.test(ev.paused.from ?? "") || !ev.paused.reason)) errors.push(`${ev.id}: paused needs an ISO from and a reason`);
    if (ev.paused?.until && (!ISO.test(ev.paused.until) || ev.paused.until < ev.paused.from)) errors.push(`${ev.id}: paused until must be an ISO date on or after from`);
    if (ev.extra_observed_on && !ISO.test(ev.extra_observed_on)) errors.push(`${ev.id}: bad extra_observed_on`);
    if (ev.price_until && !ISO.test(ev.price_until)) errors.push(`${ev.id}: bad price_until`);
    // cost_steps: later price steps from the same read (value days ending, peak pricing starting); each needs an ISO from inside the run, in order.
    const STEP_KEYS = ["from", "cost_low", "cost_high", "cost_basis", "cost_priced"];
    (ev.cost_steps ?? []).forEach((st, i, all) => {
      if (!ISO.test(st.from ?? "") || st.from <= ev.start_on || st.from > ev.end_on || (i && st.from <= all[i - 1].from)) errors.push(`${ev.id}: cost_steps[${i}] needs an ISO from after start_on, by end_on, in order`);
      if (Object.keys(st).some((k) => !STEP_KEYS.includes(k))) errors.push(`${ev.id}: cost_steps[${i}] only sets ${STEP_KEYS.slice(1).join(", ")}`);
      const m = stepped(ev, st.from);
      if (!(m.cost_high >= m.cost_low && m.cost_low > 0)) errors.push(`${ev.id}: cost_steps[${i}] cost range`);
    });
    if (ev.sold_out && (!ISO.test(ev.sold_out.from ?? "") || !ev.sold_out.note || /\$\d/.test(ev.sold_out.note) || ev.sold_out.from > ev.observed_on)) errors.push(`${ev.id}: sold_out needs an ISO from no later than observed_on and a note without $`);
    for (const k of ev.kids ?? []) if (/\$\d/.test(typeof k === "string" ? k : k.stale ?? "") ) errors.push(`${ev.id}: kid line holds a price without a stale form`);
  }
  for (const ev of city.events.filter((x) => x.event_markup)) {
    const m = ev.event_markup;
    if (ev.end_unconfirmed) errors.push(`${ev.id}: event_markup needs confirmed dates`);
    if (typeof ev.dates !== "string") errors.push(`${ev.id}: event_markup needs a plain dates string`);
    if (!m.locality || !/^[A-Z]{2}$/.test(m.region ?? "")) errors.push(`${ev.id}: event_markup needs locality and a 2-letter region`);
    if (ageDays(ev.start_on, ev.end_on) > MAX_MARKUP_SPAN_DAYS) errors.push(`${ev.id}: event_markup is for dated events, not season-long runs`);
    // Organizer only from the organizer's own page in the record: its URL must be one of the event's sources.
    if (m.organizer && (!m.organizer.name || !(ev.sources ?? []).some((src) => src.url === m.organizer.url))) errors.push(`${ev.id}: event_markup organizer needs a name and one of the event's source URLs`);
    if (m.performer && (!m.performer.name || !["PerformingGroup", "DanceGroup", "MusicGroup", "TheaterGroup"].includes(m.performer.type))) errors.push(`${ev.id}: event_markup performer needs a name and a group type`);
  }
  // Tokens work only in highlights and picks: each must name a real card, and a misspelled one must not reach the page.
  const copyText = JSON.stringify([city.highlights ?? [], city.picks]);
  for (const [, ids] of copyText.matchAll(COST_TOKEN)) for (const id of ids.split("+")) if (!city.events.some((ev) => ev.id === id && ev.cost_low)) errors.push(`cost token: ${id} has no price`);
  for (const [, id] of copyText.matchAll(LINK_TOKEN)) if (!city.events.some((ev) => ev.id === id)) errors.push(`link token: unknown ${id}`);
  for (const [, name, ids] of copyText.matchAll(MEAL_TOKEN)) {
    if (!dinnerNamed(city, name)) errors.push(`meal token: no Christmas dinner place starts with ${name}`);
    for (const id of (ids ?? "").split("+").filter(Boolean)) if (!city.events.some((ev) => ev.id === id && ev.cost_low)) errors.push(`meal token: ${id} has no price`);
  }
  for (const p of city.picks) for (const x of p.lines ?? []) if (Boolean(x.steps) === Boolean(x.text) || x.steps?.some((st) => !st.at || !stepText(st.text))) errors.push(`pick ${p.label}: a line has text or steps, and each step a time and a text`);
  // A line of steps can leave after its day; dated text carries its own dates.
  for (const p of city.picks) for (const x of p.lines ?? []) if ("until" in x && (!x.steps || !ISO.test(x.until))) errors.push(`pick ${p.label}: until goes on a line with steps, as an ISO date`);
  // bullet: the plan's price for the answer box's one day-by-day line (persona P2, 12-19). Every part is dated, so it cannot outlive a price.
  for (const p of city.picks) if (p.bullet && (!p.lines || !Array.isArray(p.bullet) || !p.bullet.length || p.bullet.some((x) => !x.text || !ISO.test(x.until ?? "") || (x.from && !ISO.test(x.from))) || p.bullet.at(-1).until !== p.until)) errors.push(`pick ${p.label}: bullet needs lines and dated text to the plan's last day`);
  if (city.answer_dates && (!city.new_years?.answer_short || !city.christmas_days || !city.christmas_dinner || city.christmas_dinner.tax_rate == null)) errors.push("answer_dates needs new_years.answer_short, christmas_days and a Christmas dinner list priced with tax and tip");
  if (city.christmas_dinner?.row && !dinnerNamed(city, city.christmas_dinner.row.pick)) errors.push("christmas_dinner.row: pick is not a place on the list");
  if (city.christmas_dinner?.row?.low_note && dinnerNamed(city, city.christmas_dinner.row.pick) === city.christmas_dinner.items[0]) errors.push("christmas_dinner.row: low_note describes the lowest place, so leave it out when that is the pick");
  for (const p of city.picks) if ((p.lines ?? []).some((x) => x.fold) !== Boolean(p.fold_label)) errors.push(`pick ${p.label}: folded lines and fold_label go together`);
  // in_days: the plan sits on top of the Christmas Eve and Christmas Day lists, so it needs them and must leave with them.
  for (const p of city.picks) if (p.in_days && (!p.lines || !city.christmas_days?.by_day || !(p.until <= city.christmas_days.until))) errors.push(`pick ${p.label}: in_days needs lines, christmas_days by_day and an until no later than Christmas Day`);
  if (/\{(?:cost|link|url|meal)/.test(copyText.replace(COST_TOKEN, "").replace(LINK_TOKEN, "").replace(URL_TOKEN, "").replace(MEAL_TOKEN, "")) || /\{(?:cost|link|url|meal):/.test(JSON.stringify({ ...city, highlights: [], picks: [] }))) errors.push("a cost or link token is misspelled or outside highlights and picks");
  for (const p of city.picks) for (const id of p.ids) if (!city.events.some((ev) => ev.id === id)) errors.push(`pick ${p.label}: unknown ${id}`);
  // The same silent blank in a pick's own text (San Diego, 12-18: the plan lead was empty Dec 28 to 30).
  for (const p of city.picks) if ([p.why, p.more, ...(p.lines ?? []).map((x) => x.text)].flat().some((x) => typeof x === "object" && !ISO.test(x?.until ?? ""))) errors.push(`pick ${p.label}: each dated part needs an until date`);
  return errors;
}

const fresh = priceIsFresh;
// "{n} priced outings" counts the outings whose prices are fresh today, so the note cannot drift from the figure beside it.
export const answerNote = (note, n) => (note ?? "").replace("the {n} priced outings", n === 1 ? "the 1 priced outing" : `the ${n} priced outings`);
// Event markup (R1 step 3): only events opted in with event_markup (organizer-, city- or official-tourism-confirmed dates, a span of
// a week or less), still open and read within MAX_PRICE_AGE_DAYS. Offers only for free events (price 0): paid figures are family
// estimates. The description repeats the card's visible name, dates and place; organizer and performer only when the record names them.
const MAX_MARKUP_SPAN_DAYS = 7;
export const markupEvents = (city, today = easternDate()) => openEvents(city, today).filter((ev) => ev.event_markup && fresh(ev, today));
export function eventJsonLd(ev, pageUrl) {
  const m = ev.event_markup;
  const address = { "@type": "PostalAddress", ...(m.street ? { streetAddress: m.street } : {}), addressLocality: m.locality, addressRegion: m.region, addressCountry: "US" };
  return {
    "@context": "https://schema.org",
    "@type": "Event",
    name: ev.name,
    startDate: ev.start_on,
    endDate: ev.end_on,
    eventStatus: "https://schema.org/EventScheduled",
    eventAttendanceMode: "https://schema.org/OfflineEventAttendanceMode",
    location: { "@type": "Place", name: ev.place, address },
    ...(typeof ev.free === "boolean" ? { isAccessibleForFree: ev.free } : {}),
    description: `${ev.name}, ${ev.place.replace(/[.\s]+$/, "")}. When: ${ev.dates.replace(/[.\s]+$/, "")}.${ev.free ? " Free to attend." : ""}`,
    ...(m.organizer ? { organizer: { "@type": "Organization", name: m.organizer.name, url: m.organizer.url } } : {}),
    ...(m.performer ? { performer: { "@type": m.performer.type, name: m.performer.name } } : {}),
    ...(ev.free ? { offers: { "@type": "Offer", price: 0, priceCurrency: "USD", url: ev.sources[0].url } } : {}),
    url: `${pageUrl}#${ev.id}`,
  };
}
const jsonLdScript = (obj) => `<script type="application/ld+json">${JSON.stringify(obj).replaceAll("<", "\\u003c")}</script>`;
// sold_out: { from, note }: from that day the card shows "Sold out" instead of a price, leaves the price range and sorts last.
// The card as of today: later cost_steps replace the price fields from their date.
export const stepped = (ev, today) => (ev.cost_steps ?? []).filter((st) => today >= st.from).reduce((acc, { from, ...rest }) => ({ ...acc, ...rest }), ev);
const soldOut = (ev, today) => Boolean(ev.sold_out && today >= ev.sold_out.from);
const paidCard = (ev, today) => priced(ev) && fresh(ev, today) && !soldOut(ev, today);
// paused: { from, reason }: the venue is shut with no reopening date (Central Florida Zoo flood, Dec 2026). The outing leaves the
// page from that day until an operator re-reads the venue's notice and removes the field; a dated news line says why.
// until (optional): the last paused day; the card is back the next day (the venue reopened and was re-read).
const isPaused = (ev, today) => Boolean(ev.paused && today >= ev.paused.from && (!ev.paused.until || today <= ev.paused.until));
export const openEvents = (city, today = easternDate()) => {
  // rank: an event-level override (4 = with the "Check live" outings), for a label that holds a big multi-day price.
  const rank = (ev) => (soldOut(ev, today) ? 5 : ev.rank ?? (ev.free ? 0 : ev.free_with ? 1 : ev.rank_after_free ? 2.5 : ev.cost_label ? 2 : paidCard(ev, today) ? 3 : 4));
  // sort_outside (city opt-in): a labelled third-party figure takes its place in price order instead of trailing the list.
  const outsideFig = (ev) => (city.sort_outside && !soldOut(ev, today) && !ev.free && !ev.cost_label ? Number(outsideFirst(ev, today)?.fig.match(/\$([\d,]+)/)[1].replace(",", "") ?? 0) : 0);
  const place = (ev) => (outsideFig(ev) ? 3 : rank(ev));
  const cost = (ev) => outsideFig(ev) || ev.cost_low;
  return city.events.filter((ev) => today <= ev.end_on && !isPaused(ev, today)).map((ev) => stepped(ev, today)).sort((a, b) => place(a) - place(b) || (place(a) === 3 ? cost(a) - cost(b) : 0) || a.start_on.localeCompare(b.start_on));
};

const whenText = (ev, today = easternDate()) => ev.table_when ? e(dated(ev.table_when, today)) : `${ev.start_on === ev.end_on ? nb(short(ev.start_on)) : `${nb(short(ev.start_on))} to ${nb(short(ev.end_on))}`}${ev.table_note ? `, ${e(ev.table_note)}` : ""}`;
const nb = (v) => e(v).replaceAll(" ", "&nbsp;");
const range = (ev) => (ev.cost_low === ev.cost_high ? `${ev.cost_from ? "From " : ""}≈ $${ev.cost_low}` : `≈ $${ev.cost_low} to $${ev.cost_high}`);
// Past season (G23 row 1): each outing at its last price step, free first, then priced low to high, then the rest. Prices stay the
// dated reads they were (never renewed); the basis line says so. Sources are the card's own first source.
export function pastSeason(city) {
  // end_unconfirmed: end_on is only our listing window, so those outings are never called over; they get their own "may still be open" line.
  const all = city.events.map((ev) => stepped(ev, ev.end_on));
  const evs = all.filter((ev) => !ev.end_unconfirmed), maybeOpen = all.filter((ev) => ev.end_unconfirmed);
  if (!evs.length) return null;
  const order = (ev) => (ev.free ? 0 : ev.free_with ? 1 : ev.cost_label ? 2 : priced(ev) ? 3 : 4);
  const list = evs.slice().sort((a, b) => order(a) - order(b) || (order(a) === 3 ? a.cost_low - b.cost_low : 0) || a.start_on.localeCompare(b.start_on));
  const paid = evs.filter((ev) => !ev.free && !ev.free_with && !ev.cost_label && priced(ev));
  const reads = paid.map(priceReadOn).filter(Boolean).sort();
  const starts = evs.map((ev) => ev.start_on).sort(), ends = evs.map((ev) => ev.end_on).sort();
  return { list, paid, maybeOpen, unpriced: evs.filter((ev) => !ev.free && !ev.free_with && !ev.cost_label && !priced(ev)).length, total: evs.length, free: evs.filter((ev) => ev.free).length, year: starts[0].slice(0, 4), first: starts[0], last: ends.at(-1), readFirst: reads[0], readLast: reads.at(-1),
    low: paid.length ? Math.min(...paid.map((ev) => ev.cost_low)) : null, high: paid.length ? Math.max(...paid.map((ev) => ev.cost_high)) : null };
}
const recapWhen = (ev) => (ev.start_on === ev.end_on ? nb(short(ev.start_on)) : `${nb(short(ev.start_on))} to ${nb(short(ev.end_on))}`);
const recapCost = (ev) => {
  if (ev.free) return "Free";
  if (ev.free_with) return e(ev.free_with);
  if (ev.cost_label) return e(ev.cost_label);
  return priced(ev) ? `<span class="holiday-nowrap">${range(ev)}</span><small>read ${nb(short(priceReadOn(ev)))}</small>` : "No price read";
};
function recapSection(city, r, slug) {
  const rows = r.list.map((ev) => {
    const src = (ev.sources ?? []).find((s) => s.url);
    const name = src ? `<a href="${e(src.url)}">${e(ev.table_name ?? ev.name)}</a>` : e(ev.table_name ?? ev.name);
    return `              <tr><th scope="row">${name}<small>${e(ev.table_place ?? ev.place)}</small><small class="holiday-when-inline">${recapWhen(ev)}</small></th><td class="holiday-when">${recapWhen(ev)}</td><td class="holiday-cost">${recapCost(ev)}</td></tr>`;
  }).join("\n");
  return `      <section id="holiday-answer" class="container answer-box" aria-label="The short answer" data-past-season>
        ${r.paid.length ? `<p class="holiday-answer-figure"><span>${r.year} paid outings: tickets for 4, per outing</span><strong>≈ $${r.low}${r.high > r.low ? ` to $${r.high}` : ""}</strong><small>estimate from ${r.paid.length} official prices, read ${nb(short(r.readFirst))} to ${nb(short(r.readLast))}, ${r.readLast.slice(0, 4)}.${r.unpriced ? ` ${r.unpriced} more had no price, so the top may be higher.` : ""} Tax, parking, food extra.</small></p>` : ""}
        <ul>
          <li><strong>What ran:</strong> ${r.total} outings, ${nb(short(r.first))} to ${nb(short(r.last))}; ${r.free} free. <a href="#holiday-past-title">See the list</a></li>
          <li><strong>Next December:</strong> we add new dates here once organizers post them.</li>
${r.maybeOpen.length ? `          <li><strong>May still be open:</strong> ${r.maybeOpen.map((ev) => { const src = (ev.sources ?? []).find((x) => x.url); return src ? `<a href="${e(src.url)}">${e(ev.table_name ?? ev.name)}</a>` : e(ev.table_name ?? ev.name); }).join("; ")}. No end date was posted when we read ${r.maybeOpen.length === 1 ? "it" : "them"}; check before you go.</li>\n` : ""}          <li><strong>This winter instead:</strong> <a href="${e(city.things_href ?? `../things-to-do/${slug}-with-kids.html`)}">${e(city.things_label ?? `Things to do in ${city.place} with kids`)}</a>, all year</li>
        </ul>
      </section>
      <section class="container page-section" aria-labelledby="holiday-past-title" data-past-season>
        <h2 id="holiday-past-title">What ran in ${r.year}, free first</h2>
        <div class="holiday-table-wrap">
          <table class="holiday-table holiday-table-city${city.table_wide_names ? " holiday-table-names" : ""}">
            <caption><span>Family of 4: ${e(city.party)}. Past prices as we read them on the date shown, not quotes for next year. Travel and food not counted.</span></caption>
            <thead><tr><th scope="col">Outing</th><th scope="col">Dates</th><th scope="col">Tickets for 4</th></tr></thead>
            <tbody>
${rows}
            </tbody>
          </table>
        </div>
      </section>
`;
}
function costCell(ev, today) {
  // free_note: a short caveat that must travel with "Free" (for example sold out ahead).
  if (soldOut(ev, today)) return `Sold out<small>${e(ev.sold_out.note)}</small>`;
  if (ev.free) return `Free${ev.free_note ? `<small>${e(ev.free_note)}</small>` : ""}`;
  if (ev.free_with) return `${e(ev.free_with)}${paidCard(ev, today) ? `<small>rentals ${range(ev)}</small>` : ""}`;
  if (ev.cost_label) return e(ev.cost_label);
  const of = outsideFirst(ev, today);
  if (of) return `<span class="holiday-nowrap">${e(of.fig)}</span><small>unofficial price, ${e(of.rest)}; check live</small>`;
  if (ticketPrice(ev, today)) return `${e(ev.ticket_price)}<small>${e(ev.ticket_price_note)}</small>`;
  return paidCard(ev, today) ? `<span class="holiday-nowrap">${range(ev)}</span>${ev.table_cost_note ? `<small>${e(dated(ev.table_cost_note, today))}</small>` : ""}` : `Check live${outsidePrice(ev, today) ? `<small>${outsideHtml(ev, today)}</small>` : ""}`;
}
// ticket_price: the official page's own per-ticket price when it does not say whom a ticket covers (per car or per person), so no
// family-of-4 figure exists. Shown with that caveat while the read is fresh; it never enters the family-of-4 range.
function ticketPrice(ev, today) { return !priced(ev) && ev.ticket_price && ev.ticket_price_note && fresh(ev, today); }
// outside_price: a price only a third party lists (named in the text itself), shown beside "Check live" while that read is fresh.
// It never enters the family-of-4 range.
function outsidePrice(ev, today) { return !priced(ev) && ev.outside_price && fresh(ev, today) ? dated(ev.outside_price, today) : ""; }
// outside_first (city opt-in, design P2, NYC 12-16): the named outside figure leads and "check live" follows it, small.
function outsideFirst(ev, today) {
  const m = outsidePrice(ev, today).match(/^([^$]*\$[\d,]+(?: to \$[\d,]+)?)(?: for 4)?,? ?(.*)$/);
  return m && ev.outside_first ? { fig: m[1].replace(/^[a-z]/, (c) => c.toUpperCase()), rest: m[2] } : null;
}
// The dollar amount is the readable part of an outside price; its source and date stay small.
const outsideHtml = (ev, today) => e(outsidePrice(ev, today)).replace(/^[^$]*\$[\d,]+(?: to \$[\d,]+)?(?: for 4)?/, (m) => `<b class="holiday-outside">${m}</b>`);
function figure(ev, today) {
  const checked = ev.cost_read ?? `price checked ${short(priceReadOn(ev))}`;
  if (soldOut(ev, today)) return `<p class="holiday-figure holiday-figure-text">Sold out<small>${e(ev.sold_out.note)}</small></p>`;
  if (ev.free) return `<p class="holiday-figure">Free<small>${ev.free_note ? `${e(ev.free_note)}; ` : ""}checked ${short(ev.observed_on)}</small></p>`;
  if (ev.free_with) return `<p class="holiday-figure holiday-figure-text">${e(ev.free_with)}<small>${paidCard(ev, today) ? `4 rentals ${range(ev)}, estimate, ${checked}` : "check live for rental prices"}</small></p>`;
  if (ev.cost_label) return `<p class="holiday-figure holiday-figure-text">${e(ev.cost_label)}<small>checked ${short(priceReadOn(ev))}</small></p>`;
  if (paidCard(ev, today)) return `<p class="holiday-figure">${range(ev)}<small>tickets for 4, estimate${ev.cost_basis ? `; ${e(ev.cost_basis)}` : " from published prices"}, ${checked}</small></p>`;
  const of = outsideFirst(ev, today);
  if (of) return `<p class="holiday-figure">${e(of.fig)}<small>tickets for 4, unofficial price, ${e(of.rest)}; ${e(ev.outside_reason ?? "the official pages we read showed no price")}, so check live</small></p>`;
  if (outsidePrice(ev, today)) return `<p class="holiday-figure holiday-figure-text">Check live<small>${outsideHtml(ev, today)}; the official pages we read showed no price</small></p>`;
  if (ticketPrice(ev, today)) return `<p class="holiday-figure holiday-figure-text">${e(ev.ticket_price)}<small>${e(ev.ticket_price_note)}, ${checked}</small></p>`;
  // figure_note_priced: a short pointer to dated price text in the card details (cost_priced), shown only while that text shows.
  if (!priced(ev) && ev.figure_note_priced && dated(ev.cost_priced, today) && fresh(ev, today)) return `<p class="holiday-figure holiday-figure-text">Check live<small>${e(ev.figure_note_priced)}</small></p>`;
  return `<p class="holiday-figure holiday-figure-text">Check live<small>${priced(ev) ? (ev.price_until && today > ev.price_until ? `the sale price we read on ${short(priceReadOn(ev))} showed only to ${short(ev.price_until)}; it may have ended` : `our last price check, ${short(priceReadOn(ev))}, is too old to show`) : `we couldn't read a price on ${short(ev.price_read_on ?? ev.observed_on)}`}</small></p>`;
}
const kidLine = (k, today) => {
  if (typeof k === "string") return k;
  if (k.until && today > k.until) return null;
  if (k.from && today < k.from) return null;
  return k.stale && !fresh(k, today) ? k.stale : k.text;
};
// Short cost for a compact card's closed row.
function glanceCost(ev, today) {
  // Caveats that must travel with the figure (free_note, table_cost_note) come along, as in costCell.
  const note = (v) => (v ? ` (${e(v)})` : "");
  if (soldOut(ev, today)) return `<strong>Sold out</strong>${note(ev.sold_out.note)}`;
  if (ev.free) return `<strong>Free</strong>${note(ev.free_note)}`;
  if (ev.free_with) return `<strong>${e(ev.free_with)}</strong>`;
  if (ev.cost_label) return `<strong>${e(ev.cost_label)}</strong>`;
  const of = outsideFirst(ev, today);
  // outside_glance: a caveat the closed row must keep with a third-party figure (for example fees).
  if (of) return `<strong>${e(of.fig)} for 4</strong>${ev.outside_glance ? ` ${e(ev.outside_glance)}` : ""}, unofficial price`;
  if (ticketPrice(ev, today)) return `<strong>${e(ev.ticket_price)}</strong>${note(ev.ticket_price_note)}`;
  return paidCard(ev, today) ? `<strong>${range(ev)} for 4, estimate</strong>${note(ev.table_cost_note && dated(ev.table_cost_note, today))}` : `<strong>Check live</strong>${outsidePrice(ev, today) ? `<span class="holiday-outside-line">: ${outsideHtml(ev, today)}</span>` : ""}`;
}
function card(ev, today, compact = false) {
  const isFresh = fresh(ev, today);
  // extra_observed_on: the extra line's own read date when it differs from the card's; its $ text hides on its own clock.
  const kids = ev.kids.map((k) => kidLine(typeof k === "string" ? k : { observed_on: ev.observed_on, ...k }, today)).filter(Boolean);
  // Every source carries its own "(read <date>)": no card-wide "unless noted" suffix (it read as a contradiction, 12-01 P3).
  // A source may carry `from`/`until` (a one-day notice, e.g. a weather cancellation): it shows only in that window.
  const srcs = ev.sources.filter((s) => !(s.until && today > s.until) && !(s.from && today < s.from));
  const sources = srcs.map((s) => `<a href="${e(s.url)}">${e(s.label)}</a>`).join(" · ");
  const details = `<p><strong>Ticket:</strong> ${isFresh && dated(ev.cost_priced, today) ? `${e(dated(ev.cost_priced, today))} ` : ""}${e(dated(ev.cost_note, today))}</p>
            ${dated(ev.watch, today) || (isFresh && ev.watch_priced) ? `<p><strong>Good to know:</strong> ${e(dated(ev.watch, today))}${isFresh && ev.watch_priced ? ` ${e(ev.watch_priced)}` : ""}</p>` : ""}
            <p class="holiday-source">${sources}${srcs.every((s) => /\(read /.test(s.label)) ? "" : ` (read ${short(ev.observed_on)} unless noted)`}</p>`;
  const body = `<p class="holiday-place">${e(ev.place)}</p>
            ${figure(ev, today)}
            <p class="holiday-dates"><strong>When:</strong> ${e(dated(ev.dates, today))}</p>
            <ul>${kids.map((k) => `<li>${e(k)}</li>`).join("")}</ul>
            <p><strong>${e(ev.extra_label ?? "Costs extra")}:</strong> ${e(fresh({ observed_on: ev.extra_observed_on ?? ev.observed_on }, today) ? dated(ev.extra, today) : ev.extra_stale ?? dated(ev.extra, today))}</p>`;
  // compact (city.compact_cards, R1 #12): the card opens from a one-line row (name, cost, dates); nothing is dropped.
  if (compact) return `          <article id="${e(ev.id)}" class="holiday-card holiday-card-compact">
            <details><summary><h3>${e(ev.name)}</h3><span class="holiday-card-glance">${glanceCost(ev, today)}${!soldOut(ev, today) && !ev.free && !ev.free_with && !ev.cost_label && !outsideFirst(ev, today) && outsidePrice(ev, today) ? "<br>" : " · "}${whenText(ev, today)}</span></summary>
            ${body}
            ${details}
            </details>
          </article>`;
  return `          <article id="${e(ev.id)}" class="holiday-card">
            <h3>${e(ev.name)}</h3>
            ${body}
            <details class="ds-card-more"><summary>Ticket details, tips and sources</summary>
            ${details}
            </details>
          </article>`;
}

// christmas_days (G16 calendar row 9): what the records say about Dec 24-25, per outing still listed. Only facts already in each
// card's record (with its read date); outings running then with no Dec 24-25 facts are listed as "no Christmas hours posted" (end_unconfirmed outings are left out: their listing end is ours), never guessed.
// The section drops after Christmas Day (christmas_days.until).
const WEEKDAYS = ["Sun", "Mon", "Tue", "Wed", "Thu", "Fri", "Sat"];
const weekday = (iso) => WEEKDAYS[new Date(`${iso}T12:00:00Z`).getUTCDay()];
const dayBefore = (iso) => new Date(Date.parse(`${iso}T12:00:00Z`) - 86400000).toISOString().slice(0, 10);
export function validateChristmasDays(city) {
  const block = city.christmas_days;
  if (!block) return [];
  const errors = [];
  if (!ISO.test(block.until ?? "") || block.until.slice(5) !== "12-25") errors.push("christmas_days: until must be an ISO Dec 25");
  for (const id of block.skip ?? []) if (!city.events.some((ev) => ev.id === id)) errors.push(`christmas_days: unknown skip ${id}`);
  if (block.say_none_open !== undefined && typeof block.say_none_open !== "boolean") errors.push("christmas_days: say_none_open is true or false");
  if (block.say_none_open && (block.items ?? []).some((it) => it.dec25 === "open")) errors.push("christmas_days: say_none_open with an outing open Dec 25");
  if (block.cost_groups !== undefined && (block.cost_groups !== true || !block.by_day)) errors.push("christmas_days: cost_groups is true and needs by_day");
  if (block.paid_fold !== undefined && (!Number.isInteger(block.paid_fold) || block.paid_fold < 4 || !block.cost_groups)) errors.push("christmas_days: paid_fold is a whole number of 4 or more and needs cost_groups");
  if (block.unknown_inline !== undefined && typeof block.unknown_inline !== "boolean") errors.push("christmas_days: unknown_inline is true or false");
  for (const id of Object.keys(block.unknown_short ?? {})) if (!city.events.some((ev) => ev.id === id)) errors.push(`christmas_days: unknown unknown_short ${id}`);
  for (const it of block.items ?? []) {
    if (!city.events.some((ev) => ev.id === it.id)) errors.push(`christmas_days: unknown ${it.id}`);
    if (!["open", "closed", undefined].includes(it.dec25)) errors.push(`christmas_days ${it.id}: dec25 is open, closed or absent`);
    if (!it.dec25 && !it.dec24) errors.push(`christmas_days ${it.id}: needs dec24 or dec25`);
    if (it.dec25_note && !it.dec25) errors.push(`christmas_days ${it.id}: dec25_note needs dec25`);
    if (it.dec24_note && it.dec24 !== "closed") errors.push(`christmas_days ${it.id}: dec24_note needs dec24 "closed"`);
    // The card's own record must speak to Dec 24/25: this block summarises recorded facts, it never adds new ones.
    const ev = city.events.find((x) => x.id === it.id);
    if (ev && !/Dec(ember)?\s(\d{1,2},\s)*2[45]\b|Dec(ember)?\s\d{1,2} to 2[45]\b|Christmas (Eve|Day)|Christmas \(Dec 25\)/.test(JSON.stringify([ev.dates, ev.kids, ev.watch]))) errors.push(`christmas_days ${it.id}: its record says nothing about Dec 24 or 25`);
    if (it.day_note !== undefined && (it.day_note !== true || !city.events.find((ev) => ev.id === it.id)?.table_cost_note)) errors.push(`christmas_days ${it.id}: day_note is true and needs the card's table_cost_note`);
    if ((it.dec24_cost || it.dec24_pick) && (!it.dec24 || it.dec24 === "closed")) errors.push(`christmas_days ${it.id}: dec24_cost and dec24_pick need an open dec24`);
    if (it.dec24_check && (!it.dec24 || it.dec24 === "closed" || it.dec24_pick)) errors.push(`christmas_days ${it.id}: dec24_check needs an open dec24 that is not the pick`);
    if ((it.dec25_cost || it.dec25_pick) && it.dec25 !== "open") errors.push(`christmas_days ${it.id}: dec25_cost and dec25_pick need dec25 "open"`);
    if (it.read !== undefined && !ISO.test(it.read)) errors.push(`christmas_days ${it.id}: read must be an ISO date`);
    if (/\$\d/.test(`${it.dec24 ?? ""} ${it.dec24_note ?? ""} ${it.dec25_note ?? ""} ${it.dec24_cost ?? ""} ${it.dec25_cost ?? ""}`)) errors.push(`christmas_days ${it.id}: holds a price`);
  }
  // With cost_groups the lists sort by price, so the label alone marks the pick; else it is listed first.
  for (const [pick, on] of [["dec24_pick", (it) => it.dec24 && it.dec24 !== "closed"], ["dec25_pick", (it) => it.dec25 === "open"]]) {
    const picked = (block.items ?? []).filter((it) => it[pick]);
    if (picked.length > 1 || (picked.length && (block.cost_groups ? !on(picked[0]) : block.items.find(on) !== picked[0]))) errors.push(`christmas_days: ${pick} marks one outing, listed first that day`);
  }
  return errors;
}
function christmasDaysSection(city, events, today, link, plan = "") {
  const block = city.christmas_days;
  if (!block || today > block.until) return "";
  const xmas = block.until;
  const eve = dayBefore(xmas);
  const open = new Map(events.map((ev) => [ev.id, ev]));
  const items = (block.items ?? []).filter((it) => open.has(it.id));
  if (!items.length) return "";
  // short: a shorter link name for these dense lists (design P3); the card keeps the full name.
  const shortLink = (it) => `<a href="#${e(it.id)}">${e(it.short ?? open.get(it.id).name)}</a>`;
  const named = (it) => `${shortLink(it)}${it.dec25_note ? ` (${e(it.dec25_note)})` : ""}`;
  // More than 3 Christmas Eve items: one per line (design P3, NYC 12-01); up to 3 stay on one line.
  // One closing period for the line, even when the last item ends in "p.m." (no "..").
  const end = (v) => v.replace(/[.\s]+$/, "");
  // Two or more open on Dec 25: one per line, like the Eve list (persona/design P2-P3, San Antonio 12-02).
  const openDay = items.filter((it) => it.dec25 === "open");
  const closedDay = items.filter((it) => it.dec25 === "closed");
  // The Christmas Eve line leaves after Dec 24 (no past dates on the page).
  // dec24 "closed": its own "Closed" line, like Dec 25 (persona P2, Chicago 12-01), so the Eve list holds only outings that run.
  const eveItems = today <= eve ? items.filter((it) => it.dec24 && it.dec24 !== "closed") : [];
  const eveClosed = today <= eve ? items.filter((it) => it.dec24 === "closed") : [];
  const namedEve = (it) => `${shortLink(it)}${it.dec24_note ? ` (${e(it.dec24_note)})` : ""}`;
  // skip: outings whose own schedule rules out both days (for example Sundays only), so they are not listed as unknown.
  // An outing with only a Christmas Eve fact that runs past Dec 24 still has no Christmas Day answer: it joins the unknown list.
  const known = new Set([...items.filter((it) => it.dec25 || open.get(it.id).end_on < xmas).map((it) => it.id), ...(block.skip ?? [])]);
  const running = events.filter((ev) => !known.has(ev.id) && ev.start_on <= xmas && ev.end_on >= eve && !ev.end_unconfirmed);
  // read: an item's own read date when its Dec 24-25 fact was read later than the card (persona P2, DC 12-01).
  // eve_unknown: the unknown list also lacks Christmas Eve hours (persona P2, Chicago 12-01). When some listed outings have an
  // Eve fact above (Orlando: Now Snowing, Nutcracker), say so instead of claiming no Eve hours for all of them.
  const eveListed = new Set(eveItems.map((it) => it.id));
  const eveToo = Boolean(block.eve_unknown) && today <= eve;
  const unknownLabel = eveToo && !running.some((ev) => eveListed.has(ev.id)) ? "Christmas Eve and Day" : "Christmas Day";
  const unknownTail = eveToo && running.some((ev) => eveListed.has(ev.id)) ? " (Eve too, unless listed above)" : "";
  // unknown_inline (persona P2, Las Vegas 12-01): opt-in; when no outing is confirmed open on Dec 25, name the unknowns as a visible
  // "Might be open" line instead of a collapsed list, so the page answers Christmas Day in plain words.
  // unknown_short: a shorter name for an unknown outing in that line (Summerlin: Santa ends Dec 24, the rink and train run on).
  // The collapsed list uses unknown_short too (San Antonio 12-02: "Christmas Celebration" alone doesn't say SeaWorld).
  const unknownLink = (ev) => (block.unknown_short?.[ev.id] ? `<a href="#${e(ev.id)}">${e(block.unknown_short[ev.id])}</a>` : link(ev));
  const inline = Boolean(block.unknown_inline) && !openDay.length && running.length > 0;
  // say_none_open (persona P2, Boston 12-02): opt-in plain Christmas Day answer when no outing is confirmed open on Dec 25.
  const noneOpen = Boolean(block.say_none_open) && !openDay.length;
  const reads = items.map((it) => it.read ?? open.get(it.id).observed_on).sort();
  const readSpan = reads[0] === reads.at(-1) ? short(reads[0]) : `${short(reads[0])} to ${short(reads.at(-1))}`;
  const day = (iso) => `${weekday(iso)} ${short(iso)}`;
  // by_day (design P2, San Diego 12-15): opt-in; one card per day, each open outing with its cost for 4 on that day.
  if (block.by_day) {
    // day_price: an outside price for these two days (named source), in place of the card's wider outside price; hides with the card's read.
    // day_note: repeat the card's short price note (a gate price, or whose price it is) after the day's cost.
    // dec24_cost, dec25_cost: what that one day costs in words, when the card's price is for something else (Chicago 12-16: the
    // arboretum's card prices its night lights, but its grounds are free on Christmas Day) or the card has no price.
    const costOn = (it, iso) => {
      const own = iso === xmas ? it.dec25_cost : it.dec24_cost;
      if (own) return ` ${e(own)}.`;
      const ev = stepped(city.events.find((x) => x.id === it.id), iso);
      if (it.day_price) return fresh(ev, today) ? ` ${e(it.day_price).replace(/(?:From )?≈ \$[\d,]+ for 4/, (m) => `<span class="holiday-nowrap">${m}</span>`)}.` : "";
      return ev.free ? " Free." : ev.free_with ? ` ${e(ev.free_with)}${paidCard(ev, today) && paidCard(ev, iso) ? `; 4 rentals <span class="holiday-nowrap">${range(ev)}</span>` : ""}.` : paidCard(ev, today) && paidCard(ev, iso) ? (it.day_note && ev.table_cost_note ? ` <span class="holiday-nowrap">${range(ev)} for&nbsp;4</span> (${e(ev.table_cost_note)}).` : ` <span class="holiday-nowrap">${range(ev)} for&nbsp;4.</span>`) : !soldOut(ev, iso) && outsidePrice(ev, today) && outsidePrice(ev, iso) ? ` ${e(outsidePrice(ev, today)).replace(/^[a-z]/, (c) => c.toUpperCase()).replace("≈ $", "≈&nbsp;$")}.` : "";
    };
    // Design P2 (NYC 12-16, all cities 12-17): the price or "Free" in each line is bold, and lines get list spacing.
    const boldCost = (html) => {
      const own = html.replace(/<span class="holiday-nowrap">[^]*?<\/span>|^ Free\b/, (m) => (m === " Free" ? " <strong>Free</strong>" : `<strong>${m}</strong>`));
      // An outside price is bold too; its source stays named right after it (persona P2, 12-17).
      return own === html ? html.replace(/(?:(?:From|Up to) )?≈(?: |&nbsp;)\$[\d,]+(?: to \$[\d,]+)? (?:for(?: |&nbsp;)4|a car)/, "<strong>$&</strong>") : own;
    };
    // dec24_pick, dec25_pick: our under-6 pick for that day, labelled; list it first in the items.
    const pickLabel = (it, iso) => ((iso === xmas ? it.dec25_pick : it.dec24_pick) ? "<strong>Our pick for under 6:</strong> " : "");
    const dayLine = (it, iso, text) => `<li>${pickLabel(it, iso)}${shortLink(it)}: ${`${e(end(text(it) ?? "open"))}.`.replace(/\*\.$/, "*")}${boldCost(costOn(it, iso))}</li>`;
    // cost_groups (design P2, New York 12-19): for a long day, free outings first, then paid ones from the lowest price, each with its
    // price at the right and its hours under the name. An outing with no price we can show stays with the free ones only under the
    // "or no ticket listed" heading, and says so in its own line.
    const upperFirst = (v) => v.replace(/^[a-z]/, (c) => c.toUpperCase());
    const costRow = (it, iso, text) => {
      const sold = soldOut(city.events.find((x) => x.id === it.id), today);
      const cost = sold ? "" : boldCost(costOn(it, iso)).trim();
      const [, figure, rest] = cost.match(/^<strong>(?:<span class="holiday-nowrap">)?([^<]*\$[^<]*?)(?:<\/span>)?<\/strong>[,.]?\s*([^]*)$/) ?? [];
      const ev = stepped(city.events.find((x) => x.id === it.id), iso);
      // A day the card's paid outing is free (Morton Arboretum's grounds on Christmas Day, Chicago 12-19) says so in its own day cost.
      const own = iso === xmas ? it.dec25_cost : it.dec24_cost;
      const freeDay = own === "Free";
      const isFree = freeDay || ev.free || ev.free_with || ev.cost_label?.startsWith("Free");
      const when = `${upperFirst(e(end(text(it) ?? "open")))}.`.replace(/(\.?)\*\.$/, ".*").replace(/(\d) ([ap]\.m\.)/g, "$1&nbsp;$2");
      const note = sold ? "" : figure ? (/^\(.*\)\.?$/.test(rest) ? rest.replace(/^\((.*)\)\.?$/, "$1.") : rest ? `Price ${rest}` : "") : ev.free || freeDay || (isFree && ev.cost_label && /\bfree\b/i.test(when)) ? "" : cost.replace(/<\/?strong>/g, "") || (block.show_check ? "" : `${e(ev.cost_label ?? "Check the price live")}.`);
      const right = sold ? "Sold out" : figure ? figure.replace(/(?: |&nbsp;)for(?: |&nbsp;)4\.?$/, "") : ev.free || freeDay ? "Free" : block.show_check ? (isFree ? "Free entry" : "Check live") : "";
      const plainLength = (html) => html.replace(/<[^>]+>/g, "").replace(/&[a-z#0-9]+;/g, " ").length;
      return { name: it.short, pick: Boolean(pickLabel(it, iso)), chars: plainLength(`${when} ${note}`), low: figure ? Number(figure.match(/\$([\d,]+)/)[1].replace(",", "")) : Infinity, paid: Boolean(figure) || !(isFree || ev.cost_label === "No ticket listed"),
        html: `<li><span>${pickLabel(it, iso)}${shortLink(it)}</span> ${right ? `<strong class="holiday-day-cost">${right}</strong> ` : ""}<span class="holiday-day-when">${when}${note ? ` ${upperFirst(note)}` : ""}</span></li>` };
    };
    // Desktop columns (design P2, 12-19): a clearly longer paid list splits in two beside the free one (holiday-day-split), and the
    // "Not on" line (off) sits under whichever column is at least four lines shorter. On phones everything stacks with "Not on" last.
    const costGroups = (list, iso, text, off = "") => {
      const rows = list.map((it) => costRow(it, iso, text));
      const group = (name, part, tail = "") => (part.length ? `<div><h4>${name}</h4><ul class="holiday-day-rows">${part.map((x) => x.html).join("")}</ul>${tail}</div>` : "");
      const noTicket = list.some((it) => open.get(it.id).cost_label === "No ticket listed");
      const free = rows.filter((x) => !x.paid);
      const allPaid = rows.filter((x) => x.paid).sort((a, b) => (a.low === b.low ? 0 : a.low - b.low));
      // paid_fold (design P2, Orlando 12-21): past that many paid rows the dearer ones fold under one line that names them, so a long
      // day stays near two phone screens. The pick never folds, and a fold of one row is not worth a click.
      const cut = block.paid_fold && allPaid.length > block.paid_fold + 1 ? block.paid_fold : Infinity;
      const paid = allPaid.filter((x, i) => i < cut || x.pick);
      const folded = allPaid.filter((x) => !paid.includes(x));
      const priced = folded.filter((x) => x.low !== Infinity);
      const foldLine = folded.length ? `<details class="holiday-news-more holiday-day-fold"><summary>${folded.length} more${priced.length ? `, from ≈&nbsp;$${priced[0].low.toLocaleString("en-US")} for&nbsp;4` : ""}: ${folded.map((x) => e(x.name)).join(", ")}</summary><ul class="holiday-day-rows">${folded.map((x) => x.html).join("")}</ul></details>` : "";
      // About how many lines each list takes in a half-width column: the name, then its hours and notes.
      const lines = (part) => part.reduce((n, x) => n + 1 + Math.ceil(x.chars / 58), 0);
      const gap = free.length && paid.length ? lines(paid) - lines(free) : 0;
      const layout = gap > 0 && paid.length >= 3 && lines(paid) >= lines(free) * 1.6 ? " holiday-day-split" : gap >= 4 ? " holiday-day-short-free" : gap <= -4 ? " holiday-day-short-paid" : "";
      return `<div class="holiday-day-groups${layout}">${group(noTicket ? "Free or no ticket listed" : "Free", free)}${group("Tickets for 4, lowest first", paid, foldLine)}${off}</div>`;
    };
    const dayList = (list, iso, text, off) => (block.cost_groups ? costGroups(list, iso, text, off) : `<ul class="holiday-picks">${list.map((it) => dayLine(it, iso, text)).join("")}</ul>`);
    // dec24_check (opt-in, persona P2, Chicago 12-16): outings without posted Christmas Eve hours get their own list under the firm ones.
    // day_lead: one plain line on top of the Christmas Day card.
    const dayCard = (name, iso, on, off, text, offText) => {
      const check = iso === eve ? on.filter((it) => it.dec24_check) : [];
      const offLine = off.length ? `
            <p class="holiday-day-off"><strong>Not on:</strong> ${off.map(offText).join("; ")}.</p>` : "";
      const offIn = block.cost_groups ? offLine : "";
      return `
          <div class="holiday-card"><h3>${name}, ${e(day(iso))}</h3>${iso === xmas && block.day_lead ? `
            <p>${e(block.day_lead)}</p>` : ""}${iso === xmas && openOn(city, today) && city.christmas_open.box_label ? `
            <p>If it rains: <a href="#christmas-open">${city.christmas_open.items.length} ${e(city.christmas_open.box_label)} open</a>, ${city.christmas_open.items[0].free ? "one of them free" : `from ≈&nbsp;$${openSum(city.christmas_open.items[0])} for&nbsp;4`}.</p>` : ""}${block.cost_groups && block.regular_note && on.some((it) => /\*/.test(text(it) ?? "")) ? `
            <p class="holiday-note">${e(block.regular_note)}</p>` : ""}
            ${dayList(on.filter((it) => !check.includes(it)), iso, text, check.length ? "" : offIn)}${check.length ? `
            <p><strong>No hours posted, so check first:</strong></p>
            ${dayList(check, iso, text, offIn)}` : ""}${block.cost_groups ? "" : offLine}</div>`;
    };
    // An outing with a Christmas Eve line above lacks only its Christmas Day hours (DC 12-15: the ballet, Enchant).
    // Then the two gaps are list lines, not one long grey note (design P2).
    const noHours = running.filter((ev) => !eveListed.has(ev.id));
    const dayOnly = running.filter((ev) => eveListed.has(ev.id));
    // unread_label (integrity P2, Orlando 12-15): when our reads failed (calendars that didn't load), say so instead of "No holiday hours posted".
    // cost_groups: free outings without holiday hours stay visible (persona P2: Dyker Heights), the paid ones fold.
    const foldNoHours = Boolean(block.cost_groups) && noHours.length > 3;
    const gapFree = foldNoHours ? noHours.filter((ev) => ev.free) : [];
    const gapRest = noHours.filter((ev) => !gapFree.includes(ev));
    const gapList = !foldNoHours && (dayOnly.length > 0 || Boolean(block.unread_label && noHours.length));
    const notes = `${gapList ? `        <ul class="holiday-picks">
          ${block.by_day_note ? `<li>${e(dated(block.by_day_note, today))}</li>` : ""}${noHours.length ? `<li><strong>${e(block.unread_label ?? "No holiday hours posted")}:</strong> ${noHours.map(unknownLink).join(", ")}</li>` : ""}${dayOnly.length ? `<li><strong>No Christmas Day hours posted:</strong> ${dayOnly.map(unknownLink).join(", ")}</li>` : ""}
        </ul>
` : ""}${foldNoHours ? `${gapFree.length ? `        <p class="holiday-days-gap"><strong>Free, but no holiday hours posted:</strong> ${gapFree.map(unknownLink).join(", ")}.</p>
` : ""}${dayOnly.length ? `        <p class="holiday-days-gap"><strong>No Christmas Day hours posted:</strong> ${dayOnly.map(unknownLink).join(", ")}.</p>
` : ""}        <details class="holiday-news-more"><summary>${block.unread_label ? `${gapRest.length} more outings: ${e(block.unread_label.replace(/^We /, "we "))}` : `${gapRest.length} more outings in season post no holiday hours`}</summary><ul class="holiday-picks">${gapRest.map((ev) => `<li>${unknownLink(ev)}</li>`).join("")}</ul></details>
` : ""}        <p class="holiday-note">${!gapList && block.by_day_note ? `${e(dated(block.by_day_note, today))} ` : ""}${!gapList && noHours.length && !foldNoHours ? `${e(block.no_hours_label ?? "No holiday hours posted")}: ${noHours.map(unknownLink).join(", ")}. ` : ""}${block.hours_source ? e(block.hours_source) : "From the organizers' pages"}, read ${readSpan}; costs are estimates from each card${[...eveItems, ...openDay].some((it) => outsidePrice(open.get(it.id), today)) ? ", some from news sites or guides, as named" : ""}.${block.regular_note && !block.cost_groups ? ` ${e(block.regular_note)}` : ""} Holiday hours change, so check the day before.</p>
`;
    // The two day cards fill the width on desktop (design P2, 12-17). The notes sit under the Christmas Day card when the
    // Christmas Eve list is clearly longer, and beside it once Christmas Eve has passed, so no column is left empty.
    const eveCard = today <= eve ? dayCard("Christmas Eve", eve, eveItems, eveClosed, (it) => it.dec24, namedEve) : "";
    const xmasCard = dayCard("Christmas Day", xmas, openDay, closedDay, (it) => it.dec25_note, named);
    // cost_groups: each day card is full width with its free and paid lists side by side, so the notes go below both.
    const aside = !block.cost_groups && (!eveCard || eveItems.length >= openDay.length + 3);
    return `      <section class="container page-section" aria-labelledby="holiday-xmas-title">
        <h2 id="holiday-xmas-title">${today <= eve ? `What's open Christmas Eve and Christmas Day ${xmas.slice(0, 4)}` : `What's open Christmas Day ${xmas.slice(0, 4)}`}</h2>
${plan}        <div class="holiday-cards holiday-days${block.cost_groups ? " holiday-days-wide" : ""}">${eveCard}${aside && eveCard ? `
          <div class="holiday-days-side">${xmasCard}
${notes}          </div>` : xmasCard}${aside && !eveCard ? `
          <div class="holiday-days-side">
${notes}          </div>` : ""}
        </div>
${aside ? "" : notes}      </section>
`;
  }
  return `      <section class="container page-section" aria-labelledby="holiday-xmas-title">
        <h2 id="holiday-xmas-title">${today <= eve ? `Open on Christmas Eve and Christmas Day ${xmas.slice(0, 4)}?` : `Open on Christmas Day ${xmas.slice(0, 4)}?`}</h2>
        <ul class="holiday-picks">
          ${eveItems.length > 3 ? `<li><strong>Christmas Eve, ${e(day(eve))}:</strong><ul>${eveItems.map((it) => `<li>${shortLink(it)}: ${e(it.dec24)}</li>`).join("")}</ul></li>` : eveItems.length ? `<li><strong>Christmas Eve, ${e(day(eve))}:</strong> ${end(eveItems.map((it) => `${shortLink(it)}: ${e(it.dec24)}`).join("; "))}.</li>` : ""}${eveClosed.length ? `
          <li><strong>Closed ${e(day(eve))}:</strong> ${eveClosed.map(namedEve).join("; ")}.</li>` : ""}
          ${openDay.length > 1 ? `<li><strong>Open ${e(day(xmas))}:</strong><ul>${openDay.map((it) => `<li>${shortLink(it)}${it.dec25_note ? `: ${e(it.dec25_note)}` : ""}</li>`).join("")}</ul></li>` : openDay.length ? `<li><strong>Open ${e(day(xmas))}:</strong> ${openDay.map(named).join("; ")}.</li>` : ""}
          ${noneOpen ? `<li><strong>Christmas Day, ${e(day(xmas))}:</strong> nothing on this page is confirmed open.</li>
          ` : ""}${closedDay.length ? `<li><strong>Closed ${e(day(xmas))}:</strong> ${closedDay.map(named).join("; ")}.</li>` : ""}${inline ? `
          <li><strong>Might be open ${eveToo ? `${e(day(eve))} and ` : ""}${e(day(xmas))}, check first:</strong> ${running.map((ev) => `<a href="#${e(ev.id)}">${e(block.unknown_short?.[ev.id] ?? ev.name)}</a>`).join("; ")} (no Christmas ${eveToo ? "Eve or Day " : ""}hours posted).</li>` : ""}
        </ul>${running.length && !inline ? `
        <details class="holiday-news-more"><summary>${unknownLabel} hours not posted${unknownTail}: ${running.length === 1 ? "1 outing" : `${running.length} outings`} in season then</summary><p class="holiday-note">Some run on select dates only. Their cards show dates and regular hours where posted; check before you go.</p><ul class="holiday-picks">${running.map((ev) => `<li>${unknownLink(ev)}</li>`).join("")}</ul></details>` : ""}
        <p class="holiday-note">From the organizers' pages as we read them, ${readSpan}; each card shows its sources.${items.some((it) => /regular hours/.test(`${it.dec24 ?? ""} ${it.dec25_note ?? ""}`)) ? " “Regular hours” means the page listed no change for that day when we read it." : ""} Holiday hours change, so check the day before.</p>
      </section>
`;
}

// new_years (G16 calendar row 10, 12-16): one dated New Year's Eve table per city, earliest countdown or fireworks first. A row either
// links its card (id) or the organizer's page (url); card_cost takes the card's own figure for Dec 31 while that price is fresh.
// A tip with until leaves after that day; sources_note (a read-date exception) folds a long source list.
// Leaves after Dec 31. Until Christmas Day it follows the Christmas Eve/Day section; from Dec 26 it leads the page.
export function validateNewYears(city) {
  const b = city.new_years;
  if (!b) return [];
  const errors = [];
  if (!ISO.test(b.until ?? "") || b.until.slice(5) !== "12-31") errors.push("new_years: until must be an ISO Dec 31");
  if (!ISO.test(b.read ?? "") || ageDays(b.read, b.until) > MAX_PRICE_AGE_DAYS) errors.push("new_years: read must be a date within the price-age limit of Dec 31");
  if (!b.answer || !b.items?.length || !b.sources?.length) errors.push("new_years: needs answer, items and sources");
  if ((b.tips ?? []).some((t) => t.until && !ISO.test(t.until))) errors.push("new_years: a tip's until must be an ISO date");
  for (const it of b.items ?? []) {
    if (Boolean(it.id) === Boolean(it.url)) errors.push(`new_years ${it.name}: needs a card id or an organizer url`);
    if (it.id && !city.events.some((ev) => ev.id === it.id)) errors.push(`new_years: unknown ${it.id}`);
    if (it.url && !b.sources.some((src) => src.url === it.url)) errors.push(`new_years ${it.name}: url must be one of the sources`);
    if (!it.when || Boolean(it.cost) === Boolean(it.card_cost) || (it.card_cost && !it.id)) errors.push(`new_years ${it.name}: needs when and one of cost or card_cost (with a card id)`);
  }
  return errors;
}
const newYearsOn = (city, today) => Boolean(city.new_years && today <= city.new_years.until);
function newYearsSection(city, events, today) {
  if (!newYearsOn(city, today)) return "";
  const b = city.new_years;
  const items = b.items.filter((it) => !it.id || events.some((ev) => ev.id === it.id));
  const cost = (it) => {
    if (it.cost) return e(it.cost);
    const ev = stepped(city.events.find((x) => x.id === it.id), b.until);
    return paidCard(ev, today) && paidCard(ev, b.until) ? range(ev) : "Check live";
  };
  return `      <section class="container page-section" aria-labelledby="new-years-eve">
        <h2 id="new-years-eve">New Year&#39;s Eve with kids in ${e(city.place)}, ${weekday(b.until)} ${short(b.until)}</h2>
        <div class="holiday-table-wrap">
          <table class="holiday-table holiday-table-city">
            <caption><span>Earliest celebration first. Cost for 4 (${e(city.party)}) is an estimate.${b.caption_note ? ` ${e(b.caption_note)}` : ""}</span></caption>
            <thead><tr><th scope="col">Where</th><th scope="col">Time</th><th scope="col">Cost for 4</th></tr></thead>
            <tbody>
${items.map((it) => `              <tr><th scope="row"><a href="${e(it.id ? `#${it.id}` : it.url)}">${e(it.name)}</a><small>${e(it.place)}</small><small class="holiday-when-inline"><strong>${e(it.when)}</strong></small></th><td class="holiday-when">${e(it.when)}</td><td class="holiday-cost"><span class="holiday-nowrap">${cost(it)}</span>${it.note ? `<small>${e(it.note).replaceAll("≈ $", "≈&nbsp;$")}</small>` : ""}</td></tr>`).join("\n")}
            </tbody>
          </table>
        </div>
        <ul class="holiday-picks">${b.tips.filter((t) => !t.until || today <= t.until).map((t) => `<li><strong>${e(t.label)}:</strong> ${e(t.text).replaceAll("≈ $", "≈&nbsp;$")}</li>`).join("")}</ul>
${b.sources_note ? `        <p class="holiday-note">Read ${short(b.read)}; ${e(b.sources_note)}. Times can change, so check the day before.</p>
        <details class="holiday-news-more"><summary>All ${b.sources.length} sources</summary><p class="holiday-note">${b.sources.map((src) => `<a href="${e(src.url)}">${e(src.label)}</a>`).join(", ")}</p></details>` : `        <p class="holiday-note">Read ${short(b.read)}: ${b.sources.map((src) => `<a href="${e(src.url)}">${e(src.label)}</a>`).join(", ")}. Times can change, so check the day before.</p>`}
      </section>
`;
}

// christmas_open (trend flag t-b793276f0d, New York 12-20): year-round zoos and museums open on Christmas Day, with no card of their own,
// lowest cost for 4 first. Each cost is computed from the adult and child prices shown in the row (high: a second, peak price pair).
// Leaves after Dec 25. kids (Orlando 12-20): the two kids' own prices when they differ (the 4-year-old free), with child_ages saying who pays;
// box_label: the answer box's words for these places (default "zoos and museums"). Chicago 12-20: free: true is a place with no charge
// (no prices in the row); from: true marks lowest posted prices; under_note: what the * means, under the table; box_note: the answer box's words for a free rain pick; high with kids: the second price for everyone who pays; a child price other than the adult's is named in child_ages.
export function validateChristmasOpen(city) {
  const b = city.christmas_open;
  if (!b) return [];
  const errors = [];
  if (!ISO.test(b.until ?? "") || b.until.slice(5) !== "12-25") errors.push("christmas_open: until must be an ISO Dec 25");
  if (!ISO.test(b.read ?? "") || b.read > (b.until ?? "") || ageDays(b.read, b.until) > MAX_PRICE_AGE_DAYS) errors.push("christmas_open: read must be a date within the price-age limit of Dec 25");
  if (b.rain_pick && !rainPick(city)) errors.push("christmas_open: rain_pick is not a place in the table");
  if (!b.title || !b.items?.length || !b.tips?.length || !b.sources?.length) errors.push("christmas_open: needs title, items, tips and sources");
  for (const t of b.tips ?? []) if (t.url && !(t.link && t.text.includes(t.link))) errors.push(`christmas_open tip ${t.label}: link must be words in its text`);
  for (const [i, it] of (b.items ?? []).entries()) {
    if (!it.name || !it.place || !it.when || !it.child_ages || !(it.free ? it.adult === undefined && it.child === undefined && !it.kids && !it.high : it.adult > 0) || !(it.free || (it.kids ? it.kids.length === 2 && it.child === undefined && it.kids.every((x) => x === 0 || x === it.adult || it.child_ages.includes(`$${x}`)) : it.child >= 0))) errors.push(`christmas_open ${it.name}: needs name, place, when, child_ages, adult and child prices`);
    if (i && openSum(it) < openSum(b.items[i - 1])) errors.push(`christmas_open ${it.name}: rows run lowest cost first`);
    if (it.high && !(it.high.length === 2 && it.high[0] >= it.adult && (it.kids ? it.kids.every((x) => x === 0 || x === it.adult) && it.high[1] === it.high[0] : it.high[1] >= it.child))) errors.push(`christmas_open ${it.name}: high is the peak adult and child price`);
    if (!(b.sources ?? []).some((src) => src.url === it.url)) errors.push(`christmas_open ${it.name}: url must be one of the sources`);
  }
  return errors;
}
const openSum = (it) => it.free ? 0 : Math.round(2 * it.adult + (it.kids ? it.kids[0] + it.kids[1] : 2 * it.child));
const openHigh = (it) => Math.round(2 * it.high[0] + (it.kids ? it.kids.filter((x) => x > 0).length : 2) * it.high[1]);
// rain_pick: the indoor place the answer box names for a wet Christmas Day (persona P2, New York 12-20); its cost is the table's own.
const rainPick = (city) => city.christmas_open?.items.find((it) => it.name === city.christmas_open.rain_pick);
const openOn = (city, today) => Boolean(city.christmas_open && today <= city.christmas_open.until);
function christmasOpenSection(city, today) {
  if (!openOn(city, today)) return "";
  const b = city.christmas_open;
  const usd = (n) => `$${Number.isInteger(n) ? n : n.toFixed(2)}`;
  const cost = (it) => it.free ? "Free" : `${it.from ? "From " : ""}≈ $${openSum(it)}${it.high ? ` to $${openHigh(it)}` : ""}`;
  const price = (it) => it.free ? it.child_ages : `${usd(it.adult)}${it.high ? ` to ${usd(it.high[0])}` : ""} ${it.kids ? it.kids.every((x) => x === 0 || x === it.adult) ? "each" : "adult" : "adult"}; ${it.child ? `${usd(it.child)}${it.high ? ` to ${usd(it.high[1])}` : ""} ${it.child_ages}` : it.kids ? it.child_ages : `${it.child_ages} free`}${it.note ? `. ${it.note}` : ""}`;
  const text = (v) => e(v).replaceAll("≈ $", "≈&nbsp;$").replace(/(\d) ([ap]\.m\.)/g, "$1&nbsp;$2");
  return `      <section class="container page-section" aria-labelledby="christmas-open">
        <h2 id="christmas-open">${e(b.title)}, ${weekday(b.until)} ${short(b.until)}</h2>
        <div class="holiday-table-wrap">
          <table class="holiday-table holiday-table-city">
            <caption><span>Lowest cost first. Tickets for 4 (${e(b.party ?? city.party)}) are our estimates from posted prices; tax and fees may be added.${b.caption_note ? ` ${text(b.caption_note)}` : ""}</span></caption>
            <thead><tr><th scope="col">Where</th><th scope="col">Time</th><th scope="col">Tickets for 4</th></tr></thead>
            <tbody>
${b.items.map((it) => `              <tr><th scope="row"><a href="${e(it.url)}">${e(it.name)}</a><small>${e(it.place)}</small><small class="holiday-when-inline"><strong>${text(it.when)}</strong></small></th><td class="holiday-when">${text(it.when)}</td><td class="holiday-cost"><span class="holiday-nowrap">${cost(it)}</span><small>${text(price(it))}</small></td></tr>`).join("\n")}
            </tbody>
          </table>
        </div>
${b.under_note ? `        <p class="holiday-note">${text(b.under_note)}</p>
` : ""}        <ul class="holiday-picks">${b.tips.map((t) => `<li><strong>${e(t.label)}:</strong> ${t.url ? text(t.text).replace(text(t.link), `<a href="${e(t.url)}">${text(t.link)}</a>`) : text(t.text)}</li>`).join("")}</ul>
        <p class="holiday-note">Read ${e(b.read_label ?? short(b.read))} ${e(b.sources_note)}. Check the day before.</p>
        <details class="holiday-news-more"><summary>All ${b.sources.length} sources</summary><p class="holiday-note">${b.sources.map((src) => `<a href="${e(src.url)}">${e(src.label)}</a>`).join(", ")}.</p></details>
      </section>
`;
}

// christmas_dinner (G16 trend flag, 12-17): where a family can eat on Christmas Day, lowest posted cost for 4 first. Every row is an
// observed posted price, never a guess (low_note, high_note: a caveat on the lowest or highest price, shown in the answer box; caption_except: a row whose price has another basis); the note or the tips say so when a price comes only from a third party. Leaves after Dec 25.
// tax_rate + tip_rate (Las Vegas, 12-18): each row also shows the total with tax and tip; phone: a tap-to-call number in the row;
// own_bullet: the answer box gives the restaurants their own line; count_label: its wording when a place hasn't posted its hours;
// a tip with more: true folds under more_label; sources_note: the long source list folds under "Read <date>, <note>".
export function validateChristmasDinner(city) {
  const b = city.christmas_dinner;
  if (!b) return [];
  const errors = [];
  if (!ISO.test(b.until ?? "") || b.until.slice(5) !== "12-25") errors.push("christmas_dinner: until must be an ISO Dec 25");
  if (!ISO.test(b.read ?? "") || b.read > (b.until ?? "") || ageDays(b.read, b.until) > MAX_PRICE_AGE_DAYS) errors.push("christmas_dinner: read must be a date within the price-age limit of Dec 25");
  if (!b.items?.length || !b.tips?.length || !b.sources?.length) errors.push("christmas_dinner: needs items, tips and sources");
  let last = 0;
  for (const it of b.items ?? []) {
    if (!it.name || !it.place || !it.when || !it.note || !(it.cost > 0)) errors.push(`christmas_dinner ${it.name}: needs name, place, when, note and a cost`);
    if (it.cost < last) errors.push(`christmas_dinner ${it.name}: rows run lowest cost first`);
    last = it.cost;
    const posted = (String(it.note).match(/\$\d+(?:\.\d+)?/g) ?? []).map((x) => Number(x.slice(1)));
    // kids: one price per child when the two pay differently (Fogo de Chão: 6 and under free, 7 to 12 half price).
    const sum = dinnerSum(it);
    if (it.kids && (it.kids.length !== 2 || it.kids.some((x) => x > 0 && !posted.includes(x)))) errors.push(`christmas_dinner ${it.name}: both kids' prices must be in its note`);
    if (Math.round(sum) !== it.cost) errors.push(`christmas_dinner ${it.name}: cost must add up from the prices in its note`);
    if (it.kids?.includes(0) && !/free/i.test(it.note)) errors.push(`christmas_dinner ${it.name}: a free child must be named in its note`);
    if (it.phone && it.phone.replace(/\D/g, "").length !== 10) errors.push(`christmas_dinner ${it.name}: phone needs 10 digits`);
    if (!(b.sources ?? []).some((src) => src.url === it.url)) errors.push(`christmas_dinner ${it.name}: url must be one of the sources`);
  }
  if ((b.tax_rate == null) !== (b.tip_rate == null) || b.tax_rate > 0.2 || b.tip_rate > 0.3) errors.push("christmas_dinner: tax_rate and tip_rate go together, as fractions");
  if (b.lead_all_in && b.tax_rate == null) errors.push("christmas_dinner: lead_all_in needs tax_rate and tip_rate");
  const extra = (b.items ?? []).filter((it) => ["fee_rate", "tax_rate", "service_rate"].some((k) => it[k] != null) || it.tax_tip_included);
  if (extra.length && (!b.lead_all_in || !b.fee_note)) errors.push("christmas_dinner: a row with its own fee, tax or service rate, or with tax_tip_included, needs lead_all_in and a fee_note");
  if (extra.some((it) => it.fee_rate != null && (it.tax_tip_included || !(it.fee_rate > 0 && it.fee_rate <= 0.3)))) errors.push("christmas_dinner: fee_rate is a fraction, and never on a row that includes tax and tip");
  if (extra.some((it) => ["tax_rate", "service_rate"].some((k) => it[k] != null && (it.tax_tip_included || !(it[k] > 0 && it[k] <= 0.3))) || (it.service_rate != null && it.fee_rate != null))) errors.push("christmas_dinner: a row's tax_rate and service_rate are fractions, never on a row that includes tax and tip, and a service charge replaces the tip");
  if (b.lead_all_in && b.tax_rate != null && (b.items ?? []).some((it, i, a) => i && dinnerAllIn(b, it) < dinnerAllIn(b, a[i - 1]))) errors.push("christmas_dinner: rows run lowest total first");
  if ((b.tips ?? []).some((t) => t.more) !== Boolean(b.more_label)) errors.push("christmas_dinner: more_label names the folded tips");
  return errors;
}
// The exact sum behind a row's rounded cost, so tax and tip are added before rounding.
const dinnerSum = (it) => {
  const posted = (String(it.note).match(/\$\d+(?:\.\d+)?/g) ?? []).map((x) => Number(x.slice(1)));
  return it.kids ? 2 * posted[0] + it.kids.reduce((n, x) => n + x, 0) : /each if all 4/.test(it.note) ? 4 * posted[0] : 2 * posted[0] + 2 * posted[1];
};
// fee_rate (DC, Boston, 12-18): the place's own surcharge on the check, itself taxed, never tipped on. tax_tip_included: the posted price is the whole bill.
// tax_rate on a row (Chicago, 12-18): its area's own rate. service_rate (Orlando hotels, Miru): the place's posted service charge, which replaces the tip; counted untaxed.
const dinnerAllIn = (b, it) => Math.round(dinnerSum(it) * (it.tax_tip_included ? 1 : (1 + (it.fee_rate ?? 0)) * (1 + (it.tax_rate ?? b.tax_rate)) + (it.service_rate ?? b.tip_rate)));
const dinnerShown = (b, i) => b.tax_rate == null ? b.items.at(i).cost : dinnerAllIn(b, b.items.at(i));
const dinnerOn = (city, today) => Boolean(city.christmas_dinner && today <= city.christmas_dinner.until);
function christmasDinnerSection(city, today) {
  if (!dinnerOn(city, today)) return "";
  const b = city.christmas_dinner;
  const tip = (t) => `<li><strong>${e(t.label)}:</strong> ${e(t.text).replaceAll("≈ $", "≈&nbsp;$")}</li>`;
  const allIn = (it) => b.tax_rate == null ? "" : `<small class="holiday-nowrap"><strong>≈ $${dinnerAllIn(b, it)} with tax and tip</strong></small>`;
  // lead_all_in: the total a family pays is the big figure, the posted price the small one (design and persona P2, 12-18).
  const figure = (it) => b.lead_all_in ? `<span class="holiday-nowrap">≈ $${dinnerAllIn(b, it)}</span><small class="holiday-nowrap"><strong>${it.tax_tip_included ? "tax and tip included" : it.service_rate ? "with tax and service" : it.fee_rate ? "with tax, tip and fee" : "with tax and tip"}</strong></small>${it.tax_tip_included ? "" : `<small class="holiday-nowrap">≈ $${it.cost} before</small>`}` : `<span class="holiday-nowrap">≈ $${it.cost}</span>${allIn(it)}`;
  const phone = (it) => it.phone ? `<small><a class="holiday-nowrap" href="tel:+1${it.phone.replace(/\D/g, "")}" aria-label="Call ${e(it.name)}, ${e(it.phone)}">${e(it.phone)}</a></small>` : "";
  const sources = b.sources.map((src) => `<a href="${e(src.url)}">${e(src.label)}</a>`).join(", ");
  const more = b.tips.filter((t) => t.more);
  return `      <section class="container page-section" aria-labelledby="christmas-dinner">
        <h2 id="christmas-dinner">Where to eat on Christmas Day with kids, ${weekday(b.until)} ${short(b.until)}</h2>
        <div class="holiday-table-wrap">
          <table class="holiday-table holiday-table-city">
            <caption><span>${b.tax_rate == null ? `A short list we chose by price, hours and area, lowest cost first; others are open too. Cost for 4 (${e(b.party ?? city.party)}) is our estimate from posted prices, before tax, service and drinks${b.caption_except ? `, except ${e(b.caption_except)}` : ""}.` : `Our short list, lowest cost first; others are open too. Estimates for ${e(b.party ?? city.party)}, before drinks: ${b.lead_all_in ? "posted prices" : "posted prices, then"} with ${+(b.tax_rate * 100).toFixed(3)}% sales tax and a ${Math.round(b.tip_rate * 100)}% tip.${b.fee_note ? ` ${e(b.fee_note)}.` : ""}`}</span></caption>
            <thead><tr><th scope="col">Where</th><th scope="col">Time</th><th scope="col">Cost for 4</th></tr></thead>
            <tbody>
${b.items.map((it) => `              <tr><th scope="row"><a href="${e(it.url)}">${e(it.name)}</a><small>${e(it.place)}</small><small class="holiday-when-inline"><strong>${e(it.when)}</strong></small>${phone(it)}</th><td class="holiday-when">${e(it.when)}</td><td class="holiday-cost">${figure(it)}<small>${e(it.note).replaceAll("≈ $", "≈&nbsp;$")}</small></td></tr>`).join("\n")}
            </tbody>
          </table>
        </div>
        <ul class="holiday-picks">${b.tips.filter((t) => !t.more).map(tip).join("")}</ul>${more.length ? `
        <details class="holiday-news-more"><summary>${e(b.more_label).replaceAll("≈ $", "≈&nbsp;$")}</summary><ul class="holiday-picks">${more.map(tip).join("")}</ul></details>` : ""}
${b.sources_note ? `        <p class="holiday-note">Read ${short(b.read)} ${e(b.sources_note)}. We haven't eaten at these places.</p>
        <details class="holiday-news-more"><summary>All ${b.sources.length} sources</summary><p class="holiday-note">${sources}.</p></details>` : `        <p class="holiday-note">Read ${short(b.read)}: ${sources}. We haven't eaten at these places.</p>`}
      </section>
`;
}

// A highlight runs to its until date, and from its optional from date (NYC: the Christmas Day line, Dec 15-25).
// {cost:id}, {cost:a+b} (a sum) or {cost:id@2026-12-26} (the price step on that day) in a highlight note or pick: the card's own
// price for 4, so a pick never shows a figure its card has already hidden. Every card named must still have a fresh price.
const COST_TOKEN = /\{cost:([a-z0-9+-]+)(?:@(\d{4}-\d{2}-\d{2}))?\}/g;
const withCosts = (text, city, today) => String(text ?? "").replace(COST_TOKEN, (_, ids, on) => {
  const list = ids.split("+").map((id) => stepped(city.events.find((ev) => ev.id === id), on ?? today));
  if (!list.every((ev) => paidCard(ev, today))) return "check live for prices";
  return `${range({ cost_low: sumOf(list, "cost_low"), cost_high: sumOf(list, "cost_high"), cost_from: list.some((ev) => ev.cost_from) }).replace("From", "from")} for 4`.replaceAll(" ", "\u00a0");
});
// {meal:Sinigual} or {meal:Sinigual+card-id}: a Christmas dinner place's total with tax and tip, plus any card's ticket price, so a
// day plan's total cannot drift from the dinner table (New York 12-19).
const MEAL_TOKEN = /\{meal:([A-Za-z0-9 ]+)((?:\+[a-z0-9-]+)*)(?:@(\d{4}-\d{2}-\d{2}))?\}/g;
const dinnerNamed = (city, name) => city.christmas_dinner?.items.find((it) => it.name.startsWith(name));
const withMeals = (text, city, today) => text.replace(MEAL_TOKEN, (_, name, ids, on) => {
  const list = ids.split("+").filter(Boolean).map((id) => stepped(city.events.find((ev) => ev.id === id), on ?? today)); // @date as in COST_TOKEN
  if (!dinnerOn(city, today) || !list.every((ev) => paidCard(ev, today))) return "check live for prices";
  const meal = dinnerAllIn(city.christmas_dinner, dinnerNamed(city, name));
  return `${range({ cost_low: meal + sumOf(list, "cost_low"), cost_high: meal + sumOf(list, "cost_high"), cost_from: list.some((ev) => ev.cost_from) }).replace("From", "from")} for 4`.replaceAll(" ", "\u00a0");
});
const sumOf = (list, key) => list.reduce((n, ev) => n + ev[key], 0);
// {link:id|words}: a second outing named in a highlight or pick links to its card while that card is on the page.
const LINK_TOKEN = /\{link:([a-z0-9-]+)\|([^{}|]+)\}/g;
// {url:https://...|words}: an official page for a place with no card of its own (San Antonio 12-19: the Alamo, the Witte). Query strings allowed (12-26: the NWS point forecast); & arrives escaped as &amp;.
const URL_TOKEN = /\{url:(https:\/\/[a-z0-9./_?=&;-]+)\|([^{}|]+)\}/gi;
const withLinks = (html, byId) => html.replace(LINK_TOKEN, (_, id, words) => (byId(id) ? `<a href="#${id}">${words}</a>` : words)).replace(URL_TOKEN, '<a href="$1">$2</a>');
const highlightOn = (h, today) => today <= h.until && !(h.from && today < h.from);
export function holidayCityPage(slug, data = holidayCitiesData(), today = easternDate()) {
  const city = data.cities[slug];
  const errors = [...validateHolidayCity(city), ...validateChristmasDays(city), ...validateNewYears(city), ...validateChristmasDinner(city), ...validateChristmasOpen(city)];
  if (errors.length) throw new Error(`holiday-cities.json ${slug}: ${errors.join("; ")}`);
  const path = holidayCityPath(slug);
  const url = `https://familytripwise.com/${path}`;
  // cost_label_until: { text, until }: a dated headline price (Universal's Christmas week) that gives way to cost_label after its last day.
  const events = openEvents(city, today).map((ev) => (ev.cost_label_until && today <= ev.cost_label_until.until ? { ...ev, cost_label: ev.cost_label_until.text } : ev));
  const byId = (id) => events.find((ev) => ev.id === id);
  const link = (ev) => `<a href="#${e(ev.id)}">${e(ev.name)}</a>`;
  const free = events.filter((ev) => ev.free);
  // On Christmas Day itself, the answer box and the picks never name an outing closed that day (integrity P2, Boston 12-19).
  const closedToday = new Set(today === city.christmas_days?.until ? city.christmas_days.items.filter((it) => it.dec25 === "closed").map((it) => it.id) : []);
  const freeWith = events.filter((ev) => ev.free_with && !closedToday.has(ev.id));
  const freeEntry = events.filter((ev) => ev.cost_label?.startsWith("Free") && !closedToday.has(ev.id));
  const paid = events.filter((ev) => !ev.free && !ev.free_with && paidCard(ev, today));
  const low = paid.length ? Math.min(...paid.map((ev) => ev.cost_low)) : null;
  const high = paid.length ? Math.max(...paid.map((ev) => ev.cost_high)) : null;
  const unpriced = events.filter((ev) => !ev.free && !ev.free_with && !ev.cost_label && !soldOut(ev, today) && !paidCard(ev, today));
  const count = events.length === 1 ? "1 Outing" : `${events.length}&nbsp;Outings`;
  const place = nb(city.place);
  const anyCost = paid.length > 0;
  // paidMode (persona P1 Boston 12-11): one priced card can't stand for the city's outings, so the title, h1, lead and answer
  // figure switch to costs only from paid_mode_min priced outings (default 1, Boston 2); a lone card shows in a Priced line.
  const paidMode = paid.length >= (city.paid_mode_min ?? 1);
  const sensoryOpen = events.some((ev) => ev.sensory_until && today <= ev.sensory_until);
  // end_unconfirmed: end_on is only our listing window, so never say the event is over.
  const november = events.filter((ev) => !ev.end_unconfirmed && ["10", "11"].includes(ev.end_on.slice(5, 7)));
  // G23 row 1 (seasonal calendar lifecycle): once every outing has ended, the page keeps the season as a dated record (what ran, when,
  // and the ticket cost for 4 as last read) instead of an empty page; no next-season dates until organizers post them.
  const recap = events.length ? null : pastSeason(city);
  const h1 = events.length ? `Christmas in ${place} With Kids: ${count}${paidMode ? " and What They Cost a Family of 4" : ""}` : recap ? `Christmas in ${place} With Kids: What Ran in ${recap.year} and What It Cost` : `Christmas in ${place} With Kids`;
  const lead = !events.length ? (recap ? `The ${recap.year} season is over${recap.maybeOpen.length ? " for most outings" : ""}. Every outing we tracked, its dates and its ticket cost for 4, as we read it. Use it to plan next December.` : "This season's events have ended. We update this page when organizers publish their next dates.")
    : (paidMode ? "Dates, what's free and ticket costs for 2 adults and 2 kids." : "Dates and what's free. Check each organizer's page for current ticket prices.");
  const shownHighlights = new Set(city.answer_free_skip_highlights ? (city.highlights ?? []).filter((h) => highlightOn(h, today)).map((h) => h.id) : []);
  // answer_free_first (city): outings the Free line names first. answer_skip_on (event): days it is closed, so never named then.
  const freeOrder = (ev) => { const i = (city.answer_free_first ?? []).indexOf(ev.id); return i < 0 ? Infinity : i; };
  const freeList = free.filter((ev) => !shownHighlights.has(ev.id) && !closedToday.has(ev.id) && !ev.answer_skip_on?.includes(today)).sort((a, b) => (freeOrder(a) === freeOrder(b) ? 0 : freeOrder(a) - freeOrder(b)));
  // Past 4 bullets (design system) "free with your own skates" joins the Free line, after the outings with dates.
  const answerBullets = (city.highlights ?? []).filter((h) => byId(h.id) && !closedToday.has(h.id) && highlightOn(h, today)).length + (newYearsOn(city, today) ? 1 : 0) + (freeList.length + freeEntry.length ? 1 : 0) + freeWith.length;
  const foldFreeWith = freeWith.length > 0 && freeList.length + freeEntry.length > 0 && answerBullets > 4;
  // Design P2 (DC 12-20, all cities): the line was a block of links on phones, so it names two outings with their dates and links
  // to the table, which lists free outings first and keeps a folded "with your own skates" line. No count: rules for it differ by city.
  // answer_short: the shortest true date for this line only.
  const freeWhen = (ev) => e(dated(ev.answer_short ?? ev.answer_when ?? ev.table_when, today)).replace(/\b(Jan|Feb|Mar|Nov|Dec) (?=\d)/g, "$1&nbsp;") || nb(short(ev.start_on));
  const freeParts = [...freeList.map((ev) => `${link(ev)}, ${freeWhen(ev)}`), ...freeEntry.map((ev) => `${link(ev)} entry`)];
  const freeWithParts = foldFreeWith ? freeWith.map((ev) => `${link(ev)} ${e(ev.free_with.replace(/^Free /, ""))}`) : [];
  const freeAll = freeParts.length + freeWithParts.length;
  const freeShown = freeAll > 3 ? [...freeParts, ...freeWithParts].slice(0, 2) : [...freeParts, ...freeWithParts];
  const freeSummary = `${freeShown.join("; ")}${freeAll > freeShown.length ? `; <a class="holiday-nowrap" href="#holiday-table-title">all free outings</a>` : ""}`;
  // from: a news line may start later (a shrinking date list, persona P2 DC 12-02: no past dates in the line).
  const news = (city.news ?? []).filter((n) => today <= n.until && !(n.from && today < n.from));
  // news_limit (R1 #12): show the first n, the rest open from one line.
  const newsShown = city.news_limit ? news.slice(0, city.news_limit) : news;
  const newsMore = news.slice(newsShown.length);
  const newsItem = (n) => `<li><a href="${e(n.href)}">${e(n.name)}</a>: ${e(n.text)}</li>`;
  // until: a dated pick (for example a holiday weekend) drops itself after that day.
  const copy = (v) => withLinks(e(withMeals(withCosts(dated(v, today), city, today), city, today)), byId);
  // lines: a pick with several separate day ideas is its own full-width block of small cards, not a list nested inside the picks
  // (design P2, 12-18: nested, it left a gap beside it on desktop and indented deeply on phones). A line whose dated text is over leaves.
  // The price in each line is bold; a line with no price bolds its first "free".
  const upper = (html) => html.replace(/^((?:<[^>]+>)*)([a-z])/, (m, tags, c) => tags + c.toUpperCase());
  const boldPrices = (html) => html.replace(/(?:from\s)?≈(?:\s|&nbsp;)\$[\d,]+(?:\sto\s\$[\d,]+)?\sfor(?:\s|&nbsp;)4/gi, '<strong class="holiday-nowrap">$&</strong>');
  // Dated day cards (until) fill their own rows on wide screens, apart from the swaps below them: 5 days sit 3 + 2, 4 days 2 + 2.
  const planWidth = (x, i, shown) => {
    const days = shown.filter((y) => y.until).length;
    if (!days) return "";
    const n = x.until ? days : shown.length - days, at = x.until ? i : i - days;
    const perRow = n === 1 ? 1 : n === 2 || n === 4 || (n === 5 && at > 2) ? 2 : 3;
    return perRow === 3 ? "" : ` class="holiday-plan-${perRow === 1 ? "full" : "half"}"`;
  };
  const planLine = (x, i, shown, rainId) => {
    // steps: a day in order, one short line per stop with its time first (design and persona P3, New York 12-19).
    const steps = x.steps?.map((st) => `<span class="holiday-plan-step"><strong>${e(st.at)}${st.at.endsWith("?") ? "" : ":"}</strong> ${upper(copy(st.text))}</span>`).join(" ");
    const text = (steps ?? upper(copy(x.text))).replace(/(\d) ([ap]\.m\.)/g, "$1&nbsp;$2");
    const priced = /≈/.test(x.label + text);
    return `<li${rainId && RAIN_LINE.test(x.label) ? ' id="rain-plan"' : ""}${planWidth(x, i, shown)}><strong class="holiday-plan-label">${e(x.label)}</strong> ${priced || /^free/i.test(x.label) ? boldPrices(text).replace(/^Free\b/, "<strong>Free</strong>") : text.replace(/\bfree\b(?![^<]*>)/i, "<strong>$&</strong>")}</li>`;
  };
  const planId = (p) => p.label.toLowerCase().replace(/[^a-z0-9]+/g, "-");
  // fold: lesser options close under one line (fold_label), so the days and the rain plan stay short on a phone (design P2, San Antonio 12-19).
  const planList = (lines, rainId) => `<ul class="holiday-pick-lines">${lines.filter((x) => (x.steps ? !x.until || today <= x.until : copy(x.text))).map((x, i, shown) => planLine(x, i, shown, rainId)).join("")}</ul>`;
  const planFold = (p) => (p.fold_label ? `<details class="holiday-news-more"><summary>${e(p.fold_label)}</summary>${planList(p.lines.filter((x) => x.fold))}</details>` : "");
  // more: a second dated line under the intro, such as the total for a longer stay.
  const planBlock = (p) => `        <div class="holiday-plan${p.two_days ? " holiday-plan-two" : ""}"><h3 id="${planId(p)}">Plans for ${e(p.label)}</h3><p>${boldPrices(upper(copy(p.why)))}</p>${copy(p.more) ? `<p>${boldPrices(copy(p.more))}</p>` : ""}${p.in_days && forecastOn(city, today) ? `<p><strong>Forecast:</strong> ${e(dated(city.forecast.plan, today))} (${forecastSource(city.forecast)}.)${Array.isArray(city.forecast.plan) && today >= city.forecast.until ? "" : " Check again the day before."}</p>` : ""}${planList(p.lines.filter((x) => !x.fold), p.in_days && forecastOn(city, today))}${planFold(p)}</div>\n`;
  const picksAll = city.picks.filter((p) => (!p.until || today <= p.until) && !(p.from && today < p.from)).map((p) => {
    const list = p.ids.map(byId).filter((ev) => ev && !closedToday.has(ev.id) && (!p.sensory || today <= ev.sensory_until));
    if (p.lines) return { plan: planBlock(p), inDays: p.in_days };
    return { item: list.length === p.ids.length || ((p.sensory || p.partial) && list.length) ? `<li><strong>${e(p.label)}:</strong> ${list.length ? `${list.map(link).join(", ")}. ` : ""}${copy(p.why)}</li>` : "" };
  }).filter((x) => x.plan || x.item);
  const daysPlan = picksAll.filter((x) => x.inDays).map((x) => x.plan).join("");
  const picksOn = picksAll.filter((x) => !x.inDays);
  const pickItems = picksOn.map((x) => x.item ?? "").join("");
  const pickList = pickItems ? `        <ul class="holiday-picks">${pickItems}</ul>\n` : "";
  const planBlocks = picksOn.map((x) => x.plan ?? "").join("");
  // Once no dated pick comes before it (from Dec 21 to 26, by city), the day plan goes above the other picks.
  const picks = picksOn[0]?.plan ? planBlocks + pickList : pickList + planBlocks;
  // The dated plans sit far down a phone page, so the answer box links to them while one is showing (persona P2, 12-17).
  // One answer-box line links every day plan with its price; the note under the box names only the plans that line leaves out.
  const planBullets = city.picks.filter((p) => p.bullet && today <= p.until && !(p.from && today < p.from));
  const planBullet = planBullets.length ? `<li><strong>Day-by-day plan${planBullets.length > 1 ? "s" : ""}:</strong> ${planBullets.map((p) => `<a href="#${planId(p)}">${nb(p.label)}</a>, ${boldPrices(copy(p.bullet))}`).join("; ")}. Meals and getting around are extra.</li>` : "";
  // answer_dates (design P2 12-19, phone box ran 5 to 7 long bullets): one short row per date, label then price, replaces the day-plan,
  // Christmas dinner and New Year's Eve bullets. "for 4" and "in tickets" move to the one basis line above the rows.
  const sp = "(?:\\s|&nbsp;)";
  const rowPrice = (html) => html.replace(new RegExp(`(from${sp})?(≈${sp}\\$[\\d,]+(?:${sp}to${sp}\\$[\\d,]+)?)${sp}for${sp}4`, "gi"), '$1<strong class="holiday-nowrap">$2</strong>').replace(" in tickets", "");
  // christmas_dinner.row: leads with our pick, by name (persona P2 12-20), and keeps the cheapest place's condition (review 12-20); every figure comes from the list.
  const d = city.christmas_dinner, dinnerRow = dinnerOn(city, today) ? [["christmas-dinner", "Dec 25 meal", d.row ? `<strong class="holiday-nowrap">≈&nbsp;$${dinnerAllIn(d, dinnerNamed(city, d.row.pick))}</strong>, ${e(dinnerNamed(city, d.row.pick).name.replace(/ \(.*\)$/, ""))}; others from ≈&nbsp;$${dinnerShown(d, dinnerNamed(city, d.row.pick) === d.items[0] ? 1 : 0)}${d.row.low_note ? ` (${e(d.row.low_note)})` : ""}` : `<strong class="holiday-nowrap">≈&nbsp;$${dinnerShown(d, 0)} to $${dinnerShown(d, -1)}</strong>`]] : [];
  // row: what the tickets buy, in a word or two, after the price (persona P2 12-20); without it the row keeps the bullet's own words.
  const planRow = (p) => {
    const text = rowPrice(copy(p.bullet)), row = p.bullet.find((x) => today <= x.until && !(x.from && today < x.from))?.row;
    return [planId(p), p.label, upper(row && text.includes("</strong>") ? `${text.match(/^.*?<\/strong>/)[0]}, ${e(row).replace(/(\d) /g, "$1&nbsp;").replace(/Dec (?=\d)/g, "Dec&nbsp;")}` : text)];
  };
  const dateRows = !city.answer_dates ? [] : [
    ...planBullets.filter((p) => p.until <= city.christmas_days.until).map(planRow), ...dinnerRow,
    ...planBullets.filter((p) => p.until > city.christmas_days.until && p.until < city.new_years.until).map(planRow),
    ...(newYearsOn(city, today) ? [["new-years-eve", "New Year’s Eve", e(city.new_years.answer_short).replace(/≈ /g, "≈&nbsp;").replace(/^(≈&nbsp;\$\d+|Free)/, "<strong>$1</strong>").replace(/(\d) ([ap]\.m\.)/g, "$1&nbsp;$2")]] : []),
    ...planBullets.filter((p) => p.until > city.new_years.until).map(planRow)];
  // The Christmas Day bullet's label links the two-day list, so the line does not need a "(see both days)" of its own (12-20).
  const daysLinked = (h) => Boolean(h.days_link && city.christmas_days && today <= city.christmas_days.until);
  const dateBox = dateRows.length ? `<div class="holiday-dates"><p><strong id="plans-by-date">Plans by date</strong> <small>${e((dated(city.dates_note, today) || "Estimated ticket totals for 4; food, transport extra.").replace("totals for 4", "totals for 4 (kids 4 and 8)"))}${dinnerRow.length ? " The Dec 25 meal includes tax and tip." : ""}</small></p>
          <dl aria-labelledby="plans-by-date">${dateRows.map(([id, label, text]) => `<div><dt><a href="#${id}">${nb(label)}</a></dt><dd>${text}</dd></div>`).join("")}</dl></div>
        ` : "";
  const datedPlans = [...new Set(city.picks.filter((p) => today <= p.until && !(p.from && today < p.from) && !planBullets.includes(p)).map((p) => (/^(?:This weekend, Dec 18|Sunday, Dec 20)/.test(p.label) ? "this weekend" : p.label === "Dec 26 to 30" || p.in_days ? p.label : "")).filter(Boolean))];
  const planIds = new Set(city.picks.filter((p) => p.lines).map((p) => p.label));
  const planLinks = datedPlans.some((x) => planIds.has(x))
    ? `See our plans for ${datedPlans.map((x) => `<a href="#${planIds.has(x) ? planId({ label: x }) : "holiday-pick-title"}">${nb(x)}</a>`).join(datedPlans.length > 1 && datedPlans.some((x) => / and /.test(x)) ? "; " : " and ")}`
    : `<a href="#holiday-pick-title">See our plans for ${datedPlans.map(nb).join(" and ")}</a>`;
  const nyeFirst = newYearsOn(city, today) && today > dayBefore(`${city.new_years.until.slice(0, 4)}-12-26`);
  const also = city.also.items.filter((i) => today <= i.until);
  // table_name (event): a shorter name for the table only; the card keeps the full one (design P2, New York 12-19).
  // table_place (event) and table_wide_names (city): a short place line and a wider name column on phones (design P2, San Diego 12-18).
  const rows = events.map((ev) => `              <tr><th scope="row"><a href="#${e(ev.id)}">${e(ev.table_name ?? ev.name)}</a><small>${e(ev.table_place ?? ev.place)}</small><small class="holiday-when-inline">${whenText(ev, today)}</small></th><td class="holiday-when">${whenText(ev, today)}</td><td class="holiday-cost">${costCell(ev, today)}</td></tr>`).join("\n");
  const plural = events.length === 1 ? "outing" : `${events.length} outings`;
  const img = imageLock[city.hero_slug];
  const photoCredit = (p) => `Photo: ${e(p.artist.split(" from ")[0])} via <a href="${e(p.source_page)}">Wikimedia Commons</a>, ${p.license_url ? `<a href="${e(p.license_url)}">${e(p.license)}</a>` : e(p.license)}. Resized and cropped.`;
  // cards_photo: a second credited photo above the outing cards, so a long page is not one photo and rows of text.
  const cp = city.cards_photo && events.length ? imageLock[city.cards_photo.slug] : null;
  const cardsPhoto = cp ? `        <figure class="hero-photo holiday-cards-photo"><img src="../${e(cp.path)}" style="object-position:${e(city.cards_photo.position)}" alt="${e(city.cards_photo.alt)}" width="${cp.width}" height="${cp.height}" loading="lazy" decoding="async">
          <figcaption>${e(city.cards_photo.caption)} ${photoCredit(cp)}</figcaption></figure>\n` : "";
  // Photo beside the h1 from 1024px (design P2, 12-17; same pattern as the pass-brand pages): the wide strip cropped the photos hard
  // and left the top's right half empty. Below 1024px CSS shows the banner under the answer box instead, so each width shows it once.
  const heroImg = (position, loading) => `<img src="../${e(img.path)}"${position ? ` style="object-position:${e(position)}"` : ""} alt="${e(city.hero_alt)}" width="${img.width}" height="${img.height}" loading="${loading}"${loading === "eager" ? ' fetchpriority="high"' : ""} decoding="async">`;
  const heroCaption = `<figcaption>${e(city.hero_place)} ${photoCredit(img)}</figcaption>`;
  const besideSlot = "<!--holiday-hero-photo-->";
  const body = `    <main id="main" class="holiday-page holiday-city brand-hero-beside">
      <section class="page-hero">
        <div class="container">
          <div class="brand-hero-grid">
          <div>
          <p class="eyebrow">${e(city.place)} · Christmas with kids</p>
          <h1>${h1}</h1>
          <p>${lead}</p>
          ${contributorCredit()}
          </div>
          ${besideSlot}
          </div>
        </div>
      </section>
${events.length ? `      <section id="holiday-answer" class="container answer-box" aria-label="The short answer">
        ${paidMode ? `<p class="holiday-answer-figure"><span>Paid outings: tickets for 4, per outing</span><strong>≈ $${low}${high > low ? ` to $${high}` : ""}</strong><small>${e(answerNote(dated(city.answer_note, today), paid.length))}</small></p>` : city.answer_free_figure && free.length ? `<p class="holiday-answer-figure"><span>${e(city.answer_free_figure.label)}</span><strong>${free.length} of ${events.length} free</strong><small>${e(city.answer_free_figure.note)}</small></p>` : ""}
        ${dateBox}<ul>
          ${forecastOn(city, today) ? `<li><strong>${e(city.forecast.label)}:</strong> ${e(dated(city.forecast.box, today))}. <a href="#rain-plan">${e(city.forecast.link ?? "See the Dec 24 and 25 rain plan")}</a> (forecast read ${short(city.forecast.read).replace(" ", "&nbsp;")})</li>` : ""}${city.answer_dates ? "" : planBullet}${(city.highlights ?? []).filter((h) => byId(h.id) && !closedToday.has(h.id) && highlightOn(h, today)).map((h) => `<li><strong>${daysLinked(h) ? `<a href="#holiday-xmas-title">${e(h.label)}</a>` : e(h.label)}:</strong> ${link(byId(h.id))}${dated(h.note, today) ? `, ${copy(h.note)}` : ""}${daysLinked(h) ? `${openOn(city, today) ? `, plus <a href="#christmas-open">${e(city.christmas_open.box_label ?? "zoos and museums")}</a>${rainPick(city) === city.christmas_open.items[0] ? "" : ` from <strong class="holiday-nowrap">≈&nbsp;$${openSum(city.christmas_open.items[0])} for 4</strong>`}${rainPick(city) ? `; if it rains, the ${e(rainPick(city).name)}, ${rainPick(city).free ? e(rainPick(city).box_note ?? "free") : `≈&nbsp;$${openSum(rainPick(city))}`}` : ""}` : ""}${!city.answer_dates && dinnerOn(city, today) ? `${city.christmas_dinner.own_bullet ? "</li><li>" : ". "}<strong><a href="#christmas-dinner">${city.christmas_dinner.count_label ? e(city.christmas_dinner.count_label) : `${city.christmas_dinner.items.length} places to eat`}</a>${city.christmas_dinner.own_bullet && !city.christmas_dinner.count_label ? " on Christmas Day" : ""}:</strong> ≈&nbsp;$${dinnerShown(city.christmas_dinner, 0)}${city.christmas_dinner.low_note ? ` (${e(city.christmas_dinner.low_note)})` : ""} to $${dinnerShown(city.christmas_dinner, -1)}${city.christmas_dinner.high_note ? ` for 4 (${e(city.christmas_dinner.high_note)}); estimates${city.christmas_dinner.tax_rate == null ? "" : " with tax and tip"}` : ` for 4, estimate ${city.christmas_dinner.tax_rate == null ? "before tax and service" : "with tax and tip"}`}` : ""}` : ""}</li>`).join("")}
          ${!city.answer_dates && newYearsOn(city, today) ? `<li><strong>New Year&#39;s Eve:</strong> ${e(city.new_years.answer)} (<a href="#new-years-eve">see the list</a>)</li>
          ` : ""}${freeParts.length ? `<li><strong>Free:</strong> ${freeSummary}</li>` : ""}
          ${(foldFreeWith ? [] : freeWith).map((ev) => `<li><strong>${e(ev.free_with)}:</strong> ${link(ev)}</li>`).join("")}
          ${!paidMode && paid.length === 1 ? `<li><strong>Priced:</strong> ${link(paid[0])}${dated(paid[0].answer_when ?? paid[0].table_when, today) ? `, ${e(dated(paid[0].answer_when ?? paid[0].table_when, today))}` : ""}: ${range(paid[0]).replace("≈ ", "≈&nbsp;")} for 4 (estimate)</li>` : ""}${!paidMode && unpriced.length ? `<li><strong>Check live for prices:</strong> ${unpriced.map(link).join(", ")}</li>` : ""}
        </ul>${datedPlans.length && picks ? `
        <p class="holiday-note">${planLinks}</p>` : ""}
      </section>
${news.length ? `      <section class="container holiday-news" aria-label="${e(city.news_title ?? "New this season")}">
        <h2 class="holiday-news-title">${e(city.news_title ?? "New this season")}</h2>
        <ul>${newsShown.map(newsItem).join("")}</ul>${newsMore.length ? `
        <details class="holiday-news-more"><summary>${newsMore.length} more ${city.news_title ? (newsMore.length === 1 ? "update" : "updates") : "new this season"}</summary><ul>${newsMore.map(newsItem).join("")}</ul></details>` : ""}
      </section>\n` : ""}${nyeFirst ? newYearsSection(city, events, today) : ""}      <section class="container page-section" aria-labelledby="holiday-table-title">
        <h2 id="holiday-table-title">Compare ${events.length === 1 ? "the outing" : `the ${plural}`}, free first</h2>
        <div class="holiday-table-wrap">
          <table class="holiday-table holiday-table-city${city.table_wide_names ? " holiday-table-names" : ""}">
            <caption><span>Family of 4: ${e(city.party)}.${anyCost ? ` ${e(city.table_note)}` : ""} Travel and food not counted.</span></caption>
            <thead><tr><th scope="col">Outing</th><th scope="col">Dates</th><th scope="col">Tickets for 4</th></tr></thead>
            <tbody>
${rows}
            </tbody>
          </table>
        </div>
        ${november.length ? `<p class="holiday-note"><strong>Coming in December?</strong> ${november.length > 1 ? `${november.slice(0, -1).map((ev) => e(ev.name)).join(", ")} and ${e(november.at(-1).name)}` : e(november[0].name)} ${november.length === 1 ? "is" : "are"} over by then.</p>` : ""}
      </section>
${christmasDaysSection(city, events, today, link, daysPlan)}${christmasOpenSection(city, today)}${christmasDinnerSection(city, today)}${nyeFirst ? "" : newYearsSection(city, events, today)}${picks ? `      <section class="container page-section" aria-labelledby="holiday-pick-title">
        <h2 id="holiday-pick-title">Which one fits your kids</h2>
${picks}        <p class="holiday-note">Our picks from the published details, not from a visit. We have no crowd data of our own, so we don't name quiet nights.</p>
      </section>` : ""}
      <section class="container page-section" aria-labelledby="holiday-cards-title">
        <h2 id="holiday-cards-title">Outing by outing</h2>
${cardsPhoto}        ${city.compact_cards ? `<p class="holiday-note">Tap an outing for ages, tips, ticket details and sources.</p>
        ` : ""}<div class="holiday-cards${city.compact_cards ? " holiday-cards-compact" : ""}">
${events.map((ev) => card(ev, today, city.compact_cards)).join("\n")}
        </div>
      </section>
${also.length ? `      <section class="container page-section" aria-labelledby="holiday-also-title">
        <h2 id="holiday-also-title">More to look up</h2>
        <p>${also.some((i) => i.source_url) ? "Unless a line names its own source, dates" : "Dates"} from the <a href="${e(city.also.source_url)}">${e(city.also.source_label)}</a>, ${e(city.also.source_note)}, read ${short(city.also.observed_on)}. It lists no prices for these, and we haven't checked ${also.some((i) => i.source_url) ? "those lines" : "them"} further.</p>
        <ul class="holiday-picks">${also.map((i) => `<li>${e(i.text)}${i.source_url ? ` (<a href="${e(i.source_url)}">${e(i.source_label)}</a>, read ${short(i.observed_on)})` : ""}</li>`).join("")}</ul>
      </section>\n` : ""}` : recap ? recapSection(city, recap, slug) : ""}      <section class="container page-section" aria-labelledby="holiday-more-title">
        <h2 id="holiday-more-title">Planning the rest of the trip</h2>
        <ul class="holiday-picks">
          <li><a href="${e(city.things_href ?? `../things-to-do/${slug}-with-kids.html`)}">${e(city.things_label ?? `Things to do in ${city.place} with kids`)}</a>, all year</li>
          <li><a href="${e(city.stay_href ?? `../where-to-stay/${slug}-with-kids.html`)}">${e(city.stay_label ?? `Where to stay in ${city.place} with kids`)}</a></li>
          <li><a href="./theme-park-christmas-events-with-kids.html">Theme park Christmas events, compared</a></li>
${[...(city.snow_links ?? []), ...(city.related_links ?? [])].map(([href, label, note]) => `          <li><a href="${e(href)}">${e(label)}</a>${note ? `: ${e(note)}` : ""}</li>\n`).join("")}        </ul>
      </section>
      <section class="container trust-panel" aria-label="How we check">
        <p><strong>How we check:</strong> we read organizer or official tourism pages on the date shown, and say so when a fact comes only from a news report. ${e(dated(city.check_note, today))} We have not been to these events.${anyCost ? " Family figures add the published prices for 2 adults and 2 kids." : ""}</p>
      </section>
    </main>`;
  const html = `<!doctype html>
<html lang="en">
  <head>
    <meta charset="utf-8">
    <meta name="viewport" content="width=device-width, initial-scale=1">
    <title>${paidMode && city.seo_title ? e(city.seo_title) : paidMode ? `${e(city.short)} Christmas With Kids: Events and Family of 4 Cost` : events.length ? `${e(city.short)} Christmas With Kids: Dates and What's Free` : recap ? `${e(city.short)} Christmas With Kids: ${recap.year} Dates and Costs for 4` : `${e(city.short)} Christmas With Kids | Family Tripwise`}</title>
    <meta name="description" content="${events.length ? `Christmas events in ${e(city.place)} with kids: dates, what's free${paidMode ? ", ticket cost for a family of 4" : ""}, ages${sensoryOpen ? " and sensory sessions" : ""}, from pages we read and date.` : recap ? `Christmas in ${e(city.place)} with kids: the ${recap.total} outings of the ${recap.year} season, their dates, what was free and the ticket cost for a family of 4 as we read it.` : `Christmas in ${e(city.place)} with kids. This season has ended; we update this page when organizers publish their next dates.`}">
    <link rel="canonical" href="${url}">
    <link rel="stylesheet" href="../styles.css">
${markupEvents(city, today).map((ev) => `    ${jsonLdScript(eventJsonLd(ev, url))}\n`).join("")}  </head>
  <body>
    ${siteHeader("../", path)}
${body}
    ${siteFooter("../", path)}
${city.compact_cards ? `    <script src="../holiday-cards.js" defer></script>\n` : ""}  </body>
</html>
`;
  // The photo beside the h1 goes in last, so the link preview keeps the page's own card.
  const heroHtml = withLinkPreview(placeSitePageHero(html, path, `${heroImg(city.hero_position, "lazy")}
          ${heroCaption}`)).replace(besideSlot, () => `<figure class="licensed-photo brand-hero-photo">
            ${heroImg(city.hero_beside_position ?? city.hero_position, "eager")}
            ${heroCaption}
          </figure>`);
  return city.hero_narrow ? heroHtml.replace('class="holiday-page holiday-city ', 'class="holiday-page holiday-city holiday-hero-narrow ') : heroHtml;
}

export function writeHolidayCityPages(writeSite, today = easternDate()) {
  const data = holidayCitiesData();
  for (const slug of Object.keys(data.cities)) writeSite(holidayCityPath(slug), holidayCityPage(slug, data, today));
}
