import { unlinkCompetitorGuides } from "./competitor-guides.mjs";
// /this-week/ (QUEUE G01, OWNER D11): dated family events, deadlines and news per city.
// One validated data file (fresh-items.json) feeds the page. Items past expires_on (America/New_York)
// are never rendered, and the page shows no build date, so its content changes only when items
// are added, edited or expire. tools/this-week.mjs re-renders it daily in the Pages deploy workflow.
import { readFileSync } from "node:fs";
import { contributorCredit } from "./contributors.mjs";
import { CHRISTMAS_UNTIL, destinations, siteHeader, siteFooter } from "./site-chrome.mjs";
import { easternDate } from "./sitemap.mjs";
import { withLinkPreview } from "./link-previews.mjs";
import { placeSitePageHero } from "./hero-photos.mjs";
import { blackFridayPromoted } from "./deals-pages.mjs";

export const thisWeekPath = "this-week/index.html";
export const thisWeekUrl = "https://familytripwise.com/this-week/";
export const freshItemsPath = new URL("./fresh-items.json", import.meta.url);

const TYPES = new Set(["event", "news", "deal"]);
const TYPE_LABEL = { event: "Event", news: "News", deal: "Deal" };
const ISO = /^\d{4}-\d{2}-\d{2}$/;
const TEXT_FIELDS = ["title", "when", "cost", "booking", "family", "source_label"];
export const POST_FIELDS = ["when", "cost", "catch"];
export const POST_FIELD_MAX = 110;
const MONTHS = ["January", "February", "March", "April", "May", "June", "July", "August", "September", "October", "November", "December"];

const e = (value) => String(value ?? "").replaceAll("&", "&amp;").replaceAll("<", "&lt;").replaceAll(">", "&gt;").replaceAll('"', "&quot;").replaceAll("'", "&#39;");

export function citySlug(name) {
  return String(name).toLowerCase().replace(/[^a-z0-9]+/g, "-").replace(/^-|-$/g, "");
}

export function longDate(iso) {
  const [y, m, d] = iso.split("-").map(Number);
  return `${MONTHS[m - 1]} ${d}, ${y}`;
}

function validDate(iso) {
  if (!ISO.test(iso)) return false;
  const [y, m, d] = iso.split("-").map(Number);
  const date = new Date(Date.UTC(y, m - 1, d));
  return date.getUTCFullYear() === y && date.getUTCMonth() === m - 1 && date.getUTCDate() === d;
}

export function readFreshItems(path = freshItemsPath) {
  return JSON.parse(readFileSync(path, "utf8")).items;
}

// Returns a list of problems; an empty list means every item may be published.
export function validateFreshItems(items, { today = easternDate() } = {}) {
  const problems = [];
  // Each dated wording change is validated as the item it becomes (same rules, same cost record).
  for (const item of items) {
    const where = `item ${item?.id ?? "(no id)"}`;
    problems.push(...changeProblems(item ?? {}, where));
    for (const c of Array.isArray(item?.changes) ? item.changes : []) {
      if (!validDate(c?.from_on ?? "")) continue;
      for (const p of validateItemList([resolveFreshItem(item, c.from_on)], today)) problems.push(`${p} (from ${c.from_on})`);
    }
  }
  problems.push(...validateItemList(items.map((item) => resolveFreshItem(item ?? {}, null)), today));
  return [...new Set(problems)];
}

function validateItemList(items, today) {
  const problems = [];
  const ids = new Set();
  const cities = new Set(destinations.map((d) => d.name));
  for (const item of items) {
    const id = item?.id;
    const where = `item ${id ?? "(no id)"}`;
    if (typeof id !== "string" || !/^[a-z0-9]+(?:-[a-z0-9]+)*$/.test(id)) problems.push(`${where}: id must be kebab-case`);
    if (ids.has(id)) problems.push(`${where}: duplicate id`);
    ids.add(id);
    if (!TYPES.has(item.type)) problems.push(`${where}: type must be event, news or deal`);
    if (!cities.has(item.city)) problems.push(`${where}: city must be a site destination name`);
    for (const field of TEXT_FIELDS) {
      if (typeof item[field] !== "string" || item[field].trim().length < 3) problems.push(`${where}: ${field} is required`);
    }
    if (typeof item.official_url !== "string" || !/^https:\/\/[^\s]+$/.test(item.official_url)) problems.push(`${where}: official_url must be an https URL`);
    if (Array.isArray(item.more_sources) && item.more_sources.some((m) => m?.checked_on !== undefined && !(validDate(m.checked_on) && m.checked_on <= (item.observed_on ?? "")))) problems.push(`${where}: more_sources checked_on must be a date on or before observed_on`);
    if (item.more_sources !== undefined && !(Array.isArray(item.more_sources) && item.more_sources.every((m) => typeof m?.label === "string" && m.label.length > 2 && /^https:\/\/[^\s]+$/.test(m?.url ?? "")))) problems.push(`${where}: more_sources needs label and https url`);
    if (item.cost_link !== undefined && !(typeof item.cost_link?.label === "string" && item.cost_link.label.length > 2 && /^https:\/\/[^\s]+$/.test(item.cost_link?.url ?? ""))) problems.push(`${where}: cost_link needs label and https url`);
    // Trend fast lane guardrail: link and credit the outlet that first reported a lead, outside the official-source label.
    if (item.credit !== undefined && !(typeof item.credit?.label === "string" && item.credit.label.length > 2 && /^https:\/\/[^\s]+$/.test(item.credit?.url ?? ""))) problems.push(`${where}: credit needs label and https url`);
    if (typeof item.third_party !== "boolean") problems.push(`${where}: third_party must be true or false`);
    if (item.third_party && !(typeof item.third_party_note === "string" && item.third_party_note.length > 10)) problems.push(`${where}: third-party items need third_party_note`);
    for (const field of ["observed_on", "starts_on", "sort_on", "expires_on"]) {
      if (!validDate(item[field] ?? "")) problems.push(`${where}: ${field} must be a real YYYY-MM-DD date`);
    }
    // page_label names a main source that is not the organizer (a tourism board listing); post.checked names the
    // sources behind the post lines when "on the official page" would overstate them, or there is nothing to book.
    // G05e: optional short post lines (when, cost, one catch or key family line), written from the
    // same verified record; social posts use them so an event post stays about 350 characters.
    if (item.post !== undefined) {
      const p = item.post;
      if (!p || typeof p !== "object" || Array.isArray(p)) problems.push(`${where}: post must be an object`);
      else {
        for (const k of Object.keys(p)) if (![...POST_FIELDS, "chip", "top_cost", "checked"].includes(k)) problems.push(`${where}: post.${k} is not a known field`);
        for (const k of [...POST_FIELDS, ...("chip" in p ? ["chip"] : []), ...("top_cost" in p ? ["top_cost"] : []), ...("checked" in p ? ["checked"] : [])]) {
          if (typeof p[k] !== "string" || p[k].trim().length < 3 || p[k].length > POST_FIELD_MAX) problems.push(`${where}: post.${k} must be 3-${POST_FIELD_MAX} characters`);
          else if (/\bUSD\b/.test(p[k])) problems.push(`${where}: post.${k} uses "USD"; posts use "$"`);
          // Every dollar amount comes from the verified cost line, except a labelled family estimate
          // "(family of 4 ... est.)" built only from those amounts.
          else {
            const known = new Set([...String(item.cost ?? "").replace(/USD (\d)/g, "$$$1").matchAll(/\$(\d[\d,.]*\d|\d)/g)].map((m) => m[1]));
            const plain = p[k].replace(/\(family of \d[^)]*\best\.\)/g, "");
            for (const m of plain.matchAll(/\$(\d[\d,.]*\d|\d)/g)) if (!known.has(m[1])) problems.push(`${where}: post.${k} amount $${m[1]} is not in the cost record`);
          }
        }
      }
    }
    if (validDate(item.observed_on ?? "") && item.observed_on > today) problems.push(`${where}: observed_on is in the future`);
    if (item.expires_on < item.observed_on) problems.push(`${where}: expires_on is before observed_on`);
    if (item.expires_on < item.starts_on) problems.push(`${where}: expires_on is before starts_on`);
    if (item.sort_on > item.expires_on) problems.push(`${where}: sort_on is after expires_on`);
    // No carried-forward dates: an item may not mention a year before the year it was observed.
    const observedYear = Number(String(item.observed_on).slice(0, 4));
    for (const field of [...TEXT_FIELDS, "official_url"]) {
      for (const match of String(item[field] ?? "").matchAll(/\b(20\d\d)\b/g)) {
        if (Number(match[1]) < observedYear) problems.push(`${where}: ${field} mentions ${match[1]}, before the observation year`);
      }
    }
  }
  return problems;
}

// Dated wording changes (G16, 11-21): `changes: [{ from_on, when?, cost?, booking?, family?, title?, post? }]`
// swap in the listed text fields from `from_on` (America/New_York), so a clause about a date that has
// passed ("check Dec 1") or a past free night drops on its day without a manual edit. Later changes win;
// `post` fields merge. Changes only reword the same observation: dates, sources and observed_on never change.
export const CHANGE_FIELDS = ["title", "when", "cost", "booking", "family"];
export function resolveFreshItem(item, on) {
  const { changes, ...base } = item;
  if (!Array.isArray(changes) || !on) return base;
  let out = base;
  for (const c of [...changes].sort((a, b) => String(a.from_on).localeCompare(String(b.from_on)))) {
    if (!(c.from_on <= on)) continue;
    const { from_on, post, ...fields } = c;
    out = { ...out, ...fields, ...(post ? { post: { ...(out.post ?? {}), ...post } } : {}) };
  }
  return out;
}

function changeProblems(item, where) {
  const problems = [];
  if (item.changes === undefined) return problems;
  if (!Array.isArray(item.changes) || !item.changes.length) return [`${where}: changes must be a non-empty list`];
  const seen = new Set();
  for (const c of item.changes) {
    if (!c || typeof c !== "object" || Array.isArray(c)) { problems.push(`${where}: each change must be an object`); continue; }
    if (!validDate(c.from_on ?? "")) problems.push(`${where}: change from_on must be a real YYYY-MM-DD date`);
    else if (!(c.from_on > item.observed_on && c.from_on <= item.expires_on)) problems.push(`${where}: change from_on must be after observed_on and on or before expires_on`);
    if (seen.has(c.from_on)) problems.push(`${where}: two changes from ${c.from_on}`);
    seen.add(c.from_on);
    for (const k of Object.keys(c)) if (!["from_on", "post", ...CHANGE_FIELDS].includes(k)) problems.push(`${where}: change ${c.from_on} may not set ${k}`);
    if (Object.keys(c).length < 2) problems.push(`${where}: change ${c.from_on} sets nothing`);
  }
  return problems;
}

export function currentItems(items, today = easternDate()) {
  return items
    .map((item) => resolveFreshItem(item, today))
    .filter((item) => item.expires_on >= today)
    .sort((a, b) => a.sort_on.localeCompare(b.sort_on) || a.expires_on.localeCompare(b.expires_on) || a.id.localeCompare(b.id));
}

/** The next four by date: an item still ahead counts from its date, a running one from its last day (soonest first).
 *  "Through <date>" must be a published end: running news (expires_on is only our refresh date) and items marked
 *  end_not_published stay out of this short list; their cards still show. */
export function upcomingItems(current, today = easternDate()) {
  const next = (item) => (item.sort_on >= today ? item.sort_on : item.expires_on);
  const dated = current.filter((item) => item.sort_on >= today || (item.type !== "news" && !item.end_not_published));
  return dated.sort((a, b) => next(a).localeCompare(next(b)) || a.id.localeCompare(b.id)).slice(0, 4);
}

// more_sources entries with outside: true are news or tourism sites, so they never sit under "Official pages".
const outsideSources = (item) => {
  const out = (item.more_sources ?? []).filter((m) => m.outside);
  return out.length ? ` Not the venue: ${out.map((m) => `<a href="${e(m.url)}">${e(m.label)}</a>`).join(", ")}.` : "";
};
function itemCard(item) {
  const label = item.third_party ? `Third-party report, read ${longDate(item.observed_on)}` : `${item.page_label ?? `Official page${item.more_sources?.length ? "s" : ""}`}, checked ${longDate(item.observed_on)}`;
  // Card top stays short (Content Standard: no paragraph over about 30 words above the details);
  // the full verified record sits in a details block below. Short lines come from item.post.
  const short = item.post ?? {};
  const thirdParty = item.third_party ? `<p class="fresh-third-party"><strong>Not yet confirmed officially:</strong> ${e(item.third_party_note)}</p>` : "";
  return `            <article class="detail-card fresh-item" id="${e(item.id)}">
              ${item.type === "event" ? "" : `<p class="fresh-type">${e(TYPE_LABEL[item.type])}</p>`}
              <h3>${e(item.title)}</h3>
              <dl class="fresh-facts">
                <div><dt>When</dt><dd>${e(short.when ?? item.when)}</dd></div>
                <div class="fresh-cost"><dt>Cost</dt><dd>${e(short.cost ?? item.cost)}${item.cost_link ? ` <a href="${e(item.cost_link.url)}">${e(item.cost_link.label)}</a>` : ""}</dd></div>
                ${short.catch ? `<div><dt>Good to know</dt><dd>${e(short.catch)}</dd></div>` : ""}
              </dl>
              <details class="fresh-more">
                <summary>Full details<span class="fresh-sr">: ${e(item.title)}</span></summary>
                <dl class="fresh-facts">
                  <div><dt>When</dt><dd>${e(item.when)}</dd></div>
                  <div><dt>Cost</dt><dd>${e(item.cost)}</dd></div>
                  <div><dt>Booking</dt><dd>${e(item.booking)}</dd></div>
                  <div><dt>Family note</dt><dd>${e(item.family)}</dd></div>
                </dl>
              </details>
              ${thirdParty}${item.credit ? `<p class="review-label">First reported by <a href="${e(item.credit.url)}">${e(item.credit.label)}</a>.</p>\n              ` : ""}<p class="review-label">${e(label)}: <a href="${e(item.official_url)}">${e(item.source_label)}</a>${(item.more_sources ?? []).filter((m) => !m.outside).map((m) => `, <a href="${e(m.url)}">${e(m.label)}</a>${m.checked_on ? ` (checked ${e(longDate(m.checked_on))})` : ""}`).join("")}.${outsideSources(item)}</p>
            </article>`;
}

function citySection(destination, items) {
  const slug = citySlug(destination.name);
  const guide = destination.guides[0];
  const body = items.length
    ? `<div class="detail-card-grid">\n${items.map(itemCard).join("\n")}\n          </div>`
    : `<p>No verified dated items for ${e(destination.name)} right now.</p>`;
  return `        <section class="container page-section fresh-city" id="${slug}" aria-labelledby="${slug}-title">
          <h2 id="${slug}-title">${e(destination.name)}</h2>
          ${body}
          <p class="fresh-guide-link">Planning the trip itself? <a href="../${guide[0]}">${e(destination.short || destination.name)}: ${e(guide[1].toLowerCase())}</a> · <a href="#this-week-answer">Back to cities</a></p>
        </section>`;
}

// Holiday wording only in November and December (Eastern date); from January 1 the heading is the plain weekly one.
export function holidayHeading(today) {
  const month = Number(String(today).slice(5, 7));
  return month === 11 || month === 12;
}

export function thisWeekPage(items, today = easternDate()) {
  const problems = validateFreshItems(items, { today });
  if (problems.length) throw new Error(`fresh-items.json is not publishable:\n${problems.join("\n")}`);
  const current = currentItems(items, today);
  const byCity = (name) => current.filter((item) => item.city === name);
  const withItems = destinations.filter((d) => !d.skiHub && byCity(d.name).length);
  const title = "Family Events and Deadlines This Week, by City | Family Tripwise";
  const description = "Family events, ticket deadlines and news by city, each dated and labelled when not from an official page. Items drop off when they end.";
  // Date and city first, then the verified short cost line whole (post.top_cost when it needs its own conditions up front).
  const upcoming = upcomingItems(current, today).map((item) => `<li><span class="fresh-up-when">${e(item.sort_on >= today ? longDate(item.sort_on).replace(/, \d{4}$/, "") : `Through ${longDate(item.expires_on).replace(/, \d{4}$/, "")}`)} · ${e(item.city)}</span> <a href="#${e(item.id)}">${e(item.title)}</a> <span class="fresh-up-cost">${e(item.post?.top_cost ?? item.post?.cost ?? item.cost)}</span></li>`).join("");
  const withoutItems = destinations.filter((d) => !d.skiHub && !byCity(d.name).length);
  const jump = withItems.map((d) => `<a href="#${citySlug(d.name)}">${e(d.short || d.name)} (${byCity(d.name).length})</a>`).join(" ");
  const body = `    <main id="main">
      <section class="page-hero">
        <div class="container">
          <p class="eyebrow">This week</p>
          ${holidayHeading(today) ? `<h1>Family Holiday Events and Deadlines, by City</h1>
          <p>November to February, with dates and costs where they are published.</p>` : `<h1>Family Events and Deadlines This Week, by City</h1>
          <p>Dated events, ticket deadlines and news, with costs where they are published. Each item drops off when it ends.</p>`}
          ${contributorCredit()}
        </div>
      </section>
      <section id="this-week-answer" class="container answer-box" aria-label="Coming up first">
        <p class="fresh-jump"><strong>By city:</strong> ${jump || "none right now"}</p>
        <p><strong>Coming up first:</strong></p>
        <ul class="fresh-upcoming">${upcoming || "<li>No verified dated items right now.</li>"}</ul>
        <p class="fresh-jump">${blackFridayPromoted(today) ? `<strong>Shopping the sales?</strong> <a href="../deals/black-friday-family-travel-deals.html">Black Friday family travel deals, priced for a family of 4</a>` : `<strong>Theme park passes:</strong> <a href="../deals/">Prices and deals by park</a>`}</p>
        <p class="fresh-jump">${today > CHRISTMAS_UNTIL ? `<strong>Holiday hotel prices:</strong> <a href="../holidays/holiday-hotel-prices-family-of-4.html">How a holiday weekend compared with a normal weekend, family of 4</a>` : `<strong>Christmas guides:</strong> ${[["theme-park-christmas-events-with-kids", "Theme parks"], ["new-york-city-christmas-with-kids", "NYC"], ["boston-christmas-with-kids", "Boston"], ["chicago-christmas-with-kids", "Chicago"], ["las-vegas-christmas-with-kids", "Las Vegas"], ["orlando-christmas-with-kids", "Orlando"], ["san-antonio-christmas-with-kids", "San Antonio"], ["san-diego-christmas-with-kids", "San Diego"], ["washington-dc-christmas-with-kids", "Washington DC"]].map(([slug, label]) => `<a href="../holidays/${slug}.html">${label}</a>`).join(" ")} <a href="../holidays/holiday-hotel-prices-family-of-4.html">Holiday hotel prices</a>`}</p>
      </section>
${withItems.map((d) => citySection(d, byCity(d.name))).join("\n")}
${withoutItems.length ? `      <section class="container fresh-none" aria-label="Cities with nothing dated"><p>Nothing dated right now: ${withoutItems.map((d) => `<a id="${citySlug(d.name)}" href="../${d.guides[0][0]}">${e(d.short || d.name)}</a>`).join(", ")}.</p></section>` : ""}
      <section class="container fresh-how" aria-label="How this list works">
        <details class="fresh-more">
          <summary>How we check these</summary>
          <p>Every date, price and booking rule comes from the official or tourism-board page linked on its card, on the date shown; a card says so when a fact comes from another source. Family notes are our planning suggestions, not firsthand experience.</p>
          <p>Items leave this page automatically after their last date. Times, prices and availability change: confirm with the organizer before you go or book.</p>
        </details>
      </section>
    </main>`;
  return unlinkCompetitorGuides(placeSitePageHero(withLinkPreview(`<!doctype html>
<html lang="en">
  <head>
    <meta charset="utf-8">
    <meta name="viewport" content="width=device-width, initial-scale=1">
    <title>${e(title)}</title>
    <meta name="description" content="${e(description)}">
    <link rel="canonical" href="${thisWeekUrl}">
    <link rel="stylesheet" href="../styles.css">
  </head>
  <body>
    ${siteHeader("../", thisWeekPath)}
${body}
    ${siteFooter("../", thisWeekPath)}
  </body>
</html>
`), thisWeekPath));
}

export function writeThisWeekPage(writeSite, today = easternDate()) {
  writeSite(thisWeekPath, thisWeekPage(readFreshItems(), today));
}
