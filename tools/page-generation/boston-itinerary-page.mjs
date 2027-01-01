// Boston itinerary with kids (Q15b). Every venue fact below was read on the official page
// named in `source` on that venue's `checkedOn` (or the extra source's own date); see
// docs/research/boston-itinerary-facts-2026-12-05.md; Aquarium ticket prices: docs/research/boston-aquarium-prices-2026-12-25.md (earlier reads: -2026-11-21, -2026-11-07, -2026-11-09 MoS FAQ, -2026-10-27 first read).
// Rest blocks and day shapes are Family Tripwise planning estimates, not route or timing claims.
import { contributorCredit } from "./contributors.mjs";
import { siteHeader, siteEnd, addHolidayLink } from "./site-chrome.mjs";
import { ageState } from "../evidence-audit.mjs";
import { withLinkPreview } from "./link-previews.mjs";
import { heroPhotoSection } from "./hero-photos.mjs";
import { renderBostonHolidayHours } from "./boston-winter-hours.mjs";

export const bostonItineraryPath = "family-itinerary/boston-with-kids.html";
export const bostonItineraryCheckedOn = "2026-12-05";
const monthNames = ["January", "February", "March", "April", "May", "June", "July", "August", "September", "October", "November", "December"];
const dateLabel = (iso) => { const [y, m, d] = iso.split("-").map(Number); return `${monthNames[m - 1]} ${d}, ${y}`; };
const checkedLabel = dateLabel(bostonItineraryCheckedOn);

const e = (value) => String(value ?? "").replaceAll("&", "&amp;").replaceAll("<", "&lt;").replaceAll(">", "&gt;").replaceAll('"', "&quot;").replaceAll("'", "&#39;");

export const bostonVenues = [
  {
    id: "museum-of-science",
    name: "Museum of Science",
    source: "https://www.mos.org/visit/hours",
    extraSource: ["https://www.mos.org/visit/visitor-faq", "Visitor FAQs", "2026-12-05"],
    diningSource: ["https://www.mos.org/visit/food-and-beverage", "Eating at the Museum", "2026-12-31"],
    hours: "Exhibit Halls open daily, 9 a.m.–5 p.m. Closed Thanksgiving and Christmas; closes at 2 p.m. the day before Thanksgiving and on Christmas Eve.",
    entry: "Exhibit Halls: adult $33, child (3–11) $28, senior (60+) $29; children under 3 free. Timed tickets are no longer required: pick your visit date. Planetarium, Omni and 4-D shows are $6 add-ons.",
    rules: [
      "Leaving and coming back is allowed: show your confirmation again or a Museum hand stamp.",
      "Riverview Café, first floor, by the windows on the Charles River: food stations 11 a.m.–3:30 p.m. (Fridays to 4:30 p.m.) with burgers, pizza, mac and cheese, sandwiches and \"kids' favorites\". No prices, kids' menu or holiday hours listed. Its tables are for café buyers, 45 minutes (30 at busy times).",
      "Food from home: the front plaza, the picnic tables behind the Museum or the Atrium; no eating in the Exhibit Halls.",
      "Strollers are available first come, first served; lockers for a small fee."
    ]
  },
  {
    id: "childrens-museum",
    more: "Food, re-entry, transit and parking",
    name: "Boston Children's Museum",
    source: "https://bostonchildrensmuseum.org/visit/",
    diningSource: ["https://bostonchildrensmuseum.org/visit/food-lodging/", "Food and Lodging", "2026-12-31"],
    hours: "Wednesday–Monday 9 a.m.–4 p.m.; closed Tuesdays. Opens at 10 a.m. on the first Saturday of each month.",
    entry: "$24 per adult and per child aged 1–15; infants under 12 months free. Advance online tickets are highly recommended.",
    rules: [
      "Bring your own snacks and lunch: eating is allowed only in the Museum's indoor eating areas or outside on the Milk Bottle Plaza. It asks families to leave nuts and nut butters at home. No café is listed.",
      "Its food page lists nearby places, such as Flour Bakery and Shake Shack, and some have offers for Museum ticket or receipt holders; terms are on that page.",
      "Its visit page does not state a re-entry rule, so do not plan to leave for a nap and come back on the same ticket.",
      "Its visit page suggests the Red Line or Silver Line to South Station, then a short walk.",
      "Garage parking validation at four listed garages needs a physical ticket pulled at the gate; parking apps and QR codes cannot be validated. Atlantic Wharf: enter after 10 a.m. on weekdays. Seaport South: weekends only."
    ]
  },
  {
    id: "aquarium",
    name: "New England Aquarium",
    source: "https://www.neaq.org/visit/",
    checkedOn: "2026-12-17",
    extraSource: ["https://www.neaq.org/visit/frequently-asked-questions/", "Aquarium FAQs", "2026-12-05"],
    priceSource: ["https://www.neaq.org/visit/tickets/", "Ticket prices", "2026-12-25"],
    hours: "Weekdays 9 a.m.–5 p.m.; Saturday and Sunday 9 a.m.–6 p.m. Holidays and school breaks can differ, so check hours for your trip. Last entry is 1 hour 20 minutes before closing.",
    entry: "Adult $39.95, child 3–11 $30.95, senior 60+ $37.95, 2 and under free; a film adds $5 each. Its ticket page lists no fees and no different prices by date. Timed tickets: buy ahead, as weekends and holidays often sell out.",
    rules: [
      "You may leave and come back in; you may be asked to show your ticket. The FAQ states no time limit.",
      "Strollers are allowed but the Aquarium strongly recommends leaving them at home or in the car; it has none to borrow or rent and no place to check them. Lockers $5 small, $7 large.",
      "Bring your own food to the blue picnic tables outside; no eating in the exhibit areas.",
      "Tickets are non-refundable.",
      "New England residents: $5 off, its ticket page says (not on summer weekends and holidays)."
    ]
  },
  {
    id: "uss-constitution",
    more: "Photo ID, strollers and lunch",
    name: "USS Constitution and USS Constitution Museum",
    source: "https://ussconstitutionmuseum.org/hours-admission/",
    hours: "Museum open daily 10 a.m.–5 p.m. (closed Thanksgiving, Christmas and New Year's Day). The ship is open Wednesday–Sunday, 10 a.m.–4 p.m., and is closed Christmas Day and New Year's Day; the Museum closes at 2 p.m. on December 24.",
    entry: "Ship: free, first come, first served. Museum: suggested admission $15 per person ($25 pay-it-forward, free to $10 reduced).",
    // Day 3 named lunch (D83 step 2b): Pier 6's own page, read Dec 31 (docs/research/boston-itinerary-serp-gap-2026-12-31.md).
    diningSource: ["https://www.pier6boston.com/", "Pier 6 hours and menus", "2026-12-31"],
    rules: [
      "Everyone boarding the ship goes through security; adults need a federal or state photo ID, visitors under 18 do not.",
      "Strollers are not allowed on board and must be left on the pier.",
      "Lunch: Pier 6, 1 8th St., Charlestown, opens at 11 a.m. Wednesday–Sunday and lists a Kids menu; holiday hours aren't listed."
    ]
  },
  {
    id: "swan-boats",
    more: "Ride length, weather and strollers",
    name: "Swan Boats, Public Garden",
    source: "https://swanboats.com/plan-your-visit/",
    hours: "Closed for the season. The operator says it reopens Saturday, April 17, 2027; from April 18 it lists daily hours of 10 a.m.–4 p.m. to June 20, then 10 a.m.–5 p.m. to September 6.",
    entry: "Fares listed on its page (no year stated): adult $5, child 2–15 $3.50, senior 65+ $4.50, under 2 free. Pay by cash or card at the dock; no reservation needed.",
    rules: [
      "Rides last 10–15 minutes and do not run in rain, high wind or extreme heat.",
      "Strollers fold onto the boat or stay on the unsecured patio by the dock."
    ]
  }
];

// Freedom Trail swap (SERP gap 1, docs/research/boston-itinerary-serp-gap-2026-12-31.md): official pages.
// Each source keeps the date of the copy actually read (the NPS text came from a November 14 copy).
export const bostonTrailSources = [
  ["https://www.thefreedomtrail.org/visit", "Freedom Trail Foundation visit page", "2026-12-31"],
  ["https://www.thefreedomtrail.org/sites/default/files/content/PDFs/Freedom%20Trail%20Brochure%202025.pdf", "its 2025 brochure", "2026-12-31"],
  ["https://www.nps.gov/bost/learn/kidsyouth/junior-ranger.htm", "National Park Service Junior Ranger page", "2026-11-14"]
];

export const bostonTransit = {
  source: "https://mycharlie.mbta.com/reduced/free",
  facts: [
    "Children age 11 and under ride the MBTA free. Its page does not say how many children may ride with each adult."
  ]
};

const days = [
  {
    title: "Day 1: Museum of Science",
    blocks: [
      ["Morning", "Museum of Science from its 9 a.m. opening. No timed ticket is needed; under-3s are free. Pick one or two halls rather than the whole building."],
      ["Lunch", "Riverview Café in the Museum (burgers, pizza, mac and cheese; usually 11 a.m.–3:30 p.m., no holiday hours listed), or your own food on the plaza, picnic tables or Atrium."],
      ["Rest block", "Plan about two hours of rest. Leaving and coming back works with your confirmation or a hand stamp, so a room or quiet break can come between halls. Whether a room return works depends on your hotel; see the rest notes in the Boston hotels guide."],
      ["Afternoon (optional)", "Come back for a $6 Planetarium or Omni show, or stop for the day. Exhibit Halls close at 5 p.m."]
    ]
  },
  {
    title: "Day 2: Children's Museum or the Aquarium",
    blocks: [
      ["Morning", "Younger kids: Boston Children's Museum from 9 a.m. (closed Tuesdays; 10 a.m. on the first Saturday of the month). Older kids: New England Aquarium at your timed entry. Our pick for kids 4 and 8: the Children's Museum, or the Aquarium if Day 2 is a Tuesday."],
      ["Lunch", "Children's Museum: bring lunch to its indoor eating areas or the Milk Bottle Plaza (no café listed; it asks you to skip nuts), or Flour Bakery nearby, listed on its food page. Aquarium: own food at the outdoor picnic tables."],
      ["Rest block", "Long rest. The Children's Museum page does not state a re-entry rule, so finish there before the break; the Aquarium lets you leave and come back in."],
      ["Late afternoon (optional)", "If you started at the Aquarium, the afternoon can return there before it closes (usually 5 p.m. weekdays, 6 p.m. weekends)."]
    ]
  },
  {
    title: "Day 3: USS Constitution",
    blocks: [
      ["Morning", "The USS Constitution Museum and the ship both open at 10 a.m.; the ship is open Wednesday–Sunday only. Adults bring photo ID; leave the stroller on the pier."],
      ["Lunch", "Pier 6 in Charlestown (1 8th St.) opens at 11 a.m. on the ship's days, Wednesday–Sunday, and lists a Kids menu. Holiday hours aren't listed."],
      ["Rest block", "Afternoon rest. The ship closes at 4 p.m., so it fits best as a morning stop."],
      ["Afternoon (optional)", "If you skipped it on Day 2, the Aquarium is the indoor option for this afternoon."]
    ]
  }
];

const swaps = [
  ["Monday or Tuesday", "The USS Constitution ship is closed both days, and the Children's Museum is closed Tuesdays. Use the Museum of Science or the Aquarium instead."],
  ["Rain or cold", "The Museum of Science, Children's Museum and Aquarium are indoors; switch the ship day for one of them."],
  ["Babies and toddlers", "Under 3 free at the Museum of Science; under 12 months free at the Children's Museum. The Aquarium advises against strollers and the ship does not allow them on board."],
  ["Only two days", "Keep Day 1 and Day 2. Drop the ship, which needs photo ID for adults, no stroller and a Wednesday–Sunday date."],
  ["Spring and summer trips", "The Swan Boats in the Public Garden (10–15 minute rides) are closed now and reopen April 17, 2027, the operator says. Its listed fares show no year, so confirm them before adding one."],
  ["Teens", "Keep the same plan. Swap the long rest for a later Museum of Science show and let them pick the Day 2 stop."],
  ["Add the Freedom Trail on Day 3", "The ship is site 15 of 16 on the 2.5-mile, red-lined Freedom Trail. For a Junior Ranger badge, get a handbook at the Faneuil Hall or Navy Yard visitor center, finish its checklist, then show a ranger."]
];

export function bostonVenueCard(venue) {
  const sources = [[venue.source, "Official visitor page", venue.checkedOn ?? bostonItineraryCheckedOn], ...[venue.extraSource, venue.priceSource, venue.diningSource].filter(Boolean)];
  const sameDate = sources.every(([, , on]) => on === bostonItineraryCheckedOn);
  const label = sameDate
    ? `Official fact, checked ${checkedLabel}: ${sources.map(([url, name]) => `<a href="${e(url)}">${e(name)}</a>`).join(" · ")}`
    : `Official facts: ${sources.map(([url, name, on]) => `<a href="${e(url)}">${e(name)}</a> checked ${dateLabel(on)}`).join(" · ")}`;
  return `          <article class="detail-card" id="venue-${e(venue.id)}">
            <h3>${e(venue.name)}</h3>
            <section><h4>Hours</h4><p>${e(venue.hours)}</p></section>
            <section><h4>Entry</h4><p>${e(venue.entry)}</p></section>
            <details class="venue-more"><summary>${e(venue.more ?? "Food, strollers and other rules")}</summary><ul>${venue.rules.map((rule) => `<li>${e(rule)}</li>`).join("")}</ul></details>
            <p class="review-label">${label}</p>
          </article>`;
}

function dayCard(day) {
  return `          <article class="detail-card itinerary-plan">
            <h3>${e(day.title)}</h3>
${day.blocks.map(([label, text]) => `            <section><h4>${e(label)}</h4><p>${e(text).replace("rest notes in the Boston hotels guide", (words) => `<a href="../where-to-stay/boston-family-hotels.html#rest">${words}</a>`)}</p></section>`).join("\n")}
          </article>`;
}

function bostonItineraryPageBody() {
  const title = "Boston Itinerary With Kids: 3 Days Around Museum Hours and Rest";
  const seoTitle = "Boston Itinerary With Kids: 3 Days Around Museums and Rest"; // R1 step 2: <title> ≤60 chars; H1 keeps title
  const description = `A 3-day Boston itinerary with kids: Museum of Science, Children's Museum, Aquarium and USS Constitution hours checked ${checkedLabel}, with rest blocks.`;
  const body = `    <main id="main">
      <section class="page-hero">
        <div class="container">
          <p class="eyebrow">Boston</p>
          <h1>Boston Itinerary With Kids: 3 Days Around Museum Hours and Rest</h1>
          ${contributorCredit()}
          <p>One main stop each morning, a protected rest block, and an optional afternoon. Built from official hours and entry rules, not a visit.</p>
        </div>
      </section>
      <section id="boston-itinerary-answer" class="container answer-box" aria-label="Short answer">
        <p><strong>The plan:</strong> Day 1 Museum of Science, Day 2 Children's Museum (or the Aquarium on a Tuesday), Day 3 USS Constitution.</p>
        <p><strong>Main catch:</strong> the Children's Museum is closed Tuesdays and the ship opens Wednesday–Sunday only; leave strollers behind for the ship and, the Aquarium advises, its exhibits.</p>
        <p><strong>Cost estimate, 2 adults and kids 4 and 8:</strong> ≈ $218 for two museums: Museum of Science $122 and Children's Museum $96. Swap in the Aquarium (≈ $142) for the Children's Museum: ≈ $264. Tickets only; the ship is free.</p>
      </section>
${heroPhotoSection("boston-museum-of-science-t-rex")}
${renderBostonHolidayHours()}      <section class="container page-section">
        <div class="section-heading">
          <p class="eyebrow">Day by day</p>
          <h2>Your three days, one main stop each morning</h2>
        </div>
        <p class="review-label">The Museum of Science, Children's Museum and Aquarium open at 9 a.m. (Children's Museum 10 a.m. on the first Saturday); the USS Constitution Museum and ship open at 10 a.m. The day order and rests are our planning estimates.</p>
        <div class="detail-card-grid">
${days.map(dayCard).join("\n")}
        </div>
      </section>
      <section class="band">
        <div class="container">
          <div class="section-heading">
            <p class="eyebrow">Adjust the plan</p>
            <h2>Swaps for weekday, weather, season and age</h2>
          </div>
          <div class="quick-pick-grid">
${swaps.map(([label, text]) => `            <article class="quick-pick"><span>${e(label)}</span><p>${e(text)}</p></article>`).join("\n")}
          </div>
        </div>
      </section>
      <section class="container page-section" id="boston-venue-facts">
        <div class="section-heading">
          <p class="eyebrow">Official facts</p>
          <h2>Hours, tickets and family rules by stop</h2>
        </div>
        <div class="detail-card-grid venue-grid">
${bostonVenues.map(bostonVenueCard).join("\n")}
        </div>
      </section>
      <section class="container trust-panel" aria-label="Review status">
        <p><strong>Venue facts checked:</strong> ${checkedLabel}, on each venue's official page and, for the Museum of Science and Aquarium, their visitor FAQs (linked on every card). Aquarium hours: December 17; Aquarium prices: December 25; Museum of Science café and food rules: December 31.</p>
        <p><strong>Freedom Trail facts:</strong> the ${bostonTrailSources.slice(0, 2).map(([url, name]) => `<a href="${e(url)}">${e(name)}</a>`).join(" and ")}, read ${dateLabel(bostonTrailSources[0][2])}; the ${bostonTrailSources.slice(2).map(([url, name, on]) => `<a href="${e(url)}">${e(name)}</a> as of ${dateLabel(on)}`).join("")}. Those pages give no walking time or stroller advice, and no handbook price.</p>
        <p>Day shapes and rest blocks are Family Tripwise planning estimates. We have not tested walking times, stroller routes or queues. Check hours and tickets for your dates.</p>
      </section>
      <section class="container page-section" id="boston-transit">
        <div class="section-heading">
          <p class="eyebrow">Getting around</p>
          <h2>MBTA rules for children</h2>
        </div>
        <ul>${bostonTransit.facts.map((fact) => `<li>${e(fact)}</li>`).join("")}</ul>
        <p class="review-label">Official fact, checked ${checkedLabel}: <a href="${e(bostonTransit.source)}">MBTA free-ride rules</a>. We have not read adult fares: our earlier check found the MBTA fares site asks AI tools not to read it. Check <a href="https://www.mbta.com/fares">MBTA fares</a> and its trip planner yourself.</p>
      </section>
      <section class="container page-section">
        <div class="section-heading">
          <p class="eyebrow">Next decision</p>
          <h2>Pick a hotel close enough for a midday rest</h2>
        </div>
        <p>A midday rest only works if the room is close enough and fits everyone. Compare room setups, kitchens and older dated prices in the <a href="../where-to-stay/boston-family-hotels.html">Boston family hotels guide</a>, and read its <a href="../where-to-stay/boston-family-hotels.html#rest">rest and transit notes</a> before planning a room return.</p>
      </section>
    </main>`;
  return withLinkPreview(`<!doctype html>
<html lang="en">
  <head>
    <meta charset="utf-8">
    <meta name="viewport" content="width=device-width, initial-scale=1">
    <title>${e(seoTitle)}</title>
    <meta name="description" content="${e(description)}">
    <link rel="canonical" href="https://familytripwise.com/${bostonItineraryPath}">
    <link rel="stylesheet" href="../styles.css">
  </head>
  <body class="compact-hero itinerary-simple">
    ${siteHeader("../", bostonItineraryPath)}
${body}
    ${siteEnd("../", bostonItineraryPath)}
  </body>
</html>
`);
}

// Maintenance clock for site-maintenance.mjs: official facts age 14 days; nothing renews automatically.
export function bostonItineraryMaintenance(today) {
  const official = [...bostonVenues.flatMap((venue) => [[venue.source, venue.checkedOn ?? bostonItineraryCheckedOn], ...[venue.extraSource, venue.priceSource, venue.diningSource].filter(Boolean).map(([url, , on]) => [url, on])]), [bostonTransit.source, bostonItineraryCheckedOn], ...bostonTrailSources.map(([url, , on]) => [url, on])];
  return {
    page_url: `https://familytripwise.com/${bostonItineraryPath}`,
    model_path: "tools/page-generation/boston-itinerary-page.mjs",
    record_path: "docs/research/boston-itinerary-facts-2026-12-05.md",
    automatic_fact_renewal: false,
    evidence_state: today < "2026-10-27" ? "not-yet-observed-at-report-date" : "dated-records-available",
    official: official.map(([url, on]) => ({ url, checked_on: on, freshness: ageState(on, 14, today) })),
    limitation: "Dated official hours, ticket and transit rules; day shapes and rest blocks are planning estimates, not tested routes, queues or firsthand experience. MBTA adult fares were not observed."
  };
}

// Boston has a Christmas guide (11-10), so this guide carries the one-line holiday link under its photo;
// adding it here keeps the daily refresh (tools/this-week.mjs) and the full build identical.
export function bostonItineraryPage() {
  return addHolidayLink(bostonItineraryPageBody(), bostonItineraryPath);
}
