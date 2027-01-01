// Washington DC itinerary with kids (Q15). Every venue fact below was read on the official page
// named in `source` on `checkedOn`; see docs/research/washington-dc-itinerary-facts-2026-12-17.md
// (first read 2026-10-27). Sources not re-read on 2026-12-17 carry their own date (third extraSources
// field) and facts not re-shown keep their older date in `olderFacts` and on the page.
// Rest blocks and day shapes are Family Tripwise planning estimates, not route or timing claims.
import { contributorCredit } from "./contributors.mjs";
import { siteHeader, siteEnd, addHolidayLink } from "./site-chrome.mjs";
import { ageState } from "../evidence-audit.mjs";
import { withLinkPreview } from "./link-previews.mjs";
import { heroPhotoSection } from "./hero-photos.mjs";
import { easternDate } from "./sitemap.mjs";
import { dcMetroHoliday, renderDcHolidayHours } from "./washington-dc-winter-hours.mjs";

export const dcItineraryPath = "family-itinerary/washington-dc-with-kids.html";
export const dcItineraryCheckedOn = "2026-12-17";
export const dcItineraryFirstCheckedOn = "2026-10-27";
const checkedLabel = "December 17, 2026";
const dateLabel = (iso) => new Date(`${iso}T12:00:00Z`).toLocaleDateString("en-US", { month: "long", day: "numeric", timeZone: "UTC" });
// Facts the official pages did not show on the re-read: kept with their older observation date.
export const dcOlderFacts = [];

const e = (value) => String(value ?? "").replaceAll("&", "&amp;").replaceAll("<", "&lt;").replaceAll(">", "&gt;").replaceAll('"', "&quot;").replaceAll("'", "&#39;");

export const dcVenues = [
  {
    id: "natural-history",
    name: "National Museum of Natural History",
    source: "https://naturalhistory.si.edu/visit",
    extraSources: [["https://naturalhistory.si.edu/visit/visitor-tips", "Visitor tips", "2026-12-04"], ["https://naturalhistory.si.edu/visit/dining-shopping", "Dining page"], ["https://www.si.edu/newsdesk/releases/smithsonian-acquires-exceptionally-complete-skull-iconic-armored-dinosaur-lived", "Ankylosaurus skull release", "2026-12-14", "2027-01-03"]],
    hours: "10:00 a.m.–5:30 p.m. daily, including holidays; closed Christmas Day.",
    entry: "Free. No tickets or passes needed.",
    rules: [
      "Bagged lunches must stay stowed and be eaten outside; no lunch seating or refrigerated storage.",
      // Dining page, read Dec 17: Ocean Terrace opens only for the holiday week, then reopens March 1, 2027.
      { text: "Cafés: Atrium (ground floor) 11 a.m.–3 p.m., to 5 p.m. Dec 26 to Jan 3. Ocean Terrace (first floor) opens only Dec 26 to Jan 3, 11 a.m.–3:30 p.m., then again from March 1, 2027.", until: "2027-01-03" },
      { text: "Cafés: Atrium (ground floor) 11 a.m.–3 p.m.; Ocean Terrace (first floor) is closed until March 1, 2027.", from: "2027-01-04", until: "2027-02-28" },
      { text: "Café: Atrium (ground floor) 11 a.m.–3 p.m., read in December; check the dining page for Ocean Terrace.", from: "2027-03-01" },
      "Airport-style security screening for everyone (shoes and belts stay on).",
      "Strollers and small pushed wagons are allowed inside.",
      "Its visit page does not mention lockers, coat check or bag storage; pack light."
    ]
  },
  {
    id: "air-and-space",
    more: "Passes, re-entry, strollers and food",
    name: "National Air and Space Museum (National Mall)",
    source: "https://airandspace.si.edu/visit/museum-dc",
    extraSources: [["https://airandspace.si.edu/visit/museum-dc/guidelines", "Entry and guidelines", "2026-12-04"], ["https://airandspace.si.edu/visit/museum-dc/directions", "Getting here (Metro)", "2026-12-31"], ["https://airandspace.si.edu/newsroom/press-releases/national-air-and-space-museum-completes-seven-year-transformation-opening", "Gallery opening release", "2026-11-20"]],
    hours: "10:00 a.m.–5:30 p.m. daily; closed Christmas Day.",
    entry: "Free, but a free timed-entry pass is required for every visitor, regardless of age.",
    rules: [
      "One reservation covers up to nine passes; the pass does not limit how long you stay.",
      "Enter on Jefferson Drive SW. Once you leave, coming back in needs a new pass.",
      "Strollers are allowed. No outside food or drink; bottled water is fine. Security screening for everyone.",
      "The visit page says the renovation is complete; the October 22 release says the whole museum is open again after its last galleries opened.",
      "Its visit and guidelines pages do not say how far ahead passes are released; check before the trip."
    ]
  },
  {
    id: "american-history",
    more: "Wonderplace, food and strollers",
    name: "National Museum of American History",
    source: "https://americanhistory.si.edu/visit",
    extraSources: [["https://americanhistory.si.edu/explore/exhibitions/wonderplace", "Wegmans Wonderplace page"]],
    hours: "10:00 a.m.–5:30 p.m. daily; closed Christmas Day.",
    entry: "Free. No tickets needed.",
    rules: [
      "Strollers allowed (the museum does not lend them); use elevators, not escalators. Lockers are limited, first come, first served; there is no other bag check.",
      "Food only in its cafeterias; brown-bag lunches can be eaten outside on the terrace or the Mall.",
      "Wegmans Wonderplace is designed for children 0 to 6.",
      { text: "Wonderplace is open Wednesday–Sunday, 10 a.m.–4 p.m. It's closed Monday and Tuesday, and also December 24 and 25; the museum says hours are subject to change.", until: "2026-12-25" },
      { text: "Wonderplace is open Wednesday–Sunday, 10 a.m.–4 p.m., and closed Monday and Tuesday; the museum says hours are subject to change.", from: "2026-12-26" }
    ]
  },
  {
    id: "zoo",
    more: "Parking, strollers and food",
    name: "Smithsonian's National Zoo",
    source: "https://nationalzoo.si.edu/visit",
    extraSources: [["https://nationalzoo.si.edu/visit/faqs", "Zoo visitor FAQs"], ["https://nationalzoo.si.edu/visit/hours", "Zoo hours page"], ["https://nationalzoo.si.edu/visit/parking-directions", "Parking and directions (Metro)", "2026-12-31"], ["https://nationalzoo.si.edu/visit/food", "Food page", "2026-12-31"]],
    hours: "Open every day except December 25. Winter (to March 14): grounds 8 a.m.–4 p.m. (last entry 3 p.m.), indoor exhibits from 9 a.m. The pages disagree on indoor closing: the hours page says 4 p.m. (last entry 3:30 p.m.); the visit page and FAQ say 3:30 p.m., so plan for 3:30. Summer (March 15–Sept. 14): grounds to 6 p.m., last entry 5 p.m.",
    entry: "Free, but every visitor of every age, babies included, needs their own free entry pass. Passes are released 30 days ahead, with a few more a week before, the day before and the same day; a limited number of walk-up passes are offered at entrances.",
    rules: [
      "Parking: $30 per vehicle bought at least a day ahead, $40 on the day.",
      "Its visit page says several areas are being improved, so some exhibits and paths may be affected.",
      "The Zoo says it sits on a hill with an incline and suggests 2–3 hours; its guest shuttle was listed as not available.",
      "Stroller rental for a fee, first come, first served. Your own food and non-alcoholic drinks are allowed. No lockers or coat or bag check."
    ]
  },
  {
    id: "monument",
    more: "Weather closures and day-before tickets",
    name: "Washington Monument",
    source: "https://www.nps.gov/wamo/planyourvisit/fees.htm",
    extraSources: [["https://www.nps.gov/wamo/planyourvisit/hours.htm", "NPS hours page", "2026-12-04"], ["https://www.recreation.gov/ticket/facility/234635", "Recreation.gov ticket page"]],
    hours: "Open daily 9 a.m.–5 p.m.; the last ticket time is 4 p.m. Closed December 25 and about one day a month for maintenance. NPS lists no other closure day for the rest of 2026 and no 2027 days yet, so check before a January trip.",
    entry: "Every guest age 2 and up needs a timed ticket. Free same-day tickets from 8:45 a.m. at the Washington Monument Lodge, first come, first served (up to six per person aged 16+). Advance tickets on recreation.gov open 30 days ahead at 10 a.m., with a non-refundable $1.00 service charge per ticket.",
    rules: [
      "The monument may close for high wind or thunderstorms, and tickets for those entry times are voided.",
      "A limited number of advance tickets are released at 3 p.m. the day before."
    ]
  }
];

export const dcMetro = {
  source: "https://www.wmata.com/pay.html",
  facts: [
    "Up to two children age 4 and younger ride free with each fare-paying adult; children 5 and older pay and need their own card or SmarTrip.",
    "Regular rail fares: weekdays 5 a.m.–9:30 p.m. $2.25–6.75; after 9:30 p.m. and weekends $2.25–2.50.",
    "Pay by tapping a contactless credit or debit card, or SmarTrip on a card or phone."
  ]
};

// Capitol Hill swap (SERP gap 1, docs/research/dc-itinerary-serp-gap-2026-12-31.md): official pages,
// each with the date of the copy actually read.
export const dcCapitolHillSources = [
  ["https://www.usbg.gov/visit", "U.S. Botanic Garden visit page", "2026-12-31"],
  ["https://www.usbg.gov/visit/hours-and-location", "its hours page", "2026-12-31"],
  ["https://www.loc.gov/static/portals/visit/", "Library of Congress visit page", "2026-12-15"]
];

const days = [
  {
    title: "Day 1: Natural History and the Monument",
    blocks: [
      ["Morning", "Natural History from its 10 a.m. opening. No pass needed, so this is the easiest first stop. Keep bags light: its visit page mentions no lockers or bag storage."],
      { until: "2027-01-03", block: ["See first", "Dec 18 to Jan 3 only: a rare Ankylosaurus skull (an armored dinosaur) in the FossiLab, in the first-floor fossil hall."] },
      ["Metro", "Federal Triangle is the closest station, the museum's visit page says (read December 4)."],
      ["Lunch", "The museum's Atrium Café (opens 11 a.m.) or a packed lunch eaten outside on the Mall."],
      ["Rest block", "Plan about two hours of rest: back to the room or a quiet sit. Whether a room return works depends on your hotel; see the museum-rest notes in the DC hotels guide."],
      ["Afternoon", "Washington Monument, with a ticket for everyone 2 and up: book a time on recreation.gov, or pick up free same-day tickets at the Lodge from 8:45 a.m., before the museum. No tickets or bad weather? See it from outside."]
    ]
  },
  {
    title: "Day 2: National Zoo morning",
    blocks: [
      ["Morning", "Arrive near the 8 a.m. grounds opening with an entry pass for every person. Indoor exhibits open at 9 a.m."],
      ["Metro", "Cleveland Park or Woodley Park-Zoo/Adams Morgan, both about half a mile away. The Zoo recommends Cleveland Park for visitors with mobility issues (Woodley Park has a moderate uphill walk); the D70 bus stops at the entrance (read December 31)."],
      ["Midday", "Bring your own food, or eat at Sbarro on Panda Plaza (opens 9 a.m.) or Elevation Burger at Mane Grill on Lion-Tiger Hill (opens 10:30 a.m.); the Zoo's food page, read December 31. The Zoo suggests 2–3 hours and is on a hill; plan to leave before small children tire."],
      ["Rest block", "Long afternoon rest. The grounds close at 4 p.m. with last entry at 3 p.m. (indoor exhibits may close at 3:30 p.m.), so the Zoo cannot be pushed into the afternoon."],
      ["Evening", "Keep it free: dinner near the hotel."]
    ]
  },
  {
    title: "Day 3: Air and Space, then American History",
    blocks: [
      ["Morning", "Air and Space with timed passes for everyone, babies included; book the earliest entry time available. The renovation is finished; pick two or three galleries rather than trying to see it all."],
      ["Metro", "L'Enfant Plaza, Exit A, is the closest station, the museum's directions page says (read December 31)."],
      ["Lunch", "Mars Café on the lower level of Air and Space (no outside food inside), or eat before moving on."],
      ["Rest block", "Short rest before the second museum, or end the day here with younger children."],
      { until: "2026-12-25", block: ["Afternoon (optional)", "American History. With children 6 and under, go Wednesday–Sunday so Wonderplace (10 a.m.–4 p.m.) is open, but not December 24 or 25."] },
      { from: "2026-12-26", block: ["Afternoon (optional)", "American History. With children 6 and under, go Wednesday–Sunday so Wonderplace (10 a.m.–4 p.m.) is open."] }
    ]
  }
];

const swaps = [
  ["Rain or high wind", "Rain on Zoo day? Go to American History instead (no pass needed), or trade days with Air and Space if you can get passes for both. On Day 1, stay in Natural History: the Monument can close for high wind or thunderstorms."],
  { until: "2026-12-25", swap: ["Holidays", "Every stop on this plan is closed December 25, and Wonderplace is closed December 24 too. The Monument also closes about one maintenance day a month, and no 2027 days are posted yet; check before you book."] },
  { from: "2026-12-26", swap: ["Holidays", "Every stop on this plan is closed December 25. The Monument also closes about one maintenance day a month, and no 2027 days are posted yet; check before you book."] },
  ["Monday or Tuesday with a child 6 or under", "Wonderplace is closed. Put American History on another day, or use Natural History that day instead."],
  ["Only two days", "Keep Day 1 and Day 3. Drop the Zoo, which needs the most planning: passes for everyone, parking or transit, and a hill."],
  ["Babies and toddlers", "Every person needs a pass at Air and Space and the Zoo; the Monument needs a ticket from age 2. Children 4 and under ride Metro free (two per paying adult)."],
  ["Teens", "Keep the same plan. Swap the long rest for a later museum session and give them one gallery choice each day."],
  ["Capitol Hill for any day", "Botanic Garden: free, no tickets; indoor Conservatory 10 a.m.–5 p.m. daily, good for rain. Library of Congress: free timed tickets; closed Sundays, Mondays and some federal holidays."]
];

// Dated lines ({ text | block, from, until }) show only inside their window; plain entries always show.
const live = (rows, today, key) => rows.filter((row) => !row[key] || ((!row.from || today >= row.from) && (!row.until || today <= row.until))).map((row) => row[key] ?? row);

export function dcVenueCard(venue, today = easternDate()) {
  const sources = [[venue.source, "Official visitor page", venue.sourceOn], ...(venue.extraSources || []).filter(([, , , until]) => !until || today <= until)];
  return `          <article class="detail-card" id="venue-${e(venue.id)}">
            <h3>${e(venue.name)}</h3>
            <section><h4>Hours</h4><p>${e(venue.hours)}</p></section>
            <section><h4>Entry</h4><p>${e(venue.entry)}</p></section>
            <details class="venue-more"><summary>${e(venue.more ?? "Food, strollers and other rules")}</summary><ul>${live(venue.rules, today, "text").map((rule) => `<li>${e(rule)}</li>`).join("")}</ul></details>
            <p class="review-label">Official fact, checked ${checkedLabel} unless dated: ${sources.map(([url, label, on]) => `<a href="${e(url)}">${e(label)}</a>${on ? ` (read ${e(dateLabel(on))})` : ""}`).join(" · ")}</p>
          </article>`;
}

function dayCard(day, today) {
  return `          <article class="detail-card itinerary-plan">
            <h3>${e(day.title)}</h3>
${live(day.blocks, today, "block").map(([label, text]) => `            <section><h4>${e(label)}</h4><p>${e(text).replace("museum-rest notes in the DC hotels guide", (words) => `<a href="../where-to-stay/washington-dc-family-hotels.html#rest">${words}</a>`)}</p></section>`).join("\n")}
          </article>`;
}

export function washingtonDcItineraryPage(today = process.env.FT_BUILD_DATE || easternDate()) {
  return addHolidayLink(washingtonDcItineraryPageBody(today), dcItineraryPath);
}

function washingtonDcItineraryPageBody(today) {
  const title = "Washington DC Itinerary With Kids: 3 Days Around Museum Hours and Rest";
  const seoTitle = "Washington DC Itinerary With Kids: 3 Days, Museums and Rest"; // R1 step 2: <title> ≤60 chars; H1 keeps title
  const description = "A 3-day Washington DC itinerary with kids: museum, Zoo and Monument hours and pass rules checked December 17, 2026, with rest blocks and rain swaps.";
  const body = `    <main id="main">
      <section class="page-hero">
        <div class="container">
          <p class="eyebrow">Washington, DC</p>
          <h1>Washington DC Itinerary With Kids: 3 Days Around Museum Hours and Rest</h1>
          ${contributorCredit()}
          <p>One main stop each morning, a protected rest block, and an optional afternoon. Built from official hours and pass rules, not a visit.</p>
        </div>
      </section>
      <section id="dc-itinerary-answer" class="container answer-box" aria-label="Short answer">
        <p><strong>The plan:</strong> Day 1 Natural History + Monument, Day 2 the Zoo in the morning, Day 3 Air and Space + American History.</p>
        <p><strong>Main catch:</strong> Air and Space and the Zoo need a free pass for every person, babies included; the Monument needs a ticket from age 2.</p>
        <p><strong>Cost, 2 adults and kids 4 and 8:</strong> $0 to get into the museums and Zoo. Monument tickets are free the same day, first come, or $4 booked ahead ($1.00 fee each). Zoo parking is $30–40 per vehicle.</p>
      </section>
${heroPhotoSection("washington-dc-nmnh-rotunda")}
${renderDcHolidayHours(today)}      <section class="container page-section">
        <div class="section-heading">
          <p class="eyebrow">Day by day</p>
          <h2>Your three days, one main stop each morning</h2>
        </div>
        <p class="review-label">Museums open at 10 a.m.; the Zoo grounds open at 8 a.m. That is why the Zoo gets its own early day. The day order and rests are our planning estimates.</p>
        <div class="detail-card-grid">
${days.map((day) => dayCard(day, today)).join("\n")}
        </div>
      </section>
      <section class="band">
        <div class="container">
          <div class="section-heading">
            <p class="eyebrow">Adjust the plan</p>
            <h2>Swaps for weather, weekday and age</h2>
          </div>
          <div class="quick-pick-grid">
${live(swaps, today, "swap").map(([label, text]) => `            <article class="quick-pick"><span>${e(label)}</span><p>${e(text)}</p></article>`).join("\n")}
          </div>
        </div>
      </section>
      <section class="container page-section" id="dc-venue-facts">
        <div class="section-heading">
          <p class="eyebrow">Official facts</p>
          <h2>Hours, passes and family rules by stop</h2>
        </div>
        <div class="detail-card-grid venue-grid">
${dcVenues.map((venue) => dcVenueCard(venue, today)).join("\n")}
        </div>
      </section>
      <section class="container trust-panel" aria-label="Review status">
        <p><strong>Venue facts checked:</strong> ${checkedLabel}, on each venue's official page (linked on every card; a few older facts carry their own date).</p>
        <p><strong>Capitol Hill facts:</strong> ${dcCapitolHillSources.map(([url, name, on]) => `<a href="${e(url)}">${e(name)}</a> (read ${e(dateLabel(on))})`).join(" · ")}. Those pages give no stroller advice, and the Library's page states no age rule for tickets.</p>
        <p>Day shapes and rest blocks are Family Tripwise planning estimates. We have not tested walking times, stroller routes or queues. Check hours and passes for your dates.</p>
      </section>
      <section class="container page-section" id="dc-metro">
        <div class="section-heading">
          <p class="eyebrow">Getting around</p>
          <h2>Metro fares for families</h2>
        </div>
${dcMetroHoliday(today).lines.length ? `        <p>${today <= "2026-12-30" ? "Some trains are slower to Dec 30." : "Metro rides are free from 8 p.m. on New Year's Eve, and trains run late."} <a class="text-link" href="#holiday-hours">See the Metro holiday note</a>.</p>
` : ""}        <ul>${dcMetro.facts.map((fact) => `<li>${e(fact)}</li>`).join("")}</ul>
        <p class="review-label">Official fact, checked ${checkedLabel}: <a href="${e(dcMetro.source)}">WMATA fares</a>. Each day above names the station its main stop gives on its own page. Use WMATA's trip planner for your exact route.</p>
      </section>
      <section class="container page-section">
        <div class="section-heading">
          <p class="eyebrow">Next decision</p>
          <h2>Pick a hotel close enough for a midday rest</h2>
        </div>
        <p>A midday rest only works if the room is close enough and fits everyone. Compare room setups and kitchens in the <a href="../where-to-stay/washington-dc-family-hotels.html">Washington DC family hotels guide</a>, and read its <a href="../where-to-stay/washington-dc-family-hotels.html#rest">museum-rest notes</a> before planning a room return.</p>
        <p>Winter trip? Compare the <a href="../ski/skiing-near-washington-dc-with-kids.html">family ski hills near Washington, DC</a> by kids' lesson ages and lift ticket prices before giving one day to the slopes.</p>
      </section>
    </main>`;
  return withLinkPreview(`<!doctype html>
<html lang="en">
  <head>
    <meta charset="utf-8">
    <meta name="viewport" content="width=device-width, initial-scale=1">
    <title>${e(seoTitle)}</title>
    <meta name="description" content="${e(description)}">
    <link rel="canonical" href="https://familytripwise.com/${dcItineraryPath}">
    <link rel="stylesheet" href="../styles.css">
  </head>
  <body class="compact-hero itinerary-simple">
    ${siteHeader("../", dcItineraryPath)}
${body}
    ${siteEnd("../", dcItineraryPath)}
  </body>
</html>
`);
}

// Maintenance clock for site-maintenance.mjs: official facts age 14 days; nothing renews automatically.
export function dcItineraryMaintenance(today) {
  const official = [...dcVenues.flatMap((venue) => [[venue.source, venue.sourceOn], ...(venue.extraSources || []).map(([url, , on]) => [url, on])]), [dcMetro.source], ...dcCapitolHillSources.map(([url, , on]) => [url, on])];
  return {
    page_url: `https://familytripwise.com/${dcItineraryPath}`,
    model_path: "tools/page-generation/washington-dc-itinerary-page.mjs",
    record_path: "docs/research/washington-dc-itinerary-facts-2026-12-17.md",
    automatic_fact_renewal: false,
    evidence_state: today < dcItineraryFirstCheckedOn ? "not-yet-observed-at-report-date" : "dated-records-available",
    official: official.map(([url, on = dcItineraryCheckedOn]) => ({ url, checked_on: on, freshness: ageState(on, 14, today) })),
    older_facts: dcOlderFacts.map((row) => ({ ...row, freshness: ageState(row.checked_on, 14, today) })),
    limitation: "Dated official hours, pass and fare rules; day shapes and rest blocks are planning estimates, not tested routes, queues or firsthand experience."
  };
}
