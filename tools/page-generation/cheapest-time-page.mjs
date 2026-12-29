// /cheapest-time/<place>.html (QUEUE G26, OWNER D87; spec docs/plan/cheapest-time-pages-2027-01.md).
// Page 1: New York City. Every figure is computed from the DataForSEO receipt
// docs/research/dataforseo-g26-cheapest-time-2026-12-29.json (`comparisons` and `searches`), so the page, its CSV and its
// Dataset markup cannot disagree. Google Hotels listed prices for 2 adults and kids 5 and 8, one room, per night, seen
// Dec 29, 2026: listings, not quotes. A date leaves the page 7 days before check-in; the page refuses to build once the
// comparison date itself would leave (refresh first: monthly, first week of each month).
import { readFileSync } from "node:fs";
import { siteHeader, siteFooter } from "./site-chrome.mjs";
import { withLinkPreview } from "./link-previews.mjs";
import { placeSitePageHero } from "./hero-photos.mjs";
import { easternDate } from "./sitemap.mjs";

const RECEIPT = "docs/research/dataforseo-g26-cheapest-time-2026-12-29.json";
const receipt = () => JSON.parse(readFileSync(new URL(`../../${RECEIPT}`, import.meta.url), "utf8"));
const imageLock = JSON.parse(readFileSync(new URL("../images/commons-images.lock.json", import.meta.url), "utf8"));
const MONTHS = ["Jan", "Feb", "Mar", "Apr", "May", "Jun", "Jul", "Aug", "Sep", "Oct", "Nov", "Dec"];
export const MIN_HOTELS = 10;
const LEAVE_DAYS = 7;

const e = (v) => String(v ?? "").replaceAll("&", "&amp;").replaceAll("<", "&lt;").replaceAll(">", "&gt;").replaceAll('"', "&quot;").replaceAll("'", "&#39;");
const usd = (n) => `$${Math.round(n).toLocaleString("en-US")}`;
const pct = (v) => (v > 0 ? `+${v}%` : v < 0 ? `−${Math.abs(v)}%` : "same");
const md = (iso) => { const [, m, d] = iso.split("-").map(Number); return [MONTHS[m - 1], d]; };
const span = (a, b) => { const [m1, d1] = md(a), [m2, d2] = md(b); return m1 === m2 ? `${m1} ${d1}-${d2}` : `${m1} ${d1} - ${m2} ${d2}`; };
const addDays = (iso, n) => new Date(Date.parse(`${iso}T12:00:00Z`) + n * 86400000).toISOString().slice(0, 10);

// US school-break notes per sampled weekend (calendar facts only; districts differ, so "many" and "some").
const NYC_BREAKS = {
  "2027-02-12": "Presidents' Day weekend (Mon Feb 15)",
  "2027-03-12": "Spring break in some districts",
  "2027-04-09": "Spring break in some districts",
  "2027-07-16": "Summer break",
  "2027-08-13": "Summer break"
};
// Family hotels we already cover (where-to-stay/new-york-city-family-hotels.html and the rooms page), by receipt title.
const NYC_HOTELS = ["New York Marriott Marquis", "The Empire Hotel", "Lotte New York Palace", "Conrad New York Downtown"];
const NYC_HOTEL_DATES = ["nyc-2027-02-05-2n", "nyc-2027-08-13-2n", "nyc-2027-10-15-2n"];
const LV_BREAKS = {
  "2027-03-12": "Spring break in some districts",
  "2027-04-09": "Spring break in some districts",
  "2027-04-11": "Spring break in some districts",
  "2027-06-11": "Summer break in many districts",
  "2027-07-16": "Summer break",
  "2027-07-18": "Summer break",
  "2027-08-20": "Summer break in some districts"
};
// Excalibur and New York-New York are on our Las Vegas family hotel page; the other three are big Strip hotels priced on all three dates.
const LV_HOTELS = ["Excalibur Hotel & Casino", "New York-New York Hotel & Casino", "Luxor Hotel & Casino", "Flamingo Las Vegas", "Bellagio Hotel & Casino"];
const LV_HOTEL_DATES = ["lv-2027-02-05-2n", "lv-2027-07-16-2n", "lv-2027-07-18-3n"];

export const PLACES = {
  "new-york-city": {
    slug: "new-york-city", name: "New York City", short: "New York", key: "new-york-city", prefix: "nyc-", nights: 2,
    hero: { slug: "new-york-city-brooklyn-bridge-park-skyline-2014", alt: "The Manhattan skyline seen across the East River from Brooklyn Bridge Park." },
    breaks: NYC_BREAKS, hotels: NYC_HOTELS, hotelDates: NYC_HOTEL_DATES, leaveOut: ["2027-08-20"],
    links: [["../where-to-stay/new-york-city-family-hotels.html", "Family hotels in New York City, with prices"], ["../where-to-stay/new-york-city-family-hotel-rooms.html", "Room setups that sleep 4"], ["../family-itinerary/new-york-city-with-kids.html", "A 3-day New York itinerary with kids"]]
  },
  "las-vegas": {
    slug: "las-vegas", name: "Las Vegas", short: "Las Vegas", key: "las-vegas", prefix: "lv-", nights: 2,
    hero: { slug: "las-vegas-strip-from-strat-2025", alt: "The Las Vegas Strip from high above, looking south from The STRAT tower.", credit: '<a href="https://david.aughinbaugh.com">Robert Conforti for the David Aughinbaugh II Photo Collection</a>' },
    breaks: LV_BREAKS, hotels: LV_HOTELS, hotelDates: LV_HOTEL_DATES, leaveOut: [],
    // Sunday-to-Wednesday stay against the Friday-to-Sunday just before it, same hotels (from `searches`).
    pairs: [["lv-2027-07-18-3n", "lv-2027-07-16-2n"], ["lv-2027-04-11-3n", "lv-2027-04-09-2n"]],
    links: [["../where-to-stay/las-vegas-family-hotels.html", "Family hotels in Las Vegas, with fees and pools"], ["../where-to-stay/las-vegas-family-hotel-rooms.html", "Room setups that sleep 4"], ["../family-itinerary/las-vegas-with-kids.html", "A Las Vegas itinerary with kids"]]
  }
};
export const cheapestTimePath = (slug) => `cheapest-time/${slug}.html`;
export const cheapestTimeCsv = (slug) => `downloads/cheapest-time-${slug}.csv`;
export const cheapestTimeUrls = () => Object.keys(PLACES).map((s) => `https://familytripwise.com/${cheapestTimePath(s)}`);

/** Rows still on the page today: ≥ MIN_HOTELS hotels, not left out, check-in more than 7 days away. */
export function cheapestTimeData(slug = "new-york-city", today = easternDate(), r = receipt()) {
  const p = PLACES[slug];
  const c = r.comparisons[p.key];
  const base = c.dates.find((d) => d.label === c.base);
  if (today >= addDays(base.check_in, -LEAVE_DAYS)) throw new Error(`cheapest-time ${slug}: the comparison weekend ${base.check_in} is within ${LEAVE_DAYS} days; refresh the receipt first`);
  const rows = c.dates
    .filter((d) => !p.leaveOut.includes(d.check_in) && d.hotels_compared >= MIN_HOTELS && d.headline_ok)
    .filter((d) => today < addDays(d.check_in, -LEAVE_DAYS))
    .map((d) => ({ ...d, span: span(d.check_in, d.check_out), brk: p.breaks[d.check_in] ?? "", isBase: d.label === c.base }));
  const others = rows.filter((d) => !d.isBase);
  const dearest = others.reduce((a, b) => (b.median_change_vs_base_pct > a.median_change_vs_base_pct ? b : a));
  const topDollar = others.reduce((a, b) => (b.median_nightly_usd > a.median_nightly_usd ? b : a));
  const low = rows.filter((d) => d.median_change_vs_base_pct <= 0);
  const kids = rows.filter((d) => /Summer/.test(d.brk)).sort((a, b) => a.median_change_vs_base_pct - b.median_change_vs_base_pct)[0] ?? null;
  const pres = rows.find((d) => /Presidents/.test(d.brk)) ?? null;
  const byLabel = (label) => r.searches.find((x) => x.label === label);
  const priceOf = (label, name) => byLabel(label)?.results.find((x) => x.title === name)?.price ?? null;
  const hotelRows = p.hotels.map((name) => ({ name, prices: p.hotelDates.map((label) => priceOf(label, name)) })).filter((h) => h.prices.filter((v) => v != null).length >= 3);
  const hotelDates = p.hotelDates.filter((label) => rows.some((x) => x.label === label) || label === c.base);
  // Weekday pairs: each hotel against itself, the later stay vs the weekend just before; gone once either starts within 7 days.
  const skip = new Set(c.excluded_for_price_spread_over_4x ?? []);
  const median = (xs) => { const a = [...xs].sort((x, y) => x - y), m = a.length >> 1; return a.length % 2 ? a[m] : (a[m - 1] + a[m]) / 2; };
  const pairs = (p.pairs ?? []).map(([a, b]) => {
    const A = byLabel(a), B = byLabel(b);
    if (today >= addDays(B.check_in, -LEAVE_DAYS)) return null;
    const names = A.results.filter((h) => h.price && !skip.has(h.title) && priceOf(b, h.title)).map((h) => h.title);
    const ch = names.map((n) => (priceOf(a, n) / priceOf(b, n) - 1) * 100);
    return { span: span(A.check_in, A.check_out), weekend: span(B.check_in, B.check_out), hotels: names.length, cheaper: ch.filter((v) => v < 0).length,
      change: Math.round(median(ch)), night: median(names.map((n) => priceOf(a, n))), weekendNight: median(names.map((n) => priceOf(b, n))) };
  }).filter(Boolean);
  const seen = r.collected_at.slice(0, 10);
  return { p, base: { ...base, span: span(base.check_in, base.check_out) }, rows, low, dearest, topDollar, kids, pres, hotelRows, hotelDates, pairs, seen, limitations: r.limitations, excluded: [...skip] };
}

const seenLong = (iso) => { const [m, d] = md(iso); return `${m} ${d}, ${iso.slice(0, 4)}`; };

const DAYS = ["Sun", "Mon", "Tue", "Wed", "Thu", "Fri", "Sat"];
const dow = (iso) => DAYS[new Date(`${iso}T12:00:00Z`).getUTCDay()];
/** "Sun-Wed" for a stay that isn't Friday to Sunday; "" for the usual weekend. */
const stayDays = (x) => (dow(x.check_in) === "Fri" && dow(x.check_out) === "Sun" ? "" : `${dow(x.check_in)}-${dow(x.check_out)}`);
/** Largest gap, in points, between "change" and the change of the two typical prices (method note). */
const gap = (d) => { const g = Math.max(...d.rows.filter((x) => !x.isBase).map((x) => Math.abs((x.median_nightly_usd / x.same_hotels_base_usd - 1) * 100 - x.median_change_vs_base_pct))); return Math.max(5, Math.ceil(g / 5) * 5); };
const labelRow = (d, label) => d.rows.find((x) => x.label === label) ?? null;
const OFFICIAL_LV = { url: "https://epubs.nsla.nv.gov/statepubs/epubs/651944-2025.pdf", jul: 154.76, oct: 203.88 };
const HEAT_LV = { url: "https://www.weather.gov/media/vef/Las_Vegas_climate_book_July.pdf", text: "103-105°F" };

function nycCopy({ d, p, base, rows, topDollar, kids, pres, lowSpans, lowRange, fall }) {
  return {
    title: `Cheapest Time to Visit ${p.name}: ${rows.length} Weekends Priced`,
    h1: `Cheapest time to visit ${p.name} in 2027`,
    description: `We priced the same ${p.short} hotels for a family of 4 on ${rows.length} weekends of 2027. Late January and February were cheapest; fall cost about twice as much.`,
    lead: `Late January and February 2027: about ${usd(base.median_nightly_usd)} a night for a family of 4, one room. Mid-October: ${usd(topDollar.median_nightly_usd)} a night.`,
    chips: [
      ["Cheapest: late Jan and Feb", `${e(usd(base.median_nightly_usd))} a night`, `Family of 4, one room, before taxes. ${e(lowSpans.join(", "))}: typically ${e(lowRange)}.`],
      ...(kids ? [["Cheapest summer-break weekend", `${e(kids.span)} · ${e(usd(kids.median_nightly_usd))}`, `${e(pct(kids.median_change_vs_base_pct))} vs ${e(base.span)} at the same ${kids.hotels_compared} hotels.`]] : []),
      ["Priciest: fall", `${e(topDollar.span)} · ${e(usd(topDollar.median_nightly_usd))}`, `${e(pct(topDollar.median_change_vs_base_pct))} vs ${e(base.span)} at the same ${topDollar.hotels_compared} hotels. Biggest jump: ${e(d.dearest.span)}, ${e(pct(d.dearest.median_change_vs_base_pct))} (all ${d.dearest.hotels_compared} matched hotels cost more).`]
    ],
    lis: [
      ...(pres ? [`<strong>Presidents' Day weekend (${e(pres.span)}):</strong> typically ${pres.median_change_vs_base_pct}% more than a normal February weekend.`] : []),
      `<strong>NYC Hotel Week:</strong> 25% off the hotel's own website rate, stays Jan 2 - Feb 11, 2027 (official page, read ${e(seenLong(d.seen))}). Not taken off our prices.`
    ],
    unit: "weekend", tableTitle: "Every weekend we priced", tableHead: "Weekend, 2027",
    caption: `Typical price per night of the same Manhattan hotels, Friday to Sunday, compared with ${e(base.span)}.`,
    hotelsTitle: "Same hotel, different weekend", colHead: (label) => md(labelRow(d, label)?.check_in ?? base.check_in).join(" "),
    hotelCaption: `Listed price per night for the weekend starting that Friday (2 nights), family of 4, one room, before taxes and fees; seen ${e(seenLong(d.seen))}.`,
    doLis: [
      `<strong>Flexible?</strong> Go late January or February; Hotel Week ends Feb 11.`,
      `<strong>Tied to school breaks?</strong> Presidents' Day weekend costs a little more; mid-August is the cheapest summer weekend we priced.`,
      `<strong>Avoid fall weekends</strong> if price matters: September to November cost about ${fall}.`
    ],
    howCheck: "we searched Google Hotels for family hotels in Manhattan on each weekend and compared each hotel with itself. We have not booked these rooms.",
    methodLis: [
      `NYC Hotel Week (official terms): 25% off the rate on the hotel's own website, taxes and fees not included, limited rooms, blackout dates possible, can't be combined. Our prices are Google listings, so don't take 25% off them.`,
      `One sample weekend a month (more in January and February): a weekend is not the whole month.`,
      `Weekends with fewer than ${MIN_HOTELS} hotels priced are left out (Aug 20-22 had 7). Hotels whose price moved more than 4 times between weekends would be left out; none were.`
    ]
  };
}

function lvCopy({ d, p, base, rows, topDollar, fall }) {
  const cheap = rows.filter((x) => !x.isBase).sort((a, b) => a.median_change_vs_base_pct - b.median_change_vs_base_pct)[0];
  const pair = d.pairs[0] ?? null;
  const jan = rows.find((x) => x.check_in < base.check_in) ?? null;
  const less = (v) => `${Math.abs(v)}% less`;
  return {
    title: "Cheapest Time to Go to Las Vegas With Kids: Dates Priced",
    h1: "Cheapest time to go to Las Vegas with kids in 2027",
    description: `Same Las Vegas hotels priced for a family of 4 on ${rows.length} dates of 2027: Sunday to Wednesday beat the weekend before. Resort fees extra.`,
    lead: pair
      ? `Go Sunday to Wednesday. In July, ${pair.cheaper === pair.hotels ? `all ${pair.hotels}` : `${pair.cheaper} of ${pair.hotels}`} hotels we compared cost less ${pair.span} (Sun-Wed) than on the weekend just before (${pair.weekend}), typically ${less(pair.change)}. Resort fees and taxes are extra.`
      : `Cheapest dates for a family of 4 at the same hotels, 2027. Resort fees and taxes are extra.`,
    chips: [
      [`Cheapest: ${e(stayDays(cheap) || "a weekend")}`, `${e(cheap.span)} · ${e(usd(cheap.median_nightly_usd))} a night`, `Family of 4, one room, before taxes and resort fees. ${e(pct(cheap.median_change_vs_base_pct))} vs ${e(base.span)} at the same ${cheap.hotels_compared} hotels.`],
      ["Cheapest weekend we priced", `${e(base.span)} · ${e(usd(base.median_nightly_usd))} a night`, jan ? `One weekend, not all of February: ${e(jan.span)} cost ${e(pct(jan.median_change_vs_base_pct))} at the same ${jan.hotels_compared} hotels.` : `One weekend, not all of February.`],
      ["Priciest date we priced", `${e(topDollar.span)} · ${e(usd(topDollar.median_nightly_usd))}`, `${e(pct(topDollar.median_change_vs_base_pct))} vs ${e(base.span)} at the same ${topDollar.hotels_compared} hotels. Mid-September and mid-October were close behind.`]
    ],
    lis: [
      ...d.pairs.map((x) => `<strong>Weekday vs weekend, ${e(x.span)}:</strong> Sun-Wed against ${e(x.weekend)} (Fri-Sun): ${x.cheaper} of ${x.hotels} hotels cheaper, typically ${less(x.change)}.`),
      `<strong>Resort fees and taxes are extra</strong> and in none of these prices. Most Las Vegas hotels add a nightly resort fee: add it to each night. The fees we have read, hotel by hotel: <a href="../where-to-stay/las-vegas-family-hotels.html">Las Vegas family hotels</a>.`,
      `<strong>Summer heat:</strong> normal July highs are ${HEAT_LV.text} (<a href="${HEAT_LV.url}">National Weather Service</a>, 1991-2020 normals). Cheap July rooms mean pool time early and indoor plans midday.`,
      `<strong>Official averages also put July lowest:</strong> across all Las Vegas hotels, July had the lowest average room rate of 2025 ($${OFFICIAL_LV.jul}) and October the highest ($${OFFICIAL_LV.oct}), for all guests, not families (<a href="${OFFICIAL_LV.url}">LVCVA</a>). Our July weekend was not cheap; the weekdays were.`,
      `<strong>Holidays not priced:</strong> Presidents' Day, Thanksgiving and Christmas weren't in this search.`
    ],
    unit: "date", tableTitle: "Every date we priced", tableHead: "Dates, 2027",
    caption: `Typical price per night of the same Strip-area hotels, compared with ${e(base.span)}. Friday to Sunday unless marked.`,
    hotelsTitle: "Same hotel: weekend or weekday", colHead: (label) => { const x = labelRow(d, label) ?? base; return `${x.span} (${stayDays(x) || "Fri-Sun"})`; },
    hotelCaption: `Listed price per night for each stay, family of 4, one room, before taxes and resort fees; seen ${e(seenLong(d.seen))}.`,
    doLis: [
      `<strong>Flexible?</strong> Arrive Sunday, leave Wednesday. In July that was typically ${pair ? less(pair.change) : "less"} than the weekend before.`,
      `<strong>Weekend only?</strong> Early February was the cheapest weekend we priced; fall weekends cost about ${fall}.`,
      `<strong>Summer with kids?</strong> The cheapest rooms come with the hottest days: plan the pool for mornings and indoor sights midday.`
    ],
    howCheck: "we searched Google Hotels for \"family hotels on the Strip\" on each date and compared each hotel with itself. We have not booked these rooms.",
    methodLis: [
      `"Weekday vs weekend" compares each hotel's Sunday-to-Wednesday price with its own price for the Friday-to-Sunday just before; hotels shown on both only.`,
      `One sample date a month (two in April and July): a date is not the whole month.`,
      `Hotels whose price moved more than 4 times between dates are left out: ${e(d.excluded.join(", "))}.`,
      `Official averages: LVCVA's 2025 year-end figures, all hotels and all guests; not family or Strip-only prices.`
    ]
  };
}


export function cheapestTimePage(slug = "new-york-city", today = easternDate()) {
  const d = cheapestTimeData(slug, today);
  const { p, base, rows, low, dearest, topDollar, kids, pres } = d;
  const path = cheapestTimePath(slug), url = `https://familytripwise.com/${path}`;
  const lowSpans = low.map((x) => x.span);
  const basis = `Seen ${seenLong(d.seen)} on Google Hotels for 2 adults and 2 kids (5 and 8), one room, per night, before taxes and fees. Listed prices, not quotes.`;
  const fallRows = rows.filter((x) => /^(Sep|Oct|Nov)/.test(x.span)).map((x) => 1 + x.median_change_vs_base_pct / 100);
  const fall = fallRows.length ? `${Math.min(...fallRows).toFixed(1)} to ${Math.max(...fallRows).toFixed(1)} times as much` : "more";
  const lowRange = `${usd(Math.min(...low.map((x) => x.median_nightly_usd)))} to ${usd(Math.max(...low.map((x) => x.median_nightly_usd)))}`;
  const t = (slug === "las-vegas" ? lvCopy : nycCopy)({ d, p, base, rows, low, dearest, topDollar, kids, pres, lowSpans, lowRange, fall, basis });
  const { title, description, lead } = t;
  const tr = (x) => `              <tr${x.isBase ? ' class="cheapest-base"' : ""}><th scope="row">${e(x.span)}${stayDays(x) || x.brk ? `<small>${e([stayDays(x), x.brk].filter(Boolean).join("; "))}</small>` : ""}</th><td class="holiday-cost">${e(usd(x.median_nightly_usd))}</td><td class="holiday-cost">${x.isBase ? "Baseline" : e(pct(x.median_change_vs_base_pct))}<small>${x.isBase ? `others compared with this; ${x.hotels_compared} hotels` : `${x.dearer} dearer, ${x.cheaper} cheaper of ${x.hotels_compared}`}</small></td></tr>`;
  const hotelHead = d.hotelDates.map((x) => `<th scope="col">${e(t.colHead(x))}</th>`).join("");
  const hotelCell = (v) => v == null ? `<td class="holiday-cost"><small>no price shown</small></td>` : `<td class="holiday-cost">${e(usd(v))}</td>`;
  const hotelTr = (h) => `              <tr><th scope="row">${e(h.name)}</th>${d.hotelDates.map((x) => hotelCell(h.prices[p.hotelDates.indexOf(x)])).join("")}</tr>`;
  const dataset = {
    "@context": "https://schema.org", "@type": "Dataset",
    name: `${p.name} family hotel prices by ${t.unit}, 2027`,
    description: `Typical Google Hotels listed price per night for the same ${p.short} hotels, 2 adults and 2 kids (5 and 8), one room, on ${rows.length} ${t.unit}s of 2027, seen ${d.seen}.`,
    url, creator: { "@type": "Organization", name: "Family Tripwise", url: "https://familytripwise.com/" },
    dateModified: d.seen, temporalCoverage: `${rows[0].check_in}/${rows.at(-1).check_out}`, isAccessibleForFree: true,
    license: "https://creativecommons.org/licenses/by/4.0/",
    distribution: { "@type": "DataDownload", encodingFormat: "text/csv", contentUrl: `https://familytripwise.com/${cheapestTimeCsv(slug)}` }
  };
  const body = `    <main id="main">
      <section class="page-hero">
        <div class="container">
          <p class="eyebrow">${e(p.name)} · When to go</p>
          <h1>${e(t.h1)}</h1>
          <p>${e(lead)}</p>
        </div>
      </section>
      <section id="cheapest-answer" class="container answer-box" aria-label="The short answer">
        <div class="holiday-answer-figures cheapest-figures">
${t.chips.map((c) => `          <p class="holiday-answer-figure"><span>${c[0]}</span><strong>${c[1]}</strong><small>${c[2]}</small></p>`).join("\n")}
        </div>
        <ul>
${t.lis.map((l) => `          <li>${l}</li>`).join("\n")}
          <li><strong>Basis:</strong> ${e(basis)}</li>
        </ul>
      </section>
      <section class="container page-section" aria-labelledby="cheapest-table-title">
        <h2 id="cheapest-table-title">${t.tableTitle}</h2>
        <div class="holiday-table-wrap">
          <table class="holiday-table holiday-study-table cheapest-table">
            <caption>${t.caption} Family of 4, one room, before taxes and fees; seen ${e(seenLong(d.seen))}.</caption>
            <thead><tr><th scope="col">${t.tableHead}</th><th scope="col">Typical night</th><th scope="col">Change, same hotels</th></tr></thead>
            <tbody>
${rows.map(tr).join("\n")}
            </tbody>
          </table>
        </div>
        <p class="holiday-download"><a class="button secondary" href="../${cheapestTimeCsv(slug)}" download>Download the ${t.unit}s (CSV)</a></p>
      </section>
      <section class="container page-section" aria-labelledby="cheapest-hotels-title">
        <h2 id="cheapest-hotels-title">${t.hotelsTitle}</h2>
        <div class="holiday-table-wrap">
          <table class="holiday-table holiday-study-table cheapest-hotels">
            <caption>${t.hotelCaption}</caption>
            <thead><tr><th scope="col">Hotel</th>${hotelHead}</tr></thead>
            <tbody>
${d.hotelRows.map(hotelTr).join("\n")}
            </tbody>
          </table>
        </div>
      </section>
      <section class="container page-section" aria-labelledby="cheapest-do-title">
        <h2 id="cheapest-do-title">What to do with this</h2>
        <ul>
${t.doLis.map((l) => `          <li>${l}</li>`).join("\n")}
        </ul>
        <p>${p.links.map(([href, text]) => `<a href="${href}">${e(text)}</a>`).join(" · ")}</p>
      </section>
      <section class="container trust-panel" id="how-we-check" aria-label="How we check">
        <p><strong>How we check:</strong> ${t.howCheck}</p>
        <details class="ds-card-more"><summary>Method and limits</summary>
          <ul>
            <li>"Typical" is the middle (median) price of the hotels shown on both that ${t.unit} and ${e(base.span)}; "dearer" and "cheaper" count those hotels.</li>
            <li>"Change" is the typical change of each hotel against its own ${e(base.span)} price, so it can differ from comparing the two typical prices (by up to about ${gap(d)} points here).</li>
${t.methodLis.map((l) => `            <li>${l}</li>`).join("\n")}
            <li>Taxes and resort fees aren't included and vary by hotel. A blank means no price was shown, not sold out.</li>
            <li>Each ${t.unit} leaves this page a week before it starts. We re-check in the first week of each month.</li>
            <li>Free to quote with a link to this page. Corrections: <a href="mailto:hello@familytripwise.com">hello@familytripwise.com</a>. Data: <a href="https://github.com/agarg21/family-tripwise/blob/main/${RECEIPT}">the search receipt</a>.</li>
          </ul>
        </details>
      </section>
    </main>`;
  const html = `<!doctype html>
<html lang="en">
  <head>
    <meta charset="utf-8">
    <meta name="viewport" content="width=device-width, initial-scale=1">
    <title>${e(title)}</title>
    <meta name="description" content="${e(description)}">
    <link rel="canonical" href="${url}">
    <link rel="stylesheet" href="../styles.css">
    <script type="application/ld+json">${JSON.stringify(dataset).replaceAll("<", "\\u003c")}</script>
  </head>
  <body>
    ${siteHeader("../", path)}
${body}
    ${siteFooter("../", path)}
  </body>
</html>
`;
  const img = imageLock[p.hero.slug];
  return placeSitePageHero(withLinkPreview(html, path), path, `<img src="../${e(img.path)}" alt="${e(p.hero.alt)}" width="${img.width}" height="${img.height}" loading="eager" fetchpriority="high" decoding="async">
          <figcaption>Photo: ${p.hero.credit ?? e(img.artist)} via <a href="${e(img.source_page)}">Wikimedia Commons</a>, <a href="${e(img.license_url)}">${e(img.license)}</a>. Resized.</figcaption>`);
}

const csvCell = (v) => `"${String(v ?? "").replaceAll('"', '""')}"`;
export function cheapestTimeCsvText(slug = "new-york-city", today = easternDate()) {
  const d = cheapestTimeData(slug, today);
  const head = ["Check-in", "Check-out", "Hotels compared", "Typical listed price per night (USD)", "Same hotels on the comparison weekend (USD)", "Change vs comparison weekend (%)", "Hotels dearer", "Hotels cheaper", "School break", "Party", "Seen on", "Source"];
  const rows = d.rows.map((x) => [x.check_in, x.check_out, x.hotels_compared, x.median_nightly_usd, x.same_hotels_base_usd, x.median_change_vs_base_pct, x.dearer, x.cheaper, x.brk,
    "2 adults, kids 5 and 8, one room; before taxes and fees", d.seen, "Google Hotels listings via DataForSEO; not quotes"]);
  return `${[head, ...rows].map((r) => r.map(csvCell).join(",")).join("\n")}\n`;
}

export function writeCheapestTimePages(writeSite, today = easternDate()) {
  for (const slug of Object.keys(PLACES)) {
    writeSite(cheapestTimePath(slug), cheapestTimePage(slug, today));
    writeSite(cheapestTimeCsv(slug), cheapestTimeCsvText(slug, today));
  }
}
