import { readFileSync, writeFileSync } from "node:fs";
import { stripSiteSchema, withSiteSchema } from "./site-schema.mjs";
import { selfHostImages } from "./self-hosted-images.mjs";
import { placeHeroPhoto } from "./hero-photos.mjs";
import { addHolidayLink } from "./site-chrome.mjs";
import { activityGlances, renderActivityGlance } from "./activity-glance.mjs";
import { renderChicagoHolidayHours, renderChicagoTeenHolidayHours } from "./chicago-winter-hours.mjs";
import { renderSanDiegoHolidayHours } from "./san-diego-winter-hours.mjs";
import { renderSanAntonioHolidayHours } from "./san-antonio-winter-hours.mjs";
import { renderNewYorkHolidayHours } from "./new-york-city-winter-hours.mjs";
import { renderLasVegasHolidayHours } from "./las-vegas-winter-hours.mjs";
import { addFreeMuseumLink } from "./free-museum-days-page.mjs";
import { unlinkCompetitorGuides } from "./competitor-guides.mjs";

const holidayHours = {
  "things-to-do/las-vegas-with-kids.html": renderLasVegasHolidayHours,
  "family-itinerary/las-vegas-with-kids.html": renderLasVegasHolidayHours,
  "things-to-do/new-york-city-with-kids.html": renderNewYorkHolidayHours,
  "family-itinerary/new-york-city-with-kids.html": renderNewYorkHolidayHours,
  "things-to-do/san-antonio-with-kids.html": renderSanAntonioHolidayHours,
  "family-itinerary/san-antonio-with-kids.html": renderSanAntonioHolidayHours,
  "things-to-do/chicago-with-kids.html": renderChicagoHolidayHours,
  "family-itinerary/chicago-with-kids.html": renderChicagoHolidayHours,
  "things-to-do/chicago-with-teens.html": renderChicagoTeenHolidayHours,
  "things-to-do/san-diego-with-kids.html": renderSanDiegoHolidayHours,
  "things-to-do/san-diego-with-toddlers.html": renderSanDiegoHolidayHours,
  "family-itinerary/san-diego-with-kids.html": renderSanDiegoHolidayHours
};
import { join } from "node:path";
import { createFamilyHotelPages } from "./family-hotel-pages.mjs";

const markerStart = "<!-- priority-upgrade:start -->";
const markerEnd = "<!-- priority-upgrade:end -->";
const schemaStart = "<!-- schema:start -->";
const schemaEnd = "<!-- schema:end -->";

import { activityPages, stayPages, itineraryPages, teenPages } from "./upgrade-page-data.mjs";
import { renderGarfieldAdmission } from "../garfield-admission.mjs";

function esc(value) {
  return String(value ?? "")
    .replaceAll("&", "&amp;")
    .replaceAll("<", "&lt;")
    .replaceAll(">", "&gt;")
    .replaceAll('"', "&quot;");
}

function slugify(value) {
  return String(value ?? "")
    .toLowerCase()
    .replaceAll("&", "and")
    .replace(/[^a-z0-9]+/g, "-")
    .replace(/^-|-$/g, "");
}

function stripMarked(html, start, end) {
  return html.replace(new RegExp(`${start}[\\s\\S]*?${end}\\n?`, "g"), "");
}

function updateHead(html, { title, seoTitle, description }) {
  // R1 step 2: an optional seoTitle (≤60 chars) replaces only the <title>; the H1 keeps `title`.
  return html
    .replace(/<title>[\s\S]*?<\/title>/, `<title>${esc(seoTitle || title)}</title>`)
    .replace(/<meta name="description" content="[^"]*">/, `<meta name="description" content="${esc(description)}">`);
}

function renderQuickPicks(items) {
  return `        <div class="quick-pick-grid">
${items.map(([label, pick, why]) => `          <article class="quick-pick">
            <span>${esc(label)}</span>
            <strong>${esc(pick)}</strong>
            <p>${esc(why)}</p>
          </article>`).join("\n")}
        </div>`;
}

function renderQuickRecovery(recovery) {
  if (!recovery) return "";
  const [lead, beforeLink, href, linkLabel, afterLink] = recovery;
  return `\n        <p class="review-label stay-quick-recovery"><strong>${esc(lead)}</strong> ${esc(beforeLink)} <a href="${esc(href)}">${esc(linkLabel)}</a> ${esc(afterLink)}</p>`;
}

const activityComparisonHeaders = ["Activity", "Best ages", "Time", "Cost", "Area", "Stroller", "Rain", "Nap", "Booking", "Why worth it", "Pair nearby"];

function activitySectionId(page, section) {
  return `${page.frontComparisonPrefix || "sa"}-activity-${section}`;
}

// Design-system tables: only the figure is bold; its basis follows in regular weight.
function leadFigureCell(cell) {
  const text = String(cell);
  const money = text.match(/^≈ \$[\d,.]+/);
  const at = money ? money[0].length : text.search(/ \(|; /);
  if (at < 0) return `<strong>${esc(text)}</strong>`;
  const rest = text.slice(at).replace(/^; (.)/, (_, first) => ` ${first.toUpperCase()}`);
  return `<strong>${esc(text.slice(0, at))}</strong>${esc(rest)}`;
}

function renderActivityComparison(rows, customHeaders, wrapperClass = "", options = {}) {
  const headers = customHeaders || activityComparisonHeaders;
  const className = ["comparison-scroll", wrapperClass].filter(Boolean).join(" ");
  const wrapperAttributes = options.accessibleLabel
    ? ` tabindex="0" role="region" aria-label="${esc(options.accessibleLabel)}"`
    : "";
  return `        <div class="${esc(className)}"${wrapperAttributes}>
          <table class="comparison-table">
            <thead><tr>${headers.map((header) => `<th${options.accessibleLabel ? ' scope="col"' : ""}>${esc(header)}</th>`).join("")}</tr></thead>
            <tbody>
${rows.map((row) => `              <tr>${row.map((cell, index) => `<td${options.rowHeaders && index === 0 ? ' role="rowheader"' : ""}>${index === 0 && options.rowLinks?.[cell] ? `<a href="${esc(options.rowLinks[cell])}">${esc(cell)}</a>` : options.leadFigureColumn === index ? leadFigureCell(cell) : String(cell).includes("\n") ? `<strong class="ds-fig">${esc(cell.split("\n")[0])}</strong><br><small>${esc(cell.split("\n").slice(1).join(" "))}</small>` : esc(cell)}</td>`).join("")}</tr>`).join("\n")}
            </tbody>
          </table>
        </div>`;
}

function scriptSafeJson(value) {
  return JSON.stringify(value).replaceAll("<", "\\u003c");
}

export function attractionLogisticsCsv(records) {
  const columns = ["name", "area", "familyCost", "priceDetail", "priceChecked", "priceUrl", "setting", "timeEstimate", "costEstimate", "currentCheck", "weatherRole", "transportPrompt", "evidenceNote", "unknowns", "checked", "officialUrl"];
  const csvCell = (value) => `"${String(value ?? "").replaceAll('"', '""')}"`;
  return [columns, ...records.map((record) => columns.map((column) => record[column]))]
    .map((row) => row.map(csvCell).join(","))
    .join("\r\n");
}

export function attractionCostFrictionCsv(records) {
  const columns = ["name", "zone", "setting", "timeEstimate", "familyAdmissionEstimate", "costBasis", "inclusions", "exclusions", "currentCheck", "evidenceClass", "confidence", "unknowns", "checked", "officialUrl"];
  const csvCell = (value) => `"${String(value ?? "").replaceAll('"', '""')}"`;
  return [columns, ...records.map((record) => columns.map((column) => record[column]))]
    .map((row) => row.map(csvCell).join(","))
    .join("\r\n");
}

function renderAttractionLogisticsIndex(records, note, costNote) {
  return `      <section class="container page-section rank-ready-section" aria-labelledby="san-diego-logistics-index-title">
        <div class="section-heading">
          <p class="eyebrow">Plan the practical details</p>
          <h2 id="san-diego-logistics-index-title">San Diego family attraction logistics index</h2>
        </div>
        <p class="review-label" id="san-diego-logistics-index-note">${esc(note)}</p>
${costNote ? `        <p class="ds-cost-note"><strong>${esc(costNote.split(":")[0])}:</strong>${esc(costNote.slice(costNote.indexOf(":") + 1))}</p>\n` : ""}        <p><button class="button primary" id="download-san-diego-attraction-logistics" type="button">Download CSV</button></p>
        <div class="comparison-scroll logistics-comparison ds-table sd-logistics-ds" tabindex="0" role="region" aria-label="San Diego family attraction logistics">
          <table class="comparison-table">
            <thead><tr><th scope="col">Choice</th><th scope="col">Family of 4 cost</th><th scope="col">Setting and time (estimates)</th><th scope="col">Check now</th><th scope="col">Weather role</th><th scope="col">Transport starting point</th><th scope="col">Still uncertain</th><th scope="col">Official source</th></tr></thead>
            <tbody>
${records.map((record) => `              <tr><th scope="row">${esc(record.name)}<br><small>${esc(record.area)}</small></th><td>${record.familyCost ? `<strong class="sd-cost">${esc(record.familyCost)}</strong><br><small>${esc(record.priceDetail)}. <a href="${esc(record.priceUrl)}">Price source</a>, checked ${esc(record.priceChecked)}</small>` : esc(record.costEstimate)}</td><td>${esc(record.setting)}<br>${esc(record.timeEstimate)}</td><td>${esc(record.currentCheck)}</td><td>${esc(record.weatherRole)}</td><td>${esc(record.transportPrompt)}</td><td>${esc(record.unknowns)}</td><td><a href="${esc(record.officialUrl)}">Official source</a><br>Checked ${esc(record.checked)}</td></tr>`).join("\n")}
            </tbody>
          </table>
        </div>
        <script type="application/json" id="san-diego-attraction-logistics-data">${scriptSafeJson(records)}</script>
        <script>
          (() => {
            const button = document.getElementById("download-san-diego-attraction-logistics");
            const data = JSON.parse(document.getElementById("san-diego-attraction-logistics-data").textContent);
            ${attractionLogisticsCsv.toString()}
            button.addEventListener("click", () => {
              const csv = attractionLogisticsCsv(data);
              const url = URL.createObjectURL(new Blob([csv], { type: "text/csv;charset=utf-8" }));
              const link = document.createElement("a");
              link.href = url;
              link.download = "san-diego-family-attraction-logistics-2026-11-15.csv";
              document.body.append(link);
              link.click();
              link.remove();
              URL.revokeObjectURL(url);
            });
          })();
        </script>
      </section>`;
}

function renderAttractionCostFrictionIndex(records, note, config) {
  const id = config.id;
  return `      <section class="container page-section rank-ready-section" aria-labelledby="${esc(id)}-title">
        <div class="section-heading">
          <p class="eyebrow">${esc(config.eyebrow)}</p>
          <h2 id="${esc(id)}-title">${esc(config.title)}</h2>
        </div>
        <p class="review-label" id="${esc(id)}-note">${esc(note)}</p>
        <p><button class="button primary" id="download-${esc(id)}" type="button">Download CSV</button></p>
        <div class="comparison-scroll logistics-comparison ds-table" tabindex="0" role="region" aria-label="${esc(config.ariaLabel)}">
          <table class="comparison-table">
            <thead><tr><th scope="col">Choice</th><th scope="col">Approximate family admission</th><th scope="col">Planning shape</th><th scope="col">Check before going</th><th scope="col">Evidence</th></tr></thead>
            <tbody>
${records.map((record) => `              <tr><th scope="row">${esc(record.name)}<br><small>${esc(record.zone)}</small></th><td><strong>${esc(record.familyAdmissionEstimate)}</strong><br>${esc(record.costBasis)}<br><small>Includes: ${esc(record.inclusions)} Excludes: ${esc(record.exclusions)}</small></td><td>${esc(record.setting)}<br>${esc(record.timeEstimate)} estimate</td><td>${esc(record.currentCheck)}<br><small>Still uncertain: ${esc(record.unknowns)}</small></td><td><strong>Evidence:</strong> ${esc(record.evidenceClass)}<br><strong>Confidence:</strong> ${esc(record.confidence)}<br><a href="${esc(record.officialUrl)}">Official source</a><br>Checked ${esc(record.checked)}</td></tr>`).join("\n")}
            </tbody>
          </table>
        </div>
        <script type="application/json" id="${esc(id)}-data">${scriptSafeJson(records)}</script>
        <script>
          (() => {
            const button = document.getElementById("download-${esc(id)}");
            const data = JSON.parse(document.getElementById("${esc(id)}-data").textContent);
            ${attractionCostFrictionCsv.toString()}
            button.addEventListener("click", () => {
              const csv = attractionCostFrictionCsv(data);
              const url = URL.createObjectURL(new Blob([csv], { type: "text/csv;charset=utf-8" }));
              const link = document.createElement("a");
              link.href = url;
              link.download = "${esc(config.downloadFilename)}";
              document.body.append(link);
              link.click();
              link.remove();
              URL.revokeObjectURL(url);
            });
          })();
        </script>
      </section>`;
}

function renderVisitorScan(rows) {
  const headers = ["Trip type", "Best picks", "Age band", "Weather", "Budget", "Stroller/transit note", "Next step"];
  return `        <div class="comparison-scroll">
          <table class="comparison-table">
            <thead><tr>${headers.map((header) => `<th>${esc(header)}</th>`).join("")}</tr></thead>
            <tbody>
${rows.map(([trip, picks, ages, weather, budget, note, href, linkText]) => `              <tr><td>${esc(trip)}</td><td>${esc(picks)}</td><td>${esc(ages)}</td><td>${esc(weather)}</td><td>${esc(budget)}</td><td>${esc(note)}</td><td><a href="${esc(href)}">${esc(linkText)}</a></td></tr>`).join("\n")}
            </tbody>
          </table>
        </div>`;
}

function renderDetails(details, compact = false, collapseCards = false) {
  const labels = compact
    ? ["Why consider it", "Main tradeoff", "How to plan it", "Pair nearby"]
    : ["Why families like it", "Best ages", "What can go wrong", "Parent logistics", "Food/bathroom/reset", "Booking/timing", "Nearby pairing"];
  return `        <div class="detail-card-grid">
${details.map(([name, ...rawValues]) => {
  const values = compact
    ? [`${rawValues[0]} ${rawValues[1]}`, rawValues[2], `${rawValues[3]} ${rawValues[4]} ${rawValues[5]}`, rawValues[6]]
    : rawValues;
  return `          <article class="detail-card">
            <h3>${esc(name)}</h3>
            ${(collapseCards ? values.slice(0, 1) : values).map((value, index) => `<section><h4>${esc(labels[index])}</h4><p>${esc(value)}</p></section>`).join("\n            ")}
${collapseCards ? `            <details class="ds-card-more"><summary>Tradeoff, plan and what to pair</summary>
            ${values.slice(1).map((value, index) => `<section><h4>${esc(labels[index + 1])}</h4><p>${esc(value)}</p></section>`).join("\n            ")}
            </details>
` : ""}          </article>`;
}).join("\n")}
        </div>`;
}

function renderPlans(plans) {
  return `        <div class="plan-grid">
${Object.entries(plans).map(([label, plan]) => `          <article class="plan-card">
            <h3>${esc(label)}</h3>
            ${String(plan).split("\n").map((line) => `<p>${esc(line)}</p>`).join("\n            ")}
          </article>`).join("\n")}
        </div>`;
}

// Map links for a day plan (D83 step 2, "Map export"): Google Maps search or walking directions built from place names only.
// maps[index] = [[link text, origin place, destination place or null], ...]; no addresses, times or routes are stated as facts.
function mapsUrl(origin, destination) {
  return destination
    ? `https://www.google.com/maps/dir/?api=1&origin=${encodeURIComponent(origin)}&destination=${encodeURIComponent(destination)}&travelmode=walking`
    : `https://www.google.com/maps/search/?api=1&query=${encodeURIComponent(origin)}`;
}

function renderPlanMap(links) {
  if (!links?.length) return "";
  return `<section class="plan-map"><h4>Map</h4><p>${links.map(([text, origin, destination]) => `<a class="text-link" href="${esc(mapsUrl(origin, destination))}">${esc(text)}</a>`).join(" · ")}. Opens Google Maps (walking directions or the place); check the route for your day.</p></section>
            `;
}

function renderDayPlans(plans, collapse = false, openAll = false, openCount = 2, fitLabel = "Use this for", maps = []) {
  if (collapse) {
    return `        <div class="detail-card-grid">
${plans.map(([title, fit, blocks, stopRule], index) => `          <article class="detail-card itinerary-plan">
            <details${openAll || index < openCount ? " open" : ""}>
            <summary><h3>${esc(title)}</h3></summary>
            <section><h4>${esc(fitLabel)}</h4>${String(fit).includes("\n") ? `<p class="plan-day-cost">${esc(fit.split("\n")[0])}</p><p>${esc(fit.split("\n").slice(1).join(" "))}</p>` : `<p>${esc(fit)}</p>`}</section>
            ${blocks.map(([label, body]) => `<section><h4>${esc(label)}</h4><p>${esc(body)}</p></section>`).join("\n            ")}
            ${renderPlanMap(maps[index])}<section class="plan-stop"><h4>When to stop</h4><p>${esc(stopRule)}</p></section>
            </details>
          </article>`).join("\n")}
        </div>`;
  }
  return `        <div class="detail-card-grid">
${plans.map(([title, fit, blocks, stopRule]) => `          <article class="detail-card itinerary-plan">
            <h3>${esc(title)}</h3>
            <section><h4>${esc(fitLabel)}</h4><p>${esc(fit)}</p></section>
            ${blocks.map(([label, body]) => `<section><h4>${esc(label)}</h4><p>${esc(body)}</p></section>`).join("\n            ")}
            <section><h4>Stop rule</h4><p>${esc(stopRule)}</p></section>
          </article>`).join("\n")}
        </div>`;
}

// Wraps lower-page detail in a closed details block when a page opts in (review #12, D52: shorter pages, no facts dropped).
function collapsible(summary, inner) {
  if (!summary) return inner;
  return `        <details class="deal-terms-details">
          <summary>${esc(summary)}</summary>
${inner}
        </details>`;
}

function renderItineraryBaseHandoff(handoff, collapse, eyebrow = "Pool and base decision") {
  if (!handoff?.choices?.length) return "";
  return `      <section class="container page-section rank-ready-section itinerary-base-handoff" aria-labelledby="itinerary-base-handoff-title">
        <div class="section-heading">
          <p class="eyebrow">${esc(eyebrow)}</p>
          <h2 id="itinerary-base-handoff-title">${esc(handoff.title)}</h2>
        </div>
${collapsible(collapse, `        <p class="review-label">${esc(handoff.note)}</p>
${renderQuickPicks(handoff.choices)}`)}
        <p class="review-label itinerary-handoff-links">${handoff.links.map(([label, href]) => `<a class="text-link" href="${esc(href)}">${esc(label)}</a>`).join(" · ")}</p>
      </section>`;
}

function renderClusterCards(cards, cardClass = "activity-card") {
  return `        <div class="card-grid">
${cards.map(([title, body, href, linkText]) => `          <article class="${esc(cardClass)}"><h3>${esc(title)}</h3><p>${esc(body)}</p><p><a class="text-link" href="${esc(href)}">${esc(linkText)}</a></p></article>`).join("\n")}
        </div>`;
}

function renderLinkList(links) {
  return links.map(([href, label]) => `<a class="text-link" href="${esc(href)}">${esc(label)}</a>`).join(" ");
}

function renderPersonaRoutes(routes) {
  return `        <div class="card-grid">
${routes.map(([persona, body, links]) => `          <article class="activity-card"><h3>${esc(persona)}</h3><p>${esc(body)}</p><p>${renderLinkList(links)}</p></article>`).join("\n")}
        </div>`;
}

// D52 (#12): shortened pages show each check, question and source list as a tap-to-open card; nothing is dropped.
function renderOfficialChecks(checks, cardClass = "activity-card", collapsed = false) {
  if (collapsed) return `        <div class="detail-card-grid hotel-card-grid tap-card-list">
${checks.map(([title, body, links]) => `          <details class="detail-card hotel-card"><summary><h3 class="hotel-card-title">${esc(title)}</h3></summary><p>${esc(body)}</p><p>${renderLinkList(links)}</p></details>`).join("\n")}
        </div>`;
  return `        <div class="card-grid">
${checks.map(([title, body, links]) => `          <article class="${esc(cardClass)}"><h3>${esc(title)}</h3><p>${esc(body)}</p><p>${renderLinkList(links)}</p></article>`).join("\n")}
        </div>`;
}

function renderFaqs(faqs, cardClass = "activity-card", collapsed = false) {
  if (collapsed) return `        <div class="detail-card-grid hotel-card-grid tap-card-list">
${faqs.map(([question, answer]) => `          <details class="detail-card hotel-card faq-card"><summary><h3 class="hotel-card-title">${esc(question)}</h3></summary><p>${esc(answer)}</p></details>`).join("\n")}
        </div>`;
  return `        <div class="card-grid">
${faqs.map(([question, answer]) => `          <article class="${esc(cardClass)} faq-card"><h3>${esc(question)}</h3><p>${esc(answer)}</p></article>`).join("\n")}
        </div>`;
}

function replaceBaseActivitySection(html, page) {
  if (!page.activityCards?.length) return html;

  const sectionStart = '      <section class="container page-section">\n        <div class="section-heading">\n          <p class="eyebrow">Activity filters</p>';
  const nextSiblingBand = '      <section class="band">\n        <div class="container card-grid">';
  const sourceSection = '      <section class="container page-section source-section">';
  const start = html.indexOf(sectionStart);
  const possibleEnds = [
    html.indexOf(nextSiblingBand, start),
    html.indexOf(sourceSection, start),
  ].filter((index) => index !== -1);
  const end = possibleEnds.length ? Math.min(...possibleEnds) : -1;
  if (start === -1 || end === -1 || end <= start) {
    throw new Error(`Expected base activity section was not found for ${page.city}`);
  }

  const filters = page.activityFilters || [
    ["all", "All"],
    ["toddler", "Toddler"],
    ["elementary", "Elementary"],
    ["teen", "Teen"],
    ["indoor", "Indoor"],
    ["budget", "Free / low cost"],
  ];
  const cards = page.activityCards.map((activity) => `          <article class="activity-card" data-tags="${esc(activity.tags.join(" "))}">
            <h3>${esc(activity.name)}</h3>
            <p>${esc(activity.summary)}</p>
${page.garfieldAdmission && activity.name === page.garfieldAdmission.evidence.venue ? '            <p><a href="#garfield-admission">Admission and reservation checks</a></p>\n' : ""}            <dl>
              <div><dt>Age fit</dt><dd>${esc(activity.age)}</dd></div>
              <div><dt>Time</dt><dd>${esc(activity.time)}</dd></div>
              <div><dt>Cost</dt><dd>${esc(activity.cost)}</dd></div>
              <div><dt>Area</dt><dd>${esc(activity.area)}</dd></div>
            </dl>
          </article>`).join("\n");
  const mapData = page.activityCards.map(({ name, tags, time, cost, area, summary, stroller, rain, nap }) => ({
    name,
    tags,
    time,
    cost,
    stroller,
    rain,
    nap,
    area,
    summary,
  }));
  const section = `      <section class="container page-section">
        <div class="section-heading">
          <p class="eyebrow">Activity filters</p>
          <h2${page.frontComparison ? ` id="${activitySectionId(page, "filters")}"` : ""}>${esc(page.activityFilterTitle || "Kid-friendly activities by age, pace, and weather")}</h2>
        </div>
        <div class="filter-bar" aria-label="Activity filters">
${filters.map(([value, label], index) => `          <button class="chip${index === 0 ? " active" : ""}" type="button" data-filter="${esc(value)}" aria-pressed="${index === 0 ? "true" : "false"}">${esc(label)}</button>`).join("\n")}
        </div>
        <div class="activity-grid">
${cards}
        </div>
        <script type="application/json" id="map-ready-activities">${JSON.stringify(mapData)}</script>
        <script>
          document.currentScript.closest("section").querySelectorAll(".chip").forEach((chip, _, chips) => {
            chip.addEventListener("click", () => {
              chips.forEach((item) => item.setAttribute("aria-pressed", String(item === chip)));
            });
          });
        </script>
      </section>
`;

  return `${html.slice(0, start)}${section}${html.slice(end)}`;
}

function removeBaseActivitySiblingBand(html, page) {
  if (!page.removeBaseActivitySiblingBand) return html;
  const startMarker = '      <section class="band">\n        <div class="container card-grid">';
  const endMarker = '      <section class="container page-section source-section">';
  const start = html.indexOf(startMarker);
  const end = html.indexOf(endMarker, start);
  if (start === -1 && html.includes(endMarker)) return html;
  if (start === -1 || end === -1 || end <= start) {
    throw new Error(`Expected base activity sibling band was not found for ${page.city}`);
  }
  return `${html.slice(0, start)}${html.slice(end)}`;
}

function renderActivityUpgrade(page) {
  const clusterSection = page.clusterLinks?.length
    ? `
      <section class="band rank-ready-section">
        <div class="container">
          <div class="section-heading">
            <p class="eyebrow">${esc(page.clusterEyebrow || "Plan the cluster")}</p>
            <h2>${esc(page.clusterTitle || "Connect activities to stay area, route, and methodology")}</h2>
          </div>
${page.shortened ? renderTapLinkList(page.clusterLinks) : renderClusterCards(page.clusterLinks, page.supportCardClass)}
        </div>
      </section>
`
    : "";
  const officialCheckSection = page.officialChecks?.length
    ? `
      <section class="container page-section rank-ready-section">
        <div class="section-heading">
          <p class="eyebrow">${esc(page.officialChecksEyebrow || "Rain and budget checks")}</p>
          <h2>${esc(page.officialChecksTitle || "Verify current offers and backup plans before building around them")}</h2>
        </div>
${renderOfficialChecks(page.officialChecks, page.supportCardClass, page.collapseChecks)}
      </section>
`
    : "";
  const faqSection = page.visibleFaqs && page.faqs?.length
    ? `
      <section class="band rank-ready-section" aria-labelledby="activity-faq-title">
        <div class="container">
          <div class="section-heading">
            <p class="eyebrow">Common planning questions</p>
            <h2 id="activity-faq-title">${esc(page.faqTitle || `${page.city} with kids FAQ`)}</h2>
          </div>
${renderFaqs(page.faqs, page.supportCardClass, page.shortened)}
        </div>
      </section>
`
    : "";
  const plansSection = page.hidePlans
    ? ""
    : `      <section class="container page-section rank-ready-section"${page.plansId ? ` id="${esc(page.plansId)}"` : ""}>
        <div class="section-heading">
          <p class="eyebrow">${esc(page.plansEyebrow || "Mini itineraries")}</p>
          <h2>${esc(page.plansTitle || "Turn the list into a realistic family day")}</h2>
        </div>
${renderPlans(page.plans)}
      </section>`;

  return `${markerStart}
${page.firstTime ? `      <section class="container page-section rank-ready-section">
        <div class="section-heading">
          <p class="eyebrow">First-time visitors</p>
          <h2>Best NYC choices for a first family trip</h2>
        </div>
${renderQuickPicks(page.firstTime)}
        <p class="review-label">Planning guidance only. Verify current museum rules, timed-entry needs, stroller/elevator access, transit changes, weather, and safety advisories before committing to a route.</p>
      </section>

      <section class="band intro-band rank-ready-section">
        <div class="container">
          <div class="section-heading">
            <p class="eyebrow">Tourist trip planning</p>
            <h2>Scan by age, weather, budget, and stroller/transit friction</h2>
          </div>
          <p class="review-label">${esc(page.touristNote)}</p>
${renderVisitorScan(page.scanRows || [])}
        </div>
      </section>

      <section class="container page-section rank-ready-section">
        <div class="section-heading">
          <p class="eyebrow">Next planning step</p>
          <h2>Match activities to your stay base and route</h2>
        </div>
        <div class="card-grid">
          <article class="activity-card"><h3>Choose a family base</h3><p>NYC sightseeing changes by hotel area. Room size, elevator access, subway distance, stroller friction, and evening noise all affect the day.</p><p><a class="text-link" href="../where-to-stay/new-york-city-with-kids.html">Open where to stay in New York City with kids</a></p></article>
          <article class="activity-card"><h3>Turn picks into a route</h3><p>Use the itinerary page to avoid crossing town twice, protect meal windows, and keep rainy-day swaps realistic.</p><p><a class="text-link" href="../family-itinerary/new-york-city-with-kids.html">Open the New York City family itinerary</a></p></article>
          <article class="activity-card"><h3>Keep this page tourist-focused</h3><p>This evergreen guide is for trip planning. Local weekend events, seasonal calendars, and repeat-visit ideas need a separate freshness workflow before publishing.</p></article>
        </div>
      </section>

` : ""}${page.personaRoutes?.length ? `      <section class="container page-section rank-ready-section" aria-labelledby="san-diego-family-constraint-router">
        <div class="section-heading">
          <p class="eyebrow">Where to start</p>
          <h2 id="san-diego-family-constraint-router">Start with your family constraint</h2>
        </div>
        <p class="review-label">This is the all-ages activity hub. Use it to choose the first planning route, then move to the toddler, teen, stay, hotel, or itinerary page that matches the constraint you actually need to solve.</p>
${renderPersonaRoutes(page.personaRoutes)}
      </section>

` : ""}      <section class="band rank-ready-section">
        <div class="container">
          <div class="section-heading">
            <p class="eyebrow">${esc(page.quickEyebrow || "Quick picks")}</p>
            <h2${page.quickId ? ` id="${esc(page.quickId)}" style="scroll-margin-top:80px"` : ""}>${esc(page.quickTitle || "Best choices by family situation")}</h2>
          </div>
${page.quickNote ? `          <p class="review-label">${esc(page.quickNote)}</p>\n` : ""}${renderQuickPicks(page.quick)}
        </div>
      </section>

${page.frontComparison ? "" : page.costFrictionIndex?.length ? renderAttractionCostFrictionIndex(page.costFrictionIndex, page.comparisonNote, page.costFrictionConfig) : page.logisticsIndex?.length ? renderAttractionLogisticsIndex(page.logisticsIndex, page.comparisonNote, page.logisticsCostNote) : `      <section${page.comparisonSectionId ? ` id="${esc(page.comparisonSectionId)}"` : ""} class="container page-section rank-ready-section">
        <div class="section-heading">
          <p class="eyebrow">Compare activities</p>
          <h2>Activity decision table</h2>
        </div>
${page.comparisonNote ? `        <p class="review-label">${esc(page.comparisonNote)}</p>\n` : ""}${page.comparisonSectionId && page.comparisonCostNote ? `        <p class="ds-cost-note"><strong>${esc(page.comparisonCostNote.split(":")[0])}:</strong>${esc(page.comparisonCostNote.slice(page.comparisonCostNote.indexOf(":") + 1))}</p>\n` : ""}${page.comparisonPriceSources ? `        <p class="ds-price-sources"><strong>Official price pages:</strong> ${page.comparisonPriceSources.map(([label, url]) => `<a href="${esc(url)}">${esc(label)}</a>`).join(" · ")}</p>\n` : ""}${renderActivityComparison(page.rows, page.comparisonHeaders, page.comparisonClass, page.comparisonSectionId ? {accessibleLabel: `${page.city} activity comparison`, rowHeaders: true, leadFigureColumn: 1} : {})}
      </section>`}

${page.garfieldAdmission ? renderGarfieldAdmission(page.garfieldAdmission) + "\n\n" : ""}${page.plansFirst ? `${plansSection}\n\n` : ""}${page.hideDetails ? "" : `      <section class="band intro-band rank-ready-section">
        <div class="container">
          <div class="section-heading">
            <p class="eyebrow">${esc(page.detailsEyebrow || "Parent logistics")}</p>
            <h2${page.frontComparison ? ` id="${activitySectionId(page, "notes")}"` : ""}>${esc(page.detailsTitle || "Detailed activity notes")}</h2>
          </div>
${page.detailsNote ? `          <p class="review-label">${esc(page.detailsNote)}</p>\n` : ""}${page.collapseDetails ? `        <details class="deal-terms-details">\n          <summary>${esc(page.collapseDetails)}</summary>\n${renderDetails(page.details, page.compactDetails, page.collapseDetailCards)}\n        </details>` : renderDetails(page.details, page.compactDetails, page.collapseDetailCards)}
        </div>
      </section>`}

${page.plansFirst ? "" : plansSection}${clusterSection ? `${clusterSection}` : ""}
${officialCheckSection}${faqSection}${markerEnd}
`;
}

function renderTeenUpgrade(page) {
  const fold = (label) => page.shortened ? `        <details class="detail-card hotel-card"><summary><strong class="hotel-card-title">${esc(label)}</strong></summary>\n` : "";
  const unfold = page.shortened ? "        </details>\n" : "";
  const indexDecision = page.indexDecision
    ? `        <p class="review-label">${esc(page.indexDecision)}</p>\n`
    : "";
  const clusterCards = page.clusterLinks?.length
    ? (page.shortened ? renderTapLinkList(page.clusterLinks) : renderClusterCards(page.clusterLinks))
    : `          <div class="card-grid">
            <article class="activity-card"><h3>All-ages activity hub</h3><p>Use the main guide when siblings, grandparents, toddlers, or mixed stamina levels change the activity shortlist.</p><p><a class="text-link" href="${esc(page.links.allAges)}">Open the all-ages things-to-do guide</a></p></article>
            <article class="activity-card"><h3>Where to stay</h3><p>Choose the lodging base before locking in teen routes; transit, parking, noise, pool value, and meal access shape the day.</p><p><a class="text-link" href="${esc(page.links.stay)}">Open the where-to-stay guide</a></p></article>
            <article class="activity-card"><h3>Family itinerary</h3><p>Use the itinerary page to keep the teen plan realistic around meals, weather, hotel resets, and younger siblings.</p><p><a class="text-link" href="${esc(page.links.itinerary)}">Open the family itinerary</a></p></article>
          </div>`;
  const officialCheckSection = page.officialChecks?.length
    ? `
      <section class="container page-section rank-ready-section">
        <div class="section-heading">
          <p class="eyebrow">${esc(page.officialChecksEyebrow || "Before locking the plan")}</p>
          <h2>${esc(page.officialChecksTitle || "Current checks for a teen trip")}</h2>
        </div>
${renderOfficialChecks(page.officialChecks, "activity-card", page.shortened)}
      </section>
`
    : "";
  const faqSection = page.visibleFaqs && page.faqs?.length
    ? `
      <section class="band rank-ready-section" aria-labelledby="teen-faq-title">
        <div class="container">
          <div class="section-heading">
            <p class="eyebrow">Common planning questions</p>
            <h2 id="teen-faq-title">${esc(page.faqTitle || `${page.city} with teens FAQ`)}</h2>
          </div>
${renderFaqs(page.faqs, "activity-card", page.shortened)}
        </div>
      </section>
`
    : "";
  const quickSection = `      <section class="band rank-ready-section">
        <div class="container">
          <div class="section-heading">
            <p class="eyebrow">Teen quick picks</p>
            <h2${page.frontComparison ? ` id="${activitySectionId(page, "quick-picks")}" style="scroll-margin-top:80px"` : ""}>${esc(page.quickHeading || "Best choices by teen trip style")}</h2>
          </div>
${indexDecision}${page.quickNote ? `          <p class="review-label">${esc(page.quickNote)}</p>\n` : ""}${renderQuickPicks(page.quick)}
        </div>
      </section>`;
  const comparisonSection = `      <section class="container page-section rank-ready-section">
        <div class="section-heading">
          <p class="eyebrow">Compare teen activities</p>
          <h2>Teen activity decision table</h2>
        </div>
        <p class="review-label">${esc(page.comparisonNote || "Planning guidance only. Verify current hours, ticketing, age or height rules, weather, transit, stroller needs for siblings, and safety advisories before committing to a teen itinerary.")}</p>
${renderActivityComparison(page.rows, page.comparisonHeaders, page.comparisonClass)}
      </section>`;
  return `${markerStart}
${page.frontComparison ? quickSection : `${quickSection}\n\n${comparisonSection}`}

      <section class="band intro-band rank-ready-section">
        <div class="container">
          <div class="section-heading">
            <p class="eyebrow">${esc(page.detailsEyebrow || "Teen logistics")}</p>
            <h2${page.frontComparison ? ` id="${activitySectionId(page, "notes")}"` : ""}>${esc(page.detailsTitle || "Detailed notes for older-kid planning")}</h2>
          </div>
${page.detailsNote ? `          <p class="review-label">${esc(page.detailsNote)}</p>\n` : ""}${renderDetails(page.details, page.compactDetails, page.collapseDetailCards)}
        </div>
      </section>

      <section class="container page-section rank-ready-section">
        <div class="section-heading">
          <p class="eyebrow">${esc(page.plansEyebrow || "Teen itineraries")}</p>
          <h2>${esc(page.plansTitle || "Route ideas that avoid generic sightseeing marathons")}</h2>
        </div>
${renderPlans(page.plans)}
      </section>

      <section class="band rank-ready-section">
        <div class="container">
          <div class="section-heading">
            <p class="eyebrow">${esc(page.clusterEyebrow || "Plan the cluster")}</p>
            <h2>${esc(page.clusterTitle || "Use the teen page with the broader family guide")}</h2>
          </div>
${clusterCards}
        </div>
      </section>
${officialCheckSection}${faqSection}${markerEnd}
`;
}

function removeGeneratedAgeSections(html) {
  const start = html.indexOf('      <section class="band intro-band">');
  const end = html.indexOf('      <section class="container page-section source-section">');
  if (start === -1 && end !== -1) return html;
  if (start === -1 || end === -1 || end <= start) {
    throw new Error("Expected generated age-page sections were not found");
  }
  return `${html.slice(0, start)}${html.slice(end)}`;
}

function removeGeneratedBodySections(html) {
  return removeGeneratedAgeSections(html);
}

function removeGeneratedItinerarySections(html) {
  const start = html.indexOf('      <section class="container page-section itinerary-layout">');
  const end = html.indexOf('      <section class="container page-section source-section">');
  if (start === -1 && end !== -1) return html;
  if (start === -1 || end === -1 || end <= start) {
    throw new Error("Expected generated itinerary sections were not found");
  }
  return `${html.slice(0, start)}${html.slice(end)}`;
}

function replaceSourceSection(html, page) {
  if (!page.sources?.length) return html;
  const section = `      <section class="container page-section source-section">
        <div class="section-heading">
          <p class="eyebrow">Sources checked</p>
          <h2>${esc(page.sourcesTitle || "Official sources and licensing notes")}</h2>
        </div>
${page.shortened ? `        <p>${esc(page.sourcesIntro || "Use these official pages to verify current details before planning around them.")}</p>
        <details class="detail-card hotel-card"><summary><strong class="hotel-card-title">All ${page.sources.length} sources</strong></summary>
        <ul class="source-list">
${page.sources.map(([label, href]) => `          <li><a href="${esc(href)}">${esc(label)}</a></li>`).join("\n")}
        </ul>
        </details>` : collapsible(page.collapseSources, `        <p>${esc(page.sourcesIntro || "Use these official pages to verify current details before planning around them.")}</p>
        <ul class="source-list">
${page.sources.map(([label, href]) => `          <li><a href="${esc(href)}">${esc(label)}</a></li>`).join("\n")}
        </ul>`)}
      </section>`;
  const pattern = /      <section class="container page-section source-section">[\s\S]*?      <\/section>/;
  if (!pattern.test(html)) throw new Error("Expected source section was not found");
  return html.replace(pattern, section);
}

function renderStayMatrix(rows, labelMode = "default", customHeaders, wrapperClass = "") {
  const headers = customHeaders || (labelMode === "verification"
    ? ["Area candidate", "Research angle", "What to verify", "Route/transport check", "Stroller/access check", "Smoke/noise check", "Parking/fee check", "Walking check", "Nearby anchor context", "Property type", "Evidence state"]
    : ["Area", labelMode === "hypothesis" ? "Research angle" : "Best for", "Main tradeoff", "Transit/driving", "Stroller", "Noise", "Parking", "Walkability", "Nearby attractions", "Hotel type", labelMode === "hypothesis" ? "Evidence state" : "Family verdict"]);
  const className = ["comparison-scroll", wrapperClass].filter(Boolean).join(" ");
  return `        <div class="${esc(className)}">
          <table class="comparison-table">
            <thead><tr>${headers.map((header) => `<th>${esc(header)}</th>`).join("")}</tr></thead>
            <tbody>
${rows.map((row) => `              <tr>${row.map((cell) => `<td>${esc(cell)}</td>`).join("")}</tr>`).join("\n")}
            </tbody>
          </table>
        </div>`;
}

function renderItineraryMatrix(rows) {
  const headers = ["Route", "Best structure", "Best for", "Rest window", "Stroller/drive friction", "Meal/reset notes", "What to skip"];
  return `        <div class="comparison-scroll">
          <table class="comparison-table">
            <thead><tr>${headers.map((header) => `<th>${esc(header)}</th>`).join("")}</tr></thead>
            <tbody>
${rows.map((row) => `              <tr>${row.map((cell) => `<td>${esc(cell)}</td>`).join("")}</tr>`).join("\n")}
            </tbody>
          </table>
        </div>`;
}

function renderHotels(hotels) {
  const labels = ["Potential fit", "Room setup", "Pool", "Breakfast", "Kitchen/laundry", "Crib/rollaway", "Parking/fees", "Noise risk", "Family fit to verify"];
  return `        <div class="detail-card-grid">
${hotels.map(([name, ...values]) => `          <article class="detail-card research-card">
            <h3>${esc(name)}</h3>
            ${values.map((value, index) => `<section><h4>${esc(labels[index])}</h4><p>${esc(value)}</p></section>`).join("\n            ")}
          </article>`).join("\n")}
        </div>`;
}

// D52 (#12): shortened pages link the next guides as a list (title, link and note kept) instead of cards.
function renderTapLinkList(cards) {
  return `        <ul class="tap-link-list">
${cards.map(([title, body, href, linkText]) => `          <li><strong>${esc(title)}:</strong> <a class="text-link" href="${esc(href)}">${esc(linkText)}</a> <span>${esc(body)}</span></li>`).join("\n")}
        </ul>`;
}

function renderVerificationChecks(checks, collapsed = false) {
  if (collapsed) return `        <div class="detail-card-grid hotel-card-grid tap-card-list">
${checks.map(([name, value]) => `          <details class="detail-card hotel-card"><summary><h3 class="hotel-card-title">${esc(name)}</h3></summary><p>${esc(value)}</p></details>`).join("\n")}
        </div>`;
  return `        <div class="detail-card-grid">
${checks.map(([name, value]) => `          <article class="detail-card research-card">
            <h3>${esc(name)}</h3>
            <p>${esc(value)}</p>
          </article>`).join("\n")}
        </div>`;
}

function renderStayTool() {
  return `      <section class="container page-section rank-ready-section stay-tool-section" aria-labelledby="stay-tool-title">
        <div class="section-heading">
          <p class="eyebrow">Build a shortlist</p>
          <h2 id="stay-tool-title">Choose your biggest family constraint</h2>
        </div>
        <p class="review-label">Select what matters most and get a focused checklist for comparing your final two areas and hotels.</p>
        <div class="stay-tool-layout">
          <form id="san-diego-stay-tool" class="stay-tool-form">
            <fieldset>
              <legend>Hardest trip constraint</legend>
              <label><input type="radio" name="primary" value="beach" checked> Usable beach access</label>
              <label><input type="radio" name="primary" value="activities"> Activity-route simplicity</label>
              <label><input type="radio" name="primary" value="car-light"> Fewer car-dependent moments</label>
              <label><input type="radio" name="primary" value="quiet"> Quiet reset time</label>
              <label><input type="radio" name="primary" value="value"> Full-stay value</label>
              <label><input type="radio" name="primary" value="room"> Room and sleep setup</label>
            </fieldset>
            <fieldset>
              <legend>Expected transport</legend>
              <label><input type="radio" name="transport" value="driving" checked> Driving or rideshare</label>
              <label><input type="radio" name="transport" value="car-light"> Prefer car-light</label>
            </fieldset>
            <fieldset class="stay-tool-needs">
              <legend>Extra constraints</legend>
              <label><input type="checkbox" name="need" value="stroller"> Stroller-sensitive routes</label>
              <label><input type="checkbox" name="need" value="nap"> Midday nap or reset</label>
              <label><input type="checkbox" name="need" value="kitchen"> Kitchen or laundry</label>
            </fieldset>
            <button class="button tool-submit" type="submit">Build my comparison checklist</button>
            <p class="note">Your answers stay in this browser tab and are not sent or stored.</p>
          </form>
          <section class="result-panel stay-tool-result" aria-labelledby="stay-tool-result-title" aria-live="polite">
            <p class="eyebrow">Your research sequence</p>
            <h3 id="stay-tool-result-title">Your comparison checklist</h3>
            <p id="stay-tool-summary">Choose the constraint that would most affect the trip.</p>
            <ol id="stay-tool-checklist">
              <li>Shortlist two areas as hypotheses, not conclusions.</li>
              <li>Verify exact properties, routes, dates, and total prices.</li>
            </ol>
            <p class="note">Recheck changing transit, beach, price, fee, and property information near the booking date.</p>
          </section>
        </div>
        <p class="note stay-tool-sources">Current starting points: <a href="https://www.sandiego.gov/planning/community-plans/mission-valley/planning-studies-reports">City of San Diego Mission Valley planning</a>, <a href="https://www.sdmts.com/transit-services/trolley">MTS Trolley lines and stations</a>, and <a href="https://www.sandiegocounty.gov/content/sdc/deh/lwqd/beachandbay.html">County beach and bay status</a>.</p>
        <noscript><p class="review-label">Use the area matrix and four hotel checks below as a manual checklist.</p></noscript>
      </section>`;
}

function renderStayUpgrade(page) {
  const areaNote = page.areaNote ? `        <p class="review-label">${esc(page.areaNote)}</p>\n` : "";
  const decisionSection = page.hotelDecision?.length
    ? `      <section class="container page-section rank-ready-section">
        <div class="section-heading">
          <p class="eyebrow">Hotel decision support</p>
          <h2>How to evaluate family-friendly hotel claims</h2>
        </div>
        <p class="review-label">Hotel guidance on this page is research-based planning support, not a personally verified recommendation. Use official property pages and the booking screen to verify details before paying.</p>
${renderVerificationChecks(page.hotelDecision)}
      </section>`
    : "";
  const bookingSection = page.bookingChecks?.length
    ? `      <section class="container page-section rank-ready-section">
        <div class="section-heading">
          <p class="eyebrow">Booking checks</p>
          <h2>${esc(page.bookingHeading || "Official-source checks before you book")}</h2>
        </div>
${renderVerificationChecks(page.bookingChecks, page.shortened)}
      </section>`
    : "";
  const clusterSection = page.clusterLinks?.length
    ? `      <section class="band rank-ready-section">
        <div class="container">
          <div class="section-heading">
            <p class="eyebrow">${esc(page.clusterEyebrow || "Plan the cluster")}</p>
            <h2>${esc(page.clusterHeading || "Use the stay guide with activities, itinerary, and methodology")}</h2>
          </div>
${page.shortened ? renderTapLinkList(page.clusterLinks) : renderClusterCards(page.clusterLinks)}
        </div>
      </section>`
    : "";
  const faqSection = page.visibleFaqs && page.faqs?.length
    ? `      <section class="container page-section rank-ready-section" aria-labelledby="stay-faq-title">
        <div class="section-heading">
          <p class="eyebrow">Common planning questions</p>
          <h2 id="stay-faq-title">${esc(page.faqTitle || `${page.city} family stay FAQ`)}</h2>
        </div>
${renderFaqs(page.faqs, "activity-card", page.shortened)}
      </section>`
    : "";
  const hotelSection = page.hideHotelSection ? "" : page.hotels?.length
    ? `      <section class="band intro-band rank-ready-section">
        <div class="container">
          <div class="section-heading">
            <p class="eyebrow">Hotel fit checks</p>
            <h2>Research-backed hotel verification notes</h2>
          </div>
          <p class="review-label">${esc(page.hotelNote || "Research-based hotel fit notes. Verify fees, room type, policies, and amenities before booking; these are not personally verified hotel recommendations.")}</p>
${renderHotels(page.hotels)}
        </div>
      </section>`
    : `      <section class="band intro-band rank-ready-section">
        <div class="container">
          <div class="section-heading">
            <p class="eyebrow">Before booking</p>
            <h2>What to verify before choosing a family hotel</h2>
          </div>
          <p class="review-label">${esc(page.hotelNote || "No firm hotel recommendations are being made in this pass. Verify exact hotel claims before booking.")}</p>
${renderVerificationChecks(page.verify || [])}
        </div>
      </section>`;

  const toolSection = page.stayTool ? `${renderStayTool()}\n\n` : "";

  return `${markerStart}
${toolSection}      <section class="band rank-ready-section">
        <div class="container">
          <div class="section-heading">
            <p class="eyebrow">${esc(page.quickEyebrow || "Quick decision")}</p>
            <h2>${esc(page.quickHeading || (page.stayTool || page.constraintLed ? "Area hypotheses by family need" : "Best areas by family need"))}</h2>
          </div>
${renderQuickPicks(page.quick)}${renderQuickRecovery(page.quickRecovery)}
        </div>
      </section>
${page.afterQuick ? `\n${page.afterQuick}\n` : ""}
      <section class="container page-section rank-ready-section">
        <div class="section-heading">
          <p class="eyebrow">${esc(page.matrixEyebrow || "Area matrix")}</p>
          <h2>${esc(page.matrixHeading || "Compare the stay tradeoffs before booking")}</h2>
        </div>
${areaNote}${renderStayMatrix(page.rows, page.constraintLed ? "verification" : page.stayTool ? "hypothesis" : "default", page.areaHeaders, page.matrixWrapperClass)}
      </section>

${[decisionSection, hotelSection, bookingSection, clusterSection, faqSection].filter(Boolean).join("\n\n")}
${page.stayTool ? '      <script type="module" src="../san-diego-stay-tool.mjs"></script>\n' : ''}${markerEnd}
`;
}

// Short answer plus dated official facts for an itinerary page. Every fact carries its
// official source URL and observation date; nothing here is a route or stroller claim.
function renderItineraryAnswer(answer) {
  if (!answer) return "";
  if (!answer.id || (!answer.plan && answer.lines?.length !== 3) || !answer.checked || !answer.facts?.length) {
    throw new Error("Expected an itinerary answer box with an id, three lines, a checked date and official facts");
  }
  for (const fact of answer.facts) {
    if (!fact.label || !fact.text || !fact.sourceLabel || !/^https:\/\//.test(fact.source || "")) throw new Error("Expected a sourced official fact");
  }
  const factItems = answer.facts.map((fact) => `          <li><strong>${esc(fact.label)}:</strong> ${esc(fact.text)} <a class="text-link" href="${esc(fact.source)}">${esc(fact.sourceLabel)}</a> (checked ${esc(fact.checked || answer.checked)}).</li>`).join("\n");
  if (answer.collapseFacts) {
    return `      <section id="${esc(answer.id)}-facts" class="container itinerary-checked-facts" data-collapsed aria-label="${esc(answer.factsTitle)}">
        <details>
          <summary>${esc(answer.factsTitle)}</summary>
          <p class="review-label">${esc(answer.factsNote)}</p>
          <ul>
${factItems}
          </ul>
        </details>
      </section>
`;
  }
  return `      <section id="${esc(answer.id)}-facts" class="container page-section rank-ready-section itinerary-checked-facts" aria-labelledby="${esc(answer.id)}-facts-title">
        <div class="section-heading">
          <p class="eyebrow">Official facts</p>
          <h2 id="${esc(answer.id)}-facts-title">${esc(answer.factsTitle)}</h2>
        </div>
        <p class="review-label">${esc(answer.factsNote)}</p>
        <ul>
${factItems}
        </ul>
      </section>
`;
}

// A family-of-4 ticket plan by trip length; each total is computed from the published prices in the page data.
function renderItineraryPlanBox(answer) {
  const { plan } = answer;
  if (!plan.label || !plan.days?.length || !plan.catch || !plan.basis || !plan.tickets) throw new Error("Expected a complete itinerary plan");
  const total = (keys) => keys.reduce((sum, key) => {
    const ticket = plan.tickets[key];
    if (!ticket) throw new Error(`Unknown plan ticket ${key}`);
    return sum + 2 * ticket.adult + 2 * ticket.child;
  }, 0);
  const dollars = (n) => n === 0 ? "$0" : `\u2248 $${Math.round(n)}`;
  const costs = plan.days.map(([, , keys]) => total(keys));
  const low = Math.min(...costs);
  // highWith: the dearest swap named in the box (e.g. the zoo at its top price), so the headline range covers it.
  const high = Math.max(...costs, ...(plan.highWith ? [total(plan.highWith)] : []));
  return `      <section id="${esc(answer.id)}" class="container answer-box" data-plan aria-label="Short answer">
        <p class="plan-label">${esc(plan.label)}</p>
        <p class="plan-figure">${dollars(low)} to $${Math.round(high)}</p>
        <ul class="pick-list">
${plan.days.map(([label, stops, keys]) => `          <li><strong>${esc(label)} ${dollars(total(keys))}</strong><span>${esc(stops)}</span></li>`).join("\n")}
        </ul>
${plan.hotelLine ? `        ${plan.hotelLine}\n` : ""}        <p><strong>The catch:</strong> ${esc(plan.catch)}</p>
${plan.young || plan.older ? `        <details class="plan-swaps">
          <summary>${esc(plan.swapsTitle || "Kids under 6 or over 9?")}</summary>
${plan.young ? `          <p><strong>${esc(plan.youngLabel || "Under 6")}:</strong> ${esc(plan.young)}</p>\n` : ""}${plan.older ? `          <p><strong>${esc(plan.olderLabel || "Older kids")}:</strong> ${esc(plan.older)}</p>\n` : ""}        </details>` : ""}
        <p class="plan-basis">${esc(plan.basis)}${plan.hotels ? ` <a class="text-link" href="${esc(plan.hotels[1])}">${esc(plan.hotels[0])}</a>` : ""}</p>
      </section>`;
}

function renderItineraryAnswerBox(answer) {
  if (answer.plan) return renderItineraryPlanBox(answer);
  return `      <section id="${esc(answer.id)}" class="container answer-box" aria-label="Short answer">
${answer.lines.map(([label, text]) => `        <p><strong>${esc(label)}:</strong> ${esc(text)}</p>`).join("\n")}
      </section>`;
}

function renderItineraryUpgrade(page) {
  const clusterCards = page.clusterCards?.length
    ? page.clusterCards
    : [
        ["All-ages activity guide", `Use the main ${page.city} activity guide to compare family stops by age, weather, pacing, and logistics.`, page.links?.allAges || `../things-to-do/${slugify(page.city)}-with-kids.html`, `Open ${page.city} things to do with kids`],
        ["Where to stay first", `Pick the lodging base before locking the route. Area, parking, transit, stroller, noise, and meal access can change the day shape.`, page.links?.stay || `../where-to-stay/${slugify(page.city)}-with-kids.html`, `Open where to stay in ${page.city} with kids`]
      ];

  if (page.dayPlans?.length) {
    const baseHandoffSection = renderItineraryBaseHandoff(page.baseHandoff, page.collapseBaseHandoff, page.handoffEyebrow);
    const faqSection = page.visibleFaqs && page.faqs?.length
      ? `
      <section class="band rank-ready-section" aria-labelledby="itinerary-faq-title">
        <div class="container">
          <div class="section-heading">
            <p class="eyebrow">Common planning questions</p>
            <h2 id="itinerary-faq-title">${esc(page.faqTitle || `${page.city} family itinerary FAQ`)}</h2>
          </div>
${renderFaqs(page.faqs, "activity-card", page.shortened)}
        </div>
      </section>
`
      : "";
    return `${markerStart}
${renderItineraryAnswer(page.answerBox)}${page.hideQuickSection ? "" : `      <section class="band rank-ready-section">
        <div class="container">
          <div class="section-heading">
            <p class="eyebrow">Quick route decisions</p>
            <h2>${esc(page.quickTitle)}</h2>
          </div>
${page.existingDraftNote ? `          <p class="existing-draft-note"><strong>Already have a draft?</strong> ${esc(page.existingDraftNote)}</p>\n` : ""}${renderQuickPicks(page.quick)}
        </div>
      </section>

`}      <section class="container page-section rank-ready-section">
        <div class="section-heading">
          <p class="eyebrow">${esc(page.dayPlansEyebrow || "Day-by-day routes")}</p>
          <h2>${esc(page.dayPlansTitle || "Use one, two, or three days without stacking the Strip")}</h2>
        </div>
${page.hideItineraryNote ? "" : `        <p class="review-label">${esc(page.itineraryNote || "Choose the route shape first, then check the exact attractions, hotel entrance, transport, weather, and tickets for your dates.")}</p>
`}${renderDayPlans(page.dayPlans, page.answerBox?.collapseDayPlans, page.answerBox?.openAllDayPlans, page.answerBox?.openDayPlans ?? 2, page.dayFitLabel, page.dayMaps)}
${page.conditionalNext ? `        <p class="itinerary-next-step"><strong>Need an anchor?</strong> If the main activity is still open, <a class="text-link" href="${esc(page.links.allAges)}">compare family activities</a>. <strong>Still choosing lodging?</strong> If the base is still open, <a class="text-link" href="${esc(page.links.stay)}">compare stay areas</a>. If either choice is settled, keep it and continue with the day plan.</p>\n` : ""}      </section>

      <section class="band intro-band rank-ready-section">
        <div class="container">
          <div class="section-heading">
            <p class="eyebrow">${esc(page.pivotEyebrow || "Change the route")}</p>
            <h2>${esc(page.pivotTitle || "Pivot for age, pool time, heat, nature, or budget")}</h2>
          </div>
${collapsible(page.collapsePivots, renderActivityComparison(page.pivots, page.pivotHeaders, page.pivotComparisonClass, {
  accessibleLabel: page.pivotTableLabel,
  rowHeaders: Boolean(page.pivotTableLabel)
}))}
        </div>
      </section>
${baseHandoffSection ? `\n${baseHandoffSection}\n` : "\n"}      <section class="container page-section rank-ready-section">
        <div class="section-heading">
          <p class="eyebrow">${esc(page.plansEyebrow || "Stop rules")}</p>
          <h2>${esc(page.plansTitle)}</h2>
        </div>
${collapsible(page.collapsePlans, renderPlans(page.plans))}
      </section>

      <section class="container page-section rank-ready-section">
        <div class="section-heading">
          <p class="eyebrow">${esc(page.answerBox?.clusterEyebrow || "Cluster links")}</p>
          <h2>${esc(page.clusterHeading || "Finish the activity and lodging decisions")}</h2>
        </div>
${page.shortened ? renderTapLinkList(clusterCards) : page.clusterLinkList ? `        <ul class="pick-list">
${clusterCards.map(([title, body, href, linkText]) => `          <li><strong>${esc(title)}</strong><span>${esc(body)} <a class="text-link" href="${esc(href)}">${esc(linkText)}</a></span></li>`).join("\n")}
        </ul>` : `        <div class="card-grid">
${clusterCards.map(([title, body, href, linkText]) => `          <article class="activity-card"><h3>${esc(title)}</h3><p>${esc(body)}</p><p><a class="text-link" href="${esc(href)}">${esc(linkText)}</a></p></article>`).join("\n")}
        </div>`}
      </section>
${faqSection}${markerEnd}
`;
  }

  return `${markerStart}
      <section class="band rank-ready-section">
        <div class="container">
          <div class="section-heading">
            <p class="eyebrow">Quick route decisions</p>
            <h2>Choose the ${esc(page.city)} plan that matches your family</h2>
          </div>
${page.existingDraftNote ? `          <p class="existing-draft-note"><strong>Already have a draft?</strong> ${esc(page.existingDraftNote)}</p>\n` : ""}${renderQuickPicks(page.quick)}
        </div>
      </section>

      <section class="container page-section rank-ready-section">
        <div class="section-heading">
          <p class="eyebrow">Compare itinerary options</p>
          <h2>1-day, 2-day, 3-day, toddler, teen, and rainy-day variants</h2>
        </div>
        <p class="review-label">Planning guidance only. Verify current hours, tickets, weather, route conditions, safety advisories, transit/stroller access, parking, drive or transfer times, and child energy before booking or promising a route.</p>
${renderItineraryMatrix(page.rows)}
      </section>

      <section class="band intro-band rank-ready-section">
        <div class="container">
          <div class="section-heading">
            <p class="eyebrow">Pacing rules</p>
            <h2>How to keep the day from getting too ambitious</h2>
          </div>
${renderPlans(page.plans)}
        </div>
      </section>

      <section class="container page-section rank-ready-section">
        <div class="section-heading">
          <p class="eyebrow">Cluster links</p>
          <h2>Swap activities without rebuilding the whole trip</h2>
        </div>
        <div class="card-grid">
${clusterCards.map(([title, body, href, linkText]) => `          <article class="activity-card"><h3>${esc(title)}</h3><p>${esc(body)}</p><p><a class="text-link" href="${esc(href)}">${esc(linkText)}</a></p></article>`).join("\n")}
        </div>
      </section>
${markerEnd}
`;
}

function faqSchema(page) {
  if (!page.faqs?.length) return "";
  return `${schemaStart}
    <script type="application/ld+json">${JSON.stringify({
      "@context": "https://schema.org",
      "@type": "FAQPage",
      mainEntity: page.faqs.map(([question, answer]) => ({
        "@type": "Question",
        name: question,
        acceptedAnswer: { "@type": "Answer", text: answer }
      }))
    })}</script>
${schemaEnd}
`;
}

function itemListSchema(page) {
  const items = page.costFrictionIndex?.length ? page.costFrictionIndex : page.logisticsIndex?.length ? page.logisticsIndex : page.rows;
  if (!items?.length) return "";
  return `${schemaStart}
    <script type="application/ld+json">${JSON.stringify({
      "@context": "https://schema.org",
      "@type": "ItemList",
      name: page.schemaName || `${page.city} family travel planning options`,
      itemListElement: items.map((item, index) => ({
        "@type": "ListItem",
        position: index + 1,
        name: Array.isArray(item) ? item[0] : item.name,
        description: Array.isArray(item)
          ? page.itemDescriptions?.[index] || item[9] || item[1]
          : page.costFrictionIndex?.length
            ? `Approximate family admission: ${item.familyAdmissionEstimate}. Estimated setting: ${item.setting}; estimated time: ${item.timeEstimate}. Current check: ${item.currentCheck}`
            : `Estimated setting: ${item.setting}; estimated time: ${item.timeEstimate}; estimated cost: ${item.costEstimate}. Current check: ${String(item.currentCheck).replace(/\.+$/, "")}.`
      }))
    })}</script>
${schemaEnd}
`;
}

function insertBeforeMainEnd(html, section) {
  if (html.includes('<section class="container page-section source-section">')) {
    return html.replace(
      /\s*<section class="container page-section source-section">/,
      () => `\n${section}      <section class="container page-section source-section">`
    );
  }
  return html.replace(/\s*<\/main>/, () => `\n${section}    </main>`);
}

function insertAfterIntroBand(html, section) {
  const marker = '      <section class="container page-section">\n        <div class="section-heading">\n          <p class="eyebrow">Activity filters</p>';
  if (html.includes(marker)) {
    return html.replace(marker, () => `${section}${marker}`);
  }
  return insertBeforeMainEnd(html, section);
}

function insertSchema(html, schema) {
  if (!schema) return html;
  return html.replace(/\s*<\/body>/, () => `\n${schema}  </body>`);
}

function applyBaseReplacements(html, replacements = [], path = "", heroPhoto = false) {
  // Images are self-hosted per tag (Q11), so compare and insert the self-hosted form of each pair.
  for (const [rawBefore, rawAfter] of replacements) {
    // G14: pages with a top banner (hero-photos.mjs) drop the lower photo, so its tag fix-ups no longer apply.
    if (heroPhoto && /^<(img|figcaption)\b/.test(rawBefore)) continue;
    const before = selfHostImages(rawBefore, path);
    const after = selfHostImages(rawAfter, path);
    if (html.includes(before)) {
      html = html.replace(before, after);
      continue;
    }
    if (!html.includes(after)) {
      throw new Error(`Expected base-page text was not found: ${before.slice(0, 80)}`);
    }
  }
  return html;
}

function upgradeFile(outDir, path, page, type) {
  const full = join(outDir, path);
  let html = selfHostImages(stripSiteSchema(readFileSync(full, "utf8")), path).replace(/<p class="holiday-nudge">.*?<\/p>/, ""); // re-placed below, once the page has its final photo
  if (page.frontComparison) {
    html = html.replace(/\n      <!-- activity-front:start -->[\s\S]*?      <!-- activity-front:end -->\n/, "");
    const navLabel = esc(`${page.city} activity sections`);
    html = html.replace(new RegExp(`\\n        <nav aria-label="${navLabel}">[\\s\\S]*?<\\/nav>`), "");
  }
  html = stripMarked(html, markerStart, markerEnd);
  html = stripMarked(html, schemaStart, schemaEnd);
  html = updateHead(html, page);
  html = applyBaseReplacements(html, page.baseReplacements, path, Boolean(page.heroPhoto));
  // The generic "pick one anchor" band repeats the quick picks and the next-guide links on pages that have both.
  if (page.dropPlanningBand) html = html.replace(/      <section class="band intro-band">\n[\s\S]*?<\/section>\n/, (band) => band.includes("Planning stance") ? "" : band);
  html = replaceBaseActivitySection(html, page);
  html = removeBaseActivitySiblingBand(html, page);
  if (page.removeGeneratedAgeSections) html = removeGeneratedAgeSections(html);
  if (page.removeGeneratedBodySections) html = removeGeneratedBodySections(html);
  if (page.removeGeneratedItinerarySections) html = removeGeneratedItinerarySections(html);
  html = replaceSourceSection(html, page);
  const section = type === "activity"
    ? renderActivityUpgrade(page)
    : type === "itinerary"
      ? renderItineraryUpgrade(page)
      : type === "teen"
        ? renderTeenUpgrade(page)
      : renderStayUpgrade(page);
  const schema = `${itemListSchema(page)}${faqSchema(page)}`;
  html = page.placement === "after-intro" ? insertAfterIntroBand(html, section) : insertBeforeMainEnd(html, section);
  html = insertSchema(html, schema);
  if (type === "itinerary" && page.answerBox) {
    // The short answer sits directly under the review-status panel, above the photo.
    const trustPanel = /      <section class="container trust-panel" aria-label="Review status">[\s\S]*?<\/section>/;
    if (!trustPanel.test(html)) throw new Error("Expected itinerary trust panel");
    if (page.answerBox.plan) {
      // Plan first: answer, then photo, then the review note (design system page top).
      const panel = html.match(trustPanel)[0];
      const media = /      <section class="container media-section">[\s\S]*?<\/section>/;
      if (!media.test(html)) throw new Error("Expected itinerary photo");
      // Works from either order, so regenerating an already generated page changes nothing.
      html = html.replace(`${panel}\n`, "");
      html = html.replace(media, (match) => `${markerStart}\n${renderItineraryAnswerBox(page.answerBox)}\n${markerEnd}\n${match}\n${panel}`);
    } else {
      html = html.replace(trustPanel, (match) => `${match}\n${markerStart}\n${renderItineraryAnswerBox(page.answerBox)}\n${markerEnd}`);
    }
  }
  if (page.frontComparison) {
    if (type === "teen" && !page.frontComparisonOrder && (page.comparisonHeaders?.length !== 7 || page.rows.some(row => row.length !== 7))) {
      throw new Error("Expected seven teen comparison fields");
    }
    const sourceHeaders = page.comparisonHeaders || activityComparisonHeaders;
    const order = page.frontComparisonOrder || (type === "teen" ? [0, 1, 2, 3, 4, 6, 5] : sourceHeaders.map((_, index) => index));
    if (page.rows.some(row => row.length !== sourceHeaders.length) || order.length !== sourceHeaders.length || new Set(order).size !== order.length || order.some(index => !Number.isInteger(index) || index < 0 || index >= sourceHeaders.length)) {
      throw new Error("Expected a complete activity comparison field permutation");
    }
    const view = page.frontComparisonView;
    const rows = page.rows.map(row => { const cells = order.map(index => row[index]); if (!view?.mergeLogistics) return cells; const [name, cost, ages, time, area, stroller, rain, nap, why, pair, booking] = cells; return [name, cost, ages, time, area, `Stroller: ${stroller} · Rain: ${rain} · Nap fit: ${nap}`, `${why}. Pair: ${pair}`, booking]; });
    const headers = view ? view.headers : order.map(index => sourceHeaders[index]);
    const linkPrice = (htmlText) => (page.comparisonPriceLinks || []).reduce((text, [name, url]) => text.replace(new RegExp(`(role="rowheader">(?:<a [^>]*>)?${name}(?:</a>)?</td><td><strong class="ds-fig">)Paid: check live`), `$1<a href="${esc(url)}">Paid: check live</a>`), htmlText);
    const comparison = `      <!-- activity-front:start -->
      <section class="container page-section" id="${activitySectionId(page, "comparison")}">
        <div class="section-heading"><p class="eyebrow">${type === "teen" ? "Compare teen activities" : "Compare activities"}</p><h2>${type === "teen" ? "Teen activity decision table" : "Activity decision table"}</h2></div>
        <p class="review-label">${esc(page.comparisonNote)}</p>
${page.comparisonCostNote ? `        <p class="ds-cost-note"><strong>${esc(page.comparisonCostNote.split(":")[0])}:</strong>${esc(page.comparisonCostNote.slice(page.comparisonCostNote.indexOf(":") + 1))}</p>\n` : ""}${linkPrice(renderActivityComparison(rows, headers, page.comparisonClass, {accessibleLabel: `${page.city}${type === "teen" ? " teen" : ""} activity comparison`, rowHeaders: true, rowLinks: page.rowLinks}))}
      </section>
      <!-- activity-front:end -->
`;
    const trust = /      <section class="container trust-panel" aria-label="Review status">[\s\S]*?<\/section>/;
    if (!trust.test(html)) throw new Error("Expected activity trust panel");
    html = html.replace(trust, match => `${match}\n${comparison}`);
    html = html.replace('<body>', `<body class="${page.frontComparisonClass || "sa-activity-glance"}${type === "teen" && !page.frontComparisonClass ? " sa-teen-glance" : ""}">`);
    const intro = esc(page.title);
    const creditAndCopy = new RegExp(`(<h1>${intro}</h1>[\\s\\S]*?<p>[^<]*</p>)`);
    if (!creditAndCopy.test(html)) throw new Error("Expected activity hero copy");
    const middleLink = type === "teen" ? `<a href="#${activitySectionId(page, "quick-picks")}">Quick picks</a>` : page.quickLinkText ? `<a href="#${esc(page.quickId)}">${esc(page.quickLinkText)}</a>` : page.activityFilters ? `<a href="#${activitySectionId(page, "filters")}">Filter choices</a>` : "";
    const extraLink = page.frontComparisonExtraLink ? `<a href="${esc(page.frontComparisonExtraLink[0])}">${esc(page.frontComparisonExtraLink[1])}</a>` : "";
    html = html.replace(creditAndCopy, `$1\n        <nav aria-label="${esc(page.city)} activity sections"><a href="#${activitySectionId(page, "comparison")}">Compare activities</a>${middleLink}<a href="#${activitySectionId(page, "notes")}">Detailed checks</a>${extraLink}</nav>`);
  }
  // D23 3q: a page whose banner differs from its old lower photo drops that photo too (one photo per page).
  if (page.dropLowerPhoto) html = html.replace(/\n?      <section class="container media-section">\s*<figure class="licensed-photo">[\s\S]*?<\/figure>\s*<\/section>\n?/, "\n");
  if (page.heroPhoto) html = placeHeroPhoto(html, page.heroPhoto);
  // Stay cost glance: removed first so a regeneration of a generated page changes nothing.
  html = html.replace(/      <section id="[a-z-]+-stay-glance"[\s\S]*?\n        <\/section>\n/, "");
  if (page.heroGlance) {
    const pageTop = /(      <section class="page-hero">[\s\S]*?\n      <\/section>\n)/;
    if (!pageTop.test(html)) throw new Error(`Expected a page top before the cost glance on ${path}`);
    html = html.replace(pageTop, (match) => `${match}${page.heroGlance}\n`);
    // Design system page top: glance, then photo, then the review note (design P2, 11-12). Works from either order.
    const trustPanel = /      <section class="container trust-panel" aria-label="Review status">[\s\S]*?<\/section>\n/;
    const media = /      <section class="container media-section">[\s\S]*?<\/section>\n/;
    if (!trustPanel.test(html) || !media.test(html)) throw new Error(`Expected a review note and photo on ${path}`);
    const panel = html.match(trustPanel)[0];
    html = html.replace(panel, "");
    html = html.replace(media, (match) => `${match}${panel}`);
  }
  html = html.replace(/\n      <section class="container answer-box activity-glance"[\s\S]*?<\/section>/, "");
  if (activityGlances[path]) {
    const banner = /(      <section class="container media-section hero-photo-section">[\s\S]*?<\/section>)/;
    if (!banner.test(html)) throw new Error(`Expected a top banner before the glance on ${path}`);
    html = html.replace(banner, (match) => {
      const box = renderActivityGlance(activityGlances[path], page.rows || page.costFrictionIndex?.map((r) => [r.name, r.familyAdmissionEstimate, r.costBasis]));
      return activityGlances[path].beforePhoto ? `${box}\n${match}` : `${match}\n${box}`;
    });
  }
  // Holiday-week hours sit above the review note and leave after Jan 3 (<city>-winter-hours.mjs).
  html = html.replace(/      <!-- winter-hours:start -->[\s\S]*?<!-- winter-hours:end -->\n/, "");
  // San Diego things to do: answer, photo, hours, then the review note (design system page top). Works from either order.
  if (path === "things-to-do/san-diego-with-kids.html") {
    const panel = html.match(/      <section class="container trust-panel" aria-label="Review status">[\s\S]*?<\/section>\n/)?.[0];
    const media = /      <section class="container media-section">[\s\S]*?<\/section>\n/;
    if (!panel || !media.test(html)) throw new Error(`Expected a review note and photo on ${path}`);
    html = html.replace(panel, "").replace(media, (match) => `${match}${panel}`);
  }
  if (holidayHours[path]) {
    const note = /      <section class="container trust-panel" aria-label="Review status">/;
    if (!note.test(html)) throw new Error(`Expected a review note before the holiday hours on ${path}`);
    html = html.replace(note, (match) => `${holidayHours[path]()}${match}`);
  }
  html = addFreeMuseumLink(html, path); // page lane (D88): one line to the city's free museum days page
  // The sitewide schema tag stays last in <body> after insertSchema() (site-schema.mjs).
  // Owner D90 (G27): upgraded pages are written here, not through writeSite, so unlink competing guides here too.
  writeFileSync(full, withSiteSchema(unlinkCompetitorGuides(selfHostImages(addHolidayLink(html, path), path)), path));
}

// afterQuick: generator-built HTML from a validated record, placed after a stay page's quick picks (R1 step 1, D44).
// Built here so a standalone regeneration renders the same page as the full build.
let hotelPages;
const stayAfterQuick = () => {
  hotelPages ??= createFamilyHotelPages({ esc, pageShell: () => "" });
  return {
    "where-to-stay/san-antonio-with-kids.html": hotelPages.sanAntonioStayAreaHotels(),
    "where-to-stay/san-diego-with-kids.html": hotelPages.sanDiegoStayAreaHotels(),
    "where-to-stay/new-york-city-with-kids.html": hotelPages.newYorkCityStayAreaHotels(),
    "where-to-stay/chicago-with-kids.html": hotelPages.chicagoStayAreaHotels(),
    "where-to-stay/las-vegas-with-kids.html": hotelPages.lasVegasStayAreaHotels()
  };
};
// heroGlance: a stay page's cost glance, placed directly under the page top so the price is on the first phone screen.
const stayHeroGlance = () => {
  hotelPages ??= createFamilyHotelPages({ esc, pageShell: () => "" });
  return {
    "where-to-stay/las-vegas-with-kids.html": hotelPages.lasVegasStayAreaGlance(),
    "where-to-stay/san-antonio-with-kids.html": hotelPages.sanAntonioStayAreaGlance(),
    "where-to-stay/san-diego-with-kids.html": hotelPages.sanDiegoStayAreaGlance(),
    "where-to-stay/new-york-city-with-kids.html": hotelPages.newYorkCityStayAreaGlance(),
    "where-to-stay/chicago-with-kids.html": hotelPages.chicagoStayAreaGlance()
  };
};
// hotelLine: 2-night hotel cost inside an itinerary's plan box, from the same hotel record as the stay page.
const itineraryHotelLine = () => {
  hotelPages ??= createFamilyHotelPages({ esc, pageShell: () => "" });
  return { "family-itinerary/las-vegas-with-kids.html": hotelPages.lasVegasItineraryHotelLine() };
};
export function upgradePriorityPages(outDir, extras = { afterQuick: stayAfterQuick(), heroGlance: stayHeroGlance(), hotelLine: itineraryHotelLine() }) {
  for (const [path, page] of Object.entries(activityPages)) {
    upgradeFile(outDir, path, page, "activity");
  }
  for (const [path, page] of Object.entries(stayPages)) {
    upgradeFile(outDir, path, { ...page, ...(extras.afterQuick?.[path] ? { afterQuick: extras.afterQuick[path] } : {}), ...(extras.heroGlance?.[path] ? { heroGlance: extras.heroGlance[path] } : {}) }, "stay");
  }
  for (const [path, page] of Object.entries(itineraryPages)) {
    const hotelLine = extras.hotelLine?.[path];
    upgradeFile(outDir, path, hotelLine ? { ...page, answerBox: { ...page.answerBox, plan: { ...page.answerBox.plan, hotelLine } } } : page, "itinerary");
  }
  for (const [path, page] of Object.entries(teenPages)) {
    upgradeFile(outDir, path, page, "teen");
  }
}
