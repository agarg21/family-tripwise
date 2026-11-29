import { writeLegalPages, legalSitemapUrls } from "./page-generation/legal-pages.mjs";
import { mkdirSync, readFileSync, writeFileSync } from "node:fs";
import { dirname, join } from "node:path";
import { fileURLToPath } from "node:url";
import { upgradePriorityPages } from "./upgrade-priority-pages.mjs";
import { createFamilyHotelPages } from "./page-generation/family-hotel-pages.mjs";
import { cities, agePages } from "./page-generation/city-data.mjs";
import { writeCancunResortPage } from "./page-generation/cancun-resort-page.mjs";
import { writeOrlandoSuitePage } from "./page-generation/orlando-suite-page.mjs";
import { writeOrlandoActivityPage } from "./page-generation/orlando-activity-page.mjs";
import { writeWashingtonDcFamilyHotelsPage } from "./page-generation/washington-dc-family-hotels-page.mjs";
import { writeBostonFamilyHotelsPage } from "./page-generation/boston-family-hotels-page.mjs";
import { writePuertoVallartaFamilyResortsPage } from "./page-generation/puerto-vallarta-family-resorts-page.mjs";
import { writeLondonFamilyHotelsPage } from "./page-generation/london-family-hotels-page.mjs";
import { writeRoomSetupsPages, roomSetupsUrls } from "./page-generation/room-setups-page.mjs";
import { washingtonDcItineraryPage, dcItineraryPath } from "./page-generation/washington-dc-itinerary-page.mjs";
import { bostonItineraryPage, bostonItineraryPath } from "./page-generation/boston-itinerary-page.mjs";
import { writeSitemap } from "./page-generation/sitemap.mjs";
import { selfHostSiteImages, selfHostImages } from "./page-generation/self-hosted-images.mjs";
import { addSiteLinkPreviews } from "./page-generation/link-previews.mjs";
import { addSiteSchema } from "./page-generation/site-schema.mjs";
import { writeThisWeekPage, thisWeekUrl } from "./page-generation/this-week-page.mjs";
import { placeSitePageHero } from "./page-generation/hero-photos.mjs";
import { writeDealPages, dealSitemapUrls } from "./page-generation/deals-pages.mjs";
import { writeHolidayParksPage, holidayParksUrl } from "./page-generation/holiday-parks-page.mjs";
import { writeHolidayCityPages, holidayCityUrls } from "./page-generation/holiday-city-page.mjs";
import { writeSkiPages, skiUrls } from "./page-generation/ski-page.mjs";
import { writeResortPages, resortUrls } from "./page-generation/resort-conditions-page.mjs";
import { writeHolidayHotelStudyPage, holidayHotelStudyUrl } from "./page-generation/holiday-hotel-study-page.mjs";
import { contributorCredit, milesProfilePage, apoorvaProfilePage, apoorvaReviewer } from "./page-generation/contributors.mjs";
import { siteHeader, siteFooter, siteEnd, addHolidayLink, allGuidePaths } from "./page-generation/site-chrome.mjs";

const outDir = fileURLToPath(new URL("../site/", import.meta.url));

function esc(value) {
  return String(value).replaceAll("&", "&amp;").replaceAll("<", "&lt;").replaceAll(">", "&gt;").replaceAll('"', "&quot;");
}

function pageShell({ title, description, canonical, nav, body, script = false }) {
  return `<!doctype html>
<html lang="en">
  <head>
    <meta charset="utf-8">
    <meta name="viewport" content="width=device-width, initial-scale=1">
    <title>${esc(title)}</title>
    <meta name="description" content="${esc(description)}">
    <link rel="canonical" href="https://familytripwise.com/${canonical}">
    <link rel="stylesheet" href="../styles.css">
  </head>
  <body>
    ${siteHeader("../", canonical)}
${body}
    ${siteEnd("../", canonical)}
${script ? '    <script src="../app.js"></script>\n' : ""}  </body>
</html>
`;
}

function links(city) {
  return {
    activities: `../things-to-do/${city.slug}-with-kids.html`,
    stay: `../where-to-stay/${city.slug}-with-kids.html`,
    itinerary: `../family-itinerary/${city.slug}-with-kids.html`
  };
}

function updatedBlock(
  lastUpdated = "July 5, 2026",
  sourceNote
) {
  const reviewLine = sourceNote
    ? `<strong>Source note:</strong> ${esc(sourceNote)}`
    : "<strong>How this guide was built:</strong> Family Tripwise compares official attraction and hotel information, family logistics, search-intent research, and practical planning tradeoffs like age fit, stroller friction, weather backup, nap timing, walking distance, and lodging base.";
  return `      <section class="container trust-panel" aria-label="Review status">
        <p><strong>Last updated:</strong> ${esc(lastUpdated)}</p>
        <p>${reviewLine}</p>
      </section>
`;
}

function cityPhoto(city) {
  const dimensions = city.photo.width && city.photo.height
    ? ` width="${esc(city.photo.width)}" height="${esc(city.photo.height)}"`
    : "";
  const intrinsicClass = dimensions ? ' class="intrinsic-photo"' : "";
  return `      <section class="container media-section">
        <figure class="licensed-photo">
          <img src="${esc(city.photo.src)}" alt="${esc(city.photo.alt)}"${dimensions}${intrinsicClass} loading="eager" decoding="async">
          <figcaption>${esc(city.photo.credit)}. <a href="${esc(city.photo.creditUrl)}">License and source</a>.</figcaption>
        </figure>
      </section>
`;
}

function sourceList(
  city,
  selectedSources = city.sources,
  sourceIntro = "Use these official pages to verify current hours, ticketing, parking, accessibility, hotel fees, and policies before booking."
) {
  return `      <section class="container page-section source-section">
        <div class="section-heading">
          <p class="eyebrow">Sources checked</p>
          <h2>Official sources and licensing notes</h2>
        </div>
        <p>${esc(sourceIntro)}</p>
        <ul class="source-list">
${selectedSources.map(([label, href]) => `          <li><a href="${esc(href)}">${esc(label)}</a></li>`).join("\n")}
          <li><a href="${esc(city.photo.creditUrl)}">Photo license and attribution</a></li>
        </ul>
      </section>
`;
}

function sanDiegoSpecialistSources(city) {
  return [
    ...city.sources.slice(0, 4),
    ["San Diego County beach and bay status", "https://www.sandiegocounty.gov/content/sdc/deh/lwqd/beachandbay.html"]
  ];
}

function hero(city, h1, intro, lastUpdated, sourceNote) {
  return `    <main id="main">
      <section class="page-hero">
        <div class="container">
          <p class="eyebrow">${esc(city.name)}, ${esc(city.state)}</p>
          <h1>${esc(h1)}</h1>
          ${contributorCredit()}
          <p>${esc(intro)}</p>
        </div>
      </section>
${updatedBlock(lastUpdated, sourceNote)}${cityPhoto(city)}
`;
}

function activityCards(city, filterAge) {
  const activitySource = filterAge && city.agePageActivities ? city.agePageActivities : city.activities;
  const activities = filterAge
    ? activitySource.filter((item) => item[1].includes(filterAge === "toddlers" ? "toddler" : "teen"))
    : activitySource;
  const ageTags = new Set(["baby", "toddler", "preschool", "elementary", "tween", "teen"]);
  const compact = city.compactActivityCards && !filterAge;
  return activities.map(([name, tags, time, cost, stroller, rain, nap, area, summary]) => `          <article class="activity-card" data-tags="${esc(tags)}">
            <h3>${esc(name)}</h3>
            <p>${esc(summary)}</p>
            <dl>
              <div><dt>Age fit</dt><dd>${esc(tags.split(" ").filter((tag) => !compact || ageTags.has(tag)).join(", "))}</dd></div>
              <div><dt>Time</dt><dd>${esc(time)}</dd></div>
              <div><dt>Cost</dt><dd>${esc(cost)}</dd></div>
              <div><dt>Area</dt><dd>${esc(area)}</dd></div>
${compact ? "" : `              <div><dt>Stroller</dt><dd>${esc(stroller)}</dd></div>
              <div><dt>Rainy day</dt><dd>${esc(rain)}</dd></div>
              <div><dt>Nap-friendly</dt><dd>${esc(nap)}</dd></div>
              <div><dt>Booking</dt><dd>Check ahead</dd></div>`}
            </dl>
          </article>`).join("\n");
}

function activitiesPage(city) {
  const l = links(city);
  const lastUpdated = city.activitiesLastUpdated || (city.slug === "san-diego" ? "July 21, 2026" : undefined);
  const sourceNote = city.activitySourceNote || (city.slug === "san-diego"
    ? "Official venue links are below. Age fit, duration, cost tier, stroller, weather, nap, and booking labels are Family Tripwise editorial estimates; check current conditions before going."
    : undefined);
  const activityFilters = city.activityFilters || [
    ["all", "All"], ["baby", "Baby"], ["toddler", "Toddler"], ["preschool", "Preschool"],
    ["elementary", "Elementary"], ["tween", "Tween"], ["teen", "Teen"], ["rain", "Rain"]
  ];
  const activitySnapshot = city.activitySnapshot || [
    ["Best toddler ideas", city.toddlerFocus.slice(0, 2).join(", ")],
    ["Best teen ideas", city.teenFocus.slice(0, 2).join(", ")],
    ["Stay planning", "Best areas to stay with kids", l.stay],
    ["Route planning", "Turn these into an itinerary", l.itinerary]
  ];
  const cityAgePages = agePages.filter((page) => page.slug === city.slug);
  const ageLinks = cityAgePages.length
    ? `      <section class="band">
        <div class="container card-grid">
${cityAgePages.map((page) => `          <article class="activity-card">
            <h3>${esc(city.name)} with ${esc(page.age)}</h3>
            <p>Focused planning for age-specific pacing, activity fit, weather backups, and family logistics.</p>
            <p><a class="text-link" href="./${city.slug}-with-${page.age}.html">Open the ${esc(page.age)} activity guide</a></p>
          </article>`).join("\n")}
        </div>
      </section>
`
    : "";
  const body = `${hero(city, city.activityH1 || `Things to do in ${city.name} with kids`, city.activityIntro || city.intro, lastUpdated, sourceNote)}
      <section class="band intro-band">
        <div class="container answer-grid">
          <div>
            <p class="eyebrow">Planning stance</p>
            <h2>Pick one anchor activity per day</h2>
            <p>These lists are designed for realistic family pacing: one main outing, one flexible backup, and enough space for meals, transit, hotel breaks, and kid moods.</p>
          </div>
          <dl class="snapshot">
${activitySnapshot.map(([label, value, href]) => `            <div><dt>${esc(label)}</dt><dd>${href ? `<a href="${esc(href)}">${esc(value)}</a>` : esc(value)}</dd></div>`).join("\n")}
          </dl>
        </div>
      </section>
      <section class="container page-section">
        <div class="section-heading">
          <p class="eyebrow">Activity filters</p>
          <h2>Kid-friendly activities by age, pace, and weather</h2>
        </div>
        <div class="filter-bar" aria-label="Activity filters">
${activityFilters.map(([filter, label], index) => `          <button class="chip${index === 0 ? " active" : ""}" type="button" data-filter="${esc(filter)}">${esc(label)}</button>`).join("\n")}
        </div>
        <div class="activity-grid">
${activityCards(city)}
        </div>
        <script type="application/json" id="map-ready-activities">${JSON.stringify(city.activities.map(([name, tags, time, cost, stroller, rain, nap, area, summary]) => ({ name, tags: tags.split(" "), time, cost, stroller, rain, nap, area, summary })))}</script>
      </section>
${ageLinks}
${sourceList(city, city.activitySources || city.sources, city.activitySourceIntro)}
    </main>`;
  return pageShell({
    title: city.activityTitle || `Things to Do in ${city.name} With Kids by Age`,
    description: city.activityDescription || `Plan things to do in ${city.name} with kids using age filters, stroller notes, rainy-day backups, nap-friendly pacing, and area context.`,
    canonical: `things-to-do/${city.slug}-with-kids.html`,
    nav: [[l.stay, "Where to stay"], [l.itinerary, "Itinerary"], ["#top", city.metaName]],
    body,
    script: true
  });
}

function stayPage(city) {
  const l = links(city);
  const isSanDiego = city.slug === "san-diego";
  const isLasVegas = city.slug === "las-vegas";
  const isChicago = city.slug === "chicago";
  const isNewYorkCity = city.slug === "new-york-city";
  const isSanAntonio = city.slug === "san-antonio";
  const hotelShortlistLink = isSanDiego
    ? '<a href="../where-to-stay/san-diego-family-hotels.html">12 family hotel options</a>'
    : isLasVegas
      ? '<a href="../where-to-stay/las-vegas-family-hotels.html">10 family hotel options</a>'
      : isChicago
        ? '<a href="../where-to-stay/chicago-family-hotels.html">10 family hotel options</a>'
        : isNewYorkCity
          ? '<a href="../where-to-stay/new-york-city-family-hotels.html">12 family hotel options</a>'
          : isSanAntonio
            ? '<a href="../where-to-stay/san-antonio-family-hotels.html">12 family hotel options</a>'
        : "Parking, pool, breakfast, room size";
  const rows = city.areas.map(([area, best, watch, fit]) => `            <div class="table-row" role="row">
              <span role="cell">${esc(area)}</span>
              <span role="cell">${esc(best)}</span>
              <span role="cell">${esc(watch)}</span>
              <span role="cell">${esc(fit)}</span>
            </div>`).join("\n");
  const baseAreaSections = isSanDiego ? "" : `      <section class="container page-section">
        <div class="section-heading">
          <p class="eyebrow">Area recommender</p>
          <h2>Best areas for families</h2>
        </div>
        <div class="area-table" role="table" aria-label="Where to stay in ${esc(city.name)} with kids">
          <div class="table-row table-head" role="row">
            <span role="columnheader">Area</span>
            <span role="columnheader">Best for</span>
            <span role="columnheader">Watch out for</span>
            <span role="columnheader">Family fit</span>
          </div>
${rows}
        </div>
      </section>
      <section class="band">
        <div class="container card-grid">
          <article class="activity-card"><h3>Family hotel shortlist</h3><p>Prioritize hotels that clearly publish room layout, crib or rollaway policy, parking cost, pool hours, breakfast setup, and cancellation terms.</p></article>
          <article class="activity-card"><h3>Stroller and transit notes</h3><p>Before committing to a no-car stay, check sidewalks, elevators, transit station access, hill difficulty, ride-share pickup points, and car-seat logistics for your exact area.</p></article>
          <article class="activity-card"><h3>Booking filters</h3><p>Prioritize family rooms or suites, breakfast, pool hours, laundry, parking cost, elevators, and walking distance to meals or transit.</p></article>
        </div>
      </section>
`;
  const stayIntro = isSanDiego
    ? "Compare five San Diego areas by beach access, activity routes, car needs, hotel style, and midday-reset practicality, then move to a shortlist of specific hotels."
    : `Compare the best family areas in ${city.name} by stroller ease, room size risk, parking, walkability, noise, pool access, and attraction proximity.`;
  const sourceNote = isSanDiego
    ? "Area guidance uses official destination, transit, attraction, and hotel sources plus current San Diego lodging research. Exact routes and room conditions vary by property and date."
    : undefined;
  const body = `${hero(city, `Where to stay in ${city.name} with kids`, stayIntro, isSanDiego ? "July 20, 2026" : undefined, sourceNote)}
      <section class="band intro-band">
        <div class="container answer-grid">
          <div>
            <p class="eyebrow">Family base</p>
            <h2>${isSanDiego ? "Choose the base that matches the trip" : "Start with the area, then shortlist hotels"}</h2>
            <p>${isSanDiego ? "Use this page to choose between Mission Bay, La Jolla, Downtown/Little Italy, Coronado, and Mission Valley. Once two areas look plausible, compare the named properties on the hotel page." : "Start with the area fit, then use the hotel checks below to compare room setup, parking, pool value, meal friction, and kid reset options before booking."}</p>
          </div>
          <dl class="snapshot">
            <div><dt>Activity page</dt><dd><a href="${l.activities}">Activities near each area</a></dd></div>
            <div><dt>Itinerary page</dt><dd><a href="${l.itinerary}">Sample itinerary by area</a></dd></div>
            <div><dt>Booking check</dt><dd>Verify fees, room type, and cancellation terms</dd></div>
            <div><dt>${isSanDiego || isChicago || isNewYorkCity || isSanAntonio ? "Hotel shortlist" : "Key checks"}</dt><dd>${hotelShortlistLink}</dd></div>
          </dl>
        </div>
      </section>
${baseAreaSections}
${sourceList(city)}
    </main>`;
  return pageShell({
    title: `Where to Stay in ${city.name} With Kids`,
    description: `Compare where to stay in ${city.name} with kids, including family-friendly areas, hotel decision factors, stroller notes, and attraction proximity.`,
    canonical: `where-to-stay/${city.slug}-with-kids.html`,
    nav: [[l.activities, "Things to do"], [l.itinerary, "Itinerary"], ["#top", city.metaName]],
    body
  });
}

const {
  sanDiegoFamilyHotelPage,
  sanDiegoHotelComparisonCsv,
  lasVegasFamilyHotelPage,
  lasVegasHotelComparisonCsv,
  chicagoFamilyHotelPage,
  chicagoHotelComparisonCsv,
  newYorkCityFamilyHotelPage,
  newYorkCityHotelComparisonCsv,
  sanAntonioFamilyHotelPage
} = createFamilyHotelPages({ esc, pageShell });

function itineraryPage(city) {
  const l = links(city);
  const isSanDiego = city.slug === "san-diego";
  const items = city.itinerary.map(([day, plan]) => `              <li><strong>${esc(day)}</strong><span>${esc(plan)}</span></li>`).join("\n");
  const twoDayItems = city.itinerary.slice(0, 2).map(([day, plan]) => `              <li><strong>${esc(day)}</strong><span>${esc(plan)}</span></li>`).join("\n");
  const starterSections = `
      <section class="container page-section itinerary-layout">
        <div>
          <p class="eyebrow">3-day starter plan</p>
          <h2>Nap-friendly structure</h2>
          <ol class="timeline">
${items}
          </ol>
        </div>
        <div class="map-panel">
          <h3>Adjust by age</h3>
          <p>For toddlers, shorten the morning anchor and protect the post-lunch reset. For teens, swap one playground or short museum stop for a more independent neighborhood, food, tour, or outdoor activity.</p>
          <p class="note">Starter plan only. Adjust by season, weather, child needs, opening hours, transit access, and current closure or safety advisories.</p>
        </div>
      </section>
      <section class="band intro-band">
        <div class="container itinerary-layout">
          <div>
            <p class="eyebrow">2-day option</p>
            <h2>Condensed weekend plan</h2>
            <ol class="timeline">
${twoDayItems}
            </ol>
          </div>
          <div class="map-panel">
            <h3>Weekend rule</h3>
            <p>Skip one ambitious add-on and protect either the hotel reset or the easiest dinner. A two-day family trip works better when one activity is allowed to be optional.</p>
          </div>
        </div>
      </section>
      <section class="band">
        <div class="container card-grid">
          <article class="activity-card"><h3>Swap activities by age</h3><p>Use the <a href="${l.activities}">activity filters</a> to swap the anchor stop for toddlers, tweens, or teens.</p></article>
          <article class="activity-card"><h3>Choose the best base</h3><p>Use the <a href="${l.stay}">where-to-stay guide</a> before booking a hotel for this route.</p></article>
          <article class="activity-card"><h3>Rainy-day version</h3><p>Keep one indoor activity and one easy meal option in reserve rather than rebuilding the day from scratch.</p></article>
        </div>
      </section>`;
  const itineraryIntro = isSanDiego
    ? "Choose a realistic one-, two-, or three-day route, then adjust the rest windows and optional stops for toddlers, teens, or rain."
    : `A starter family itinerary for ${city.name} with morning, afternoon, and evening pacing, rainy-day swaps, and age adjustments.`;
  const body = `${hero(city, `${city.name} itinerary with kids`, itineraryIntro, isSanDiego ? "July 20, 2026" : undefined, isSanDiego ? "Official venue links are below. Age, duration, access, nap, and route labels are Family Tripwise planning estimates; confirm current conditions before the trip." : undefined)}${isSanDiego ? "" : starterSections}
${sourceList(city, isSanDiego ? sanDiegoSpecialistSources(city) : city.sources, isSanDiego ? "Use these official pages to check current hours, tickets, parking, accessibility, ferry schedules, and beach or bay conditions before the trip." : undefined)}
    </main>`;
  return pageShell({
    title: `${city.name} Itinerary With Kids: 2 and 3 Day Starter Plan`,
    description: `Build a ${city.name} itinerary with kids using nap-friendly pacing, rainy-day swaps, age adjustments, and links to activities and stay areas.`,
    canonical: `family-itinerary/${city.slug}-with-kids.html`,
    nav: [[l.activities, "Things to do"], [l.stay, "Where to stay"], ["#top", city.metaName]],
    body
  });
}

function agePage(city, age, signal) {
  const l = links(city);
  const isToddler = age === "toddlers";
  const isSanDiego = city.slug === "san-diego";
  const focus = isToddler ? city.toddlerFocus : city.teenFocus;
  const starterSections = `
      <section class="band intro-band">
        <div class="container answer-grid">
          <div>
            <p class="eyebrow">${esc(age)} plan</p>
            <h2>${esc(isToddler ? "Shorter mornings, easier resets" : "More independence, fewer little-kid compromises")}</h2>
            <p>${esc(isToddler ? "Prioritize short travel times, stroller sanity, bathrooms, snacks, shade, and a protected nap or hotel reset." : "Prioritize activities with stronger payoff, food stops, scenery, shows, active options, and fewer nap-driven constraints.")}</p>
          </div>
          <dl class="snapshot">
            <div><dt>Top ideas</dt><dd>${esc(focus.slice(0, 3).join(", "))}</dd></div>
            <div><dt>All ages hub</dt><dd><a href="${l.activities}">All kid-friendly activities</a></dd></div>
            <div><dt>Where to stay</dt><dd><a href="${l.stay}">Best family areas</a></dd></div>
            <div><dt>Itinerary</dt><dd><a href="${l.itinerary}">Starter family route</a></dd></div>
          </dl>
        </div>
      </section>
      <section class="container page-section">
        <div class="section-heading">
          <p class="eyebrow">Shortlist</p>
          <h2>Best-fit activities for ${esc(age)}</h2>
        </div>
        <div class="activity-grid">
${activityCards(city, age)}
        </div>
      </section>`;
  const ageIntro = isSanDiego
    ? isToddler
      ? "Compare short-session activities by nap timing, stroller and bathroom logistics, weather backup, and how easily the family can leave."
      : "Compare coast, zoo, museum, ferry, and weather-backup options by teen interest, route friction, time, and mixed-age fit."
    : `A focused activity guide for ${age} in ${city.name}, with the main kids guide kept as the broader planning hub.`;
  const body = `${hero(city, `Things to do in ${city.name} with ${age}`, ageIntro, isSanDiego ? "July 20, 2026" : undefined, isSanDiego ? "Official venue links are below. Age, duration, access, nap, and route labels are Family Tripwise planning estimates; confirm current conditions before going." : undefined)}${isSanDiego ? "" : starterSections}
${sourceList(city, isSanDiego ? sanDiegoSpecialistSources(city) : city.sources, isSanDiego ? "Use these official pages to check current hours, tickets, parking, accessibility, ferry schedules, and beach or bay conditions before going." : undefined)}
    </main>`;
  return pageShell({
    title: `Things to Do in ${city.name} With ${age[0].toUpperCase() + age.slice(1)}`,
    description: `Plan things to do in ${city.name} with ${age}, with age-fit activities, pacing notes, weather backups, and links to the broader family guide.`,
    canonical: `things-to-do/${city.slug}-with-${age}.html`,
    nav: [[l.activities, "All kids"], [l.stay, "Where to stay"], [l.itinerary, "Itinerary"]],
    body
  });
}

function writeSite(path, contents) {
  const full = join(outDir, path);
  mkdirSync(dirname(full), { recursive: true });
  writeFileSync(full, path.endsWith(".html") ? selfHostImages(contents, path) : contents);
}

function aboutPage() {
  return `<!doctype html>
<html lang="en">
  <head>
    <meta charset="utf-8">
    <meta name="viewport" content="width=device-width, initial-scale=1">
    <title>How Family Tripwise Builds Family Travel Guides</title>
    <meta name="description" content="Learn how Family Tripwise researches family travel guides, including age fit, stroller friction, lodging base, weather backups, source checks, and update discipline.">
    <link rel="canonical" href="https://familytripwise.com/about.html">
    <link rel="stylesheet" href="./styles.css">
    <style>
      #coverage, #contributors, #apoorva-garg, #miles-rowan { scroll-margin-top: 96px; }
    </style>
  </head>
  <body>
    ${siteHeader("./")}
    <main id="main">
      <section class="page-hero">
        <div class="container">
          <p class="eyebrow">Methodology</p>
          <h1>How Family Tripwise builds family travel guides</h1>
          <p>Our guides focus on what decides whether a family day works: age fit, pace, stroller friction, naps, weather backup and where you stay.</p>
        </div>
      </section>
      <section class="container trust-panel about-summary" aria-label="Review status">
        <p><strong>Last updated:</strong> November 13, 2026</p>
        <p><strong>Current scope:</strong> 11 destinations, from full city guides to single hotel comparisons. <a href="#coverage">See what each one has</a>.</p>
        <p><strong>Meet the contributors:</strong> <a href="#apoorva-garg">Apoorva Garg, founder and editor</a> and <a href="#miles-rowan">Miles Rowan, AI research contributor</a>.</p>
        <p><strong>How guides are made:</strong> Every Family Tripwise guide is AI-assisted research from dated official sources. No guide is based on a firsthand visit by our team.</p>
      </section>
      <section class="container page-section methodology-section" aria-labelledby="coverage">
        <div class="section-heading">
          <p class="eyebrow">Coverage</p>
          <h2 id="coverage">What each destination has</h2>
        </div>
        <ul class="coverage-list">
          <li><strong>Full guides:</strong> <a href="./things-to-do/san-diego-with-kids.html">San Diego</a>, <a href="./things-to-do/new-york-city-with-kids.html">New York City</a>, <a href="./things-to-do/chicago-with-kids.html">Chicago</a>, <a href="./things-to-do/las-vegas-with-kids.html">Las Vegas</a> and <a href="./things-to-do/san-antonio-with-kids.html">San Antonio</a> have things to do, an itinerary, where to stay, family hotels and Christmas. New York City adds <a href="./ski/skiing-near-new-york-city-with-kids.html">skiing nearby</a>.</li>
          <li><strong>Itinerary, hotels and Christmas:</strong> <a href="./family-itinerary/washington-dc-with-kids.html">Washington DC</a> and <a href="./family-itinerary/boston-with-kids.html">Boston</a>.</li>
          <li><strong>Things to do, hotels and Christmas:</strong> <a href="./things-to-do/orlando-with-kids.html">Orlando</a>.</li>
          <li><strong>Resort comparisons:</strong> <a href="./where-to-stay/cancun-family-resorts.html">Cancun</a> and <a href="./where-to-stay/puerto-vallarta-family-resorts.html">Puerto Vallarta</a> (its Nayarit resort is labelled separately).</li>
          <li><strong>Apartments:</strong> <a href="./where-to-stay/london-family-hotels.html">London, UK</a> family apartments that sleep up to 6.</li>
          <li><strong>Across cities:</strong> <a href="./holidays/theme-park-christmas-events-with-kids.html">theme-park Christmas events</a>, <a href="./deals/">travel deals priced for a family of 4</a> and <a href="./this-week/">this week's family events and deadlines</a>.</li>
        </ul>
        <p>Coverage varies by destination. We update pages as official sources change.</p>
      </section>
      <section class="container page-section methodology-section" aria-labelledby="contributors">
        <div class="section-heading">
          <p class="eyebrow">People and process</p>
          <h2 id="contributors">Who is behind Family Tripwise?</h2>
        </div>
        <div class="answer-grid">
          <article id="apoorva-garg" aria-labelledby="founder-name">
            <h3 id="founder-name">Apoorva Garg</h3>
            <p><strong>Founder and editor</strong></p>
            <p>Apoorva leads Family Tripwise and sets its direction: helping parents turn travel research into realistic family plans. As the person behind the project, he is accountable for its publishing approach and how AI is used.</p>
            <p><a href="./contributors/apoorva-garg.html">Apoorva Garg's profile</a> · <a href="https://www.linkedin.com/in/apoorvag20/">Apoorva Garg on LinkedIn</a></p>
          </article>
          <article id="miles-rowan" aria-labelledby="ai-contributor-name">
            <h3 id="ai-contributor-name">Miles Rowan</h3>
            <p><strong>AI researcher &middot; Family travel research</strong></p>
            <p>Miles is the name on our AI-assisted research. Miles specializes in family hotels, activity comparisons, and itineraries: reading official sources, comparing room and activity details, drafting planning notes, and tracking changing policies and open questions.</p>
            <p><a href="./contributors/miles-rowan.html">Read Miles Rowan's contributor profile</a></p>
          </article>
        </div>
        <h3>Research, review, and responsibility</h3>
        <p>A separate AI reviewer checks material changes before release. Apoorva Garg, the founder and editor, sets these standards and reviews guides and their sources in batches; the &ldquo;reviewed by&rdquo; byline means he is accountable for the page, not that he has visited the place. Our guides label official facts, booking observations, estimates and research-based interpretation separately, with sources and observation dates alongside the guidance. We do not present any guidance as firsthand or human-verified experience.</p>
      </section>
      <section class="container page-section methodology-section">
        <div class="section-heading">
          <p class="eyebrow">Editorial promise</p>
          <h2>Planning guidance, not fake certainty</h2>
        </div>
        <div class="methodology-grid">
          <article class="method-card"><h3>AI-assisted research, not firsthand visits</h3><p>Family Tripwise guides are built with AI assistance from dated official attraction pages, official hotel pages, destination information, search-intent research, and structured family planning assumptions. They are not based on firsthand visits, and no guide should be read as a trip diary.</p></article>
          <article class="method-card"><h3>Caveated where it matters</h3><p>Hotel recommendations, area recommendations, safety notes, stroller/transit advice, and family-suitability claims can materially affect a trip. Because nobody on our team has checked them in person, we keep them labeled as research-based and point to the official source to confirm.</p></article>
          <article class="method-card"><h3>Model-derived notes are labeled</h3><p>When we use model-derived planning judgment, we frame it as guidance to verify. Examples include route friction, nap risk, family fit, hotel tradeoffs, and what to skip on a short trip.</p></article>
          <article class="method-card"><h3>Official sources still win</h3><p>Hours, ticket rules, parking, fees, pool access, room policies, stroller access, elevator status, weather closures, and event schedules can change. Families should check official sources before booking or promising a plan to kids.</p></article>
        </div>
      </section>
      <section class="container page-section methodology-section">
        <div class="section-heading">
          <p class="eyebrow">What we evaluate</p>
          <h2>Family logistics come first</h2>
        </div>
        <div class="methodology-grid">
          <article class="method-card"><h3>Age fit</h3><p>We separate toddler, elementary, tween, and teen fit because the same attraction can be perfect for one kid and exhausting for another.</p></article>
          <article class="method-card"><h3>Stroller friction</h3><p>We flag hills, sand, stairs, crowds, long indoor corridors, subway elevators, and walking routes that can turn a simple outing into a project.</p></article>
          <article class="method-card"><h3>Nap and reset value</h3><p>We favor plans with realistic morning anchors, easy meals, hotel resets, and optional afternoon stops instead of overstuffed sightseeing days.</p></article>
          <article class="method-card"><h3>Weather backup</h3><p>We look for indoor or mixed-weather alternatives that can be swapped in without rebuilding the entire day.</p></article>
          <article class="method-card"><h3>Lodging base</h3><p>For stay pages, we start with area tradeoffs before hotel names: noise, walkability, parking, transit, pool value, room size, and nearby meals.</p></article>
          <article class="method-card"><h3>Pairing nearby</h3><p>We group attractions that make sense together so families avoid crossing a city twice with tired kids.</p></article>
        </div>
      </section>
      <section class="band intro-band">
        <div class="container answer-grid">
          <div>
            <p class="eyebrow">Source discipline</p>
            <h2>What we check before publishing</h2>
            <p>Each upgraded guide includes official source links for attraction planning, hotel policies, ticketing, parking, accessibility, and photo licensing where relevant. We use those sources to shape planning notes, then keep change-sensitive claims cautious.</p>
            <p>For hotels, we separate area guidance from property checks. A hotel may appear as a research candidate because its official page lists a room type, pool, kitchenette, breakfast, parking policy, or location advantage, but that is not a firsthand or human-verified recommendation. Families should verify the exact booking screen, fees, cancellation terms, and room assignment rules before paying.</p>
          </div>
          <dl class="snapshot">
            <div><dt>Official sources</dt><dd>Attractions, hotels, parks, transit, and destination organizations.</dd></div>
            <div><dt>Search input</dt><dd>SEO research helps choose pages, but does not replace useful planning detail.</dd></div>
            <div><dt>Images</dt><dd>Licensed or public-domain images only; no generated travel photos.</dd></div>
            <div><dt>Update checks</dt><dd>Hotel fees, hours, policies, and closures should be verified before booking.</dd></div>
          </dl>
        </div>
      </section>
      <section class="container page-section methodology-section">
        <div class="section-heading">
          <p class="eyebrow">How pages improve</p>
          <h2>Search data is input, not the product</h2>
        </div>
        <div class="methodology-grid">
          <article class="method-card"><h3>GSC signal</h3><p>Google Search Console helps identify which existing pages Google is testing, such as family stay intent or things-to-do intent. We use that signal to improve decision support on current pages before adding new clusters.</p></article>
          <article class="method-card"><h3>Cluster completeness</h3><p>A strong destination cluster should connect where-to-stay, things-to-do, itinerary, toddler, teen, and methodology pages so a parent can move from research to a realistic route without opening unrelated listicles.</p></article>
          <article class="method-card"><h3>Useful structure</h3><p>We prefer quick picks, comparison tables, verification checklists, source notes, and skip guidance over long narrative copy. The page should make tradeoffs visible under time pressure.</p></article>
          <article class="method-card"><h3>No scaled filler</h3><p>We do not add new city pages just because a keyword exists. Existing pages should earn indexing through parent-specific planning value, clear caveats, and internal links that match the trip-planning workflow.</p></article>
        </div>
      </section>
      <section class="container page-section methodology-section">
        <div class="section-heading">
          <p class="eyebrow">Limits</p>
          <h2>What our guides are not</h2>
        </div>
        <div class="methodology-grid">
          <article class="method-card"><h3>Not a guarantee</h3><p>Opening hours, resort fees, pool rules, parking costs, and transit conditions can change quickly. Always verify the details that matter for your trip before paying.</p></article>
          <article class="method-card"><h3>Not medical or safety advice</h3><p>We can flag planning friction, but families should use official advisories and their own judgment for health, safety, mobility, and accessibility needs.</p></article>
          <article class="method-card"><h3>Not a personal trip diary</h3><p>Our pages are research-based rather than firsthand, so we keep the language practical and source-backed instead of pretending we personally tested any stop.</p></article>
          <article class="method-card"><h3>Not a hotel booking guarantee</h3><p>Room size, fees, deposits, parking, rollaways, cribs, kitchenettes, breakfast, pool access, and noise exposure can vary by property, date, room type, and booking channel. Treat our hotel notes as verification prompts.</p></article>
          <article class="method-card"><h3>Not real-time operations data</h3><p>Transit disruptions, weather, closures, timed-entry availability, and event schedules can change after a guide is updated. The final check should happen close to the trip date.</p></article>
          <article class="method-card"><h3>Not a replacement for parent judgment</h3><p>Families know their own child energy, sensory needs, nap tolerance, food constraints, mobility needs, and budget. Our job is to make tradeoffs easier to see, not to overrule those constraints.</p></article>
        </div>
      </section>
      <section class="band intro-band">
        <div class="container answer-grid">
          <div>
            <p class="eyebrow">Current guide set</p>
            <h2>Where to start</h2>
            <p>Pick a destination from the <a href="#coverage">coverage list</a>, then the page type that answers your question.</p>
          </div>
          <dl class="snapshot">
            <div><dt>Where to stay</dt><dd>Area, parking, room setup, pool and stroller or transit friction.</dd></div>
            <div><dt>Things to do</dt><dd>Age fit, rainy-day backups and not overstuffing a day.</dd></div>
            <div><dt>Itinerary</dt><dd>A day-by-day route that protects meals and rest.</dd></div>
            <div><dt>Christmas</dt><dd>Dated holiday events, each with a cost line.</dd></div>
          </dl>
        </div>
      </section>
    </main>
    ${siteFooter("./")}
  </body>
</html>
`;
}

for (const city of cities) {
  writeSite(`things-to-do/${city.slug}-with-kids.html`, activitiesPage(city));
  writeSite(`where-to-stay/${city.slug}-with-kids.html`, stayPage(city));
  writeSite(`family-itinerary/${city.slug}-with-kids.html`, itineraryPage(city));
}

for (const page of agePages) {
  const city = cities.find((item) => item.slug === page.slug);
  writeSite(`things-to-do/${page.slug}-with-${page.age}.html`, agePage(city, page.age, page.volume));
}

writeSite("where-to-stay/san-diego-family-hotels.html", sanDiegoFamilyHotelPage());
writeSite("downloads/san-diego-family-hotels.csv", sanDiegoHotelComparisonCsv());
writeSite("where-to-stay/las-vegas-family-hotels.html", lasVegasFamilyHotelPage());
writeSite("downloads/las-vegas-family-hotels.csv", lasVegasHotelComparisonCsv());
writeSite("where-to-stay/chicago-family-hotels.html", chicagoFamilyHotelPage());
writeSite("downloads/chicago-family-hotels.csv", chicagoHotelComparisonCsv());
writeSite("where-to-stay/new-york-city-family-hotels.html", newYorkCityFamilyHotelPage());
writeSite("downloads/new-york-city-family-hotels.csv", newYorkCityHotelComparisonCsv());
writeSite("where-to-stay/san-antonio-family-hotels.html", sanAntonioFamilyHotelPage());
writeSite("about.html", placeSitePageHero(aboutPage(), "about.html"));
writeSite(dcItineraryPath, washingtonDcItineraryPage());
writeSite(bostonItineraryPath, bostonItineraryPage());
writeSite("contributors/miles-rowan.html", milesProfilePage());
writeSite(apoorvaReviewer.path, apoorvaProfilePage());
writeCancunResortPage(writeSite);
writeOrlandoSuitePage(writeSite);
writeOrlandoActivityPage(writeSite);
writeWashingtonDcFamilyHotelsPage(writeSite);
writeBostonFamilyHotelsPage(writeSite);
writePuertoVallartaFamilyResortsPage(writeSite);
writeLondonFamilyHotelsPage(writeSite);
writeThisWeekPage(writeSite);
writeDealPages(writeSite);
writeHolidayParksPage(writeSite);
writeRoomSetupsPages(writeSite);
writeHolidayCityPages(writeSite);
writeSkiPages(writeSite);
writeResortPages(writeSite);
writeHolidayHotelStudyPage(writeSite);
writeLegalPages(writeSite);

const oldRedirects = [
  ["san-diego-with-kids.html", "things-to-do/san-diego-with-kids.html", "Things to do in San Diego with kids"],
  ["san-diego-things-to-do-with-kids.html", "things-to-do/san-diego-with-kids.html", "Things to do in San Diego with kids"],
  ["san-diego-where-to-stay-with-kids.html", "where-to-stay/san-diego-with-kids.html", "Where to stay in San Diego with kids"]
];

for (const [path, target, title] of oldRedirects) {
  writeSite(path, `<!doctype html>
<html lang="en">
  <head>
    <meta charset="utf-8">
    <meta name="viewport" content="width=device-width, initial-scale=1">
    <meta name="robots" content="noindex, follow">
    <meta http-equiv="refresh" content="0; url=./${target}">
    <title>${esc(title)}</title>
    <link rel="canonical" href="https://familytripwise.com/${target}">
  </head>
  <body>
    <p><a href="./${target}">${esc(title)}</a></p>
  </body>
</html>
`);
}

writeSite("index.html", placeSitePageHero(`<!doctype html>
<html lang="en">
  <head>
    <meta charset="utf-8">
    <meta name="viewport" content="width=device-width, initial-scale=1">
    <title>Family Tripwise: Family Travel Planning by City</title>
    <meta name="description" content="Family Tripwise helps parents plan where to stay, what to do, and realistic itineraries with kids.">
    <link rel="canonical" href="https://familytripwise.com/">
    <link rel="stylesheet" href="./styles.css">
  </head>
  <body>
    ${siteHeader("./")}
    <main id="main">
      <section class="page-hero">
        <div class="container">
          <p class="eyebrow">Family travel planning</p>
          <h1>Plan better trips with kids</h1>
          <p>Free planning guides for parents: family hotels compared side by side in eleven cities, plus things to do by age and day plans that leave room for meals and naps in many of them. Facts are checked on official pages and dated.</p>
          <p class="home-fresh-links"><a href="./deals/">Family travel deals, checked for a family of 4</a> · <a href="./deals/black-friday-family-travel-deals.html">Black Friday family travel deals</a> · <a href="./holidays/theme-park-christmas-events-with-kids.html">Theme park Christmas events, compared</a> · <a href="./this-week/">Family events and deadlines this week</a></p>
        </div>
      </section>
      <section class="container trust-panel about-summary" aria-label="Current scope">
        <p><strong>Eleven destinations:</strong> San Diego, Las Vegas, New York City, Chicago and San Antonio have stay, activity and itinerary guides. Orlando has activity and lodging comparisons. Washington DC and Boston have family hotel comparisons and itineraries. Cancun and Puerto Vallarta focus on family resort comparisons. London adds a bounded family-apartment comparison.</p>
        <p><a href="#destinations">Browse all eleven destinations</a> · <a href="./where-to-stay/cancun-family-resorts.html">Cancun resort rooms and club ages</a> · <a href="./where-to-stay/orlando-family-hotels.html">Orlando family suites and fees</a> · <a href="./where-to-stay/washington-dc-family-hotels.html">Washington DC suites and kitchens</a> · <a href="./where-to-stay/boston-family-hotels.html">Boston rooms, kitchens and dated prices</a> · <a href="./where-to-stay/puerto-vallarta-family-resorts.html">Puerto Vallarta resort rooms and dated costs</a> · <a href="./where-to-stay/london-family-hotels.html">London family apartments and dated costs</a></p>
        <p><strong>How to use this site:</strong> Start with the page that matches your hardest constraint. If lodging drives the trip, use where-to-stay first. If kid age or weather drives the trip, use things-to-do first. If you already know the city and base, use the itinerary page to avoid overpacking the day.</p>
      </section>
      <section class="band intro-band">
        <div class="container answer-grid">
          <div>
            <p class="eyebrow">Start here</p>
            <h2>Pick the planning question you need to answer</h2>
            <p>Most family trips fail in the handoffs: the hotel is too far from the first activity, the pool is not useful at nap time, the stroller route is harder than expected, or a rainy-day backup requires crossing the city twice.</p>
            <p>Use the links below to move from broad destination choice to a concrete plan. Each destination cluster is designed to connect stay area, activity fit, route pacing, and age-specific tradeoffs.</p>
          </div>
          <dl class="snapshot">
            <div><dt>Where should we stay?</dt><dd>Use area matrices and hotel verification checks before comparing room prices.</dd></div>
            <div><dt>What should we do?</dt><dd>Use activity tables by age, weather, stroller friction, budget, and nap fit.</dd></div>
            <div><dt>Can the day work?</dt><dd>Use itinerary variants for 1-day, 2-day, 3-day, toddler, teen, and rainy-day plans.</dd></div>
            <div><dt>Can we trust the claim?</dt><dd>Use the methodology page to separate sourced facts, booking observations, estimates, and model-derived guidance.</dd></div>
          </dl>
        </div>
      </section>
      <section class="container page-section" id="destinations">
        <div class="section-heading">
          <p class="eyebrow">Eleven destinations</p>
          <h2>Destination guides</h2>
        </div>
        <div class="card-grid">
${cities.map((city) => `          <article class="activity-card">
            <h3>${esc(city.name)} with kids</h3>
            <p>${esc(city.intro)}</p>
            <dl>
              <div><dt>Activities</dt><dd><a href="./things-to-do/${city.slug}-with-kids.html">Things to do</a></dd></div>
              <div><dt>Stay</dt><dd><a href="./where-to-stay/${city.slug}-with-kids.html">Where to stay</a></dd></div>
              <div><dt>Hotels</dt><dd><a href="./where-to-stay/${city.slug}-family-hotels.html">Compare ${esc(city.name)} family hotels</a></dd></div>
              <div><dt>Plan</dt><dd><a href="./family-itinerary/${city.slug}-with-kids.html">Itinerary</a></dd></div>
            </dl>
          </article>`).join("\n")}
          <article class="activity-card">
            <h3>Cancun with kids</h3>
            <p>Family lodging comparison: six exact resort room categories, children's club ages, transfer conditions and unresolved costs.</p>
            <p><a href="./where-to-stay/cancun-family-resorts.html">Compare Cancun family resorts</a></p>
          </article>
          <article class="activity-card">
            <h3>Orlando with kids</h3>
            <p>Family lodging comparison: Disney, Universal and off-site suites, room-capacity checks, published fees and dated water benefits.</p>
            <p><a href="./where-to-stay/orlando-family-hotels.html">Compare Orlando family hotels</a> · <a href="./things-to-do/orlando-with-kids.html">Choose Orlando family activities</a></p>
          </article>
          <article class="activity-card">
            <h3>Washington DC with kids</h3>
            <p>Compare three exact suite categories, separate sleeping spaces, cooking equipment and dated nightly costs with age and fee limits.</p>
            <p><a href="./where-to-stay/washington-dc-family-hotels.html">Compare Washington DC family hotels</a></p>
          </article>
          <article class="card">
            <h3>Boston with kids</h3>
            <p>Compare four conditional room categories, published kitchens, sleeping limits and dated nightly-price samples.</p>
            <p><a href="./where-to-stay/boston-family-hotels.html">Compare Boston family hotels</a></p>
          </article>
          <article class="activity-card">
            <h3>Puerto Vallarta with kids</h3>
            <p>Compare exact resort categories, cooking versus priced suites, public meal-plan samples and a separately labeled Nayarit regional base.</p>
            <p><a href="./where-to-stay/puerto-vallarta-family-resorts.html">Compare Puerto Vallarta family resorts</a></p>
          </article>
          <article class="activity-card">
            <h3>London family apartments</h3>
            <p>Compare three named two-bedroom apartments, sofa conditions, kitchens, selected review signals and dated whole-room budgets.</p>
            <p><a href="./where-to-stay/london-family-hotels.html">Compare London family apartments</a></p>
          </article>
        </div>
      </section>
      <section class="container page-section">
        <div class="section-heading">
          <p class="eyebrow">Current priority paths</p>
          <h2>Fast routes through the site</h2>
        </div>
        <div class="card-grid">
          <article class="activity-card">
            <h3>San Diego family stay planning</h3>
            <p>Use San Diego when the main question is family-friendly hotels, pool value, Mission Bay vs Downtown, zoo drives, beach access, parking, and whether a hotel can support naps and early bedtimes.</p>
            <p><a class="text-link" href="./where-to-stay/san-diego-family-hotels.html">Compare San Diego family hotels</a></p>
            <p><a class="text-link" href="./where-to-stay/san-diego-with-kids.html">Compare San Diego stay areas</a></p>
          </article>
          <article class="activity-card">
            <h3>New York City first family trip</h3>
            <p>Use NYC when the main question is Central Park, AMNH, ferries, observation decks, Upper West Side vs Midtown, subway/stroller friction, and how to keep a tourist itinerary from crossing town too often.</p>
            <p><a class="text-link" href="./things-to-do/new-york-city-with-kids.html">Plan things to do in New York City with kids</a></p>
            <p><a class="text-link" href="./where-to-stay/new-york-city-family-hotels.html">Compare New York City family hotels</a></p>
          </article>
          <article class="activity-card">
            <h3>Las Vegas with kids</h3>
            <p>Use Las Vegas when pool setup, heat, resort walking, smoke exposure, Red Rock, indoor backups, and short visual stops matter more than a long list of adult-focused attractions.</p>
            <p><a class="text-link" href="./things-to-do/las-vegas-with-kids.html">Plan Las Vegas with kids</a></p>
            <p><a class="text-link" href="./where-to-stay/las-vegas-family-hotels.html">Compare Las Vegas family hotels</a></p>
          </article>
          <article class="activity-card">
            <h3>Chicago family stay and activity pairing</h3>
            <p>Use Chicago when you need to compare River North, the Loop, South Loop, Navy Pier, or Wrigleyville, then choose between suite, kitchen, pool, museum-base, and older-kid hotel setups.</p>
            <p><a class="text-link" href="./where-to-stay/chicago-with-kids.html">Compare Chicago stay areas with kids</a></p>
            <p><a class="text-link" href="./where-to-stay/chicago-family-hotels.html">Compare Chicago family hotels</a></p>
          </article>
          <article class="activity-card">
            <h3>San Antonio family hotels and resorts</h3>
            <p>Use San Antonio when you need to choose between a River Walk base, a water-resort trip, a suite or kitchen, included breakfast, theme-park access, and a realistic heat reset.</p>
            <p><a class="text-link" href="./where-to-stay/san-antonio-with-kids.html">Compare San Antonio stay areas with kids</a></p>
            <p><a class="text-link" href="./where-to-stay/san-antonio-family-hotels.html">Compare San Antonio family hotels</a></p>
          </article>
          <article class="activity-card">
            <h3>Cancun family resort comparison</h3>
            <p>Compare six named room categories, children's club ages, airport-transfer conditions and unresolved costs around Cancun.</p>
            <p><a class="text-link" href="./where-to-stay/cancun-family-resorts.html">Compare Cancun family resorts</a></p>
          </article>
          <article class="activity-card">
            <h3>Orlando family suites</h3>
            <p>Compare Disney, Universal and off-site suite options, water-benefit date limits, room-capacity unknowns and published fee components.</p>
            <p><a class="text-link" href="./where-to-stay/orlando-family-hotels.html">Compare Orlando family hotels</a></p>
          </article>
        </div>
      </section>
      <section class="band intro-band">
        <div class="container answer-grid">
          <div>
            <p class="eyebrow">Trust and caveats</p>
            <h2>How Family Tripwise handles uncertain travel claims</h2>
            <p>Family Tripwise uses research-based planning notes. We do not present hotel, safety, transit, stroller, area, or family-suitability claims as personally verified: our guides are AI-assisted research from dated official sources, not firsthand visits. Where details can change, the page should point you toward what to verify before booking or promising a plan.</p>
            <p>That means a hotel section may identify what to check on official property pages instead of naming a single “best” hotel. It also means a route note may say to verify elevator access, parking, timed-entry rules, weather, or child energy rather than claiming the route always works.</p>
            <p><a class="text-link" href="./about.html">Read how Family Tripwise builds and labels guides</a></p>
          </div>
          <dl class="snapshot">
            <div><dt>Hotel claims</dt><dd>Verify room setup, fees, pool, breakfast, crib/rollaway, kitchen/laundry, parking, and noise.</dd></div>
            <div><dt>Route claims</dt><dd>Verify hours, tickets, weather, safety advisories, transit/stroller access, parking, and child energy.</dd></div>
          </dl>
        </div>
      </section>
      <section class="container page-section">
        <div class="section-heading">
          <p class="eyebrow">Age-specific planning</p>
          <h2>When kid age changes the answer</h2>
        </div>
        <div class="card-grid">
          <article class="activity-card"><h3>San Diego with toddlers</h3><p>Use this when Mission Bay, zoo bus tour, Birch Aquarium, short beach sessions, and hotel resets are more important than seeing the whole city.</p><p><a class="text-link" href="./things-to-do/san-diego-with-toddlers.html">Open San Diego toddler guide</a></p></article>
          <article class="activity-card"><h3>San Diego with teens</h3><p>Use this when La Jolla, coast time, food stops, zoo highlights, and fewer little-kid resets are the better trip shape.</p><p><a class="text-link" href="./things-to-do/san-diego-with-teens.html">Open San Diego teen guide</a></p></article>
          <article class="activity-card"><h3>Chicago with teens</h3><p>Use this when architecture, museums, Riverwalk food, skyline views, and weather-aware routing matter more than playground-heavy pacing.</p><p><a class="text-link" href="./things-to-do/chicago-with-teens.html">Open Chicago teen guide</a></p></article>
          <article class="activity-card"><h3>Las Vegas with teens</h3><p>Use this when Red Rock, immersive exhibits, shows, food, heat, and late-day energy require different choices than a younger-kid trip.</p><p><a class="text-link" href="./things-to-do/las-vegas-with-teens.html">Open Las Vegas teen guide</a></p></article>
          <article class="activity-card"><h3>New York City with teens</h3><p>Use this when media, art, skyline, live performance, sports, food, and bounded neighborhood routes matter more than a younger-kid checklist.</p><p><a class="text-link" href="./things-to-do/new-york-city-with-teens.html">Open New York City teen guide</a></p></article>
        </div>
      </section>
    </main>
    ${siteFooter("./")}
  </body>
</html>
`, "index.html"));

const sitemapUrls = [
  "https://familytripwise.com/",
  "https://familytripwise.com/about.html",
  "https://familytripwise.com/contributors/miles-rowan.html",
  "https://familytripwise.com/contributors/apoorva-garg.html",
  ...legalSitemapUrls,
  thisWeekUrl,
  ...dealSitemapUrls(),
  holidayParksUrl,
  ...holidayCityUrls(),
  ...skiUrls(),
  ...resortUrls(),
  holidayHotelStudyUrl,
  "https://familytripwise.com/where-to-stay/cancun-family-resorts.html",
  "https://familytripwise.com/where-to-stay/orlando-family-hotels.html",
  "https://familytripwise.com/things-to-do/orlando-with-kids.html",
  "https://familytripwise.com/where-to-stay/washington-dc-family-hotels.html",
  `https://familytripwise.com/${dcItineraryPath}`,
  "https://familytripwise.com/where-to-stay/boston-family-hotels.html",
  `https://familytripwise.com/${bostonItineraryPath}`,
  "https://familytripwise.com/where-to-stay/puerto-vallarta-family-resorts.html",
  "https://familytripwise.com/where-to-stay/london-family-hotels.html",
  "https://familytripwise.com/where-to-stay/san-diego-family-hotels.html",
  "https://familytripwise.com/where-to-stay/las-vegas-family-hotels.html",
  "https://familytripwise.com/where-to-stay/chicago-family-hotels.html",
  "https://familytripwise.com/where-to-stay/new-york-city-family-hotels.html",
  ...roomSetupsUrls(),
  "https://familytripwise.com/where-to-stay/san-antonio-family-hotels.html",
  ...cities.flatMap((city) => [
    `https://familytripwise.com/things-to-do/${city.slug}-with-kids.html`,
    `https://familytripwise.com/where-to-stay/${city.slug}-with-kids.html`,
    `https://familytripwise.com/family-itinerary/${city.slug}-with-kids.html`
  ]),
  ...agePages.map((page) => `https://familytripwise.com/things-to-do/${page.slug}-with-${page.age}.html`)
];

writeSite("robots.txt", `User-agent: *
Allow: /

Sitemap: https://familytripwise.com/sitemap.xml
`);

upgradePriorityPages(outDir);
for (const path of allGuidePaths) { // QUEUE G17: last, once every page has its final photo.
  const full = join(outDir, path);
  writeFileSync(full, addHolidayLink(readFileSync(full, "utf8"), path));
}
selfHostSiteImages(outDir);
// After upgradePriorityPages: it rewrites some titles and descriptions the tags copy.
addSiteLinkPreviews(outDir);
writeSitemap(outDir, sitemapUrls);
// R1 step 3: Organization + Article JSON-LD; after link previews (reads og:image) and the sitemap ledger (dateModified).
addSiteSchema(outDir);

console.log("Generated 28 SEO pages plus about, index, redirects, robots, and sitemap.");
