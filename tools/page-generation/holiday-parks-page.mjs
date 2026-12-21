// /holidays/theme-park-christmas-events-with-kids.html (QUEUE G16 step 3, OWNER D32).
// One validated data file (holiday-parks.json) feeds the page. A park leaves after its end_on
// (America/New_York), re-rendered daily by tools/this-week.mjs. No year in the URL: refreshed each season.
import { readFileSync } from "node:fs";
import { contributorCredit } from "./contributors.mjs";
import { siteHeader, siteFooter } from "./site-chrome.mjs";
import { easternDate } from "./sitemap.mjs";
import { withLinkPreview } from "./link-previews.mjs";
import { placeSitePageHero } from "./hero-photos.mjs";
import { readDealChecks, isEnded, brandFor, brandPagePath } from "./deals-pages.mjs";

export const holidayParksPath = "holidays/theme-park-christmas-events-with-kids.html";
export const holidayParksUrl = `https://familytripwise.com/${holidayParksPath}`;
export const holidayParksData = () => JSON.parse(readFileSync(new URL("./holiday-parks.json", import.meta.url), "utf8"));
const imageLock = JSON.parse(readFileSync(new URL("../images/commons-images.lock.json", import.meta.url), "utf8"));
const HERO = { slug: "busch-gardens-tampa-bay", alt: "A green steam-style train decorated with holiday garlands passes a lawn at Busch Gardens Tampa Bay, with a roller coaster behind the trees", place: "Busch Gardens Tampa Bay, Florida" };
const MAX_PRICE_AGE_DAYS = 30;
const ISO = /^\d{4}-\d{2}-\d{2}$/;
const MONTHS = ["Jan", "Feb", "Mar", "Apr", "May", "Jun", "Jul", "Aug", "Sep", "Oct", "Nov", "Dec"];

const e = (v) => String(v ?? "").replaceAll("&", "&amp;").replaceAll("<", "&lt;").replaceAll(">", "&gt;").replaceAll('"', "&quot;").replaceAll("'", "&#39;");
const short = (iso) => { const [, m, d] = iso.split("-").map(Number); return `${MONTHS[m - 1]} ${d}`; };
// 2 adults + 2 kids: four equal tickets, or the child price twice when the source lists one.
const costOf = (adult, child = adult) => Math.round(adult * 2 + child * 2);
export const familyCost = (park) => costOf(park.ticket_each, park.ticket_child);
const ageDays = (from, to) => (Date.parse(`${to}T00:00:00Z`) - Date.parse(`${from}T00:00:00Z`)) / 86400000;
export const priceObservedOn = (park) => park.price_observed_on ?? park.observed_on;
// An old price is never shown as current: past the limit the park stays listed but says "check live".
// price_until: a sale price with no stated end hides after this date even inside the age limit.
export const priceIsFresh = (park, today = easternDate()) => ageDays(priceObservedOn(park), today) <= MAX_PRICE_AGE_DAYS && !(park.price_until && today > park.price_until);

// dates, kids, extra, watch and table_note take a string or dated parts ({ text, from?, until }): a part shows only between its dates.
const live = (value, today) => [value ?? []].flat().filter((w) => typeof w === "string" || (today <= w.until && !(w.from && today < w.from))).map((w) => (typeof w === "string" ? w : w.text));
const say = (value, today) => live(value, today).join(" ");

// peak: a dated overlay for busy weeks (Universal's Christmas prices, from independent sites): it replaces the park's
// lowest-date price until its last day, then the park's own "from" price returns.
export const withPeak = (data, today = easternDate()) => ({ ...data, parks: data.parks.map((p) => (p.peak && today >= (p.peak.from ?? "") && today <= p.peak.until ? { ...p, ...p.peak, peak: undefined } : p)) });

export function validateHolidayParks(data, today = easternDate()) {
  const errors = [];
  for (const p of data.parks) {
    for (const key of ["id", "name", "place", "event", "dates", "price_note", "extra", "source_label", "source_url", "ticket_url"]) if (!p[key]) errors.push(`${p.id}: missing ${key}`);
    for (const key of ["start_on", "end_on", "observed_on"]) if (!ISO.test(p[key] ?? "")) errors.push(`${p.id}: bad ${key}`);
    if (!["included", "separate"].includes(p.admission)) errors.push(`${p.id}: admission`);
    if (!(p.ticket_each > 0)) errors.push(`${p.id}: ticket_each`);
    if (!/^https:\/\//.test(p.source_url ?? "")) errors.push(`${p.id}: source_url`);
    // The ticket button goes to the park's own site, never to a price tracker.
    if (!/^https:\/\/([a-z-]+\.)*(buschgardens|seaworld|hersheypark|legoland|sixflags|silverdollarcity|universalorlando|disney\.go)\.com\//.test(p.ticket_url ?? "")) errors.push(`${p.id}: ticket_url must be the park's own https page`);
    if (p.price_observed_on && !p.price_source_url) errors.push(`${p.id}: a separate price date needs a price source`);
    if (p.sale_ends && (!ISO.test(p.sale_ends) || !p.price_until || p.price_until > p.sale_ends)) errors.push(`${p.id}: sale_ends needs an ISO date and a price_until no later than it`);
    for (const w of [p.watch, p.dates, p.kids, p.extra, p.table_note].flatMap((v) => v ?? [])) if (typeof w !== "string" && (!w.text || !ISO.test(w.until ?? "") || (w.from && !ISO.test(w.from)))) errors.push(`${p.id}: dated part needs text and an ISO until`);
    for (const day of ["dec24", "dec25"]) {
      const x = p.xmas?.[day];
      if (!["open", "closed", "unread"].includes(x?.status)) errors.push(`${p.id}: xmas.${day} status is open, closed or unread`);
      else if ((x.status === "open") !== Boolean(x.hours)) errors.push(`${p.id}: xmas.${day} needs hours only when open`);
    }
    if (p.reported_price && !(p.price_until && p.price_over)) errors.push(`${p.id}: a reported price needs price_until and price_over`);
    if (p.peak && !(ISO.test(p.peak.from ?? "") && ISO.test(p.peak.until ?? "") && p.peak.ticket_each > 0 && p.peak.price_until === p.peak.until && p.peak.price_over && /^https:/.test(p.peak.price_source_url ?? "") && ISO.test(p.peak.price_observed_on ?? ""))) errors.push(`${p.id}: peak needs from, ticket_each, until = price_until, price_over and a dated price source`);
    if (p.busy && !(p.busy.top_each > p.ticket_each && ISO.test(p.busy.until ?? "") && p.more_sources?.length)) errors.push(`${p.id}: busy needs top_each above ticket_each, until and more_sources`);
    if (p.week && !(p.week.text && p.week.cell && ISO.test(p.week.until ?? ""))) errors.push(`${p.id}: week needs text, cell and until`);
    for (const x of p.more_sources ?? []) if (!x.label || !/^https:\/\//.test(x.url ?? "") || !ISO.test(x.read ?? "")) errors.push(`${p.id}: more_sources needs label, url and read`);
    // Hours or a closure the park itself does not state (confirm) always name where they come from.
    if (p.xmas?.confirm && !(p.xmas.note && p.more_sources?.length)) errors.push(`${p.id}: likely hours need a note and more_sources`);
    if (live(p.kids, "2026-12-16").length < 3) errors.push(`${p.id}: three kid lines`);
  }
  return errors;
}

export const openParks = (data, today = easternDate()) => data.parks.filter((p) => today <= p.end_on).sort((a, b) => priceIsFresh(b, today) - priceIsFresh(a, today) || a.ticket_each - b.ticket_each || a.name.localeCompare(b.name));

// A card shows "Good to know" only when it has a note or a live tip (Dec 4 P3: a lone "no parking price" belongs under Costs extra).
// watch: a string or dated parts [{ text, until }, "always"], as on the city pages: a part leaves after its date.
const goodToKnow = (p, today) => [e(say(p.watch, today)), p.tip && today <= p.tip_until ? `${e(p.tip)}${priceIsFresh(p, today) ? ` ${e(p.tip_price)}` : ""}` : ""].filter(Boolean).join(" ");

// Christmas Eve and Day: open (with hours or "hours not posted"), closed, or unread. From each park's own pages,
// or, with xmas.confirm, from independent sites: those always read "likely".
// Each day's column and line leave after that day.
export const xmasDays = (data, today) => [["dec24", "2026-12-24", "Dec 24"], ["dec25", "2026-12-25", "Dec 25"]].filter(([, day]) => day <= data.xmas_until && today <= day && data.parks.some((p) => p.end_on >= day));
const statusText = (x, p) => (x.status === "open" ? `${p.xmas.confirm ? "likely open" : "open"}, ${x.hours}` : x.status === "closed" ? (p.xmas.confirm ? "likely closed" : "closed") : "check its calendar");
// Both days share one line when the park gives the same answer for each.
const xmasLine = (p, days) => {
  const text = days.length === 2 && statusText(p.xmas.dec24, p) === statusText(p.xmas.dec25, p) ? `Dec 24 and 25: ${statusText(p.xmas.dec24, p)}` : days.map(([key, , label]) => `${label}: ${statusText(p.xmas[key], p)}`).join(". ").replaceAll("..", ".");
  return `${e(text)}${text.endsWith(".") ? "" : "."}`.replace("check its calendar", `check <a href="${e(p.calendar_url ?? p.source_url)}">${p.calendar_url ? "its calendar" : "the park's page"}</a>`);
};
const statusCell = (x, p) => (x.status === "open" ? `${p.xmas.confirm ? "Likely open" : "<strong>Open</strong>"}<small>${e(x.cell ?? x.hours)}</small>` : x.status === "closed" ? (p.xmas.confirm ? "Likely closed" : "<strong>Closed</strong>") : "<small>Check</small>");

const weekLive = (p, today) => Boolean(p.week && today <= p.week.until);

function card(p, today, days) {
  const priceSource = p.price_source_url ? `<a href="${e(p.price_source_url)}">${e(p.price_source_label)}</a> (price, read ${short(p.price_observed_on)})` : "";
  return `          <article id="${e(p.id)}" class="holiday-card">
            <h3>${e(p.name)}</h3>
            <p class="holiday-place">${e(p.event)} · ${e(p.place)}</p>
            ${priceIsFresh(p, today) ? `<p class="holiday-figure">${p.any_day || (p.reported_price && !p.top) ? "" : "from "}≈ $${familyCost(p)}<small>tickets for 4, one day, ${p.reported_price ? "" : p.price_until ? (p.sale_ends ? `sale price to ${short(p.sale_ends)}, ` : "sale price, ") : ""}estimate, ${e(p.figure_label || "lowest price we saw")}, read ${short(priceObservedOn(p))}</small></p>` : `<p class="holiday-figure">Check live<small>${p.price_over && p.price_until && today > p.price_until ? e(p.price_over) : p.price_until && today > p.price_until ? (p.sale_ends ? `the sale price we read on ${short(priceObservedOn(p))} showed only to ${short(p.price_until)}; it may have ended` : `we read a sale price on ${short(priceObservedOn(p))} but saw no end date, so check it again`) : `our last price read, ${short(priceObservedOn(p))}, is too old to show`}</small></p>`}
${p.busy && today <= p.busy.until && priceIsFresh(p, today) ? `            <p><strong>Priciest dates:</strong> up to ≈ $${p.busy.top_each * 4} for 4 ($${p.busy.top_each} an adult, before tax), per Thrill Data, an independent tracker. We didn't read which dates.</p>
` : ""}            <p class="holiday-ticket"><a class="button secondary" href="${e(p.ticket_url)}" aria-label="${e(p.ticket_label ?? "See tickets and prices")}: ${e(p.name)}">${e(p.ticket_label ?? "See tickets and prices")}</a></p>
            <p class="holiday-dates"><strong>When:</strong> ${e(say(p.dates, today))}</p>
${days.length ? `            <p><strong>Christmas:</strong> ${xmasLine(p, days)}</p>
` : ""}${weekLive(p, today) ? `            <p><strong>Dec 26 to 30:</strong> ${e(say(p.week.text, today).replace(/\.$/, ""))}.</p>
` : ""}            <ul>${live(p.kids, today).map((k) => `<li>${e(k)}</li>`).join("")}</ul>
            <p><strong>Costs extra:</strong> ${e(say(p.extra, today))}</p>
            <details class="ds-card-more"><summary>Ticket details, tips and sources</summary>
            <p><strong>Ticket:</strong> ${p.admission === "included" ? "the event comes with a regular park ticket." : "this event has its own ticket."}${priceIsFresh(p, today) ? ` ${e(p.price_note)}` : ""}</p>
${days.length && p.xmas.note ? `            <p><strong>About the Christmas hours:</strong> ${e(p.xmas.note)}</p>
` : ""}${goodToKnow(p, today) ? `            <p><strong>Good to know:</strong> ${goodToKnow(p, today)}</p>
` : ""}            <p class="holiday-source"><a href="${e(p.source_url)}">${e(p.source_label)}</a> (read ${short(p.observed_on)})${priceSource ? ` · ${priceSource}` : ""}${(p.more_sources ?? []).map((x) => ` · <a href="${e(x.url)}">${e(x.label)}</a> (read ${short(x.read)})`).join("")}${p.date_note ? `. ${e(p.date_note)}` : ""}</p>
            </details>
          </article>`;
}

export function holidayParksPage(data = holidayParksData(), today = easternDate(), checks = readDealChecks()) {
  const errors = validateHolidayParks(data, today);
  if (errors.length) throw new Error(`holiday-parks.json: ${errors.join("; ")}`);
  const parks = openParks(withPeak(data, today), today);
  const priced = parks.filter((p) => priceIsFresh(p, today) && !p.reported_price); // prices read on the park's own page
  const reported = parks.filter((p) => priceIsFresh(p, today) && p.reported_price); // Disney: independent sites, kept out of the range
  const reportedName = reported.length === 1 ? reported[0].name : [...new Set(reported.map((p) => (p.id === "universal-orlando" ? "Universal" : "Disney")))].sort().join(" and ");
  const pricedCount = priced.length + reported.length;
  const reportedCosts = reported.flatMap((p) => [familyCost(p), p.top ? costOf(p.top.adult, p.top.child) : familyCost(p)]);
  const week = parks.some((p) => weekLive(p, today)); // after Dec 25 the table shows Dec 26 to 30 hours, then the season
  const days = xmasDays(data, today);
  const byId = (id) => parks.find((p) => p.id === id);
  const busy = priced.filter((p) => p.busy && today <= p.busy.until);
  const busiest = busy.filter((p) => p.busy.top_each === Math.max(...busy.map((x) => x.busy.top_each)));
  const cheapest = priced[0];
  const top = priced[priced.length - 1];
  const parking = priced.filter((p) => p.parking_included);
  const earliest = parks.filter((p) => p.start_on >= today).sort((a, b) => a.start_on.localeCompare(b.start_on))[0];
  const range = priced.length ? (familyCost(cheapest) === familyCost(top) ? `about $${familyCost(top)}` : `about $${familyCost(cheapest)}&nbsp;to&nbsp;$${familyCost(top)}`) : "";
  const rangeLine = range ? (days.length ? ` What one day costs, and which parks open on Christmas ${days.length === 2 ? "Eve and Day" : "Day"}.` : " What one day costs at each park.") : " Check each park's own page for this week's ticket prices.";
  const rows = parks.map((p) => `              <tr><th scope="row"><a href="#${e(p.id)}">${e(p.name)}</a><small>${e(p.place)}${say(p.table_note, today) ? ` · ${e(say(p.table_note, today))}` : ""}</small></th>${days.length ? "" : week ? `<td class="holiday-when">${weekLive(p, today) ? `<small>${e(say(p.week.cell, today))}</small>` : "<small>Check</small>"}</td>` : `<td class="holiday-when">${e(short(p.season_from ?? p.start_on))} to ${e(short(p.end_on))}</td>`}<td class="holiday-cost">${priceIsFresh(p, today) ? `${p.any_day || (p.reported_price && !p.top) ? "" : "<small>from</small> "}≈&nbsp;$${familyCost(p)}` : "Check live"}</td>${days.map(([key]) => `<td class="holiday-when">${statusCell(p.xmas[key], p)}</td>`).join("")}</tr>`).join("\n");
  const small = [
    ["All about Santa", today <= "2026-12-24" ? ["hersheypark", "seaworld-san-diego"] : [], "Both pages list Santa with reindeer. Hersheypark is closed Dec 25."],
    ["Kids who love LEGO", ["legoland-florida", "legoland-california"], "Both list reindeer feeding and a giant LEGO tree or light trail."],
    ["A parade and a train", ["silver-dollar-city"], `Its page lists a lights parade and a sing-along steam train.${today <= "2026-12-25" ? " Likely closed Dec 24 and 25." : ""}`],
    ["Rain in the forecast", ["seaworld-orlando"], "Its page says many shows are indoors, rain or shine."],
    ["Set on Disney for Christmas Day", today <= "2026-12-25" ? ["walt-disney-world"] : [], "Look at EPCOT, Hollywood Studios or Animal Kingdom, and buy before you travel."],
    ["Lowest price we confirmed", cheapest ? [cheapest.id] : [], `${cheapest?.admission === "separate" ? "It's a separate event ticket" : "The event comes with the park ticket"}${cheapest?.parking_included ? `, and its ${cheapest.parking_included} includes parking. Add tax and fees.` : ", so add tax, fees and parking."}`]
  ].map(([label, ids, why]) => {
    const names = ids.map(byId).filter(Boolean);
    return names.length ? `<li><strong>${e(label)}:</strong> ${names.map((p) => `<a href="#${e(p.id)}">${e(p.name)}</a>`).join(" or ")}. ${e(why)}</li>` : "";
  }).join("");
  // G13 rank 36 (12-10): a pass check that has ended leaves the sitemap and says the offer ended, so the
  // park links its brand's pass guide instead (always in the sitemap, park by park); one link per brand.
  const passLinks = new Map();
  for (const p of parks.filter((park) => park.pass_check)) {
    const check = checks.find((c) => c.id === p.pass_check);
    const brand = check && brandFor(check);
    if (check && !isEnded(check, today)) passLinks.set(check.id, `<li><a href="../deals/${e(check.id)}.html">${e(p.name)} Fun Card check</a>: when a pass beats day tickets, and its blockout dates.</li>`);
    else if (brand) {
      // The guide shows current offers or, when none is open, the last prices seen: the label says which.
      const open = checks.some((c) => brandFor(c) === brand && !isEnded(c, today));
      const what = open ? "what each park's pass costs, and when it beats day tickets." : "the last prices we saw for each park's pass, and when it beat day tickets.";
      passLinks.set(brand.slug, `<li><a href="../${e(brandPagePath(brand))}">${e(brand.name)} passes for a family of 4</a>: ${e(what)}</li>`);
    }
  }
  const passes = [...passLinks.values()].join("");
  const dayOpen = days.some(([key]) => key === "dec25") ? parks.filter((p) => p.xmas.dec25.status === "open" && !p.xmas.confirm) : [];
  const dayLikely = dayOpen.length ? parks.filter((p) => p.xmas.dec25.status === "open" && p.xmas.confirm) : [];
  const dayClosed = dayOpen.length ? parks.filter((p) => p.xmas.dec25.status === "closed" && !p.xmas.confirm) : [];
  const dayUnread = dayOpen.length ? parks.filter((p) => p.xmas.dec25.status === "unread") : [];
  const dayLikelyClosed = dayOpen.length ? parks.filter((p) => p.xmas.dec25.status === "closed" && p.xmas.confirm) : [];
  // Grouped by state, so a family in one place reads one group.
  const STATES = { FL: "Florida", CA: "California", TX: "Texas", VA: "Virginia", PA: "Pennsylvania", MO: "Missouri", NJ: "New Jersey" };
  const names = (list) => {
    const groups = Map.groupBy(list, (p) => p.place.split(", ").pop());
    return [...groups].sort((a, b) => b[1].length - a[1].length).map(([st, ps]) => `${STATES[st] ?? st}: ${ps.map((p) => `<a href="#${e(p.id)}">${e(p.name)}</a>${p.xmas_short ? ` (${e(p.xmas_short)})` : ""}`).join(", ")}`).join("; ");
  };
  const h1 = priced.length ? `Christmas at ${parks.length} US Theme Parks: Ticket Costs for a Family of 4` : "Theme Park Christmas Events With Kids";
  const img = imageLock[HERO.slug];
  const body = `    <main id="main" class="holiday-page">
      <section class="page-hero">
        <div class="container">
          <p class="eyebrow">US theme parks · Christmas events</p>
          <h1>${e(h1)}</h1>
          <p>${parks.length ? `${today <= "2026-12-30" && days.length ? "Disney, Universal, SeaWorld and more." : "Lights, Santa and shows."}${rangeLine}` : "This season's events have ended. We update this page when parks publish their next dates."}</p>
          ${contributorCredit()}
        </div>
      </section>
${parks.length ? `${range || earliest || dayOpen.length ? `      <section id="holiday-answer" class="container answer-box" aria-label="The short answer">
        ${range ? `<div class="holiday-answer-figures"><p class="holiday-answer-figure"><span>${reported.length ? "One day for 4 at most parks" : "One day, tickets for 2 adults + 2 kids"}</span><strong>≈ $${familyCost(cheapest)}${familyCost(top) > familyCost(cheapest) ? ` to $${familyCost(top)}` : ""}</strong><small>Estimate: each park's lowest price we confirmed, before tax, fees and most parking.${busiest.length ? ` Priciest dates reach ≈ $${busiest[0].busy.top_each * 4} at ${busiest.map((p) => e(p.name)).join(" and ")}, per an independent tracker.` : ""}</small></p>${reported.length ? `<p class="holiday-answer-figure"><span>One day for 4 at ${e(reportedName.replace(" and ", " or "))}</span><strong>≈ $${[...new Set([Math.min(...reportedCosts), Math.max(...reportedCosts)])].join(" to $")}</strong><small>One park in Christmas week, before tax, per independent sites.</small></p>` : ""}</div>` : ""}
        <ul>
          ${dayOpen.length ? `<li><strong>Open Christmas Day:</strong> ${names(dayOpen)}.</li>` : ""}
          ${dayLikely.length ? `<li><strong>Likely open, confirm:</strong> ${dayLikely.length} more, including Disney and Universal${dayLikely.filter((p) => p.xmas_short).map((p) => ` (${e(p.xmas_short)})`).join("")}. <a href="#holiday-table-title">See the table</a>.</li>` : ""}
          ${[["Closed Christmas Day", dayClosed], ["Likely closed", dayLikelyClosed], ["No answer found", dayUnread]].map(([label, list]) => (list.length ? `<li><strong>${label}:</strong> ${names(list)}.</li>` : "")).join("")}
          ${cheapest ? `<li><strong>Lowest price we confirmed:</strong> ${e(cheapest.name)} (${e(cheapest.place.split(", ").pop())}), ≈&nbsp;$${familyCost(cheapest)}${cheapest.price_until ? " (sale price)" : ""}.${parks.filter((p) => p.cheaper_note && today <= p.cheaper_note.until).map((p) => ` ${e(p.name)} ${e(p.cheaper_note.text)}.`).join("")}</li>` : ""}
          ${parking.length && !days.length ? `<li><strong>Parking included:</strong> ${parking.map((p) => `${e(p.name)} ${e(p.parking_included)}, ≈&nbsp;$${familyCost(p)}`).join("; ")}.</li>` : ""}
          ${week && !days.length ? `<li><strong>Hours for Dec 26 to 30:</strong> <a href="#holiday-table-title">see all ${parks.length} parks</a>, mostly from independent sites.</li>` : ""}
          ${earliest ? `<li><strong>Next to open:</strong> ${e(earliest.name)}, ${short(earliest.start_on).replace(" ", "&nbsp;")}</li>` : ""}
        </ul>
      </section>
` : ""}      <section class="container page-section" aria-labelledby="holiday-table-title">
        <h2 id="holiday-table-title">Compare the ${parks.length} parks${pricedCount === parks.length ? ", lowest price first" : ""}</h2>
        <p class="holiday-note">${priced.length ? `Estimate: the lowest published price we could confirm times 4 (any-day price where marked), not a quote. ${today <= "2026-12-31" ? `Christmas week can cost more${reported.length ? `, except for any-day tickets and the ${reportedName} rows` : ""}.` : "Other dates can cost more."}${reported.length ? ` The ${reportedName} ${reported.length === 1 ? "row is a Christmas-week price" : "rows are Christmas-week prices"} from independent sites.` : ""}` : "We are re-checking prices. Check each park's live price for your date."}</p>
        <div class="holiday-table-wrap">
          <table class="holiday-table${days.length ? " holiday-table-days" : ""}">
            <caption>One day, ${e(data.party)}.</caption>
            <thead><tr><th scope="col">Park</th>${days.length ? "" : `<th scope="col">${week ? "Dec&nbsp;26 to&nbsp;30" : "Season"}</th>`}<th scope="col">Tickets for 4</th>${days.map(([, , label]) => `<th scope="col">${label}</th>`).join("")}</tr></thead>
            <tbody>
${rows}
            </tbody>
          </table>
        </div>
        <p>${days.length ? `"Likely" means the opening or closure comes from an independent site or a park page that doesn't name the holiday. "Check" means we found no answer. Hours can change, so confirm before you go.` : week ? `Most hours come from independent sites, not the parks. ${parks.every((p) => weekLive(p, today)) ? "" : `"Check" means we found none. `}Confirm on the park's calendar before you go.` : "Most parks open on select dates inside these seasons. Check the park calendar for your day."}</p>
      </section>
      <section class="container page-section" aria-labelledby="holiday-pick-title">
        <h2 id="holiday-pick-title">Which one fits your kids</h2>
        <ul class="holiday-picks">${small}</ul>
        <p><strong>If bedtime matters:</strong> go by day for Santa and shows, and skip fireworks nights. Check the park's showtimes first. We have no crowd data, so we don't name quiet nights.</p>
      </section>
      <section class="container page-section" aria-labelledby="holiday-cards-title">
        <h2 id="holiday-cards-title">Park by park</h2>
        <div class="holiday-cards">
${parks.map((p) => card(p, today, days)).join("\n")}
        </div>
      </section>` : ""}
${passes ? `      <section class="container page-section" aria-labelledby="holiday-pass-title">
        <h2 id="holiday-pass-title">Going more than once?</h2>
        <ul>${passes}</ul>
      </section>\n` : ""}      <section class="container page-section" aria-labelledby="holiday-city-title">
        <h2 id="holiday-city-title">City outings</h2>
        <p>What's free and what it costs a family of 4: <a href="./san-diego-christmas-with-kids.html">Christmas in San Diego with kids</a> · <a href="./orlando-christmas-with-kids.html">Christmas in Orlando with kids</a> · <a href="./san-antonio-christmas-with-kids.html">Christmas in San Antonio with kids</a> · <a href="./washington-dc-christmas-with-kids.html">Christmas in Washington, DC with kids</a> · <a href="./new-york-city-christmas-with-kids.html">Christmas in New York City with kids</a> · <a href="./chicago-christmas-with-kids.html">Christmas in Chicago with kids</a> · <a href="./las-vegas-christmas-with-kids.html">Christmas in Las Vegas with kids</a>. Staying over? <a href="./holiday-hotel-prices-family-of-4.html">Holiday weekend hotel prices, 10 places</a>.</p>
      </section>
      <section class="container trust-panel" aria-label="How we check">
        <p><strong>How we check:</strong> we read each park's own page on the date shown. ${reported.length || week ? `${reported.length ? `${reportedName} prices and most` : "Most"} Christmas-week hours come from independent sites, named on each card. ` : ""}We have not visited these events. Family figures are the published per-person price times 4, or 2 adult and 2 child tickets where a child price is listed. Outside Disney, we found no lower child day-ticket price on the parks' own ticket pages, though one park shows its child price only at checkout (its card says so); free preschool cards are noted on the park's card where we read one.</p>
      </section>
    </main>`;
  const tidy = (t) => t.replace(/(\d) (?=[ap]\.m\.)/g, "$1\u00a0").replace(/≈ \$/g, "≈\u00a0$");
  const html = `<!doctype html>
<html lang="en">
  <head>
    <meta charset="utf-8">
    <meta name="viewport" content="width=device-width, initial-scale=1">
    <title>Theme Park Christmas Events With Kids: Family of 4 Cost</title>
    <meta name="description" content="Christmas events at US theme parks: one-day ticket cost for a family of 4, which parks open Dec 24 and 25, and what kids can do.">
    <link rel="canonical" href="${holidayParksUrl}">
    <link rel="stylesheet" href="../styles.css">
  </head>
  <body>
    ${siteHeader("../", holidayParksPath)}
${tidy(body)}
    ${siteFooter("../", holidayParksPath)}
  </body>
</html>
`;
  return withLinkPreview(placeSitePageHero(html, holidayParksPath, `<img src="../${e(img.path)}" alt="${e(HERO.alt)}" width="${img.width}" height="${img.height}" loading="eager" fetchpriority="high" decoding="async">
          <figcaption>${e(HERO.place)}, an older photo, not of this season's event. Photo: ${e(img.artist)} via <a href="${e(img.source_page)}">Wikimedia Commons</a>, ${img.license_url ? `<a href="${e(img.license_url)}">${e(img.license)}</a>` : e(img.license)}. Resized and cropped.</figcaption>`));
}

export function writeHolidayParksPage(writeSite, today = easternDate()) {
  writeSite(holidayParksPath, holidayParksPage(holidayParksData(), today));
}
