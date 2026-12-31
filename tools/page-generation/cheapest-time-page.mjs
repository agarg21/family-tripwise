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
const HI_BREAKS = {
  "2027-04-10": "Spring break in some districts",
  "2027-06-12": "Summer break in many districts",
  "2027-08-21": "Summer break in some districts"
};
// Big Waikiki hotels Google listed for "family resorts in Waikiki" and priced on all three dates (we have no Hawaii hotel page).
const HI_HOTELS = ["Hilton Hawaiian Village Waikiki Beach Resort", "Hyatt Regency Waikiki Beach Resort and Spa", "Sheraton Princess Kaiulani Waikiki Beach", "Waikiki Beach Marriott Resort & Spa", "\u2018Alohilani Resort Waikiki Beach", "Ala Moana Hotel"];
const HI_HOTEL_DATES = ["oahu-2027-02-06-7n", "oahu-2027-05-08-7n", "oahu-2027-06-12-7n"];
const CUN_BREAKS = {
  "2027-03-13": "Spring break in some districts",
  "2027-04-10": "Spring break in some districts",
  "2027-06-12": "Summer break in many districts",
  "2027-07-17": "Summer break",
  "2027-08-21": "Summer break in some districts"
};
// Resorts whose own pages say they take kids (docs/research/cheapest-time-cancun-kids-check-2026-12-31.md), priced on all three dates.
const CUN_HOTELS = ["Iberostar Selection Canc\u00fan", "Crown Paradise Club Canc\u00fan", "All Ritmo Cancun Resort & Waterpark", "Wyndham Grand Canc\u00fan All Inclusive Resort & Villas"];
const CUN_HOTEL_DATES = ["cun-2027-05-08-5n", "cun-2027-07-17-5n", "cun-2027-10-09-5n"];
// Adults-only on their own pages (riu.com, read Dec 30-31, 2026): out of every Cancun comparison.
export const CUN_ADULTS_ONLY = ["Hotel Riu Cancun", "Hotel Riu Palace Las Americas"];
const HURRICANE = { url: "https://www.nhc.noaa.gov/climo/", text: "June 1 to November 30" };
// Official averages, all hotels and all guests (not family prices): State of Hawaii DBEDT Hawaii Hotel Performance
// Reports (STR data), read Dec 29-30, 2026 (docs/research/cheapest-time-hawaii-2026-12-30.md). 2025 values are as
// restated in the 2026 reports. November 2026 not published yet (searched Dec 30); December 2026 not out.
const HI_REPORT = (ym) => `https://files.hawaii.gov/dbedt/economic/tourism/hotel-performance/Hotel-performance-${ym}.pdf`;
export const HI_OFFICIAL = {
  months: MONTHS,
  state2025: [383.00, 377.38, 376.40, 363.13, 337.11, 372.76, 384.40, 360.16, 314.72, 323.37, 344.96, 449.12],
  state2026: [382.67, 383.31, 376.00, 369.52, 344.61, 384.09, 398.12, 371.95, 324.84, 334.74, null, null],
  oahu2026: [287.11, 278.85, 274.19, 270.32, 264.37, 292.28, 307.45, 294.58, 265.31, 266.07, null, null],
  maui2026: [545.68, 560.42, 560.98, 544.08, 493.86, 562.93, 578.63, 525.74, 454.89, 458.60, null, null],
  big2026: [496.54, 482.48, 485.14, 483.45, 427.24, 474.58, 488.62, 471.02, 372.06, 398.33, null, null],
  kauai2026: [430.78, 431.98, 432.91, 435.05, 409.40, 450.31, 468.27, 430.63, 343.02, 375.56, null, null],
  latest: HI_REPORT("2026-10"), dec2025: HI_REPORT("2025-12")
};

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
  },
  "hawaii": {
    slug: "hawaii", name: "Hawaii", short: "Waikiki", key: "hawaii-waikiki", prefix: "oahu-", nights: 7,
    hero: { slug: "waikiki-beach-diamond-head-2024", alt: "Waikiki Beach in Honolulu, with hotels along the sand and Diamond Head behind." },
    breaks: HI_BREAKS, hotels: HI_HOTELS, hotelDates: HI_HOTEL_DATES, leaveOut: [], official: HI_OFFICIAL,
    links: [["./new-york-city.html", "Cheapest time to visit New York City"], ["./las-vegas.html", "Cheapest time to go to Las Vegas"]]
  },
  "cancun": {
    slug: "cancun", name: "Cancun", short: "Cancun", key: "cancun", prefix: "cun-", nights: 5,
    hero: { slug: "cancun-aerial", alt: "Cancun's hotel zone from the air: the beach strip between the Caribbean and the lagoon." },
    breaks: CUN_BREAKS, hotels: CUN_HOTELS, hotelDates: CUN_HOTEL_DATES, leaveOut: [], drop: CUN_ADULTS_ONLY,
    links: [["../where-to-stay/cancun-family-resorts.html", "Cancun family resorts we compared"], ["./hawaii.html", "Cheapest time to go to Hawaii"], ["./las-vegas.html", "Cheapest time to go to Las Vegas"]]
  }
};
export const cheapestTimePath = (slug) => `cheapest-time/${slug}.html`;
export const cheapestTimeCsv = (slug) => `downloads/cheapest-time-${slug}.csv`;
export const cheapestTimeUrls = () => Object.keys(PLACES).map((s) => `https://familytripwise.com/${cheapestTimePath(s)}`);

/** Rows still on the page today: ≥ MIN_HOTELS hotels, not left out, check-in more than 7 days away. */
const med = (xs) => { const a = [...xs].sort((x, y) => x - y), m = a.length >> 1; return a.length % 2 ? a[m] : (a[m - 1] + a[m]) / 2; };
/** The receipt's comparison, recomputed without `p.drop` (adults-only resorts): each hotel against itself at the base date. */
function recompute(r, p) {
  const c = r.comparisons[p.key], skip = new Set([...(c.excluded_for_price_spread_over_4x ?? []), ...p.drop]);
  const prices = (label) => new Map(r.searches.find((x) => x.label === label).results.filter((h) => h.price && !skip.has(h.title)).map((h) => [h.title, h.price]));
  const B = prices(c.base);
  const dates = c.dates.map((d) => {
    const P = prices(d.label), names = [...P.keys()].filter((n) => B.has(n));
    const ch = names.map((n) => (P.get(n) / B.get(n) - 1) * 100);
    return { ...d, hotels_compared: names.length, median_change_vs_base_pct: Math.round(med(ch)), median_nightly_usd: Math.round(med(names.map((n) => P.get(n)))),
      same_hotels_base_usd: Math.round(med(names.map((n) => B.get(n)))), dearer: ch.filter((v) => v > 0).length, cheaper: ch.filter((v) => v < 0).length };
  });
  return { ...c, dates, excluded_for_price_spread_over_4x: c.excluded_for_price_spread_over_4x ?? [] };
}
export function cheapestTimeData(slug = "new-york-city", today = easternDate(), r = receipt()) {
  const p = PLACES[slug];
  const c = p.drop ? recompute(r, p) : r.comparisons[p.key];
  const base = c.dates.find((d) => d.label === c.base);
  if (today >= addDays(base.check_in, -LEAVE_DAYS)) throw new Error(`cheapest-time ${slug}: the comparison weekend ${base.check_in} is within ${LEAVE_DAYS} days; refresh the receipt first`);
  const rows = c.dates
    .filter((d) => !p.leaveOut.includes(d.check_in) && d.hotels_compared >= MIN_HOTELS && d.headline_ok)
    .filter((d) => today < addDays(d.check_in, -LEAVE_DAYS))
    .map((d) => ({ ...d, span: span(d.check_in, d.check_out), brk: p.breaks[d.check_in] ?? "", isBase: d.label === c.base }));
  const thin = c.dates.filter((d) => d.hotels_compared < MIN_HOTELS && today < addDays(d.check_in, -LEAVE_DAYS)).map((d) => ({ ...d, span: span(d.check_in, d.check_out) }));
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
  return { p, thin, base: { ...base, span: span(base.check_in, base.check_out) }, rows, low, dearest, topDollar, kids, pres, hotelRows, hotelDates, pairs, seen, limitations: r.limitations, excluded: [...skip] };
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

const money = (v) => (v == null ? "" : `$${Math.round(v)}`);
function hiCopy({ d, p, base, rows, kids }) {
  const o = p.official;
  const i26 = o.state2026.map((v, i) => [v, i]).filter(([v]) => v != null);
  const [lo26, loI] = i26.reduce((a, b) => (b[0] < a[0] ? b : a));
  const [hi26, hiI] = i26.reduce((a, b) => (b[0] > a[0] ? b : a));
  const lo25I = o.state2025.indexOf(Math.min(...o.state2025)), hi25I = o.state2025.indexOf(Math.max(...o.state2025));
  const ranked = i26.slice().sort((a, b) => a[0] - b[0]).map(([, i]) => FULL[i]);
  const ratios = o.maui2026.map((v, i) => (v != null && o.oahu2026[i] ? v / o.oahu2026[i] : null)).filter(Boolean);
  const spring = rows.find((x) => /Spring/.test(x.brk) && x.median_change_vs_base_pct <= 0) ?? null;
  const june = rows.find((x) => x.check_in.startsWith("2027-06")) ?? null;
  const flat = rows.filter((x) => !x.isBase && Math.abs(x.median_change_vs_base_pct) <= 3).map((x) => x.span);
  return {
    title: "Cheapest Time to Go to Hawaii: Every Month Compared",
    h1: "Cheapest time to go to Hawaii in 2027",
    description: `Hawaii hotel rates by month and island, from the state's own figures, plus Waikiki priced for a family of 4 on ${rows.length} weeks of 2027. Flights not included.`,
    lead: `${ranked[0]}, then ${ranked[1]} and ${ranked[2]}. Hawaii hotels averaged ${money(lo26)} a night in ${FULL[loI]} 2026 and ${money(hi26)} in ${FULL[hiI]}. Hotels only: flights aren't in these prices.`,
    chips: [
      [`Cheapest month: ${e(FULL[loI])}`, `${e(money(lo26))} a night`, `State average, all hotels and guests, ${e(FULL[loI])} 2026 (${e(FULL[lo25I])} was lowest in 2025 too, ${e(money(o.state2025[lo25I]))}). Not a family price. Too few Waikiki hotels listed a ${e(FULL[loI])} week for 4 on ${e(seenLong(d.seen))} to compare; check live.`],
      ...(spring ? [["Spring break (some districts) for less", `${e(spring.span)} · ${e(usd(spring.median_nightly_usd))} a night`, `Waikiki, family of 4, 7 nights. The same ${spring.hotels_compared} hotels: ${e(usd(spring.same_hotels_base_usd))} a night ${e(base.span)}; ${spring.cheaper} of ${spring.hotels_compared} cost less in April.`]] : []),
      [`Priciest: ${e(FULL[hi25I])} and ${e(FULL[hiI])}`, `${e(MONTHS[hi25I])} ${e(money(o.state2025[hi25I]))} · ${e(MONTHS[hiI])} ${e(money(hi26))}`, `State averages: ${e(FULL[hi25I])} 2025 and ${e(FULL[hiI])} 2026.${june ? ` In Waikiki, ${e(june.span)} was ${e(usd(june.median_nightly_usd))} a night vs ${e(usd(june.same_hotels_base_usd))} ${e(base.span)} at the same hotels (${june.dearer} of ${june.hotels_compared} pricier).` : ""}`]
    ],
    lis: [
      `<strong>Flights are not in this page.</strong> Some "cheapest time" advice means airfare; ours is hotels only.`,
      `<strong>Island matters more than month:</strong> Maui County averaged ${(Math.min(...ratios)).toFixed(1)} to ${(Math.max(...ratios)).toFixed(1)} times Oahu's rate in every month of 2026 we read.`,
      ...(flat.length ? [`<strong>Waikiki in ${e(flat.join(" and "))}</strong> cost about the same as ${e(base.span)} for a family of 4, hotel by hotel.`] : [])
    ],
    unit: "week", tableTitle: "Waikiki for a family of 4: every week we priced", tableHead: "7 nights, 2027",
    caption: `Typical price per night of Waikiki hotels, Saturday to Saturday. Each week is compared with ${e(base.span)} at the hotels priced on both, so its change can differ from the ${e(base.span)} row.`,
    hotelsTitle: "Same Waikiki hotel, different month", colHead: (label) => (labelRow(d, label) ?? base).span,
    hotelCaption: `Listed price per night for 7 nights from that Saturday, family of 4, one room, before taxes and fees; seen ${e(seenLong(d.seen))}. Hotels Google listed for "family resorts in Waikiki" and priced on all three dates; we have not reviewed them.`,
    doLis: [
      `<strong>Flexible?</strong> Go in ${ranked[0]}, ${ranked[1]} or ${ranked[2]}; in Waikiki, early February and mid-April cost about the same as May.`,
      `<strong>Tied to summer break?</strong> Late August came in below mid-June in Waikiki (${kids ? e(pct(kids.median_change_vs_base_pct)) : "less"} vs ${e(pct(june?.median_change_vs_base_pct ?? 0))}).`,
      `<strong>Watching the budget?</strong> Oahu is the cheapest island by far in the state's figures; Maui costs the most.`
    ],
    howCheck: "the monthly table is the State of Hawaii's own hotel figures. For Waikiki we searched Google Hotels for \"family resorts in Waikiki\" on each week and compared each hotel with itself. We have not booked these rooms.",
    methodLis: [
      `State averages are for all hotels and all guests (any room, any party), from the state's monthly reports; they are not family prices and not what one hotel charges.`,
      `Kauai's September 2026 figure followed Hurricane Lowell (Honolulu Star-Advertiser, Oct 20, 2026): not a normal bargain.`,
      `One sample week a month in Waikiki: a week is not the whole month. Weeks with fewer than ${MIN_HOTELS} hotels priced are left out (July, September and October had 5 to 9).`,
      `Hotels whose price differed more than 4x between weeks are left out: ${e(d.excluded.join(", "))}.`
    ]
  };
}
function cunCopy({ d, p, base, rows }) {
  const june = rows.find((x) => x.check_in.startsWith("2027-06")) ?? null;
  const oct = rows.find((x) => x.check_in.startsWith("2027-10")) ?? null;
  const jul = rows.find((x) => x.check_in.startsWith("2027-07")) ?? null;
  const winter = rows.filter((x) => x.check_in < base.check_in).map((x) => x.median_change_vs_base_pct);
  const hiRows = jul ? rows.filter((x) => x.median_nightly_usd > jul.median_nightly_usd) : [];
  const hiNight = hiRows.length ? `${hiRows.map((x) => x.span).join(", ")} (${usd(Math.min(...hiRows.map((x) => x.median_nightly_usd)))}-${usd(Math.max(...hiRows.map((x) => x.median_nightly_usd)))})` : "";
  const few = d.thin.map((x) => `${x.span} had ${x.hotels_compared}`).join(", ");
  const of = (x) => `${x.dearer} of ${x.hotels_compared}`;
  return {
    title: "Cheapest Time to Go to Cancun: Resort Prices by Month",
    h1: "Cheapest time to go to Cancun in 2027",
    description: `The same Cancun all-inclusive resorts priced for a family of 4 on ${rows.length} stays of 2027: early May, mid-June and October cost least; July did not.`,
    lead: `Early May, mid-June or October.${jul ? ` July is not low season: ${of(jul)} resorts listed higher in mid-July than in early May, typically by ${jul.median_change_vs_base_pct}%.` : ""} Resort prices only: flights aren't included.`,
    chips: [
      ["Cheapest with most resorts priced: early May, mid-June", `${e(base.span)} · ${e(usd(base.median_nightly_usd))} a night`, `Family of 4, one room, before taxes. ${june ? `${e(june.span)}: about the same at the same ${june.hotels_compared} resorts.` : ""}`],
      ...(oct ? [["October: among the cheapest", `${e(oct.span)} · ${e(usd(oct.median_nightly_usd))} a night`, `The typical resort was ${Math.abs(oct.median_change_vs_base_pct)}% ${oct.median_change_vs_base_pct < 0 ? "cheaper" : "dearer"} than its own ${e(base.span)} price; ${oct.cheaper} of these ${oct.hotels_compared} resorts cost less. Hurricane season.`]] : []),
      ...(jul ? [["Biggest jump: mid-July", `${e(jul.span)} · ${e(usd(jul.median_nightly_usd))} a night`, `${e(pct(jul.median_change_vs_base_pct))} vs ${e(base.span)}: ${of(jul)} resorts cost more.${hiNight ? ` ${e(hiNight)} had higher nightly prices at a different mix of resorts.` : ""}`]] : [])
    ],
    lis: [
      `<strong>Not "June to October":</strong> that common advice didn't hold for July. US and Mexican school holidays are the likely reason (our reading, not measured).`,
      `<strong>Hurricane season</strong> runs ${HURRICANE.text}, busiest mid-August to mid-October (<a href="${HURRICANE.url}">National Hurricane Center</a>). October's lower prices come with that risk: check the cancellation terms.`,
      `<strong>All-inclusive for all four?</strong> Google doesn't show whether a listed price covers meals for 2 adults and 2 kids. Confirm on the resort's own site before you book.`,
      ...(winter.length ? [`<strong>Late January to mid-April cost more:</strong> typically ${Math.min(...winter)}% to ${Math.max(...winter)}% above early May, resort by resort.`] : [])
    ],
    unit: "stay", tableTitle: "Every stay we priced", tableHead: "5 nights, 2027",
    caption: `Typical price per night of Cancun all-inclusive resorts, Saturday to Thursday. Each stay is compared with ${e(base.span)} at the resorts priced on both, so its change can differ from the dollar figures.`,
    hotelsTitle: "Same resort, different month", colHead: (label) => (labelRow(d, label) ?? base).span,
    hotelCaption: `Listed price per night for 5 nights from that Saturday, family of 4, one room, before taxes and fees; seen ${e(seenLong(d.seen))}. Resorts whose own pages say they welcome kids; we have not stayed there.`,
    doLis: [
      `<strong>Flexible?</strong> Go in early May or mid-June; October cost less still, in hurricane season.`,
      `<strong>Tied to summer break?</strong> Mid-June cost about the same as early May${jul ? `; mid-July typically ${jul.median_change_vs_base_pct}% more` : ""}.`,
      `<strong>Watching the budget?</strong> Mid-July and late January to mid-April cost the most, resort by resort. Check what "all-inclusive" covers for kids at each resort.`
    ],
    howCheck: "we searched Google Hotels for \"all inclusive family resorts Cancun\" on each stay and compared each resort with itself. We have not booked these rooms.",
    methodLis: [
      `One sample stay a month: a stay is not the whole month. Stays with fewer than ${MIN_HOTELS} resorts priced are left out${few ? ` (${e(few)})` : ""}.`,
      `Adults-only resorts are left out: ${e(p.drop.join(", "))} (adults only on riu.com, read Dec 30-31, 2026). We read the age rules of the resorts named in the table above; the others weren't each read.`,
      `Prices are per room per night as Google lists them; whether a price is all-inclusive for 2 adults and 2 kids isn't shown.`
    ]
  };
}
const FULL = ["January", "February", "March", "April", "May", "June", "July", "August", "September", "October", "November", "December"];

function officialSection(o) {
  const cell = (v) => v == null ? `<td class="holiday-cost"><small>not out yet</small></td>` : `<td class="holiday-cost">${e(money(v))}</td>`;
  const lo = Math.min(...o.state2026.filter((v) => v != null));
  const state = o.months.map((m, i) => `              <tr${o.state2026[i] === lo ? ' class="cheapest-base"' : ""}><th scope="row">${e(m)}</th>${cell(o.state2025[i])}${cell(o.state2026[i])}</tr>`);
  const islands = o.months.map((m, i) => (o.oahu2026[i] == null ? "" : `              <tr><th scope="row">${e(m)}</th>${[o.oahu2026, o.maui2026, o.big2026, o.kauai2026].map((a) => cell(a[i])).join("")}</tr>`)).filter(Boolean);
  return `      <section class="container page-section" aria-labelledby="cheapest-official-title">
        <h2 id="cheapest-official-title">Every month compared: Hawaii hotel averages</h2>
        <div class="holiday-table-wrap">
          <table class="holiday-table holiday-study-table cheapest-official">
            <caption>Statewide average room rate per night, all hotels and all guests (not family prices). November 2026 wasn't published as of Dec 30.</caption>
            <thead><tr><th scope="col">Month</th><th scope="col">2025</th><th scope="col">2026</th></tr></thead>
            <tbody>
${state.join("\n")}
            </tbody>
          </table>
        </div>
        <h3>By island, 2026</h3>
        <div class="holiday-table-wrap">
          <table class="holiday-table holiday-study-table cheapest-official">
            <caption>Average room rate per night, all hotels and all guests (Maui means Maui County; Big Island is the Island of Hawaii).</caption>
            <thead><tr><th scope="col">Month</th><th scope="col">Oahu</th><th scope="col">Maui</th><th scope="col">Big Island</th><th scope="col">Kauai</th></tr></thead>
            <tbody>
${islands.join("\n")}
            </tbody>
          </table>
        </div>
        <p class="price-basis">Source: <a href="${o.latest}">State of Hawaii, Hawaii Hotel Performance Report, October 2026</a> and earlier monthly reports (<a href="${o.dec2025}">December 2025</a>); read Dec 29-30, 2026.</p>
      </section>
`;
}

export function cheapestTimePage(slug = "new-york-city", today = easternDate()) {
  const d = cheapestTimeData(slug, today);
  const { p, base, rows, low, dearest, topDollar, kids, pres } = d;
  const path = cheapestTimePath(slug), url = `https://familytripwise.com/${path}`;
  const lowSpans = low.map((x) => x.span);
  const basis = `${p.official ? "Waikiki prices: seen" : "Seen"} ${seenLong(d.seen)} on Google Hotels for 2 adults and 2 kids (5 and 8), one room, per night, before taxes and fees. Listed prices, not quotes.`;
  const fallRows = rows.filter((x) => /^(Sep|Oct|Nov)/.test(x.span)).map((x) => 1 + x.median_change_vs_base_pct / 100);
  const fall = fallRows.length ? `${Math.min(...fallRows).toFixed(1)} to ${Math.max(...fallRows).toFixed(1)} times as much` : "more";
  const lowRange = `${usd(Math.min(...low.map((x) => x.median_nightly_usd)))} to ${usd(Math.max(...low.map((x) => x.median_nightly_usd)))}`;
  const t = (slug === "las-vegas" ? lvCopy : slug === "hawaii" ? hiCopy : slug === "cancun" ? cunCopy : nycCopy)({ d, p, base, rows, low, dearest, topDollar, kids, pres, lowSpans, lowRange, fall, basis });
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
${p.official ? officialSection(p.official) : ""}      <section class="container page-section" aria-labelledby="cheapest-table-title">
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
