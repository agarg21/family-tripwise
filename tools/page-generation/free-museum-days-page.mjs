// /free-museum-days/<city>.html (page lane, OWNER D88; plan docs/plan/scale-tracks-2026-12-29.md, template 1).
// One JSON record per city in free-museum-days/<city>.json holds every fact with its source, quote and read date; this file only
// lays it out. Free dates drop off the day after they pass; weekly offers stop at `until` unless the record is re-read.
// Family of 4 = 2 adults + 2 kids aged 5 and 8. A saving is what those four would pay on a normal day, never a guess.
import { readFileSync } from "node:fs";
import { siteHeader, siteFooter } from "./site-chrome.mjs";
import { withLinkPreview } from "./link-previews.mjs";
import { placeSitePageHero } from "./hero-photos.mjs";
import { milesContributor } from "./contributors.mjs";
import { easternDate } from "./sitemap.mjs";

export const FREE_MUSEUM_CITIES = ["chicago", "new-york-city", "houston", "san-francisco", "los-angeles", "denver"];
export const freeMuseumPath = (slug) => `free-museum-days/${slug}.html`;
export const freeMuseumUrls = () => FREE_MUSEUM_CITIES.map((s) => `https://familytripwise.com/${freeMuseumPath(s)}`);
export const freeMuseumRecord = (slug) => JSON.parse(readFileSync(new URL(`./free-museum-days/${slug}.json`, import.meta.url), "utf8"));
const imageLock = JSON.parse(readFileSync(new URL("../images/commons-images.lock.json", import.meta.url), "utf8"));

const MONTHS = ["Jan", "Feb", "Mar", "Apr", "May", "Jun", "Jul", "Aug", "Sep", "Oct", "Nov", "Dec"];
const DAYS = ["Sun", "Mon", "Tue", "Wed", "Thu", "Fri", "Sat"];
const TABLE_DAYS = 10; // days shown in the "next free days" table
const e = (v) => String(v ?? "").replaceAll("&", "&amp;").replaceAll("<", "&lt;").replaceAll(">", "&gt;").replaceAll('"', "&quot;").replaceAll("'", "&#39;");
const noon = (iso) => new Date(`${iso}T12:00:00Z`);
const addDays = (iso, n) => new Date(noon(iso).getTime() + n * 86400000).toISOString().slice(0, 10);
const dow = (iso) => noon(iso).getUTCDay();
const md = (iso) => `${MONTHS[Number(iso.slice(5, 7)) - 1]} ${Number(iso.slice(8))}`;
const dayLabel = (iso) => `${DAYS[dow(iso)]}, ${md(iso)}`;
const longDate = (iso) => `${md(iso)}, ${iso.slice(0, 4)}`;

/** Every date of one offer, in order: listed dates and "a..b" ranges, first weekday of the month, or a weekly day. */
export function offerDates(offer) {
  const out = [];
  if (offer.dates) for (const d of offer.dates) {
    const [a, b = a] = d.split("..");
    for (let x = a; x <= b; x = addDays(x, 1)) out.push(x);
  }
  if (offer.weekly != null) {
    for (let x = offer.from; x <= offer.until; x = addDays(x, 1)) if (dow(x) === offer.weekly && !(offer.except ?? []).includes(x)) out.push(x);
  }
  return out;
}

export function familyCost(price) {
  if (!price) return null;
  // `kids`: the prices of the 5- and the 8-year-old when they differ.
  const sum = (p) => 2 * p.adult + (p.kids ? p.kids[0] + p.kids[1] : 2 * (p.child ?? 0));
  const plus = price.floor || price.from ? "+" : "";
  const n = sum(price);
  // `floor`: the museum posts no child price, so the figure is the 2 adults only. `city`: residents of the city itself pay less.
  const city = price.city ? `${price.about ? "≈ " : ""}$${Math.round(sum(price.city))}${plus}` : null;
  return { n, cityN: price.city ? sum(price.city) : null, city, text: `${price.upto ? "up to " : ""}${price.about ? "≈ " : ""}$${Math.round(n)}${plus}` };
}
/** Fixed text that ends with its offer: a string, or a list of { from, until, text } where the first live entry wins. */
export const liveText = (x, today) => (Array.isArray(x) ? x.find((t) => (!t.from || today >= t.from) && (!t.until || today <= t.until))?.text ?? "" : x);
const isLive = (x, today) => (!x.from || today >= x.from) && (!x.until || today <= x.until);

export function freeMuseumData(slug, today = easternDate()) {
  const r = freeMuseumRecord(slug);
  const venues = r.venues.map((venue) => {
    // `standing`: a free hour that repeats most days (weekday afternoons); it stays out of the dated table so it can't flood it.
    const v = { ...venue, standing: venue.standing && isLive(venue.standing, today) ? venue.standing : null };
    const days = v.free.flatMap((o) => offerDates(o).map((date) => ({ date, hours: o.hours, who: o.who, special: !!o.special, unposted: !!o.posted_until && date > o.posted_until, tag: o.tag })))
      .filter((d) => d.date >= today).sort((a, b) => a.date.localeCompare(b.date));
    // Only the residents' hours are left: the saving is the residents' price, not the visitors'.
    if (v.price?.city_basis && !days.length && v.standing) v.price = { ...v.price, ...v.price.city, city: undefined, basis: v.price.city_basis };
    return { ...v, days, cost: familyCost(v.price) };
  });
  const live = venues.filter((v) => v.days.length || v.always || v.standing);
  const byDate = new Map();
  for (const v of live) for (const d of v.days) byDate.set(d.date, [...(byDate.get(d.date) ?? []), { v, ...d }]);
  const days = [...byDate.entries()].sort(([a], [b]) => a.localeCompare(b)).map(([date, items]) => ({ date, items }));
  return { r, today, venues: live, days };
}

// Who an offer is for: "everyone", "state", or a narrower group the record names in `who_labels` (a county, a city, nine counties).
const whoText = (r, who) => r.who_labels?.[who] ?? (who === "state" ? `${r.state}${r.slug === "new-york-city" ? " State" : ""} residents` : "Everyone");
const venueWho = (v) => [...new Set([...v.free, ...(v.standing ? [v.standing] : [])].map((o) => o.who))];
const link = (v) => `<a href="#${e(v.id)}">${e(v.short)}</a>`;

/** "Jan 4-8, 11-19, 26-28; Feb 2-4" from a sorted date list. */
export function compactDates(list) {
  const runs = [];
  for (const d of list) { const last = runs.at(-1); if (last && addDays(last[1], 1) === d && d.slice(0, 7) === last[0].slice(0, 7)) last[1] = d; else runs.push([d, d]); }
  const months = new Map();
  for (const [a, b] of runs) { const m = a.slice(0, 7); months.set(m, [...(months.get(m) ?? []), a === b ? `${Number(a.slice(8))}` : `${Number(a.slice(8))}-${Number(b.slice(8))}`]); }
  return [...months].map(([m, xs]) => `${MONTHS[Number(m.slice(5)) - 1]} ${xs.join(", ")}`).join("; ");
}

/** First full weekend of the month (Saturday and Sunday), this month or next. */
export function firstFullWeekend(today) {
  for (let m = 0; m < 2; m++) {
    const base = noon(`${today.slice(0, 7)}-01`); base.setUTCMonth(base.getUTCMonth() + m);
    let sat = base.toISOString().slice(0, 10);
    while (dow(sat) !== 6) sat = addDays(sat, 1);
    if (addDays(sat, 1) >= today) return [sat, addDays(sat, 1)];
  }
  return null;
}

export function freeMuseumPage(slug, today = easternDate()) {
  const { r, venues, days } = freeMuseumData(slug, today);
  const path = freeMuseumPath(slug), url = `https://familytripwise.com/${path}`;
  const next = days[0] ?? null;
  const restricted = (who) => who !== "everyone";
  const hasState = venues.some((v) => venueWho(v).some(restricted));
  const mixed = venues.some((v) => venueWho(v).includes("everyone")) && hasState;
  const kids = [r.small_kids].flat().find((k) => venues.some((v) => v.id === k.venue && v.days.length)) ?? null;
  const kidsVenue = kids && venues.find((v) => v.id === kids.venue);
  const chip = (label, strong, small) => `          <p class="holiday-answer-figure"><span>${label}</span><strong>${strong}</strong><small>${small.replace(/(\d(?:am|pm)?)-(\d)/g, "$1\u2011$2")}</small></p>`;
  const cityLine = (v) => [v.price?.floor ? "adults' tickets only" : "", v.price?.city_only ? `${r.city} price` : "", v.cost?.city ? `${v.cost.city} for ${r.city_label ?? r.city} residents` : ""].filter(Boolean).join("; ");
  const saves = (v) => (v.cost ? `Saves ${v.cost.text}${v.price.floor ? "" : " for a family of 4"}${cityLine(v) ? ` (${cityLine(v)})` : ""}.` : "");
  const flag = (d) => `${d.special ? ", holiday hours" : ""}${d.unposted ? ", date not posted yet" : ""}`;
  const nb = (html) => html.replace(/\b\d[\d:]*(?:am|pm)?-\d[\d:]*(?:am|pm)?\b/g, (m) => `<span class="holiday-nowrap">${m}</span>`);
  // `skip`: dates that don't suit small kids, such as evening-only free nights.
  const kidsDay = kidsVenue?.days.find((d) => !kids.skip?.includes(d.date)) ?? null;
  const nbTime = (t) => `<span class="holiday-nowrap">${e(t)}</span>`;
  const chips = [
    ...(next ? [chip(`Next free day${r.gap_note && isLive(r.gap_note, today) ? " we confirmed" : ""}${hasState && next.items.every((i) => i.who === next.items[0].who && restricted(i.who)) ? ` for ${e(r.who_labels ? whoText(r, next.items[0].who) : `${r.state} residents`)}` : ""}`, `${e(dayLabel(next.date))}`,
      `${e(next.items.map((i) => `${i.v.short}${next.items.length > 1 && i.unposted ? " (date not posted yet)" : ""}`).join(" + "))}${next.items.length === 1 && next.items[0].hours ? `, ${e(next.items[0].hours)}` : ""}${next.items.length === 1 ? flag(next.items[0]) : ""}.${next.items.length === 1 ? ` ${e(saves(next.items[0].v))}` : ""}${mixed && next.items.every((i) => !restricted(i.who)) ? " Open to anyone." : ""}${next.items.length === 1 && next.items[0].v.chip_note && isLive(next.items[0].v.chip_note, today) ? ` ${e(next.items[0].v.chip_note.text)}` : ""}`)] : []),
    ...(!r.visitor_chip.venue || venues.some((v) => v.id === r.visitor_chip.venue) ? [chip(e(r.visitor_chip.label), e(r.visitor_chip.strong), e(r.visitor_chip.small))] : []),
    ...(kidsDay ? [chip(e(kids.label), e(kidsVenue.short), `${e(dayLabel(kidsDay.date))}, ${e(kidsDay.hours)}${flag(kidsDay)}. ${e(kids.small)}`)] : [])
  ];
  const item = (i) => `<span class="holiday-plan-step">${link(i.v)} ${i.hours ? nbTime(i.hours) : "(check hours)"}${mixed && restricted(i.who) ? ` · ${e(whoText(r, i.who))}` : ""}${i.v.row_note ? ` · ${e(i.v.row_note)}` : ""}${i.tag ?? i.v.book_tag ? ` · ${e(i.tag ?? i.v.book_tag)}` : ""}${i.special ? " · holiday hours" : ""}${i.unposted ? " · date not posted yet" : ""}</span>`;
  const shown = days.slice(0, r.table_days ?? TABLE_DAYS);
  const dayRows = shown.map((d) => `              <tr><th scope="row" class="holiday-nowrap">${e(dayLabel(d.date))}</th><td>${d.items.map(item).join("")}</td></tr>`).join("\n");
  // One next date per group that can use it, so a visitor never reads a residents-only date as theirs.
  const nextFree = (v) => {
    const whos = venueWho(v), label = (who) => (mixed && (restricted(who) || whos.length > 1) ? ` (${restricted(who) ? r.who_short?.[who] ?? whoText(r, who) : "everyone"})` : "");
    const parts = whos.flatMap((who) => { const d = v.days.find((x) => x.who === who); return d ? [`${md(d.date)}${d.unposted ? " (not posted yet)" : ""}${label(who)}`] : []; });
    if (v.standing) parts.push(`${v.standing.short}${label(v.standing.who)}`);
    return parts.length ? parts.join("; ") : "Any day";
  };
  const saveRows = [...venues].sort((a, b) => (b.cost?.n ?? -1) - (a.cost?.n ?? -1)).map((v) => `              <tr><th scope="row">${link(v)}<small>${e(v.what)}</small><small class="holiday-when-inline">Next free: ${e(nextFree(v))}</small></th><td class="holiday-when">${e(nextFree(v))}</td><td class="holiday-cost">${v.cost ? `${e(v.cost.text)}${cityLine(v) ? `<small>${e(cityLine(v))}</small>` : ""}` : "<small>Price not posted</small>"}</td></tr>`).join("\n");
  const visitorCost = (x) => (x.cost === 0 ? "Free" : `$${Math.round(2 * x.adult + 2 * (x.child ?? 0))}`);
  const visitorRows = r.visitors.rows.filter((x) => isLive(x, today)).map((x) => `              <tr><th scope="row">${x.url ? `<a href="${e(x.url)}">${e(x.name)}</a>` : e(x.name)}<small>${nb(e(x.note))}</small></th><td class="holiday-cost">${e(visitorCost(x))}</td></tr>`).join("\n");
  const sources = (facts) => { const seen = new Map(); for (const f of facts) if (!seen.has(f.url)) seen.set(f.url, f); return [...seen].map(([u, f]) => `<a href="${e(u)}">${e(new URL(u).hostname.replace(/^www\./, ""))}</a> (read ${e(md(f.read))}${f.copy_undated ? ", saved copy, no date" : ""})`).join(", "); };
  const listed = (v) => v.days.filter((d) => v.free.some((o) => o.dates && offerDates(o).includes(d.date))).map((d) => d.date);
  const card = (v) => {
    const all = listed(v), special = v.days.filter((d) => d.special);
    const shownDates = all.length > 8 ? all.slice(0, 8) : all;
    const nextText = all.length > 1 && !special.length ? ` ${v.dates_label ?? "Next:"} ${compactDates(shownDates).replace(/([A-Z][a-z]{2}) (\d)/g, "$1\u00a0$2")}${all.length > shownDates.length ? " and more below" : ""}.` : "";
    const who = v.who_text ?? venueWho(v).map((w) => (restricted(w) ? `${whoText(r, w)}${v.who_when?.[w] ? ` ${v.who_when[w]}` : ""}.` : v.who_when?.everyone ? `Everyone ${v.who_when.everyone}.` : "Everyone. Its page sets no residency rule.")).join(" ");
    return `          <article class="holiday-card" id="${e(v.id)}">
            <h3>${e(v.name)}</h3>
            <p class="holiday-place">${e(v.what)}</p>
            ${v.cost ? `<p class="holiday-figure">Saves ${e(v.cost.text)}<small>${cityLine(v) ? `${e(cityLine(v).replace(/^[a-z]/, (c) => c.toUpperCase()))}. ` : ""}Normal cost: ${nb(e(v.price.basis))}</small></p>` : `<p class="holiday-figure holiday-figure-text">Saves the full ticket price<small>${nb(e(v.price_note))}</small></p>`}
            <ul>
              <li><strong>Who:</strong> ${e(who)}</li>
              <li><strong>When:</strong> ${special.map((d) => `${e(dayLabel(d.date))}: ${nbTime(d.hours)} (holiday hours). `).join("")}${nb(e(liveText(v.when_text, today) + nextText))}</li>
${v.kids ? `              <li><strong>With small kids:</strong> ${nb(e(liveText(v.kids, today)))}</li>
` : ""}              <li><strong>The catch:</strong> ${nb(e(liveText(v.catch, today)))}</li>
            </ul>
            <p><a href="${e(v.url)}">Official page: rules and tickets</a></p>
            <details class="ds-card-more"><summary>${all.length > shownDates.length ? "All dates, how to book, sources" : "How to book, and sources"}</summary>
${all.length > shownDates.length ? `              <p><strong>${v.free.some((o) => o.weekly != null) ? "Every full free day posted" : "Every date posted"}:</strong> ${nb(e(compactDates(all)))}.</p>
` : ""}              <p>${e(liveText(v.book, today))}</p>
              <p class="holiday-source">Sources: ${sources(v.facts)}.</p>
            </details>
          </article>`;
  };
  const boa = r.boa && firstFullWeekend(today);
  const unconfirmed = (r.unconfirmed ?? []).filter((x) => isLive(x, today));
  const allFacts = [...r.venues.flatMap((v) => v.facts), ...r.visitors.facts, ...(r.boa ? [r.boa.fact] : []), ...(r.unconfirmed ?? []).map((x) => x.fact)];
  const lastRead = allFacts.map((f) => f.read).sort().at(-1);
  const body = `    <main id="main" class="holiday-page brand-hero-beside">
      <section class="page-hero">
        <div class="container">
          <div class="brand-hero-grid">
          <div>
          <p class="eyebrow">${e(r.city)} · Free with kids</p>
          <h1>${e(r.h1).replace(r.city, r.city.replaceAll(" ", "&nbsp;"))}</h1>
          <p>${e(liveText(r.lead, today))}</p>
          <p class="contributor-credit">By <a href="../${milesContributor.path}">${milesContributor.name}</a> (AI) · <a href="#how-we-check">checked&nbsp;${e(md(lastRead)).replaceAll(" ", "&nbsp;")}</a></p>
          </div>
          <!--free-hero-photo-->
          </div>
        </div>
      </section>
      <section id="holiday-answer" class="container answer-box" aria-label="The short answer">
        <div class="holiday-answer-figures">
${chips.join("\n")}
        </div>
        <ul>
${r.bullets.filter((b) => isLive(b, today)).map((b) => `          <li>${nb(b.text)}</li>`).join("\n")}
        </ul>
      </section>
${shown.length ? `      <section class="container page-section" aria-labelledby="free-dates-title">
        <h2 id="free-dates-title">The next free days${hasState && !mixed ? ` (${e(r.state)} residents)` : ""}</h2>
        <div class="holiday-table-wrap">
          <table class="holiday-table holiday-table-days">
            <caption>${shown.length === 1 ? "The next free date" : `The next ${shown.length} free dates`}${shown.some((d) => d.items.some((i) => i.unposted || i.v.row_note || !i.hours)) ? `; ${e(r.caption_note ?? "check the ones we marked")}` : ""}.${mixed ? " Open to everyone unless marked." : ""}${days.length > shown.length ? " Later dates are in each museum's card." : ""}</caption>
            <thead><tr><th scope="col">Day</th><th scope="col">Free that day</th></tr></thead>
            <tbody>
${dayRows}
            </tbody>
          </table>
        </div>${r.table_note ? `
        <p class="holiday-note">${nb(liveText(r.table_note, today))}</p>` : ""}${r.gap_note && isLive(r.gap_note, today) ? `
        <p class="holiday-note">${nb(e(r.gap_note.text))}</p>` : ""}
      </section>
      <section class="container page-section" aria-labelledby="free-saves-title">
        <h2 id="free-saves-title">What a free day saves a family of 4</h2>
        <div class="holiday-table-wrap">
          <table class="holiday-table holiday-table-city">
            <caption>Estimate: normal tickets for 2 adults and 2 kids (5 and 8). ${r.price_note ? `${e(r.price_note)} ` : ""}${venues.some((v) => /[+]/.test(v.cost?.text ?? "")) ? '"+" means kids\' tickets or pricier dates add to it. ' : ""}Each card shows how we added it up.</caption>
            <thead><tr><th scope="col">Museum</th><th scope="col">Next free</th><th scope="col">You save</th></tr></thead>
            <tbody>
${saveRows}
            </tbody>
          </table>
        </div>
      </section>` : ""}
      <section class="container page-section" aria-labelledby="free-visitors-title">
        <h2 id="free-visitors-title">${e(r.visitors.title)}</h2>
        <p>${e(r.visitors.intro)}</p>
        <div class="holiday-table-wrap">
          <table class="holiday-table">
            <caption>Cost for 2 adults and 2 kids (5 and 8), on any open day.</caption>
            <thead><tr><th scope="col">Place</th><th scope="col" class="holiday-nowrap">For 4</th></tr></thead>
            <tbody>
${visitorRows}
            </tbody>
          </table>
        </div>${boa ? `
        <ul class="holiday-picks">
          <li><strong>Have a Bank of America card?</strong> It gets the cardholder in free on the first full weekend of each month (next: <span class="holiday-nowrap">${e(md(boa[0]))}-${e(boa[0].slice(5, 7) === boa[1].slice(5, 7) ? String(Number(boa[1].slice(8))) : md(boa[1]))}</span>). The <a href="${e(r.boa.fact.url)}">program page</a> doesn't say kids are included.</li>
          <li><strong>Where it works:</strong> ${e(r.boa.text)}.</li>
        </ul>` : ""}
        <p class="holiday-note">Sources: ${sources([...r.visitors.facts, ...(r.boa ? [r.boa.fact] : [])])}.</p>
      </section>
${venues.length ? `      <section class="container page-section" aria-labelledby="free-cards-title">
        <h2 id="free-cards-title">Museum by museum</h2>
        <div class="holiday-cards">
${venues.map(card).join("\n")}
        </div>
      </section>
` : ""}${unconfirmed.length ? `      <section class="container page-section" aria-labelledby="free-unconfirmed-title">
        <h2 id="free-unconfirmed-title">${e(r.unconfirmed_title ?? "Reported, but check first")}</h2>
${r.unconfirmed_intro ? `        <p>${e(r.unconfirmed_intro)}</p>
` : ""}        <ul class="holiday-picks">
${unconfirmed.map((x) => `          <li>${x.text}</li>`).join("\n")}
        </ul>
      </section>
` : ""}      <section class="container page-section" aria-labelledby="free-more-title">
        <h2 id="free-more-title">${e(r.links_title ?? "Plan the rest of the day")}</h2>
        <p>${r.links.map(([href, text]) => `<a href="${e(href)}">${e(text)}</a>`).join(" · ")}</p>
        <p>Free museum days in other cities: ${FREE_MUSEUM_CITIES.filter((c) => c !== slug).map((c) => `<a href="./${c}.html">${e(freeMuseumRecord(c).city)}</a>`).join(" · ")}</p>
      </section>
      <section class="container trust-panel" id="how-we-check" aria-label="How we check">
        <p><strong>How we check:</strong> we read each museum's own page (last read ${e(longDate(lastRead))}) and list only dates it posts or that follow its posted rule (such as "first Tuesday"), unless we say otherwise. We have not visited for this page. Dates drop off once they pass.</p>
        <p>Museums change free days, sometimes at short notice: open the official page before you go. Corrections: <a href="mailto:hello@familytripwise.com">hello@familytripwise.com</a>. <a href="../about.html">How we work</a>.</p>
      </section>
    </main>`;
  const html = `<!doctype html>
<html lang="en">
  <head>
    <meta charset="utf-8">
    <meta name="viewport" content="width=device-width, initial-scale=1">
    <title>${e(r.title)}</title>
    <meta name="description" content="${e(r.description)}">
    <link rel="canonical" href="${url}">
    <link rel="stylesheet" href="../styles.css">
  </head>
  <body>
    ${siteHeader("../", path)}
${body}
    ${siteFooter("../", path)}
  </body>
</html>
`;
  const img = imageLock[r.hero.slug];
  const publicDomain = /^(CC0|Public domain)/i.test(img.license);
  const photo = (loading) => `<img src="../${e(img.path)}"${r.hero.position ? ` style="object-position:${e(r.hero.position)}"` : ""} alt="${e(r.hero.alt)}" width="${img.width}" height="${img.height}" loading="${loading}"${loading === "eager" ? ' fetchpriority="high"' : ""} decoding="async">
          <figcaption>${e(r.hero.caption)} Photo: ${e(img.artist)} via <a href="${e(img.source_page)}">Wikimedia Commons</a>, ${publicDomain ? e(img.license) : `<a href="${e(img.license_url)}">${e(img.license)}</a>`}. Resized and cropped.</figcaption>`;
  // As on the Christmas city pages: beside the h1 from 1024px, a banner under the answer box below that; each width shows it once.
  return withLinkPreview(placeSitePageHero(html, path, photo("lazy")), path).replace("<!--free-hero-photo-->", () => `<figure class="licensed-photo brand-hero-photo">
          ${photo("eager")}
          </figure>`);
}

export function writeFreeMuseumPages(writeSite, today = easternDate()) {
  for (const slug of FREE_MUSEUM_CITIES) writeSite(freeMuseumPath(slug), freeMuseumPage(slug, today));
}

// One line on the city's things-to-do page, after the basis note under "Activity decision table".
const GUIDE_LINKS = {
  "things-to-do/chicago-with-kids.html": ["chicago", "Live in Illinois?", "the next free museum days"],
  "things-to-do/new-york-city-with-kids.html": ["new-york-city", "Want free entry?", "the next free museum and zoo days"]
};
export const freeMuseumLinkPages = Object.keys(GUIDE_LINKS);
export function addFreeMuseumLink(html, path) {
  if (!GUIDE_LINKS[path]) return html;
  const [slug, label, text] = GUIDE_LINKS[path];
  if (html.includes('class="free-museum-link"')) return html;
  const at = /(<h2>Activity decision table<\/h2>\s*<\/div>\s*<p class="review-label">[\s\S]*?<\/p>)/;
  if (!at.test(html)) throw new Error(`free museum link: no decision table on ${path}`);
  return html.replace(at, `$1\n        <p class="free-museum-link"><strong>${label}</strong> See <a href="../${freeMuseumPath(slug)}">${text}</a>.</p>`);
}
