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
const NYC_HOTEL_DATES = ["2027-02-05", "2027-08-13", "2027-10-15"];

export const PLACES = {
  "new-york-city": {
    slug: "new-york-city", name: "New York City", short: "New York", key: "new-york-city", prefix: "nyc-", nights: 2,
    hero: { slug: "new-york-city-brooklyn-bridge-park-skyline-2014", alt: "The Manhattan skyline seen across the East River from Brooklyn Bridge Park." },
    breaks: NYC_BREAKS, hotels: NYC_HOTELS, hotelDates: NYC_HOTEL_DATES, leaveOut: ["2027-08-20"],
    links: [["../where-to-stay/new-york-city-family-hotels.html", "Family hotels in New York City, with prices"], ["../where-to-stay/new-york-city-family-hotel-rooms.html", "Room setups that sleep 4"], ["../family-itinerary/new-york-city-with-kids.html", "A 3-day New York itinerary with kids"]]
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
  const searches = r.searches.filter((s) => s.label.startsWith(p.prefix) && s.label.endsWith(`${p.nights}n`));
  const hotelRows = p.hotels.map((name) => ({ name, prices: p.hotelDates.map((date) => {
    const s = searches.find((x) => x.check_in === date);
    const h = s?.results.find((x) => x.title === name);
    return h?.price ?? null;
  }) })).filter((h) => h.prices.filter((v) => v != null).length >= 3);
  const hotelDates = p.hotelDates.filter((d) => rows.some((x) => x.check_in === d) || d === base.check_in);
  const seen = r.collected_at.slice(0, 10);
  return { p, base: { ...base, span: span(base.check_in, base.check_out) }, rows, low, dearest, topDollar, kids, pres, hotelRows, hotelDates, seen, limitations: r.limitations };
}

const seenLong = (iso) => { const [m, d] = md(iso); return `${m} ${d}, ${iso.slice(0, 4)}`; };

export function cheapestTimePage(slug = "new-york-city", today = easternDate()) {
  const d = cheapestTimeData(slug, today);
  const { p, base, rows, low, dearest, topDollar, kids, pres } = d;
  const path = cheapestTimePath(slug), url = `https://familytripwise.com/${path}`;
  const lowSpans = low.map((x) => x.span);
  const title = `Cheapest Time to Visit ${p.name}: ${rows.length} Weekends Priced`;
  const description = `We priced the same ${p.short} hotels for a family of 4 on ${rows.length} weekends of 2027. Late January and February were cheapest; fall cost about twice as much.`;
  const basis = `Seen ${seenLong(d.seen)} on Google Hotels for 2 adults and 2 kids (5 and 8), one room, per night, before taxes and fees. Listed prices, not quotes.`;
  const fallRows = rows.filter((x) => /^(Sep|Oct|Nov)/.test(x.span)).map((x) => 1 + x.median_change_vs_base_pct / 100);
  const fall = fallRows.length ? `${Math.min(...fallRows).toFixed(1)} to ${Math.max(...fallRows).toFixed(1)} times as much` : "more";
  const lowRange = `${usd(Math.min(...low.map((x) => x.median_nightly_usd)))} to ${usd(Math.max(...low.map((x) => x.median_nightly_usd)))}`;
  const lead = `Late January and February 2027: about ${usd(base.median_nightly_usd)} a night for a family of 4, one room. Mid-October: ${usd(topDollar.median_nightly_usd)} a night.`;
  const tr = (x) => `              <tr${x.isBase ? ' class="cheapest-base"' : ""}><th scope="row">${e(x.span)}${x.brk ? `<small>${e(x.brk)}</small>` : ""}</th><td class="holiday-cost">${e(usd(x.median_nightly_usd))}</td><td class="holiday-cost">${x.isBase ? "Baseline" : e(pct(x.median_change_vs_base_pct))}<small>${x.isBase ? `others compared with this; ${x.hotels_compared} hotels` : `${x.dearer} dearer, ${x.cheaper} cheaper of ${x.hotels_compared}`}</small></td></tr>`;
  const hotelHead = d.hotelDates.map((x) => `<th scope="col">${e(md(x).join(" "))}</th>`).join("");
  const hotelCell = (v) => v == null ? `<td class="holiday-cost"><small>no price shown</small></td>` : `<td class="holiday-cost">${e(usd(v))}</td>`;
  const hotelTr = (h) => `              <tr><th scope="row">${e(h.name)}</th>${d.hotelDates.map((x) => hotelCell(h.prices[p.hotelDates.indexOf(x)])).join("")}</tr>`;
  const dataset = {
    "@context": "https://schema.org", "@type": "Dataset",
    name: `${p.name} family hotel prices by weekend, 2027`,
    description: `Typical Google Hotels listed price per night for the same ${p.short} hotels, 2 adults and 2 kids (5 and 8), one room, on ${rows.length} weekends of 2027, seen ${d.seen}.`,
    url, creator: { "@type": "Organization", name: "Family Tripwise", url: "https://familytripwise.com/" },
    dateModified: d.seen, temporalCoverage: `${rows[0].check_in}/${rows.at(-1).check_out}`, isAccessibleForFree: true,
    license: "https://creativecommons.org/licenses/by/4.0/",
    distribution: { "@type": "DataDownload", encodingFormat: "text/csv", contentUrl: `https://familytripwise.com/${cheapestTimeCsv(slug)}` }
  };
  const body = `    <main id="main">
      <section class="page-hero">
        <div class="container">
          <p class="eyebrow">${e(p.name)} · When to go</p>
          <h1>Cheapest time to visit ${e(p.name)} in 2027</h1>
          <p>${e(lead)}</p>
        </div>
      </section>
      <section id="cheapest-answer" class="container answer-box" aria-label="The short answer">
        <div class="holiday-answer-figures cheapest-figures">
          <p class="holiday-answer-figure"><span>Cheapest: late Jan and Feb</span><strong>${e(usd(base.median_nightly_usd))} a night</strong><small>Family of 4, one room, before taxes. ${e(lowSpans.join(", "))}: typically ${e(lowRange)}.</small></p>
          ${kids ? `<p class="holiday-answer-figure"><span>Cheapest summer-break weekend</span><strong>${e(kids.span)} · ${e(usd(kids.median_nightly_usd))}</strong><small>${e(pct(kids.median_change_vs_base_pct))} vs ${e(base.span)} at the same ${kids.hotels_compared} hotels.</small></p>` : ""}
          <p class="holiday-answer-figure"><span>Priciest: fall</span><strong>${e(topDollar.span)} · ${e(usd(topDollar.median_nightly_usd))}</strong><small>${e(pct(topDollar.median_change_vs_base_pct))} vs ${e(base.span)} at the same ${topDollar.hotels_compared} hotels. Biggest jump: ${e(dearest.span)}, ${e(pct(dearest.median_change_vs_base_pct))} (all ${dearest.hotels_compared} matched hotels cost more).</small></p>
        </div>
        <ul>
          ${pres ? `<li><strong>Presidents' Day weekend (${e(pres.span)}):</strong> typically ${pres.median_change_vs_base_pct}% more than a normal February weekend.</li>` : ""}
          <li><strong>NYC Hotel Week:</strong> 25% off the hotel's own website rate, stays Jan 2 - Feb 11, 2027 (official page, read ${e(seenLong(d.seen))}). Not taken off our prices.</li>
          <li><strong>Basis:</strong> ${e(basis)}</li>
        </ul>
      </section>
      <section class="container page-section" aria-labelledby="cheapest-table-title">
        <h2 id="cheapest-table-title">Every weekend we priced</h2>
        <div class="holiday-table-wrap">
          <table class="holiday-table holiday-study-table cheapest-table">
            <caption>Typical price per night of the same Manhattan hotels, Friday to Sunday, compared with ${e(base.span)}. Family of 4, one room, before taxes and fees; seen ${e(seenLong(d.seen))}.</caption>
            <thead><tr><th scope="col">Weekend, 2027</th><th scope="col">Typical night</th><th scope="col">Change, same hotels</th></tr></thead>
            <tbody>
${rows.map(tr).join("\n")}
            </tbody>
          </table>
        </div>
        <p class="holiday-download"><a class="button secondary" href="../${cheapestTimeCsv(slug)}" download>Download the weekends (CSV)</a></p>
      </section>
      <section class="container page-section" aria-labelledby="cheapest-hotels-title">
        <h2 id="cheapest-hotels-title">Same hotel, different weekend</h2>
        <div class="holiday-table-wrap">
          <table class="holiday-table holiday-study-table cheapest-hotels">
            <caption>Listed price per night for the weekend starting that Friday (2 nights), family of 4, one room, before taxes and fees; seen ${e(seenLong(d.seen))}.</caption>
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
          <li><strong>Flexible?</strong> Go late January or February; Hotel Week ends Feb 11.</li>
          <li><strong>Tied to school breaks?</strong> Presidents' Day weekend costs a little more; mid-August is the cheapest summer weekend we priced.</li>
          <li><strong>Avoid fall weekends</strong> if price matters: September to November cost about ${fall}.</li>
        </ul>
        <p>${p.links.map(([href, text]) => `<a href="${href}">${e(text)}</a>`).join(" · ")}</p>
      </section>
      <section class="container trust-panel" id="how-we-check" aria-label="How we check">
        <p><strong>How we check:</strong> we searched Google Hotels for family hotels in Manhattan on each weekend and compared each hotel with itself. We have not booked these rooms.</p>
        <details class="ds-card-more"><summary>Method and limits</summary>
          <ul>
            <li>"Typical" is the middle (median) price of the hotels shown on both that weekend and ${e(base.span)}; "dearer" and "cheaper" count those hotels.</li>
            <li>"Change" is the typical change of each hotel against its own ${e(base.span)} price, so it can differ from comparing the two typical prices (by up to about 25 points here).</li>
            <li>NYC Hotel Week (official terms): 25% off the rate on the hotel's own website, taxes and fees not included, limited rooms, blackout dates possible, can't be combined. Our prices are Google listings, so don't take 25% off them.</li>
            <li>One sample weekend a month (more in January and February): a weekend is not the whole month.</li>
            <li>Weekends with fewer than ${MIN_HOTELS} hotels priced are left out (Aug 20-22 had 7). Hotels whose price moved more than 4 times between weekends would be left out; none were.</li>
            <li>Taxes and resort fees aren't included and vary by hotel. A blank means no price was shown, not sold out.</li>
            <li>Each weekend leaves this page a week before it starts. We re-check in the first week of each month.</li>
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
          <figcaption>Photo: ${e(img.artist)} via <a href="${e(img.source_page)}">Wikimedia Commons</a>, <a href="${e(img.license_url)}">${e(img.license)}</a>. Resized.</figcaption>`);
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
