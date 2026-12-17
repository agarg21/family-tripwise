import { chicagoHolidayWording } from "./chicago-winter-hours.mjs";
import { lasVegasHolidayWording } from "./las-vegas-winter-hours.mjs";
import { newYorkHolidayWording } from "./new-york-city-winter-hours.mjs";

// G14 batch 2 (persona review): a two-line answer above the comparison table on six activity pages.
// Every "free" entry names a row whose cost cell says free (tools/hero-photos-batch2.test.mjs checks this).
export const activityGlances = {
  "things-to-do/chicago-with-kids.html": {
    beforePhoto: true,
    lead: "12 Chicago picks for kids, compared by cost, age, time, area and rain fit.",
    figures: {
      title: "Family of 4 tickets (2 adults, kids 4 and 8), estimate",
      items: [["Free", "Lincoln Park Zoo"], ["≈ $64", "Art Institute"], ["≈ $100", "Children's Museum"]],
      basis: "Visitor prices read Nov 2, 2026. Parking, transit and food extra."
    },
    free: [["Lincoln Park Zoo", "Lincoln Park Zoo"], ["Millennium and Maggie Daley parks", "Millennium Park and Maggie Daley Park"], ["the lakefront", "Chicago lakefront and beach time"], ["the Art Institute for kids under 14", "Art Institute of Chicago"]],
    checkNote: "the table has family-of-4 estimates",
    cost: ["Our 3-day starter:", `Day 1 Children's Museum ≈ $100 (${chicagoHolidayWording().glance}) · Day 2 Lincoln Park Zoo, free · Day 3 Shedd, check live.`]
  },
  "things-to-do/san-antonio-with-kids.html": {
    lead: "13 San Antonio picks for kids, compared by role, time, cost, area and heat or rain fit.",
    free: [["Hemisfair and Yanaguana Garden", "Hemisfair and Yanaguana Garden"], ["the Japanese Tea Garden", "Japanese Tea Garden"], ["the Missions", "San Antonio Missions"], ["the Alamo church (reserve; extras are paid)", "The Alamo"]]
,
    checkNote: "the table gives each one's family-of-4 cost"
  },
  "things-to-do/chicago-with-teens.html": {
    beforePhoto: true,
    lead: "9 picks compared by family cost, time, area and age rules.",
    free: [["a walk on the Lakefront Trail (parts may be closed for repairs)", "Lakefront Trail"]],
    figures: {
      title: "Family of 4 (2 adults, 2 teens 14‑17), estimate",
      items: [["≈ $84", "Downtown skating, rental skates"], ["≈ $104", "Griffin science museum"], ["≈ $112", "45‑minute boat tour, heated cabin"]],
      basis: "Prices read Dec 17, 2026 (Art Institute: Nov 1). The Griffin price is from travel guides."
    },
    cost: ["Two winter days, ≈ $304:", "Art Institute and skating, then the Griffin museum and a lakefront walk. Rides, food and fees extra."],
    under3: ["Teen curfew:", "10 p.m. for ages 12 to 17 out without an adult. In Millennium Park it starts at 6 p.m., Thursday to Sunday."],
    checkNote: "costs for 4 are in the list below"
  },
  "things-to-do/las-vegas-with-kids.html": {
    beforePhoto: true,
    lead: "12 picks compared by family cost, time, area and height or age rules.",
    free: [["the Flamingo Wildlife Habitat", "Flamingo Wildlife Habitat"], ["the Bellagio garden and fountains", "Bellagio garden and fountains"], ["entry to Pinball Hall of Fame", "Pinball Hall of Fame"]],
    figures: {
      title: "Family of 4 (2 adults, kids 6 and 10), estimate",
      items: [["$20", "a car at Red Rock Canyon, plus any booking fee"], ["$80", "DISCOVERY Children's Museum"], ["≈ $110", "Shark Reef Aquarium"]],
      basis: "Prices read Dec 9-16, 2026; Shark Reef's is from Vegas.com."
    },
    cost: ["Three easy days, ≈ $190 in tickets:", `flamingos and the Bellagio (free), DISCOVERY, then Shark Reef. Parking, food, hotel extra.${lasVegasHolidayWording().glance}`],
    under3: ["With kids 2 and 4:", "the same three days are ≈ $140."],
    freeNote: "Also free: the Fremont Street light show, and circus acts Fri-Mon at Circus Circus."
  },
  "things-to-do/las-vegas-with-teens.html": {
    beforePhoto: true,
    lead: "10 picks compared by family cost, time, area and height or age rules.",
    free: [["the Bellagio Conservatory and fountains", "Bellagio Conservatory and fountains"], ["Pinball Hall of Fame entry (games are pay per play)", "Pinball Hall of Fame"]],
    figures: {
      title: "Family of 4 (2 adults, 2 teens), estimate",
      items: [["$20", "a car at Red Rock Canyon, plus any booking fee"], ["≈ $103", "Big Apple Coaster, one ride each"], ["≈ $180+", "Omega Mart (walk-through art), plus any fees"]],
      basis: "Prices read Dec 9-16, 2026; the coaster price is from Travelocity."
    },
    cost: ["Two easy days, from ≈ $186:", "Bellagio, Pinball, the coaster, Red Rock and the Neon Museum (2027 price). Games, fees, food, car extra."],
    under3: ["Teen curfew:", "on the Strip, under-18s need a parent or guardian with them from 10 p.m., from 9 p.m. Fri, Sat and legal holidays, and from 6 p.m. New Year's Eve."],
    checkNote: "costs for 4 are in the table"
  },
  "things-to-do/new-york-city-with-kids.html": {
    bullets: true,
    lead: "12 New York City picks for kids, compared by cost, age, time and rain fit.",
    free: [["Central Park", "Central Park"], ["the Staten Island Ferry", "Staten Island Ferry"], ["Brooklyn Bridge Park", "Brooklyn Bridge Park"], ["the High Line", "High Line"]],
    cost: ["3 days, family of 4 (kids 4 and 8), estimate:", `≈ $218 in tickets: Children's Museum $68 online, Transit Museum $50, Bronx Zoo $100 (winter rate). Prices read Nov 2, 2026.${newYorkHolidayWording().glance}`],
    checkNote: "the table has family costs"
  },
  "things-to-do/new-york-city-with-teens.html": {
    beforePhoto: true,
    lead: "12 picks compared by family cost, time, area and adult rules.",
    free: [["the High Line", "High Line"], ["browsing Nintendo NEW YORK and Harry Potter New York", "Nintendo NEW YORK and Harry Potter New York stores"], ["the Brooklyn Bridge walk", "Brooklyn Bridge walk, DUMBO and the ferry back"]],
    figures: {
      title: "Family of 4 (2 adults, 2 teens 13‑16), estimate",
      items: [["≈ $20", "Brooklyn Bridge walk, ferry back"], ["≈ $60", "MoMA, teens 16 and under free"], ["≈ $152", "Intrepid Museum, submarine included"]],
      basis: "Prices read Dec 15-16, 2026."
    },
    cost: ["Two days, from ≈ $224:", "MoMA, the Brooklyn Bridge and ferry, the High Line, and Edge booked 14 days ahead. Subway, tax, fees, food extra."],
    under3: ["Adult needed:", "under 16 at SUMMIT, 14 and under at the Tenement Museum, under 13 at SPYGAMES, under 12 at Edge."],
    checkNote: "costs for 4 are in the table"
  },
  "things-to-do/san-diego-with-toddlers.html": {
    lead: "6 San Diego picks for toddlers, compared by cost, age fit, time, stroller, rain and nap fit.",
    freeNote: "Coronado beach: no ticket found; the ferry costs extra.",
    under3: ["Under 3:", "the zoo and Birch list child prices from 3, so check. If free for one under 3: zoo ≈ $224, Birch ≈ $100. Museum: kids 1+ pay."],
    free: [["Mission Bay", "Mission Bay"], ["Balboa Park outdoor space", "Balboa Park playground / gardens"]],
    cost: ["Family of 4 (2 adults, kids 3 and 5), estimate:", "3 days (Mission Bay, zoo, Children's Museum) ≈ $382; Birch instead of the zoo ≈ $220. Tax, fees, parking extra."],
    checkNote: "the table says what to check for each pick"
  },
  "things-to-do/san-diego-with-teens.html": {
    lead: "10 San Diego picks for teens, compared by cost, age fit, time, area and rain fit.",
    free: [["the La Jolla coast", "La Jolla Cove / coast"], ["Mission Bay beach time", "Mission Bay beach time"]],
    cost: ["Family of 4 (2 adults, 2 teens 13-16), estimate:", "zoo day ≈ $312, then a free La Jolla coast day; Birch Aquarium instead ≈ $140 online. Tax, fees, parking extra."],
    checkNote: "the table says what to check for each pick"
  },
  "things-to-do/san-antonio-with-teens.html": {
    lead: "10 San Antonio picks for teens, compared by cost, teen payoff, time, area and flexibility.",
    free: [["Mission San José", "Mission San Jose or one selected mission"], ["the Alamo church (exhibit paid)", "Alamo church and Ralston Family Collections Center"], ["browsing the Pearl", "Pearl and Museum Reach, one teen-chosen stop"], ["browsing Southtown and Blue Star", "Southtown and Blue Star, one selected gallery or food stop"]],
    cost: ["Family of 4 (2 adults, 2 teens 13-17), estimates:", "SeaWorld from $216 + Alamo exhibit $60 ≈ $276; Six Flags from $196. Read Nov 1, 2026; parking, taxes, fees extra."],
    checkNote: "the table lists what to check"
  }
};

const esc = (v) => String(v).replaceAll("&", "&amp;").replaceAll("<", "&lt;").replaceAll(">", "&gt;").replaceAll('"', "&quot;");
const list = (items) => items.length < 2 ? items.join("") : `${items.slice(0, -1).join(", ")} and ${items.at(-1)}`;

export function renderActivityGlance(glance, rows) {
  for (const [, row] of glance.free) {
    const found = rows.find((r) => r[0] === row);
    if (!found || !found.slice(1).some((cell) => /\bfree\b/i.test(cell))) throw new Error(`Glance free pick has no free row: ${row}`);
  }
  if (!glance.lead.startsWith(String(rows.length))) throw new Error(`Glance count does not match ${rows.length} rows`);
  const lines = [
    ...(glance.figures ? [] : [`<strong>At a glance:</strong> ${esc(glance.lead)}`]),
    `<strong>Free:</strong> ${esc(list(glance.free.map(([label]) => label)))}. ${glance.freeNote ? esc(glance.freeNote) : `The rest cost money${glance.alsoFree ? ` (${esc(glance.alsoFree.replace(/\.$/, ""))})` : ""}; ${esc(glance.checkNote || "each card says what to check before you buy")}.`}`,
    ...(glance.cost ? [`<strong>${esc(glance.cost[0])}</strong> ${esc(glance.cost[1])}`] : []),
    ...(glance.under3 ? [`<strong>${esc(glance.under3[0])}</strong> ${esc(glance.under3[1])}`] : [])
  ];
  const figures = glance.figures
    ? `        <p><strong>${esc(glance.figures.title)}</strong></p>\n        <ul class="glance-figures">\n${glance.figures.items.map(([n, label]) => `          <li><b>${esc(n)}</b> <span>${esc(label)}</span></li>`).join("\n")}\n        </ul>\n        <p class="glance-basis">${esc(glance.figures.basis)}</p>\n`
    : "";
  const body = glance.bullets
    ? `        <ul>\n${lines.map((line) => `          <li>${line}</li>`).join("\n")}\n        </ul>`
    : lines.map((line) => `        <p>${line}</p>`).join("\n");
  return `      <section class="container answer-box activity-glance" aria-label="At a glance">\n${figures}${body}\n      </section>`;
}
