// /findings/theme-park-passes-black-friday-prices.html (QUEUE R3, OWNER D73; plan docs/plan/black-friday-pass-prices-2027-01.md).
// The finding: at the SeaWorld-family parks we read both in the presale and in the Black Friday sale, no pass was cheaper
// in the Black Friday sale. Every figure is computed from black-friday-pass-prices.json (31 dated official-page reads,
// each citing its docs/research note), so the page, the CSV and the /findings/ card cannot disagree. Past prices, frozen;
// refreshed in place for November 2027 (no year in the slug).
import { readFileSync } from "node:fs";
import { siteHeader, siteFooter } from "./site-chrome.mjs";
import { withLinkPreview } from "./link-previews.mjs";
import { placeSitePageHero } from "./hero-photos.mjs";

export const passPricesPath = "findings/theme-park-passes-black-friday-prices.html";
export const passPricesUrl = `https://familytripwise.com/${passPricesPath}`;
export const PASS_PRICES_CSV = "downloads/theme-park-passes-black-friday-prices.csv";
const HERO_SLUG = "seaworld-orlando-sea-carousel";
const imageLock = JSON.parse(readFileSync(new URL("../images/commons-images.lock.json", import.meta.url), "utf8"));
const MONTHS = ["Jan", "Feb", "Mar", "Apr", "May", "Jun", "Jul", "Aug", "Sep", "Oct", "Nov", "Dec"];

const e = (v) => String(v ?? "").replaceAll("&", "&amp;").replaceAll("<", "&lt;").replaceAll(">", "&gt;").replaceAll('"', "&quot;").replaceAll("'", "&#39;");
const money = (n) => `$${Number.isInteger(n) ? n : n.toFixed(2)}`;
const usd = (n) => `$${Math.round(n).toLocaleString("en-US")}`;
const short = (iso) => { const [, m, d] = iso.split("-").map(Number); return `${MONTHS[m - 1]} ${d}`; };
const dates = (rs) => rs.map((r) => short(r.date)).join(", ");

export const readPassPrices = () => JSON.parse(readFileSync(new URL("./black-friday-pass-prices.json", import.meta.url), "utf8")).reads;

const isPresale = (r) => /presale/i.test(r.sale);
const isBlackFriday = (r) => /^(Black Friday|Cyber Monday)$/.test(r.sale);
const isDecember = (r) => /holiday sale/i.test(r.sale);
// Black Friday weekend 2026 (Thanksgiving to Cyber Monday). A park counts in the finding only with a usable sale read
// inside it (owner-session correction, 2026-12-29): a Nov 20 "Black Friday" read can't show a drop over the weekend itself.
export const BF_WEEKEND = { from: "2026-11-26", to: "2026-11-30" };
export const CORRECTED = "2026-12-29";
const inWeekend = (r) => r.date >= BF_WEEKEND.from && r.date <= BF_WEEKEND.to;

/** One row per park: presale price (its last presale read), Black Friday price (its first sale read), December price. */
export function passPriceRows(reads = readPassPrices()) {
  const used = reads.filter((r) => !r.excluded && !r.counterexample);
  const parks = [...new Set(used.map((r) => r.park))];
  return parks.map((park) => {
    const rs = used.filter((r) => r.park === park);
    const pre = rs.filter(isPresale), bf = rs.filter(isBlackFriday), dec = rs.filter(isDecember);
    if (!pre.length || !bf.length) throw new Error(`pass prices: ${park} needs both a presale and a Black Friday read`);
    const presale = pre.at(-1).price, blackFriday = bf[0].price, december = dec.length ? dec.at(-1).price : null;
    const weekend = bf.some(inWeekend), bfLow = Math.min(...bf.map((r) => r.price));
    return { park, pass: rs[0].pass, presale, blackFriday, bfLow, december, pre, bf, dec, weekend, change: Math.round((blackFriday - presale) * 100) / 100 };
  });
}

export function passPriceSummary(reads = readPassPrices()) {
  const rows = passPriceRows(reads);
  const counted = rows.filter((r) => r.weekend), notWeekend = rows.filter((r) => !r.weekend);
  const less = rows.filter((r) => r.bfLow < r.presale);
  const more = counted.filter((r) => r.change > 0 && !less.includes(r)), same = counted.filter((r) => r.change === 0 && !less.includes(r));
  const biggest = more.reduce((a, b) => (b.change > a.change ? b : a), more[0]);
  const lego = reads.filter((r) => r.counterexample);
  const all = reads.filter((r) => !r.excluded).map((r) => r.date).sort();
  return { rows, counted, notWeekend, more, same, less, biggest, lego, first: all[0], last: all.at(-1), reads: reads.filter((r) => !r.excluded).length };
}

/** The /findings/ hub card (same shape as the Christmas hotel card). */
export function passPriceFinding(reads = readPassPrices()) {
  const s = passPriceSummary(reads);
  if (s.less.length) return null; // the finding no longer holds: no card rather than a wrong one
  const b = s.biggest;
  const [lFrom, lTo] = s.lego;
  return {
    path: passPricesPath, anchor: "", csv: PASS_PRICES_CSV, city: "", hotels: 0,
    headline: `At ${s.counted.length} parks, Black Friday weekend wasn't the cheapest time to buy a pass`,
    figure: `0 of ${s.counted.length}`, figureLabel: `Passes cheaper on Black Friday weekend than in the presale`,
    example: `${s.more.length} cost more, ${s.same.length} stayed the same. ${b.park}: ${money(b.presale)} → ${money(b.blackFriday)} each, ≈ ${usd(b.change * 4)} more for 4.`,
    lowFigure: `${money(lFrom.price)} → ${money(lTo.price)}`, lowLabel: `Not counted: ${lFrom.park.replace(/ (?=\S+$)/, "\u00a0")}`,
    lowLine: `Its ${lFrom.pass.toLowerCase()} fell from an earlier sale price (${short(lFrom.date)}) by ${short(lTo.date)}, a week before Black Friday: ≈ ${usd((lFrom.price - lTo.price) * 4)} less for 4.`, exampleLow: "",
    sample: `${s.counted.length} SeaWorld-family parks we read both in the presale and on Black Friday weekend (Nov 26 to 30); ${s.notWeekend.length} more had no usable read that weekend, so they aren't counted.`,
    party: "Per person, before tax and fees; official park pages.",
    dates: `Read ${short(s.first)} to ${short(s.last)}, 2026.`,
    overall: `${s.reads + reads.filter((r) => r.excluded).length} dated reads in all (${reads.filter((r) => r.excluded).length} excluded); day tickets not covered. Corrected ${short(CORRECTED)}: we first said 6 parks.`,
    checked: s.last, link: "Park by park, with every read date"
  };
}

const dot = (cls, v, lo, hi, label) => v == null ? "" : `<span class="pass-dot ${cls}" style="left:${(((v - lo) / (hi - lo)) * 100).toFixed(1)}%" title="${e(label)} ${e(money(v))}"></span>`;
function chart(rows, lego) {
  const vals = [...rows.flatMap((r) => [r.presale, r.blackFriday, r.december]), ...lego.map((r) => r.price)].filter((v) => v != null);
  const lo = Math.floor(Math.min(...vals) / 10) * 10 - 5, hi = Math.ceil(Math.max(...vals) / 10) * 10 + 5;
  const line = (name, items, note = "") => `          <li><span class="pass-chart-name">${e(name)}${note ? `<small>${e(note)}</small>` : ""}</span><span class="pass-track" aria-hidden="true">${items}</span></li>`;
  const axis = `          <li class="pass-axis" aria-hidden="true"><span></span><span class="pass-axis-scale"><span>${e(money(lo))}</span><span>${e(money((lo + hi) / 2))}</span><span>${e(money(hi))}</span></span></li>`;
  return `        <figure class="pass-chart" aria-labelledby="pass-chart-cap">
          <figcaption id="pass-chart-cap">Price per person on the official page: <span class="pass-key pass-pre">presale</span> <span class="pass-key pass-bf">Black Friday sale</span> <span class="pass-key pass-dec">December</span>. Further right costs more (${e(money(lo))} to ${e(money(hi))}).</figcaption>
          <ul>
${rows.map((r) => line(r.park, dot("pass-pre", r.presale, lo, hi, "Presale") + dot("pass-dec", r.december, lo, hi, "December") + dot("pass-bf", r.blackFriday, lo, hi, "Black Friday"), r.weekend ? "" : `Read ${dates(r.bf)}, not the weekend`)).join("\n")}
${line(`${lego[0].park} (not counted)`, dot("pass-pre", lego[0].price, lo, hi, "Before the sale") + dot("pass-bf", lego[1].price, lo, hi, "Black Friday"))}
${axis}
          </ul>
        </figure>`;
}

const cell = (v, rs) => v == null ? `<td>not read</td>` : `<td class="holiday-cost">${e(money(v))}<small>${e(dates(rs))}</small></td>`;
const changeTag = (c, by = "") => `<b class="pass-change${c === 0 ? " pass-same" : c < 0 ? " pass-less" : ""}">${c > 0 ? `${e(money(c))} more` : c < 0 ? `${e(money(-c))} less` : "same"}${e(by)}</b>`;
const bfCell = (r) => r.weekend
  ? `<td class="holiday-cost">${e(money(r.blackFriday))}${changeTag(r.change)}<small>${e(dates(r.bf))}</small></td>`
  : `<td class="holiday-cost">${e(money(r.blackFriday))}${changeTag(r.change, ` by ${short(r.bf.at(-1).date)}`)}<small>Read ${e(dates(r.bf))}, not the weekend</small></td>`;
const notWeekendNames = (rows) => rows.map((r) => r.park).join(" and ");

export function passPricesPage(reads = readPassPrices()) {
  const s = passPriceSummary(reads);
  const f = passPriceFinding(reads);
  if (!f) throw new Error("pass prices: a pass was cheaper on Black Friday; rewrite the finding before publishing");
  const [lFrom, lTo] = s.lego;
  const excluded = reads.filter((r) => r.excluded);
  const title = `Was Black Friday the Cheapest Time to Buy a Theme Park Pass? Not at ${s.counted.length} Parks`;
  const description = `We read 2027 pass prices at ${s.counted.length} SeaWorld-family parks in the presale, on Black Friday weekend and in December 2026: none was cheaper that weekend.`;
  const nw = s.notWeekend;
  const body = `    <main id="main">
      <section class="page-hero">
        <div class="container">
          <p class="eyebrow">Family Tripwise · What we found</p>
          <h1>${e(f.headline)}</h1>
          <p>We read 2027 pass prices on SeaWorld, Busch Gardens and Sesame Place pages (plus LEGOLAND New York) in the early-November presale, the Black Friday sale and December 2026.</p>
        </div>
      </section>
      <section id="findings-answer" class="container answer-box" aria-label="What we found">
        <div class="holiday-answer-figures">
          <p class="holiday-answer-figure"><span>${e(f.figureLabel)}</span><strong>${e(f.figure)}</strong><small>${e(f.example)}</small></p>
          <p class="holiday-answer-figure"><span>${e(f.lowLabel)}</span><strong>${e(f.lowFigure)}</strong><small>${e(f.lowLine)}</small></p>
        </div>
        <ul>
          <li><strong>Buy in the presale:</strong> at these ${s.counted.length} parks it matched or beat the Black Friday weekend price. We first saw a presale price on Nov 2, 2026.</li>
          <li><strong>Not counted:</strong> ${e(notWeekendNames(nw))}. No usable sale read on Black Friday weekend; their last ones are from ${e(dates(nw.flatMap((r) => r.bf)).split(", ").filter((d, i, a) => a.indexOf(d) === i).join(", "))}.</li>
          <li><strong>December was no better:</strong> the same passes, read again, cost the same or more (one other Williamsburg card fell; see the limits below).</li>
          <li><strong>Basis:</strong> per person, before tax and fees, read ${e(short(s.first))} to ${e(short(s.last))}, 2026. Past prices, not quotes.</li>
          <li><strong>Corrected ${e(short(CORRECTED))}, 2026:</strong> we first said 6 parks. ${nw.length} had no usable read on Black Friday weekend, so the finding now counts ${s.counted.length}.</li>
        </ul>
${chart(s.rows, s.lego)}
      </section>
      <section class="container page-section" aria-labelledby="pass-table-title">
        <h2 id="pass-table-title">Park by park</h2>
        <div class="holiday-table-wrap">
          <table class="holiday-table pass-table">
            <caption>2027 pass price per person on the park's own page, with the days we read it; Black Friday compared with the presale. Before tax and fees.</caption>
            <thead><tr><th scope="col">Park and pass</th><th scope="col">Presale</th><th scope="col">Black Friday sale</th><th scope="col">December</th></tr></thead>
            <tbody>
${s.rows.map((r) => `              <tr><th scope="row">${e(r.park)}<small>${e(r.pass)}</small></th>${cell(r.presale, r.pre)}${bfCell(r)}${cell(r.december, r.dec)}</tr>`).join("\n")}
              <tr><th scope="row">${e(lFrom.park)}<small>${e(lFrom.pass)}; not counted</small></th><td class="holiday-cost">${e(money(lFrom.price))}<small>Earlier sale, ${e(short(lFrom.date))}</small></td><td class="holiday-cost">${e(money(lTo.price))}${changeTag(Math.round((lTo.price - lFrom.price) * 100) / 100, ` by ${short(lTo.date)}`)}<small>Read ${e(short(lTo.date))}, not the weekend</small></td><td>not read</td></tr>
            </tbody>
          </table>
        </div>
        <p class="holiday-download"><a class="button secondary" href="../${PASS_PRICES_CSV}" download>Download every read (CSV, ${reads.length} rows)</a></p>
      </section>
      <section class="container page-section" aria-labelledby="pass-next-title">
        <h2 id="pass-next-title">What this means for next November</h2>
        <ul>
          <li><strong>Don't wait for Black Friday</strong> if the presale price is already out: at these ${s.counted.length} parks the Black Friday weekend price never beat it.</li>
          <li><strong>Count your visits first:</strong> a pass only saves money if you go enough times.</li>
          <li><strong>Compare the same card:</strong> 2-park, park-only and water-park add-ons moved differently.</li>
        </ul>
        <details class="ds-card-more"><summary>Limits and odd cases</summary>
          <ul>
            <li>We didn't get a usable price at ${e(nw.map((r) => r.park).join(" or "))} on Black Friday weekend. A lower price could have appeared then.</li>
${nw.map((r) => `            <li>${e(r.park)}: ${e(money(r.presale))} on ${e(short(r.pre.at(-1).date))} to ${e(money(r.blackFriday))} on ${e(short(r.bf.at(-1).date))}, both dated reads, not a Black Friday weekend result.</li>`).join("\n")}
            <li>${e(excluded.map((r) => `${r.park} on ${short(r.date)} showed ${money(r.price)} with leftover October text; we don't count it as the Black Friday price.`).join(" "))}</li>
            <li>Busch Gardens Williamsburg's park-only card went the other way later: $113.99 (Nov 20), $104.99 (Dec 14).</li>
            <li>Busch Gardens Tampa on Nov 6: the Fun Card page showed $129.99 while two other official pages showed $89.99; we use $89.99, also read Nov 13.</li>
            <li>Sesame Place Philadelphia: Silver rose too ($153 to $162); Gold stayed $193.50.</li>
            <li>SeaWorld San Diego: read in the presale and in December, not during Black Friday, so it is left out.</li>
            <li>Day tickets are not covered: some rose, some fell. We make no claim about why prices moved.</li>
          </ul>
        </details>
      </section>
      <section class="container page-section" aria-labelledby="pass-more-title">
        <h2 id="pass-more-title">More from our checks</h2>
        <p><a href="./">What we found</a> · <a href="../deals/holiday-family-travel-deals-checked.html">Which holiday deals saved a family of 4</a> · <a href="../deals/">Family travel deals open now</a>.</p>
      </section>
      <section class="container trust-panel" id="how-we-check" aria-label="How we check">
        <p><strong>How we check:</strong> each price is what the park's own page showed on the day listed. We have not bought these passes.</p>
        <details class="ds-card-more"><summary>Full method</summary>
          <ul>
            <li>"Presale" is the last presale read; "Black Friday sale" the first read once the page said Black Friday (or Cyber Monday); "December" the last holiday-sale read.</li>
            <li>Prices are per person, before tax and fees, in US dollars. The crossed-out "regular" price each page showed is in the CSV.</li>
            <li>Free to quote or reuse with a link to this page ("Family Tripwise"). Corrections: <a href="mailto:hello@familytripwise.com">hello@familytripwise.com</a>.</li>
            <li>Each read is in the <a href="https://github.com/agarg21/family-tripwise/blob/main/tools/page-generation/black-friday-pass-prices.json">data file</a>, with its dated note.</li>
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
    <link rel="canonical" href="${passPricesUrl}">
    <link rel="stylesheet" href="../styles.css">
  </head>
  <body>
    ${siteHeader("../", passPricesPath)}
${body}
    ${siteFooter("../", passPricesPath)}
  </body>
</html>
`;
  const img = imageLock[HERO_SLUG];
  return placeSitePageHero(withLinkPreview(html, passPricesPath), passPricesPath, `<img src="../${e(img.path)}" alt="Sea Carousel at SeaWorld Orlando" width="${img.width}" height="${img.height}" loading="eager" fetchpriority="high" decoding="async">
          <figcaption>SeaWorld Orlando, one of the parks in this check. Photo: ${e(img.artist)} via <a href="${e(img.source_page)}">Wikimedia Commons</a>, ${img.license_url ? `<a href="${e(img.license_url)}">${e(img.license)}</a>` : e(img.license)}. Resized.</figcaption>`);
}

const csvCell = (v) => `"${String(v ?? "").replaceAll('"', '""')}"`;
export function passPricesCsv(reads = readPassPrices()) {
  const head = ["Park", "Pass", "Date read", "Sale shown", "Price per person (USD)", "Regular price shown (USD)", "Used in the finding", "Note", "Official page", "Our dated note"];
  const notWeekend = new Set(passPriceSummary(reads).notWeekend.map((r) => r.park));
  const used = (r) => r.excluded ? "no" : r.counterexample ? "no: not counted (no Black Friday weekend read)" : notWeekend.has(r.park) ? "no: no read on Black Friday weekend" : "yes";
  const rows = reads.map((r) => [r.park, r.pass, r.date, r.sale, r.price, r.shown_regular ?? "", used(r),
    r.excluded ?? r.conflict ?? (r.counterexample ? "Shown on the page as a dated drop before Black Friday weekend, not counted" : notWeekend.has(r.park) ? `Not counted (correction ${CORRECTED}): no usable sale read Nov 26 to 30` : ""), r.url, `https://github.com/agarg21/family-tripwise/blob/main/docs/research/${r.note}`]);
  return `${[head, ...rows].map((r) => r.map(csvCell).join(",")).join("\n")}\n`;
}

export function writePassPricesPage(writeSite) {
  writeSite(passPricesPath, passPricesPage());
  writeSite(PASS_PRICES_CSV, passPricesCsv());
}
