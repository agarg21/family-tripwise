// /holidays/holiday-hotel-prices-family-of-4.html (QUEUE R1 step 6, OWNER D44, review backlog #10).
// The same hotels priced for the same family on a normal January weekend and on the Christmas and New Year weekends,
// from the G18 receipts (holiday-hotel-study.mjs). Re-rendered daily by tools/this-week.mjs: a weekend leaves 7 days
// before its first night, and the page falls back to a plain "re-pricing" state when no holiday weekend is left.
import { readFileSync } from "node:fs";
import { contributorCredit } from "./contributors.mjs";
import { siteHeader, siteFooter } from "./site-chrome.mjs";
import { withLinkPreview } from "./link-previews.mjs";
import { placeSitePageHero } from "./hero-photos.mjs";
import { holidayHotelStudy, studyToday, STUDY_CITIES, STUDY_SETS, pastStudySets } from "./holiday-hotel-study.mjs";

export const holidayHotelStudyPath = "holidays/holiday-hotel-prices-family-of-4.html";
export const holidayHotelStudyUrl = `https://familytripwise.com/${holidayHotelStudyPath}`;
export const STUDY_CSV = "downloads/holiday-hotel-prices-family-of-4.csv";
const imageLock = JSON.parse(readFileSync(new URL("../images/commons-images.lock.json", import.meta.url), "utf8"));
const HERO = { slug: "san-diego-hotel-del-coronado-2019", alt: "The Hotel del Coronado's white walls and red roofs seen from the beach in San Diego", place: "Hotel del Coronado, San Diego, one of the hotels compared here, 2019 (an older photo)", placeOnly: "Hotel del Coronado, San Diego, 2019 (an older photo)" };
// A city's typical change is named in the short answer only when at least this many hotels were priced both weekends.
export const MIN_HOTELS = 3;
const MONTHS = ["Jan", "Feb", "Mar", "Apr", "May", "Jun", "Jul", "Aug", "Sep", "Oct", "Nov", "Dec"];

const e = (v) => String(v ?? "").replaceAll("&", "&amp;").replaceAll("<", "&lt;").replaceAll(">", "&gt;").replaceAll('"', "&quot;").replaceAll("'", "&#39;");
const usd = (v) => `$${Math.round(v).toLocaleString("en-US")}`;
const pct = (v) => (v > 0 ? `+${v}%` : v < 0 ? `−${Math.abs(v)}%` : "0%");
const short = (iso) => { const [, m, d] = iso.split("-").map(Number); return `${MONTHS[m - 1]} ${d}`; };
const plural = (n, word) => `${n} ${word}${n === 1 ? "" : "s"}`;

const cell = (cmp) => {
  if (!cmp) return `<td class="holiday-cost">—<small>no hotel compared</small></td>`;
  const verdict = cmp.up === cmp.hotels ? `all ${cmp.hotels} cost more` : cmp.down === cmp.hotels ? `all ${cmp.hotels} cost less` : `${cmp.up} of ${cmp.hotels} cost more`;
  // Same rule as the city cards (design review 12-03): under MIN_HOTELS hotels, no figure, just "too few".
  if (cmp.hotels < MIN_HOTELS) return `<td class="holiday-cost">Too few<small>${e(plural(cmp.hotels, "hotel"))} only</small></td>`;
  return `<td class="holiday-cost">${pct(cmp.medianChange)}<small>${e(verdict)}</small></td>`;
};

const hotelLine = (title, city) => {
  const parts = ["christmas", "newYear"].map((set) => {
    const pair = city[set]?.pairs.find((p) => p.title === title);
    return pair ? `${set === "christmas" ? "Christmas" : "New Year"} ${usd(pair.holiday)} (${pct(pair.change)})` : null;
  }).filter(Boolean);
  const normal = (city.christmas?.pairs ?? []).concat(city.newYear?.pairs ?? []).find((p) => p.title === title).normal;
  return `<li><strong>${e(title)}</strong><br>${STUDY_SETS.weekend.short} ${usd(normal)} · ${parts.join(" · ")}</li>`;
};

const cityCard = (city) => {
  const titles = [...new Set([...(city.christmas?.pairs ?? []), ...(city.newYear?.pairs ?? [])].map((p) => p.title))];
  if (!titles.length) return "";
  const set = city.christmas && city.christmas.hotels >= MIN_HOTELS ? "christmas" : city.newYear && city.newYear.hotels >= MIN_HOTELS ? "newYear" : null;
  const cmp = set && city[set];
  const figure = cmp
    ? `<p class="holiday-figure">${pct(cmp.medianChange)}<small>${set === "christmas" ? "Christmas" : "New Year's"} weekend, typical of the ${cmp.hotels} hotels compared. ${cmp.example ? `Example: ${e(cmp.example.title)}, ${usd(cmp.example.normal)} → ${usd(cmp.example.holiday)} (${pct(cmp.example.change)}) for 2 nights.` : `Hotels ranged from ${pct(cmp.low)} to ${pct(cmp.high)}.`}</small></p>`
    : `<p class="holiday-figure holiday-figure-text">Too few to call<small>Fewer than ${MIN_HOTELS} hotels priced on both weekends.</small></p>`;
  const skipped = city.skipped.map((k) => `<p class="holiday-source">Left out of ${k.set === "weekend" ? "both comparisons" : k.set === "christmas" ? "the Christmas comparison" : "the New Year comparison"}: ${e(k.name)}, because ${e(k.why)}.</p>`).join("");
  return `          <article class="holiday-card" id="${e(city.id)}">
            <h3>${e(city.name)}</h3>
            ${figure}
            <details class="ds-card-more"><summary>Hotel by hotel, 2 nights for 4</summary>
              <ul>${titles.map((t) => hotelLine(t, city)).join("")}</ul>
              <p class="holiday-source">${plural(city.hotelsSampled, "hotel")} searched; the rest had no price for both nights of a weekend. <a href="../${e(city.page)}">${e(city.name)} family hotels</a></p>${skipped}
            </details>
          </article>`;
};

// OWNER D67: a holiday weekend that has left the live comparison keeps a dated "What we found" section (frozen figures,
// holiday-hotel-study-past.json). Percentages and counts only, no booking or live-rate links, labelled as past prices.
const seenList = (dates, withYear = true) => {
  const byYear = new Map();
  for (const d of [...dates].sort()) byYear.set(d.slice(0, 4), [...(byYear.get(d.slice(0, 4)) || []), short(d)]);
  return [...byYear.entries()].map(([y, list]) => `${list.length > 1 ? `${list.slice(0, -1).join(", ")} and ${list.at(-1)}` : list[0]}${withYear ? `, ${y}` : ""}`).join("; ");
};
// Until the stay is over (Christmas leaves the live table a week before it starts) these are "last prices we saw", not "past".
const stayOver = (p, today) => today > new Date(Date.parse(`${p.leftOn}T12:00:00Z`) + 9 * 86400000).toISOString().slice(0, 10);
// The frozen set whose weekend has not started yet (New Year's, Dec 25-31) or is under way: the page then answers for it
// as "last prices we saw" instead of "past results". Null once every frozen stay is over.
const upcomingSet = (past, today) => [...past].filter((p) => !stayOver(p, today)).sort((a, b) => b.leftOn.localeCompare(a.leftOn))[0] ?? null;
const pastSection = (p, lead, today) => {
  const all = p.cities.flatMap((c) => c.pairs);
  const solid = p.cities.filter((c) => c.hotels >= MIN_HOTELS).sort((a, b) => b.medianChange - a.medianChange);
  const top = solid[0];
  const id = `past-${p.set}-${p.year}`;
  const rows = p.cities.map((c) => {
    const verdict = c.up === c.hotels ? `all ${c.hotels} cost more` : c.down === c.hotels ? `all ${c.hotels} cost less` : `${c.up} of ${c.hotels} cost more`;
    const typical = c.hotels === 0 ? `—<small>no hotel compared</small>` : c.hotels < MIN_HOTELS ? `Too few<small>${e(plural(c.hotels, "hotel"))} only</small>` : `${pct(c.medianChange)}<small>${e(verdict)}</small>`;
    const range = c.hotels < MIN_HOTELS ? "—" : c.low === c.high ? pct(c.low) : `${pct(c.low)} to ${pct(c.high)}`;
    return `              <tr><th scope="row">${e(c.name)}${c.seen.length ? `<small>Seen ${e(seenList(c.seen, false))}</small>` : ""}</th><td class="holiday-cost">${typical}</td><td class="holiday-cost">${range}</td></tr>`;
  }).join("\n");
  return `      <section class="container page-section holiday-past" id="${e(id)}" aria-labelledby="${e(id)}-title">
        <h2 id="${e(id)}-title">What we found: ${e(p.holiday)} ${p.year}</h2>
        <p class="holiday-past-label"><strong>${stayOver(p, today) ? "Past prices, seen" : "Last prices we saw:"} ${e(seenList([...new Set(p.cities.flatMap((c) => c.seen))]))}, for ${e(p.holiday)} ${p.year}.</strong> ${stayOver(p, today) ? "Not current and not for booking; use them to judge how much the holiday costs vs a normal weekend." : "We stop updating a week before the stay; check live rates before booking."}</p>
        <ul class="holiday-past-points">
          ${top && top.medianChange > 0 && !(lead && !stayOver(p, today)) ? `<li><strong>Biggest jump (places with ${MIN_HOTELS}+ hotels):</strong> ${e(top.name)} ${pct(top.medianChange)}, typical of ${top.hotels} hotels</li>` : ""}
          <li><strong>Overall:</strong> ${all.filter((x) => x.change > 0).length} of ${all.length} hotels cost more than on a normal January weekend</li>
          <li><strong>Weekends compared:</strong> ${e(p.holidayLabel)} vs ${e(p.normalLabel)}; family of 4, 2 nights each${stayOver(p, today) ? " (older observation)" : ""}.</li>
          ${p.set === "newYear" && stayOver(p, today) ? eveNote() : ""}
        </ul>
        <div class="holiday-table-wrap">
          <table class="holiday-table holiday-study-table holiday-past-table">
            <caption>${e(p.holiday)} ${p.year} vs a January weekend: change in the 2-night price for 2 adults and kids 5 and 8, same hotels.</caption>
            <thead><tr><th scope="col">Place</th><th scope="col">Typical change</th><th scope="col">Range</th></tr></thead>
            <tbody>
${rows}
            </tbody>
          </table>
        </div>
        ${lead ? `<p class="holiday-download"><a class="button secondary" href="../${STUDY_CSV}" download>Download the data (CSV, every hotel, ${stayOver(p, today) ? "marked past" : "with the date seen"})</a></p>
        ` : ""}<p class="holiday-note">"Too few" means fewer than ${MIN_HOTELS} hotels priced on both weekends. These figures are frozen as the page last showed them; we stop re-pricing a week before each stay.</p>
      </section>`;
};

// The answer box's city lists, live and last-seen: each place links to its hotel page and says how many hotels and when.
// Within ±9% reads as "about the same". `cities` rows are { name, page, medianChange, hotels, seen }, biggest change first.
const cityPage = new Map(STUDY_CITIES.map((c) => [c.id, c.page]));
const cityBuckets = (cities) => {
  const nb = (v) => e(v).replaceAll(" ", "&nbsp;");
  const item = (c) => `<a href="../${e(cityPage.get(c.id))}">${nb(c.name)}</a>&nbsp;${pct(c.medianChange)} <small>(${nb(`${c.hotels} hotels, ${seenList(c.seen, false)}`)})</small>`;
  const group = (name, rows) => (rows.length ? `<li><strong>${name}:</strong> ${rows.map(item).join(", ")}</li>` : "");
  return [group("Pricier", cities.filter((c) => c.medianChange >= 10)), group("About the same (under 10%)", cities.filter((c) => Math.abs(c.medianChange) < 10)), group("Cheaper", cities.filter((c) => c.medianChange <= -10))].filter(Boolean);
};
const eveNote = (tooFew = 0) => `<li><strong>Not included:</strong> New Year's Eve night; we priced the nights of Jan 1 and 2 only.${tooFew ? ` ${tooFew} of the places had too few hotels to call.` : ""}</li>`;

// Lead mode (no live holiday weekend left; design review P2, 12-07): the past results' glance sits above the photo,
// in the same answer box the live page uses. Christmas leads when present (the bigger, just-past holiday).
// While a frozen weekend is still ahead or under way, that weekend leads, worded as last-seen prices.
const pastAnswer = (past, today) => {
  const next = upcomingSet(past, today);
  const first = next ? next.set : "christmas";
  const sets = [...past].sort((a, b) => (b.set === first) - (a.set === first));
  const topOf = (p) => p.cities.filter((c) => c.hotels >= MIN_HOTELS && c.medianChange > 0).sort((a, b) => b.medianChange - a.medianChange)[0];
  const lead = next && topOf(next) ? next : sets.find(topOf);
  const solid = next ? next.cities.filter((c) => c.hotels >= MIN_HOTELS).sort((a, b) => b.medianChange - a.medianChange) : [];
  const line = (p) => { const all = p.cities.flatMap((c) => c.pairs); const t = topOf(p);
    return `<li><strong>${e(p.holiday)} ${p.year}:</strong> ${t ? `${e(t.name)} ${pct(t.medianChange)} was the biggest jump among places with ${MIN_HOTELS}+ hotels; ` : ""}${all.filter((x) => x.change > 0).length} of ${all.length} hotels cost more than a January weekend. <a href="#past-${e(p.set)}-${p.year}">Details</a></li>`; };
  return `
      <section id="holiday-answer" class="container answer-box" aria-label="What we found">
        ${lead ? `<p class="holiday-answer-figure"><span>${next ? `It depends on the city. Biggest jump (places with ${MIN_HOTELS}+ hotels):` : `Biggest ${e(lead.holiday)} ${lead.year} jump (places with ${MIN_HOTELS}+ hotels)`}</span><strong>${e(topOf(lead).name)}: ${pct(topOf(lead).medianChange)}</strong><small>Typical of ${topOf(lead).hotels} hotels: the change in the 2-night price for a family of 4 vs a January weekend, seen ${e(seenList(topOf(lead).seen))}. ${next ? "Google Hotels estimates, not quotes; check the live total with taxes and fees." : "Past prices, not for booking."}</small></p>` : ""}
        <ul>
          ${(next ? [...cityBuckets(solid), ...(next.set === "newYear" ? [eveNote(next.cities.length - solid.length)] : [])] : sets.map(line)).join("\n          ")}
        </ul>
      </section>`;
};

export function holidayHotelStudyPage(today = studyToday()) {
  const cities = holidayHotelStudy(today);
  const past = pastStudySets(today);
  // Each city's prices come from one observation date set; when cities differ, say which date goes with which (integrity P2, 11-14).
  // Date first ("Dec 2, 2026 for New York City and Las Vegas; …") so the check date reads as a dated check (page audit, 11-30).
  const dated = (dates) => `${dates.map(short).join(" and ")}, ${dates.at(-1).slice(0, 4)}`;
  const groups = new Map();
  for (const c of cities) { const key = [...c.seen].sort().join(); groups.set(key, [...(groups.get(key) || []), c.name]); }
  // Newest read first; a big group is "the other places" and goes last.
  const ordered = [...groups.entries()].sort((a, b) => (a[1].length > 4) - (b[1].length > 4) || b[0].localeCompare(a[0]));
  const names = (list) => list.length > 1 ? `${list.slice(0, -1).join(", ")} and ${list.at(-1)}` : list[0];
  const seenText = ordered.length === 1 ? dated(ordered[0][0].split(","))
    : ordered.map(([key, list]) => `${dated(key.split(","))} for ${list.length > 4 ? "the other places" : names(list)}`).join("; ");
  const hasXmas = cities.some((c) => c.christmas);
  const hasNy = cities.some((c) => c.newYear);
  const live = hasXmas || hasNy;
  const solid = (set) => cities.filter((c) => c[set] && c[set].hotels >= MIN_HOTELS).sort((a, b) => b[set].medianChange - a[set].medianChange);
  const lead = hasXmas ? "christmas" : "newYear";
  const ranked = live ? solid(lead) : [];
  const leadName = lead === "christmas" ? "Christmas weekend" : "New Year's weekend";
  const top = ranked[0];
  const pairsTotal = cities.reduce((n, c) => n + (c[lead]?.hotels ?? 0), 0);
  const pairs = cities.flatMap((c) => c[lead]?.pairs ?? []);
  const csvCount = (set) => cities.reduce((n, c) => n + (c[set]?.hotels ?? 0), 0);
  const csvLabel = [hasXmas ? `${csvCount("christmas")} Christmas` : "", hasNy ? `${csvCount("newYear")} New Year` : "",
    ...past.map((p) => `${p.cities.reduce((n, c) => n + c.hotels, 0)} ${stayOver(p, today) ? "past " : "last-seen "}${p.holiday}`)].filter(Boolean).join(", ");
  const upCount = pairs.filter((p) => p.change > 0).length;
  const pastLead = !live && past.length > 0;
  const next = pastLead ? upcomingSet(past, today) : null;
  const nextName = next ? (next.set === "christmas" ? "Christmas" : "New Year") : "";
  const title = live ? (hasXmas ? "Christmas Hotel Prices for a Family of 4: 10 Places Compared" : "New Year Hotel Prices for a Family of 4: 10 Places Compared") : next ? `${nextName} Hotel Prices for a Family of 4: ${cities.length} Places Compared` : pastLead ? "Holiday Hotel Prices for a Family of 4: What We Found" : "Holiday Hotel Prices for a Family of 4, by City";
  const h1 = live ? `Do hotels cost more on ${leadName}? Same hotels, family of 4, ${cities.length} places` : next ? `Do hotels cost more on ${next.holiday} weekend? Same hotels, family of 4, ${cities.length} places` : pastLead ? `Did hotels cost more over the holidays? What we found for a family of 4` : "Holiday hotel prices for a family of 4, by city";
  const rows = cities.map((c) => `              <tr><th scope="row">${c.christmas || c.newYear ? `<a href="#${e(c.id)}">${e(c.name)}</a>` : e(c.name)}</th>${hasXmas ? cell(c.christmas) : ""}${hasNy ? cell(c.newYear) : ""}</tr>`).join("\n");
  const answer = live && top ? `      <section id="holiday-answer" class="container answer-box" aria-label="The short answer">
        <p class="holiday-answer-figure"><span>It depends on the city. Biggest ${e(leadName)} jump (places with ${MIN_HOTELS}+ hotels):</span><strong>${e(top.name)}: ${pct(top[lead].medianChange)}</strong><small>Typical of ${top[lead].hotels} hotels. ${top[lead].example ? `Example: ${e(top[lead].example.title)}, ${usd(top[lead].example.normal)} (${STUDY_SETS.weekend.short}) → ${usd(top[lead].example.holiday)} (${e(STUDY_SETS[lead].short)}) for 2 nights, ${pct(top[lead].example.change)}.` : `Hotels ranged from ${pct(top[lead].low)} to ${pct(top[lead].high)}.`} An estimate, not a quote; taxes and fees may be extra.</small></p>
        <ul>
          ${[...cityBuckets(ranked.map((c) => ({ id: c.id, name: c.name, ...c[lead] }))), ...(lead === "newYear" ? [eveNote(cities.length - ranked.length)] : [])].join("\n          ")}
        </ul>
      </section>` : "";
  const body = `    <main id="main" class="holiday-page">
      <section class="page-hero">
        <div class="container">
          <p class="eyebrow">Family hotel prices · ${cities.length} US and Mexico destinations</p>
          <h1>${e(h1)}</h1>
          <p>${live ? `Same hotels, 2 adults and kids 5 and 8: a January weekend (${e(STUDY_SETS.weekend.short)}) vs ${hasXmas ? "the holiday weekends" : `${e(leadName)} (${e(STUDY_SETS.newYear.short)})`}. 2-night totals.` : next ? `Same hotels, 2 adults and kids 5 and 8: ${e(STUDY_SETS[next.set].short)} vs a January weekend (${e(STUDY_SETS.weekend.short)}). Last prices we saw, not live ones.` : pastLead ? `Past results only: the same hotels, 2 adults and kids 5 and 8, a holiday weekend vs a January weekend. For planning next year, not for booking.` : "Our holiday weekend prices are too close to their dates, or past, so we no longer show them."}</p>
          ${contributorCredit()}
        </div>
      </section>
${answer}${pastLead ? pastAnswer(past, today) : ""}
${pastLead ? past.map((p, i) => pastSection(p, i === 0, today)).join("\n") : ""}
${live ? `      <section class="container page-section" aria-labelledby="study-table-title">
        <h2 id="study-table-title">Holiday weekend vs a January weekend</h2>
        <p>Typical change = the middle hotel's change in its 2-night price; family of 4, same hotels, both nights priced both weekends.</p>
        <p>${upCount} of ${pairsTotal} hotels cost more on ${e(leadName)} than on a normal January weekend. They are the hotels our family-hotel pages compare, not a random sample.</p>
        <div class="holiday-table-wrap">
          <table class="holiday-table holiday-study-table">
            <caption>Family of 4, same hotels, 2 nights.</caption>
            <thead><tr><th scope="col">Place</th>${hasXmas ? `<th scope="col">Christmas, ${e(STUDY_SETS.christmas.short)}</th>` : ""}${hasNy ? `<th scope="col">New Year, ${e(STUDY_SETS.newYear.short)}</th>` : ""}</tr></thead>
            <tbody>
${rows}
            </tbody>
          </table>
        </div>
        <p class="holiday-download"><a class="button secondary" href="../${STUDY_CSV}" download>Download the data (CSV: ${csvLabel} comparisons)</a></p>
        <p class="holiday-note">Every hotel compared: both 2-night totals, the change and the date each price was seen. "Too few" means fewer than ${MIN_HOTELS} hotels priced both weekends.</p>
        <p class="holiday-note"><strong>Prices seen</strong> ${e(seenText)}. They change fast; check live.</p>
      </section>
      <section class="container page-section" aria-labelledby="study-cities-title">
        <h2 id="study-cities-title">City by city</h2>
        <div class="holiday-cards">
${cities.map(cityCard).filter(Boolean).join("\n")}
        </div>
      </section>` : ""}
${live ? past.map((p) => pastSection(p, false, today)).join("\n") : ""}
      <section class="container page-section" aria-labelledby="study-next-title">
        <h2 id="study-next-title">Planning a holiday trip?</h2>
        ${pastLead ? `<p>Family hotels by city, with room details: ${STUDY_CITIES.map((c) => `<a href="../${e(c.page)}">${e(c.name).replaceAll(" ", "&nbsp;")}</a>`).join("&nbsp;· ")}.</p>
        ` : ""}<p>Holiday outings and their family-of-4 costs: <a href="../holidays/theme-park-christmas-events-with-kids.html">theme park Christmas events</a> · <a href="../holidays/new-york-city-christmas-with-kids.html">Christmas in New York City</a> · <a href="../holidays/chicago-christmas-with-kids.html">Christmas in Chicago</a> · <a href="../deals/index.html">family travel deals</a> · <a href="../deals/holiday-family-travel-deals-checked.html">holiday deals, checked</a>.</p>
      </section>
      <section class="container trust-panel" id="how-we-check" aria-label="How we check">
        <p><strong>How we check:</strong> Google Hotels prices for 2 adults and kids 5 and 8, seen ${e(seenText)}. Estimates in US dollars, not quotes; we have not stayed at these hotels.</p>
        <details class="ds-card-more"><summary>Full method and what we left out</summary>
          <ul>
            <li>Each night is a separate 1-night search, collected through DataForSEO. A 2-night figure adds the Friday and Saturday prices.</li>
            <li>Friday and Saturday prices can be far apart, above all in Las Vegas, so one expensive night can move a city's result.</li>
            <li>Google does not show the room type or which taxes and fees are included.</li>
            <li>We compare a hotel only when both nights of both weekends had a price; "no price" never means sold out. The hotels are the ones our family-hotel pages compare, not a random sample.</li>
            <li>We left out a few hotels whose prices looked unexplained: two in Cancun and, for New Year's, Four Seasons Hotel Chicago.</li>
            <li>Each weekend leaves the live comparison 7 days before it starts; its figures then stay on this page with their dates, frozen as last shown.</li>
            <li>Each place shows its latest read. Where two searches on one day gave different prices for a hotel, we use the first.</li>
            <li><a href="https://github.com/agarg21/family-tripwise/tree/main/docs/research">Receipts</a>: the dataforseo-g18 files.</li>
          </ul>
        </details>
      </section>
    </main>`;
  const description = next ? `The same hotels priced for a family of 4 on ${next.holiday} weekend vs a January weekend in ${cities.length} places: which cost more. Last Google Hotels prices we saw, dated.` : !live && pastLead ? `What we found: the same hotels priced for a family of 4 on holiday weekends vs a January weekend in ${cities.length} places. Past, dated Google Hotels prices.` : live ? `The same hotels priced for a family of 4 on a January weekend vs ${hasXmas ? "Christmas and New Year weekends" : "New Year's weekend"} in ${cities.length} places: which cost more. Dated Google Hotels prices.` : "Holiday weekend hotel prices for a family of 4, by city, from dated Google Hotels prices.";
  const html = `<!doctype html>
<html lang="en">
  <head>
    <meta charset="utf-8">
    <meta name="viewport" content="width=device-width, initial-scale=1">
    <title>${e(title)}</title>
    <meta name="description" content="${e(description)}">
    <link rel="canonical" href="${holidayHotelStudyUrl}">
    <link rel="stylesheet" href="../styles.css">
  </head>
  <body>
    ${siteHeader("../", holidayHotelStudyPath)}
${body}
    ${siteFooter("../", holidayHotelStudyPath)}
  </body>
</html>
`;
  const img = imageLock[HERO.slug];
  return withLinkPreview(placeSitePageHero(html, holidayHotelStudyPath, `<img src="../${e(img.path)}" alt="${e(HERO.alt)}" width="${img.width}" height="${img.height}" loading="eager" fetchpriority="high" decoding="async">
          <figcaption>${e(live ? HERO.place : HERO.placeOnly)}. Photo: ${e(img.artist)} via <a href="${e(img.source_page)}">Wikimedia Commons</a>, <a href="${e(img.license_url)}">${e(img.license)}</a>. Resized.</figcaption>`), holidayHotelStudyPath);
}

// One row per hotel compared, for writers and planners who want the numbers (R3, OWNER D66). Same live rule as the page:
// a holiday weekend leaves 7 days before it starts, and only a header row stays once none is live.
const csvCell = (v) => `"${String(v ?? "").replaceAll('"', '""')}"`;
export function holidayHotelStudyCsv(today = studyToday()) {
  const head = ["City", "Hotel", "Holiday weekend", "Normal weekend", "Normal weekend, 2 nights (USD)", "Holiday weekend, 2 nights (USD)", "Change", "Party", "Prices seen", "Basis", "Status"];
  const basis = "Google Hotels via DataForSEO, two 1-night searches per weekend; estimate, not a quote; taxes and fees may be extra; room type not shown";
  const rows = holidayHotelStudy(today).flatMap((c) => ["christmas", "newYear"].flatMap((set) => (c[set]?.pairs ?? []).map((p) => [
    c.name, p.title, STUDY_SETS[set].label, STUDY_SETS.weekend.label, Math.round(p.normal), Math.round(p.holiday), pct(p.change).replace("−", "-"),
    "2 adults, kids 5 and 8", c.seen.join(" and "), basis, "live"])));
  // OWNER D67: past sets keep their rows, frozen, marked "last seen" until the stay is over, then past (and as an older observation for the past-stay check).
  const pastRows = pastStudySets(today).flatMap((p) => p.cities.flatMap((c) => c.pairs.map((x) => [
    c.name, x.title, p.holidayLabel, p.normalLabel, x.normal, x.holiday, pct(x.change).replace("−", "-"),
    "2 adults, kids 5 and 8", x.seen.join(" and "), basis, stayOver(p, today) ? `past (${p.holiday} ${p.year}), older observation` : `last seen (${p.holiday} ${p.year}), no longer updated`])));
  rows.push(...pastRows);
  return `${[head, ...rows].map((r) => r.map(csvCell).join(",")).join("\n")}\n`;
}

export function writeHolidayHotelStudyPage(writeSite, today = studyToday()) {
  writeSite(holidayHotelStudyPath, holidayHotelStudyPage(today));
  writeSite(STUDY_CSV, holidayHotelStudyCsv(today));
}
