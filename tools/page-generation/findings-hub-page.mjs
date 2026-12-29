// /findings/ hub, "What we found" (OWNER D74, 2026-12-27; plan docs/plan/findings-section-2027-01.md).
// One card per published finding: the headline number, one line and the date checked. Only findings that pass the
// plan's five-part bar get a card; no empty slots and no "coming soon". Figures are read from the finding's own frozen
// record (never typed in), so the hub cannot disagree with the page it links to.
import { readFileSync } from "node:fs";
import { siteHeader, siteFooter } from "./site-chrome.mjs";
import { withLinkPreview } from "./link-previews.mjs";
import { placeSitePageHero } from "./hero-photos.mjs";
import { pastStudySets, readPastStudyFile, studyToday } from "./holiday-hotel-study.mjs";
import { holidayHotelStudyPath, MIN_HOTELS } from "./holiday-hotel-study-page.mjs";
import { passPriceFinding } from "./pass-prices-finding-page.mjs";

export const findingsPath = "findings/index.html";
export const findingsUrl = "https://familytripwise.com/findings/";
const HERO_SLUG = "new-york-city-brooklyn-bridge-park-skyline-2014";
const imageLock = JSON.parse(readFileSync(new URL("../images/commons-images.lock.json", import.meta.url), "utf8"));
const MONTHS = ["January", "February", "March", "April", "May", "June", "July", "August", "September", "October", "November", "December"];

const e = (v) => String(v ?? "").replaceAll("&", "&amp;").replaceAll("<", "&lt;").replaceAll(">", "&gt;").replaceAll('"', "&quot;").replaceAll("'", "&#39;");
const usd = (v) => `$${Math.round(v).toLocaleString("en-US")}`;
const pct = (v) => (v > 0 ? `+${v}%` : v < 0 ? `−${Math.abs(v)}%` : "0%");
const longDate = (iso) => { const [y, m, d] = iso.split("-").map(Number); return `${MONTHS[m - 1]} ${d}, ${y}`; };

/** Christmas hotel finding, from the frozen D67 record: the city with the biggest and the smallest typical change. */
export function christmasHotelFinding(today = studyToday(), file = readPastStudyFile()) {
  const set = pastStudySets(today, file).find((p) => p.set === "christmas");
  if (!set) return null;
  const cities = set.cities.filter((c) => c.hotels >= MIN_HOTELS && c.medianChange !== null);
  if (cities.length < 2) return null;
  const top = cities.reduce((a, b) => (b.medianChange > a.medianChange ? b : a));
  const low = cities.reduce((a, b) => (b.medianChange < a.medianChange ? b : a));
  const all = set.cities.flatMap((c) => c.pairs);
  const allSeen = [...new Set(set.cities.flatMap((c) => c.seen))].sort();
  const seen = [...new Set([...top.seen, ...low.seen])].sort();
  // One real hotel as the dollar example: the one whose change is closest to the city's typical change (study rule: within 10 points).
  const near = (c) => [...c.pairs].sort((a, b) => Math.abs(a.change - c.medianChange) - Math.abs(b.change - c.medianChange))[0];
  const ex = near(top);
  const exLow = near(low);
  const rise = top.medianChange >= 100 ? "more than doubled" : `rose ${pct(top.medianChange)}`;
  return {
    path: holidayHotelStudyPath, anchor: `#past-christmas-${set.year}`, city: top.name, lowCity: low.name,
    figure: pct(top.medianChange), lowFigure: pct(low.medianChange),
    figureLabel: `${top.name}: typical hotel, Christmas weekend vs a January weekend`,
    lowLabel: `${low.name}: typical hotel, same comparison`,
    headline: `Christmas weekend: the typical ${top.name} hotel price ${rise}`,
    lowLine: `In ${low.name}, prices ${low.medianChange < 0 ? "fell" : "rose only"}: ${low.down} of ${low.hotels} hotels cost less.`,
    example: Math.abs(ex.change - top.medianChange) <= 10 ? `Example: ${ex.title}, 2 nights ≈ ${usd(ex.normal)} in January vs ≈ ${usd(ex.holiday)} at Christmas.` : "",
    exampleLow: Math.abs(exLow.change - low.medianChange) <= 10 ? `${exLow.title}: ≈ ${usd(exLow.normal)} vs ≈ ${usd(exLow.holiday)}.` : "",
    sample: `The same ${top.hotels} hotels in ${top.name} (${top.up} of ${top.hotels} cost more) and ${low.hotels} in ${low.name}.`,
    party: "2 nights, 2 adults and kids 5 and 8, Google Hotels estimates (past prices, not quotes).",
    dates: `${set.holidayLabel} vs ${set.normalLabel}; seen ${seen.map(longDate).join(" and ")}.`,
    overall: `Across all ${set.cities.length} places we checked, ${all.filter((p) => p.change > 0).length} of ${all.length} hotels cost more (seen ${longDate(allSeen[0]).replace(/, \d{4}$/, "")} to ${longDate(allSeen.at(-1))}).`,
    hotels: top.hotels, checked: seen.at(-1), link: "All 10 places, hotel by hotel"
  };
}

export const findings = (today = studyToday()) => [christmasHotelFinding(today), passPriceFinding()].filter(Boolean);

const csvOf = (f) => f.csv ? `../${f.csv}` : `../${f.path.replace(/^holidays\//, "downloads/").replace(/\.html$/, ".csv")}`;
const answer = (f, i) => `      <section${i ? "" : ' id="findings-answer"'} class="container answer-box" aria-labelledby="findings-title-${i}">
        <h2 id="findings-title-${i}">${e(f.headline)}</h2>
        <div class="holiday-answer-figures">
          <p class="holiday-answer-figure"><span>${e(f.figureLabel)}</span><strong>${e(f.figure)}</strong><small>${e(f.example)}</small></p>
          <p class="holiday-answer-figure"><span>${e(f.lowLabel)}</span><strong>${e(f.lowFigure)}</strong><small>${e(f.lowLine)} ${e(f.exampleLow)}</small></p>
        </div>
        <ul>
          <li><strong>Sample:</strong> ${e(f.sample)}${f.city ? " Small, so we don't claim it for the whole city." : ""}</li>
          <li><strong>Basis:</strong> ${e(f.party)}</li>
          <li><strong>Dates:</strong> ${e(f.dates)}</li>
          <li>${e(f.overall)}</li>
        </ul>
        <p><a href="../${e(f.path)}${e(f.anchor)}">${e(f.link)}</a> · <a href="${e(csvOf(f))}" download>Data (CSV)</a></p>
      </section>`;

export function findingsHubPage(today = studyToday()) {
  const list = findings(today);
  if (!list.length) throw new Error("findings hub: no finding to show (the hub never shows empty slots)");
  const title = "What We Found: Family Travel Prices, Checked by Us";
  const description = list[0].city
    ? `Our own dated price checks for a family of 4. Latest: the same ${list[0].hotels} ${list[0].city} hotels, Christmas weekend vs January: ${list[0].figure} (estimates).${list.length > 1 ? " Plus: Black Friday theme-park pass prices." : ""}`
    : `Our own dated price checks for families. ${list[0].headline}.`;
  const body = `    <main id="main">
      <section class="page-hero">
        <div class="container">
          <p class="eyebrow">Family Tripwise · What we found</p>
          <h1>What we found</h1>
          <p>Numbers from our own dated price checks for a family of 4 (2 adults, 2 kids), each with its sample, dates and data.</p>
        </div>
      </section>
${list.map(answer).join("\n")}
      <section class="container trust-panel" id="how-we-check" aria-label="How a finding gets here">
        <p><strong>How a finding gets here:</strong> it puts a number on something parents assume, it comes from our own dated checks, and the sample and dates sit next to the claim. We have not stayed at or booked what we compare.</p>
        <details class="ds-card-more"><summary>Using these numbers</summary>
          <ul>
            <li>Free to quote or reuse with a link to the finding's page as the source ("Family Tripwise").</li>
            <li>Small samples are named as such ("the same 4 hotels"), never as a claim about a whole city.</li>
            <li>Past prices stay dated; we don't present them as current. Check live rates before booking.</li>
            <li>Questions or a correction: <a href="mailto:hello@familytripwise.com">hello@familytripwise.com</a>.</li>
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
    <link rel="canonical" href="${findingsUrl}">
    <link rel="stylesheet" href="../styles.css">
  </head>
  <body>
    ${siteHeader("../", findingsPath)}
${body}
    ${siteFooter("../", "findings/")}
  </body>
</html>
`;
  const img = imageLock[HERO_SLUG];
  return placeSitePageHero(withLinkPreview(html, findingsPath), findingsPath, `<img src="../${e(img.path)}" alt="Lower Manhattan skyline seen from Brooklyn Bridge Park" width="${img.width}" height="${img.height}" loading="eager" fetchpriority="high" decoding="async">
          <figcaption>New York City. Photo: ${e(img.artist)} via <a href="${e(img.source_page)}">Wikimedia Commons</a>, ${img.license_url ? `<a href="${e(img.license_url)}">${e(img.license)}</a>` : e(img.license)}. Resized.</figcaption>`);
}

export function writeFindingsHub(writeSite, today = studyToday()) {
  writeSite(findingsPath, findingsHubPage(today));
}
