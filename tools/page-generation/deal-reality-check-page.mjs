// /deals/holiday-family-travel-deals-checked.html (QUEUE R3 L1, OWNER D72; plan docs/plan/deal-reality-check-2027-01.md).
// The finding: of the holiday-season family offers we checked on official pages, how many could be priced for a family
// of 4 at all, and what the priced ones saved. Built only from deal-checks.json with the live generator's own spendSave
// (each check computed on its own observation date), so it cannot disagree with the check pages. Re-rendered daily by
// tools/this-week.mjs: a check's status (open or ended) follows its own expires_on. No year in the slug (refreshed for
// Black Friday 2027 in place); the 2026 season is the fixed list below.
import { readFileSync } from "node:fs";
import { contributorCredit } from "./contributors.mjs";
import { siteHeader, siteFooter } from "./site-chrome.mjs";
import { withLinkPreview } from "./link-previews.mjs";
import { placeSitePageHero } from "./hero-photos.mjs";
import { easternDate } from "./sitemap.mjs";
import { readDealChecks, spendSave, isEnded, longDate, dealPagePath, REAL_DEAL_MIN_PCT } from "./deals-pages.mjs";

export const dealRealityPath = "deals/holiday-family-travel-deals-checked.html";
export const dealRealityUrl = `https://familytripwise.com/${dealRealityPath}`;
export const DEAL_REALITY_CSV = "downloads/holiday-family-travel-deals-checked.csv";

// The 2026 holiday season (Oct 28 to Dec 27 reads): every check in deal-checks.json on 2026-12-28. Later checks
// (wave season 2027, D77) are a different season and do not join this finding.
export const SEASON_2026 = [
  "royal-caribbean-kids-sail-free", "great-wolf-lodge-fall-flash-sale", "beaches-first-passport-credit", "club-med-all-inclusive-kids-under-4",
  "seaworld-orlando-2027-fun-card", "busch-gardens-tampa-2027-fun-card", "busch-gardens-williamsburg-2027-fun-card",
  "margaritaville-at-sea-black-friday-early-access", "norwegian-free-2nd-guest-3rd-4th-free", "msc-cruises-35-off-kids-sail-free",
  "seaworld-san-diego-2027-fun-card", "seaworld-san-antonio-2027-season-pass", "sesame-place-san-diego-2027-silver-pass",
  "legoland-california-hotel-kids-tickets-39", "legoland-florida-hotel-kids-tickets-39", "atlantis-bahamas-fall-into-paradise",
  "atlantis-bahamas-cyber-sale-2026", "sesame-place-philadelphia-2027-season-pass", "legoland-new-york-2027-season-pass",
  "legoland-california-annual-pass", "legoland-florida-annual-pass", "deer-valley-kids-ski-free-week", "great-wolf-lodge-november-web-sale",
  "great-wolf-lodge-early-black-friday-sale", "beaches-black-friday-unlocked-2026", "six-flags-great-adventure-gold-pass-silver-price",
  "six-flags-fiesta-texas-gold-pass-silver-price", "six-flags-great-america-gold-pass-silver-price", "six-flags-great-adventure-2027-silver-pass",
  "six-flags-fiesta-texas-2027-silver-pass", "six-flags-great-america-2027-silver-pass", "disneyland-southern-california-resident-tickets"
];
const HERO_SLUG = "six-flags-great-america-columbia-carousel";
const imageLock = JSON.parse(readFileSync(new URL("../images/commons-images.lock.json", import.meta.url), "utf8"));
const MONTHS = ["Jan", "Feb", "Mar", "Apr", "May", "Jun", "Jul", "Aug", "Sep", "Oct", "Nov", "Dec"];

const e = (v) => String(v ?? "").replaceAll("&", "&amp;").replaceAll("<", "&lt;").replaceAll(">", "&gt;").replaceAll('"', "&quot;").replaceAll("'", "&#39;");
const usd = (n) => `$${Math.round(n).toLocaleString("en-US")}`;
const short = (iso) => { const [, m, d] = iso.split("-").map(Number); return `${MONTHS[m - 1]} ${d}`; };
const median = (xs) => { const s = [...xs].sort((a, b) => a - b); const m = s.length >> 1; return s.length % 2 ? s[m] : (s[m - 1] + s[m]) / 2; };
// Families of offers named in the answer: no cruise, all-inclusive or resort-stay offer page showed a family-of-4 price.
const KIND = (c) => (/cruise/i.test(c.category) ? "cruise" : /all-inclusive/i.test(c.category) ? "all-inclusive" : /water park|resort stay/i.test(c.category) ? "resort stay" : /ski/i.test(c.category) ? "ski" : "park");

/** Every season check with its result on its own observation date (the same card its page showed that day). */
export function dealRealityRows(checks = readDealChecks(), today = easternDate()) {
  const byId = new Map(checks.map((c) => [c.id, c]));
  const missing = SEASON_2026.filter((id) => !byId.has(id));
  if (missing.length) throw new Error(`deal reality check: checks missing from deal-checks.json: ${missing.join(", ")}`);
  return SEASON_2026.map((id) => {
    const c = byId.get(id);
    const r = spendSave(c, c.observed_on);
    const priced = Boolean(r?.ok);
    const why = priced ? "" : c.v2?.spend_missing?.text ?? "The offer pages we read showed no price for a family of 4 on any named dates.";
    return { check: c, kind: KIND(c), priced, without: priced ? r.without : null, with: priced ? r.with : null, save: priced ? r.save : null,
      save_pct: priced ? Math.round((r.save / r.without) * 1000) / 10 : null, unit: priced ? c.v2.spend_save.unit : "", why,
      ended: isEnded(c, today), observed_on: c.observed_on, expires_on: c.expires_on };
  });
}

/** The headline figures, recomputed from the rows (never typed in). */
export function dealRealitySummary(rows) {
  const priced = rows.filter((r) => r.priced);
  const unpriced = rows.filter((r) => !r.priced);
  const real = priced.filter((r) => r.save > 0 && r.save / r.without >= REAL_DEAL_MIN_PCT / 100);
  const more = priced.filter((r) => r.save < 0);
  const kinds = [...new Set(unpriced.map((r) => r.kind))];
  const dates = rows.map((r) => r.observed_on).sort();
  return {
    total: rows.length, companies: new Set(rows.map((r) => r.check.operator)).size,
    priced: priced.length, unpriced: unpriced.length, real: real.length, costMore: more,
    medianPct: Math.round(median(priced.map((r) => r.save_pct))), medianSave: Math.round(median(priced.map((r) => r.save))),
    low: real.reduce((a, b) => (b.save_pct < a.save_pct ? b : a)), high: real.reduce((a, b) => (b.save_pct > a.save_pct ? b : a)),
    unpricedCruises: unpriced.filter((r) => r.kind === "cruise").length, cruises: rows.filter((r) => r.kind === "cruise").length,
    kinds, first: dates[0], last: dates.at(-1), open: rows.filter((r) => !r.ended)
  };
}

const offerCell = (r, extra = "") => `<th scope="row"><a href="./${e(dealPagePath(r.check).replace(/^deals\//, ""))}">${e(r.check.operator)}</a><small>${r.check.v2?.eligibility ? `<strong>${e(r.check.v2.eligibility)}</strong> · ` : ""}${e(r.check.category)} · seen ${e(short(r.observed_on))} · ${r.ended ? "ended" : (r.check.deadline_stated === false ? "open, no end date posted" : `open until ${e(short(r.expires_on))}`)}</small>${extra}</th>`;
const pricedRow = (r) => `              <tr>${offerCell(r, `<small>For ${e(r.unit)}</small>`)}<td class="holiday-cost">${usd(r.without)}<small>with it ${usd(r.with)}</small></td><td class="holiday-cost">${r.save >= 0 ? `${usd(r.save)}<small>${Math.round(r.save_pct)}%</small>` : `+${usd(-r.save)}<small>${Math.round(-r.save_pct)}% more</small>`}</td></tr>`;
const unpricedRow = (r) => `              <tr>${offerCell(r)}<td>${e(r.why)}</td></tr>`;

const listAnd = (xs) => (xs.length < 3 ? xs.join(" and ") : `${xs.slice(0, -1).join(", ")} and ${xs.at(-1)}`);

export function dealRealityPage(checks = readDealChecks(), today = easternDate()) {
  const rows = dealRealityRows(checks, today);
  const s = dealRealitySummary(rows);
  const priced = rows.filter((r) => r.priced).sort((a, b) => b.save_pct - a.save_pct);
  const unpriced = rows.filter((r) => !r.priced);
  const more = s.costMore[0];
  const seen = `${longDate(s.first).replace(/, \d{4}$/, "")} to ${longDate(s.last)}`;
  const openLink = (r) => `<a href="./${e(dealPagePath(r.check).replace(/^deals\//, ""))}">${e(r.check.operator)}</a> ${r.check.deadline_stated === false ? "(no end date posted)" : `until ${e(short(r.expires_on))}`}${r.priced ? "" : " (offer page shows no price for 4)"}`;
  const openLine = s.open.length
    ? `Still open: ${listAnd(s.open.map(openLink))}. The rest have ended.`
    : "All of these offers have ended.";
  const title = "Holiday Family Travel Deals, Checked: Which Ones Saved a Family of 4?";
  const description = `Of ${s.total} holiday family travel offers we checked, ${s.real} of ${s.priced} we could price saved a family of 4 at least ${REAL_DEAL_MIN_PCT}% (median ${s.medianPct}%); ${s.unpriced} offer pages showed no price for 4.`;
  const body = `    <main id="main">
      <section class="page-hero">
        <div class="container">
          <p class="eyebrow">Family Deal Checks · What we found</p>
          <h1>${e(title)}</h1>
          <p>We tried to price ${s.total} holiday offers from ${s.companies} companies for 2 adults and 2 kids, using their official pages (plus one Google Hotels price for each LEGOLAND hotel package).</p>
          ${contributorCredit()}
        </div>
      </section>
      <section id="deals-answer" class="container answer-box" aria-label="What we found">
        <p class="holiday-answer-figure"><span>Of ${s.total} holiday offers we checked:</span><strong>For ${s.unpriced}, the offer page didn't show what a family of 4 pays</strong><small>Every cruise (${s.unpricedCruises} of ${s.cruises}), every all-inclusive, Great Wolf Lodge, Atlantis and Deer Valley. We read the offer pages, not each sailing's or stay's booking page, which may show one.</small></p>
        <ul>
          <li><strong>Theme-park tickets, passes and packages:</strong> ${s.real} of ${s.priced} priced offers saved ${REAL_DEAL_MIN_PCT}% or more. Median saving ${s.medianPct}% (≈ ${usd(s.medianSave)} for 4).</li>
          <li><strong>Range:</strong> ${Math.round(s.low.save_pct)}% (${e(s.low.check.operator)}) to ${Math.round(s.high.save_pct)}% (${e(s.high.check.operator)}${s.high.check.v2?.eligibility ? `, ${e(s.high.check.v2.eligibility)}` : ""}).</li>
          ${more ? `<li><strong>Cost more:</strong> ${e(more.check.operator)} hotel + tickets, ≈ ${usd(-more.save)} more than booking the same night and park day separately.</li>` : ""}
          <li><strong>The catch:</strong> pass savings assume 2 to 7 visits. Go once and you save nothing.</li>
        </ul>
        <p class="holiday-note">Estimates for 2 adults and 2 kids, tickets and rooms only, prices seen ${e(seen)}. ${openLine}</p>
      </section>
      <section class="container page-section" aria-labelledby="reality-catch-title">
        <h2 id="reality-catch-title">What this means for your next deal</h2>
        <ul>
          <li><strong>"Kids sail free" or "kids stay free":</strong> price the same dates with and without the kids before you book. Most cruise terms we read still charge the "free" kids taxes and fees; ask for each child's total.</li>
          <li><strong>A pass or Fun Card:</strong> count your visits first. Each saving below names how many visits it needs.</li>
          <li><strong>A hotel + ticket package:</strong> price the room and the tickets separately too; one package here cost more.</li>
          <li><strong>Not counted:</strong> tax, resort fees, parking, food and travel.</li>
        </ul>
      </section>
      <section class="container page-section" aria-labelledby="reality-priced-title">
        <h2 id="reality-priced-title">The ${s.priced} offers we could price</h2>
        <div class="holiday-table-wrap">
          <table class="holiday-table">
            <caption>Family of 4 (2 adults, 2 kids), estimate from the prices seen for each offer: booked without the offer, with it, and the saving. Biggest saving first.</caption>
            <thead><tr><th scope="col">Offer</th><th scope="col">Without the offer</th><th scope="col">You save</th></tr></thead>
            <tbody>
${priced.map(pricedRow).join("\n")}
            </tbody>
          </table>
        </div>
        <p class="holiday-download"><a class="button secondary" href="../${DEAL_REALITY_CSV}" download>Download the data (CSV, all ${s.total} offers)</a></p>
      </section>
      <section class="container page-section" aria-labelledby="reality-unpriced-title">
        <h2 id="reality-unpriced-title">The ${s.unpriced} offers whose offer page didn't show a family price</h2>
        <details class="ds-card-more"><summary>Offer by offer: what was missing</summary>
          <div class="holiday-table-wrap">
            <table class="holiday-table">
              <caption>Offers whose offer pages showed no price for a family of 4 on named dates, so we could not work out a saving. We did not read booking pages.</caption>
              <thead><tr><th scope="col">Offer</th><th scope="col">What was missing</th></tr></thead>
              <tbody>
${unpriced.map(unpricedRow).join("\n")}
              </tbody>
            </table>
          </div>
        </details>
      </section>
      <section class="container page-section" aria-labelledby="reality-next-title">
        <h2 id="reality-next-title">Looking for a deal now?</h2>
        <p><a href="./index.html">Family travel deals open now</a> · <a href="./black-friday-family-travel-deals.html">Black Friday family travel deals</a> · <a href="../holidays/holiday-hotel-prices-family-of-4.html">Holiday hotel prices for a family of 4</a> · <a href="../findings/theme-park-passes-black-friday-prices.html">Was Black Friday the cheapest time to buy a pass?</a></p>
      </section>
      <section class="container trust-panel" id="how-we-check" aria-label="How we check">
        <p><strong>How we check:</strong> each offer was read on the company's own pages on the date shown (${e(seen)}). We have not booked these offers. Savings are our estimates added up from dated published prices, not quotes.</p>
        <details class="ds-card-more"><summary>Full method</summary>
          <ul>
            <li>The two LEGOLAND hotel + ticket packages price the room without the deal from one dated Google Hotels reading each; whether its taxes are included is not shown.</li>
            <li>Party: 2 adults and 2 kids; each offer's own page states the ages and visits used.</li>
            <li>"Without" is the same trip at the published price on that day (for example, single-day tickets for the same number of visits); "with" uses the offer's published price.</li>
            <li>An offer counts as priced only when both sides could be built from figures we saw. For the other offers, the offer pages we read showed no total for 4 on named dates. We did not read booking pages, which may show one; this says nothing about whether the offer was good.</li>
            <li>The median covers all ${s.priced} priced offers, including the one that cost more. Percentages are rounded.</li>
            <li>Prices are as seen on each date, not current quotes; most of these offers have ended (open ones are marked). Do not book from them; check the live price.</li>
            <li>Every row links to its own dated check page with sources. <a href="https://github.com/agarg21/family-tripwise/blob/main/tools/page-generation/deal-checks.json">Data file</a>.</li>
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
    <link rel="canonical" href="${dealRealityUrl}">
    <link rel="stylesheet" href="../styles.css">
  </head>
  <body>
    ${siteHeader("../", dealRealityPath)}
${body}
    ${siteFooter("../", dealRealityPath)}
  </body>
</html>
`;
  const img = imageLock[HERO_SLUG];
  // Link preview first (no photo in <main> yet), so it uses the evergreen /deals/ card, not a photo card.
  return placeSitePageHero(withLinkPreview(html, dealRealityPath), dealRealityPath, `<img src="../${e(img.path)}" alt="Columbia Carousel at Six Flags Great America" width="${img.width}" height="${img.height}" loading="eager" fetchpriority="high" decoding="async">
          <figcaption>Six Flags Great America, one of the parks whose 2027 passes are in this check. Photo: ${e(img.artist)} via <a href="${e(img.source_page)}">Wikimedia Commons</a>, ${img.license_url ? `<a href="${e(img.license_url)}">${e(img.license)}</a>` : e(img.license)}. Resized.</figcaption>`);
}

const csvCell = (v) => `"${String(v ?? "").replaceAll('"', '""')}"`;
export function dealRealityCsv(checks = readDealChecks(), today = easternDate()) {
  const head = ["Company", "Offer", "Type", "Seen on", "Offer ends", "Status", "Priced for a family of 4 from the pages we read", "Without the offer (USD)", "With the offer (USD)", "Saving (USD)", "Saving (%)", "Saving covers", "What was missing", "Party", "Basis", "Check page"];
  const basis = "Estimate from dated published prices on the official pages; tickets/rooms only; tax, parking, food and travel not counted; past prices, not quotes";
  const rows = dealRealityRows(checks, today).map((r) => [r.check.operator, r.check.title, r.check.category, r.observed_on, r.expires_on, r.ended ? "ended" : "open",
    r.priced ? "yes" : "no", r.without ?? "", r.with ?? "", r.save ?? "", r.priced ? r.save_pct : "", r.unit, r.why, "2 adults, 2 kids", basis, `https://familytripwise.com/${dealPagePath(r.check)}`]);
  return `${[head, ...rows].map((r) => r.map(csvCell).join(",")).join("\n")}\n`;
}

export function writeDealRealityPage(writeSite, today = easternDate()) {
  writeSite(dealRealityPath, dealRealityPage(readDealChecks(), today));
  writeSite(DEAL_REALITY_CSV, dealRealityCsv(readDealChecks(), today));
}
