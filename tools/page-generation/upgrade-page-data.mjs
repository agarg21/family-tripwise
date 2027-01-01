import { readFileSync } from "node:fs";
import { garfieldView } from "../garfield-admission.mjs";
import { chicagoHolidayWording } from "./chicago-winter-hours.mjs";
import { sanDiegoHolidayWording } from "./san-diego-winter-hours.mjs";
import { sanAntonioHolidayWording } from "./san-antonio-winter-hours.mjs";
import { lasVegasHolidayWording, springsPreserveOffer } from "./las-vegas-winter-hours.mjs";
import { newYorkHolidayWording } from "./new-york-city-winter-hours.mjs";

const garfieldAdmission = garfieldView();
const chicagoHoliday = chicagoHolidayWording();
const sanDiegoHoliday = sanDiegoHolidayWording();
const sanAntonioHoliday = sanAntonioHolidayWording();
const newYorkHoliday = newYorkHolidayWording();
const lasVegasHoliday = lasVegasHolidayWording();
const nycTeenAdultRules = "SUMMIT: under 16 must stay with an adult the whole visit. Tenement Museum: ages 14 and under need an adult. SPYGAMES: under 13 play with an adult, and under 18 need an adult to sign the waiver. Edge: under 12 need an adult with a ticket.";

const teenAccess = JSON.parse(readFileSync(new URL("../../docs/research/las-vegas-teen-access-2026-10-09.json", import.meta.url), "utf8"));

export const activityPages = {
  "things-to-do/san-diego-with-kids.html": {
    title: "Things to Do in San Diego With Kids: Age, Stroller, Rain and Nap Guide",
    seoTitle: "Things to Do in San Diego With Kids: 12 Picks by Age", // R1 step 2: <title> ≤60 chars; H1 keeps title
    description:
      "Plan things to do in San Diego with kids by age, stroller difficulty, rainy-day backup, nap-friendliness, parking, timing, and nearby pairings.",
    city: "San Diego",
    baseReplacements: [
      ["<p><strong>Last updated:</strong> July 28, 2026</p>", "<p><strong>Ticket prices checked:</strong> December 4, 2026 (zoo and Safari Park December 1; SeaWorld November 15)<br><strong>Venue facts checked:</strong> November 15, 2026 (Children's Museum December 17)</p>"],
      ["<img src=\"../images/san-diego-zoo.webp\" alt=\"A red panda at the San Diego Zoo.\"", "<img src=\"../images/san-diego-zoo.webp\" style=\"object-position:50% 35%\" alt=\"A red panda at the San Diego Zoo.\""],
      ["<p>Build around beach mornings, the zoo, Balboa Park, La Jolla, and realistic driving windows between naps, meals, and pool time.</p>", "<p>Family of 4 (2 adults, kids 4 and 8), tickets only, parking usually extra: beaches free · Birch Aquarium ≈ $130 online · Zoo ≈ $272&#8209;292. <a href=\"#san-diego-logistics-index-title\">All 12 costs</a></p>"]
    ],
    quick: [
      ["Best overall", "San Diego Zoo", "Best single anchor for most ages if you start early and avoid trying to see every zone."],
      ["Best for toddlers", "Mission Bay beach morning", "Calmer water, flexible timing, and easy bail-out if naps win."],
      ["Best for teens", "La Jolla Cove or Belmont Park", "Choose coast and scenery or rides and boardwalk energy instead of a younger-child museum day."],
      ["Best rainy-day option", "Fleet, The New Children's Museum, or Birch Aquarium", "Choose by child age and location, then check the selected venue's current hours and closure notices."],
      ["Best full paid day", "SeaWorld, LEGOLAND, or Safari Park", "Pick one based on child interest and geography; none is a sensible add-on to another major anchor."],
      ["Best free/low-cost", "Mission Bay, La Jolla coast, or Coronado waterfront", "Parking or ferry cost is the main friction; keep the rest of the day light."]
    ],
    personaRoutes: [
      [
        "First-time family",
        "Use this page to pick one signature anchor, then move to the itinerary page so zoo, Balboa Park, bay, La Jolla, meals, and rest windows do not become a cross-city sprint.",
        [
          ["../family-itinerary/san-diego-with-kids.html", "Build the San Diego family itinerary"]
        ]
      ],
      [
        "Toddler, nap, or stroller-sensitive family",
        "Use the toddler guide when short sessions, exits, hotel reset time, stroller handling, bathrooms, and snack timing matter more than seeing the longest attraction list.",
        [
          ["./san-diego-with-toddlers.html", "Open San Diego with toddlers"]
        ]
      ],
      [
        "Teen or tween family",
        "Use the teen guide when the trip needs more coastline, food, independent-feeling stops, and fewer playground-style decisions.",
        [
          ["./san-diego-with-teens.html", "Open San Diego with teens"]
        ]
      ],
      [
        "Lodging-led planner",
        "If hotel pool, beach access, parking, room setup, or midday returns will decide the trip, choose the stay base and hotel shortlist before locking the activity order.",
        [
          ["../where-to-stay/san-diego-with-kids.html", "Compare stay areas"],
          ["../where-to-stay/san-diego-family-hotels.html", "Compare family hotels"]
        ]
      ],
      [
        "Rainy, free, or budget planner",
        "Use official source pages before planning around a discount or weather backup. Treat October Kids Free and museum offers as date-specific checks, not evergreen guarantees.",
        [
          ["https://www.sandiego.org/c/kids-free", "Check Kids Free San Diego"],
          ["https://sandiegomuseumcouncil.org/specials/kidsfree/", "Check Museum Council offers"]
        ]
      ]
    ],
    officialChecks: [
      [
        "Rainy-day backup",
        "Start with Birch Aquarium or one Balboa Park museum, then verify current hours, timed-entry rules, parking, and whether the exhibit mix fits your child before promising it.",
        [
          ["https://aquarium.ucsd.edu/plan-your-visit", "Birch Aquarium plan your visit"],
          ["https://balboapark.org/", "Balboa Park visitor info"]
        ]
      ],
      [
        "Free or lower-cost day",
        "Mission Bay, Balboa Park outdoor time, ferry/waterfront walks, and La Jolla coast can keep ticket costs low, but parking, meals, and transport still decide the real day cost.",
        [
          ["https://www.sandiego.org/c/kids-free", "San Diego Tourism Authority Kids Free"],
          ["https://sandiegomuseumcouncil.org/specials/kidsfree/", "San Diego Museum Council Kids Free"]
        ]
      ],
      [
        "Water, beach, and bay check",
        "Before making a bay or beach stop the family reset plan, check current beach and bay status plus weather, tides, parking, shade, and restrooms for the exact spot.",
        [
          ["https://www.sandiegocounty.gov/content/sdc/deh/lwqd/beachandbay.html", "County beach and bay status"]
        ]
      ]
    ],
    clusterLinks: [
      ["San Diego toddler guide", "Use this when naps, short sessions, stroller handling, bathrooms, and easy exits are the binding constraint.", "./san-diego-with-toddlers.html", "Open San Diego with toddlers"],
      ["San Diego teen guide", "Use this when older kids need coast, food, adventure options, and less toddler-paced structure.", "./san-diego-with-teens.html", "Open San Diego with teens"],
      ["San Diego stay areas", "Use this before finalizing activities if the hotel base, parking, beach route, pool, or midday reset drives the trip.", "../where-to-stay/san-diego-with-kids.html", "Open where to stay in San Diego with kids"],
      ["San Diego family hotels", "Use this when exact room setup, pool value, breakfast, kitchen, and rough nightly range matter before activity order.", "../where-to-stay/san-diego-family-hotels.html", "Open San Diego family hotels"],
      ["San Diego family itinerary", "Use this after choosing anchors to sequence 1-day, 2-day, toddler, teen, and rainy-day plans without overpacking.", "../family-itinerary/san-diego-with-kids.html", "Open the San Diego family itinerary"],
      ["LEGOLAND passes", "Going to LEGOLAND California more than once? Compare what passes cost a family of 4 against day tickets.", "../deals/legoland-passes.html", "Open LEGOLAND pass prices for a family of 4"],
      ["How claims are handled", "Review the methodology page for source policy, human-review boundaries, and model-derived planning notes.", "../about.html", "Read the methodology"]
    ],
    logisticsIndex: [
      {
        name: "San Diego Zoo",
        area: "Balboa Park",
        setting: "Mostly outdoor",
        timeEstimate: "4-6 hours",
        costEstimate: "High paid day",
        familyCost: "≈ $292 any day",
        priceDetail: "≈ $272 on online Value Days ($73 / $63); 1-Day Pass $78 ages 12+, $68 ages 3-11; parking extra",
        priceChecked: "2026-12-01",
        priceUrl: "https://zoo.sandiegozoo.org/tickets",
        currentCheck: "Ticket, dated hours, parking, and accessibility map",
        weatherRole: "Outdoor anchor; limited weather backup",
        transportPrompt: "Parking $16 a car a day, or take Route 7 or Rapid 215 from your base.",
        evidenceNote: "Official venue facts; Family Tripwise planning estimates",
        unknowns: "Crowds, queues, and exact family pace",
        checked: "2026-11-15",
        officialUrl: "https://zoo.sandiegozoo.org/plan-your-visit"
      },
      {
        name: "Mission Bay beach morning",
        area: "Mission Bay",
        setting: "Outdoor beach and park",
        timeEstimate: "2-3 hours",
        costEstimate: "Free or low cost",
        familyCost: "Free entry",
        priceDetail: "No entry fee listed; parking, food and rentals not priced",
        priceChecked: "2026-11-15",
        priceUrl: "https://www.sandiego.gov/park-and-recreation/parks/regional/missionbay",
        currentCheck: "Restrooms and showers listed; check County beach and bay status for your stop",
        weatherRole: "Weather and water dependent",
        transportPrompt: "Choose the exact swim or play area before comparing parking.",
        evidenceNote: "Official city facts; Family Tripwise planning estimates",
        unknowns: "Water conditions, parking fill, shade, and restroom availability",
        checked: "2026-11-15",
        officialUrl: "https://www.sandiego.gov/park-and-recreation/parks/regional/missionbay"
      },
      {
        name: "Balboa Park museums",
        area: "Balboa Park",
        setting: "Public park plus indoor museums",
        timeEstimate: "2-4 hours",
        costEstimate: "Free park; museum costs vary",
        familyCost: "Park free",
        priceDetail: "No park admission fee; museum tickets vary; Fleet Science Center ≈ $110 (its row below)",
        priceChecked: "2026-11-15",
        priceUrl: "https://balboapark.org/balboa-park-faqs/",
        currentCheck: "Choose a museum, then check its hours and tickets",
        weatherRole: "Strong indoor backup after selecting a museum",
        transportPrompt: "Balboa Park lots are free from Jan 1, 2027 (City of San Diego, read Dec 31); the zoo's own lot is $16 a car. Museum hours vary.",
        evidenceNote: "Official park facts; Family Tripwise planning estimates",
        unknowns: "Chosen museum, exhibit fit, ticket rules, and parking",
        checked: "2026-11-15",
        officialUrl: "https://balboapark.org/balboa-park-faqs/"
      },
      {
        name: "Birch Aquarium",
        area: "La Jolla",
        setting: "Mostly indoor with outdoor terrace",
        timeEstimate: "1.5-2 hours",
        costEstimate: "Mid paid",
        familyCost: "≈ $130 online",
        priceDetail: "$34.95 ages 13+, $29.95 ages 3-12 online ($39.95 / $34.95 at the door), some dates cheaper; 3 hours free parking",
        priceChecked: "2026-12-04",
        priceUrl: "https://aquarium.ucsd.edu/plan-your-visit",
        currentCheck: "Opens 9 a.m.; closed Thanksgiving, Christmas and New Year's Day; last entry 1 hour before closing",
        weatherRole: "Good partial weather backup",
        transportPrompt: "Limited free three-hour parking; compare transit from your base.",
        evidenceNote: "Official venue facts; Family Tripwise planning estimates",
        unknowns: "Ticket inventory, parking capacity, and exhibit fit",
        checked: "2026-11-15",
        officialUrl: "https://aquarium.ucsd.edu/plan-your-visit"
      },
      {
        name: "La Jolla Cove",
        area: "La Jolla",
        setting: "Outdoor coast",
        timeEstimate: "2-4 hours",
        costEstimate: "Free or low cost",
        familyCost: "Free entry",
        priceDetail: "No entry fee listed; parking and food not priced",
        priceChecked: "2026-11-15",
        priceUrl: "https://www.sandiego.gov/lifeguards/beaches/cove",
        currentCheck: "Lifeguard station, restrooms and showers listed; check current surf and water status",
        weatherRole: "Weather and ocean dependent",
        transportPrompt: "Choose the exact coast segment; parking availability varies.",
        evidenceNote: "Official city facts; Family Tripwise planning estimates",
        unknowns: "Parking, crowds, water conditions, and walking conditions",
        checked: "2026-11-15",
        officialUrl: "https://www.sandiego.gov/lifeguards/beaches/cove"
      },
      {
        name: "Coronado ferry/waterfront",
        area: "Downtown and Coronado",
        setting: "Ferry plus outdoor waterfront",
        timeEstimate: "2-3 hours",
        costEstimate: "Low to mid paid",
        familyCost: "From ≈ $72 round trip",
        priceDetail: "One way from $9 a person (no child fare shown), 4 people each way",
        priceChecked: "2026-12-04",
        priceUrl: "https://www.flagshipsd.com/cruises/flagship-ferry",
        currentCheck: "Coronado boats every 30 min (Convention Center) or 60 min (Broadway Pier), about 15 min crossing; capacity limits",
        weatherRole: "Weather and operations dependent",
        transportPrompt: "Choose downtown and return terminals before routing the day.",
        evidenceNote: "Official operator facts; Family Tripwise planning estimates",
        unknowns: "Capacity, wait, return timing, and weather disruption",
        checked: "2026-11-15",
        officialUrl: "https://www.flagshipsd.com/cruises/flagship-ferry"
      },
      {
        name: "SeaWorld San Diego",
        area: "Mission Bay",
        setting: "Mixed outdoor and indoor",
        timeEstimate: "Full day",
        costEstimate: "High paid day",
        familyCost: "From ≈ $240",
        priceDetail: "Single-Day Ticket from $59.99 a person online (ages 3+), cheapest dates; parking, tax and service fees extra",
        priceChecked: "2026-11-15",
        priceUrl: "https://seaworld.com/san-diego/tickets/special-offers/",
        currentCheck: "Check dated hours, ride closures and height rules",
        weatherRole: "Mostly outdoor day with limited indoor backup",
        transportPrompt: "Check parking and use the official map or app for the day.",
        evidenceNote: "Official venue facts; Family Tripwise planning estimates",
        unknowns: "Queues, showtimes, ride availability, and height splits",
        checked: "2026-11-15",
        officialUrl: "https://seaworld.com/san-diego/park-info/"
      },
      {
        name: "LEGOLAND California",
        area: "Carlsbad",
        setting: "Mostly outdoor",
        timeEstimate: "Full day",
        costEstimate: "High paid day",
        familyCost: "From ≈ $276",
        priceDetail: "1-day ticket from $69 a person online (no child price listed); parking extra",
        priceChecked: "2026-12-04",
        priceUrl: "https://california-support.legoland.com/hc/en-us/articles/27043331841693-How-much-is-an-admission-ticket-to-LEGOLAND-California",
        currentCheck: "Check ticket, dated hours, closures, and height rules",
        weatherRole: "Weather dependent; Water Park weekends only in fall, closed in winter",
        transportPrompt: "Treat Carlsbad as its own day and check parking before leaving.",
        evidenceNote: "Official venue facts; Family Tripwise planning estimates",
        unknowns: "Closures, waits, height splits, and water-park availability",
        checked: "2026-11-15",
        officialUrl: "https://www.legoland.com/california/plan-your-visit/planning-tools/opening-hours/"
      },
      {
        name: "San Diego Zoo Safari Park",
        area: "Escondido",
        setting: "Outdoor wildlife park",
        timeEstimate: "Full day",
        costEstimate: "High paid day",
        familyCost: "≈ $292 any day",
        priceDetail: "≈ $272 on online Value Days ($73 / $63); 1-Day Pass $78 ages 12+, $68 ages 3-11; optional safaris extra",
        priceChecked: "2026-12-01",
        priceUrl: "https://sdzsafaripark.org/tickets",
        currentCheck: "Check ticket, dated hours, parking, map, and optional safaris",
        weatherRole: "Heat and weather dependent",
        transportPrompt: "Parking $20 a car a day; plan the Escondido drive and steep grades.",
        evidenceNote: "Official venue facts; Family Tripwise planning estimates",
        unknowns: "Heat, waits, optional-safari availability, and family pace",
        checked: "2026-11-15",
        officialUrl: "https://sdzsafaripark.org/plan-your-visit"
      },
      {
        name: "The New Children's Museum",
        area: "Downtown",
        setting: "Indoor",
        timeEstimate: "2-3 hours",
        costEstimate: "Mid paid",
        familyCost: "≈ $90",
        priceDetail: `$25 adults 18+, $20 children 1+, under 1 free; ${sanDiegoHoliday.museum}`,
        priceChecked: "2026-12-17",
        priceUrl: "https://thinkplaycreate.org/visit/",
        currentCheck: "Open 9 a.m. to 4 p.m.; check the calendar for closed days",
        weatherRole: "Strong weather backup",
        transportPrompt: "Museum garage $20 a car, open until 4:15 p.m., or transit.",
        evidenceNote: "Official venue facts; Family Tripwise planning estimates",
        unknowns: "Open-day changes, events, crowds, and age fit",
        checked: "2026-11-15",
        officialUrl: "https://thinkplaycreate.org/visit/"
      },
      {
        name: "Fleet Science Center",
        area: "Balboa Park",
        setting: "Indoor",
        timeEstimate: "2-4 hours",
        costEstimate: "Mid paid",
        familyCost: "≈ $110",
        priceDetail: "$29.95 ages 13+, $24.95 ages 3-12, 2 and under free; one dome film included",
        priceChecked: "2026-12-04",
        priceUrl: "https://www.fleetscience.org/hours-admission",
        currentCheck: "Daily 10 a.m. to 5 p.m.; closed Thanksgiving and Christmas; accessibility morning 3rd Saturday 9-10 a.m.",
        weatherRole: "Strong weather backup",
        transportPrompt: "Allow time from Balboa Park parking or transit to a timed film.",
        evidenceNote: "Official venue facts; Family Tripwise planning estimates",
        unknowns: "Film schedule, crowds, and exhibit fit",
        checked: "2026-11-15",
        officialUrl: "https://www.fleetscience.org/hours-admission"
      },
      {
        name: "Belmont Park",
        area: "Mission Beach",
        setting: "Mixed outdoor and indoor",
        timeEstimate: "2-4 hours",
        costEstimate: "Mid to high, depending on rides",
        familyCost: "Check live",
        priceDetail: "No ride prices on the official tickets page; set a ride budget first",
        priceChecked: "2026-12-04",
        priceUrl: "https://www.belmontpark.com/tickets-reservation",
        currentCheck: "Hours page (undated) lists Thanksgiving 11 a.m. to 6 p.m., closed Christmas Day; some rides listed closed all day",
        weatherRole: "Weather dependent with some indoor options",
        transportPrompt: "Plan for Mission Beach parking and set a ride or spending limit.",
        evidenceNote: "Official venue facts; Family Tripwise planning estimates",
        unknowns: "Ride hours, height splits, parking, crowds, and total spend",
        checked: "2026-11-15",
        officialUrl: "https://www.belmontpark.com/park-hours"
      }
    ],
    details: [
      ["SeaWorld San Diego", "Families can combine animals, presentations, and rides without changing locations.", "Best when preschoolers through teens share at least one interest.", "Height splits, show timing, heat, lines, and a high total cost can fragment the day.", "Choose the family's top two priorities before arrival and use the official app for current schedules.", "Food and family restrooms are inside; check outside-food and stroller policies before packing.", "Check dated hours, closures, height rules, and ticket terms.", "Pair only with a Mission Bay or hotel reset."],
      ["LEGOLAND California", "The park has unusually strong focus for LEGO-loving younger children.", "Best for toddlers through elementary-age kids; older siblings need ride-interest checks.", "Carlsbad travel, height splits, seasonal Water Park hours, and trying to return to central San Diego afterward.", "Treat it as a North County day and arrive near opening.", "Use the park app and plan one calm meal window before the afternoon dip.", "Check dated hours, temporary closures, height rules, parking, and ticket terms.", "Pair with a North County hotel or an early dinner, not a central-city attraction."],
      ["San Diego Zoo Safari Park", "Families get a larger-scale wildlife setting that feels different from the city zoo.", "Best for preschoolers through teens who tolerate a large outdoor day.", "Escondido travel, heat, parking, and the park's large footprint.", "Choose Safari Park or Zoo for the trip unless the family genuinely wants two full wildlife days.", "Use the official map to place meals, shade, and rest around the must-see animals.", "Check current hours, parking, heat, optional safari costs, and attraction schedules.", "Pair with an early meal and rest, not another ticketed anchor."],
      ["The New Children's Museum", "Hands-on installations give younger children a real Downtown indoor anchor.", "Best for toddlers through early elementary kids.", "It may skew young for tweens and teens, and its weekly hours or event closures can change.", "Use it for two or three hours rather than filling an entire family day.", "Plan lunch nearby and verify Waterfront Park conditions before relying on the outdoor pairing.", "Check current hours, closure notices, admission, events, and the museum calendar.", "Pair with Waterfront Park, Seaport Village, or a hotel reset."],
      ["Fleet Science Center", "Interactive exhibits and a dome-theater film create a useful science and weather-backup choice.", "Best for preschoolers through tweens, with exhibit fit varying by age.", "Museum overlap, film timing, and trying to add too many Balboa Park stops.", "Choose the film and one or two exhibit priorities before entering.", "The official page lists an on-site cafe; confirm its current hours if it anchors the meal plan.", "Check current admission, film schedule, and accessibility-morning dates.", "Pair with one garden, playground, or short Balboa Park walk."],
      ["Belmont Park", "Families can choose a few rides, food, and beach time without committing to a full theme-park day.", "Best for elementary kids, tweens, and teens after checking ride heights.", "Crowds, noise, ride-by-ride cost, height splits, and Mission Beach parking.", "Set a ride or spending limit before arrival and keep the beach portion optional.", "Food is available in the park; verify restrooms and beach conditions for the exact plan.", "Check current ride hours, ticket options, closures, and height rules.", "Pair with Mission Bay or a short beach walk, not another major paid attraction."]
    ],
    compactDetails: true,
    comparisonNote: "Dollar prices: official, read December 4, 2026 (Children's Museum December 17; zoo and Safari Park December 1; SeaWorld November 15). Venue facts checked November 15, 2026. Setting, time, weather and transport labels are Family Tripwise planning estimates.",
    logisticsCostNote: "Family of 4 estimate (2 adults, 2 kids aged 4 and 8; official prices): tickets only, so tax, fees, parking and food are extra.",
    detailsEyebrow: "Extra planning",
    detailsTitle: "What changes when you choose a major paid or day-trip option",
    detailsNote: "The logistics index covers all 12 choices. These six additions need extra planning because of geography, height splits, operating schedules, or a larger time and ticket commitment.",
    plans: {
      "1-day plan": "Start at the zoo when it opens, stick to a few zones, eat nearby, rest after lunch, then choose Mission Bay or a hotel pool instead of crossing to La Jolla.",
      "2-day plan": "Day 1: Zoo plus a short Balboa Park stop. Day 2: Birch Aquarium and La Jolla for older kids, or Mission Bay plus The New Children's Museum for younger kids.",
      "Rainy-day plan": "Use Fleet, The New Children's Museum, Birch Aquarium, or one Balboa Park museum as the anchor, chosen by age and hotel location.",
      "Big-ticket day": "Choose SeaWorld, LEGOLAND, or Safari Park as the only major anchor. Protect the evening and avoid promising a second paid attraction.",
      "Teen-friendly plan": "Choose La Jolla coast or Belmont Park, add one food stop, then use Coronado or the waterfront only if the route stays simple."
    },
    faqs: [
      ["What is the best thing to do in San Diego with kids?", "For most families, the San Diego Zoo is the best single anchor activity, but Mission Bay is easier for toddlers and La Jolla is better for teens."],
      ["How many days do families need in San Diego?", "Three days is enough for a zoo day, a beach or bay day, and a La Jolla or Coronado day without rushing."]
    ]
  },
  "things-to-do/san-antonio-with-kids.html": {
    heroPhoto: "san-antonio-tea-garden",
    frontComparison: true,
    title: "Things to Do in San Antonio With Kids: 13 Picks by Trip Style",
    seoTitle: "Things to Do in San Antonio With Kids: 13 Picks and Costs", // R1 step 2: <title> ≤60 chars; H1 keeps title
    description:
      "Compare 13 things to do in San Antonio with kids by age, heat and indoor fit, budget, time, area, and trip style, with current official-source checks.",
    city: "San Antonio",
    removeBaseActivitySiblingBand: true,
    supportCardClass: "detail-card",
    hidePlans: true,
    baseReplacements: [
      ["<h1>Things to do in San Antonio with kids</h1>", "<h1>Things to Do in San Antonio With Kids: 13 Picks by Trip Style</h1>"],
      ["<p>Use the River Walk, Alamo, museums, theme parks, and Pearl District without underestimating heat, walking time, or nap breaks.</p>", "<p>One anchor a day. Family of 4 (2 adults, kids 4 and 8), tickets-only estimate: Hemisfair and the Missions free · DoSeum ≈ $72 ($92 on peak days from Jan 2) · SeaWorld from ≈ $216.</p>"],
      ["<p><strong>Last updated:</strong> July 5, 2026</p>", "<p><strong>Last updated:</strong> December 31, 2026 <span aria-hidden=\"true\">·</span> <strong>Ticket prices checked:</strong> November 1, 2026 (zoo December 15; DoSeum December 31; Witte and Botanical Garden November 15)</p>"],
      ["Family Tripwise compares official attraction and hotel information, family logistics, search-intent research, and practical planning tradeoffs like age fit, stroller friction, weather backup, nap timing, walking distance, and lodging base.", "Family Tripwise compares official attraction and city pages for age fit, heat or rain backup, cost, time and location."],
      ["<div><dt>Best toddler ideas</dt><dd>The DoSeum, San Antonio Zoo</dd></div>", "<div><dt>Younger-child day</dt><dd>The DoSeum, Hemisfair, or the zoo</dd></div>"],
      ["<div><dt>Best teen ideas</dt><dd>Natural Bridge Caverns, Six Flags Fiesta Texas</dd></div>", "<div><dt>Older-kid day</dt><dd>Caverns, missions, or one theme park</dd></div>"],
      ['<img src="https://commons.wikimedia.org/wiki/Special:Redirect/file/The%20San%20Antonio%20River%20Walk.jpg" alt="The San Antonio River Walk with paths and restaurants along the water." loading="eager" decoding="async">', '<img src="https://commons.wikimedia.org/wiki/Special:Redirect/file/The%20San%20Antonio%20River%20Walk.jpg?width=1200" alt="The San Antonio River Walk with paths and restaurants along the water." width="1280" height="960" loading="eager" decoding="async" fetchpriority="high">'],
    ],
    activityFilterTitle: "Filter 13 San Antonio choices by family need",
    activityFilters: [
      ["all", "All"],
      ["younger", "Younger-child anchors"],
      ["short", "Short / flexible"],
      ["teen", "Older-kid payoff"],
      ["indoor", "Indoor / heat"],
      ["budget", "Free / low cost"],
      ["theme-park", "Theme park"],
    ],
    activityCards: [
      {
        name: "The Alamo",
        tags: ["school-age", "budget", "short"],
        age: "School-age through teen",
        time: "45-90 min",
        cost: "Free church; paid extras",
        area: "Downtown",
        stroller: "Experience-specific",
        rain: "Partial",
        nap: "Exit-flexible",
        summary: "Use the free reserved church visit or a paid experience for concise city context, not as a universal half-day.",
      },
      {
        name: "GO RIO narrated cruise",
        tags: ["school-age", "short"],
        age: "Preschool through teen",
        time: "35 min plus wait",
        cost: "Paid",
        area: "Downtown River Walk",
        stroller: "Boarding-specific",
        rain: "Weather-dependent",
        nap: "Fixed once aboard",
        summary: "A seated 35-minute city orientation; boarding, weather, and the wait still need a current check.",
      },
      {
        name: "The DoSeum",
        tags: ["younger", "school-age", "indoor"],
        age: "Baby through early elementary",
        time: "2-4 hrs",
        cost: "Paid",
        area: "Broadway",
        stroller: "Check exact need",
        rain: "Strong indoor option",
        nap: "Easy exit",
        summary: "The clearest hands-on younger-child anchor, with indoor exhibits, outdoor play and a Calm Corner. Closed Tuesdays; parking free.",
      },
      {
        name: "Hemisfair and Yanaguana Garden",
        tags: ["younger", "school-age", "budget", "short"],
        age: "Toddler through elementary",
        time: "45 min-2 hrs",
        cost: "Free public park",
        area: "Downtown",
        stroller: "Path-specific",
        rain: "Outdoor",
        nap: "Easy exit",
        summary: "Use this free play-and-reset stop between Downtown commitments, subject to weather and current park notices.",
      },
      {
        name: "San Antonio Zoo",
        tags: ["younger", "school-age"],
        age: "Toddler through tween",
        time: "3-5 hrs",
        cost: "Paid",
        area: "Brackenridge Park",
        stroller: "Check route and rentals",
        rain: "Mostly outdoor",
        nap: "Large-site exit",
        summary: "A substantial animal day with free garage parking; start with a few priorities and treat add-ons separately.",
      },
      {
        name: "Witte Museum",
        tags: ["younger", "school-age", "teen", "indoor"],
        age: "Preschool through teen",
        time: "2-4 hrs",
        cost: "Paid",
        area: "Brackenridge Park",
        stroller: "Venue guidance available",
        rain: "Strong indoor option",
        nap: "Easy exit",
        summary: "Choose this for Texas nature, science, and culture when the family wants a broader museum than a play space.",
      },
      {
        name: "Japanese Tea Garden",
        tags: ["school-age", "budget", "short"],
        age: "All ages",
        time: "30-75 min",
        cost: "Free",
        area: "Brackenridge Park",
        stroller: "Route-specific",
        rain: "Outdoor",
        nap: "Easy exit",
        summary: "A short, free garden stop that works best as a Brackenridge pairing, not a reason to cross the city alone.",
      },
      {
        name: "San Antonio Missions",
        tags: ["school-age", "teen", "budget"],
        age: "School-age through teen",
        time: "1.5-4 hrs",
        cost: "Free",
        area: "South Side",
        stroller: "Site-specific",
        rain: "Mostly outdoor",
        nap: "Driving-dependent",
        summary: "Start at Mission San Jose for the visitor center and Junior Ranger context; do not assume all four sites share hours.",
      },
      {
        name: "San Antonio Botanical Garden",
        tags: ["younger", "school-age"],
        age: "Toddler through teen",
        time: "2-3 hrs",
        cost: "Paid",
        area: "Near Brackenridge",
        stroller: "Official access guidance",
        rain: "Mostly outdoor",
        nap: "Easy exit",
        summary: "A nature-led family block with a Family Adventure Garden; splash use, events, hours, and heat are date-specific.",
      },
      {
        name: "Morgan's Wonderland",
        tags: ["school-age", "theme-park"],
        age: "All ages; needs vary",
        time: "Half-full day",
        cost: "Paid; guests with special needs free",
        area: "Northeast",
        stroller: "Accessibility-led park",
        rain: "Mostly outdoor",
        nap: "Large-site exit",
        summary: "An inclusive theme park, closed for the season; reopens Feb 27, 2027 (park hours list read Dec 6, 2026).",
      },
      {
        name: "Natural Bridge Caverns",
        tags: ["school-age", "teen"],
        age: "School-age through teen",
        time: "2-5 hrs",
        cost: "Paid",
        area: "North of city",
        stroller: "Tour-specific",
        rain: "Product-specific",
        nap: "Fixed tour",
        summary: "Choose the exact cavern tour first; terrain, duration, above-ground add-ons, and drive time change the family day.",
      },
      {
        name: "Six Flags Fiesta Texas",
        tags: ["school-age", "teen", "theme-park"],
        age: "School-age through teen",
        time: "Full day",
        cost: "Paid",
        area: "Northwest",
        stroller: "Park-specific",
        rain: "Weather-sensitive",
        nap: "Large-site exit",
        summary: "A ride-led full day when height splits and thrill interests work across the family; check the dated calendar and closures.",
      },
      {
        name: "SeaWorld San Antonio",
        tags: ["younger", "school-age", "teen", "theme-park"],
        age: "Preschool through teen",
        time: "Full day",
        cost: "Paid",
        area: "West",
        stroller: "Park-specific",
        rain: "Weather-sensitive",
        nap: "Large-site exit",
        summary: "A full-day mix of animals, presentations, and rides; Aquatica requires a separate ticket choice and schedules vary.",
      },
    ],
    frontComparisonOrder: [0, 3, 1, 2, 4, 5, 6, 7],
    comparisonHeaders: ["Activity", "Best role", "Time block", "Family of 4 cost", "Area", "Heat / rain role", "Main friction", "Check now"],
    comparisonClass: "teen-comparison ds-table sa-kids-ds",
    comparisonCostNote: "Family of 4 estimate (2 adults, kids 4 and 8), tickets only: DoSeum ≈ $72 ($92 on its peak days from Jan 2), Witte ≈ $56, Six Flags from ≈ $196 or SeaWorld from ≈ $216 (kids at the adult price); parking, taxes and fees extra where charged.",
    compactDetails: true,
    comparisonNote: "Dollar prices are official prices read November 1, 2026 (zoo December 15; DoSeum December 31; Witte and Botanical Garden re-read November 15). Role, time, weather and friction labels are editorial estimates, not venue guarantees.",
    quickEyebrow: "Choose a trip shape",
    quickTitle: "Five useful ways to start",
    quickNote: "These are conditional starts, not universal rankings. Pick the route that matches the family's age mix, heat tolerance, budget, and main trip anchor.",
    quick: [
      ["First-time city icons", "Alamo plus GO RIO or Hemisfair", "Keep the history stop concise, then choose one seated cruise or free play reset rather than filling the whole day Downtown."],
      ["Younger child or high heat", "The DoSeum or Witte Museum", "Choose hands-on play or broader science and Texas context, then leave room for a real hotel or meal reset."],
      ["Theme-park trip", "Six Flags or SeaWorld (Morgan's is closed for the season)", "Choose one full-day commitment by ride and height fit, animal interest, and lodging base; check the dated calendar first."],
      ["Older kids and mixed ages", "Caverns, missions, Witte, or a theme park", "Let the older child choose the payoff, then check exact tour, ride, supervision, and sibling constraints."],
      ["Free or lower-cost day", "Missions, Hemisfair, Alamo church, or the Japanese Tea Garden", "Group one or two choices geographically; parking, meals, heat, and paid add-ons still affect the day."]
    ],
    rows: [
      ["The Alamo", "Concise first-visit context", "45-90 min", "Church free (reserve); exhibit ≈ $52 ($15 adult, $11 ages 12 and under)", "Downtown", "Mixed indoor/outdoor", "Reservation and interest span", "Free church reservation; open daily 9 a.m.-5:30 p.m., closed Christmas Day"],
      ["GO RIO narrated cruise", "Seated city orientation", "35 min plus wait", "Paid; no price on the official pages Nov 1; check live", "Downtown River Walk", "Weather-dependent", "Boarding, wait, fixed time aboard", "Daily 10 a.m.-10 p.m. most of the year, weather permitting; tickets not tied to a date or time"],
      ["The DoSeum", "Younger-child hands-on anchor", "2-4 hrs", "≈ $72 ($18 a person, ages 1+; under 1 free); ≈ $92 on peak days from Jan 2 ($23: school breaks, some Saturdays)", "Broadway", "Strong indoor option", `Crowds and age ceiling; ${sanAntonioHoliday.doseumTable}`, "Hours, sensory calendar; parking free"],
      ["Hemisfair and Yanaguana Garden", "Free play and reset", "45 min-2 hrs", "Free public park", "Downtown", "Outdoor", "Heat and current water/play conditions", "Open daily 5 a.m.-midnight; park notices and weather"],
      ["San Antonio Zoo", "Animal half or full day", "3-5 hrs", "≈ $108 to $142 ($30-$40 ages 12+, $24-$31 ages 3-11)", "Brackenridge Park", "Mostly outdoor", "Heat, scale, optional add-ons", "Hours and your date's price; select locals days are $8 a person; garage free in zoo hours"],
      ["Witte Museum", "Indoor nature, science, culture", "2-4 hrs", "≈ $56 ($17 adult, $11 ages 4-12; 3 and under free); special exhibits extra; parking free", "Brackenridge Park", "Strong indoor option", "Exhibit fit and special surcharges; café closed for renovation", `Hours, exhibitions; ${sanAntonioHoliday.witteTable}`],
      ["Japanese Tea Garden", "Free short garden pairing", "30-75 min", "Free", "Brackenridge Park", "Outdoor", "Heat and route-specific access", "Hours: the city page says both 7 a.m.-5 p.m. and dawn to dusk, so plan for 7 a.m.-5 p.m."],
      ["San Antonio Missions", "History and free Junior Ranger context", "1.5-4 hrs", "Free", "South Side", "Mostly outdoor", "Separate sites and unequal facility hours", "Park open 9 a.m.-5 p.m., grounds sunrise to sunset; closed Thanksgiving, Christmas, New Year's Day"],
      ["San Antonio Botanical Garden", "Nature and younger-child outdoor play", "2-3 hrs", "≈ $62 Mon-Thu, ≈ $74 Fri-Sun ($18/$22 adult, $13/$15 ages 3-13); parking free", "Near Brackenridge", "Mostly outdoor", "Heat, splash and event variability", "Hours seen Dec 17, 2026: 9 a.m.-4 p.m. (they change seasonally); closed Thanksgiving, Christmas, New Year's Day"],
      ["Morgan's Wonderland", "Inclusive theme-park day", "Half-full day", "Closed for the season (see Check now). When open: ≈ $100 ($30 adult, $20 ages 3-13; the page also shows unlabeled $28 and $22 prices, so check which applies); guests with special needs free", "Northeast", "Mostly outdoor", "Closed for the season", "Park hours list read Dec 6, 2026: closed Nov 2 to Feb 26, 2027; reopens Feb 27 (10 a.m.-5 p.m. that weekend); water park from Mar 6"],
      ["Natural Bridge Caverns", "Cave or adventure anchor", "2-5 hrs", "Paid; no tour price on the official page Nov 1; check live. Parking $10", "North of city", "Tour-specific", "Terrain, fixed tour, drive and add-ons", "Official site says a tour takes about 75 minutes but posts no times; check your tour live"],
      ["Six Flags Fiesta Texas", "Ride-led full day", "Full day", "From ≈ $196 ($49 a ticket online, kids at the adult price; no child price shown) plus taxes and a fee up to $9.99", "Northwest", "Weather-sensitive", "Height splits, heat, lines, closures", "Dated hours, rides, height rules"],
      ["SeaWorld San Antonio", "Animals, shows and rides", "Full day", "From ≈ $216 ($53.99 a ticket, ages 3+); parking, taxes and fees extra", "West", "Weather-sensitive", "Height splits, schedules, park-ticket choice", "Dated hours, accessibility, Aquatica terms"]
    ],
    detailsEyebrow: "High-friction choices",
    detailsTitle: "Six choices that need an extra check",
    detailsNote: "The comparison covers all 13. These six get extra space because reservations, weather, site scale, operating calendars, tour terrain, height splits, or accessibility needs can materially change the family plan.",
    details: [
      ["Downtown: Alamo and GO RIO", "Together they give first-time families history and a seated River Walk orientation.", "Use one or both only when the family's interest and weather support a Downtown block.", "The church needs a free reservation; the cruise has boarding, waiting, and weather constraints.", "Reserve the church if wanted, choose the cruise window near meals and energy, and keep a clear exit.", "Check Alamo options and GO RIO operations for the exact date.", "Keep the next commitment flexible if the wait or heat grows.", "Pair with Hemisfair or a meal, not another cross-city anchor."],
      ["San Antonio Zoo", "The zoo offers a broad animal day and publishes current happenings, maps, food, and ticket details.", "Choose it when animal interest justifies several mostly outdoor hours.", "Heat, scale, digital ticketing, food rules, and paid add-ons can expand the commitment.", "Pick priority areas first and decide before arrival whether any add-on matters.", "Check current hours, tickets, weather notices, map, and happenings.", "Stop before the visit becomes a completion exercise.", "Pair only with a short Brackenridge stop if energy remains."],
      ["Morgan's Wonderland", "The official park offers 25-plus rides, playscapes, and interactive elements with an accessibility-led mission. It is closed for the season: the official park hours list read Dec 6, 2026 shows it closed Nov 2 to Feb 26, 2027, reopening Feb 27.", "Choose it when it reopens and its inclusive park design and exact attractions fit the family's needs.", "The operating calendar, water-park season, ticket type, closures, and individual access requirements vary.", "Use the official calendar, map, policies, and access resources rather than assuming every attraction works identically.", "Check the dated calendar, scheduled closures, park choice, and exact access need.", "Treat the park as the day's anchor.", "Pair with a simple meal or lodging reset."],
      ["Natural Bridge Caverns", "The caverns create a distinct geology and adventure day beyond Downtown.", "Choose the exact cave tour by child comfort, mobility, duration, and interest.", "Terrain, stairs or walking, a fixed tour, the north-side drive, and optional above-ground activities change the plan.", "Book the tour first and treat every above-ground activity as optional.", "Check tour requirements, dated times, availability, policies, and weather impacts.", "Leave enough margin for the drive and fixed check-in.", "Pair with a low-key meal or evening."],
      ["Six Flags Fiesta Texas", "This is the strongest ride-led choice when coasters and family rides are the actual trip priority.", "Choose it only after checking the family's height and thrill-interest split.", "Heat, lines, ride closures, park hours, ticket terms, and a non-rider sibling can lower value.", "Use the current attraction list and height rules to identify a small shared priority set.", "Check dated hours, scheduled closures, ride rules, tickets, and weather.", "Treat it as a full-day commitment.", "Pair with a hotel reset, not another major attraction."],
      ["SeaWorld San Antonio", "Animals, presentations, family rides, and thrill rides can serve a wider age range in one park.", "Choose it when those interests overlap enough to justify a full day.", "Show and ride schedules, height splits, weather, add-ons, and SeaWorld-versus-Aquatica tickets add decisions.", "Separate must-see animals or presentations from optional rides before arrival.", "Check dated hours, ticket inclusions, schedules, ride rules, and accessibility guidance.", "Decide whether Aquatica is part of the ticket before arrival.", "Pair with lodging near the west-side plan or a quiet evening."]
    ],
    clusterTitle: "Move from the shortlist to the right San Antonio page",
    clusterLinks: [
      ["Where to stay in San Antonio", "Choose the lodging base before finalizing activities. Downtown, Broadway, the northwest theme-park area, and west-side plans create different heat, reset, parking, and driving patterns.", "../where-to-stay/san-antonio-with-kids.html", "Open where to stay in San Antonio with kids"],
      ["San Antonio family itinerary", "Turn one anchor, one flexible reset, meals, and a weather pivot into a realistic route instead of stacking this shortlist.", "../family-itinerary/san-antonio-with-kids.html", "Open the San Antonio family itinerary"],
      ["San Antonio with teens", "Use the teen guide when caverns, thrill rides, older-child food interests, and mixed-age tradeoffs matter more than younger-child play.", "./san-antonio-with-teens.html", "Open San Antonio with teens"]
    ],
    officialChecksEyebrow: "Before locking the day",
    officialChecksTitle: "Four current checks that can change the shortlist",
    officialChecks: [
      ["Downtown reservations and weather", "The Alamo Church is free but requires a reservation. GO RIO operates year-round weather permitting, and narrated tickets are not tied to a specific time. Check both before promising a combined block.", [["https://www.thealamo.org/visit", "The Alamo visit"], ["https://www.goriocruises.com/visitor-information/", "GO RIO visitor information"]]],
      ["Younger-child indoor choices", "The DoSeum and Witte publish different age roles, hours, admission, sensory or access resources, and current exhibits. Choose the institution first, then check its exact calendar.", [["https://www.thedoseum.org/plan-your-visit", "The DoSeum plan your visit"], ["https://www.wittemuseum.org/plan-your-visit/", "Witte Museum plan your visit"]]],
      ["Free and outdoor choices", "Hemisfair, the Japanese Tea Garden, and San Antonio Missions are durable lower-cost choices, but heat, park notices, facility hours, and the exact site still matter.", [["https://hemisfair.org/visit/", "Hemisfair visit"], ["https://www.sa.gov/Directory/Departments/Parks/Parks-Facilities/Buildings-Centers/Japanese-Tea-Garden", "City of San Antonio Japanese Tea Garden"], ["https://www.nps.gov/saan/planyourvisit/fees.htm", "San Antonio Missions fees (free)"]]],
      ["Full-day parks and caverns", "Morgan's, Natural Bridge Caverns, Six Flags, and SeaWorld all need a dated calendar plus exact ticket, attraction, height, weather, or accessibility checks. Pick one before choosing the lodging and route.", [["https://morganswonderland.org/plan-your-visit/", "Morgan's Wonderland plan your visit"], ["https://naturalbridgecaverns.com/", "Natural Bridge Caverns"], ["https://www.sixflags.com/fiestatexas", "Six Flags Fiesta Texas"], ["https://seaworld.com/san-antonio/park-info/", "SeaWorld San Antonio park information"]]]
    ],
    visibleFaqs: true,
    faqs: [
      ["What are the best things to do in San Antonio with kids?", "Choose by trip role rather than one universal ranking: the Alamo and GO RIO for first-visit context, The DoSeum for younger hands-on play, Witte for broader science and Texas history, the zoo for animals, missions for a free history day, or one theme park when it is the trip anchor."],
      ["What can families do for free in San Antonio?", "The San Antonio Missions, Hemisfair's public park, the Japanese Tea Garden, and the reserved Alamo Church visit are the clearest durable choices. Parking, meals, paid Alamo experiences, heat, and current facility hours can still change the day."],
      ["What is a useful indoor or heat-day activity in San Antonio with kids?", "The DoSeum is the strongest younger-child indoor anchor, while Witte Museum serves a wider school-age and mixed-age range. Neither is a universal fit, so check current exhibits, hours, tickets, sensory or accessibility needs, and the child's interests."]
    ],
    sourcesIntro: "Re-read December 9, 2026: San Antonio Missions Junior Ranger (free, any age; activity book at the Mission San José visitor center), Morgan's Wonderland plan your visit (shows the park closed for the season from November 2; guests with special needs admitted free) and the Natural Bridge Caverns home page (tour names; Christmas at the Caverns on select December nights, no dates posted). Re-read December 8: Missions hours. Re-read December 6: Morgan's Wonderland park hours list. The Alamo, GO RIO visitor information and overview (35-minute cruise), DoSeum, Witte, Hemisfair, Japanese Tea Garden, Missions fees (free), Botanical Garden, caverns tours and hours, and SeaWorld park info pages were checked November 15, 2026 (zoo visit page and FAQ December 15). The Six Flags Fiesta Texas home page is linked for navigation only; no fact here depends on it. Ticket prices read November 1, 2026 (zoo December 15; DoSeum, Witte and Botanical Garden November 15). Recheck tickets, hours, operating calendars, exhibits, weather, park notices, height or tour rules, and accessibility details for the exact visit date.",
    sources: [
      ["The Alamo visit", "https://www.thealamo.org/visit"],
      ["GO RIO visitor information", "https://www.goriocruises.com/visitor-information/"],
      ["GO RIO narrated cruise overview", "https://www.goriocruises.com/overview/"],
      ["The DoSeum plan your visit", "https://www.thedoseum.org/plan-your-visit"],
      ["The DoSeum admission FAQs (peak-day price, read December 31, 2026)", "https://www.thedoseum.org/general-admission-faqs"],
      ["Hemisfair visit", "https://hemisfair.org/visit/"],
      ["San Antonio Zoo plan your visit", "https://sazoo.org/visit/"],
      ["San Antonio Zoo FAQ (prices, read Dec 15, 2026)", "https://sazoo.org/zoo-faqs/"],
      ["San Antonio Zoo $8 locals days (read Dec 15, 2026)", "https://sazoo.org/zoolights-2-2/"],
      ["Witte Museum plan your visit", "https://www.wittemuseum.org/plan-your-visit/"],
      ["City of San Antonio Japanese Tea Garden", "https://www.sa.gov/Directory/Departments/Parks/Parks-Facilities/Buildings-Centers/Japanese-Tea-Garden"],
      ["San Antonio Missions fees (free)", "https://www.nps.gov/saan/planyourvisit/fees.htm"],
      ["San Antonio Missions operating hours", "https://www.nps.gov/saan/planyourvisit/hours.htm"],
      ["San Antonio Missions Junior Ranger", "https://www.nps.gov/saan/learn/kidsyouth/junior-ranger.htm"],
      ["San Antonio Botanical Garden plan your visit", "https://sabgtx.org/plan-your-visit/"],
      ["Morgan's Wonderland plan your visit", "https://morganswonderland.org/plan-your-visit/"],
      ["Morgan's Wonderland park hours list", "https://morganswonderland.org/mec-category/park-hours/"],
      ["Natural Bridge Caverns", "https://naturalbridgecaverns.com/"],
      ["Natural Bridge Caverns tours", "https://naturalbridgecaverns.com/cavern-tours/"],
      ["Natural Bridge Caverns park hours", "https://naturalbridgecaverns.com/park-hours/"],
      ["Six Flags Fiesta Texas", "https://www.sixflags.com/fiestatexas"],
      ["SeaWorld San Antonio park information", "https://seaworld.com/san-antonio/park-info/"],
      ["Japanese Tea Garden photo source and license", "https://commons.wikimedia.org/wiki/File:San_Antonio_Japanese_Tea_Garden_2022.jpg"]
    ]
  },
  "things-to-do/chicago-with-kids.html": {
    heroPhoto: "chicago-shedd-penguins",
    frontComparison: true,
    frontComparisonPrefix: "chi",
    frontComparisonClass: "chi-activity-glance",
    collapseDetailCards: true,
    frontComparisonOrder: [0, 3, 1, 2, 4, 5, 6, 7, 9, 10, 8],
    comparisonHeaders: ["Activity", "Best ages", "Time", "Family of 4 cost", "Area", "Stroller", "Rain", "Nap fit", "Booking", "Why worth it", "Pair nearby"],
    comparisonClass: "teen-comparison ds-table chi-kids-ds",
    frontComparisonView: {
      headers: ["Activity", "Family of 4 cost", "Best ages", "Time", "Area", "Stroller, rain, nap fit", "Why go, and what to pair", "Booking"],
      mergeLogistics: true,
    },
    comparisonPriceLinks: [["Shedd Aquarium", "https://www.sheddaquarium.org/plan-a-visit/plan-ahead-pricing"], ["Griffin Museum of Science and Industry", "https://www.griffinmsi.org/pricing"]],
    frontComparisonExtraLink: ["#garfield-admission", "Admission checks"],
    title: "Things to Do in Chicago With Kids: 12 Picks by Age and Trip Style",
    seoTitle: "Things to Do in Chicago With Kids: 12 Picks by Age", // R1 step 2: <title> ≤60 chars; H1 keeps title
    description:
      "Compare 12 things to do in Chicago with kids by age, weather, budget, time, area, stroller fit, and trip style, with current official-source checks.",
    city: "Chicago",
    garfieldAdmission,
    removeBaseActivitySiblingBand: true,
    supportCardClass: "detail-card",
    hidePlans: true,
    baseReplacements: [
      ["<p>Balance big museums, lakefront time, architecture views, parks, and neighborhood meals without turning every day into a transit marathon.</p>", "<p>Museums, parks, a free zoo and skyline views, compared by cost, age, time and weather.</p>"],
      ["<h1>Things to do in Chicago with kids</h1>", "<h1>Things to Do in Chicago With Kids: 12 Picks by Age and Trip Style</h1>"],
      ["<p><strong>Last updated:</strong> July 5, 2026</p>", "<p><strong>Garfield Park admission and hours checked:</strong> November 25, 2026 <span aria-hidden=\"true\">·</span> <strong>Other attraction sources checked:</strong> December 8-18, 2026 <span aria-hidden=\"true\">·</span> <strong>Ticket prices checked:</strong> November 2, 2026</p>"],
      ["Family Tripwise compares official attraction and hotel information, family logistics, search-intent research, and practical planning tradeoffs like age fit, stroller friction, weather backup, nap timing, walking distance, and lodging base.", "Family Tripwise compares official attraction facts, city sources and family tradeoffs: age fit, strollers, weather backup, nap timing and location."],
    ],
    activityFilters: [
      ["all", "All"],
      ["toddler", "Toddler"],
      ["elementary", "Elementary"],
      ["teen", "Teen"],
      ["indoor", "Indoor / rain"],
      ["budget", "Free / low cost"],
    ],
    activityCards: [
      {
        name: "Field Museum",
        tags: ["elementary", "tween", "teen", "stroller", "indoor", "rain"],
        age: "School-age, tween, teen",
        time: "3-5 hrs",
        cost: "From ≈ $120 family of 4",
        area: "Museum Campus",
        stroller: "Good",
        rain: "Yes",
        nap: "Medium",
        summary: "Choose two or three exhibit priorities and treat this as the day's museum, not the first of several.",
      },
      {
        name: "Shedd Aquarium",
        tags: ["toddler", "preschool", "elementary", "tween", "stroller", "indoor", "rain"],
        age: "Toddler through tween",
        time: "2-4 hrs",
        cost: "Paid; check live",
        area: "Museum Campus",
        stroller: "Good",
        rain: "Yes",
        nap: "Medium",
        summary: "A strong animal and indoor anchor when the family is comfortable with advance tickets and busy galleries.",
      },
      {
        name: "Griffin Museum of Science and Industry",
        tags: ["preschool", "elementary", "tween", "teen", "stroller", "indoor", "rain"],
        age: "Preschool through teen",
        time: "4-6 hrs",
        cost: "Paid; check live",
        area: "Hyde Park",
        stroller: "Good",
        rain: "Yes",
        nap: "Low",
        summary: "Hands-on exhibits can fill most of a day; Hyde Park travel and ticketed add-ons make it a deliberate choice.",
      },
      {
        name: "Adler Planetarium",
        tags: ["elementary", "tween", "teen", "stroller", "indoor", "rain"],
        age: "School-age through teen",
        time: "2-4 hrs",
        cost: "From ≈ $76 family of 4",
        area: "Museum Campus",
        stroller: "Good",
        rain: "Yes",
        nap: "Medium",
        summary: "Best when space or sky shows are the real interest, not merely as a third Museum Campus stop.",
      },
      {
        name: "Lincoln Park Zoo",
        tags: ["baby", "toddler", "preschool", "elementary", "tween", "stroller", "budget"],
        age: "Baby through tween",
        time: "2-3 hrs",
        cost: "Free admission",
        area: "Lincoln Park",
        stroller: "Good",
        rain: "Partial",
        nap: "High",
        summary: "Free admission and flexible exits make this one of the easiest choices to shorten around weather or energy.",
      },
      {
        name: "Millennium Park and Maggie Daley Park",
        tags: ["toddler", "preschool", "elementary", "tween", "stroller", "budget"],
        age: "Toddler through tween",
        time: "1-3 hrs",
        cost: "Free",
        area: "Loop",
        stroller: "Good",
        rain: "No",
        nap: "Medium",
        summary: "Use the parks as a first-day orientation or movement break, with the Play Garden strongest for children under 12.",
      },
      {
        name: "Architecture boat tour (Wendella)",
        tags: ["elementary", "tween", "teen"],
        age: "School-age through teen",
        time: "45 min",
        cost: "≈ $84 family of 4",
        area: "Michigan Avenue bridge",
        stroller: "Foldable strollers stored on board; one dock has 62 steps",
        rain: "Runs rain or shine; heated cabin",
        nap: "Medium",
        summary: "Chicago's skyline from the river, short enough for school-age kids and sailing in winter too.",
      },
      {
        name: "Chicago Children's Museum",
        tags: ["baby", "toddler", "preschool", "elementary", "stroller", "indoor", "rain"],
        age: "Baby through early elementary",
        time: "2-3 hrs",
        cost: "≈ $100 family of 4",
        area: "Navy Pier",
        stroller: "Good",
        rain: "Yes",
        nap: "High",
        summary: "The clearest family reason to visit Navy Pier, with hands-on play aimed mainly at younger children.",
      },
      {
        name: "Art Institute of Chicago",
        tags: ["elementary", "tween", "teen", "stroller", "indoor", "rain", "budget"],
        age: "School-age through teen",
        time: "90 min-3 hrs",
        cost: "≈ $64 family of 4 (under 14 free)",
        area: "Loop",
        stroller: "Good",
        rain: "Yes",
        nap: "Medium",
        summary: "A short family route can work better than a completionist visit; family resources are available.",
      },
      {
        name: "360 CHICAGO",
        tags: ["elementary", "tween", "teen", "stroller", "indoor", "rain"],
        age: "School-age through teen",
        time: "60-90 min",
        cost: "From ≈ $92 family of 4",
        area: "Magnificent Mile",
        stroller: "Check venue",
        rain: "Yes, but views vary",
        nap: "Medium",
        summary: "A contained skyline choice; treat TILT as an optional add-on and check visibility before committing.",
      },
      {
        name: "Garfield Park Conservatory",
        tags: ["baby", "toddler", "preschool", "elementary", "tween", "teen", "stroller", "indoor", "rain", "budget"],
        age: "All ages",
        time: "1-2 hrs",
        cost: garfieldAdmission.cost,
        area: "Garfield Park",
        stroller: "Good",
        rain: garfieldAdmission.rain,
        nap: "High",
        summary: garfieldAdmission.summary,
      },
      {
        name: "Chicago lakefront and beach time",
        tags: ["baby", "toddler", "preschool", "elementary", "tween", "teen", "stroller", "budget"],
        age: "All ages",
        time: "1-3 hrs",
        cost: "Free",
        area: "Lakefront",
        stroller: "Route-specific",
        rain: "No",
        nap: "High",
        summary: "Keep this flexible and choose the exact beach or path only after checking season, weather, swim status, and facilities.",
      },
    ],
    compactDetails: true,
    rowLinks: {"Field Museum": "https://www.fieldmuseum.org/landing/tickets-and-pricing", "Shedd Aquarium": "https://www.sheddaquarium.org/plan-a-visit/plan-ahead-pricing", "Griffin Museum of Science and Industry": "https://www.griffinmsi.org/pricing", "Adler Planetarium": "https://www.adlerplanetarium.org/tickets/", "Lincoln Park Zoo": "https://www.lpzoo.org/visit/", "Millennium Park and Maggie Daley Park": "https://www.maggiedaleypark.com/things-to-do-see/play-garden/", "Architecture boat tour (Wendella)": "https://wendellaboats.com/products/45-minute-chicago-river-architecture-tour", "Chicago Children's Museum": "https://www.chicagochildrensmuseum.org/hours-tickets-and-faq", "Art Institute of Chicago": "https://www.artic.edu/visit", "360 CHICAGO": "https://360chicago.com/hours-pricing", "Garfield Park Conservatory": "https://garfieldconservatory.org/visit/", "Chicago lakefront and beach time": "https://www.chicagoparkdistrict.com/facilities/beaches"}, // official page per pick
    comparisonNote: "Family of 4 estimate: 2 adults, kids 4 and 8, tickets only, visitor prices read Nov 2, 2026 (Garfield Nov 25, boat tour Dec 17). Other labels are editorial estimates, not venue guarantees. Swipe sideways for more.",
    quickEyebrow: "Choose a trip shape",
    quickTitle: "Five useful ways to start",
    quickNote: "These are starting routes, not universal rankings. Choose by child interest, age mix, weather, budget, and how much museum time the family actually enjoys.",
    quick: [
      ["First-time mixed ages", "Millennium Park plus one major anchor", "Use the parks for city context, then choose Field, Shedd or the Art Institute by interest instead of stacking them (the 45-minute boat tour is an easy add-on for school-age kids)."],
      ["Younger child or easy exit", "Chicago Children's Museum or Lincoln Park Zoo", "Both support a shorter day; choose indoor hands-on play or a flexible outdoor animal stop."],
      ["Rain or budget", "Shedd or the Children's Museum indoors; Lincoln Park Zoo free", "Pick one by your child's age and keep the backup nearby instead of rebuilding the whole day."],
      ["Older kids and teens", "Architecture boat tour, Art Institute, or 360 CHICAGO", "Let older children choose between city story, art, or skyline rather than defaulting to younger-child pacing."],
      ["Lodging-led trip", "Choose the stay base before the final activity order", "The Loop, River North, Lincoln Park, Museum Campus routes, and Hyde Park create different reset and transport patterns."]
    ],
    rows: [
      ["Field Museum", "6+", "3-5 hrs", "From ≈ $120\n$30 a person; no child price shown; under 3 free", "Museum Campus", "Good", "Yes", "Medium", "Check tickets/exhibits", "Large natural-history anchor", "Lakefront reset"],
      ["Shedd Aquarium", "2-12", "2-4 hrs", "Paid: check live\nNo visitor price on official pages Nov 2; varies by date", "Museum Campus", "Good", "Yes", "Medium", "Advance tickets helpful", "Focused animal and science day", "Museum Campus lawn"],
      ["Griffin Museum of Science and Industry", "4+", "4-6 hrs", "Paid: check live\nNo readable price on the official page Nov 2; parking and add-ons extra", "Hyde Park", "Good", "Yes", "Low", "Check add-ons", "Hands-on, full-day science choice", "Hyde Park meal"],
      ["Adler Planetarium", "6+", "2-4 hrs", "From ≈ $76\nFrom $25 adult, $13 child; child ages not stated; dome show extra", "Museum Campus", "Good", "Yes", "Medium", "Check shows", "Space-led museum choice", "Lakefront view"],
      ["Lincoln Park Zoo", "0-12", "2-3 hrs", "Free\nNo general ticket", "Lincoln Park", "Good", "Partial", "High", "No general ticket", "Flexible animal stop", "Nature Boardwalk"],
      ["Millennium Park and Maggie Daley Park", "2-12", "1-3 hrs", "Free\nPublic parks", "Loop", "Good", "No", "Medium", "Check events", "City context plus movement", "Art Institute"],
      ["Architecture boat tour (Wendella)", "6+", "45 min", "≈ $84\n$28 ages 13+, $14 ages 4-12, under 4 free; any taxes and fees not stated (read Dec 17)", "Michigan Avenue bridge", "Foldable; one dock has 62 steps", "Yes, heated cabin", "Medium", "Check winter times on Wendella's site", "The skyline from the river, winter too", "Riverwalk meal"],
      ["Chicago Children's Museum", "1-9", "2-3 hrs", `≈ $100\n$25 a person, ages 1+; under 1 free; Illinois residents $21; ${chicagoHoliday.row}`, "Navy Pier", "Good", "Yes", "High", "Check entry window", "Hands-on younger-child anchor", "Short lakefront walk"],
      ["Art Institute of Chicago", "6+", "90 min-3 hrs", "≈ $64\n$32 adult, under 14 free; some exhibitions extra; residents pay less", "Loop", "Good", "Yes", "Medium", "Check admission", "Short art route with family resources", "Millennium Park"],
      ["360 CHICAGO", "6+", "60-90 min", "From ≈ $92\nFrom $27 ages 12+, $19 ages 3-11, tax included; varies by day and time", "Magnificent Mile", "Check venue", "Yes; views vary", "Medium", "Check visibility/TILT", "Contained skyline choice", "Streeterville meal"],
      ["Garfield Park Conservatory", "All ages", "1-2 hrs", garfieldAdmission.familyCost, "Garfield Park", "Good", garfieldAdmission.rain, "High", garfieldAdmission.booking, "Calmer greenhouse reset", "Keep the route simple"],
      ["Chicago lakefront and beach time", "All ages", "1-3 hrs", "Free\nPublic lakefront", "Lakefront", "Route-specific", "No", "High", "No swimming until next season (Memorial Day weekend)", "Flexible outdoor recovery time", "Nearby neighborhood meal"]
    ],
    detailsEyebrow: "Before you book",
    detailsTitle: "Six choices that need an extra check",
    detailsNote: "The comparison table covers all 12. These six are big, ticketed, far away or weather-dependent, so plan them first.",
    details: [
      ["Field Museum", "The scale and major natural-history exhibits can justify a full family museum block.", "Best for school-age children through teens who have one or two exhibit interests.", "Museum fatigue and the temptation to add Shedd or Adler as another full stop.", "Choose priorities before arrival and stop while the experience is still working.", "Plan the meal and bathroom break inside or immediately after the museum.", "Check current admission, exhibitions, and family resources.", "Pair with outdoor lakefront time, not another full museum."],
      ["Shedd Aquarium", "The animal focus works across a broad age range and provides a substantial indoor anchor.", "Best for younger children through tweens when crowds and timed entry fit the day.", "Busy galleries, ticket timing, and trying to complete every habitat or presentation.", "Buy for the intended window and decide the family's highest-interest zones first.", "Plan food, stroller handling, and the exit before everyone is tired.", "Recheck current tickets, hours, experiences, and accessibility details.", "Pair with one short Museum Campus outdoor reset."],
      ["Griffin Museum of Science and Industry", "Hands-on exhibits can hold children who prefer machines, experiments, and movement to traditional display cases.", "Best for preschoolers through teens, with different exhibit priorities by age.", "The museum is large, Hyde Park changes the route, and add-on experiences can fragment time and budget.", "Treat it as the day's anchor and choose any ticketed add-on before arrival.", "Build in a real meal and sitting break rather than trying to see every hall.", "Check current admission, exhibit availability, add-on tickets, and transport.", "Pair with a nearby meal or quiet evening."],
      ["Architecture boat tour (Wendella)", "45 minutes on the river shows kids the skyline, in half the time of the usual 90-minute cruise.", "Wendella suggests this shorter tour for younger kids, and its 90-minute tour for older kids and teens. Our estimate is ages 6 and up: 45 minutes is a long sit for some 4- and 5-year-olds.", "The Michigan Avenue dock has 62 steps and no elevator; the West Dock is step-free. We could not confirm which one winter tours use, so ask before you bring a stroller. Wendella says it has no accessible (ADA) pickups from December 1 to March 1. You get a refund only if Wendella cancels; otherwise you can move the ticket.", "Arrive about 30 minutes early. Foldable strollers can be stored on board.", "There are restrooms on board, with changing tables on the lower deck.", "It sails in winter with a heated cabin, the tourism board and Wendella say. We could not see daily times, or whether it sails on Christmas or New Year's Day.", "Pair with a short Riverwalk walk, or 360 CHICAGO up Michigan Avenue. The Architecture Center's own 90-minute cruise (from $57 each) ends its 2026 season December 20; no 2027 dates posted (read December 17, 2026). It is not advised under 12 (read November 8)."],
      ["360 CHICAGO", "It is a contained skyline stop that can fit between meals or a Magnificent Mile route.", "Best for school-age children through teens who value the view.", "Low visibility, paying for a short visit, or treating optional TILT as part of every ticket.", "Check conditions and current ticket choices before committing.", "Use it as a short viewpoint, not a reason to add multiple observation decks.", "Verify current hours, visibility, ticket terms, and TILT rules.", "Pair with a nearby meal or hotel reset."],
      ["Chicago lakefront and beach time", "Open space can provide the flexible recovery block that museum-heavy trips need.", "Useful across ages when the exact path or beach fits weather, mobility, and water comfort.", "Assuming every beach is equally suitable, open, staffed, swimmable, or easy with a stroller.", "Choose the exact location only after checking current Chicago Park District conditions and facilities.", "Bring the family's needed shade, water, food, and exit plan rather than relying on an unknown beach setup.", "The 2026 swim season has ended; swimming is not allowed until the season starts Memorial Day weekend (Chicago Park District, read Dec 11, 2026). In season, lifeguards work 11 a.m.-7 p.m.", "Pair with the closest neighborhood meal, not a cross-city attraction."]
    ],
    clusterEyebrow: "Plan the rest of your trip",
    clusterTitle: "Where to stay, and how to fit it into days",
    shortened: true, // checks, FAQ, sources and next guides open on tap or as a list (D52 pattern)
    collapseChecks: true,
    dropPlanningBand: true,
    clusterLinks: [
      ["Where to stay in Chicago", "Pick your area before you fix the activities: it sets how far every outing is.", "../where-to-stay/chicago-with-kids.html", "Open where to stay in Chicago with kids"],
      ["Chicago family itinerary", "One main stop a day, with a break and a bad-weather swap built in.", "../family-itinerary/chicago-with-kids.html", "Open the Chicago family itinerary"],
      ["Chicago with teens", "Use the teen guide when architecture, art, food, skyline views, and older-child pacing matter more than younger-child play.", "./chicago-with-teens.html", "Open Chicago with teens"],
      ["Skiing near Chicago", "For a winter day out of town, compare the family ski hills near Chicago by kids' lesson ages and lift ticket prices.", "../ski/skiing-near-chicago-with-kids.html", "Open skiing near Chicago with kids"]
    ],
    officialChecksEyebrow: "Before locking the day",
    officialChecksTitle: "Three checks that can change the shortlist",
    officialChecks: [
      ["Tickets and large museums", "Timed entry, special exhibits, shows, and add-ons vary. Pick the exact museum first and check its current admission and calendar before treating Museum Campus or Hyde Park as a complete plan.", [["https://www.fieldmuseum.org/landing/visiting-with-kids", "Field Museum with kids"], ["https://www.sheddaquarium.org/plan-a-visit", "Shedd plan a visit"], ["https://www.griffinmsi.org/", "Griffin Museum of Science and Industry"]]],
      ["Younger-child and lower-cost day", "Lincoln Park Zoo has free general admission and Art Institute admission is free for children under 14 (both read Nov 2, 2026). Garfield Park Conservatory admission differs for Chicago residents and other visitors (read Nov 25, 2026). Recheck before promising a free day.", [["https://www.lpzoo.org/visit/hours-location/", "Lincoln Park Zoo hours and admission"], ["https://www.artic.edu/learn-with-us/families", "Art Institute families"], ["https://garfieldconservatory.org/visit/", "Garfield Park Conservatory visit"]]],
      ["Season, weather, and water", "Boat tours, beach swimming and skyline views change with season and weather. Check the sailing, beach dashboard and visibility near your visit.", [["https://wendellaboats.com/products/45-minute-chicago-river-architecture-tour", "Wendella 45-minute boat tour"], ["https://www.chicagoparkdistrict.com/facilities/beaches", "Chicago Park District beaches"], ["https://www.chicagoparkdistrict.com/beach-dashboard", "Chicago beach swim-status dashboard"]]]
    ],
    visibleFaqs: true,
    faqs: [
      ["What are the best things to do in Chicago with kids?", "For kids under 6, start with Chicago Children's Museum or Lincoln Park Zoo. By interest: Shedd for aquatic animals, Field for natural history, Griffin MSI for hands-on science, and a 45-minute architecture boat tour or the Art Institute for many older children."],
      ["What can families do for free in Chicago?", "Lincoln Park Zoo and the public parks are the clearest free choices. Children under 14 receive free Art Institute admission, while Garfield Park Conservatory has current resident and nonresident rules to verify. Transport, parking, food, and seasonal conditions still affect the day."],
      ["What is a useful rainy-day activity in Chicago with kids?", "Choose one substantial indoor anchor by interest: Shedd, Field, Griffin MSI, Adler, Art Institute, or Chicago Children's Museum. Indoor does not always mean low-crowd or low-walking, so keep the rest of the route light."]
    ],
    sourcesIntro: "Ticket prices read November 2, 2026 (Garfield Park November 25, boat tour December 17); other official attraction and city sources checked December 8-18, 2026 (360 CHICAGO Dec 8; Lincoln Park Zoo and Griffin MSI Dec 9; Children's Museum, Field Museum, Shedd policies, Maggie Daley Play Garden and Park District beaches Dec 11; boat tours Dec 17-18; Shedd plan-a-visit and Architecture Center cruise FAQ Nov 8). Recheck tickets, hours, exhibitions, weather, water conditions, and operating details for the exact visit date.",
    sources: [
      ["Field Museum with kids", "https://www.fieldmuseum.org/landing/visiting-with-kids"],
      ["Field Museum tickets and pricing", "https://www.fieldmuseum.org/landing/tickets-and-pricing"],
      ["Shedd Aquarium plan-ahead pricing", "https://www.sheddaquarium.org/plan-a-visit/plan-ahead-pricing"],
      ["Griffin MSI ticket pricing", "https://www.griffinmsi.org/pricing"],
      ["Art Institute admission", "https://www.artic.edu/visit"],
      ["360 CHICAGO hours and pricing", "https://360chicago.com/hours-pricing"],
      ["Wendella 45-minute architecture tour", "https://wendellaboats.com/products/45-minute-chicago-river-architecture-tour"],
      ["Wendella guide to its tours with kids", "https://wendellaboats.com/blogs/news/chicago-architecture-tour-with-kids"],
      ["Wendella FAQ: cabins, weather and refunds", "https://wendellaboats.com/pages/faq"],
      ["Choose Chicago winter architecture guide", "https://www.choosechicago.com/blog/architecture-history/winter-guide-chicago-architecture/"],
      ["Chicago Architecture Center river cruise FAQ", "https://www.architecture.org/faq/river-cruise"],
      ["Shedd Aquarium plan a visit", "https://www.sheddaquarium.org/plan-a-visit"],
      ["Shedd Aquarium policies", "https://www.sheddaquarium.org/plan-a-visit/policies"],
      ["Griffin Museum of Science and Industry", "https://www.griffinmsi.org/"],
      ["Adler Planetarium tickets", "https://www.adlerplanetarium.org/tickets/"],
      ["Lincoln Park Zoo visit", "https://www.lpzoo.org/visit/"],
      ["Maggie Daley Park Play Garden", "https://www.maggiedaleypark.com/things-to-do-see/play-garden/"],
      ["Chicago Architecture Center river cruise", "https://www.architecture.org/city-tours/river-cruise"],
      ["Chicago Children's Museum hours, tickets, and FAQ", "https://www.chicagochildrensmuseum.org/hours-tickets-and-faq"],
      ["Art Institute family resources", "https://www.artic.edu/learn-with-us/families"],
      ["360 CHICAGO with kids", "https://360chicago.com/things-to-do/visiting-360-chicago-with-kids"],
      ["Garfield Park Conservatory visit", "https://garfieldconservatory.org/visit/"],
      ["Chicago Park District beaches", "https://www.chicagoparkdistrict.com/facilities/beaches"],
      ["Chicago beach swim-status dashboard", "https://www.chicagoparkdistrict.com/beach-dashboard"],
      ["Shedd Aquarium penguin photo source and license", "https://commons.wikimedia.org/wiki/File:Chicago_-_Shedd_aquarium_(2379489501).jpg"]
    ]
  },
  "things-to-do/las-vegas-with-kids.html": {
    heroPhoto: "las-vegas-shark-reef",
    shortened: true, // FAQ, sources and links open on tap, as on the teens page
    collapseDetailCards: true,
    compactDetails: true,
    frontComparison: true,
    frontComparisonPrefix: "lv",
    frontComparisonClass: "lv-teen-glance",
    quickId: "lv-activity-quick-picks",
    quickLinkText: "Pick by age",
    removeGeneratedBodySections: true,
    title: "Things to Do in Las Vegas With Kids: 12 Picks With Costs",
    description:
      "Twelve things to do in Las Vegas with kids, cheapest first: the cost for a family of 4, ages, hours, height rules and three easy days for about $190.",
    city: "Las Vegas",
    schemaName: "Las Vegas family activity options",
    baseReplacements: [
      ["<p><strong>Last updated:</strong> July 22, 2026</p>", "<p><strong>Prices checked:</strong> December 9-16, 2026 <span aria-hidden=\"true\">·</span> <strong>Pinball game prices last read:</strong> November 6, 2026</p>"],
      ["<p><strong>Source note:</strong> Official venue links are below. Age fit, duration, cost, stroller, weather, nap, booking, and value labels are Family Tripwise editorial estimates; recheck current attraction rules, hours, prices, and conditions before going.</p>", "<p>Time, age and \"why go\" labels are our estimates. Shark Reef, High Roller, Adventuredome and Tournament of Kings prices come from ticket sellers or travel sites. Pinball game prices come from Travel Nevada. The other paid prices are the venues' own.</p>"]
    ],
    comparisonNote: "Cheapest first. Totals are our estimates for 2 adults and kids 6 and 10, tickets only. Parking, food and extras are not included.",
    comparisonClass: "ds-table teen-ds",
    comparisonHeaders: ["Activity", "Cost", "Why go", "Time and area", "Check first"],
    // One record per pick; the table rows are built from these below activityPages, so table, schema and evidence report agree.
    costFrictionIndex: [
      {
        name: "Bellagio garden and fountains",
        why: "The classic Strip stop. All ages",
        zone: "center Strip",
        setting: "Indoor garden plus outdoor fountains",
        timeEstimate: "60-90 min",
        familyAdmissionEstimate: "Free",
        costBasis: "No ticket for either",
        inclusions: "Conservatory walk-through and fountain viewing.",
        exclusions: "Parking, transport and food.",
        currentCheck: "Fountains every 30 min from 3 p.m. (noon weekends, holidays), every 15 from 8 p.m. to midnight. Garden's holiday display runs to Jan 2, 2027; check it is open after that",
        evidenceClass: "Official tourism pages",
        confidence: "High",
        unknowns: "Garden dates between displays; wind can stop the fountains.",
        checked: "2026-12-15",
        officialUrl: "https://travelnevada.com/shows/fountains-of-bellagio/"
      },
      {
        name: "Flamingo Wildlife Habitat",
        why: "Flamingos, koi and turtles up close. Easy with toddlers",
        zone: "center Strip",
        setting: "Outdoor garden at the Flamingo hotel",
        timeEstimate: "30-45 min",
        familyAdmissionEstimate: "Free",
        costBasis: "No ticket",
        inclusions: "Entry for four.",
        exclusions: "Parking, transport and food.",
        currentCheck: "Open daily 7 a.m.-8 p.m. (Travel Nevada, 2025 page); the hotel lists a 10 a.m. keeper talk",
        evidenceClass: "Official hotel and tourism pages",
        confidence: "High for free entry; medium for hours",
        unknowns: "Holiday hours.",
        checked: "2026-12-16",
        officialUrl: "https://www.caesars.com/flamingo-las-vegas/things-to-do/wildlife-habitat"
      },
      {
        name: "Pinball Hall of Fame",
        why: "Old arcade games; leave when you like. Ages 6 and up",
        zone: "south Strip",
        setting: "Indoor pay-per-play arcade museum",
        timeEstimate: "1-2 hrs",
        familyAdmissionEstimate: "Free entry",
        costBasis: "Games 25¢ or 50¢ a play (read Nov 6)",
        inclusions: "Entry for four.",
        exclusions: "Game play, transport, parking and food.",
        currentCheck: "Go between 11 a.m. and 9 p.m. to be safe: its site says it opens at 10, Travel Nevada says 11",
        evidenceClass: "Official venue page",
        confidence: "High for admission; medium for hours",
        unknowns: "Holiday hours and which machines work.",
        checked: "2026-12-09",
        officialUrl: "https://pinballmuseum.org/direct.php"
      },
      {
        name: "Red Rock Canyon Scenic Drive",
        why: "Red cliffs and short walks off the Strip. Ages 5 and up",
        zone: "17 miles west of Strip",
        setting: "Outdoor scenic drive",
        timeEstimate: "Half day",
        familyAdmissionEstimate: "$20 a car",
        costBasis: "Daily pass for one car; check any booking fee when you reserve",
        inclusions: "One private vehicle.",
        exclusions: "Car hire, food and any booking fee.",
        currentCheck: "Oct 1-May 31: reserve online for 8 a.m.-5 p.m. entry. Nov-Feb the drive closes at 5 p.m. No public transit",
        evidenceClass: "Official BLM pages",
        confidence: "High",
        unknowns: "Booking fee, weather and parking at the stops.",
        checked: "2026-12-16",
        officialUrl: "https://www.blm.gov/programs/national-conservation-lands/nevada/red-rock-canyon-national-conservation-area/planning-your-visit"
      },
      {
        name: "Neon Museum",
        why: "Old casino signs in an outdoor yard. Ages 7 and up",
        zone: "Downtown",
        setting: "Outdoor museum with timed admission",
        timeEstimate: "60-90 min",
        familyAdmissionEstimate: "From ≈ $53-$63 for 4 in 2027",
        costBasis: "From $21 adult, $10.50 ages 7-17, plus a ticket fee; its pages differ on whether age 6 is free",
        inclusions: "Base admission for two adults and the age-10 child; the higher figure also counts a youth ticket at age 6.",
        exclusions: "Ticket fee, tours, parking, transport and food.",
        currentCheck: "Open 3-11 p.m. Sept-May, last entry 10 p.m. Confirm the age-6 ticket",
        evidenceClass: "Official admission page",
        confidence: "High for posted prices; medium for age 6",
        unknowns: "Age 6 ticket, ticket fee and the price for your time.",
        checked: "2026-12-16",
        officialUrl: "https://neonmuseum.org/whats-on/all-day-admission/"
      },
      {
        name: "Springs Preserve",
        why: "Museums, gardens and trails in one quiet place. All ages",
        zone: "west of Downtown",
        setting: "Indoor museums plus outdoor gardens and trails",
        timeEstimate: "2-4 hrs",
        familyAdmissionEstimate: "≈ $60 for 4",
        costBasis: "$18.95 adult, $10.95 ages 3-17, 2 and under free (visitor price)" + springsPreserveOffer(". ≈ $38 at the ticket window to Jan 31, 2027: one child free with each paying adult"),
        inclusions: "Four general-admission tickets.",
        exclusions: "Special events, classes, transport and food.",
        currentCheck: "Open Thu-Mon 9 a.m.-4 p.m., last entry 3 p.m.; closed Christmas Day",
        evidenceClass: "Official ticket page",
        confidence: "High",
        unknowns: "Special events and outdoor areas open that day.",
        checked: "2026-12-16",
        officialUrl: "https://www.springspreserve.org/visitor-information/tickets.html"
      },
      {
        name: "High Roller observation wheel",
        why: "Big views from a closed cabin. Ages 5 and up",
        zone: "at the LINQ",
        setting: "Enclosed observation wheel",
        timeEstimate: "30-minute ride (official)",
        familyAdmissionEstimate: "≈ $75-$105 for 4",
        costBasis: "Vegas.com showed ≈ $75 before 5 p.m. and ≈ $97 anytime for a late-December visit, as a limited-time offer. An undated Fremont Street Experience list comes to ≈ $105 anytime, fees not stated",
        inclusions: "Four tickets: daytime at the low end, anytime at the high end.",
        exclusions: "Any fees not stated on the list, parking and food.",
        currentCheck: "Price changes by date. 3 and under ride free. Go after 2 p.m. to be safe: Vegas.com says it opens at noon, Visit Las Vegas says 2",
        evidenceClass: "Tourism price list and ticket seller, not the official page",
        confidence: "Medium",
        unknowns: "Price for your date; the hotel's own page posts none.",
        checked: "2026-12-16",
        officialUrl: "https://fremontstreetexperience.com/downtown-insider/things-to-do-in-las-vegas-teens/",
        linkUrl: "https://www.vegas.com/attractions/on-the-strip/high-roller-las-vegas/"
      },
      {
        name: "DISCOVERY Children's Museum",
        why: "Hands-on play indoors. Best for ages 1-9",
        zone: "Downtown",
        setting: "Indoor children's museum",
        timeEstimate: "2-3 hrs",
        familyAdmissionEstimate: "$80 for 4",
        costBasis: "$20 each for visitors ages 1 and up",
        inclusions: "Four general-admission tickets.",
        exclusions: "Transport, food and special programs.",
        currentCheck: "Open Tue-Sat 10-5, Sun noon-5; Mondays only in school breaks. Closed Dec 24, Dec 25 and Jan 1. Garage is free: validate the ticket",
        evidenceClass: "Official ticket and hours pages",
        confidence: "High",
        unknowns: "Crowds on school-break days.",
        checked: "2026-12-09",
        officialUrl: "https://discoverykidslv.org/visit/buy-tickets/"
      },
      {
        name: "Shark Reef Aquarium",
        why: "Sharks and fish indoors. All ages",
        zone: "Mandalay Bay, south Strip",
        setting: "Indoor aquarium and VR experience",
        timeEstimate: "90 min-2 hrs",
        familyAdmissionEstimate: "≈ $110 for 4",
        costBasis: "$29.99 adult, $24.99 ages 5-12, tax and fees in, on Vegas.com for a late-December Sunday; other days may differ. 4 and under free",
        inclusions: "Aquarium and VR experience for four.",
        exclusions: "Parking, transport and food.",
        currentCheck: "Vegas.com lists 10 a.m.-8 p.m. daily. We could not read the hotel's own price, so compare before you buy",
        evidenceClass: "Ticket seller, not the official page",
        confidence: "Medium",
        unknowns: "The hotel's own price and which slots sell out.",
        checked: "2026-12-16",
        officialUrl: "https://www.vegas.com/attractions/on-the-strip/mandalay-bay-shark-reef/"
      },
      {
        name: "Omega Mart at AREA15",
        why: "Walk-through art behind a fake grocery store. Ages 8 and up",
        zone: "off Strip",
        setting: "Indoor walk-through art",
        timeEstimate: "2-3 hrs",
        familyAdmissionEstimate: "From ≈ $170-$180 for 4",
        costBasis: "From $45 a ticket, kids' tickets from $40; the page does not give the kids' age or fees",
        inclusions: "Four starting-price tickets.",
        exclusions: "Fees, other AREA15 attractions, transport and food.",
        currentCheck: "Under-18s need an adult. AREA15 is many separate tickets: buy the exact one you want",
        evidenceClass: "Official ticket page",
        confidence: "High for starting prices",
        unknowns: "Kids' ticket age, fees and the price for your date.",
        checked: "2026-12-16",
        officialUrl: "https://meowwolf.com/visit/las-vegas/tickets"
      },
      {
        name: "Adventuredome and free circus acts",
        why: "Indoor rides and roller coasters, with free live circus acts. Ages 4 and up",
        zone: "Circus Circus, north Strip",
        setting: "Indoor amusement park",
        timeEstimate: "2-4 hrs",
        familyAdmissionEstimate: "≈ $210 for 4, all riding",
        costBasis: "All-day passes about $60 at 48 inches and taller, $30 under, in two September 2026 travel guides. All four at 48 inches or taller: ≈ $240. The park's page posts no price",
        inclusions: "Three full passes and one junior pass.",
        exclusions: "Arcade, midway games and food.",
        currentCheck: "Big rides need 42 or 48 inches. Regular hours from noon: Mon-Thu to 7, Fri-Sat to 10, Sun to 9. Free circus acts Fri-Mon from 12:30 p.m.",
        evidenceClass: "Official hours and heights; prices from travel guides",
        confidence: "Medium",
        unknowns: "Today's pass price, tax and holiday hours.",
        checked: "2026-12-09",
        officialUrl: "https://www.circuscircus.com/attractions/adventuredome/"
      },
      {
        name: "Tournament of Kings",
        why: "Knights, horses and dinner you eat with your hands. Ages 4 and up",
        zone: "Excalibur, south Strip",
        setting: "Indoor dinner show with horses",
        timeEstimate: "90 min (Vegas.com)",
        familyAdmissionEstimate: "≈ $360-$400 for 4",
        costBasis: "$90 to $100 each with fees for most December shows on Vegas.com, dinner included, before its bundle discount. 4 and up need a ticket; 3 and under free on a lap",
        inclusions: "Four show tickets with dinner and the seller's fees.",
        exclusions: "Drinks, photos, parking and transport.",
        currentCheck: "Usually 6 and 8:30 p.m. Loud bangs and fireworks: bring ear protection for sensitive kids",
        evidenceClass: "Ticket seller, not the official page",
        confidence: "Medium",
        unknowns: "Price and seats for your date.",
        checked: "2026-12-15",
        officialUrl: "https://www.vegas.com/shows/production/tournament-of-kings-las-vegas/"
      }
    ],
    quickEyebrow: "Quick picks",
    quickTitle: "Pick by your kids' ages and the day",
    quickNote: "One paid stop a day is plenty. Add a free one and a hotel break.",
    quick: [
      ["Under 6", "Flamingos, then DISCOVERY", "The habitat is free and short. The museum is $20 each from age 1."],
      ["Ages 6 to 10", "Shark Reef or Adventuredome", "Shark Reef costs about half as much. At Adventuredome, check heights first."],
      ["Free day", "Flamingos, then the Bellagio", "Both are on the center Strip. Fountains start at 3 p.m., noon on weekends."],
      ["Hot or rainy", "DISCOVERY, Shark Reef or Omega Mart", "All indoors. Pick by age: 1 to 9, any age, or 8 and up."],
      ["Off the Strip", "Red Rock or Springs Preserve", "Red Rock is $20 a car with a reservation. Springs Preserve is about $60" + springsPreserveOffer(" (about $38 at the ticket window to Jan 31, 2027)") + " and closed Tuesday and Wednesday."]
    ],
    detailsEyebrow: "Check before you buy",
    detailsTitle: "Check these before you buy",
    detailsNote: "Open a card for what can spoil the plan and how to avoid it.",
    details: [
      ["Adventuredome", "An indoor amusement park at Circus Circus.", "Best when your kids are tall enough for the rides they want.", "Both roller coasters need 48 inches. Under that, kids get the smaller rides.", "Measure your kids first. El Loco, Canyon Blaster, Disk'O, Inverter and Sling Shot need 48 inches; NebulaZ needs 42.", "Frog Hopper and Thunderbirds take kids 36 to 58 inches.", "One guide says single rides cost about $8 to $13, which can beat a pass for two or three rides.", "Pair with the free circus acts, Friday to Monday from 12:30 p.m."],
      ["DISCOVERY Children's Museum", "Hands-on play, all indoors.", "Best for ages 1 to 9.", `It is closed most Mondays, and on Dec 24, Dec 25 and Jan 1.${lasVegasHoliday.party}`, "Park free in its garage (under 7 feet tall) and validate the ticket.", "Everyone from age 1 pays, parents too.", "Nevada residents pay $15.", "Pair with the Fremont Street light show, free on the hour from 6 p.m."],
      ["Shark Reef Aquarium", "Sharks, fish and a VR experience at Mandalay Bay.", "Works for any age, rain or heat.", "It is at the far south end of the Strip.", "Compare the hotel's own price with Vegas.com before you buy.", "Kids 4 and under are free.", "Under-18s need an adult with them.", "Pair with Pinball Hall of Fame, also on the south Strip."],
      ["Hotel pools in winter", "A pool break can save a day.", "Best as half a day between outings.", "Most hotel pools are closed or cut back. On December 15, 2026, five of the 10 family hotels we compare listed none open.", "Check the pool dates before you book, not after.", "Our family hotel guide lists each pool.", "Ask who can use the pool if you are not staying there.", "Pair with one evening stop, such as the fountains."]
    ],
    plansEyebrow: "Sample plans",
    plansTitle: "Three easy days, then swaps",
    plans: {
      "Three days, ≈ $190 for 4": `Day 1: flamingos and the Bellagio, free.\nDay 2, ${lasVegasHoliday.dayTwo}: DISCOVERY ($80), then the free Fremont Street light show.\nDay 3: Shark Reef (≈ $110).\nParking, food and rides between stops are extra.`,
      "With kids 2 and 4": "Same three days, ≈ $140. The museum charges from age 1; Shark Reef is free at 4 and under.",
      "Ride day": "Swap Day 3 for Adventuredome: ≈ $210 if all four ride and one child is under 48 inches. Only two or three rides? Single tickets, about $8 to $13 each, may cost less.",
      "Show night": "Tournament of Kings adds ≈ $360 to $400 with dinner. Skip it if loud bangs upset your child."
    },
    clusterEyebrow: "More Las Vegas planning",
    clusterTitle: "Hotels, areas and day plans",
    clusterLinks: [
      ["Family itinerary", "The three days hour by hour, with hotel costs.", "../family-itinerary/las-vegas-with-kids.html", "Open the Las Vegas family itinerary"],
      ["Family hotels", "Ten hotels by room for 4, nightly fee, parking and which pools are open this winter.", "../where-to-stay/las-vegas-family-hotels.html", "Compare Las Vegas family hotels"],
      ["Where to stay", "Which part of the Strip or Downtown suits your plans.", "../where-to-stay/las-vegas-with-kids.html", "Compare Las Vegas areas"],
      ["Teens", "Ten picks with height rules, curfew hours and costs.", "../things-to-do/las-vegas-with-teens.html", "Open Las Vegas with teens"],
      ["Snow day", "Ski hills near Las Vegas by kids' lesson age and lift price.", "../ski/skiing-near-las-vegas-with-kids.html", "Open skiing near Las Vegas with kids"]
    ],
    visibleFaqs: true,
    faqs: [
      ["Is Las Vegas good for kids?", "Yes, if you plan one main stop a day. Kids can do an aquarium, a children's museum, indoor rides, free flamingos and fountains, and a desert drive. Expect long walks, crowds and casino floors between stops."],
      ["What can families do for free in Las Vegas?", "The Flamingo Wildlife Habitat, the Bellagio garden and fountains, the Fremont Street light show and the circus acts at Circus Circus (Friday to Monday) are free. Pinball Hall of Fame is free to enter; games cost 25 or 50 cents."],
      ["What can kids do indoors in Las Vegas when it is hot or raining?", "DISCOVERY Children's Museum for ages 1 to 9, Shark Reef for any age, Adventuredome for rides, or Omega Mart for about 8 and up."],
      ["How much do three days of activities cost for a family of 4?", "About $190 in tickets for 2 adults and kids 6 and 10: one free day, DISCOVERY at $80 and Shark Reef at about $110. Parking, food, rides between stops and hotel are extra."]
    ],
    sourcesTitle: "Sources and photo credit",
    sourcesIntro: "Each source below shows when we read it. Pinball game prices and Travel Nevada's Pinball hours were read November 6, 2026, the Red Rock booking page November 3, and the rest December 8-16. We could not read the Bellagio, Mandalay Bay or Excalibur pages, so check those hotels' sites for their own prices and hours. Some other pages were saved copies.",
    sources: [
      ["Bellagio fountain times on Travel Nevada (December 15)", "https://travelnevada.com/shows/fountains-of-bellagio/"],
      ["Bellagio holiday display, Las Vegas tourism board (December 11)", "https://press.lvcva.com/news-releases/las-vegas-brings-holiday-magic-to-life-with-dazzling-displays-and-festive-experiences-all-season-lon/s/4e456f81-e3a5-4b9a-9f51-a2568b211633"],
      ["Flamingo Wildlife Habitat, Flamingo Las Vegas (December 16)", "https://www.caesars.com/flamingo-las-vegas/things-to-do/wildlife-habitat"],
      ["Flamingo Wildlife Habitat hours, Travel Nevada (December 16)", "https://travelnevada.com/animals-aquariums/flamingo-wildlife-habitat-2/"],
      ["Pinball Hall of Fame (December 9)", "https://pinballmuseum.org/direct.php"],
      ["Pinball Hall of Fame on Travel Nevada (game prices and hours, November 6)", "https://travelnevada.com/museums/pinball-hall-of-fame/"],
      ["Red Rock Canyon fees and planning (December 16)", "https://www.blm.gov/programs/national-conservation-lands/nevada/red-rock-canyon-national-conservation-area/planning-your-visit"],
      ["Red Rock Canyon hours and distance (December 9)", "https://www.blm.gov/programs/national-conservation-lands/nevada/red-rock-canyon"],
      ["Red Rock Canyon timed entry (November 3)", "https://www.recreation.gov/timed-entry/10075177/ticket/10075178"],
      ["Neon Museum 2027 admission (December 14)", "https://neonmuseum.org/whats-on/all-day-admission/"],
      ["Neon Museum daytime admission (price, under 6 free, December 9)", "https://neonmuseum.org/whats-on/365-daytime-admission/"],
      ["Neon Museum cost article (6 and under free, 2024 article read December 16)", "https://neonmuseum.org/news/how-much-does-it-cost-to-visit-the-neon-museum/"],
      ["Springs Preserve tickets (December 16)", "https://www.springspreserve.org/visitor-information/tickets.html"],
      ["DISCOVERY Children's Museum tickets (December 9)", "https://discoverykidslv.org/visit/buy-tickets/"],
      ["High Roller prices on Fremont Street Experience (undated page, read December 16)", "https://fremontstreetexperience.com/downtown-insider/things-to-do-in-las-vegas-teens/"],
      ["High Roller on Vegas.com (ticket seller, December 16)", "https://www.vegas.com/attractions/on-the-strip/high-roller-las-vegas/"],
      ["High Roller on Visit Las Vegas (hours, December 16)", "https://www.visitlasvegas.com/listing/high-roller-observation-wheel-at-the-linq-promenade/37399/"],
      ["High Roller FAQ (December 8)", "https://www.caesars.com/linq/high-roller/how-much-are-high-roller-tickets"],
      ["Shark Reef on Vegas.com (ticket seller, December 16)", "https://www.vegas.com/attractions/on-the-strip/mandalay-bay-shark-reef/"],
      ["Shark Reef Aquarium, hotel page (we could not read it)", "https://mandalaybay.mgmresorts.com/en/entertainment/shark-reef-aquarium.html"],
      ["Omega Mart tickets (December 16)", "https://meowwolf.com/visit/las-vegas/tickets"],
      ["AREA15 Code of Conduct (December 16)", teenAccess.sources[1].url],
      ["Adventuredome hours and heights (December 9)", "https://www.circuscircus.com/attractions/adventuredome/"],
      ["Circus Circus free circus acts (page of April 2026, read December 16)", "https://www.circuscircus.com/attractions/midway-circus-shows/"],
      ["Adventuredome pass prices, The Better Vacation (page of September 30, read December 16)", "https://thebettervacation.com/las-vegas/adventuredome/amp/"],
      ["Adventuredome pass prices, Las Vegas Then and Now (page of September 10, read December 16)", "https://lasvegasthenandnow.com/activities-for-kids-in-las-vegas/"],
      ["Tournament of Kings on Vegas.com (ticket seller, December 15)", "https://www.vegas.com/shows/production/tournament-of-kings-las-vegas/"],
      ["Tournament of Kings, hotel page (we could not read it)", "https://excalibur.mgmresorts.com/en/entertainment/tournament-of-kings.html"],
      ["Fremont Street light show schedule (December 9)", "https://vegasexperience.com/viva-vision-light-show-schedule/"],
      ["Shark Reef photo source and license", "https://commons.wikimedia.org/wiki/File:Shark_Reef_Aquarium_at_Mandalay_Bay.jpg"]
    ]
  },
  "things-to-do/san-diego-with-toddlers.html": {
    heroPhoto: "san-diego-mission-bay",
    dropLowerPhoto: true,
    plansFirst: true,
    plansId: "sdt-activity-plans",
    plansTitle: "A 3-day plan built around naps",
    frontComparisonExtraLink: ["#sdt-activity-plans", "3-day nap plan"],
    frontComparison: true,
    frontComparisonPrefix: "sdt",
    frontComparisonClass: "sd-teen-glance sd-toddler-glance",
    baseReplacements: [
      ["<h1>Things to do in San Diego with toddlers</h1>", "<h1>Things to Do in San Diego With Toddlers: Naps, Strollers, Beaches and Short Stops</h1>"],
      ["<p>Compare short-session activities by nap timing, stroller and bathroom logistics, weather backup, and how easily the family can leave.</p>", "<p>One outing each morning, then a nap. Family of 4 (2 adults, kids 3 and 5), ticket estimate: Mission&nbsp;Bay&nbsp;free&nbsp;· Children's&nbsp;Museum&nbsp;≈&nbsp;$90&nbsp;· Zoo&nbsp;≈&nbsp;$292.</p>"],
      ["<strong>Source note:</strong> Official venue links are below. Age, duration, access, nap, and route labels are Family Tripwise planning estimates; confirm current conditions before going.", "<strong>Source note:</strong> Official links are below. Stroller, nap and route notes are our planning estimates."],
      ["<p><strong>Last updated:</strong> July 20, 2026</p>", "<p><strong>Ticket prices checked:</strong> December 4, 2026 (zoo December 7) <span aria-hidden=\"true\">·</span> <strong>Free-entry and park facts checked:</strong> December 8, 2026 (Coronado beach July 13; its page did not load December 9)</p>"]
    ],
    title: "Things to Do in San Diego With Toddlers: Naps, Strollers, Beaches and Short Stops",
    seoTitle: "Things to Do in San Diego With Toddlers: 6 Picks Around Naps", // R1 step 2: <title> ≤60 chars; H1 keeps title
    clusterEyebrow: "Next steps",
    clusterTitle: "Where to stay and a day-by-day plan",
    description:
      "Plan San Diego with toddlers: short-session activities, stroller notes, nap-friendly timing, bathroom and reset stops, beach choices and rainy-day options.",
    city: "San Diego",
    sources: [
      ["San Diego Zoo tickets", "https://zoo.sandiegozoo.org/tickets"],
      ["San Diego Zoo plan your visit", "https://zoo.sandiegozoo.org/plan-your-visit"],
      ["Birch Aquarium plan your visit", "https://aquarium.ucsd.edu/plan-your-visit"],
      ["The New Children's Museum visit", "https://thinkplaycreate.org/visit/"],
      ["Fleet Science Center hours and admission", "https://www.fleetscience.org/hours-admission"],
      ["Balboa Park FAQs (no park admission, stroller-friendly paths)", "https://balboapark.org/balboa-park-faqs/"],
      ["City of San Diego: Mission Bay Park", "https://www.sandiego.gov/park-and-recreation/parks/regional/missionbay"],
      ["City of Coronado: Coronado Beach", "https://www.coronado.ca.us/244/Coronado-Beach"],
      ["Flagship Coronado ferry routes and schedules (operator)", "https://www.flagshipsd.com/cruises/flagship-ferry"],
      ["San Diego County beach and bay status", "https://www.sandiegocounty.gov/content/sdc/deh/lwqd/beachandbay.html"],
      ["Photo license and attribution", "https://commons.wikimedia.org/wiki/File:21a-san-diego-mission-bay.jpg"]
    ],
    compactDetails: true,
    collapseDetailCards: true,
    comparisonNote: "Family-of-4 figures (2 adults, kids 3 and 5) are ticket-only estimates from official prices. Other fields are Family Tripwise editorial estimates, not venue guarantees.",
    comparisonCostNote: "On a phone: swipe the table for stroller, rain and nap.",
    comparisonClass: "teen-comparison ds-table sd-teen-ds sd-toddler-ds",
    comparisonHeaders: ["Activity", "Family of 4 cost", "Best ages", "Time", "Stroller", "OK in rain?", "Easy around a nap?", "Area"],
    quick: [
      ["Easiest morning", "Mission Bay", "Sand and water at one bayfront spot, then leave before lunch."],
      ["Best animal stop", "San Diego Zoo bus tour", "Use the bus and a few zones, not the whole zoo."],
      ["Best rainy-day option", "The New Children's Museum or Birch Aquarium", `Hands-on and indoor Downtown (${sanDiegoHoliday.museum}), or small and easy to shorten in La Jolla.`],
      ["Best if you only have one day", "Zoo bus tour, then a hotel nap", "The biggest toddler payoff, with the afternoon kept free for rest and the pool."]
    ],
    rows: [
      ["Mission Bay", "Free\nNo ticket; check parking", "0-4", "2-3 hrs", "Mixed", "No", "Yes", "Mission Bay"],
      ["San Diego Zoo bus tour", "≈ $292\n$78 ages 12+, $68 ages 3-11; from ≈ $272 on select online Value Days. Check the bus is included", "2-4", "2-4 hrs", "Moderate: steep grades", "No", "Mostly", "Balboa Park"],
      ["Birch Aquarium", "≈ $130 online\n$34.95 ages 13+, $29.95 ages 3-12; walk-up ≈ $150; limited free 3-hour parking", "1-5", "90 min", "Good", "Partial", "Yes", "La Jolla"],
      ["The New Children's Museum", `≈ $90\n$25 adults, $20 kids 1+; under 1 free. ${sanDiegoHoliday.museum.replace("closed", "Closed")}`, "1-5", "2-3 hrs", "Good", "Yes", "Yes, in a morning", "Downtown"],
      ["Balboa Park playground / gardens", "Free park\nCheck any garden fee. Fleet Science Center ≈ $110 ($29.95 ages 13+, $24.95 ages 3-12)", "1-5", "60-90 min", "Good", "Partial", "Yes", "Balboa Park"],
      ["Coronado beach walk", "No ticket found\nPublic beach; ferry from ≈ $72 round trip ($9 a person one way)", "2-5", "1-2 hrs", "Mixed", "No", "Mostly", "Coronado"]
    ],
    itemDescriptions: [
      "Flexible beach morning",
      "Animal payoff without walking every zone",
      "Short indoor/outdoor stop",
      "Hands-on indoor stop Downtown",
      "Low-cost reset",
      "Calmer vacation-feel outing"
    ],
    details: [
      ["Mission Bay", "Toddlers get open-ended sand and water play without a fixed attraction schedule.", "Best for babies through preschoolers when adults verify the exact bayfront spot.", "Gear load, sun, water conditions, and sandy stroller frustration.", "Arrive early, keep the session short, and leave before lunch pressure builds.", "Use your hotel or beach facilities as the bathroom plan.", "Check beach status, parking and shade.", "A nap and pool rather than another major attraction."],
      ["San Diego Zoo bus tour", "Toddlers get animal payoff without walking every path.", "Best for toddlers who can handle a bus ride and short viewing stops.", "The zoo is too big if adults chase completion.", "Start with the bus tour, then choose one animal zone.", "Food/restrooms are inside, but do not wait until urgent.", "Buy ahead in busy periods.", "A playground or hotel reset."],
      ["Birch Aquarium", "Toddlers like the tanks and manageable size.", "Best for toddlers and preschoolers.", "It may be over quickly, which is fine if planned as a short stop.", "Plan on about 90 minutes.", "Verify food/restroom setup for the day.", "Check ticket windows.", "La Jolla Shores, not a long Cove hike."],
      ["The New Children's Museum", "Hands-on installations give younger children an indoor stop Downtown.", "Best for toddlers through early elementary kids.", `The museum is ${sanDiegoHoliday.museum} (read December 17, 2026).`, "Use it for a morning, then leave for lunch and a nap.", "Plan lunch nearby and check restrooms and stroller rules on arrival.", "Check hours and closures.", "A hotel nap rather than another attraction."],
      ["Balboa Park playground / gardens", "Toddlers get movement without a full paid attraction.", "Best for toddlers who need a reset.", "The park can sprawl if you wander without a plan.", "Choose one playground/garden area and stop.", "Check restrooms nearby.", "No booking.", "The zoo bus tour or one short museum."],
      ["Coronado beach walk", "Toddlers like the simpler beach-town pace.", "Best for older toddlers and preschoolers.", "Bridge/ferry logistics can add friction.", "Use it when you want a calmer half day.", "Plan snacks and bathrooms before beach time.", "Check ferry timing (no child fare shown when read) or parking if driving.", "An early dinner or ferry ride."]
    ],
    plans: {
      "1-day plan": "Zoo bus tour early, one animal zone, hotel nap, then the pool.",
      "3-day plan": `Day 1: Mission Bay morning, nap, pool.\nDay 2: zoo bus tour and one animal zone, nap.\nDay 3: The New Children's Museum (${sanDiegoHoliday.museum}) or Birch Aquarium, nap.\nTickets ≈ $382 with the museum, ≈ $422 with Birch instead of the museum.`,
      "Rainy-day plan": "The New Children's Museum or Birch Aquarium, short meal, hotel reset. Add one Balboa Park museum only if your toddler still has capacity."
    },
    faqs: [
      ["What works well in San Diego with toddlers?", "Mission Bay, the zoo bus tour, Birch Aquarium, and a short Balboa Park stop can support shorter sessions and a midday reset when current conditions and facilities are checked."],
      ["Should toddlers visit La Jolla Cove?", "It can work, but parking, stairs, uneven paths, crowds, and stroller gear need a specific plan. Compare that friction with Birch Aquarium or a verified La Jolla Shores stop before deciding."]
    ],
    clusterLinks: [
      ["All-ages guide", "For older siblings or grandparents.", "./san-diego-with-kids.html", "Open San Diego things to do with kids"],
      ["Family itinerary", "Day-by-day order around naps and meals.", "../family-itinerary/san-diego-with-kids.html", "Open the San Diego family itinerary"],
      ["Stay areas", "Pick a base close enough for a midday nap.", "../where-to-stay/san-diego-with-kids.html", "Compare San Diego stay areas"]
    ]
  },
  "things-to-do/new-york-city-with-kids.html": {
    title: "Things to Do in New York City With Kids: 12 Picks by Age and Trip Style",
    seoTitle: "Things to Do in New York City With Kids: 12 Picks by Age", // R1 step 2: <title> ≤60 chars; H1 keeps title
    heroPhoto: "nyc-bronx-zoo-giraffes",
    description:
      "Compare 12 things to do in New York City with kids by age, weather, budget, time, area, stroller fit, and trip style, with current official-source checks.",
    city: "New York City",
    removeBaseActivitySiblingBand: true,
    supportCardClass: "detail-card",
    hidePlans: true,
    compactDetails: true,
    baseReplacements: [
      ["<h1>Things to do in New York City with kids</h1>", "<h1>Things to Do in New York City With Kids: 12 Picks by Age and Trip Style</h1>"],
      ["<p>Use NYC's museums, parks, ferries, neighborhoods, and transit with a plan that respects walking distance, stroller access, bathroom breaks, and overstimulation.</p>", "<p class=\"nyc-kids-lede\">One big outing daily. Family of 4 (2 adults, kids 4 and 8), tickets only (estimate): 3-day starter plan ≈ $218 · Staten Island Ferry free · Intrepid ≈ $104.</p>"],
      ["<p><strong>Last updated:</strong> July 5, 2026</p>", "<p><strong>Venue facts checked:</strong> December 9, 2026 (some December 8) <span aria-hidden=\"true\">·</span> <strong>Ticket prices checked:</strong> November 2, 2026 (Intrepid November 1)</p>"],
      ["Family Tripwise compares official attraction and hotel information, family logistics, search-intent research, and practical planning tradeoffs like age fit, stroller friction, weather backup, nap timing, walking distance, and lodging base.", "Family Tripwise compares official attraction and city pages for age fit, stroller friction, weather backup, nap timing and location."],
      ['<img src="https://commons.wikimedia.org/wiki/Special:Redirect/file/Central%20Park%20New%20York%20City%20New%20York%2023%20cropped.jpg" alt="A bridge and trees in Central Park, New York City." loading="eager" decoding="async">', '<img src="https://commons.wikimedia.org/wiki/Special:Redirect/file/Central%20Park%20New%20York%20City%20New%20York%2023%20cropped.jpg?width=1200" alt="A bridge and trees in Central Park, New York City." width="1280" height="894" loading="eager" decoding="async" fetchpriority="high">'],
      ["<div><dt>Best toddler ideas</dt><dd>Central Park playgrounds, CMOM</dd></div>", "<div><dt>Younger-child day</dt><dd>Children's Museum, Transit Museum, or one Central Park zone</dd></div>"],
      ["<div><dt>Best teen ideas</dt><dd>observation decks, food halls</dd></div>", "<div><dt>Older-child day</dt><dd>Intrepid, harbor history, skyline, or High Line</dd></div>"],
    ],
    activityFilters: [
      ["all", "All"],
      ["toddler", "Toddler"],
      ["preschool", "Preschool"],
      ["elementary", "Elementary"],
      ["teen", "Teen"],
      ["indoor", "Indoor / rain"],
      ["budget", "Free / low cost"],
    ],
    activityFilterTitle: "12 New York City activities by age, weather, and budget",
    activityCards: [
      {
        name: "Central Park",
        tags: ["baby", "toddler", "preschool", "elementary", "tween", "teen", "budget", "stroller"],
        age: "All ages",
        time: "1-4 hrs",
        cost: "Free",
        area: "Central Park",
        stroller: "Route-specific",
        rain: "No",
        nap: "High",
        summary: "Choose one playground, lawn, or museum-adjacent zone; the park is too large to treat as one simple stop.",
      },
      {
        name: "American Museum of Natural History",
        tags: ["preschool", "elementary", "tween", "teen", "indoor", "rain", "stroller"],
        age: "Preschool through teen",
        time: "2-5 hrs",
        cost: "Paid; check live",
        area: "Upper West Side",
        stroller: "Good with exceptions",
        rain: "Yes",
        nap: "Medium",
        summary: "Pick two or three halls and make this the day's museum rather than the first of several large attractions.",
      },
      {
        name: "Staten Island Ferry",
        tags: ["preschool", "elementary", "tween", "teen", "budget", "stroller"],
        age: "Preschool through teen",
        time: "75-120 min",
        cost: "Free",
        area: "Lower Manhattan",
        stroller: "Boarding-specific",
        rain: "Partial",
        nap: "Medium",
        summary: "A free harbor crossing with skyline and Statue views; schedule, boarding, waiting, and the return still need a plan.",
      },
      {
        name: "Children's Museum of Manhattan",
        tags: ["baby", "toddler", "preschool", "elementary", "indoor", "rain"],
        age: "Age 0-6 focus",
        time: "90 min-3 hrs",
        cost: "≈ $68, family of 4",
        area: "Upper West Side",
        stroller: "Check at entrance",
        rain: "Yes",
        nap: "High",
        summary: "A purpose-built younger-child choice; strollers are checked rather than used in exhibit areas.",
      },
      {
        name: "Top of the Rock",
        tags: ["elementary", "tween", "teen", "indoor"],
        age: "School-age through teen",
        time: "60-90 min",
        cost: "Paid; check live",
        area: "Midtown",
        stroller: "Check venue",
        rain: "Partial; views vary",
        nap: "Low",
        summary: "A contained skyline choice when the family accepts timed entry, weather-dependent views, and a premium ticket.",
      },
      {
        name: "Brooklyn Bridge Park",
        tags: ["baby", "toddler", "preschool", "elementary", "tween", "teen", "budget", "stroller"],
        age: "All ages",
        time: "1-3 hrs",
        cost: "Free",
        area: "Brooklyn waterfront",
        stroller: "Route-specific",
        rain: "No",
        nap: "High",
        summary: "Choose a pier or playground before arrival and use the waterfront as a flexible skyline and movement block.",
      },
      {
        name: "Intrepid Museum",
        tags: ["elementary", "tween", "teen", "indoor", "rain"],
        age: "School-age through teen",
        time: "3-5 hrs",
        cost: "≈ $104, family of 4",
        area: "Hudson River",
        stroller: "Exhibit-specific",
        rain: "Partial",
        nap: "Low",
        summary: "Aviation, naval, and space exhibits justify a major block; vessel spaces and outdoor decks make access and weather specific.",
      },
      {
        name: "New York Transit Museum",
        tags: ["toddler", "preschool", "elementary", "tween", "indoor", "budget"],
        age: "Toddler through tween",
        time: "90 min-3 hrs",
        cost: "≈ $50, family of 4",
        area: "Downtown Brooklyn",
        stroller: "Difficult stair entry",
        rain: "Partial indoor",
        nap: "Low",
        summary: "Historic trains are a strong transit-loving choice, but the decommissioned station has stairs and limited climate control.",
      },
      {
        name: "New York Hall of Science",
        tags: ["preschool", "elementary", "tween", "indoor", "rain", "stroller"],
        age: "Preschool through tween",
        time: "3-5 hrs",
        cost: "≈ $82, family of 4",
        area: "Flushing Meadows, Queens",
        stroller: "Check current access",
        rain: "Yes",
        nap: "Low",
        summary: "Hands-on science can carry a half-day; the Queens route and any add-ons make it a deliberate anchor.",
      },
      {
        name: "Bronx Zoo",
        tags: ["toddler", "preschool", "elementary", "tween", "teen", "stroller"],
        age: "Toddler through teen",
        time: "4-7 hrs",
        cost: "≈ $100 winter, family of 4",
        area: "Bronx",
        stroller: "Rental/check current",
        rain: "Mostly no",
        nap: "Medium",
        summary: "Treat the large zoo as the day's commitment and choose a few priority areas rather than trying to cover every exhibit.",
      },
      {
        name: "Statue of Liberty and Ellis Island",
        tags: ["elementary", "tween", "teen", "stroller"],
        age: "School-age through teen",
        time: "4-7 hrs",
        cost: "≈ $86 ferry, family of 4",
        area: "New York Harbor",
        stroller: "Access-specific",
        rain: "Partial",
        nap: "Low",
        summary: "A historic harbor day with authorized ferry tickets, security, waits, and optional pedestal or crown access to decide in advance.",
      },
      {
        name: "High Line",
        tags: ["elementary", "tween", "teen", "budget", "stroller"],
        age: "School-age through teen",
        time: "1-2 hrs",
        cost: "Free",
        area: "Chelsea",
        stroller: "Check elevator status",
        rain: "No",
        nap: "Medium",
        summary: "A free linear city walk with art and street views; confirm the working elevator and choose an exit before starting.",
      },
    ],
    quickEyebrow: "Choose a trip shape",
    quickTitle: "Five useful ways to start",
    quickNote: "These are starting routes, not universal rankings. Choose by child interest, age mix, weather, budget, and the location of the family's stay.",
    quick: [
      ["Mixed ages, kids 4 and 8", "Children's Museum and Central Park, then the Transit Museum, then the Bronx Zoo", "About $218 in tickets for 3 days (estimate; online Children's Museum price, winter zoo rate). Family of 4. The Transit Museum has stairs and no elevator at its main entrance, so skip the stroller if you can. It opens Wednesday to Sunday; the Children's Museum closes most Mondays."],
      ["Younger child or easy exit", "Children's Museum or one playground", "The Children's Museum, the Transit Museum, Central Park, or Brooklyn Bridge Park can work differently depending on stairs, stroller handling, and the hotel reset."],
      ["Weather or budget constraint", "Rain: the Children's Museum or Natural History. Free: Central Park or the ferry", "Choose one current age-fit anchor, then keep the backup close instead of rebuilding the day across boroughs."],
      ["Older kids and teens", "Intrepid, the Statue of Liberty or Top of the Rock", "Let older children choose Intrepid, Statue and Ellis, Top of the Rock, High Line, or Natural History by interest."],
      ["Lodging-led trip", "Pick the neighborhood first", "Upper West Side, Midtown, Downtown, Brooklyn, Queens, and Bronx anchors create very different return and transport patterns."]
    ],
    comparisonSectionId: "nyc-kids-comparison",
    comparisonPriceSources: [["Children's Museum", "https://cmom.org/visit/"], ["Intrepid", "https://intrepidmuseum.org/plan-your-visit/visitor-information/tickets"], ["Transit Museum", "https://www.nytransitmuseum.org/know-before-you-visit/"], ["Hall of Science", "https://nysci.org/tickets"], ["Bronx Zoo", "https://bronxzoo.com/plan-your-visit/hours-and-rates"], ["Statue ferry (NPS)", "https://www.nps.gov/stli/planyourvisit/fees.htm"], ["Natural History", "https://www.amnh.org/plan-your-visit"], ["Top of the Rock", "https://www.rockefellercenter.com/tickets/top-of-the-rock-observation-deck"]],
    comparisonHeaders: ["Activity", "Family of 4 cost", "Best ages", "Time", "Area", "Stroller", "Rain", "Nap", "Booking", "Why worth it", "Pair nearby"],
    comparisonClass: "ds-table nyc-kids-ds",
    comparisonCostNote: "Family of 4 estimate (2 adults, kids 4 and 8), tickets only: sums of the official prices shown. Natural History and Top of the Rock are not priced here. Fees, taxes and parking extra where charged.",
    comparisonNote: "Dollar prices are official prices read November 2, 2026 (Intrepid November 1). Age fit, time, stroller, rain, nap and booking labels are editorial planning estimates, not venue guarantees.",
    rows: [
      ["Central Park", "Free", "All ages", "1-4 hrs", "Central Park", "Route-specific", "No", "High", "Check maps/status", "Flexible outdoor block", "AMNH or one nearby meal"],
      ["American Museum of Natural History", "Paid; no price on its visit page, check live; NY, NJ and CT residents with ID choose what they pay", "3+", "2-5 hrs", "Upper West Side", "Good with exceptions", "Yes", "Medium", "Advance ticket helpful", "Large classic museum anchor", "One Central Park zone"],
      ["Staten Island Ferry", "Free", "3+", "75-120 min", "Lower Manhattan", "Boarding-specific", "Partial", "Medium", "Check schedule/notices", "Harbor and skyline ride", "The Battery or Downtown meal"],
      ["Children's Museum of Manhattan", "≈ $68 online ($17 a person, ages 1+; $18 at the door; under 1 free)", "0-6 focus", "90 min-3 hrs", "Upper West Side", "Stroller check", "Yes", "High", "Reserve/check tickets", "Contained younger-child play", "Central Park playground"],
      ["Top of the Rock", "Paid; price not confirmed, check live", "6+", "60-90 min", "Midtown", "Check venue", "Partial; views vary", "Low", "Timed ticket", "Contained skyline choice", "Rockefeller Center or meal"],
      ["Brooklyn Bridge Park", "Free", "All ages", "1-3 hrs", "Brooklyn waterfront", "Route-specific", "No", "High", "Check pier/status", "Playground and skyline block", "Brooklyn Heights or DUMBO meal"],
      ["Intrepid Museum", "≈ $104 ($38 adult, $28 ages 5-12; 4 and under free); add-ons extra", "6+", "3-5 hrs", "Hudson River", "Exhibit-specific", "Partial", "Low", "Check tickets/closures", "Aviation, naval, and space anchor", "Short Hudson River walk"],
      ["New York Transit Museum", "≈ $50 ($15 adult, $10 ages 2-17)", "2-12", "90 min-3 hrs", "Downtown Brooklyn", "Difficult stair entry", "Partial indoor", "Low", "Advance reservation", "Historic trains and city story", "Brooklyn meal or park"],
      ["New York Hall of Science", "≈ $82 ($22 adult, $19 ages 2-17); add-ons $6 each", "3-12", "3-5 hrs", "Flushing Meadows, Queens", "Check current access", "Yes", "Low", "Reserve/check add-ons", "Hands-on science anchor", "Keep the Queens route simple"],
      ["Bronx Zoo", "≈ $100 through Mar 25, 2027 (winter rate: $28.95 adult, $20.95 ages 3-12; 2 and under free); parking $22", "2+", "4-7 hrs", "Bronx", "Rental/check current", "Mostly no", "Medium", "Book/check exhibits", "Animal-led full-day choice", "Quiet evening"],
      ["Statue of Liberty and Ellis Island", "≈ $86 ferry ($26 adult, $17 ages 4-12; under 4 free); museums included", "6+", "4-7 hrs", "New York Harbor", "Access-specific", "Partial", "Low", "Authorized ferry; book", "Historic harbor day", "The Battery"],
      ["High Line", "Free", "6+", "1-2 hrs", "Chelsea", "Check elevator status", "No", "Medium", "Check access/hours", "Linear city walk", "Chelsea meal or Hudson River Park"]
    ],
    collapseDetails: "Show how to plan these six picks",
    detailsEyebrow: "Picks to check first",
    detailsTitle: "Six choices that need an extra check",
    detailsNote: "The comparison covers all 12. These six get extra space because scale, ticket timing, stairs, security, weather, exhibit access, or cross-borough travel can materially change the family plan.",
    details: [
      ["American Museum of Natural History", "Dinosaurs, ocean life, space, and natural history can support different interests across one mixed-age family.", "Best when the family chooses a few halls rather than treating the building as a completion challenge.", "Museum fatigue, ticketed add-ons, busy galleries, and using the wrong stroller entrance.", "Choose two or three priorities and the entrance before arrival; make this the day's museum.", "Use onsite food, family restrooms, and the option to re-enter only after checking the current rules.", "Check current tickets, exhibitions, entrances, stroller exceptions, and hours.", "Pair with one nearby Central Park zone, not another large museum."],
      ["Intrepid Museum", "Aircraft, the carrier, Space Shuttle Pavilion, and submarine give machine- and history-focused children a clear reason to choose it.", "Best for school-age children through teens who actively want aviation, ships, or space.", "Some spaces have distinct access limits, outdoor decks expose the family to weather, and the museum can take longer than expected.", "Choose the must-see vessel or exhibit and review current closures and accessibility before buying.", "Plan food and a sitting break around the museum rather than adding a second major Midtown attraction.", "Check current admission, hours, included exhibits, weather, and access-specific restrictions.", "Pair with a short Hudson River walk or simple meal."],
      ["New York Transit Museum", "Historic subway cars and hands-on transit history can be a high-payoff, lower-cost choice for train-focused children.", "Best for toddlers through tweens who are excited by trains and can manage the historic-station setting.", "There is no elevator at the main entrance, heavy strollers may need to be carried down several flights, and most platform space is not climate controlled.", "Reserve the entry window and decide before arrival whether the stairs and stroller policy work for the family.", "Eating is not allowed anywhere in the museum, so plan the meal before or after the visit.", "Open Wednesday to Sunday, 10 a.m. to 4 p.m.; closed some holidays, including Christmas Day and New Year's Day. Booking online is strongly encouraged; entry is a 30-minute window with no re-entry.", "Pair with a nearby Downtown Brooklyn meal or a separate short park block."],
      ["Bronx Zoo", "The scale and animal variety can justify a dedicated family day.", "Best for families willing to choose a few animal priorities and accept substantial outdoor walking.", "In winter (November 1 to March 25) the Children's Zoo, Monorail, Butterfly Garden, Zoo Shuttle and Budgie Landing are closed; on Holiday Lights dates, daytime entry ends at noon. Trying to see everything still eats the day.", "Treat the zoo as the anchor, select priority areas, and protect the evening.", "Single strollers rent for $16.32, doubles $21.76, wheelchairs free (read December 9); stroller parking is required at some exhibits. Last entry is 45 minutes before closing.", "Recheck tickets, exhibits, rentals, operating notices, and weather.", "Pair with a quiet evening rather than another attraction."],
      ["Statue of Liberty and Ellis Island", "The harbor trip, Statue museum, and immigration history can make one coherent older-child history day.", "Best for school-age children through teens who can handle security, ferries, standing, and a long fixed sequence.", "The ticket time starts the security queue rather than guaranteeing a ferry departure; peak waits can be long, and pedestal or crown access has separate limits.", "Use only the NPS-authorized ferry seller, choose island and access priorities, and take an early departure if visiting both islands.", "Bring only allowed items and plan food, restrooms, weather, and mobility for the full sequence.", "Check current ferry tickets, security rules, closures, pedestal or crown access, and weather.", "Pair only with The Battery or a simple Downtown meal."],
      ["Top of the Rock", "A timed observation deck gives skyline-focused older children a clear, contained payoff.", "Best for school-age children through teens who value the view enough to justify the ticket.", "Poor visibility, weather, crowded sunset windows, security, and premium pricing can reduce the value.", "Check visibility and choose a time that fits meals and energy; do not make it the mandatory answer for every first trip.", "Use bathrooms and food before the timed entry, then keep the next stop simple.", "Check current ticket terms, visibility, weather handling, and temporary deck closures.", "Pair with Rockefeller Center or one nearby meal."]
    ],
    clusterEyebrow: "Next planning decision",
    clusterTitle: "Continue from the shortlist",
    clusterLinks: [
      ["New York City with teens", "Use the specialist when an older child should choose the skyline, media, art, live-performance, sports, or neighborhood anchor and the exact age, ticket, sensory, or evening rule matters.", "./new-york-city-with-teens.html", "Open New York City with teens"],
      ["Where to stay in New York City", "Choose the base before final activity order. Upper West Side, Midtown, Downtown, Brooklyn, and Queens create different transport and reset patterns; named hotels remain a separate comparison job.", "../where-to-stay/new-york-city-with-kids.html", "Compare New York City stay areas"],
      ["New York City family itinerary", "Turn one activity anchor, one flexible block, meals, and a weather swap into a realistic one-, two-, or three-day sequence.", "../family-itinerary/new-york-city-with-kids.html", "Build the New York City family itinerary"],
      ["Snow tubing near New York City", "For a winter day out of the city, compare snow tubing parks by minimum height, riding with a parent and price for a family of 4.", "../ski/snow-tubing-near-new-york-city-with-kids.html", "Open snow tubing near New York City with kids"]
    ],
    officialChecksEyebrow: "Before locking the day",
    officialChecksTitle: "Four checks that can change the shortlist",
    officialChecks: [
      ["Large museums and timed tickets", "AMNH, Intrepid, and Top of the Rock use different ticket, add-on, access, and weather rules. Choose the exact anchor first and verify its current terms.", [["https://www.amnh.org/plan-your-visit", "AMNH plan your visit"], ["https://intrepidmuseum.org/plan-your-visit/visitor-information/tickets", "Intrepid Museum tickets"], ["https://www.rockefellercenter.com/tickets/top-of-the-rock-observation-deck", "Top of the Rock tickets"]]],
      ["Younger children and strollers", "CMOM checks strollers at entry, the Transit Museum's historic station has no elevator at its main entrance, and Central Park paths vary. Verify the exact setup instead of assuming a citywide stroller verdict.", [["https://cmom.org/visit/", "CMOM plan your visit"], ["https://www.nytransitmuseum.org/know-before-you-visit/", "Transit Museum know before you visit"], ["https://www.centralparknyc.org/downloadable-maps", "Central Park maps"]]],
      ["Free and outdoor choices", "The Staten Island Ferry, Central Park, Brooklyn Bridge Park, and High Line do not require general admission, but service, weather, playground, restroom, elevator, and operating status can still change the plan.", [["https://www.nyc.gov/html/dot/html/ferrybus/siferryschedule.shtml", "Staten Island Ferry schedule"], ["https://brooklynbridgepark.org/about/", "Brooklyn Bridge Park visitor information"], ["https://www.thehighline.org/visit/", "High Line visit information"]]],
      ["Long and outer-borough days", "Statue and Ellis, the Bronx Zoo, and NYSCI are deliberate commitments. Recheck ferry security and tickets, current zoo exhibits and rentals, and NYSCI admission or add-ons before building the route.", [["https://www.nps.gov/stli/planyourvisit/index.htm", "Statue of Liberty and Ellis Island planning"], ["https://bronxzoo.com/plan-your-visit", "Bronx Zoo plan your visit"], ["https://tickets.nysci.org/Info.aspx?EventID=3", "New York Hall of Science admission"]]]
    ],
    visibleFaqs: true,
    faqs: [
      ["What are the best things to do in New York City with kids?", "Start with the child's interests and the family's base rather than one universal ranking: Central Park and AMNH for an Upper West Side day, harbor history or the free Staten Island Ferry for Downtown, CMOM or the Transit Museum for many younger children, and Intrepid, Top of the Rock, High Line, NYSCI, or the Bronx Zoo for more specific interests."],
      ["What can families do for free in New York City?", "Central Park, the Staten Island Ferry, Brooklyn Bridge Park, and the High Line are the clearest no-admission choices in this comparison. Transport, food, weather, service changes, and optional nearby experiences still affect the day's cost."],
      ["What is a useful rainy-day activity in New York City with kids?", "Choose one substantial indoor anchor by age and location: AMNH for broad natural history, CMOM for ages 0-6, Intrepid for aviation and space interests, the Transit Museum for train-focused children who can manage its stair access, or NYSCI for a deliberate Queens science day. Indoor does not guarantee low crowds, easy stroller access, or a short route."]
    ],
    sourcesIntro: "Venue facts checked December 9, 2026 (some December 8). Read December 9: Children's Museum visit page (strollers not allowed in exhibit areas, free stroller check; Tuesday to Sunday), Statue of Liberty planning (Statue City Cruises is the only authorized seller; ticket time is when to join security, waits can top an hour), Bronx Zoo plan your visit (winter hours and closures, rentals), Intrepid tickets, Hall of Science visit (children 2-17; strollers allowed throughout) and the Rockefeller Center tickets page (Top of the Rock timed admission from $42, ages not stated, so not priced in the table). Read December 8: Transit Museum know before you visit (no elevator, two flights of stairs, most of it without climate control), High Line visit (elevators at four locations), Natural History accessibility, Brooklyn Bridge Park FAQs, Central Park visit and the Staten Island Ferry schedule. Ticket prices read November 2, 2026 (Intrepid November 1); the December reads showed the same Children's Museum, Transit Museum, Intrepid and Hall of Science prices. Recheck tickets, hours, exhibits, access, service, weather and visibility for your date.",
    sources: [
      ["Statue of Liberty ferry fees (NPS)", "https://www.nps.gov/stli/planyourvisit/fees.htm"],
      ["Bronx Zoo hours and rates", "https://bronxzoo.com/plan-your-visit/hours-and-rates"],
      ["New York Hall of Science tickets", "https://nysci.org/tickets"],
      ["Central Park maps", "https://www.centralparknyc.org/downloadable-maps"],
      ["AMNH plan your visit", "https://www.amnh.org/plan-your-visit"],
      ["Staten Island Ferry schedule", "https://www.nyc.gov/html/dot/html/ferrybus/siferryschedule.shtml"],
      ["CMOM plan your visit", "https://cmom.org/visit/"],
      ["Top of the Rock tickets", "https://www.rockefellercenter.com/tickets/top-of-the-rock-observation-deck"],
      ["Brooklyn Bridge Park playgrounds", "https://brooklynbridgepark.org/places-to-see/playgrounds/"],
      ["Brooklyn Bridge Park visitor information", "https://brooklynbridgepark.org/about/"],
      ["Intrepid Museum tickets", "https://intrepidmuseum.org/plan-your-visit/visitor-information/tickets"],
      ["Transit Museum know before you visit", "https://www.nytransitmuseum.org/know-before-you-visit/"],
      ["New York Hall of Science admission", "https://tickets.nysci.org/Info.aspx?EventID=3"],
      ["Bronx Zoo plan your visit", "https://bronxzoo.com/plan-your-visit"],
      ["Statue of Liberty and Ellis Island planning", "https://www.nps.gov/stli/planyourvisit/index.htm"],
      ["Statue of Liberty security rules", "https://www.nps.gov/stli/planyourvisit/safety.htm"],
      ["High Line visit information", "https://www.thehighline.org/visit/"],
      ["Rockefeller Center tickets (Top of the Rock prices)", "https://www.rockefellercenter.com/buy-tickets/skyline-views/"],
      ["New York Hall of Science visitor information", "https://nysci.org/visit"],
      ["AMNH accessibility (strollers)", "https://www.amnh.org/plan-your-visit/accessibility"],
      ["Brooklyn Bridge Park FAQs", "https://brooklynbridgepark.org/about/faqs/"],
      ["Central Park visit", "https://www.centralparknyc.org/visit"],
      ["Bronx Zoo giraffe photo source and license", "https://commons.wikimedia.org/wiki/File:Rothschild%27s_giraffes_(Giraffa_camelopardalis_rothschildi)_at_Bronx_Zoo_browsing_August_2026.jpg"]
    ]
  }
};

// Las Vegas with kids: the comparison table is built from the same records as the schema and the evidence report.
activityPages["things-to-do/las-vegas-with-kids.html"].rows = activityPages["things-to-do/las-vegas-with-kids.html"].costFrictionIndex
  .map((r) => [r.name, `${r.familyAdmissionEstimate}\n${r.costBasis}`, r.why, `${r.timeEstimate}, ${r.zone}`, r.currentCheck]);
activityPages["things-to-do/las-vegas-with-kids.html"].rowLinks = Object.fromEntries(activityPages["things-to-do/las-vegas-with-kids.html"].costFrictionIndex.map((r) => [r.name, r.linkUrl || r.officialUrl]));

export const stayPages = {
  "where-to-stay/san-diego-with-kids.html": {
    shortened: true, // D52 (#12): checks, FAQ, sources and next-guide links open on tap or as a list
    title: "Where to Stay in San Diego With Kids: 5 Areas Compared",
    description:
      "Compare five San Diego areas for a family trip by beach access, first-day routes, car needs, midday resets, hotel patterns, and nearby kid activities.",
    city: "San Diego",
    schemaName: "San Diego family stay area options",
    stayTool: true,
    hideHotelSection: true,
    baseReplacements: [
      ["<h1>Where to stay in San Diego with kids</h1>", "<h1>Where to Stay in San Diego With Kids: 5 Areas Compared</h1>"],
      ["<p>Compare five San Diego areas by beach access, activity routes, car needs, hotel style, and midday-reset practicality, then move to a shortlist of specific hotels.</p>", "<p>Want a pool and the bay? Mission Bay. Want a kitchen and free breakfast? Downtown. Want the beach itself? Coronado.</p>"],
      ["<p><strong>Last updated:</strong> July 20, 2026</p>", "<p><strong>Area and transit sources checked:</strong> November 9, 2026 (some pages November 1-3 or November 14; dates under Sources)</p>"],
      // Q21 step 3 (2026-11-08): the stay page shows two of its five bases (Downtown seen from Coronado), not the shared zoo photo.
      ["<img src=\"../images/san-diego-zoo.webp\" alt=\"A red panda at the San Diego Zoo.\" width=\"1600\" height=\"1066\" class=\"intrinsic-photo\" loading=\"eager\" fetchpriority=\"high\" decoding=\"async\">", "<img src=\"../images/san-diego-skyline-dusk-2015.webp\" style=\"object-position:50% 45%\" width=\"1600\" height=\"1070\" loading=\"eager\" fetchpriority=\"high\" decoding=\"async\" alt=\"Downtown San Diego's towers lit at dusk across San Diego Bay, seen from Coronado, with their lights reflected in the calm water.\">"],
      ["<figcaption>Photo: Lance Anderson, Wikimedia Commons, CC0. <a href=\"https://commons.wikimedia.org/wiki/File:San_Diego_Zoo,_San_Diego,_United_States_(Unsplash_QZwf5yNopUo).jpg\">License and source</a>.</figcaption>", "<figcaption>Downtown across the bay from Coronado, two of the five bases below; March 2015 (an older photo). Photo: russellstreet via <a href=\"https://commons.wikimedia.org/wiki/File:San_Diego_skyline_at_dusk_from_Coronado_2015.jpg\">Wikimedia Commons</a>, <a href=\"https://creativecommons.org/licenses/by-sa/2.0/\">CC BY-SA 2.0</a>. Resized and cropped.</figcaption>"]
    ],
    quickHeading: "Five areas, matched to different family trips",
    matrixHeading: "Compare the five bases side by side",
    areaNote: "Which area suits which family is our judgment. Check the exact hotel, route, price and room before you book.",
    areaHeaders: ["Area", "Best starting point for", "Main compromise", "Getting around", "Nap or rest break", "Hotel pattern", "Nearby anchors"],
    quick: [
      ["Pool, bay and slower days", "Mission Bay", "Our first pick for little kids: 6 of our 12 hotels are resorts here or next door in Pacific Beach, and Visit San Diego names SeaWorld and Belmont Park as nearby."],
      ["Coast, aquarium and La Jolla days", "La Jolla", "For La Jolla Shores beach and Birch Aquarium. Expect a drive to the zoo, SeaWorld and Downtown."],
      ["Restaurants and an urban base", "Downtown / Little Italy", "For Waterfront Park, restaurants and the trolley. Homewood has full kitchens and free breakfast; parking there is valet only."],
      ["Beach-first resort trip", "Coronado", "For beach days at the hotel. The zoo, SeaWorld and La Jolla are all trips off the island."],
      ["Central driving base", "Mission Valley / Hotel Circle", "For a car trip all over the city. Our 12-hotel guide has none here; our rooms guide has a Homewood with kitchens near the zoo."]
    ],
    rows: [
      ["Mission Bay", "Pool, bay and resort-centered days", "Routes to coast, Downtown, or North County vary by hotel and day", "Compare current routes from the exact hotel to the first two activity anchors", "Time the trip back from each stop", "Resorts, family hotels and some larger-room options", "Mission Bay Park, Belmont Park (Giant Dipper coaster) and SeaWorld, named by Visit San Diego"],
      ["La Jolla", "Coastal mornings, Birch Aquarium and La Jolla time", "Slopes, parking and cross-city routes vary", "Blue Line trolley stops include UC San Diego and UTC, in the campus area (MTS). Test hotel-to-activity routes, parking, crossings, and whether a car is needed", "Time the return from each planned stop to the exact hotel", "Coastal, boutique and higher-end hotels", "La Jolla Shores, Cove area and Birch Aquarium"],
      ["Downtown / Little Italy", "Waterfront stops, restaurants and an urban base", "Room size, noise and parking vary by property", "Green Line stops include Santa Fe Depot, County Center/Little Italy, Seaport Village and Gaslamp Quarter (MTS). Test walking or transit for planned stops and map every other route", "Check the trip back from each stop against nap time", "Urban hotels and suite properties", "Waterfront Park splash fountains and the Sunday Little Italy Mercato, named by Visit San Diego"],
      ["Coronado", "A beach-first stay with resort time", "Mainland routes and timing vary by hotel and destination", "Flagship ferry one-way tickets start at $9 (read Dec 4; no child price shown). Compare the exact drive, ferry, or bus sequence for planned mainland days", "Time the return before relying on the hotel for a midday break", "Beach resorts and inns", "Coronado Beach, Hotel del Coronado and Ferry Landing bike and paddleboard rentals, named by Visit San Diego"],
      ["Mission Valley / Hotel Circle", "Driving days all over the city", "Neighborhood feel and walkability vary by exact property", "Green Line stops include Fashion Valley, Mission Valley Center and Old Town; Hotel Circle is not a listed stop (MTS). Compare property-level driving and trolley routes", "Time the drive back for naps; central does not always mean quick", "Chain hotels, suites and value-oriented options", "Visit San Diego: within a 10-minute drive of the zoo, SeaWorld and the Gaslamp (traffic not stated)"]
    ],
    bookingHeading: "Choose the area first, then verify the exact hotel",
    clusterHeading: "Move from the chosen area to a named hotel",
    bookingChecks: [
      ["Map the first two days", "Compare each hotel against the family's first two activity days, meals, and likely midday return. A central-looking area can still create awkward routes."],
      ["Check the sleep setup", "Confirm beds, occupancy, sofa-bed wording, crib or rollaway availability, connecting-room rules, elevator access, and room-location requests for the exact room type."],
      ["Compare the nightly total", "Use the same dates and occupancy, then compare taxes, parking, resort fees, breakfast, and likely transport costs rather than the headline room rate alone."],
      ["Confirm the make-or-break amenity", "If the pool, kitchen, breakfast, laundry, beach access, or quiet room request is essential, check the current property page and ask the hotel when the published answer is unclear."],
      ["Kids 5 and under ride free; older kids may too", "MTS: kids 5 and under ride free on buses and trolleys; ages 6 to 18 ride free with a Youth PRONTO card or app account and proof of age (pilot through June 30, 2027). Adults pay $3 a ride or $7 for an earned day pass. MTS does not say how visiting kids get a youth account; ask before counting on it. Read Nov 9, 2026."]
    ],
    sourcesIntro: "Visit San Diego family neighborhoods and Mission Valley pages and MTS trolley and youth-fare pages read November 9, 2026. Flagship ferry page re-read December 4, 2026 (unchanged since November 1). Zoo, Birch Aquarium and Balboa Park parking pages read November 1-3, 2026. Bahia and Mission Bay Resort FAQ pages, the Homewood hotel page, the county beach and bay page and the city Mission Valley planning page checked November 14, 2026. Recheck routes, fares, beach status and hotel fees near the trip.",
    sources: [
      ["Visit San Diego: 13 kid-pleasing neighborhoods", "https://www.sandiego.org/plan-your-trip/article/explore-13-kid-pleasing-neighborhoods"],
      ["Visit San Diego: Mission Valley", "https://www.sandiego.org/beaches-neighborhoods/mission-valley"],
      ["MTS Trolley lines and stations", "https://www.sdmts.com/transit-services/trolley"],
      ["MTS free transit for youth 18 and under", "https://www.sdmts.com/free-transit-youth-18-and-under-pronto"],
      ["City of San Diego Mission Valley planning", "https://www.sandiego.gov/planning/community-plans/mission-valley/planning-studies-reports"],
      ["County beach and bay status", "https://www.sandiegocounty.gov/content/sdc/deh/lwqd/beachandbay.html"],
      ["San Diego Zoo plan your visit", "https://zoo.sandiegozoo.org/plan-your-visit"],
      ["Birch Aquarium plan your visit", "https://aquarium.ucsd.edu/plan-your-visit"],
      ["Balboa Park parking", "https://balboapark.org/plan-your-visit/parking/"],
      ["Flagship Coronado ferry (operator)", "https://www.flagshipsd.com/cruises/flagship-ferry"],
      ["Bahia Resort Hotel FAQ", "https://www.bahiahotel.com/faqs"],
      ["San Diego Mission Bay Resort FAQ", "https://www.missionbayresort.com/faq/"],
      ["Homewood Suites San Diego Downtown/Bayside", "https://www.hilton.com/en/hotels/sanhahw-homewood-suites-san-diego-downtown-bayside/"]
    ],
    clusterLinks: [
      ["Compare 12 family hotels", "Use the separate hotel shortlist after choosing an area. Compare named properties by rough nightly price, room setup, pool and kitchen facts, sampled online-review themes, and a Google Maps link for each hotel.", "./san-diego-family-hotels.html", "Compare 12 San Diego family hotels"],
      ["Things to do in San Diego", "Use the activity guide to decide whether your hotel should optimize for the zoo, Mission Bay, La Jolla, Coronado, or Balboa Park.", "../things-to-do/san-diego-with-kids.html", "Open San Diego things to do with kids"],
      ["San Diego family itinerary", "Match the stay base to a realistic 1-day, 2-day, 3-day, toddler, teen, or rainy-day route before booking.", "../family-itinerary/san-diego-with-kids.html", "Open the San Diego family itinerary"],
      ["Toddler-specific planning", "If naps, stroller exits, and short sessions drive the trip, cross-check Mission Bay, zoo bus tour, Birch Aquarium, and time back at the hotel.", "../things-to-do/san-diego-with-toddlers.html", "Open San Diego with toddlers"],
      ["Teen-specific planning", "If older kids need coast, food, and less little-kid pacing, use the teen guide before committing to a beach or urban base.", "../things-to-do/san-diego-with-teens.html", "Open San Diego with teens"]
    ],
    faqs: []
  },
  "where-to-stay/las-vegas-with-kids.html": {
    title: "Where to Stay in Las Vegas With Kids: 6 Areas Compared",
    description:
      "Compare 6 Las Vegas areas for a family of 4: weekend prices, nightly hotel fees, parking, which pools close in winter, and how to get around without a car.",
    city: "Las Vegas",
    schemaName: "Las Vegas areas for families",
    constraintLed: true,
    quickEyebrow: "Quick answer",
    matrixEyebrow: "Compare areas",
    matrixWrapperClass: "lv-stay-matrix",
    clusterEyebrow: "Next steps",
    removeGeneratedBodySections: true,
    hideHotelSection: true,
    visibleFaqs: true,
    baseReplacements: [
      ["<h1>Where to stay in Las Vegas with kids</h1>", "<h1>Where to Stay in Las Vegas With Kids: 6 Areas Compared</h1>"],
      ["<p>Compare the best family areas in Las Vegas by stroller ease, room size risk, parking, walkability, noise, pool access, and attraction proximity.</p>", "<p>First trip? Center Strip. Tight budget? South Strip. A kitchen and free parking? South of the Strip, with a car.</p>"],
      ["<p><strong>Last updated:</strong> July 5, 2026</p>", "<p><strong>Hotel fees, pools, trams and bus fares checked:</strong> December 9-16, 2026 (New York-New York: May; High Roller, Downtown curfew: November 12; MGM hotel attractions: July 22)</p>"],
      ["<p><strong>How this guide was built:</strong> Family Tripwise compares official attraction and hotel information, family logistics, search-intent research, and practical planning tradeoffs like age fit, stroller friction, weather backup, nap timing, walking distance, and lodging base.</p>", "<p>Which area suits which family is our judgment, from these sources. We have not stayed at these hotels.</p>"],
      ["<img src=\"https://commons.wikimedia.org/wiki/Special:Redirect/file/Bellagio%20fountain%20show%202010%20las%20vegas.JPG\" alt=\"The Bellagio fountains and Las Vegas Strip at night.\" loading=\"eager\" decoding=\"async\">", "<img src=\"https://commons.wikimedia.org/wiki/Special:Redirect/file/Las%20Vegas%20Strip%20Skyline%20Panoramic%20View%20The%20STRAT%20Hotel%20Observation%20Deck.jpg?width=1600\" style=\"object-position:50% 60%\" alt=\"The Las Vegas Strip from high above, looking south: hotel towers in front, then the Sphere, the airport runways and mountains under a clear sky.\" width=\"1600\" height=\"733\" loading=\"eager\" fetchpriority=\"high\" decoding=\"async\">"],
      ["<figcaption>Photo: chensiyuan, Wikimedia Commons, CC BY-SA 4.0. <a href=\"https://commons.wikimedia.org/wiki/File:Bellagio_fountain_show_2010_las_vegas.JPG\">License and source</a>.</figcaption>", "<figcaption>The Las Vegas Strip looking south from The STRAT tower, October 2025. Photo: <a href=\"https://david.aughinbaugh.com\">Robert Conforti for the David Aughinbaugh II Photo Collection</a> via <a href=\"https://commons.wikimedia.org/wiki/File:Las_Vegas_Strip_Skyline_Panoramic_View_The_STRAT_Hotel_Observation_Deck.jpg\">Wikimedia Commons</a>, <a href=\"https://creativecommons.org/licenses/by/4.0/\">CC BY 4.0</a>. Resized and cropped.</figcaption>"]
    ],
    quickHeading: "Pick your area in one minute",
    quick: [
      ["First trip", "Center Strip", "The Bellagio fountains and the High Roller are here. Vdara has kitchenettes and no casino."],
      ["Tight budget", "South Strip", "Excalibur is a lower-price hotel with a castle theme. A free tram links it with Luxor and Mandalay Bay."],
      ["Free shows, indoor rides", "North Strip", "Circus Circus has free circus acts (Friday to Monday when we checked) and an indoor ride park. Resorts World is newer and costs more."],
      ["Old Vegas", "Downtown", "Neon Museum, Mob Museum and the Fremont Street light show. Loud and late; better for a visit than a base with little kids."],
      ["Kitchen and free parking", "South of the Strip", "Tahiti Village and Cancun Resort have one- and two-bedroom units. You need a car or a ride."],
      ["Hiking and quiet", "Summerlin", "Red Rock resort is the base for Red Rock Canyon days, with bowling and a cinema on site."]
    ],
    matrixHeading: "What each area is like with kids",
    areaHeaders: ["Area", "Good for", "Near it", "Getting around", "The catch"],
    rows: [
      ["Center Strip", "A first trip", "Bellagio, High Roller, Aria", "Free tram: Bellagio, Vdara, Aria, Park MGM. Monorail stations behind the east-side hotels", "Big hotels mean long indoor walks. Our 2 hotels here list valet parking only"],
      ["South Strip", "A lower price, or a big resort", "Shark Reef aquarium, Big Apple Coaster", "Free tram: Excalibur, Luxor, Mandalay Bay. Monorail starts at MGM Grand", "Nightly hotel fees of about $51 to $62. Most pools close for winter"],
      ["North Strip", "Indoor rides and free circus acts", "Adventuredome, Circus Circus, the STRAT", "Deuce bus along the Strip; Monorail ends at SAHARA", "Farther from the fountains and the South Strip sights"],
      ["Downtown / Fremont", "A short stay built around museums", "Neon Museum, Mob Museum, Fremont Street", "Deuce bus to the Strip", "Light shows every hour until 2 a.m. Under-18s need a parent with them from 9 p.m. on Fridays, Saturdays and holidays; the Strip has the same rule"],
      ["South of the Strip", "Cooking, free parking and more space", "Las Vegas Boulevard, south of the big resorts", "Drive or ride. Tahiti Village's hotel fee includes a shuttle; ask where it stops", "Plan on a drive or ride to the main sights"],
      ["Summerlin (west side)", "Nature days and resort time", "Red Rock Canyon, Downtown Summerlin", "Drive or ride. The canyon has no public transit", "The Strip is a drive away, so plan one Strip day, not three"]
    ],
    areaNote: "Use the area to make a short list, then pick the exact hotel. Two hotels in one area can differ by hundreds of dollars a night.",
    bookingHeading: "Three things that change the price or the plan",
    bookingChecks: [
      ["Add the nightly hotel fee", "Nine of our 10 hotels charge one, about $40 to $62 a night, and Google's price may not include it. Parking adds $20 to $45 a day at most Strip hotels. Compare the final total on the booking screen."],
      ["Check which pool is open", "Many Las Vegas pools close from about October or November until March. Some resorts keep one pool open and close the lazy river. Each hotel above shows what we found; ask about your dates."],
      ["Price the rides without a car", "For 2 adults and kids 5 and 8: the Deuce bus is about $20 to $24 for 24 hours (kids 5 and under free; ages 6 to 17 can qualify for half fare). The Monorail is about $42 for a 1-day pass bought online (5 and under free). Both Strip trams are free."]
    ],
    clusterHeading: "Plan the rest of the trip",
    clusterLinks: [
      ["10 family hotels", "Room size, breakfast, review themes and the holiday prices we found for our 10 guide hotels.", "./las-vegas-family-hotels.html", "Compare Las Vegas family hotels"],
      ["Things to do with kids", "Twelve picks by age, cost and weather.", "../things-to-do/las-vegas-with-kids.html", "Open Las Vegas things to do with kids"],
      ["Things to do with teens", "Ten picks, cheapest first, with the cost for a family of 4.", "../things-to-do/las-vegas-with-teens.html", "Open Las Vegas with teens"],
      ["Family itinerary", "Day plans with meals, weather swaps and hotel breaks.", "../family-itinerary/las-vegas-with-kids.html", "Open the Las Vegas family itinerary"]
    ],
    faqTitle: "Las Vegas family stay FAQ",
    faqs: [
      ["What is the best area to stay in Las Vegas with kids?", "For a first trip, start with Center Strip: the Bellagio fountains and High Roller are there, and a free tram links Bellagio, Vdara, Aria and Park MGM. On a tight budget, start with the South Strip. For a kitchen and free parking, look south of the Strip and plan on a car."],
      ["Should families stay on the Strip or off it?", "Stay on the Strip if most of your plans are there and you do not want a car. Stay off it for space, a kitchen, free parking or Red Rock Canyon. Off the Strip, add the cost and time of every drive or ride back."],
      ["Is Downtown Las Vegas good for families?", "It is a good half day: the Neon Museum, the Mob Museum and the free Fremont Street light show. Light shows run every hour from 6 p.m. to 2 a.m., so ask for a room away from Fremont Street if you stay."],
      ["Can you visit Las Vegas with kids without a car?", "Yes, if you stay on the Strip. Two free trams, the Monorail and the Deuce bus cover much of it. Red Rock Canyon has no public transit, so it needs a car or a tour."]
    ],
    sourcesIntro: "Hotel fees, parking, rooms and pools come from booking sites and hotel pages read December 15, 2026, listed on our Las Vegas family hotels page (New York-New York from a May 2026 copy; Grand Chateau's no-fee policy and $25 valet, and Red Rock's bowling and cinema, read November 5); Golden Nugget and Circus Circus listings were read December 16. Trams, Monorail and Adventuredome were read December 16; bus fares, Fremont Street and Red Rock Canyon December 9; High Roller and the Downtown curfew guide November 12; the Strip curfew and Bellagio fountains December 15-16. Shark Reef and the coaster come from MGM pages checked July 22, 2026. Hours and fares change, so check them before you go.",
    sources: [
      ["Las Vegas Monorail stations", "https://www.lvmonorail.com/stations/"],
      ["RTC fares and passes (Deuce)", "https://www.rtcsnv.com/ways-to-travel/fares-passes/"],
      ["Las Vegas Monorail ticket prices", "https://www.lvmonorail.com/ticket-information/"],
      ["Las Vegas Monorail FAQ (kids 5 and under, strollers)", "https://www.lvmonorail.com/frequently-asked-questions/"],
      ["Excalibur, Luxor and Mandalay Bay tram (Visit Las Vegas)", "https://www.visitlasvegas.com/listing/excalibur-luxor-mandalay-bay-tram/35156/"],
      ["Aria Express tram (Visit Las Vegas)", "https://www.visitlasvegas.com/listing/aria-express-tram/35658/"],
      ["Golden Nugget on Hotels.com", "https://www.hotels.com/ho152625/"],
      ["Circus Circus on Hotels.com", "https://www.hotels.com/ho118583"],
      ["Adventuredome at Circus Circus", "https://www.circuscircus.com/attractions/adventuredome/"],
      ["Bellagio fountain times on Travel Nevada (December 15)", "https://travelnevada.com/shows/fountains-of-bellagio/"],
      ["Neon Museum plan your visit (December 16)", "https://neonmuseum.org/your-visit/"],
      ["Circus Circus free circus acts", "https://www.circuscircus.com/attractions/midway-circus-shows/"],
      ["High Roller", "https://www.caesars.com/linq/things-to-do/attractions/high-roller"],
      ["Red Rock Canyon NCA", "https://www.blm.gov/programs/national-conservation-lands/nevada/red-rock-canyon"],
      ["Fremont Street Experience light-show schedule", "https://vegasexperience.com/viva-vision-light-show-schedule/"],
      ["Clark County curfew rules (the Strip)", "https://www.clarkcountynv.gov/government/departments/juvenile_justice_services/common-laws-pertaining-to-juveniles"],
      ["City of Las Vegas youth-curfew guide", "https://www.lasvegasnevada.gov/News/Blog/Detail/curfew-guide-for-families-what-teens-parents-need-to-know-this-summer"],
      ["Las Vegas Strip photo source and attribution", "https://commons.wikimedia.org/wiki/File:Las_Vegas_Strip_Skyline_Panoramic_View_The_STRAT_Hotel_Observation_Deck.jpg"],
      ["CC BY 4.0 license", "https://creativecommons.org/licenses/by/4.0/"]
    ]
  },
  "where-to-stay/new-york-city-with-kids.html": {
    title: "Where to Stay in New York City With Kids: 5 Areas Compared",
    description:
      "Compare five New York City family stay areas by the first two days, midday reset, child pace, transit and access checks, cost tradeoffs and nearby sights.",
    city: "New York City",
    schemaName: "New York City family stay area options",
    constraintLed: true,
    removeGeneratedBodySections: true,
    hideHotelSection: true,
    visibleFaqs: true,
    baseReplacements: [
      ["<h1>Where to stay in New York City with kids</h1>", "<h1>Where to Stay in New York City With Kids: 5 Areas Compared</h1>"],
      ["<p>Compare the best family areas in New York City by stroller ease, room size risk, parking, walkability, noise, pool access, and attraction proximity.</p>", "<p>Pick a base from your first two days and midday hotel breaks: park and museums, Midtown sights, the harbor, Brooklyn, or a Queens price check. Then compare named hotels.</p>"],
      ["<p><strong>Last updated:</strong> July 5, 2026</p>", "<p><strong>Area and transport sources checked:</strong> November 11, 2026</p>"],
      ["<p><strong>How this guide was built:</strong> Family Tripwise compares official attraction and hotel information, family logistics, search-intent research, and practical planning tradeoffs like age fit, stroller friction, weather backup, nap timing, walking distance, and lodging base.</p>", "<p>Area guidance is planning support, not a ranking. Station access, elevator status, walking route, room exposure, price and return pattern depend on the hotel, itinerary, date and current service.</p>"],
      ["<img src=\"https://commons.wikimedia.org/wiki/Special:Redirect/file/Central%20Park%20New%20York%20City%20New%20York%2023%20cropped.jpg\" alt=\"A bridge and trees in Central Park, New York City.\" loading=\"eager\" decoding=\"async\">", "<img src=\"https://upload.wikimedia.org/wikipedia/commons/thumb/4/45/Manhattan_Skyline_from_Brooklyn_Bridge_Park.jpg/1600px-Manhattan_Skyline_from_Brooklyn_Bridge_Park.jpg\" style=\"object-position:50% 58%\" alt=\"Lower Manhattan towers across the East River, seen from the Brooklyn Bridge Park waterfront at dusk.\" loading=\"eager\" decoding=\"async\" fetchpriority=\"high\">"],
      ["<figcaption>Photo: Jet Lowe / National Park Service, public domain via Wikimedia Commons. <a href=\"https://commons.wikimedia.org/wiki/File:Central_Park_New_York_City_New_York_23_cropped.jpg\">License and source</a>.</figcaption>", "<figcaption>Lower Manhattan seen from Brooklyn Bridge Park, July 2014 (an older photo). Downtown and Brooklyn are two of the five bases compared here. Photo: Arribas91 via <a href=\"https://commons.wikimedia.org/wiki/File:Manhattan_Skyline_from_Brooklyn_Bridge_Park.jpg\">Wikimedia Commons</a>, <a href=\"https://creativecommons.org/licenses/by-sa/3.0/\">CC BY-SA 3.0</a>. Resized and cropped.</figcaption>"]
    ],
    quickHeading: "Five useful starting points",
    quick: [
      ["Park, museum, or younger-child days", "Upper West Side", "Start here when Central Park, AMNH, and nearby flexible time shape the first two days."],
      ["Short classic-sight or Broadway trip", "Midtown", "Choose the exact subarea around the planned sights; Times Square, Bryant Park, and Grand Central are not one interchangeable base."],
      ["Harbor and Lower Manhattan days", "Downtown / Tribeca", "Start here when ferries, the Seaport, the memorial area, or downtown waterfront time lead the itinerary."],
      ["Brooklyn waterfront route", "Brooklyn Heights / Downtown Brooklyn", "Use it when Brooklyn Bridge Park and Lower Manhattan are deliberate anchors, not when every day returns to Midtown."],
      ["Room-price or Queens access check", "Long Island City", "Treat value and convenience as hypotheses until the exact hotel, station, first two days, and complete stay total are compared."]
    ],
    quickRecovery: [
      "Still choosing between areas?",
      "First check whether points, free nights, room setup, or the complete stay price already decides the hotel or area. If multiple areas still work and the first two days are not sequenced,",
      "../family-itinerary/new-york-city-with-kids.html",
      "sequence the first two days",
      "before choosing the base."
    ],
    matrixHeading: "Compare the area before the hotel",
    areaHeaders: ["Area", "Start here when", "What it simplifies", "Reset reality", "Main friction", "Nearby anchors", "Exact check"],
    rows: [
      ["Upper West Side", "Central Park, AMNH, or younger-child park-and-museum time leads the first two days", "Keeps several indoor and outdoor choices in one broad zone", "A hotel return can work only when the selected stops and exact address stay nearby", "Downtown and east-side days can add longer rides or transfers", "Central Park, AMNH, CMOM, Riverside Park", "Map the hotel entrance and both first-day routes; check station accessibility and live elevator status"],
      ["Midtown", "A short trip centers on Broadway, Bryant Park, Rockefeller Center, Grand Central, or nearby skyline stops", "Can keep several classic sights and one evening in the same broad zone", "The return depends on the exact subarea and entrance, not the word Midtown", "Crowd exposure, station access, room exposure, and hotel scale vary block by block", "Bryant Park, Broadway, Rockefeller Center, Grand Central", "Choose the exact subarea, then check entrances, planned lines, live service, and the room request"],
      ["Downtown / Tribeca", "Harbor, ferry, memorial, Seaport, or Lower Manhattan time leads the itinerary", "Keeps several downtown anchors close to the base", "Useful for downtown days; it does not shorten an uptown-heavy plan", "Repeat uptown rides and property prices can erase the area-level advantage", "Battery Park City, ferries, Seaport, Lower Manhattan", "Map ferry and attraction entrances, both first days, the uptown route, and the named hotel total"],
      ["Brooklyn Heights / Downtown Brooklyn", "Brooklyn Bridge Park and Lower Manhattan are deliberate trip anchors", "Keeps waterfront and Brooklyn time from becoming a day-trip add-on", "A return works when the family is already in Brooklyn or Lower Manhattan", "A Manhattan-heavy plan can create repeated river crossings", "Brooklyn Bridge Park, promenade, Downtown Brooklyn", "Check the exact station, lines, accessibility, walking approach, and evening return"],
      ["Long Island City", "Midtown or Queens access plus a possible room-price or room-function advantage matters", "Can make a Midtown-facing route and Gantry Plaza time more coherent", "Door-to-door return depends on the exact station and hotel entrance", "One-stop language does not prove current value, easy access, or a simple late return", "Gantry Plaza State Park, Midtown-facing waterfront, Queens routes", "Compare live service/access, the first two days, hotel entrance, room setup, and complete stay total"]
    ],
    areaNote: "Use these as route starts, not universal rankings. The exact hotel can reverse the area-level tradeoff through station access, walking route, room setup, price, block conditions, and the family's first two days.",
    bookingHeading: "Three decisions worth a closer look",
    bookingChecks: [
      ["Midtown is several different bases", "Times Square, Bryant Park, Rockefeller Center, and Grand Central create different walking and subway patterns. Pin the exact hotel entrance and the first two days before calling a Midtown room central."],
      ["Verify the whole accessible route", "Use the MTA subway map, accessible-station list, and live elevator status together. An accessible station does not guarantee the preferred entrance, transfer, elevator, or future service will work as expected."],
      ["Price cross-river bases against the itinerary", "Brooklyn and Long Island City can earn the stay when their route and room total work. Compare the complete hotel price, exact station, transfers, likely returns, and every Manhattan-heavy day before assuming better value."]
    ],
    clusterHeading: "Move from the area to the rest of the trip",
    clusterLinks: [
      ["12 family hotel options", "Compare named properties by room setup, broad total-night range, area, family logistics, and bounded recent online-review observations.", "./new-york-city-family-hotels.html", "Compare New York City family hotels"],
      ["Things to do with kids", "Use the 12-choice all-ages guide to decide whether the base should favor Central Park, Midtown, Downtown, Brooklyn, or a deliberate Queens day.", "../things-to-do/new-york-city-with-kids.html", "Open New York City things to do with kids"],
      ["Things to do with teens", "Let an older child choose a skyline, media, art, live-performance, sports, or neighborhood anchor before finalizing the base.", "../things-to-do/new-york-city-with-teens.html", "Open New York City with teens"],
      ["Family itinerary", "Sequence the first two days and one protected reset before paying for a location that only looks central on a broad map.", "../family-itinerary/new-york-city-with-kids.html", "Build the New York City family itinerary"]
    ],
    faqTitle: "New York City family stay FAQ",
    faqs: [
      ["What is a useful first area to check for a New York City family trip?", "Check the Upper West Side first when Central Park, AMNH, and younger-child park or museum days lead the trip. Use Midtown for a short classic-sight or Broadway route, Downtown for harbor-led days, Brooklyn for a deliberate waterfront plan, or Long Island City for an exact-station and total-price comparison."],
      ["Should families stay in Times Square?", "Times Square can work when Broadway and nearby Midtown sights lead a short trip. Compare the exact hotel entrance, room exposure, planned walking, station access, meal options, and first two days instead of treating all of Midtown as the same base."],
      ["Where can families compare specific New York City hotels?", "Use the Family Tripwise New York City family-hotel comparison for 12 named options with broad total-night ranges, room and amenity facts, bounded recent online-review observations, conflicts, and direct map links."]
    ],
    sourcesIntro: "Area and transport sources checked November 11, 2026. Recheck current service, elevator status, construction, events, park conditions, and exact hotel routes near the trip.",
    sources: [
      ["MTA subway maps", "https://www.mta.info/maps/subway-line-maps"],
      ["MTA accessible stations", "https://www.mta.info/accessibility/stations"],
      ["MTA elevator and escalator status", "https://www.mta.info/elevator-escalator-status"],
      ["Bryant Park", "https://www.bryantpark.org/the-park"],
      ["Battery Park City parks", "https://bpca.ny.gov/places/parks/"],
      ["Brooklyn Bridge Park visit information", "https://brooklynbridgepark.org/plan-your-visit/"],
      ["Gantry Plaza State Park", "https://parks.ny.gov/visit/state-parks/gantry-plaza-state-park"],
      ["Brooklyn Bridge Park photo source and attribution (CC BY-SA 3.0)", "https://commons.wikimedia.org/wiki/File:Manhattan_Skyline_from_Brooklyn_Bridge_Park.jpg"],
      ["CC BY-SA 3.0 license", "https://creativecommons.org/licenses/by-sa/3.0/"]
    ]
  },
  "where-to-stay/chicago-with-kids.html": {
    title: "Where to Stay in Chicago With Kids: 5 Areas Compared",
    description:
      "Compare five Chicago areas for a family trip by activity anchors, reset routine, transport plan, and main tradeoff, then move to named hotel options.",
    city: "Chicago",
    schemaName: "Chicago family stay area options",
    constraintLed: true,
    removeGeneratedBodySections: true,
    hideHotelSection: true,
    visibleFaqs: true,
    baseReplacements: [
      ["<h1>Where to stay in Chicago with kids</h1>", "<h1>Where to Stay in Chicago With Kids: 5 Areas Compared</h1>"],
      ["<p>Compare the best family areas in Chicago by stroller ease, room size risk, parking, walkability, noise, pool access, and attraction proximity.</p>", "<p>First trip? Start with River North or Streeterville: Navy Pier, the river and most of our hotels. Trip built around the dinosaurs and the aquarium? South Loop.</p>"],
      ["<p><strong>Last updated:</strong> July 5, 2026</p>", "<p><strong>Area and transport sources checked:</strong> November 8-9, 2026</p>"],
      ["<p><strong>How this guide was built:</strong> Family Tripwise compares official attraction and hotel information, family logistics, search-intent research, and practical planning tradeoffs like age fit, stroller friction, weather backup, nap timing, walking distance, and lodging base.</p>", "<p>Which area suits which family is our judgment, from these sources. We have not stayed at these hotels.</p>"],
      ["<img src=\"https://commons.wikimedia.org/wiki/Special:Redirect/file/Millennium%20park%2Cchicago.JPG\" alt=\"Millennium Park in Chicago at dusk.\" loading=\"eager\" decoding=\"async\">", "<img src=\"https://upload.wikimedia.org/wikipedia/commons/thumb/8/8f/Sue_the_T._Rex_at_the_Field_Museum.jpg/1600px-Sue_the_T._Rex_at_the_Field_Museum.jpg\" style=\"object-position:50% 9%\" alt=\"The SUE T. rex skeleton in the Field Museum's main hall, Chicago, in 2017.\" loading=\"eager\" decoding=\"async\">"],
      ["<figcaption>Photo: Behnazkhazai, Wikimedia Commons, CC BY-SA 3.0. <a href=\"https://commons.wikimedia.org/wiki/File:Millennium_park,chicago.JPG\">License and source</a>.</figcaption>", "<figcaption>SUE the T. rex at the Field Museum on the Museum Campus, March 2017 (older photo; SUE is now upstairs, <a href=\"https://www.fieldmuseum.org/page/visiting-sue-t-rex-what-know-you-go\">per the museum</a>). Photo: DiscoA340 via <a href=\"https://commons.wikimedia.org/wiki/File:Sue_the_T._Rex_at_the_Field_Museum.jpg\">Wikimedia Commons</a>, <a href=\"https://creativecommons.org/licenses/by-sa/4.0/\">CC BY-SA 4.0</a>. Resized.</figcaption>"]
    ],
    quickHeading: "Which area fits your trip",
    quick: [
      ["First city trip", "River North / Streeterville", "Our first pick. Navy Pier, the Chicago Children's Museum and Ohio Street Beach are here, and so are 6 of our 10 hotels."],
      ["Zoo days with little kids", "Lincoln Park", "For Lincoln Park Zoo (free, per Choose Chicago) and lakefront green space. We have no hotel there yet, so you would search on your own."],
      ["Downtown parks", "Loop / Millennium Park", "For Millennium Park, Maggie Daley Park and the Art Institute. Swissotel, with its Kids Suite, is our hotel here."],
      ["Museum trip", "South Loop / Museum Campus", "For the Field Museum and Shedd Aquarium. Hilton Chicago, with an indoor pool, is our hotel here."],
      ["Older kids who love food", "West Loop", "For restaurants more than sights. The museums and lakefront are separate trips, and we have no hotel there yet."]
    ],
    matrixHeading: "Compare the area before the hotel",
    areaHeaders: ["Area", "Start here when", "What it simplifies", "Transport check", "Main tradeoff", "Next step"],
    rows: [
      ["River North / Streeterville", "The river, Navy Pier, downtown meals, and classic sights dominate", "Several first-trip sights in one part of downtown", "Map the hotel to your first two stops; river crossings and station access vary", "Busy blocks, and hotels with very different rooms and prices", "Compare named downtown hotels and the complete stay"],
      ["Lincoln Park", "Zoo, lakefront green space, and neighborhood time lead the trip", "Keeps a younger-child day near Lincoln Park Zoo, which Choose Chicago calls free (read Nov 8), plus local meals", "Test the exact hotel-to-park route and every planned downtown or Museum Campus transfer", "It trades a central downtown address for a more neighborhood-led itinerary", "Choose the exact property before assuming the route works"],
      ["Loop / Millennium Park", "Millennium Park, Maggie Daley Park, the Art Institute, or Loop architecture lead", "Downtown parks and the Art Institute in one area", "Check the exact entrance, CTA station accessibility, current elevator alerts, and the return after dinner", "The best block for daytime anchors may not fit the family's evening meal or room priorities", "Map the full day, not just the morning stop"],
      ["South Loop / Museum Campus", "Field Museum, Shedd Aquarium, and lakefront time are major anchors", "Reduces the need to treat Museum Campus as an add-on to every day", "Map the exact hotel route to each museum and every separate downtown or neighborhood day", "A museum-led base can add transfers when the rest of the itinerary is elsewhere", "Compare the museum route with the complete hotel fit"],
      ["West Loop", "Restaurants and an older-kid neighborhood experience are intentional trip anchors", "Makes food and neighborhood time part of the daily plan", "Test each hotel against Loop, river, lakefront, and Museum Campus days instead of assuming centrality", "Classic waterfront and museum anchors still need separate routes", "Use the teen and hotel guides before committing"]
    ],
    areaNote: "Use these as planning starts, not universal rankings. The exact hotel matters as much as the area: check its room, walk, step-free transit, parking, noise and total price.",
    bookingHeading: "Three checks that settle the area decision",
    bookingChecks: [
      ["Put the first two days on a map", "Use exact hotel pins and attraction entrances. Include the morning stop, the trip back for a nap, dinner, and one bad-weather plan."],
      ["Plan the nap or rest break", "CTA says 110 of its 146 rail stations are accessible (read Nov 8). Check the exact station and the elevator alerts on the day, plus meals and the room routine for naps or early bedtime."],
      ["Compare named hotels", "Our Chicago hotel comparison has rooms for 4, weekend prices, hotel fees, parking, pools and kitchens for 10 hotels."]
    ],
    clusterHeading: "Move from area choice to the rest of the trip",
    clusterLinks: [
      ["10 family hotel options", "Compare named properties by trip style, room setup, rough nightly total, current amenities, sampled online-review observations, and map context.", "./chicago-family-hotels.html", "Compare Chicago family hotels"],
      ["Things to do with kids", "Use the 12-choice activity guide to decide whether the base should favor Museum Campus, Lincoln Park, downtown parks, the river, or lakefront time.", "../things-to-do/chicago-with-kids.html", "Open Chicago things to do with kids"],
      ["Things to do with teens", "Let an older child choose an architecture, skyline, museum, food, or lakefront anchor before finalizing the base.", "../things-to-do/chicago-with-teens.html", "Open Chicago with teens"],
      ["Family itinerary", "See the days laid out, with rest time, before you pay for a location.", "../family-itinerary/chicago-with-kids.html", "Open the Chicago family itinerary"]
    ],
    faqTitle: "Chicago family stay FAQ",
    faqs: [
      ["What is a useful first area to check for a Chicago family trip?", "Check River North or Streeterville first when the river, Navy Pier, downtown meals, and classic sights lead the trip. Compare Lincoln Park for a neighborhood-and-zoo plan, the Loop for downtown parks and culture, South Loop for Museum Campus, or West Loop for a food-led older-kid visit."],
      ["Where can families compare specific Chicago hotels?", "Use the Family Tripwise Chicago family-hotel comparison for ten named options with rough nightly totals, room and amenity facts, sampled recent online-review observations and conflicts, and direct map links."],
      ["Should a family rent a car in Chicago?", "Decide from the exact itinerary and hotel. Compare CTA and rideshare routes, current station accessibility and elevator alerts, hotel parking, and any car-seat needs before choosing; an area name alone does not settle the question."]
    ],
    sourcesIntro: "River North, Streeterville and West Loop area pages read November 9, 2026. Streeterville's page calls Navy Pier \"family-friendly\" and lists the Chicago Children's Museum and Ohio Street Beach. The River North and West Loop pages name no family picks (mostly museums, restaurants and live music). Area overview, Lincoln Park, Loop, South Loop and CTA pages checked November 8, 2026. Recheck current service, elevator status, construction, events, and exact hotel routes near the trip.",
    sources: [
      ["Choose Chicago where-to-stay area overview", "https://www.choosechicago.com/blog/hotels/where-to-stay-in-chicago/"],
      ["Choose Chicago River North", "https://www.choosechicago.com/neighborhoods/river-north/"],
      ["Choose Chicago Streeterville", "https://www.choosechicago.com/neighborhoods/streeterville/"],
      ["Choose Chicago Lincoln Park", "https://www.choosechicago.com/neighborhoods/lincoln-park/"],
      ["Choose Chicago Loop", "https://www.choosechicago.com/neighborhoods/loop/"],
      ["Choose Chicago South Loop", "https://www.choosechicago.com/neighborhoods/south-loop/"],
      ["Choose Chicago West Loop", "https://www.choosechicago.com/neighborhoods/west-loop/"],
      ["CTA maps", "https://www.transitchicago.com/maps/"],
      ["CTA accessible transit", "https://www.transitchicago.com/accessibility/default.aspx"],
      ["CTA system and elevator alerts", "https://www.transitchicago.com/alerts/"],
      ["Field Museum photo source and attribution (CC BY-SA 4.0)", "https://commons.wikimedia.org/wiki/File:Sue_the_T._Rex_at_the_Field_Museum.jpg"],
      ["CC BY-SA 4.0 license", "https://creativecommons.org/licenses/by-sa/4.0/"],
      ["Field Museum: where SUE is now (read Nov 7, 2026)", "https://www.fieldmuseum.org/page/visiting-sue-t-rex-what-know-you-go"]
    ]
  },
  "where-to-stay/san-antonio-with-kids.html": {
    shortened: true, // D52 (#12): checks, FAQ, sources and next-guide links open on tap or as a list
    title: "Where to Stay in San Antonio With Kids: 5 Areas Compared",
    description:
      "Compare five San Antonio family stay areas by the first two days, midday reset, transport reality, theme-park anchor, main friction, and exact hotel check.",
    city: "San Antonio",
    schemaName: "San Antonio family stay area options",
    constraintLed: true,
    removeGeneratedBodySections: true,
    hideHotelSection: true,
    visibleFaqs: true,
    baseReplacements: [
      ["<h1>Where to stay in San Antonio with kids</h1>", "<h1>Where to Stay in San Antonio With Kids: 5 Areas Compared</h1>"],
      ["<p>Compare the best family areas in San Antonio by stroller ease, room size risk, parking, walkability, noise, pool access, and attraction proximity.</p>", "<p>First trip? Downtown, near the Alamo and the River Walk, where 8 of our 12 hotels are. Mostly here for SeaWorld? Westover Hills. For Six Flags? La Cantera.</p>"],
      ["<p><strong>Last updated:</strong> July 5, 2026</p>", "<p><strong>Area and transport sources checked:</strong> November 7-9, 2026 (DoSeum and zoo visit pages: December 8, 2026)</p>"],
      ["<p><strong>How this guide was built:</strong> Family Tripwise compares official attraction and hotel information, family logistics, search-intent research, and practical planning tradeoffs like age fit, stroller friction, weather backup, nap timing, walking distance, and lodging base.</p>", "<p>Which area suits which family is our judgment, from these sources. We have not stayed at these hotels.</p>"],
      ["<img src=\"https://commons.wikimedia.org/wiki/Special:Redirect/file/The%20San%20Antonio%20River%20Walk.jpg\" alt=\"The San Antonio River Walk with paths and restaurants along the water.\" loading=\"eager\" decoding=\"async\">", "<img src=\"https://commons.wikimedia.org/wiki/Special:Redirect/file/The%20San%20Antonio%20River%20Walk.jpg?width=1280\" alt=\"The San Antonio River Walk with paths and restaurants along the water.\" width=\"1280\" height=\"960\" loading=\"eager\" decoding=\"async\" fetchpriority=\"high\">"],
      ["<figcaption>Photo: Matt Harriger, Wikimedia Commons, CC BY-SA 2.0. <a href=\"https://commons.wikimedia.org/wiki/File:The_San_Antonio_River_Walk.jpg\">License and source</a>.</figcaption>", "<figcaption>Photo: Matt Harriger via <a href=\"https://commons.wikimedia.org/wiki/File:The_San_Antonio_River_Walk.jpg\">Wikimedia Commons</a>, <a href=\"https://creativecommons.org/licenses/by-sa/2.0/\">CC BY-SA 2.0</a>. No editorial changes; Family Tripwise serves a resized copy.</figcaption>"]
    ],
    quickHeading: "Which area fits your trip",
    quick: [
      ["First trip with classic sights", "Downtown / River Walk", "Our first pick. The Alamo, the River Walk and Hemisfair are here, plus four hotels with free breakfast."],
      ["Pearl, food, and Museum Reach", "Pearl / Museum Reach", "For the Pearl district's food and the north end of the River Walk. We have no hotel there yet."],
      ["Younger-child museum and zoo days", "Broadway / Brackenridge / Alamo Heights", "For The DoSeum, the zoo and Brackenridge Park, with a car. We have no hotel there yet."],
      ["SeaWorld or west-side resort trip", "Westover Hills / SeaWorld", "For SeaWorld, Aquatica or days at a resort pool. Hyatt Hill Country and Wild Oak are here; Downtown is a separate trip."],
      ["Six Flags and La Cantera trip", "La Cantera / Six Flags", "For Six Flags and a resort day. Visit San Antonio puts it about 25 minutes north of Downtown."]
    ],
    matrixHeading: "Compare the base before the hotel",
    matrixWrapperClass: "teen-comparison",
    areaHeaders: ["Area", "Start here when", "What it simplifies", "Nap or rest break", "Getting around", "Main friction", "Exact check"],
    rows: [
      ["Downtown / River Walk", "The Alamo, Downtown River Walk, Hemisfair, and central meals lead the first two days", "Keeps several first-visit anchors in the same broad district", "A hotel return works only when the exact entrance and planned stops stay close", "May work without a car. Bus day passes: about $8.20 for 2 adults + 2 kids 5-13", "River-level access, crowds, events, room exposure, parking, and price vary by block and hotel", "Map the hotel entrance, River Walk access point, first two days, and complete hotel total"],
      ["Pearl / Museum Reach", "Pearl, Museum Reach, food, or the northern river corridor leads the plan", "Keeps Pearl meals and part of the river experience near the base", "Useful for Pearl-led time; it does not make every Downtown or theme-park return short", "Visit San Antonio suggests walking the River Walk's Museum Reach to Pearl (read Nov 8). Walking, river routes, rideshare, car, and VIA usefulness still depend on the exact hotel and stop", "Hotel inventory, price, and access to other signature sights can narrow the area advantage", "Compare exact hotel options, river access, both first-day routes, and the Downtown return"],
      ["Broadway / Brackenridge / Alamo Heights", "The DoSeum, zoo, Brackenridge Park, Witte, or local meals shape younger-child days", "Can keep several cultural-corridor anchors in one broad zone", "Depends on the hotel; check the trip back before you count on naps there", "Plan on exact car, rideshare, or VIA routes for Downtown and every other zone. DoSeum parking and the zoo garage are free (zoo garage in zoo hours; read Dec 8)", "Hotels and walk-out meal options vary across a broad corridor", "Pin the hotel, attraction entrances, meals, transport, and the complete room setup"],
      ["Westover Hills / SeaWorld", "SeaWorld, Aquatica, or a west-side resort is a main trip anchor", "SeaWorld and a resort pool close together", "Useful on park/resort days; Downtown, Pearl, zoo, and Six Flags remain separate trips", "Plan on a car or rideshare", "A park-adjacent label does not establish the room, pool, fee, meal, or gate route", "Confirm the exact park plan, hotel-to-gate route, room function, total price, and every central-city day"],
      ["La Cantera / Six Flags", "Six Flags, a La Cantera resort day, or nearby meals and shopping lead the trip", "Six Flags and a resort close together", "Useful for Six Flags/resort days; it does not shorten SeaWorld or Downtown returns", "Visit San Antonio puts it about 25 minutes north of Downtown (it does not say by car or bus). Plan exact car or rideshare routes and price every Downtown visit separately", "This is a car-based base unless the exact trip stays within the district", "Confirm park dates, exact hotel route, room and pool function, complete price, and central-city plan"]
    ],
    areaNote: "The exact hotel matters as much as the area: check its River Walk entrance, room, parking and total price.",
    bookingHeading: "Three checks before you book",
    bookingChecks: [
      ["The River Walk is not one interchangeable hotel pin", "Downtown River Walk and Museum Reach create different routes. The River Walk site has accessibility maps for the Downtown River Bend (accessible entrances and routes) and Museum Reach, read Nov 7. Use them, then pin the exact hotel entrance, river access point, attraction entrances, and likely midday return."],
      ["SeaWorld and Six Flags are different stay bases", "Westover Hills/SeaWorld and La Cantera/Six Flags solve different park and resort days. Map both parks and your Downtown days before you treat them as one area. VIA bus fares: adults $1.30 a ride or $2.75 a day pass; kids 5-13 $0.65 a ride or $1.35 a day pass; 4 and under free (read Nov 7)."],
      ["Choose the area, then compare the named hotel", "Our 12-hotel guide has rooms for 4, weekend prices, hotel fees, parking, pools, breakfast and kitchens."]
    ],
    clusterHeading: "Move from the base to the rest of the trip",
    clusterLinks: [
      ["12 family hotel options", "Rooms for 4, weekend prices, fees, parking, pools and breakfast, side by side.", "./san-antonio-family-hotels.html", "Compare San Antonio family hotels"],
      ["Things to do with kids", "Use the 13-choice activity guide to decide whether the base should favor Downtown, Pearl and museums, a younger-child corridor, or a theme park.", "../things-to-do/san-antonio-with-kids.html", "Open San Antonio things to do with kids"],
      ["Things to do with teens", "Let the older child choose a thrill, culture, sport, food, or adventure anchor before finalizing the family base.", "../things-to-do/san-antonio-with-teens.html", "Open San Antonio with teens"],
      ["Family itinerary", "See the days laid out, with rest time, before you pay for a location.", "../family-itinerary/san-antonio-with-kids.html", "Build the San Antonio family itinerary"]
    ],
    faqTitle: "San Antonio family stay FAQ",
    faqs: [
      ["Does an airport-area hotel save money for a San Antonio family trip?", "Not always. Add parking, meals and rides or fuel for your first two days before you pick a lower room rate near the airport."],
      ["Should families stay on the San Antonio River Walk?", "A River Walk stay can work when the family's main Downtown or Museum Reach plans match that exact section. Compare the hotel entrance, river access map, first two days, room setup, parking or transport, and complete price rather than treating every River Walk hotel as the same location."],
      ["Where can families compare specific San Antonio hotels?", "Use the Family Tripwise San Antonio family-hotel comparison for 12 hotels with weekend prices, rooms, fees, parking, review themes and map links."]
    ],
    sourcesIntro: "Neighborhood guide, La Cantera and Alamo Heights pages, River Walk maps and VIA fares read November 7, 2026 (day passes for 2 adults and 2 kids aged 5-13 come to about $8.20 a day, our sum). Pearl and Northwest area pages read November 8, 2026: Pearl's page suggests walking the River Walk's Museum Reach to Pearl; Northwest's page features SeaWorld and also lists Six Flags Fiesta Texas. Downtown area page read November 9, 2026: it calls the River Walk “our most popular attraction” and also names the Alamo, Main Plaza and the Spanish Governor's Palace, with no distance, transit, parking or stroller facts. DoSeum and zoo visit pages read December 8, 2026: The DoSeum lists free parking, $18 per person aged 1 and up (its admission FAQ, read December 31, 2026: $23 on select peak days in 2027) and closed Tuesdays; the zoo says its garage is free during zoo business hours and tickets are “as low as” $8 (ages 2 and under free). Oldest source on this page checked November 7, 2026. Recheck current access maps, VIA service, events, construction, attraction operations, and exact hotel routes near the trip.",
    sources: [
      ["Visit San Antonio neighborhood guide", "https://www.visitsanantonio.com/plan-your-trip/neighborhood-guide/"],
      ["Visit San Antonio Downtown", "https://www.visitsanantonio.com/plan-your-trip/neighborhood-guide/downtown/"],
      ["Visit San Antonio Pearl / Midtown", "https://www.visitsanantonio.com/plan-your-trip/neighborhood-guide/pearl-district/"],
      ["Visit San Antonio Alamo Heights", "https://www.visitsanantonio.com/plan-your-trip/neighborhood-guide/alamo-heights/"],
      ["Visit San Antonio Northwest / SeaWorld", "https://www.visitsanantonio.com/plan-your-trip/neighborhood-guide/northwest/"],
      ["Visit San Antonio La Cantera / Six Flags", "https://www.visitsanantonio.com/plan-your-trip/neighborhood-guide/la-cantera-district/"],
      ["VIA fares", "https://www.viainfo.net/fares/"],
      ["VIA quick start guide (kids' fares)", "https://www.viainfo.net/new-rider/"],
      ["San Antonio River Walk maps and accessibility guides", "https://www.thesanantonioriverwalk.com/plan-your-trip/maps/"],
      ["The DoSeum plan your visit (read Dec 8, 2026)", "https://www.thedoseum.org/plan-your-visit"],
      ["San Antonio Zoo plan your visit (read Dec 8, 2026)", "https://sazoo.org/visit/"],
      ["San Antonio photo source and attribution", "https://commons.wikimedia.org/wiki/File:The_San_Antonio_River_Walk.jpg"],
      ["CC BY-SA 2.0 license", "https://creativecommons.org/licenses/by-sa/2.0/"]
    ]
  }
};

export const itineraryPages = {
  "family-itinerary/chicago-with-kids.html": {
    title: "Chicago Itinerary With Kids: Realistic 1, 2 and 3 Day Plans",
    description:
      "Plan one, two or three realistic Chicago days with kids: family-of-4 ticket costs, one part of the city a day, and swaps for age and weather.",
    city: "Chicago",
    schemaName: "Chicago family itinerary lengths",
    removeGeneratedItinerarySections: true,
    visibleFaqs: true,
    baseReplacements: [
      ["<h1>Chicago itinerary with kids</h1>", "<h1>Chicago Itinerary With Kids: Realistic 1, 2 and 3 Day Plans</h1>"],
      ["<p>A starter family itinerary for Chicago with morning, afternoon, and evening pacing, rainy-day swaps, and age adjustments.</p>", "<p>Three realistic plans for kids 6 and 9: one part of the city a day, with a break built in. Swap stops for age, weather and your hotel.</p>"],
      ["<p><strong>Last updated:</strong> July 5, 2026</p>", "<p><strong>Prices, Children's Museum and zoo hours:</strong> November 2, 2026. <strong>Other venue hours:</strong> November 8, 2026. <strong>Transit and lakefront pages:</strong> December 8 to 9, 2026. <strong>Boat tours:</strong> December 17 to 18, 2026</p>"],
      ["<p><strong>How this guide was built:</strong> Family Tripwise compares official attraction and hotel information, family logistics, search-intent research, and practical planning tradeoffs like age fit, stroller friction, weather backup, nap timing, walking distance, and lodging base.</p>", "<p>These plans are our suggestions, built from official pages. Check tickets, hours and your route for your dates.</p>"],
      ["<img src=\"https://commons.wikimedia.org/wiki/Special:Redirect/file/Millennium%20park%2Cchicago.JPG\" alt=\"Millennium Park in Chicago at dusk.\" loading=\"eager\" decoding=\"async\">", "<img src=\"https://upload.wikimedia.org/wikipedia/commons/thumb/9/9a/Nature_Boardwalk_Lincoln_Park.JPG/1280px-Nature_Boardwalk_Lincoln_Park.JPG\" style=\"object-position:50% 56%\" alt=\"People walk across a bridge over the Lincoln Park Zoo Nature Boardwalk pond, with the Chicago skyline behind.\" loading=\"eager\" decoding=\"async\">"],
      ["<figcaption>Photo: Behnazkhazai, Wikimedia Commons, CC BY-SA 3.0. <a href=\"https://commons.wikimedia.org/wiki/File:Millennium_park,chicago.JPG\">License and source</a>.</figcaption>", "<figcaption>Nature Boardwalk at Lincoln Park Zoo, the free zoo in this plan, October 2010 (an older photo). Photo: Alanscottwalker via <a href=\"https://commons.wikimedia.org/wiki/File:Nature_Boardwalk_Lincoln_Park.JPG\">Wikimedia Commons</a>, <a href=\"https://creativecommons.org/licenses/by-sa/3.0/\">CC BY-SA 3.0</a>. Resized.</figcaption>"]
    ],
    links: {
      allAges: "../things-to-do/chicago-with-kids.html",
      stay: "../where-to-stay/chicago-with-kids.html",
      teen: "../things-to-do/chicago-with-teens.html"
    },
    clusterCards: [
      ["Choose the main stop", "Compare 12 current choices by age, weather, cost, pace, and planning friction before placing one into the day.", "../things-to-do/chicago-with-kids.html", "Open Chicago things to do with kids"],
      ["Give teens one real choice", "Use the older-kid guide when architecture, science, art, skyline, sports, movement, immersive media, or comedy should shape the route.", "../things-to-do/chicago-with-teens.html", "Open Chicago with teens"],
      ["Choose the stay area", "Compare River North, Streeterville, Lincoln Park, the Loop, and South Loop before assuming a map pin reflects the daily effort.", "../where-to-stay/chicago-with-kids.html", "Compare Chicago stay areas"],
      ["Compare named hotels", "Use the ten-hotel page for rough nightly totals, room setup, pool role, official facts, sampled online-review themes, and maps.", "../where-to-stay/chicago-family-hotels.html", "Compare Chicago family hotels"],
      ["Add a ski day", "For a winter trip, compare the family ski hills near Chicago by kids' lesson ages and lift ticket prices before swapping out a city day.", "../ski/skiing-near-chicago-with-kids.html", "Open skiing near Chicago with kids"]
    ],
    answerBox: {
      id: "chicago-itinerary-answer",
      checked: "November 2, 2026",
      plan: {
        label: "Family of 4 tickets, estimate: 2 adults, kids 6 and 9",
        tickets: {
          childrensMuseum: { adult: 25, child: 25 },
          zoo: { adult: 0, child: 0 },
          artInstitute: { adult: 32, child: 0 }
        },
        days: [
          ["1 day", "Children's Museum at Navy Pier, hotel break, easy dinner", ["childrensMuseum"]],
          ["2 days", "Add Lincoln Park Zoo on day 2 (free)", ["childrensMuseum", "zoo"]],
          ["3 days", "Add the Art Institute and Millennium and Maggie Daley parks", ["childrensMuseum", "zoo", "artInstitute"]]
        ],
        young: "Children's Museum: same $25 from age 1. Day 3: swap the Art Institute for Maggie Daley Park, or Shedd (price varies). 3 days \u2248 $100 plus Shedd.",
        older: "Over 9, swap the Children's Museum for the Field Museum: from \u2248 $120 for four ($30 a person, no child price shown).",
        hotels: ["Compare hotel prices", "../where-to-stay/chicago-family-hotels.html"],
        catch: chicagoHoliday.catch,
        basis: "Estimate, non-Illinois prices read Nov 2, 2026: Children's Museum $25 each, Art Institute $32 adult, under 14 free, zoo free (parking extra). Hotel, food, transit extra."
      },
      collapseDayPlans: true,
      clusterEyebrow: "Next steps",
      collapseFacts: true,
      factsTitle: "Official prices and hours we used",
      factsNote: "As published on each venue's own pages: prices and zoo hours read November 2, 2026; other hours November 8; CTA and lakefront December 8 to 9; boat tours December 17 to 18. Confirm for your exact date.",
      facts: [
        { label: "Chicago Children's Museum", text: `$25 a person for non-Illinois visitors, $21 for Illinois residents, ages 1 and up; under 1 free. ${chicagoHoliday.fact}`, source: "https://www.chicagochildrensmuseum.org/hours-tickets-and-faq", sourceLabel: "Children's Museum tickets and hours" },
        { label: "Lincoln Park Zoo", text: "Entry is always free. Open 365 days a year from 10 a.m.; gates usually close at 5 p.m., and at 3:30 p.m. from November 19 to January 3. Parking is free for the first half hour, then $35 to $45 a day.", source: "https://www.lpzoo.org/visit/hours-location/", sourceLabel: "Zoo hours and location" },
        { label: "Art Institute of Chicago", text: "Adult $32 general admission, $27 Illinois residents, $20 Chicago residents; under 14 free. Some exhibitions cost extra.", source: "https://www.artic.edu/visit", sourceLabel: "Art Institute visit page" },
        { label: "Art Institute open days", text: "Open 11 a.m. to 5 p.m. Monday, Wednesday and Friday to Sunday, to 8 p.m. Thursday (10 to 11 a.m. each open day is members only); closed Tuesdays. Closed Thanksgiving, Christmas and New Year's Day. Under 14 free, but reserve free tickets online. Free strollers to borrow, first come.", source: "https://www.artic.edu/faqs", sourceLabel: "Art Institute FAQs", checked: "November 8, 2026" },
        { label: "Field Museum", text: "Starting price $30 a person, no separate child price shown; under 3 free.", source: "https://www.fieldmuseum.org/landing/tickets-and-pricing", sourceLabel: "Field Museum tickets" },
        { label: "Field Museum hours", text: "Open daily 9 a.m. to 5 p.m., last entry 4 p.m. Closed Thanksgiving and Christmas Day. The home page showed a \"Sold Out for Today\" notice on Nov 8 (it did not say for what), so buy tickets ahead.", source: "https://www.fieldmuseum.org/", sourceLabel: "Field Museum home page", checked: "November 8, 2026" },
        { label: "Maggie Daley Park Play Garden", text: "Open 6 a.m. to 9 p.m., 7 days a week; for children under 12 (big slides ages 5 to 12 only). No admission price listed. Water features run Memorial Day to Labor Day only.", source: "https://www.maggiedaleypark.com/things-to-do-see/play-garden/", sourceLabel: "Play Garden page", checked: "November 8, 2026" },
        { label: "Shedd Aquarium", text: "No dollar price shown for visitors from outside Chicago. \"Advance tickets highly recommended.\"", source: "https://www.sheddaquarium.org/plan-a-visit", sourceLabel: "Shedd plan a visit", checked: "November 8, 2026" },
        { label: "Griffin Museum of Science and Industry", text: "Usually 9:30 a.m. to 4 p.m. daily; to 5:30 p.m. on many dates from Nov 7 to Jan 3. Closed Thanksgiving and Christmas Day; Dec 24 and Dec 31 to 4 p.m.", source: "https://www.griffinmsi.org/hours", sourceLabel: "Griffin MSI hours", checked: "November 8, 2026" },
        { label: "Architecture boat tour", text: "Wendella's 45-minute river tour: $28 ages 13 and up, $14 ages 4 to 12, under 4 free, so ≈ $84 for 2 adults and kids 6 and 9. Any taxes and fees not stated. Heated cabin; Chicago's tourism board says Wendella sails all year. Daily times, Christmas and New Year's Day sailings not confirmed.", source: "https://wendellaboats.com/products/45-minute-chicago-river-architecture-tour", sourceLabel: "Wendella 45-minute tour", checked: "December 17, 2026" },
        { label: "Boat tour with a stroller", text: "Foldable strollers can be stored on board. Wendella's Michigan Avenue dock has 62 steps and no elevator; its West Dock is step-free. We could not confirm which one winter tours use, so ask first. Wendella has no accessible (ADA) pickups from December 1 to March 1.", source: "https://wendellaboats.com/blogs/news/chicago-architecture-tour-with-kids", sourceLabel: "Wendella tours with kids", checked: "December 18, 2026" },
        { label: "Architecture Center river cruise", text: "From $57 a person, 90 minutes. Its 2026 season is March 15 to December 20; no 2027 dates posted. Its FAQ (read November 8, 2026) advises against it under age 12.", source: "https://www.architecture.org/city-tours/river-cruise", sourceLabel: "River cruise page", checked: "December 17, 2026" },
        { label: "Lunch on each day", text: "Children's Museum: eat in its snack spots; its dining partner is Chef Art Smith's Reunion next door on Navy Pier, 20% off food and non-alcoholic drinks with a museum ticket (gratuity included). Its page doesn't say if you can bring lunch. Lincoln Park Zoo: Park Place Café, open year-round, 11 a.m. to 3 p.m. daily; the other cafés are seasonal. Art Institute: The Café, lower level of the Rubloff Building, 11:30 to 4, closed Tuesdays, kids menu; a museum ticket is needed and outside food isn't allowed. No prices listed.", source: "https://www.lpzoo.org/visit/shopping-dining/", sourceLabel: "Zoo dining (the other two pages are in Sources)", checked: "January 1, 2027" },
        { label: "CTA trains", text: "110 of 146 CTA rail stations are accessible. Check elevator status on the day: an outage changes a stroller route.", source: "https://www.transitchicago.com/accessibility/default.aspx", sourceLabel: "CTA accessible transit", checked: "December 9, 2026" },
        { label: "Lakefront Trail", text: "Separate 18-mile bike and 18.5-mile walking trails, Ardmore Ave. to 71st St. Repairs continue as weather allows; still to finish on Nov 25: Roosevelt to Monroe, Oak St. Beach to North Ave.", source: "https://www.chicagoparkdistrict.com/lakefront-trail", sourceLabel: "Lakefront Trail page", checked: "December 8, 2026" }
      ]
    },
    quickTitle: "Pick the trip length before the attractions",
    quick: [
      ["One day", "One part of the city, one main stop, an easy finish", "Stay around Navy Pier, the Loop or Museum Campus instead of spending a short visit in transit."],
      ["Two days", "A museum day, then a day somewhere different", "Lincoln Park and the free zoo make an easy second day. Hyde Park or Museum Campus work too."],
      ["Three days", "First count your full sightseeing days", "Partial first day: easy arrival, then two full days. Three full days: add one more part of the city, one main stop a day."]
    ],
    rows: [
      ["One-day first look", "One part of the city, one main stop, an easy finish", "Short visit or arrival/departure day", "Keep the middle or late part slow", "Your hotel and main stop set the transfer", "Choose dinner before the last stop", "A second part of the city"],
      ["Two-day first trip", "A museum day, then a day somewhere different", "Most first-time weekend families", "Protect one hotel return or slow meal", "One part of the city per half day", "Eat near where day 2 ends", "Two large museums in one day"],
      ["Three-day balanced trip", "Partial first day plus two full days, or three full days in three parts of the city", "Families who first count their full days", "Keep one stop optional daily", "Varies by hotel and stops", "Use meals as the end of each outing", "Three firm late evenings"]
    ],
    dayPlansTitle: "Use one, two, or three days without crossing the city for every headline stop",
    itineraryNote: "Our suggested order. Open a plan, then check tickets, hours and your route for your dates.",
    pivotComparisonClass: "itinerary-pivot-comparison",
    dayPlans: [
      ["One-day first look", "Short visits, train stopovers, and families who want one easy Chicago day", [
        ["First", "Chicago Children's Museum at Navy Pier (2 to 3 hours; " + chicagoHoliday.firstStop + " use Lincoln Park Zoo, free and open every day. With kids over 9, use the Field Museum."],
        ["Then", "Lunch next door at Chef Art Smith's Reunion on Navy Pier (20% off food with your museum ticket), then a hotel break or nap. Inside, eat in the museum's snack spots."],
        ["Last", "A short walk or simple dinner near your hotel. This is the first thing to drop if arrival, weather or the museum runs long."]
      ], "Stop after the main stop and an easy finish. A second museum, a cross-city detour, or a late fixed ticket is the first removal."],
      ["Two-day first trip", "Most first-time families", [
        ["Day 1: Children's Museum", "Follow the one-day plan. Keep dinner and the evening close to your hotel."],
        ["Day 2: Lincoln Park Zoo", "Free entry, open every day from 10 a.m.; gates close 3:30 p.m. from Nov 19 to Jan 3. Lunch: Park Place Café, the zoo café open all year, 11 to 3 daily. Swaps: Field or Shedd on Museum Campus, Griffin MSI in Hyde Park, or a teen's pick."],
        ["Keep one break", "Protect one hotel return, slow meal or free block. If Day 1 runs late, drop the Day 2 evening plan before you cut food or rest."]
      ], "Stay in one part of the city on Day 2. Don't try to combine Museum Campus, Lincoln Park, Hyde Park and Navy Pier."],
      ["Three-day balanced trip", "Families with three calendar days who first count whether Day 1 is partial or all three days are full", [
        ["First: count the full days", "A late arrival means Day 1 is partial, so use the first plan below. Otherwise use the second."],
        ["If Day 1 is partial", "Day 1 is an easy arrival near your hotel. Day 2 is the Children's Museum. Day 3 is Lincoln Park Zoo. Keep the arrival part optional."],
        ["If all three days are full", "Day 1 Children's Museum, Day 2 Lincoln Park Zoo, Day 3 the Art Institute with Millennium and Maggie Daley parks in the Loop. The Art Institute is closed Tuesdays: if Day 3 is a Tuesday, swap it with the zoo day. Lunch inside at The Café (kids menu, 11:30 to 4; no outside food). Optional that day: the 45-minute architecture boat tour, ≈ $84 more for four; check winter times first. Keep one main stop a day."]
      ], "Keep one stop optional each day and make only one evening a firm late plan."]
    ],
    pivotTitle: "Change the plan for age, weather, budget or your hotel",
    pivotHeaders: ["Trip constraint", "Keep", "Swap", "Watch for", "Check first"],
    pivots: [
      ["Younger child, stroller, or nap", "One short main stop and the protected break", "Use Maggie Daley, Chicago Children's Museum, Lincoln Park Zoo, or another age-fit choice instead of a long multi-zone sequence", "Exits, elevators, stroller handling, queues, weather, and return timing vary", "Exact route, current accessibility, ticket, meal, bathroom, and hotel-return plan"],
      ["Teen or mixed ages", "One stop an older kid picks", "Use the teen guide for architecture, Griffin MSI, art, skyline, Wrigley, lakefront, Flyover, or a selected show", "Exact products, age rules, younger-sibling fit, and evening return", "Ticket, content, height or minor rule, weather, and split-plan needs"],
      ["Rain, winter, heat, or low visibility", "One indoor stop and a nearby meal", "Move the outdoor or skyline block rather than forcing the original sequence", "Indoor can still mean queues, walking, stimulation, and transfers", "Venue status, forecast, transit alerts, ticket, coat/stroller storage, and backup"],
      ["Budget-led trip", "One paid stop plus free parks", "Use Millennium/Maggie Daley, Lincoln Park Zoo, or a bounded lakefront block when current conditions fit", "Parking, transit, meals, rentals, and special exhibits still cost money", "Current free admission, event closures, weather, transport, and complete daily spend"],
      ["Arrival, departure, or lodging-led route", "Keep the first and last blocks near the chosen base", "Move the farthest zone to the full day with the cleanest transport plan", "Hotel entrance, luggage, parking, station accessibility, and check-in timing", "Exact address, luggage plan, current CTA alerts, parking, and realistic return"]
    ],
    plansTitle: "Four rules that protect the itinerary",
    plans: {
      "One main job per half day": "A large museum or neighborhood visit already fills a half day. Do not add another big stop just because it is nearby on the map.",
      "Schedule the break": "Choose the hotel return, nap, quiet room time, park break, or slow meal before the day starts. Drop the next activity if the break disappears.",
      "Map the exact entrance": "A neighborhood or attraction pin does not show the actual entrance, elevator, parking garage, rideshare point, or stroller path. Check the selected route for the date.",
      "Set the evening stop rule": "Choose which evening may run late and what gets deleted when the child is done. A prepaid ticket does not make a tired family recover."
    },
    faqs: [
      ["How many days do families need in Chicago?", "Two days works for a first trip: a museum day and a day somewhere different, such as Lincoln Park Zoo. Add a third day for an easy arrival, another museum or neighborhood, or a teen's pick."],
      ["What should families skip on a short Chicago trip?", "Skip crossing the city for several stops, two large museums in one day, and a firm late ticket every evening. Keep one part of the city, one main stop, a meal plan and a clear point to stop."],
      ["How should families change the itinerary for bad weather?", "Move the main stop to one indoor attraction, keep the meal and hotel break close to it, and drop the outdoor, boat, or skyline block when conditions do not fit. Recheck venue, weather, and transit information before leaving."]
    ],
    sourcesIntro: "Each fact's read date is in the facts list. Choose Chicago (tourism board) and the Art Institute family page are linked for ideas only. Recheck tickets, alerts and routes for your dates. CTA maps and alerts pages, the zoo visit page and the Griffin MSI home page checked December 9, 2026.",
    sources: [
      ["Choose Chicago two-day family itinerary", "https://www.choosechicago.com/articles/families/2-days-of-chicago-family-fun-for-every-season/"],
      ["Art Institute dining (read Jan 1, 2027)", "https://www.artic.edu/visit/dining-and-shopping"],
      ["Children's Museum food and dining partner (copy of Dec 31, read Jan 1, 2027)", "https://www.chicagochildrensmuseum.org/hours-tickets-and-faq"],
      ["Lincoln Park Zoo dining (read Jan 1, 2027)", "https://www.lpzoo.org/visit/shopping-dining/"],
      ["CTA maps", "https://www.transitchicago.com/maps/"],
      ["CTA accessible transit", "https://www.transitchicago.com/accessibility/default.aspx"],
      ["CTA system and elevator alerts", "https://www.transitchicago.com/alerts/"],
      ["Field Museum home page", "https://www.fieldmuseum.org/"],
      ["Shedd Aquarium plan a visit", "https://www.sheddaquarium.org/plan-a-visit"],
      ["Art Institute family visit planning", "https://www.artic.edu/learn-with-us/families/planning-your-visit"],
      ["Maggie Daley Park", "https://www.maggiedaleypark.com/things-to-do-see/play-garden/"],
      ["Lincoln Park Zoo visit information", "https://www.lpzoo.org/visit/"],
      ["Lincoln Park Zoo hours and location", "https://www.lpzoo.org/visit/hours-location/"],
      ["Art Institute visit page and prices", "https://www.artic.edu/visit"],
      ["Field Museum tickets and pricing", "https://www.fieldmuseum.org/landing/tickets-and-pricing"],
      ["Griffin Museum of Science and Industry", "https://www.griffinmsi.org/"],
      ["Wendella 45-minute architecture tour", "https://wendellaboats.com/products/45-minute-chicago-river-architecture-tour"],
      ["Wendella FAQ: cabins, weather and refunds", "https://wendellaboats.com/pages/faq"],
      ["Chicago Architecture Center river cruise FAQ", "https://www.architecture.org/faq/river-cruise"],
      ["Wendella guide to its tours with kids", "https://wendellaboats.com/blogs/news/chicago-architecture-tour-with-kids"],
      ["Choose Chicago winter architecture guide", "https://www.choosechicago.com/blog/architecture-history/winter-guide-chicago-architecture/"],
      ["Chicago Architecture Center river cruise", "https://www.architecture.org/city-tours/river-cruise"],
      ["Chicago Park District Lakefront Trail", "https://www.chicagoparkdistrict.com/lakefront-trail"],
      ["Chicago Children's Museum visit information", "https://www.chicagochildrensmuseum.org/hours-tickets-and-faq"],
      ["Lincoln Park Zoo photo source and attribution (CC BY-SA 3.0)", "https://commons.wikimedia.org/wiki/File:Nature_Boardwalk_Lincoln_Park.JPG"],
      ["CC BY-SA 3.0 license", "https://creativecommons.org/licenses/by-sa/3.0/"]
    ]
  },
  // G13 rank 10 (Dec 16): three real days with a cost each. Evidence: docs/research/las-vegas-itinerary-2026-12-16.md.
  "family-itinerary/las-vegas-with-kids.html": {
    title: "Las Vegas Itinerary With Kids: Realistic 1, 2 and 3 Day Plans",
    seoTitle: "Las Vegas Itinerary With Kids: 1, 2 and 3 Day Plans",
    description:
      "A 1, 2 or 3 day Las Vegas plan with kids: a free Strip day, a Downtown museum day and a shark day, with ticket costs for a family of 4 and swaps.",
    city: "Las Vegas",
    schemaName: "Las Vegas family itinerary days",
    removeGeneratedItinerarySections: true,
    visibleFaqs: true,
    baseReplacements: [
      ["<h1>Las Vegas itinerary with kids</h1>", "<h1>Las Vegas Itinerary With Kids: Realistic 1, 2 and 3 Day Plans</h1>"],
      ["<p>A starter family itinerary for Las Vegas with morning, afternoon, and evening pacing, rainy-day swaps, and age adjustments.</p>", "<p>One area a day, one ticket at most, and a break every day. It fits a Friday-to-Sunday weekend.</p>"],
      ["<p><strong>Last updated:</strong> July 5, 2026</p>", "<p><strong>Ticket prices and hours read:</strong> December 9 to 16, 2026. <strong>Older:</strong> museum visitor tips, November 7, 2026</p>"],
      ["<p><strong>How this guide was built:</strong> Family Tripwise compares official attraction and hotel information, family logistics, search-intent research, and practical planning tradeoffs like age fit, stroller friction, weather backup, nap timing, walking distance, and lodging base.</p>", "<p>The order of each day is our suggestion from these sources. We have not walked or timed it.</p>"],
      ["<img src=\"https://commons.wikimedia.org/wiki/Special:Redirect/file/Bellagio%20fountain%20show%202010%20las%20vegas.JPG\" alt=\"The Bellagio fountains and Las Vegas Strip at night.\" loading=\"eager\" decoding=\"async\">", "<img src=\"https://upload.wikimedia.org/wikipedia/commons/thumb/e/ef/Bellagio_fountain_show_2010_las_vegas.JPG/1280px-Bellagio_fountain_show_2010_las_vegas.JPG\" style=\"object-position:50% 92%\" alt=\"The Bellagio fountains and Las Vegas Strip at night.\" width=\"1280\" height=\"850\" loading=\"eager\" decoding=\"async\">"],
      ["<figcaption>Photo: chensiyuan, Wikimedia Commons, CC BY-SA 4.0. <a href=\"https://commons.wikimedia.org/wiki/File:Bellagio_fountain_show_2010_las_vegas.JPG\">License and source</a>.</figcaption>", "<figcaption>Photo: Chensiyuan via <a href=\"https://commons.wikimedia.org/wiki/File:Bellagio_fountain_show_2010_las_vegas.JPG\">Wikimedia Commons</a>, <a href=\"https://creativecommons.org/licenses/by-sa/4.0/\">CC BY-SA 4.0</a>. No editorial changes; Family Tripwise serves a resized copy.</figcaption>"]
    ],
    links: {
      allAges: "../things-to-do/las-vegas-with-kids.html",
      stay: "../where-to-stay/las-vegas-with-kids.html",
      teen: "../things-to-do/las-vegas-with-teens.html"
    },
    clusterCards: [
      ["Where to stay", "Six areas by weekend price, hotel fees, winter pools and how you get around.", "../where-to-stay/las-vegas-with-kids.html", "Compare Las Vegas areas"],
      ["Family hotels", "Ten hotels with the room that fits 4, the nightly fee and parking.", "../where-to-stay/las-vegas-family-hotels.html", "Compare Las Vegas family hotels"],
      ["More things to do", "Twelve picks by age, cost and weather.", "../things-to-do/las-vegas-with-kids.html", "Open Las Vegas things to do with kids"],
      ["With teens", "Ten picks, cheapest first, with height and age rules.", "../things-to-do/las-vegas-with-teens.html", "Open Las Vegas with teens"],
      ["Add a snow day", "Ski hills near Las Vegas by kids' lesson age and lift ticket price.", "../ski/skiing-near-las-vegas-with-kids.html", "Open skiing near Las Vegas with kids"]
    ],
    answerBox: {
      id: "las-vegas-itinerary-answer",
      checked: "December 16, 2026",
      plan: {
        label: "Tickets for a family of 4, estimate: 2 adults, kids 6 and 10",
        tickets: {
          strip: { adult: 0, child: 0 },
          discovery: { adult: 20, child: 20 },
          sharkReef: { adult: 29.99, child: 24.99 }
        },
        days: [
          ["1 day", "The Strip for free: flamingos, the Bellagio garden and fountains", ["strip"]],
          ["2 days", "Add Downtown: DISCOVERY Children's Museum, then the Fremont Street light show", ["strip", "discovery"]],
          ["3 days", "Add the South Strip: Shark Reef Aquarium (three days ≈ $140 with kids 2 and 4)", ["strip", "discovery", "sharkReef"]]
        ],
        young: "With kids 2 and 4, three days is about $140: Shark Reef is free at 4 and under, but the museum charges from age 1.",
        older: "The museum is built for 12 and under. For older kids, swap in the Big Apple Coaster (about $103 for 4, 54 inches and up) or Omega Mart (from about $170 to $180 plus any fees).",
        youngLabel: "Under 6",
        swapsTitle: "Kids under 6 or over 10?",
        hotels: ["Next: compare hotel prices", "../where-to-stay/las-vegas-family-hotels.html"],
        catch: "Many hotel pools close for winter, so check yours before you book. The museum opens at noon on Sundays and closes most Mondays and some holidays." + lasVegasHoliday.glance,
        basis: "Prices read: museum Dec 9; Shark Reef Dec 16 on Vegas.com, a ticket seller, taxes and fees included. Tickets only: hotel, parking, flights, food and rides are extra."
      },
      collapseDayPlans: true,
      openAllDayPlans: true,
      clusterEyebrow: "Next steps",
      collapseFacts: true,
      factsTitle: "Prices and hours we used, with sources",
      factsNote: "Each line shows where it comes from and the day we read it. Check hours for your exact date.",
      facts: [
        { label: "Flamingo Wildlife Habitat", text: "Free. Open daily 7 a.m. to 8 p.m., says Travel Nevada, the state tourism site (page updated September 2025). Flamingo's own page also calls it free and lists a 10 a.m. keeper talk.", source: "https://travelnevada.com/animals-aquariums/flamingo-wildlife-habitat-2/", sourceLabel: "Travel Nevada" },
        { label: "Bellagio garden (the Conservatory)", text: "Free. The holiday display is open 24 hours a day through January 2, 2027, says the Las Vegas tourism board. The garden changes with the seasons, so check what is open from January 3.", source: "https://press.lvcva.com/news-releases/las-vegas-brings-holiday-magic-to-life-with-dazzling-displays-and-festive-experiences-all-season-lon/s/4e456f81-e3a5-4b9a-9f51-a2568b211633", sourceLabel: "Las Vegas tourism board news", checked: "December 11, 2026" },
        { label: "Bellagio fountains", text: "Free. Monday to Friday every 30 minutes from 3 to 7:30 p.m., then every 15 minutes from 8 p.m. to midnight. Saturdays, Sundays and holidays start at noon.", source: "https://travelnevada.com/shows/fountains-of-bellagio/", sourceLabel: "Travel Nevada fountains page, updated April 2025", checked: "December 15, 2026" },
        { label: "DISCOVERY hours", text: "Tuesday to Saturday 10 a.m. to 5 p.m.; Sunday noon to 5 p.m. Open Mondays only during summer, spring and winter breaks and on some Mondays when local schools are closed. Closed Easter, Thanksgiving, Christmas Eve, Christmas Day and New Year's Day.", source: "https://discoverykidslv.org/hours-directions/", sourceLabel: "DISCOVERY hours page" },
        { label: "DISCOVERY tickets", text: "$20 each from age 1; $15 with a Nevada ID. Under-18s need an adult with them. Its tickets page said on November 7 that tickets from an outside seller may not be accepted.", source: "https://discoverykidslv.org/visit/buy-tickets/", sourceLabel: "DISCOVERY tickets page", checked: "December 9, 2026" },
        { label: "DISCOVERY parking", text: "Free for visitors in the garage at 388 W Robin Leach Lane, for vehicles under 7 feet. Bring your parking ticket inside to validate it.", source: "https://www.discoverykidslv.org/visit/parking/", sourceLabel: "DISCOVERY parking page" },
        { label: "DISCOVERY visit basics", text: "Built for ages 0 to 12. Strollers are allowed, with stroller parking next to Toddler Town. Your own snacks are fine in set areas. No lockers.", source: "https://discoverykidslv.org/about/faq/", sourceLabel: "DISCOVERY FAQ", checked: "November 7, 2026" },
        { label: "DISCOVERY food", text: "Outside snacks and water are fine, but only in the break areas on the 1st and 2nd floors. No full meals and no eating in the exhibits. Museum guide posted February 20, 2026.", source: "https://discoverykidslv.org/blog/discovery-childrens-museum-guide/", sourceLabel: "DISCOVERY visitor guide", checked: "December 31, 2026" },
        { label: "Fremont Street light show", text: "Free. Every hour from 6 p.m. to 2 a.m., about 6 to 8 minutes.", source: "https://vegasexperience.com/viva-vision-light-show-schedule/", sourceLabel: "Viva Vision schedule", checked: "December 9, 2026" },
        { label: "Kids in casinos", text: "Nevada law: under-21s may not gamble, and may not \"loiter, or be permitted to loiter\" where licensed games are played. Our reading: walk through casino floors to where you are going, and don't stop by the games.", source: "https://www.leg.state.nv.us/nrs/nrs-463.html", sourceLabel: "Nevada law, NRS 463.350", checked: "December 31, 2026" },
        { label: "Day 1 dinner", text: "Johnny Rockets at Flamingo Las Vegas: burgers, fries and shakes, price level \"$\", \"Open 24 Hours\". Its page names no kids' menu.", source: "https://www.caesars.com/flamingo-las-vegas/restaurants/johnny-rockets", sourceLabel: "Flamingo Las Vegas restaurant page", checked: "December 31, 2026" },
        { label: "Shark Reef Aquarium", text: "$29.99 from age 13 (our reading: the seller lists adults and ages 5 to 12 only) and $24.99 for ages 5 to 12, taxes and fees included, with a virtual reality add-on. Free at 4 and under. Open 10 a.m. to 8 p.m. daily. Price shown for a Sunday in late December; other days may differ.", source: "https://www.vegas.com/attractions/on-the-strip/mandalay-bay-shark-reef/", sourceLabel: "Vegas.com, a ticket seller" },
        { label: "Springs Preserve", text: "Thursday to Monday, 9 a.m. to 4 p.m. Its visit page, in an undated copy, gives last entry as 3 p.m. Visitors $18.95 an adult and $10.95 for ages 3 to 17; free at 2 and under." + springsPreserveOffer(" To January 31, 2027, one child gets in free with each paying adult, only at the ticket window (read December 19).") + " Closed Thanksgiving and Christmas Day.", source: "https://www.springspreserve.org/visitor-information/tickets.html", sourceLabel: "Springs Preserve tickets page" },
        { label: "Red Rock Canyon scenic drive", text: "$20 a car for the day. From October 1 to May 31 you need a timed-entry reservation to enter between 8 a.m. and 5 p.m.", source: "https://www.blm.gov/programs/national-conservation-lands/nevada/red-rock-canyon-national-conservation-area/planning-your-visit", sourceLabel: "Bureau of Land Management" },
        { label: "Adventuredome", text: "Indoor ride park at Circus Circus. The unlimited ride pass was $60 for anyone over 48 inches, taxes and fees included, on an October 17 copy of Expedia's page; the smaller-kid price was not shown. Its own site posts no price.", source: "https://www.expedia.com/things-to-do/null.a51005848.activity-details", sourceLabel: "Expedia, a ticket seller" },
        { label: "Deuce bus", text: "Runs on the Strip and Downtown. 24 hours is $8 an adult. Ages 6 to 17 can qualify for the $4 reduced fare; 5 and under ride free with an adult.", source: "https://www.rtcsnv.com/ways-to-travel/fares-passes/", sourceLabel: "RTC bus fares", checked: "December 9, 2026" }
      ]
    },
    hideQuickSection: true,
    hideItineraryNote: true,
    collapsePivots: "See 5 swaps with costs",
    collapsePlans: "",
    collapseBaseHandoff: "",
    clusterLinkList: true,
    collapseSources: "How we checked: sources and dates",
    dayPlansEyebrow: "Day by day",
    dayPlansTitle: "Your three days",
    dayFitLabel: "Tickets for 4",
    pivotEyebrow: "Change a day",
    handoffEyebrow: "Before you book",
    plansEyebrow: "Keep it easy",
    clusterHeading: "Plan the rest of the trip",
    rows: [
      ["Day 1: the Strip for free", "Flamingo habitat, a break, then the Bellagio garden and fountains"],
      ["Day 2: Downtown", "DISCOVERY Children's Museum, early dinner, then the Fremont Street light show"],
      ["Day 3: sharks on the South Strip", "Shark Reef Aquarium and an easy finish"]
    ],
    dayPlans: [
      ["Day 1: the Strip for free", "$0\nArriving Friday afternoon is fine.", [
        ["Afternoon", "See the flamingos, koi and turtles at the Flamingo Wildlife Habitat, usually open until 8 p.m. Then rest at the hotel."],
        ["Casino floors", "Nevada law bars anyone under 21 from gambling or loitering where games are played. Our reading: walk through to the habitat or garden; don't stop by the games."],
        ["Early dinner", "Johnny Rockets at the Flamingo (burgers and shakes); its page says open 24 hours. Eat before the last stop: from the East Coast, 6 p.m. feels like 9 p.m."],
        ["Evening", "Bellagio garden, then the fountains outside: every 30 minutes from 3 p.m. on weekdays, from noon on weekends. The garden's holiday display ends January 2, 2027; after that, check it is open."]
      ], "After one fountain show. If the garden is closed, the fountains are enough."],
      ["Day 2: Downtown", `About $80\nAll for the museum. ${lasVegasHoliday.dayTwoTip}`, [
        ["Morning", "Slow start: the hotel pool if it is open, or breakfast and quiet time."],
        ["Lunch", "The museum allows snacks and water only in its break areas on floors 1 and 2, and no full meals. Eat before, or after if you go at opening."],
        ["Afternoon", "DISCOVERY Children's Museum until it closes at 5 p.m. Parking is free. Without a car, plan a ride: it is not on Fremont Street."],
        ["Evening", "Early dinner Downtown, then the free Fremont Street light show at 6 p.m."],
        ["Kids under 6", "Flip it: museum at opening (10 a.m., noon on Sundays), then a nap. Skip the light show."]
      ], "After the 6 p.m. show. Fremont Street gets loud and the shows run until 2 a.m."],
      ["Day 3: sharks on the South Strip", "About $110\nAll for Shark Reef, at a late-December price.", [
        ["Morning", "Shark Reef Aquarium at Mandalay Bay, usually open from 10 a.m. It is indoors, so heat and rain don't matter."],
        ["Midday", "Lunch nearby. A free tram links Mandalay Bay, Luxor and Excalibur; check its hours that day."],
        ["Afternoon", "Fly home, or rest. Flying out? Book a flight late enough for the aquarium and lunch."]
      ], "After lunch. Got a car? Red Rock Canyon can replace this whole day: book a timed entry first."]
    ],
    pivotTitle: "Swap a day for weather, age or budget",
    pivotComparisonClass: "itinerary-pivot-comparison pivot-cost-column",
    pivotHeaders: ["Your trip", "Keep", "Swap", "Tickets for 4, estimate", "Check first"],
    pivots: [
      ["Day 2 is a Monday", "All three days", "Trade Day 2 with Day 3", "No change", "The museum does open on some school-break Mondays"],
      ["Rain, wind or high heat", "Days 2 and 3, mostly indoors", "Adventuredome, the indoor ride park, instead of the Strip walk", "Up to about $240 if all four ride and are over 48 inches (Expedia, October)", "Height rules and the smaller-kid price, which was not shown"],
      ["You have a car", "Days 1 and 2", "Red Rock Canyon instead of Shark Reef", "$20 a car", "A timed-entry slot, needed October to May"],
      ["You want gardens and trails", "Days 1 and 2", "Springs Preserve instead of Shark Reef", "About $60" + springsPreserveOffer(", or $38 at the ticket window to Jan 31, 2027"), "Closed Tuesdays and Wednesdays; last entry 3 p.m."],
      ["Older kids", "Day 1 and the light show", "Big Apple Coaster or Omega Mart instead of the museum", "Coaster about $103; Omega Mart from about $170 to $180 plus any fees", "54 inches for the coaster; Omega Mart's kids' ticket age"]
    ],
    baseHandoff: {
      title: "Pools, buses and where to sleep",
      note: "Three things that change this plan.",
      choices: [
        ["Want to swim?", "Ask which pool is open", "Many pools close from about October or November until March. On December 15, 2026, Mandalay Bay and Resorts World each had one pool open, 9 a.m. to 4 p.m. Mandalay Bay's wave pool and lazy river were closed. Ask if kids can use Resorts World's."],
        ["No car?", "Stay on the Strip", "The Deuce bus covers the Strip and Downtown: about $24 to $32 for all four for each 24 hours. Plan a taxi or rideshare for the museum; we could not confirm a bus stop near it."],
        ["Which area?", "Center Strip for a first trip", "The flamingos and the Bellagio are both here. The South Strip has our lowest hotel price and Shark Reef, but is farther from Day 1."]
      ],
      links: [
        ["Compare six Las Vegas areas", "../where-to-stay/las-vegas-with-kids.html"],
        ["Compare ten hotels with fees and pools", "../where-to-stay/las-vegas-family-hotels.html"],
        ["See the cheapest time to go to Las Vegas", "../cheapest-time/las-vegas.html"]
      ]
    },
    plansTitle: "Three rules for a calmer trip",
    plans: {
      "One ticket a day": "A museum or an aquarium is enough. Save the second one for another day.",
      "Keep the daily break": "If the day runs late, drop the next stop, not the rest or the meal.",
      "Check the entrance, not the hotel name": "The hotel next door can still be a long indoor walk. Look up the entrance you need before you set off."
    },
    faqs: [
      ["How many days do families need in Las Vegas?", "We suggest two: a free day on the Strip and a museum day Downtown, about $80 in tickets for 2 adults and kids 6 and 10. Add a third day for Shark Reef, Red Rock Canyon or a slower pace."],
      ["What can families do for free in Las Vegas?", "The Flamingo Wildlife Habitat, the Bellagio fountains and the Fremont Street light show are free. So is the Bellagio garden, but check it is open after its holiday display ends January 2, 2027."],
      ["Is Las Vegas worth it with kids in winter?", "Yes, if the pool is not the main reason. Many hotel pools close from about October or November until March, but the museum, aquarium, fountains and light show run in winter. If you want to swim, pick a hotel with an open pool first."]
    ],
    sourcesIntro: "Prices and hours come from each place's own page, the state and city tourism boards, or a ticket seller. The Bellagio and Mandalay Bay pages did not load for us, so those facts come from the tourism boards, Vegas.com and, for pools, the Four Seasons page; the links are there for you to check. Dates are beside each fact above. Big Apple Coaster (Travelocity, taxes and fees included), Omega Mart ($45 general, kids' tickets from $40) and Mandalay Bay and Resorts World pools were checked December 15 and 16; the newest reads on this page were checked December 16, 2026. The day order is our suggestion, not a tested route.",
    sources: [
      ["Flamingo Wildlife Habitat, Flamingo Las Vegas", "https://www.caesars.com/flamingo-las-vegas/things-to-do/wildlife-habitat"],
      ["Flamingo Wildlife Habitat hours, Travel Nevada", "https://travelnevada.com/animals-aquariums/flamingo-wildlife-habitat-2/"],
      ["Johnny Rockets, Flamingo Las Vegas", "https://www.caesars.com/flamingo-las-vegas/restaurants/johnny-rockets"],
      ["Bellagio fountains (hotel page, did not load)", "https://bellagio.mgmresorts.com/en/entertainment/fountains-of-bellagio.html"],
      ["Bellagio Conservatory (hotel page, did not load)", "https://bellagio.mgmresorts.com/en/entertainment/conservatory-botanical-garden.html"],
      ["DISCOVERY Children's Museum FAQ", "https://discoverykidslv.org/about/faq/"],
      ["Shark Reef tickets, Vegas.com", "https://www.vegas.com/attractions/on-the-strip/mandalay-bay-shark-reef/"],
      ["Shark Reef Aquarium (hotel page, did not load)", "https://mandalaybay.mgmresorts.com/en/entertainment/shark-reef-aquarium.html"],
      ["Red Rock planning your visit", "https://www.blm.gov/programs/national-conservation-lands/nevada/red-rock-canyon-national-conservation-area/planning-your-visit"],
      ["Springs Preserve: plan your visit", "https://www.springspreserve.org/visitor-information/plan-your-visit.html"],
      ["Omega Mart tickets", "https://meowwolf.com/visit/las-vegas/tickets"],
      ["Big Apple Coaster tickets, Travelocity", "https://www.travelocity.com/things-to-do/the-big-apple-coaster-and-arcade-at-new-york-new-york-hotel-casino.a4065829.activity-details"],
      ["Mandalay Bay pools, from the Four Seasons page", "https://www.fourseasons.com/lasvegas/services-and-amenities/"],
      ["Resorts World pools", "https://www.rwlasvegas.com/pools/"],
      ["Free Excalibur, Luxor and Mandalay Bay tram", "https://www.visitlasvegas.com/listing/excalibur-luxor-mandalay-bay-tram/35156/"],
      ["Las Vegas photo source and attribution", "https://commons.wikimedia.org/wiki/File:Bellagio_fountain_show_2010_las_vegas.JPG"],
      ["CC BY-SA 4.0 license", "https://creativecommons.org/licenses/by-sa/4.0/"]
    ]
  },
  "family-itinerary/new-york-city-with-kids.html": {
    title: "New York City Itinerary With Kids: Realistic 1, 2 and 3 Day Plans",
    seoTitle: "New York City Itinerary With Kids: 1, 2 and 3 Day Plans",
    description:
      "Plan one, two or three realistic New York City days with kids: family-of-4 ticket costs, one part of town a day, and swaps for age, weather and budget.",
    city: "New York City",
    schemaName: "New York City family itinerary lengths",
    removeGeneratedItinerarySections: true,
    visibleFaqs: true,
    baseReplacements: [
      ["<h1>New York City itinerary with kids</h1>", "<h1>New York City Itinerary With Kids: Realistic 1, 2 and 3 Day Plans</h1>"],
      ["<p>A starter family itinerary for New York City with morning, afternoon, and evening pacing, rainy-day swaps, and age adjustments.</p>", "<p>Three realistic plans for kids 4 and 8: one part of town a day, with a break built in. Swap stops for age, weather and your hotel.</p>"],
      ["<p><strong>Last updated:</strong> July 5, 2026</p>", "<p><strong>Prices checked:</strong> November 2, 2026 (Intrepid November 1). <strong>Ferry facts:</strong> November 3, 2026. <strong>Museum and Bronx Zoo hours:</strong> December 17, 2026. <strong>Parks, ferry schedule and museum stroller rules:</strong> December 8, 2026</p>"],
      ["<p><strong>How this guide was built:</strong> Family Tripwise compares official attraction and hotel information, family logistics, search-intent research, and practical planning tradeoffs like age fit, stroller friction, weather backup, nap timing, walking distance, and lodging base.</p>", "<p>These plans are our suggestions. Prices and hours come from official pages; age fit and time are our estimates.</p>"],
      ["<img src=\"https://commons.wikimedia.org/wiki/Special:Redirect/file/Central%20Park%20New%20York%20City%20New%20York%2023%20cropped.jpg\" alt=\"A bridge and trees in Central Park, New York City.\" loading=\"eager\" decoding=\"async\">", "<img src=\"https://upload.wikimedia.org/wikipedia/commons/0/06/Spirit_of_America_-_Staten_Island_Ferry.jpg\" style=\"object-position:50% 44%\" alt=\"An orange Staten Island Ferry crosses New York Harbor with the Statue of Liberty behind it.\" loading=\"eager\" decoding=\"async\">"],
      ["<figcaption>Photo: Jet Lowe / National Park Service, public domain via Wikimedia Commons. <a href=\"https://commons.wikimedia.org/wiki/File:Central_Park_New_York_City_New_York_23_cropped.jpg\">License and source</a>.</figcaption>", "<figcaption>The free Staten Island Ferry passing the Statue of Liberty, May 2012 (an older photo). Photo: InSapphoWeTrust via <a href=\"https://commons.wikimedia.org/wiki/File:Spirit_of_America_-_Staten_Island_Ferry.jpg\">Wikimedia Commons</a>, <a href=\"https://creativecommons.org/licenses/by-sa/2.0/\">CC BY-SA 2.0</a>. Resized and cropped.</figcaption>"]
    ],
    links: {
      allAges: "../things-to-do/new-york-city-with-kids.html",
      stay: "../where-to-stay/new-york-city-with-kids.html",
      teen: "../things-to-do/new-york-city-with-teens.html"
    },
    clusterCards: [
      ["Choose the main stop", "Compare 12 current choices by age, weather, cost and pace before placing one into the day.", "../things-to-do/new-york-city-with-kids.html", "Open New York City things to do with kids"],
      ["Give teens one real choice", "Use the older-kid guide when skyline, theatre, sports, art, food or a photo payoff should shape the day.", "../things-to-do/new-york-city-with-teens.html", "Open New York City with teens"],
      ["Choose the stay area", "Compare Upper West Side, Midtown, Downtown/Tribeca, Brooklyn and Long Island City by how far each day's trip back is.", "../where-to-stay/new-york-city-with-kids.html", "Compare New York City stay areas"],
      ["Compare named hotels", "Use the 12-hotel page for rough nightly totals, room setup, official facts, sampled online-review themes and maps.", "../where-to-stay/new-york-city-family-hotels.html", "Compare New York City family hotels"],
      ["Pick cheaper dates", "The same hotels cost about twice as much for 4 on fall weekends as in late January and February. See every weekend we priced.", "../cheapest-time/new-york-city.html", "See the cheapest time to visit New York"],
      ["Add a snow tubing day", "For a winter day out, compare snow tubing parks near New York City by minimum height, riding with a parent and price.", "../ski/snow-tubing-near-new-york-city-with-kids.html", "Open snow tubing near New York City with kids"]
    ],
    answerBox: {
      id: "new-york-city-itinerary-answer",
      checked: "November 2, 2026",
      plan: {
        label: "Family of 4 tickets for the whole trip, estimate: 2 adults, kids 4 and 8",
        tickets: {
          childrensMuseum: { adult: 17, child: 17 },
          bronxZoo: { adult: 28.95, child: 20.95 }
        },
        days: [
          ["1 day", "Central Park (free) and the Children's Museum of Manhattan", ["childrensMuseum"]],
          ["2 days", "No new tickets: the Staten Island Ferry is free", ["childrensMuseum"]],
          ["3 days", "Add the Bronx Zoo, or the Intrepid for kids 6+ (≈ $172 total)", ["childrensMuseum", "bronxZoo"]]
        ],
        swapsTitle: "Spending less, or older kids?",
        youngLabel: "Spending less",
        olderLabel: "Older kids",
        young: "Central Park, the Staten Island Ferry and Brooklyn Bridge Park are free, so 2 days can be $0 in tickets.",
        older: "The Children's Museum is aimed at about 6 and under (our estimate). If your older child would be bored, swap in the American Museum of Natural History, whose visit page shows no price, so check live. With two kids 13 and up, the Intrepid is ≈ $152 and the Statue of Liberty ferry ≈ $104.",
        hotels: ["Compare hotel prices", "../where-to-stay/new-york-city-family-hotels.html"],
        catch: `${newYorkHoliday.museum}${newYorkHoliday.zoo} The Bronx Zoo price is its winter rate, through Mar 25, 2027.`,
        basis: "Estimate from official prices read Nov 2, 2026 (Intrepid Nov 1), listed below. Hotel, food, parking and fees extra; subway $3 a ride, kids under 44 inches free with a paying adult (MTA, read Dec 31)."
      },
      collapseDayPlans: true,
      clusterEyebrow: "Next steps",
      collapseFacts: true,
      factsTitle: "Official prices and hours we used",
      factsNote: "As published on each venue's own pages. Prices read November 2, 2026 (Intrepid November 1); ferry facts read November 3, 2026; museum and Bronx Zoo hours read December 17, 2026; park hours, the ferry timetable and the natural history museum's stroller rules read December 8, 2026; fares, food rules and dining read December 31, 2026. Confirm hours and prices for your exact date.",
      facts: [
        { label: "Children's Museum of Manhattan prices", text: "Adults and children 1 to 18: $17 online, $18 in person; under 12 months free.", source: "https://cmom.org/visit/", sourceLabel: "Children's Museum visit page" },
        { label: "Children's Museum hours and strollers", text: "Tuesday to Sunday, 10 a.m. to 5 p.m. 212 West 83rd Street. Walk-up tickets are available, but reserving holds your spot. Strollers are not allowed in exhibit areas; stroller and coat check is free.", checked: "December 17, 2026", source: "https://cmom.org/plan-your-visit/", sourceLabel: "Children's Museum plan your visit" },
        { label: "Children's Museum Mondays", text: "October to June, closed Mondays except federal holidays. July to September, open Monday to Sunday.", checked: "December 31, 2026", source: "https://cmom.org/visit/visitor-guidelines/", sourceLabel: "Children's Museum visitor guidelines" },
        { label: "Children's Museum food rules", text: "No café or dining area. Outside food and snacks are not allowed; water and baby formula are. Leave and come back with a return sticker from Security or Guest Services.", checked: "December 31, 2026", source: "https://cmom.org/visit/visitor-guidelines/", sourceLabel: "Children's Museum visitor guidelines" },
        { label: "Natural history museum food", text: "Food Court, Lower Level, daily 10:45 a.m. to 4:45 p.m., with gluten-free and nut-free choices. No eating in the galleries. No prices listed.", checked: "December 31, 2026", source: "https://www.amnh.org/plan-your-visit/dining", sourceLabel: "AMNH dining" },
        { label: "Bronx Zoo food", text: "Dancing Crane Café near Zoo Center: open year-round, daily from 10 a.m. to closing. Some other cafés and stands open weather permitting. No prices listed.", checked: "December 31, 2026", source: "https://bronxzoo.com/plan-your-visit/dining", sourceLabel: "Bronx Zoo dining" },
        { label: "Intrepid food", text: "Intrepid Marketplace on the ship's mess deck (museum guests) and Aviator Grill in the Welcome Center (open to all), both open 10 a.m. daily. No prices on the page.", checked: "December 31, 2026", source: "https://intrepidmuseum.org/plan-your-visit/visitor-information/amenities/dining", sourceLabel: "Intrepid dining" },
        { label: "Subway and bus fares", text: "$3 a ride for most riders. Up to three children under 44 inches tall ride free with a fare-paying adult. Tapping the same card or phone caps fares at $35 in 7 days.", checked: "December 31, 2026", source: "https://www.mta.info/fares-tolls/subway-bus", sourceLabel: "MTA subway and bus fares" },
        { label: "Staten Island Ferry", text: "The ride is free and takes about 25 minutes, between Whitehall Terminal in Lower Manhattan and St. George Terminal. The page does not say whether you may stay on board for the return, so plan to get off and reboard.", checked: "November 3, 2026", source: "https://www.nyc.gov/html/dot/html/ferrybus/sif-traveler-info.shtml", sourceLabel: "Staten Island Ferry traveler information" },
        { label: "Staten Island Ferry timetable", text: "Runs every day, year-round. From its timetable: weekends and listed holidays (including Christmas and New Year's Day) about every 30 minutes; weekday rush hours about every 15 minutes. Schedules can change without notice.", checked: "December 8, 2026", source: "https://www.nyc.gov/html/dot/html/ferrybus/siferryschedule.shtml", sourceLabel: "Staten Island Ferry schedule" },
        { label: "Bronx Zoo", text: "Winter season through March 25, 2027: adult 13 and up $28.95; child 3 to 12 $20.95; 2 and under free. Car parking $22.", source: "https://bronxzoo.com/plan-your-visit/hours-and-rates", sourceLabel: "Bronx Zoo hours and rates" },
        { label: "Bronx Zoo winter hours", text: "Through March 25, 2027: daily 10 a.m. to 4:30 p.m., last entry 45 minutes before closing. On Holiday Lights dates, daytime entry ends at noon. Closed Thanksgiving, Christmas Day, New Year's Day and Martin Luther King Jr. Day.", checked: "December 17, 2026", source: "https://bronxzoo.com/plan-your-visit", sourceLabel: "Bronx Zoo plan your visit" },
        { label: "Intrepid Museum prices", text: "Adults 13 to 64 $38; children 5 to 12 $28; 4 and under free; add-ons extra. For kids 4 and 8, ≈ $104 for four; when the younger child turns 5, ≈ $132.", checked: "November 1, 2026", source: "https://intrepidmuseum.org/plan-your-visit/visitor-information/tickets", sourceLabel: "Intrepid tickets" },
        { label: "Intrepid Museum hours", text: "October 1 to March 31: daily 10 a.m. to 5 p.m., last entry 4 p.m. Closed Thanksgiving and Christmas Day. Hours can change daily.", checked: "December 17, 2026", source: "https://intrepidmuseum.org/plan-your-visit/visitor-information", sourceLabel: "Intrepid visitor information" },
        { label: "American Museum of Natural History", text: "Its visit page shows no prices. New York, New Jersey and Connecticut residents with ID choose what they pay for general admission.", source: "https://www.amnh.org/plan-your-visit", sourceLabel: "AMNH plan your visit" },
        { label: "Central Park", text: "Open 6 a.m. to 1 a.m., every day of the year. Restrooms are free, except the one at the Central Park Zoo, which needs a purchase.", checked: "December 8, 2026", source: "https://www.centralparknyc.org/visit", sourceLabel: "Central Park Conservancy planning a visit" },
        { label: "The Battery", text: "The Battery Playscape is open daily, 7 a.m. to 6 p.m. Three public restrooms, open 9 a.m. to 4:30 p.m. SeaGlass Carousel tickets are $6.", checked: "December 8, 2026", source: "https://www.thebattery.org/faq/", sourceLabel: "The Battery FAQ" },
        { label: "Brooklyn Bridge Park", text: "Free entry. Open daily, 6 a.m. to 1 a.m.; playgrounds sunrise to sunset.", checked: "December 8, 2026", source: "https://brooklynbridgepark.org/about/faqs/", sourceLabel: "Brooklyn Bridge Park FAQs" },
        { label: "Natural history museum with a stroller", text: "Strollers are welcome throughout; the suggested stroller entrance is 81st Street/Rose Center. Double strollers are not usually allowed in special exhibitions. Every public floor has an elevator. The 81st Street subway entrance into the museum is not wheelchair accessible.", checked: "December 8, 2026", source: "https://www.amnh.org/plan-your-visit/accessibility", sourceLabel: "AMNH accessibility" },
        { label: "Statue of Liberty ferry", text: "Adult 13 and up $26; ages 4 to 12 $17; under 4 free. Island museums cost nothing extra. Four people 13 and up ≈ $104; kids 4 and 8 ≈ $86.", source: "https://www.nps.gov/stli/planyourvisit/fees.htm", sourceLabel: "National Park Service fees" }
      ]
    },
    quickTitle: "Pick the trip length before the attractions",
    quick: [
      ["One day", "Uptown: the park and one main stop", "Do Central Park with the Children's Museum or the natural history museum. Leave Downtown and Brooklyn out."],
      ["Two days", "Uptown, then Downtown by the harbor", "Keep the park and museum day apart from the ferry, The Battery or a Brooklyn view."],
      ["Three days", "Uptown, Downtown, then one big pick", "Use the third day for the Bronx Zoo, the Intrepid, a show or a rainy-day swap."]
    ],
    rows: [
      ["One-day first look", "Uptown: the park and one main stop"],
      ["Two-day first trip", "Uptown, then Downtown by the harbor"],
      ["Three-day balanced trip", "Uptown, Downtown, then one big pick"]
    ],
    dayPlansTitle: "Your day-by-day plans",
    itineraryNote: "Our suggested order. Open a plan, then check tickets, hours and your route for your dates.",
    pivotComparisonClass: "itinerary-pivot-comparison",
    dayMaps: [
      [["Children's Museum to Central Park", "Children's Museum of Manhattan, New York, NY", "Central Park, New York, NY"], ["Natural history museum to Central Park", "American Museum of Natural History, New York, NY", "Central Park, New York, NY"]],
      [["Day 1: museum to Central Park", "Children's Museum of Manhattan, New York, NY", "Central Park, New York, NY"], ["Day 2: ferry terminal, then The Battery", "Whitehall Terminal, Staten Island Ferry, New York, NY", "The Battery, New York, NY"], ["Day 2: Brooklyn Bridge Park", "Brooklyn Bridge Park, Brooklyn, NY", null]],
      [["Day 1: museum to Central Park", "Children's Museum of Manhattan, New York, NY", "Central Park, New York, NY"], ["Day 2: ferry terminal, then The Battery", "Whitehall Terminal, Staten Island Ferry, New York, NY", "The Battery, New York, NY"], ["Day 3: Bronx Zoo", "Bronx Zoo, Bronx, NY", null], ["or the Intrepid", "Intrepid Museum, New York, NY", null], ["or the Statue of Liberty", "Statue of Liberty National Monument, New York, NY", null]]
    ],
    dayPlans: [
      ["One-day first look", "Short visits and first-time families who want one easy New York City day (not a Monday if you want the Children's Museum)", [
        ["First", "The Children's Museum of Manhattan on West 83rd Street, from 10 a.m. Older kids: the American Museum of Natural History instead (strollers welcome; suggested stroller entrance: 81st Street/Rose Center). Pick two or three halls before you go in."],
        ["Lunch", "The Children's Museum has no café and no outside food (water and formula are fine): get a return sticker and eat nearby. Chose the natural history museum? Its Lower Level Food Court opens 10:45 a.m. to 4:45 p.m."],
        ["Then", "Central Park or a hotel break. Keep this even if the morning runs long."],
        ["Last", "A playground, a neighborhood dinner or an early trip back. Add a Midtown ticket only if you drop something else."]
      ], "Stop after one big stop and an easy finish. Downtown, Brooklyn and a second ticket are the first things to leave out."],
      ["Two-day first trip", "Weekend families who want a park and museum day, then one harbor view", [
        ["Day 1: Uptown", "Follow the one-day plan. Keep dinner and the evening close to your hotel."],
        ["Day 2: Downtown", "Ride the free Staten Island Ferry from Whitehall Terminal, about 25 minutes each way, then walk over to The Battery. Or go to Brooklyn Bridge Park instead. Pick one."],
        ["Day 2 food", "The Battery lists one food stop: Wafels & Dinges at Peter Minuit Plaza (waffles, hot chocolate; more a snack than lunch). Brooklyn Bridge Park lists cafés such as Fornino; check hours."],
        ["Keep one break", "Protect one free afternoon or hotel return. If Day 1 runs late, drop the Day 2 extras before you cut food or rest."]
      ], "Don't add the Statue of Liberty, a bridge walk, Brooklyn and a Broadway show to Day 2."],
      ["Three-day balanced trip", "Families who want two set days plus one big pick", [
        ["Day 1: Uptown", "Follow the one-day plan, with a clear way back to the hotel."],
        ["Day 2: Downtown", "The ferry and The Battery, with a meal or indoor stop ready if the weather turns."],
        ["Day 3: one big pick", "The Bronx Zoo works for both ages but is mostly outdoors, so pick a dry day. The Intrepid (planes, a carrier, the Space Shuttle) and the Statue of Liberty ferry (≈ $86 for your four) suit kids about 6 and up, by our estimate. Any of these fills the day."],
        ["Day 3 food", "Bronx Zoo: Dancing Crane Café near Zoo Center is open year-round; some other cafés and stands open weather permitting. Intrepid: the Marketplace on the ship's mess deck, from 10 a.m. Statue of Liberty: no food details read; check before you go."]
      ], "Keep one stop optional each day, and plan only one late evening."]
    ],
    pivotTitle: "Change the plan for age, weather, budget or your hotel",
    pivotTableLabel: "New York City itinerary constraint comparison. Scroll horizontally for all columns.",
    pivotHeaders: ["If this is your trip", "Keep", "Swap", "Watch for", "Check first"],
    pivots: [
      ["Younger child, nap or stroller", "One short stop and the protected break", "Use one playground or the Children's Museum instead of a long multi-stop day", "Station elevators, entrances, queues, noise and the trip back to the hotel vary", "MTA route and elevator status, meal, bathroom and hotel-return plan"],
      ["Teen or mixed ages", "One stop an older kid picks", "Use the teen guide for skyline, theatre, sports, art or food", "Show content, younger-sibling fit, cost and the evening trip back", "Ticket, age rule, weather and whether you can split up"],
      ["Rain, heat, cold or poor air", "One indoor stop and a nearby meal", "Move the ferry, park, bridge or skyline stop instead of forcing the plan", "Indoor can still mean queues, walking, noise and transfers", "Forecast, venue status, MTA alerts, ticket and coat or stroller check"],
      ["Budget trip", "One paid stop plus free time", "Use Central Park, the Staten Island Ferry or Brooklyn Bridge Park", "Transit, meals, special exhibits and extras still cost money", "Operating status, weather, event closures and transit"],
      ["Arrival, departure or hotel location", "Keep the first and last parts of the trip near your hotel", "Move the farthest stop to the full day with the easiest way back", "Hotel entrance, luggage, station elevators, check-in time", "Exact address, luggage plan, MTA service and elevators"]
    ],
    plansTitle: "Four rules that protect the itinerary",
    plans: {
      "One part of town a day": "A big museum, the ferry, the park or a show can fill half a day. Don't add another big stop because it's nearby.",
      "Schedule the break": "Choose the meal, hotel return, nap or park break before the day starts. If the break disappears, drop the next activity.",
      "Check the station and the entrance": "A neighborhood pin doesn't show the working elevator, the ferry terminal or the stroller route. Check MTA and the venue near your trip.",
      "Decide what to drop": "Choose which evening can run late and what goes when your child is done. A prepaid ticket won't help a tired kid."
    },
    faqs: [
      ["How many days should a family spend in New York City?", "Two full days work for a first trip: an Uptown day with Central Park and a museum, then a Downtown day with the free ferry and The Battery. A third day adds room for the Bronx Zoo, the Intrepid or a rainy-day swap."],
      ["What should families skip on a short New York City trip?", "Skip crossing the city for several stops, more than one big stop in a half day, and a late ticket every evening. Keep one part of town, one main stop, a meal or break, and a clear point to stop."],
      ["How should families change the itinerary for bad weather?", "Move the main stop to one indoor choice, keep the meal and hotel break close to it, and drop the ferry, park, bridge or skyline stop when conditions do not fit. Recheck venue, weather and MTA information before leaving."]
    ],
    sourcesIntro: "Ticket prices read November 2, 2026 (Intrepid November 1); ferry facts read November 3, 2026; museum and Bronx Zoo hours read December 17, 2026; subway and bus fares and the dining pages read December 31, 2026; MTA accessible-station and elevator pages read November 11, 2026; Central Park, The Battery, Brooklyn Bridge Park, the ferry timetable and AMNH accessibility checked December 8, 2026. The Broadway League list, the AMNH sensory page and the OMNY fares page are links only; this page states no facts from them. Recheck schedules, service and elevator status, tickets, weather, access and exact routes for your dates.",
    sources: [
      ["Children's Museum of Manhattan visit and prices", "https://cmom.org/visit/"],
      ["Children's Museum of Manhattan plan your visit", "https://cmom.org/plan-your-visit/"],
      ["Children's Museum of Manhattan visitor guidelines (food)", "https://cmom.org/visit/visitor-guidelines/"],
      ["AMNH dining", "https://www.amnh.org/plan-your-visit/dining"],
      ["Bronx Zoo dining", "https://bronxzoo.com/plan-your-visit/dining"],
      ["Intrepid Museum dining", "https://intrepidmuseum.org/plan-your-visit/visitor-information/amenities/dining"],
      ["The Battery dining", "https://www.thebattery.org/destinations/dining/"],
      ["Brooklyn Bridge Park restaurants and cafés", "https://brooklynbridgepark.org/places-to-see/restaurants-cafes/"],
      ["Bronx Zoo hours and rates", "https://bronxzoo.com/plan-your-visit/hours-and-rates"],
      ["Intrepid Museum tickets", "https://intrepidmuseum.org/plan-your-visit/visitor-information/tickets"],
      ["Intrepid Museum visitor information", "https://intrepidmuseum.org/plan-your-visit/visitor-information"],
      ["Statue of Liberty fees (National Park Service)", "https://www.nps.gov/stli/planyourvisit/fees.htm"],
      ["Staten Island Ferry traveler information", "https://www.nyc.gov/html/dot/html/ferrybus/sif-traveler-info.shtml"],
      ["MTA subway and bus fares", "https://www.mta.info/fares-tolls/subway-bus"],
      ["OMNY fares", "https://omny.info/fares"],
      ["MTA trip and service information", "https://www.mta.info/"],
      ["MTA accessible stations", "https://www.mta.info/accessibility/stations"],
      ["MTA elevator and escalator status", "https://www.mta.info/elevator-escalator-status"],
      ["American Museum of Natural History plan a visit", "https://www.amnh.org/plan-your-visit"],
      ["AMNH accessibility", "https://www.amnh.org/plan-your-visit/accessibility"],
      ["AMNH sensory resources", "https://www.amnh.org/plan-your-visit/accessibility/sensory-resources-for-visitors"],
      ["Central Park Conservancy visitor information", "https://www.centralparknyc.org/"],
      ["Central Park Conservancy planning a visit", "https://www.centralparknyc.org/visit"],
      ["NYC DOT Staten Island Ferry schedule", "https://www.nyc.gov/html/dot/html/ferrybus/siferryschedule.shtml"],
      ["The Battery visitor information", "https://www.thebattery.org/"],
      ["The Battery FAQ (hours and restrooms)", "https://www.thebattery.org/faq/"],
      ["Brooklyn Bridge Park visitor information", "https://brooklynbridgepark.org/"],
      ["Brooklyn Bridge Park FAQs", "https://brooklynbridgepark.org/about/faqs/"],
      ["Broadway League current shows and advisories", "https://www.broadway.org/shows"],
      ["Staten Island Ferry photo source and attribution (CC BY-SA 2.0)", "https://commons.wikimedia.org/wiki/File:Spirit_of_America_-_Staten_Island_Ferry.jpg"],
      ["CC BY-SA 2.0 license", "https://creativecommons.org/licenses/by-sa/2.0/"]
    ]
  },
  "family-itinerary/san-antonio-with-kids.html": {
    title: "San Antonio Itinerary With Kids: Realistic 1, 2 and 3 Day Plans",
    seoTitle: "San Antonio Itinerary With Kids: 1, 2 and 3 Day Plans",
    description:
      "Plan one, two or three realistic San Antonio days with kids: family-of-4 ticket costs, one main stop at a time, and swaps for age, heat and budget.",
    city: "San Antonio",
    schemaName: "San Antonio family itinerary lengths",
    removeGeneratedItinerarySections: true,
    visibleFaqs: true,
    baseReplacements: [
      ["<h1>San Antonio itinerary with kids</h1>", "<h1>San Antonio Itinerary With Kids: Realistic 1, 2 and 3 Day Plans</h1>"],
      ["<p>A starter family itinerary for San Antonio with morning, afternoon, and evening pacing, rainy-day swaps, and age adjustments.</p>", "<p>Three realistic plans for kids 4 and 8: one main stop at a time, with a break built in. Swap stops for age, heat and your hotel.</p>"],
      ["<p><strong>Last updated:</strong> July 5, 2026</p>", "<p><strong>Prices checked:</strong> November 1, 2026 (zoo December 15). <strong>Hours and venue facts:</strong> October 27 to December 31, 2026</p>"],
      ["<p><strong>How this guide was built:</strong> Family Tripwise compares official attraction and hotel information, family logistics, search-intent research, and practical planning tradeoffs like age fit, stroller friction, weather backup, nap timing, walking distance, and lodging base.</p>", "<p>These plans are our suggestions, built from official pages. Check tickets, hours and your route for your dates.</p>"],
      ["<img src=\"https://commons.wikimedia.org/wiki/Special:Redirect/file/The%20San%20Antonio%20River%20Walk.jpg\" alt=\"The San Antonio River Walk with paths and restaurants along the water.\" loading=\"eager\" decoding=\"async\">", "<img src=\"https://commons.wikimedia.org/wiki/Special:Redirect/file/The%20Alamo%20in%20early%20morning%20light.jpg?width=1600\" style=\"object-position:50% 38%\" alt=\"The floodlit stone front of the Alamo church in San Antonio in early morning light.\" width=\"1600\" height=\"1200\" loading=\"eager\" decoding=\"async\" fetchpriority=\"high\">"],
      ["<figcaption>Photo: Matt Harriger, Wikimedia Commons, CC BY-SA 2.0. <a href=\"https://commons.wikimedia.org/wiki/File:The_San_Antonio_River_Walk.jpg\">License and source</a>.</figcaption>", "<figcaption>The Alamo, downtown San Antonio, January 2016 (an older photo). Photo: Cowtownpic via <a href=\"https://commons.wikimedia.org/wiki/File:The_Alamo_in_early_morning_light.jpg\">Wikimedia Commons</a>, <a href=\"https://creativecommons.org/licenses/by-sa/4.0/\">CC BY-SA 4.0</a>. Resized and cropped.</figcaption>"]
    ],
    links: {
      allAges: "../things-to-do/san-antonio-with-kids.html",
      stay: "../where-to-stay/san-antonio-with-kids.html",
      teen: "../things-to-do/san-antonio-with-teens.html"
    },
    clusterCards: [
      ["Choose the main stop", "Compare 13 current choices by age, weather, cost and pace before placing one into the day.", "../things-to-do/san-antonio-with-kids.html", "Open San Antonio things to do with kids"],
      ["Give teens one real choice", "Use the older-kid guide when adventure, coasters, competition, history, art, food, or a photo payoff should shape the route.", "../things-to-do/san-antonio-with-teens.html", "Open San Antonio with teens"],
      ["Choose the stay area", "Compare Downtown, Pearl, Broadway/Brackenridge, SeaWorld/Westover Hills and La Cantera by how far each day's trip back is.", "../where-to-stay/san-antonio-with-kids.html", "Compare San Antonio stay areas"],
      ["Compare named hotels", "Use the 12-hotel page for rough nightly prices, room setup, official facts, sampled online-review themes and maps.", "../where-to-stay/san-antonio-family-hotels.html", "Compare San Antonio family hotels"]
    ],
    answerBox: {
      id: "san-antonio-itinerary-answer",
      checked: "November 1, 2026",
      plan: {
        label: "Family of 4 tickets for the whole trip, estimate: 2 adults, kids 4 and 8",
        tickets: {
          alamoExhibit: { adult: 15, child: 11 },
          doseum: { adult: 18, child: 18 },
          doseumPeak: { adult: 23, child: 23 },
          witte: { adult: 17, child: 11 },
          zooHigh: { adult: 40, child: 31 }
        },
        highWith: ["alamoExhibit", "doseumPeak", "zooHigh"],
        days: [
          ["1 day", "The Alamo (church free, exhibit paid), hotel break, short River Walk stroll", ["alamoExhibit"]],
          ["2 days", "Add The DoSeum, a hands-on children's museum ($20 more on its peak days from Jan 2)", ["alamoExhibit", "doseum"]],
          ["3 days", "Add the Witte Museum. With the zoo instead, 3 days ≈\u00a0$232 to $286", ["alamoExhibit", "doseum", "witte"]]
        ],
        swapsTitle: "Spending less, or kids 13 and up?",
        youngLabel: "Spending less",
        olderLabel: "Kids 13 and up",
        young: "Skip the Alamo exhibit and tour only the free church: 1 day $0 in tickets, 2 days ≈ $72 ($92 on DoSeum peak days). Witte is free for 3 and under, The DoSeum for under 1.",
        older: "The Alamo exhibit is the $15 adult price and Witte is $16. Swap a day for a theme park if that's the trip: Six Flags from ≈ $196 or SeaWorld from ≈ $216 for four, with parking, taxes and fees extra.",
        hotels: ["Compare hotel prices", "../where-to-stay/san-antonio-family-hotels.html"],
        catch: `Reserve the free Alamo church ticket first. The DoSeum is closed Tuesdays and opens at noon Sundays, so on a weekend go Saturday (some Saturdays are $23 peak days).${sanAntonioHoliday.doseumAlso}`,
        basis: "Estimate from official prices read Nov 1, 2026 (zoo Dec 15, DoSeum Dec 31), listed below. Hotel, food and transit extra."
      },
      collapseDayPlans: true,
      clusterEyebrow: "Next steps",
      collapseFacts: true,
      factsTitle: "Official prices and hours we used",
      factsNote: "From each venue's own pages, read on the date shown beside each item; most prices were read November 1, 2026. Confirm for your exact date.",
      facts: [
        { label: "The Alamo church", text: "Touring the church is free, but you need to reserve a free ticket ahead of the visit. The page does not state a walk-up policy or how far ahead tickets open. The listing says daily 9 a.m. to 5 p.m.; the site footer says 9 a.m. to 5:30 p.m. with last entry 30 minutes before closing, so check your ticket time.", checked: "October 27, 2026", source: "https://www.thealamo.org/visit/calendar/alamo-free-timed-entry", sourceLabel: "Alamo timed-entry page" },
        { label: "Alamo exhibit (Ralston Family Collections Center)", text: "Adult $15; child 12 and under $11; military or senior 65+ $13; child military $10. No fees listed. Hours are in the next line.", source: "https://www.thealamo.org/visit/tours-and-experiences/alamo-collections-center", sourceLabel: "Alamo Collections Center" },
        { label: "Alamo hours", text: "Open daily, 9 a.m. to 5:30 p.m.; the Collections Center (the paid exhibit) closes at 5 p.m. Last entry 30 minutes before closing. Closed Christmas Day.", checked: "November 15, 2026", source: "https://www.thealamo.org/visit", sourceLabel: "Alamo visit page" },
        { label: "Day 1 lunch", text: "Rainforest Cafe, 110 East Crockett, \"right on the famous River Walk\". Monday to Thursday 11 a.m. to 9 p.m., Friday to 10 p.m.; Saturday 8:30 a.m. to 10 p.m., Sunday 8:30 a.m. to 9 p.m. Kids' menu \"for ages 10 & under\", for example a grilled cheese at $8.99. No holiday hours listed.", checked: "December 31, 2026", source: "https://www.rainforestcafe.com/location/rainforest-cafe-san-antonio-tx/", sourceLabel: "Rainforest Cafe San Antonio page" },
        { label: "The DoSeum admission", text: "$18 for kids and adults age 1 and up; under 1 free. From Jan 2, 2027, $23 on select peak days (spring break, summer, Thanksgiving week, winter break and some Saturdays), shown on its pricing calendar (admission FAQ, read Dec 31, 2026).", source: "https://www.thedoseum.org/admission", sourceLabel: "DoSeum admission" },
        { label: "The DoSeum hours and parking", text: "Monday and Wednesday to Saturday 9 a.m. to 5 p.m.; Sunday noon to 5 p.m. (11 a.m. to noon is members only); closed Tuesday. Free parking for all guests.", checked: "December 8, 2026", source: "https://www.thedoseum.org/plan-your-visit", sourceLabel: "DoSeum plan-your-visit page" },
        { label: "Witte Museum", text: "Adults 19 to 64 $17; seniors 65+ and teens 13 to 18 $16; children 4 to 12 $11; 3 and under free. Special exhibitions cost extra (amount not listed). Open Monday and Wednesday to Saturday 10 a.m. to 5 p.m., Tuesday to 6 p.m., Sunday noon to 5 p.m. Parking is free; the café is closed for renovation. The page also says it is closed December 22 to 25, with no year given, so check late-December dates.", checked: "December 8, 2026", source: "https://www.wittemuseum.org/plan-your-visit/", sourceLabel: "Witte plan your visit" },
        { label: "San Antonio Zoo", text: "Ages 12 and up $30 to $40; children 3 to 11 $24 to $31; 2 and under free. The zoo posts a range, and select Community Locals Days are $8 a person, so check your date. The zoo garage is free during zoo hours.", checked: "December 15, 2026", source: "https://sazoo.org/zoo-faqs/", sourceLabel: "Zoo FAQ" },
        { label: "GO RIO river cruise", text: "The narrated cruise takes about 35 minutes and runs daily, 10 a.m. to 10 p.m. Its overview page lists no ticket prices, so check live.", checked: "December 8, 2026", source: "https://www.goriocruises.com/overview/", sourceLabel: "GO RIO overview" },
        { label: "Hemisfair", text: "Open daily, 5 a.m. to midnight, rain or shine. The page does not list playground hours, restrooms or stroller notes.", checked: "November 15, 2026", source: "https://hemisfair.org/visit/", sourceLabel: "Hemisfair visit page" },
        { label: "San Antonio Missions", text: "Free; no entrance pass needed (fee page read December 8, 2026). Open daily 9 a.m. to 5 p.m.; outside grounds sunrise to sunset. Closed Thanksgiving, Christmas and New Year's Day.", checked: "November 15, 2026", source: "https://www.nps.gov/saan/planyourvisit/hours.htm", sourceLabel: "Missions hours page" },
        { label: "Natural Bridge Caverns", text: "A standard tour takes about 75 minutes. Tour times and prices were not posted on the pages we read, so check live.", checked: "November 15, 2026", source: "https://naturalbridgecaverns.com/cavern-tours/", sourceLabel: "Natural Bridge Caverns tours" },
        { label: "Six Flags Fiesta Texas", text: "Starting at $49 a ticket online, date-based, with no child price and a processing fee of up to $9.99 plus taxes. Four tickets from ≈ $196 before those.", source: "https://www.sixflags.com/fiestatexas/daily-tickets", sourceLabel: "Six Flags tickets" },
        { label: "SeaWorld San Antonio", text: "Single-day ticket from $53.99, ages 3 and up. Four tickets from ≈ $216, with parking, taxes and fees extra.", source: "https://seaworld.com/san-antonio/tickets/", sourceLabel: "SeaWorld tickets" }
      ]
    },
    quickTitle: "Pick the trip length before the attractions",
    quick: [
      ["One day", "The Alamo, a break, an easy finish", "Stay Downtown. Hemisfair, a River Walk stroll or a meal can be the finish."],
      ["Two days", "A Downtown day, then a kids' day", "The DoSeum is the kids' day. The zoo, Witte or a theme park work too."],
      ["Three days", "Downtown, a kids' day, one more stop", "Use the third day for Witte, the zoo, a mission or a slower hotel day."]
    ],
    rows: [
      ["One-day first look", "The Alamo, a break, an easy finish"],
      ["Two-day first trip", "A Downtown day, then a kids' day"],
      ["Three-day balanced trip", "Downtown, a kids' day, one more stop"]
    ],
    dayPlansTitle: "Your day-by-day plans",
    itineraryNote: "Our suggested order. Open a plan, then check tickets, hours and your route for your dates.",
    pivotComparisonClass: "itinerary-pivot-comparison",
    dayPlans: [
      ["One-day first look", "Short visits and first-time families who want one easy San Antonio day", [
        ["First", "The Alamo: reserve the free church ticket, then add the paid exhibit if your kids will enjoy it. Decide before you arrive."],
        ["Then", "Lunch at Rainforest Cafe on the River Walk (kids' menu for 10 and under; opens 11 a.m. on weekdays), then a hotel break or nap. Keep this even if the morning runs long."],
        ["Last", "A short River Walk stroll, Hemisfair or a simple dinner near your hotel. GO RIO's 35-minute narrated cruise is an option (no price on its official pages Nov 1, so check live). Drop this first if heat or waiting runs long."]
      ], "Stop after the Alamo and an easy finish. Pearl, the zoo, a cave tour and a theme park are the first things to leave out."],
      ["Two-day first trip", "Weekend families who want Downtown plus one day for the kids (on a weekend, swap the days: The DoSeum Saturday, the Alamo Sunday)", [
        ["Day 1: The Alamo", "Follow the one-day plan. Keep dinner and the evening close to your hotel."],
        ["Day 2: The DoSeum", `Hands-on children's museum with free parking. Closed Tuesdays and opens at noon on Sundays. On a weekend, swap the days and go Saturday. ${sanAntonioHoliday.backup} Older kids may prefer one theme park, which fills the day, or Natural Bridge Caverns (about 2 to 5 hours by our estimate, depending on the tour, plus the drive).`],
        ["Keep one break", "Protect one hotel return, slow meal or free afternoon. If Day 1 runs late, drop the Day 2 extras before you cut food or rest."]
      ], "Make Day 2 one stop. Don't combine the zoo, The DoSeum, caverns, SeaWorld, Six Flags and a late trip back Downtown."],
      ["Three-day balanced trip", "Families who want two set days plus one flexible or slower day", [
        ["Day 1: The Alamo", "Follow the one-day plan, with a clear way back to the hotel if it gets hot."],
        ["Day 2: The DoSeum", "One main stop, with the last part of the day optional. Same Tuesday and Sunday rules as above."],
        ["Day 3: Witte or the zoo", "Witte is indoors and suits a wider age range. The zoo is the outdoor choice, ≈\u00a0$108 to $142 for four. A mission, Pearl or a slow hotel day also work; check openings and how you'll get there."]
      ], "Keep one stop optional each day, and commit to only one far-out big outing."]
    ],
    pivotTitle: "Change the plan for age, heat, budget or your hotel",
    pivotTableLabel: "San Antonio itinerary constraint comparison. Scroll horizontally for all columns.",
    pivotHeaders: ["If this is your trip", "Keep", "Swap", "Watch for", "Check first"],
    pivots: [
      ["Younger child, nap, stroller, or short visit", "One hands-on or animal stop and the protected break", "Use The DoSeum, a short Witte or zoo visit, or Hemisfair instead of a long multi-stop day", "Entrances, stroller handling, queues, heat, bathrooms and the trip back to the hotel vary", "Exact route, venue access or sensory resources, weather, ticket, meal and bathroom plan"],
      ["Teen or mixed ages", "One stop an older kid picks", "Use the teen guide for caverns, coasters, history, art or food; split up only if your family can", "Exact ticket, minor or height rule, younger-sibling fit, cost and evening return", "Ticket, age or chaperone rule, weather and transport"],
      ["Heat, storm or an outdoor closure", "One indoor or shaded stop and a nearby meal", "Move the zoo, park, mission, long River Walk or theme-park day instead of forcing the plan", "Indoor can still mean queues, noise, walking and transport", "Forecast, alerts, venue status, ticket, parking or VIA plan and hotel return"],
      ["Budget trip", "One paid stop plus free time", "Use the free Alamo church, a mission, Hemisfair or Pearl when conditions fit", "Transport, parking, meals, events, special exhibits and extras still cost money", "Current admission, event or site status, weather, transport, parking and daily spend"],
      ["Arrival, departure or hotel location", "Keep the first and last parts of the trip near your hotel", "Move the farthest stop to the full day with the easiest way back", "Hotel entrance, luggage, parking, VIA service, rideshare and check-in time", "Exact address, luggage plan, service alerts, parking and what you'd drop"]
    ],
    plansTitle: "Four rules that protect the itinerary",
    plans: {
      "One main stop at a time": "A museum, the zoo, a cave tour or a mission route can take up a half day or more, and a theme park the whole day. Don't add another big stop because it's nearby.",
      "Schedule the break": "Choose the meal, hotel return, shade or quiet indoor time before the day starts. If the break disappears, drop the next activity.",
      "One far-out big outing": "Natural Bridge, SeaWorld and Six Flags each need their own dated tickets, transport and return plan. Don't stack them.",
      "Decide what to drop": "Choose which stop goes first and how you'll get back to the hotel when weather, waiting or tired kids change the day."
    },
    faqs: [
      ["How many days should a family spend in San Antonio?", "Two days works for a first trip: a Downtown day with the Alamo, then a kids' day at The DoSeum. Add a third day for Witte, the zoo, a mission, a theme park or a slower hotel day."],
      ["What should families skip on a short San Antonio trip?", "Skip crossing the city for several stops, more than one far-out big outing, and a firm late plan after every big stop. Keep one main stop at a time, a meal or break, and a clear point to stop."],
      ["How should families change a San Antonio itinerary for heat or storms?", "Move the main stop to one indoor or shaded choice, keep the meal and hotel break close to it, and drop the zoo, park, long River Walk, mission or theme-park block when conditions do not fit. Recheck venue and weather information before leaving."]
    ],
    sourcesIntro: "Ticket prices read November 1, 2026; Alamo church entry read October 27, 2026; DoSeum hours read December 8, 2026; Alamo hours, GO RIO visitor information, Hemisfair, Missions hours and the caverns tour read November 15, 2026; Witte, the GO RIO overview and the Missions fee page checked December 8, 2026. VIA, weather and park-calendar pages are links only; this page states no facts from them. Recheck schedules, service alerts, weather, tickets, access and exact routes for your dates.",
    sources: [
      ["Alamo free church timed entry", "https://www.thealamo.org/visit/calendar/alamo-free-timed-entry"],
      ["Alamo Collections Center", "https://www.thealamo.org/visit/tours-and-experiences/alamo-collections-center"],
      ["GO RIO narrated cruise overview", "https://www.goriocruises.com/overview/"],
      ["GO RIO visitor information", "https://www.goriocruises.com/visitor-information/"],
      ["Hemisfair visit information", "https://hemisfair.org/visit/"],
      ["The DoSeum plan your visit", "https://www.thedoseum.org/plan-your-visit"],
      ["The DoSeum admission", "https://www.thedoseum.org/admission"],
      ["San Antonio Zoo plan your visit", "https://sazoo.org/visit/"],
      ["San Antonio Zoo FAQ (prices, read Dec 15, 2026)", "https://sazoo.org/zoo-faqs/"],
      ["San Antonio Zoo $8 locals days (read Dec 15, 2026)", "https://sazoo.org/zoolights-2-2/"],
      ["Witte Museum plan your visit", "https://www.wittemuseum.org/plan-your-visit/"],
      ["Alamo visit page (hours)", "https://www.thealamo.org/visit"],
      ["Rainforest Cafe San Antonio (read Dec 31, 2026)", "https://www.rainforestcafe.com/location/rainforest-cafe-san-antonio-tx/"],
      ["San Antonio Missions basic information", "https://www.nps.gov/saan/planyourvisit/basicinfo.htm"],
      ["San Antonio Missions hours", "https://www.nps.gov/saan/planyourvisit/hours.htm"],
      ["San Antonio Missions fees", "https://www.nps.gov/saan/planyourvisit/fees.htm"],
      ["Natural Bridge Caverns", "https://naturalbridgecaverns.com/"],
      ["Natural Bridge Caverns tours", "https://naturalbridgecaverns.com/cavern-tours/"],
      ["GO RIO narrated tours", "https://www.goriocruises.com/narrated-tours/"],
      ["Six Flags Fiesta Texas tickets", "https://www.sixflags.com/fiestatexas/daily-tickets"],
      ["SeaWorld San Antonio tickets", "https://seaworld.com/san-antonio/tickets/"],
      ["Six Flags Fiesta Texas hours and calendar", "https://www.sixflags.com/fiestatexas/plan-your-visit/park-hours"],
      ["SeaWorld San Antonio park information", "https://seaworld.com/san-antonio/park-info/"],
      ["VIA trip planning", "https://www.viainfo.net/trip-planning/"],
      ["VIA service alerts", "https://www.viainfo.net/service-alerts/"],
      ["National Weather Service San Antonio forecast", "https://forecast.weather.gov/MapClick.php?lat=29.4241&lon=-98.4936"],
      ["Alamo photo source and attribution", "https://commons.wikimedia.org/wiki/File:The_Alamo_in_early_morning_light.jpg"],
      ["CC BY-SA 4.0 license", "https://creativecommons.org/licenses/by-sa/4.0/"]
    ]
  },
  "family-itinerary/san-diego-with-kids.html": {
    shortened: true, // D52 (#12): checks, FAQ, sources and next-guide links open on tap or as a list
    title: "San Diego Itinerary With Kids: Realistic 1, 2 and 3 Day Plans",
    seoTitle: "San Diego Itinerary With Kids: 1, 2 and 3 Day Plans",
    description:
      "Plan one, two or three realistic San Diego days with kids: family-of-4 ticket costs, one part of town a day, and swaps for age, weather and budget.",
    city: "San Diego",
    schemaName: "San Diego family itinerary lengths",
    removeGeneratedItinerarySections: true,
    visibleFaqs: true,
    baseReplacements: [
      ["<h1>San Diego itinerary with kids</h1>", "<h1>San Diego Itinerary With Kids: Realistic 1, 2 and 3 Day Plans</h1>"],
      ["<p>Choose a realistic one-, two-, or three-day route, then adjust the rest windows and optional stops for toddlers, teens, or rain.</p>", "<p>Three realistic plans for kids 4 and 8: one part of town a day, with a break built in. Swap stops for age, weather and your hotel.</p>"],
      ["<p><strong>Last updated:</strong> July 20, 2026</p>", "<p><strong>Prices checked:</strong> December 4, 2026 (zoo Dec 1; SeaWorld Nov 15; Children's Museum Dec 17). Zoo hours Dec 27; zoo and Balboa Park parking Dec 31; beach pages and Balboa Park FAQ Dec 8.</p>"],
      ["<p><strong>Source note:</strong> Official venue links are below. Age, duration, access, nap, and route labels are Family Tripwise planning estimates; confirm current conditions before the trip.</p>", "<p>These plans are our suggestions. Prices and hours come from official pages; age fit and time are our estimates.</p>"],
      ["<img src=\"../images/san-diego-zoo.webp\" alt=\"A red panda at the San Diego Zoo.\" width=\"1600\" height=\"1066\" class=\"intrinsic-photo\" loading=\"eager\" fetchpriority=\"high\" decoding=\"async\">", "<img src=\"../images/san-diego-balboa-park-botanical-building-2026.webp\" style=\"object-position:50% 62%\" width=\"1440\" height=\"864\" loading=\"eager\" fetchpriority=\"high\" decoding=\"async\" alt=\"The Botanical Building in Balboa Park behind its long lily pond, with palm trees, a partly cloudy sky and the building reflected in the water.\">"],
      ["<figcaption>Photo: Lance Anderson, Wikimedia Commons, CC0. <a href=\"https://commons.wikimedia.org/wiki/File:San_Diego_Zoo,_San_Diego,_United_States_(Unsplash_QZwf5yNopUo).jpg\">License and source</a>.</figcaption>", "<figcaption>Balboa Park's Botanical Building and lily pond, April 2026. A walk in the park can end the one-day plan. Photo: Christian David via <a href=\"https://commons.wikimedia.org/wiki/File:Lily_pond_and_Botanical_Building_among_palms,_Balboa_Park,_San_Diego,_California.jpg\">Wikimedia Commons</a>, <a href=\"https://creativecommons.org/licenses/by-sa/4.0/\">CC BY-SA 4.0</a>. Resized and cropped.</figcaption>"]
    ],
    links: {
      allAges: "../things-to-do/san-diego-with-kids.html",
      stay: "../where-to-stay/san-diego-with-kids.html",
      toddler: "../things-to-do/san-diego-with-toddlers.html",
      teen: "../things-to-do/san-diego-with-teens.html"
    },
    clusterCards: [
      ["Choose the main stop", "Compare the zoo, Mission Bay, Balboa Park, Birch Aquarium, La Jolla and Coronado by age, rain and cost.", "../things-to-do/san-diego-with-kids.html", "Open San Diego things to do with kids"],
      ["Toddler swaps", "Use shorter outings and a nap-first day when the youngest sets the pace.", "../things-to-do/san-diego-with-toddlers.html", "Open San Diego with toddlers"],
      ["Teen swaps", "Trade playground breaks for coast, food and more say in the plan.", "../things-to-do/san-diego-with-teens.html", "Open San Diego with teens"],
      ["Choose where to stay", "Mission Bay, Downtown, La Jolla, Coronado and Mission Valley each change how long each day's trip back is.", "../where-to-stay/san-diego-with-kids.html", "Open where to stay in San Diego with kids"],
      ["LEGOLAND passes", "Planning LEGOLAND more than once a year? Compare what passes cost a family of 4 against day tickets.", "../deals/legoland-passes.html", "Open LEGOLAND pass prices for a family of 4"]
    ],
    answerBox: {
      id: "san-diego-itinerary-answer",
      checked: "November 3, 2026",
      plan: {
        label: "Tickets only, 2 adults and kids 4 and 8, whole trip (estimate)",
        tickets: {
          zoo: { adult: 78, child: 68 },
          birch: { adult: 34.95, child: 29.95 }
        },
        days: [
          ["1 day", "The San Diego Zoo, then Balboa Park (no park ticket)", ["zoo"]],
          ["2 days", "No new tickets: Mission Bay has no entry ticket", ["zoo"]],
          ["3 days", "Add Birch Aquarium and La Jolla (Coronado ferry instead: from ≈ $364)", ["zoo", "birch"]]
        ],
        swapsTitle: "Spending less, or other ages?",
        youngLabel: "Spending less",
        olderLabel: "Other ages",
        young: "Mission Bay, La Jolla Cove and Balboa Park's outdoor space have no entry ticket, so 2 days can be $0 in tickets. On the zoo's online Value Days, the zoo is ≈ $272 instead of $292.",
        older: `Younger kids: The New Children's Museum is ≈ $90 for 2 adults and 2 kids ages 1 and up (${sanDiegoHoliday.museum}). From age 12, the zoo charges the adult price, so two adults and two kids 12 and up pay ≈ $312.`,
        hotels: ["Compare hotel prices", "../where-to-stay/san-diego-family-hotels.html"],
        catch: "Zoo parking is $16 a car, and parts of the zoo have steep grades. See the zoo's ticket page for whether the bus tour is included.",
        basis: "Estimate from official prices read Dec 4, 2026 (zoo Dec 1; Birch online). Hotel, food, parking, tax and fees extra."
      },
      collapseDayPlans: true,
      openAllDayPlans: true,
      clusterEyebrow: "Next steps",
      collapseFacts: true,
      factsTitle: "Official prices and hours we used",
      factsNote: "As published on each venue's own pages. Prices read December 4, 2026 (zoo December 1; SeaWorld November 15); zoo hours read December 27, 2026; zoo and Balboa Park parking read December 31, 2026. Confirm hours and prices for your exact date.",
      facts: [
        { label: "San Diego Zoo prices", text: "1-Day Pass any day: $78 ages 12 and up, $68 ages 3 to 11. Online Value Days on select dates: $73 and $63. For kids 4 and 8, ≈ $292 for four, or ≈ $272 on Value Days.", checked: "December 1, 2026", source: "https://zoo.sandiegozoo.org/tickets", sourceLabel: "San Diego Zoo tickets" },
        { label: "San Diego Zoo hours and access", text: `${sanDiegoHoliday.zoo} Parts of the zoo have steep grades. Rapid 215 and Route 7 stop at the zoo.`, checked: "December 27, 2026 for hours; access December 21", source: "https://zoo.sandiegozoo.org/plan-your-visit", sourceLabel: "San Diego Zoo plan your visit" },
        { label: "San Diego Zoo parking", text: "$16 a car per day; same-day re-entry doesn't need a second payment. Add $0.55 if you pay by text or QR. City of San Diego residents pay $8 with advance registration.", checked: "December 31, 2026", source: "https://zoo.sandiegozoo.org/parking", sourceLabel: "San Diego Zoo parking" },
        { label: "Balboa Park parking", text: "Free from January 1, 2027: the city ends paid parking in Balboa Park that day (pay kiosks stop at 6 p.m. on December 31). A free tram runs from the Inspiration Point lot, 9 a.m. to 6 p.m. in winter and spring. The zoo's own lot still costs $16 a car.", checked: "December 31, 2026", source: "https://www.sandiego.gov/parking/balboapark", sourceLabel: "City of San Diego: Balboa Park parking" },
        { label: "Birch Aquarium", text: "Online $34.95 ages 13 and up, $29.95 ages 3 to 12; at the door $39.95 and $34.95. Some dates are cheaper online. 3 hours of free parking, limited spaces. For kids 4 and 8, ≈ $130 online.", checked: "December 4, 2026", source: "https://aquarium.ucsd.edu/plan-your-visit", sourceLabel: "Birch Aquarium plan your visit" },
        { label: "Lunch on each day", text: "San Diego Zoo: Sandwich Co. on Front Street, breakfast 8:30 to 11 a.m., lunch from 11, kids' meals; Albert's Restaurant in Lost Forest, 11 to 7 weekdays, 10 to 7 weekends. The zoo's pages don't say whether you can bring lunch. Birch Aquarium: Blue Wave Bistro on site (no hours posted); you may bring your own snacks. No prices listed.", source: "https://zoo.sandiegozoo.org/dining", sourceLabel: "San Diego Zoo dining (Birch's page is in Sources)", checked: "January 1, 2027" },
        { label: "Mission Bay", text: "No entry fee listed. Eight designated swimming areas, playgrounds, restrooms and showers. Parking, food and rentals aren't priced here. Check beach and bay status for your exact stop.", checked: "December 8, 2026", source: "https://www.sandiego.gov/park-and-recreation/parks/regional/missionbay", sourceLabel: "City of San Diego Mission Bay" },
        { label: "La Jolla Cove", text: "No entry fee listed. Permanent lifeguard station, restrooms and showers; don't approach or touch the seals. Parking and food aren't priced here. Check current beach and water status.", checked: "December 8, 2026", source: "https://www.sandiego.gov/lifeguards/beaches/cove", sourceLabel: "City of San Diego La Jolla Cove" },
        { label: "The New Children's Museum", text: `$25 adults 18 and up, $20 children 1 and up, under 1 free. 9 a.m. to 4 p.m.; ${sanDiegoHoliday.museum}, per its calendar.`, checked: "December 17, 2026", source: "https://thinkplaycreate.org/visit/", sourceLabel: "The New Children's Museum visit page" },
        { label: "Fleet Science Center", text: "$29.95 ages 13 and up, $24.95 ages 3 to 12, 2 and under free; one dome film included. Daily 10 a.m. to 5 p.m. For kids 4 and 8, ≈ $110.", checked: "December 4, 2026", source: "https://www.fleetscience.org/hours-admission", sourceLabel: "Fleet Science Center hours and admission" },
        { label: "SeaWorld San Diego", text: "Single-Day Ticket online from $59.99 a person (ages 3 and up) on the cheapest dates; parking, tax and service fees extra. Four people from ≈ $240.", checked: "November 15, 2026", source: "https://seaworld.com/san-diego/tickets/special-offers/", sourceLabel: "SeaWorld San Diego offers" },
        { label: "LEGOLAND California", text: "1-day ticket from $69 a person online, with no child price listed; parking extra. Four people from ≈ $276. In Carlsbad, so treat it as its own day.", checked: "December 4, 2026", source: "https://california-support.legoland.com/hc/en-us/articles/27043331841693-How-much-is-an-admission-ticket-to-LEGOLAND-California", sourceLabel: "LEGOLAND California admission" },
        { label: "Coronado ferry", text: "One-way tickets start at $9 a person, with no child fare shown. Four people round trip from ≈ $72.", checked: "December 4, 2026", source: "https://www.flagshipsd.com/cruises/flagship-ferry", sourceLabel: "Flagship Coronado ferry" }
      ]
    },
    quickTitle: "How many days do you have?",
    quick: [
      ["One day", "The zoo and Balboa Park", "Go early, take a break after lunch, and leave La Jolla and Coronado out."],
      ["Two days", "The zoo, then Mission Bay", "Keep one big ticket day apart from one easy, no-ticket day by the water."],
      ["Three days", "Mission Bay, the zoo, then La Jolla", "Use the third day for Birch Aquarium and the coast, or swap in the Coronado ferry."]
    ],
    rows: [
      ["One-day first look", "The zoo and Balboa Park"],
      ["Two-day first trip", "The zoo, then Mission Bay"],
      ["Three-day balanced trip", "Mission Bay, the zoo, then La Jolla"]
    ],
    dayPlansTitle: "Your day-by-day plans",
    itineraryNote: "Our suggested order. Pick a plan, then check tickets, hours and your route for your dates.",
    pivotComparisonClass: "itinerary-pivot-comparison",
    dayPlans: [
      ["One-day first look", "Short visits and first-time families who want the zoo without crossing the city", [
        ["First", "The San Diego Zoo at opening (check the opening time for your date). Allow 4 to 6 hours including lunch (our estimate), and pick a few animals rather than every zone."],
        ["Then", "Lunch at the zoo: Sandwich Co. on Front Street, near the entrance, serves lunch from 11 with kids' meals. Then a hotel break or shade, even if the zoo runs long."],
        ["Last", "A walk in Balboa Park or the hotel pool, only if everyone still has energy."]
      ], "Stop after the zoo and one easy finish. La Jolla, Coronado and a second ticket are the first things to leave out."],
      ["Two-day first trip", "Weekend families who want one big ticket day and one easy day by the water", [
        ["Day 1: Zoo", "Follow the one-day plan. Keep dinner close to your hotel."],
        ["Day 2: Mission Bay", "A morning on the shore, with no entry ticket. The city lists swimming areas, playgrounds and public restrooms; choose your exact stop and check beach and bay status first."],
        ["Keep one break", "Protect one free afternoon. If Day 1 runs late, drop the Day 2 extras before you cut food or rest."]
      ], "Don't add both La Jolla and Coronado to Day 2."],
      ["Three-day balanced trip", "Families who want a light first day, one zoo day and one La Jolla day", [
        ["Day 1: Mission Bay or arrival", "If you land today, keep it to the shore or the hotel, and buy snacks. Don't make this a full sightseeing day."],
        ["Day 2: Zoo", "Follow the one-day plan. Zoo parking covers same-day re-entry, so a midday hotel break needs no second parking payment. Check the zoo's rules on coming back in with your ticket."],
        ["Day 3: La Jolla", "Birch Aquarium for 1.5 to 2 hours (our estimate; closed Christmas and New Year's Day), then the coast nearby. Food: its Blue Wave Bistro, or bring your own snacks. Free parking is limited to 3 hours. Or swap in the Coronado ferry, from ≈ $72 round trip for four, in place of Birch's ≈ $130."]
      ], "Keep one stop optional each day, and don't try La Jolla and Coronado on the same day."]
    ],
    pivotTitle: "Change the plan for age, weather, budget or your hotel",
    pivotTableLabel: "San Diego itinerary constraint comparison. Scroll horizontally for all columns.",
    pivotHeaders: ["If this is your trip", "Keep", "Swap", "Watch for", "Check first"],
    pivots: [
      ["Younger child, nap or stroller", "One short morning stop and the protected nap", "Mission Bay, The New Children's Museum or Birch in place of a full zoo day", "The zoo's steep grades; whether the bus tour is included; La Jolla Cove's stairs (our activity guide flags them)", "Toddler guide, zoo map, meal and bathroom plan"],
      ["Teen or mixed ages", "One stop an older kid picks", "La Jolla scenery, the Coronado ferry or a food stop", "Parking still matters; fewer playground breaks", "Teen guide, ticket, parking"],
      ["Rain", "One indoor stop and a nearby meal", "Fleet Science Center, The New Children's Museum or Birch", "The zoo and beaches are mostly outdoors; Birch has an outdoor terrace", `Forecast, venue hours, and the Children's Museum's closed days (${sanDiegoHoliday.museum})`],
      ["Budget trip", "One paid stop plus free time", "Mission Bay, La Jolla Cove or Balboa Park's outdoor space", "Parking, food and rentals still cost money; our activity guide flags stairs and uneven paths at La Jolla Cove", "Parking at your stop, beach and bay status"],
      ["A big theme-park day", "One park in place of the zoo", "SeaWorld (from ≈ $240) or LEGOLAND (from ≈ $276) at their lowest online prices", "A full day each, so don't add one to the zoo", "Ticket price for your date, drive, parking, height rules"],
      ["Arrival, departure or hotel location", "Keep the first and last parts of the trip near your hotel", "Move the farthest stop to the full day with the easiest way back", "Luggage, check-in time and the drive across town", "Exact address, parking and your route"]
    ],
    plansTitle: "Four rules for an easier day",
    plans: {
      "One part of town a day": "Keep the zoo and Balboa Park together, make Mission Bay its own easy block, and pick La Jolla or Coronado for the coast.",
      "Schedule the break": "Choose the meal, hotel return or nap before the day starts. If the break disappears, drop the next activity.",
      "Decide what to drop": "Move on only if everyone has eaten and the next stop can be skipped without losing a booking. A garden or pool is easier to drop than a timed ticket.",
      "Already booked something?": "Keep your bookings fixed and give each day one part of town. Cut cross-town extras first, and keep arrival and departure days light."
    },
    faqs: [
      ["How many days do families need in San Diego?", "Two or three days work best for a first family trip. One day can work if you choose the zoo plus one easy finish instead of trying to see the whole coast."],
      ["What should families skip on a short San Diego trip?", "Avoid stacking the zoo, La Jolla, Coronado and Mission Bay into one day. Parking, hills and drive time can take over the day."],
      ["What is the easiest rainy-day San Diego itinerary with kids?", "Use Birch Aquarium or a Balboa Park museum as the main stop, keep meals nearby, and save the beach or zoo for the best weather."]
    ],
    sourcesIntro: "Ticket prices read December 4, 2026 (zoo December 1; SeaWorld November 15); zoo hours read December 27, 2026; zoo and Balboa Park parking read December 31, 2026; zoo and Birch food pages read January 1, 2027; Mission Bay, La Jolla Cove and Balboa Park FAQ pages checked December 8, 2026. Recheck hours, tickets, weather, parking and exact routes for your dates.",
    sources: [
      ["San Diego Zoo tickets", "https://zoo.sandiegozoo.org/tickets"],
      ["San Diego Zoo plan your visit", "https://zoo.sandiegozoo.org/plan-your-visit"],
      ["San Diego Zoo parking", "https://zoo.sandiegozoo.org/parking"],
      ["Balboa Park FAQs (no admission fee; grounds open 24/7)", "https://balboapark.org/balboa-park-faqs/"],
      ["City of San Diego: Balboa Park parking (free from Jan 1, 2027)", "https://www.sandiego.gov/parking/balboapark"],
      ["Birch Aquarium plan your visit", "https://aquarium.ucsd.edu/plan-your-visit"],
      ["San Diego Zoo dining (read Jan 1, 2027)", "https://zoo.sandiegozoo.org/dining"],
      ["Birch Aquarium FAQs and rules: Blue Wave Bistro, own snacks (copy of Dec 30, read Jan 1, 2027)", "https://aquarium.ucsd.edu/plan-your-visit/faqs-and-rules"],
      ["City of San Diego Mission Bay", "https://www.sandiego.gov/park-and-recreation/parks/regional/missionbay"],
      ["City of San Diego La Jolla Cove", "https://www.sandiego.gov/lifeguards/beaches/cove"],
      ["The New Children's Museum visit", "https://thinkplaycreate.org/visit/"],
      ["Fleet Science Center hours and admission", "https://www.fleetscience.org/hours-admission"],
      ["SeaWorld San Diego offers", "https://seaworld.com/san-diego/tickets/special-offers/"],
      ["LEGOLAND California admission", "https://california-support.legoland.com/hc/en-us/articles/27043331841693-How-much-is-an-admission-ticket-to-LEGOLAND-California"],
      ["Flagship Coronado ferry routes and schedules (operator)", "https://www.flagshipsd.com/cruises/flagship-ferry"],
      ["San Diego County beach and bay status", "https://www.sandiegocounty.gov/content/sdc/deh/lwqd/beachandbay.html"],
      ["Balboa Park photo by Christian David, CC BY-SA 4.0: source and attribution", "https://commons.wikimedia.org/wiki/File:Lily_pond_and_Botanical_Building_among_palms,_Balboa_Park,_San_Diego,_California.jpg"]
    ]
  }
};

export const teenPages = {
  "things-to-do/chicago-with-teens.html": {
    shortened: true, // D52 (#12): checks, FAQ, sources open on tap
    collapseDetailCards: true,
    heroPhoto: "chicago-shedd-lakefront",
    frontComparison: true,
    frontComparisonPrefix: "chit",
    frontComparisonClass: "lv-teen-glance", // shared teen layout (G13)
    frontComparisonOrder: [0, 1, 2, 3, 4],
    title: "Things to Do in Chicago With Teens: 9 Picks With Costs",
    description:
      "Nine things to do in Chicago with teens, cheapest first: costs for a family of 4, a boat tour that runs in winter, curfew rules and a two-day plan.",
    city: "Chicago",
    schemaName: "Chicago teen activity options",
    compactDetails: true,
    removeGeneratedAgeSections: true,
    baseReplacements: [
      ["<h1>Things to do in Chicago with teens</h1>", "<h1>Things to Do in Chicago With Teens: 9 Picks With Costs</h1>"],
      ["<p>A focused activity guide for teens in Chicago, with the main kids guide kept as the broader planning hub.</p>", "<p>Nine teen picks, cheapest first, with the cost for a family of 4.</p>"],
      ["<p><strong>Last updated:</strong> July 5, 2026</p>", "<p><strong>Prices checked:</strong> December 13-17, 2026 (Art Institute: November 1; Second City fee: December 8)</p>"],
      ["<p><strong>How this guide was built:</strong> Family Tripwise compares official attraction and hotel information, family logistics, search-intent research, and practical planning tradeoffs like age fit, stroller friction, weather backup, nap timing, walking distance, and lodging base.</p>", "<p>Prices come from the venues. The Griffin museum's own page showed us no price, so that one is from two travel guides. Check the exact ticket before you buy.</p>"],
      ["<img src=\"https://commons.wikimedia.org/wiki/Special:Redirect/file/Millennium%20park%2Cchicago.JPG\" alt=\"Millennium Park in Chicago at dusk.\" loading=\"eager\" decoding=\"async\">", "<img src=\"https://upload.wikimedia.org/wikipedia/commons/thumb/b/b4/Millennium_park%2Cchicago.JPG/1280px-Millennium_park%2Cchicago.JPG\" alt=\"Millennium Park in Chicago at dusk.\" width=\"1280\" height=\"960\" loading=\"eager\" decoding=\"async\">"],
      ["<figcaption>Photo: Behnazkhazai, Wikimedia Commons, CC BY-SA 3.0. <a href=\"https://commons.wikimedia.org/wiki/File:Millennium_park,chicago.JPG\">License and source</a>.</figcaption>", "<figcaption>Photo: Behnazkhazai via <a href=\"https://commons.wikimedia.org/wiki/File:Millennium_park,chicago.JPG\">Wikimedia Commons</a>, <a href=\"https://creativecommons.org/licenses/by-sa/3.0/\">CC BY-SA 3.0</a>. No editorial changes; Family Tripwise serves a resized copy.</figcaption>"]
    ],
    links: {
      allAges: "../things-to-do/chicago-with-kids.html",
      stay: "../where-to-stay/chicago-with-kids.html",
      itinerary: "../family-itinerary/chicago-with-kids.html"
    },
    quickHeading: "Pick by what your teen likes",
    quickNote: "Start with one ticket a day. Then check the weather, the closing day and the ride back.",
    quick: [
      ["Skyline from the water", "A 45-minute boat tour", "About $112 for 4, with a heated cabin. One company sails all year, the city's tourism board says."],
      ["Skyline from above", "360 CHICAGO", "From about $108 for 4. TILT, which tips you out over the street, costs more."],
      ["Hands-on science", "Griffin museum", "About $104 for 4. A captured U-505 submarine, storms and machines."],
      ["Something active", "The skating ribbon", "About $84 for 4 with rental skates, less Mon-Thu after January 3. A winding ice path, open to March 7, 2027."],
      ["One big night", "A Second City show", "From about $180 for 4. Live comedy for 13 and up. The two shows we checked are rated R for language and innuendo."]
    ],
    comparisonNote: "Cheapest first, before any tax or fee marked extra. Totals are our estimates for 2 adults and 2 teens ages 14 to 17. Times are our estimates unless marked official.",
    comparisonClass: "ds-table teen-ds",
    comparisonHeaders: ["Activity", "Cost", "Why go", "Time and area", "Check first"],
    rowLinks: {"Lakefront Trail": "https://www.chicagoparkdistrict.com/lakefront-trail", "Skating ribbon, Maggie Daley Park": "https://www.maggiedaleypark.com/things-to-do-see/ice-skating-ribbon", "Griffin Museum of Science and Industry": "https://www.griffinmsi.org/tickets", "360 CHICAGO": "https://360chicago.com/tickets", "Architecture boat tour": "https://wendellaboats.com/products/45-minute-chicago-river-architecture-tour", "Flyover at Navy Pier": "https://www.experienceflyover.com/chicago/tickets-prices/", "Art Institute": "https://www.artic.edu/visit", "Wrigley Field tour": "https://www.mlb.com/cubs/ballpark/tours", "Second City show": "https://www.secondcity.com/shows/chicago"}, // official ticket or visit page per pick
    rows: [
      ["Lakefront Trail", "Free\nBike rental extra", "Skyline photos and fresh air, as far as your teen wants to go", "60-120 min, along Lake Michigan", "Cold and windy in winter. Walkers and bikes have separate paths. Parts may be closed for repairs (notice of Sept 15, 2026): check the park district page"],
      ["Skating ribbon, Maggie Daley Park", "≈ $68-$84 for 4\nWith rental skates, online: $17 a person Mon-Thu, $21 Fri-Sun, holidays and Dec 11-Jan 3. Own skates: $5. Any booking fee not stated", "Skate a winding path instead of a plain rink", "2-hour session (official), downtown", "To March 7, 2027, weather allowing. No refunds unless the ribbon closes. Skates run from child 8 to adult 15"],
      ["Griffin Museum of Science and Industry", "≈ $104 for 4\n$25.95 for ages 12 and up in two travel guides (Aug and Sept 2026). On-board submarine tour: $18 more each", "A real U-505 submarine, storms and machines to try", "3-5 hrs, Hyde Park, south of downtown", "Its page didn't show us its prices, so check there. The submarine tour has a set time, and they don't let you in late. Parking extra"],
      ["360 CHICAGO", "From ≈ $108 for 4\nFrom $27 ages 12 and up, tax included; price changes by day and time. With TILT: from $45 each, ≈ $180 for 4, tax not stated", "Skyline views, plus TILT, a ledge that leans out over the street", "60-90 min, north end of Michigan Avenue", "Clouds can hide the view, so check the sky first. TILT riders must be at least 42 inches tall"],
      ["Architecture boat tour", "≈ $112 for 4\n45 minutes on Wendella: $28 ages 13 and up, $14 ages 4-12. 90 minutes: $45, ≈ $180 for 4. Any taxes and fees not stated", "The story of the skyline, told from the river", "45 or 90 min (official), Michigan Avenue bridge", "Runs all year, the tourism board says; pick your date on its site. Heated cabin. The Architecture Center's own 90-minute cruise (from $57) has its last 2026 sailing Dec 20"],
      ["Flyover at Navy Pier", "From ≈ $112 for 4\nOne film from $27.95 each online, $33.95 at the door. Two films from $41.93. Tax not stated", "A flight-simulator ride with wind, mist and scents", "25-30 min, ride 8-10 min (official), Navy Pier", "At least 40 inches tall. Opens at 11 a.m. Closed Thanksgiving and Christmas"],
      ["Art Institute", "≈ $116 for 4\n$32 adult, $26 ages 14-17, under 14 free (read Nov 1). Chicago teens free. Some exhibitions extra", "Famous paintings, with a free audio tour made by Chicago teens", "2-3 hrs, downtown", "Closed Tuesdays, Thanksgiving, Christmas and New Year's Day"],
      ["Wrigley Field tour", "≈ $120 for 4\nAbout $30 an adult on the Cubs' site, which lists no teen price", "Go behind the scenes at the Cubs' ballpark", "75-90 min (official), Wrigleyville", "Not every day, so check the schedule before you plan on it. Runs rain or shine. Tickets are on your phone only"],
      ["Second City show", "From ≈ $180 for 4\nSeats start at $45 or $50 at the two shows we checked. A $6.95 online fee a ticket may be extra", "Live comedy at a famous club, and a real night out", "90 min to 2 hrs (official), Old Town", "Both shows we checked are rated R for language and innuendo. Ages 13 and up; under 18 must come with an adult"]
    ],
    detailsEyebrow: "Detailed checks",
    detailsTitle: "Check these before you buy",
    detailsNote: "What can spoil each plan, and how to avoid it.",
    details: [
      ["Boat tour: which one, and when", "The river is the classic way to see Chicago's buildings.", "Wendella's 45-minute tour is the cheapest we found for 4, and the one the tourism board says sails all year.", "The Architecture Center's cruise stops for winter. Its last 2026 sailing is December 20, its 2026 season began March 15, and no 2027 dates were posted on December 17.", "In winter, pick your date on Wendella's site before you plan the day around it. We could not see its daily times. Its Michigan Avenue dock has 62 steps and no elevator; the West Dock is step-free. We could not confirm which one winter tours use. Wendella has no accessible (ADA) pickups from December 1 to March 1.", "Wendella's 90-minute tour goes longer for ≈ $180 for 4.", "If Wendella cancels for bad weather, you get your money back. Otherwise you can move the ticket, not refund it.", "Pair with 360 CHICAGO, up Michigan Avenue."],
      ["360 CHICAGO and TILT", "One ticket gets you the view. TILT is a separate thrill.", "Buy TILT only for the people who want it: it adds about $18 each.", "Low cloud can hide everything.", "Look up before you buy. If you can't see the top of the building, go another day.", "Let each person say yes or no to TILT, with no pressure.", "Open 9 a.m. to 11 p.m. daily. Its pages don't agree on the last entry, so arrive before 10 p.m.", "Pair with the boat tour or Michigan Avenue shops."],
      ["Griffin Museum of Science and Industry", "The best long indoor day on this list.", "Best for teens who like machines, space or history.", "It is far from downtown hotels and too big to finish.", "Pick two things before you go. The submarine's on-board tour is a separate ticket with a set time, about 25 minutes.", "Eat there or nearby before the ride back.", "Parking is not part of the ticket.", "One big museum is enough for a day."],
      ["Second City show", "Pick the show together.", "Read the show page first: both shows we checked are rated R for language and innuendo.", "Under 13s are not admitted unless a show says so.", "The Best of The Second City runs about 2 hours with a break. Both shows ask you to be seated 45 minutes early.", "Some shows start at 8 p.m. or later, so plan the ride back.", "Keep the ticket stub: the city's 2022 curfew rule lets under-18s go straight home from a ticketed event.", "Pair with an early dinner in Old Town."]
    ],
    plansEyebrow: "Sample plans",
    plansTitle: "Build each day around one stop your teen picks",
    plans: {
      "Two winter days, ≈ $304 for 4": "Day 1: Art Institute (≈ $116), then skate at Maggie Daley Park (≈ $84, or ≈ $68 Mon-Thu outside the holidays). Day 2: Griffin museum (≈ $104), then a free lakefront walk where the trail is open. Skip Tuesdays for day 1. Rides, food and fees extra.",
      "A third day, from ≈ $220 more": "The 45-minute boat tour (≈ $112), then 360 CHICAGO (from ≈ $108) if the sky is clear. Three days: from ≈ $524 for 4.",
      "Two wet days, from ≈ $332 for 4": "Day 1: Griffin museum (≈ $104). Day 2: Art Institute (≈ $116), then Flyover (from ≈ $112). You still walk a lot in both museums. Rides, food and fees extra.",
      "Mixed ages": "For 2 adults, a 14-year-old and a 5-year-old: Art Institute ≈ $90, Griffin museum ≈ $93 (travel-guide prices), 360 CHICAGO from ≈ $100. Or split up: our all-ages guide below has picks for younger kids."
    },
    clusterEyebrow: "More Chicago planning",
    clusterTitle: "Hotels, areas and day plans",
    clusterLinks: [
      ["All-ages activity hub", "Picks that also work for younger siblings and grandparents.", "../things-to-do/chicago-with-kids.html", "Open all Chicago family activities"],
      ["Family hotel comparison", "Compare Chicago hotels by room for 4, fees, parking and pool.", "../where-to-stay/chicago-family-hotels.html", "Compare Chicago family hotels"],
      ["Where to stay", "Which part of the city suits your plans.", "../where-to-stay/chicago-with-kids.html", "Compare Chicago stay areas"],
      ["Family itinerary", "Day plans with meals, weather swaps and breaks.", "../family-itinerary/chicago-with-kids.html", "Open the Chicago family itinerary"]
    ],
    officialChecksEyebrow: "Before buying tickets",
    officialChecksTitle: "Three checks that change a teen plan",
    officialChecks: [
      ["Curfew and adult rules", "Chicago's curfew for ages 12 to 17 starts at 10 p.m. (Chicago schools' notice, March 2026). The city's 2022 rule lets them out later with an adult 21 or older, or on the way straight home from a ticketed event. In Millennium Park, under-18s need an adult 21 or older after 6 p.m. Thursday to Sunday. This is not safety advice.", [["https://www.cps.edu/media/community-updates/2026/march/youth-safety/", "Chicago Public Schools: curfew notice (read Dec 17, 2026)"], ["https://www.chicago.gov/content/dam/city/depts/mayor/Press%20Room/Press%20Releases/2022/May/CurfewUnderageResidents.pdf", "City of Chicago: 2022 curfew release (read Dec 17)"], ["https://www.secondcity.com/faqs", "Second City age rules (read Nov 8)"]]],
      ["Weather", "Clouds can hide the view from 360 CHICAGO. Bad weather can cancel a boat tour or close the skating ribbon. The Wrigley tour runs rain or shine.", [["https://wendellaboats.com/pages/faq", "Wendella weather and refunds (read Dec 17)"], ["https://www.maggiedaleypark.com/things-to-do-see/ice-skating-ribbon", "Skating ribbon rules (read Dec 17)"], ["https://360chicago.com/hours-pricing", "360 CHICAGO hours and prices (read Dec 17)"]]],
      ["Height and fear of heights", "TILT needs at least 42 inches and Flyover at least 40. Flyover moves and uses wind, mist and scents.", [["https://360chicago.com/faqs/tilt", "360 CHICAGO TILT FAQ (read Nov 8)"], ["https://www.experienceflyover.com/chicago/plan-your-visit/frequently-asked-questions/", "Flyover Chicago FAQ (read Nov 3)"]]]
    ],
    visibleFaqs: true,
    faqTitle: "Chicago with teens FAQ",
    faqs: [
      ["Do Chicago architecture boat tours run in winter?", "Yes, at least one does. Chicago's tourism board says Wendella sails year-round in climate-controlled cabins (November 2026). Its 45-minute tour is $28 for ages 13 and up. The Architecture Center's cruise has its last 2026 sailing on December 20. Check the date on the company's site before you plan around it."],
      ["What can families do in Chicago with teens when the weather is bad?", "Spend the day at the Griffin museum, or pair the Art Institute (closed Tuesdays) with Flyover at Navy Pier. A Second City show works for a wet evening, if an R-rated show suits your teen."],
      ["How much does Chicago cost with teens?", "Our two winter days cost about $304 in tickets for 2 adults and 2 teens ages 14 to 17: the Art Institute, skating, the Griffin museum (price from travel guides) and a lakefront walk. A third day with the boat tour and 360 CHICAGO adds about $220. Read dates are under Sources."],
      ["Can teenagers explore Chicago on their own?", "Ages 12 to 17 have a 10 p.m. curfew, and Millennium Park asks for an adult 21 or older with under-18s after 6 p.m. Thursday to Sunday. Elsewhere, check the venue's rule. This is not safety advice."]
    ],
    sourcesIntro: "Most pages were read December 17, 2026, some as saved copies; each source shows its own date. Art Institute prices were checked November 1, 2026. The Griffin museum's pricing page showed no general ticket price, so that price is from two travel guides. Prices, hours and rules change, so check the exact ticket page near your visit.",
    sources: [
      ["Wendella 45-minute architecture tour (December 17, 2026)", "https://wendellaboats.com/products/45-minute-chicago-river-architecture-tour"],
      ["Wendella 90-minute architecture tour (December 17)", "https://wendellaboats.com/products/90-minute-chicago-river-architecture-tour"],
      ["Wendella FAQ: cabins, weather and refunds (December 17)", "https://wendellaboats.com/pages/faq"],
      ["Wendella guide with kids: docks and steps (December 18)", "https://wendellaboats.com/blogs/news/chicago-architecture-tour-with-kids"],
      ["Choose Chicago, winter architecture guide (December 17)", "https://www.choosechicago.com/blog/architecture-history/winter-guide-chicago-architecture/"],
      ["Chicago Architecture Center river cruise (December 17)", "https://www.architecture.org/city-tours/river-cruise"],
      ["Maggie Daley Park skating ribbon (December 17)", "https://www.maggiedaleypark.com/things-to-do-see/ice-skating-ribbon"],
      ["360 CHICAGO hours and prices (December 17)", "https://360chicago.com/hours-pricing"],
      ["360 CHICAGO tickets (December 13)", "https://360chicago.com/tickets"],
      ["360 CHICAGO TILT FAQ (November 8)", "https://360chicago.com/faqs/tilt"],
      ["Griffin museum pricing page (December 17)", "https://www.griffinmsi.org/pricing"],
      ["Planet Whitley, Griffin museum prices (travel guide, checked August 20, 2026)", "https://planetwhitley.com/visiting-the-griffin-museum-of-science-and-industry-chicago-ticket-prices-hours-and-tips/"],
      ["The Better Vacation, Griffin museum prices (travel guide, September 25, 2026)", "https://thebettervacation.com/chicago/museum-of-science-and-industry/"],
      ["Griffin museum U-505 on-board tour (November 8)", "https://www.griffinmsi.org/tours/u-505-submarine-on-board-tour"],
      ["Art Institute visit page (November 1)", "https://www.artic.edu/visit"],
      ["Art Institute teen audio guide (November 8)", "https://www.artic.edu/learn-with-us/teens/teen-audio-guide"],
      ["Art Institute app and audio tours (link only)", "https://www.artic.edu/visit/explore-on-your-own/mobile-app-audio-tours"],
      ["Flyover tickets (December 17)", "https://www.experienceflyover.com/chicago/tickets-prices/"],
      ["Flyover FAQ (November 3)", "https://www.experienceflyover.com/chicago/plan-your-visit/frequently-asked-questions/"],
      ["Flyover at Navy Pier (December 17)", "https://navypier.org/pier-locations/flyover/"],
      ["Wrigley Field tours (December 17)", "https://www.mlb.com/cubs/ballpark/tours"],
      ["Cubs guide: tour price and length (December 17)", "https://www.mlb.com/cubs/guide/wrigley-field-tour-vs-game-day"],
      ["Second City: Best of The Second City (December 17)", "https://www.secondcity.com/shows/chicago/best-of-the-second-city-chi"],
      ["Second City: Not Today, Santa (December 17)", "https://www.secondcity.com/shows/chicago/not-today-santa-chi"],
      ["Second City show finder: online fee (December 8)", "https://www.secondcity.com/show-finder/chicago"],
      ["Second City theater FAQ (November 8)", "https://www.secondcity.com/faqs"],
      ["Chicago Park District Lakefront Trail (November 8)", "https://www.chicagoparkdistrict.com/lakefront-trail"],
      ["Chicago Public Schools curfew notice (March 30, 2026)", "https://www.cps.edu/media/community-updates/2026/march/youth-safety/"],
      ["City of Chicago curfew release (May 2022)", "https://www.chicago.gov/content/dam/city/depts/mayor/Press%20Room/Press%20Releases/2022/May/CurfewUnderageResidents.pdf"],
      ["Shedd Aquarium lakefront photo source and license", "https://commons.wikimedia.org/wiki/File:The_Shedd_Aquarium_-_7714039518.jpg"],
      ["CC BY 2.0 license", "https://creativecommons.org/licenses/by/2.0/"]
    ]
  },
  "things-to-do/new-york-city-with-teens.html": {
    shortened: true, // D52 (#12): checks, FAQ, sources open on tap
    collapseDetailCards: true,
    heroPhoto: "nyc-grand-central",
    frontComparison: true,
    frontComparisonPrefix: "nyct",
    frontComparisonClass: "lv-teen-glance", // shared teen layout (G13)
    frontComparisonOrder: [0, 1, 2, 3, 4],
    title: "Things to Do in New York City With Teens: 12 Picks With Costs",
    seoTitle: "Things to Do in New York City With Teens: 12 Picks and Costs", // R1 step 2: <title> ≤60 chars
    description:
      "Twelve things to do in New York City with teens, cheapest first: costs for a family of 4, adult rules, hours and a two-day plan from about $224.",
    city: "New York City",
    schemaName: "New York City teen activity options",
    compactDetails: true,
    removeGeneratedAgeSections: true,
    baseReplacements: [
      ["<h1>Things to do in New York City with teens</h1>", "<h1>Things to Do in New York City With Teens: 12 Picks With Costs</h1>"],
      ["<p>A focused activity guide for teens in New York City, with the main kids guide kept as the broader planning hub.</p>", "<p>Twelve teen picks, cheapest first, with the cost for a family of 4.</p>"],
      ["<p><strong>Last updated:</strong> July 5, 2026</p>", "<p><strong>Prices and rules checked:</strong> December 15-16, 2026</p>"],
      ["<p><strong>How this guide was built:</strong> Family Tripwise compares official attraction and hotel information, family logistics, search-intent research, and practical planning tradeoffs like age fit, stroller friction, weather backup, nap timing, walking distance, and lodging base.</p>", "<p>Prices come from the venues, except Yankee Stadium (a ticket seller) and Broadway (theater news sites). Check the exact ticket before you buy.</p>"],
      ["<img src=\"https://commons.wikimedia.org/wiki/Special:Redirect/file/Central%20Park%20New%20York%20City%20New%20York%2023%20cropped.jpg\" alt=\"A bridge and trees in Central Park, New York City.\" loading=\"eager\" decoding=\"async\">", "<img src=\"https://commons.wikimedia.org/wiki/Special:Redirect/file/Central%20Park%20New%20York%20City%20New%20York%2023%20cropped.jpg?width=1200\" alt=\"A bridge and trees in Central Park, New York City.\" width=\"1280\" height=\"894\" loading=\"lazy\" decoding=\"async\">"]
    ],
    links: {
      allAges: "../things-to-do/new-york-city-with-kids.html",
      stay: "../where-to-stay/new-york-city-with-kids.html",
      itinerary: "../family-itinerary/new-york-city-with-kids.html"
    },
    quickHeading: "Pick by what your teen likes",
    quickNote: "Start with one ticket a day. Then check the adult rule, the hours and the subway ride back.",
    quick: [
      ["Free or nearly free", "Brooklyn Bridge, then DUMBO", "Walk over for free, take photos in DUMBO, and ride the ferry back for about $20."],
      ["Big skyline view", "Edge or SUMMIT", "Edge has an outdoor deck 1,100 feet up. SUMMIT adds mirrored rooms. One view is enough for a trip."],
      ["Games, film and fandom", "Museum of the Moving Image", "A film, TV and game museum in Queens, free Thursday 2-6 p.m. In Midtown, browse Nintendo NEW YORK."],
      ["Something active", "SPYSCAPE or SPYGAMES", "SPYSCAPE is a spy museum with challenges. SPYGAMES is a physical team game: sneakers on, 2 to 5 players a room."],
      ["One big night", "A Broadway show", "Seats averaged $143 in the week ending December 13. Same-day rush and lottery seats are mostly $40-$60."]
    ],
    comparisonNote: "Cheapest first, before any tax or fee marked extra. Totals are our estimates for 2 adults and 2 teens ages 13 to 16. Times are our estimates unless marked official.",
    comparisonClass: "ds-table teen-ds",
    comparisonHeaders: ["Activity", "Cost", "Why go", "Time and area", "Check first"],
    rowLinks: {"High Line": "https://www.thehighline.org/visit/", "Brooklyn Bridge walk, DUMBO and the ferry back": "https://www.ferry.nyc/ticketing-info/", "MoMA": "https://www.moma.org/visit/", "Museum of the Moving Image": "https://movingimage.org/visit/museum-admission-tickets/", "Tenement Museum tour": "https://www.tenement.org/plan-a-visit/", "Edge observation deck": "https://www.edgenyc.com/get-tickets/", "Intrepid Museum": "https://intrepidmuseum.org/plan-your-visit/visitor-information/tickets", "SPYSCAPE or SPYGAMES": "https://spyscape.com/tickets-new-york", "SUMMIT One Vanderbilt": "https://summitov.com/tickets/", "One Broadway show": "https://playbill.com/article/broadway-rush-lottery-and-standing-room-only-policies-com-116003", "Yankee Stadium Classic Tour": "https://www.mlb.com/yankees/ballpark/tours/public/classic-tours-tickets", "Nintendo NEW YORK and Harry Potter New York stores": "https://www.nintendo.com/us/retail-locations/new-york/"}, // official ticket or visit page per pick
    rows: [
      ["High Line", "Free\nNo ticket for general entry", "A park on an old rail line, with art, photos and food nearby", "60-120 min, Chelsea to Hudson Yards", "Dec-Mar hours 7 a.m.-8 p.m. (read Dec 8). All outdoors. Elevators at four entrances"],
      ["Nintendo NEW YORK and Harry Potter New York stores", "Free to browse\nNeither store page lists an entry ticket; shopping and Harry Potter VR cost extra", "Play demos at Nintendo; three floors of Harry Potter", "1 hr each, Rockefeller Center and Flatiron", "Nintendo closes Christmas and New Year's Day. Harry Potter uses a phone queue when full, often Thanksgiving to New Year's"],
      ["Brooklyn Bridge walk, DUMBO and the ferry back", "≈ $20 for 4\nThe walk is free; NYC Ferry back to Manhattan is $5 a person one way", "Skyline photos, food and a boat ride", "Half day, Downtown to Brooklyn", "Walkway can narrow during bridge work. Check the ferry's winter times"],
      ["MoMA", "≈ $60 for 4\n$30 an adult; 16 and under free. A 17-year-old pays $30, or $17 as a full-time student with ID", "Famous modern art, design and film at your own pace", "2-3 hrs, Midtown", "10:30 a.m.-5:30 p.m., Fri to 8:30. Book online ahead, even for free teens. Same ticket lets you back in that day (read Nov 9). Closed Thanksgiving and Christmas"],
      ["Museum of the Moving Image", "≈ $66 for 4 online\n$20 adult, $10 ages 3-17, plus $1.50 a ticket online. Free Thu 2-6 p.m.", "Film, TV, video games and puppets, with things to try", "2-4 hrs, Astoria, Queens", "Usually open Thu-Sun only: Thu 2-6, Fri 2-8, Sat-Sun 11-6. Closed Christmas and New Year's Day"],
      ["Tenement Museum tour", "≈ $132 for 4 online\n$30 a person, any age, plus $3 a ticket online or by phone; no fee in person", "Real immigrant apartments and the stories behind them", "60-90 min (official), Lower East Side", "Guided tours only. Ages 14 and under need an adult. The museum suggests its Moores tour for 12 and up"],
      ["Edge observation deck", "From ≈ $144 for 4\nFrom $36 a person booked 14+ days ahead, from $44 otherwise; $2 fee and tax extra", "An outdoor sky deck 1,100 feet up", "60-90 min, Hudson Yards", "Under 12 need an adult with a ticket. The deck can close in severe weather; indoors stays open"],
      ["Intrepid Museum", "≈ $152 for 4\n$38 ages 13-64, $28 ages 5-12; submarine included, simulators and extra tours $11-$18", "Aircraft carrier, space shuttle and a submarine", "3-5 hrs, Hudson River at Midtown", "Oct-Mar 10 a.m.-5 p.m. Submarine visitors must be at least 40 inches tall; no backpacks; its line can close early"],
      ["SPYSCAPE or SPYGAMES", "From ≈ $156 for 4\nEither one from $39 a person; both from $69. More at busy times, and a $5 fee at the door. SPYSCAPE child tickets from $34, child age not stated", "Code-breaking and spy tests, or a physical team game", "50-90 min each (official), Midtown West", "SPYSCAPE is for ages 8+. SPYGAMES is 6+: under 13 play with an adult; under 18 need an adult to sign the waiver"],
      ["SUMMIT One Vanderbilt", "From ≈ $159-$179 for 4\nFrom $39 or $44 a person (its page does not say who pays which), plus $3 an order; tax extra", "Mirrored rooms and skyline views, made for photos", "90-150 min, next to Grand Central", "Under 16 must stay with an adult the whole time. No stiletto heels. No refunds"],
      ["Yankee Stadium Classic Tour", "≈ $176 for 4\n$44 an adult with taxes and fees on Travelocity, which lists no teen price; the team's page shows no price", "Monument Park and baseball history", "60 min (official), the Bronx", "Buy online ahead; no refunds. The team says future dates are still to be set, so check for your day first. Runs rain or shine (read Nov 9)"],
      ["One Broadway show", "≈ $571 for 4\nAt the $142.66 average seat, week ending Dec 13. Rush and lottery seats mostly $40-$60", "A live show your teen picks, in a Broadway theater", "About 2.5 hrs, Theater District", "Check each show's age advice. Rush and lottery usually sell 2 seats a person"]
    ],
    detailsEyebrow: "Detailed checks",
    detailsTitle: "Check these before you buy",
    detailsNote: "What can spoil each plan, and how to avoid it.",
    details: [
      ["Edge or SUMMIT", "Both are high-up views in Midtown.", "Edge costs less if you book two weeks ahead and has the open-air deck; SUMMIT is the one for mirror photos.", "Fog or low cloud can hide the view, and SUMMIT gives no refunds.", "Booking Edge 14 days ahead saves about $32 for 4, but you cannot see the forecast. If clear skies matter more, wait and pay from $44 each.", "SUMMIT: flat shoes, and skip skirts, since the floors are mirrors.", "SUMMIT's last entry is 10:30 p.m.", "Pair Edge with the High Line, or SUMMIT with Grand Central."],
      ["SPYSCAPE or SPYGAMES", "Two different tickets in one place.", "SPYSCAPE (ages 8+, about 90 minutes) is a museum with spy tests; SPYGAMES (ages 6+, about 50 minutes) is a physical game.", "Doing both takes about 2.5 hours and costs from $276 for 4.", "Pick one unless your teen asks for both. Weekdays are quieter, its ticket page says.", "SPYGAMES: sneakers or flat shoes; no heels, sandals or open toes.", "Open 10 a.m.-8 p.m., Fri-Sat to 10 p.m.", "Pair with Central Park."],
      ["Intrepid Museum", "Fighter jets, a space shuttle and a Cold War submarine in one ticket.", "Best for teens who like planes, space or engineering.", "The submarine has a small hatch and a line that can close early.", "Go to the submarine first. Leave backpacks at the hotel.", "Parts are outdoors on the river, so dress for wind.", "Closed Thanksgiving and Christmas Day; last entry one hour before closing.", "Pair with a short walk along the Hudson."],
      ["One Broadway show", "Ask your teen to pick the show.", "Same-day rush and lottery seats cost mostly $40-$60 each, against an average of about $143.", "Four average seats cost about $571.", "To pay less: The Outsiders sells $45 same-day rush seats at the box office from 10 a.m. (noon Sundays), 2 a person, so two of you could buy four if they last.", "The TKTS booth takes 20-50% off same-day seats, plus $8 a ticket and small theater fees.", "The Outsiders is recommended for ages 10 and up and has scenes of violence, suicide and domestic abuse, plus loud noise and flashing lights.", "Pair with an early dinner nearby."],
      ["Subway and ferry", "A subway ride is $3 a person, about $12 for 4.", "Each person should tap their own card or phone.", "One card can pay for up to four people, but the extra taps do not count toward the $35 weekly cap.", "With separate taps, subway and local bus rides are free after $35 in seven days. Use the same card or phone every time; a card and its phone version count separately.", "A new card or phone can only pay for one person on its first ride, until the bank approves it.", "NYC Ferry is $5 one way. Transfers are free for 120 minutes, but not for a return trip.", "Pair the ferry with the Brooklyn Bridge walk."]
    ],
    plansEyebrow: "Sample plans",
    plansTitle: "Build each day around one stop your teen picks",
    plans: {
      "Two days, from ≈ $224 for 4": "Day 1: MoMA (≈ $60), then Nintendo NEW YORK nearby. Day 2: Brooklyn Bridge, DUMBO and the ferry back (≈ $20), then the High Line up to Edge (from ≈ $144, booked 14 days ahead). Subway, tax, fees and food extra.",
      "A third day, ≈ $152 more": "Add the Intrepid, or SPYSCAPE (from ≈ $156). Three days: from ≈ $376 for 4.",
      "Two cold or wet days, from ≈ $282 for 4": "Day 1: MoMA (≈ $60), then Nintendo NEW YORK. Day 2: Museum of the Moving Image (≈ $66, usually Thursday to Sunday) then SPYSCAPE (from ≈ $156). Skip the bridge, the High Line and Edge. Subway, tax, fees and food extra.",
      "Mixed ages": "Let the teen pick the main stop. For one stop together, the Intrepid is ≈ $142 for 2 adults, a teen and a child 5 to 12. Or split up: our all-ages guide below has picks for younger kids."
    },
    clusterEyebrow: "More New York City planning",
    clusterTitle: "Hotels, areas and day plans",
    clusterLinks: [
      ["All-ages activity hub", "Twelve picks that also work for younger siblings and grandparents.", "./new-york-city-with-kids.html", "Open New York City things to do with kids"],
      ["Family hotel comparison", "Compare 12 hotels by room for 4, nightly fee, parking, breakfast and pool.", "../where-to-stay/new-york-city-family-hotels.html", "Compare New York City family hotels"],
      ["Where to stay", "Which part of the city suits your plans.", "../where-to-stay/new-york-city-with-kids.html", "Compare New York City stay areas"],
      ["Family itinerary", "Day plans with meals, weather swaps and breaks.", "../family-itinerary/new-york-city-with-kids.html", "Build the New York City family itinerary"]
    ],
    officialChecksEyebrow: "Before buying tickets",
    officialChecksTitle: "Three checks that change a teen plan",
    officialChecks: [
      ["Which places need an adult with your teen", `${nycTeenAdultRules} We found no such rule on the pages we read for the SPYSCAPE museum, MoMA, Intrepid or the Moving Image, so ask before you split up. No page says whether a 17-year-old counts as the adult.`, [["https://summitov.com/ticketterms/", "SUMMIT ticket terms"], ["https://spygames.com/tickets-new-york", "SPYGAMES tickets and rules"], ["https://www.tenement.org/faqs/", "Tenement Museum FAQ"], ["https://www.edgenyc.com/faqs/", "Edge FAQ"]]],
      ["Holiday closings", "MoMA and the Intrepid close on Thanksgiving and Christmas Day. The Museum of the Moving Image closes on those days and New Year's Day. Nintendo NEW YORK closes Christmas and New Year's Day, and closes early the day before each. NYC Ferry runs a holiday schedule on all three. In 2026, MoMA is open 10:30 a.m.-3 p.m. on December 24 and stays open later, 9:30 a.m.-7 p.m., from December 26 to 31. The Museum of the Moving Image adds December 28-30, noon-6 p.m.", [["https://www.moma.org/visit/", "MoMA hours"], ["https://movingimage.org/visit/", "Moving Image hours"], ["https://www.nintendo.com/us/retail-locations/new-york/", "Nintendo NEW YORK hours"], ["https://www.ferry.nyc/blog/winter-2026-2027/", "NYC Ferry winter schedule"]]],
      ["Weather", "Wind, snow or fog can spoil the bridge walk, the High Line, the ferry and both observation decks. If you buy a deck ticket early, you take a chance on the weather.", [["https://www.thehighline.org/visit/", "High Line visit information"], ["https://www.ferry.nyc/routes-and-schedules/east-river/", "NYC Ferry East River route"]]]
    ],
    visibleFaqs: true,
    faqTitle: "New York City with teens FAQ",
    faqs: [
      ["What are the strongest New York City choices for teens?", "Start with what your teen likes: Edge or SUMMIT for views, SPYSCAPE for spy challenges, the Museum of the Moving Image for film and games, the Intrepid for planes and space, MoMA for art, or a Broadway show. The Brooklyn Bridge walk and the High Line are free."],
      ["Can teenagers explore New York City attractions on their own?", `It depends on the place. ${nycTeenAdultRules} Elsewhere, check the venue's rule. This is not safety advice.`],
      ["How much does New York City cost with teens?", "Our two-day plan starts at about $224 in tickets for 2 adults and 2 teens ages 13 to 16: MoMA, the Brooklyn Bridge with a ferry ride back, the High Line and Edge. A 17-year-old adds $17 to $30 at MoMA. Each subway ride adds about $12 for 4. Read dates are under Sources."],
      ["How should a mixed-age family use this page?", "Let the teen choose one main stop, then split up: one adult with the teen, one with younger siblings at a pick from our all-ages guide."]
    ],
    sourcesIntro: "Read December 15-16, 2026, some as saved copies: SUMMIT tickets, terms and code of conduct, Edge tickets and FAQ, SPYSCAPE and SPYGAMES tickets, Intrepid tickets and submarine page, MoMA, Moving Image, Tenement Museum, NYC Ferry, MTA tap-and-ride, Nintendo, Harry Potter New York, the Brooklyn Bridge pages, Yankees Classic Tours, Travelocity, BroadwayWorld, Playbill, The Outsiders and TDF. High Line hours read December 8. MoMA booking and re-entry and the Yankees rain-or-shine rule read November 9. The $3 subway fare was checked October 10, 2026. Prices, hours and rules change, so check the exact ticket page near your visit.",
    sources: [
      ["High Line visit information (December 8, 2026)", "https://www.thehighline.org/visit/"],
      ["Nintendo NEW YORK (December 16)", "https://www.nintendo.com/us/retail-locations/new-york/"],
      ["Harry Potter New York FAQ (December 16)", "https://www.harrypotterstore.com/faq/"],
      ["Brooklyn Bridge, NYC DOT (December 15)", "https://www.nyc.gov/html/dot/html/infrastructure/brooklyn-bridge.shtml"],
      ["Brooklyn Bridge on NYC Tourism (December 16)", "https://www.nyctourism.com/attractions-tours/brooklyn-bridge/"],
      ["NYC Ferry fares (December 16)", "https://www.ferry.nyc/ticketing-info/"],
      ["NYC Ferry October 2026 fare change (December 16)", "https://www.ferry.nyc/blog/fare-change/"],
      ["NYC Ferry East River route (December 16)", "https://www.ferry.nyc/routes-and-schedules/east-river/"],
      ["NYC Ferry winter 2026-2027 schedule (December 16)", "https://www.ferry.nyc/blog/winter-2026-2027/"],
      ["MoMA hours and admission (December 15)", "https://www.moma.org/visit/"],
      ["MoMA visit FAQ (booking and re-entry, November 9, 2026)", "https://www.moma.org/visit/tips"],
      ["Museum of the Moving Image visit information (December 15)", "https://movingimage.org/visit/"],
      ["Museum of the Moving Image holiday hours (December 15)", "https://movingimage.org/holidays-at-momi-2026/"],
      ["Museum of the Moving Image tickets (December 16)", "https://movingimage.org/visit/museum-admission-tickets/"],
      ["Tenement Museum plan a visit (December 16)", "https://www.tenement.org/plan-a-visit/"],
      ["Tenement Museum FAQ (December 15)", "https://www.tenement.org/faqs/"],
      ["Tenement Museum family tours (December 16)", "https://www.tenement.org/family-experiences/"],
      ["Edge tickets (December 16)", "https://www.edgenyc.com/get-tickets/"],
      ["Edge FAQ (December 15)", "https://www.edgenyc.com/faqs/"],
      ["SPYSCAPE and SPYGAMES tickets (December 16)", "https://spyscape.com/tickets-new-york"],
      ["SPYGAMES tickets and rules (December 16)", "https://spygames.com/tickets-new-york"],
      ["Intrepid Museum tickets (December 16)", "https://intrepidmuseum.org/plan-your-visit/visitor-information/tickets"],
      ["Intrepid submarine Growler (December 16)", "https://intrepidmuseum.org/exhibitions/permanent-exhibitions/submarine-growler"],
      ["SUMMIT tickets (December 15)", "https://summitov.com/tickets/"],
      ["SUMMIT ticket terms (December 16)", "https://summitov.com/ticketterms/"],
      ["SUMMIT code of conduct (December 16)", "https://summitov.com/codeofconduct/"],
      ["Yankee Stadium Classic Tours (December 16)", "https://www.mlb.com/yankees/ballpark/tours/public/classic-tours-tickets"],
      ["Yankee Stadium tour on Travelocity (ticket seller, December 16)", "https://www.travelocity.com/things-to-do/yankee-stadium-tour.a50393298.activity-details"],
      ["Broadway average seat price, BroadwayWorld (week ending December 13)", "https://www.broadwayworld.com/article/Broadway-Grosses-Week-Ending-121326-20261215"],
      ["Broadway rush and lottery prices, Playbill (page dated December 14)", "https://playbill.com/article/broadway-rush-lottery-and-standing-room-only-policies-com-116003"],
      ["The Outsiders FAQ (December 16)", "https://outsidersmusical.com/faqs/"],
      ["TKTS discounts and fees, TDF (December 15)", "https://www.tdf.org/faq/"],
      ["MTA tap-and-ride rules (December 16)", "https://www.mta.info/fares-tolls/subway-bus/tap-and-ride"],
      ["Yankee Stadium public tours (rain or shine, November 9, 2026)", "https://www.mlb.com/yankees/ballpark/tours/public"],
      ["OMNY fares (October 10, 2026)", "https://omny.info/fares"],
      ["Grand Central photo source and license", "https://commons.wikimedia.org/wiki/File:Main_Concourse,_Grand_Central_Terminal,_August_30,_2024_-_001.jpg"]
    ]
  },
  "things-to-do/las-vegas-with-teens.html": {
    shortened: true, // D52 (#12): checks, FAQ, sources and budget rules open on tap
    collapseDetailCards: true,
    heroPhoto: "las-vegas-red-rock",
    frontComparison: true,
    frontComparisonPrefix: "lv",
    frontComparisonClass: "lv-teen-glance",
    frontComparisonOrder: [0, 1, 2, 3, 4],
    title: "Things to Do in Las Vegas With Teens: 10 Picks With Costs",
    description:
      "Ten things to do in Las Vegas with teens, cheapest first: the cost for a family of 4 where posted, height and age rules, curfew hours and two-day plans.",
    city: "Las Vegas",
    schemaName: "Las Vegas teen activity options",
    compactDetails: true,
    removeGeneratedAgeSections: true,
    baseReplacements: [
      ["<h1>Things to do in Las Vegas with teens</h1>", "<h1>Things to Do in Las Vegas With Teens: 10 Picks With Costs</h1>"],
      ["<p>A focused activity guide for teens in Las Vegas, with the main kids guide kept as the broader planning hub.</p>", "<p>Ten teen picks, cheapest first, with the cost for a family of 4.</p>"],
      ["<p><strong>Last updated:</strong> July 5, 2026</p>", "<p><strong>Prices checked:</strong> December 9-16, 2026 <span aria-hidden=\"true\">·</span> <strong>Pinball and Sphere effects last read:</strong> November 6, 2026</p>"],
      ["<p><strong>How this guide was built:</strong> Family Tripwise compares official attraction and hotel information, family logistics, search-intent research, and practical planning tradeoffs like age fit, stroller friction, weather backup, nap timing, walking distance, and lodging base.</p>", "<p>Time, area and \"why go\" labels are our estimates. Prices come from the venues, except the High Roller (a Downtown visitor site) and Big Apple Coaster (a ticket seller). Check the exact ticket before you buy.</p>"],
      ["<img src=\"https://commons.wikimedia.org/wiki/Special:Redirect/file/Bellagio%20fountain%20show%202010%20las%20vegas.JPG\" alt=\"The Bellagio fountains and Las Vegas Strip at night.\" loading=\"eager\" decoding=\"async\">", "<img src=\"https://upload.wikimedia.org/wikipedia/commons/thumb/e/ef/Bellagio_fountain_show_2010_las_vegas.JPG/1280px-Bellagio_fountain_show_2010_las_vegas.JPG\" alt=\"The Bellagio fountains and Las Vegas Strip at night.\" width=\"1280\" height=\"850\" loading=\"eager\" decoding=\"async\">"],
      ["<figcaption>Photo: chensiyuan, Wikimedia Commons, CC BY-SA 4.0. <a href=\"https://commons.wikimedia.org/wiki/File:Bellagio_fountain_show_2010_las_vegas.JPG\">License and source</a>.</figcaption>", "<figcaption>Photo: Chensiyuan via <a href=\"https://commons.wikimedia.org/wiki/File:Bellagio_fountain_show_2010_las_vegas.JPG\">Wikimedia Commons</a>, <a href=\"https://creativecommons.org/licenses/by-sa/4.0/\">CC BY-SA 4.0</a>. No editorial changes; Family Tripwise serves a resized copy.</figcaption>"]
    ],
    links: {
      allAges: "../things-to-do/las-vegas-with-kids.html",
      stay: "../where-to-stay/las-vegas-with-kids.html",
      itinerary: "../family-itinerary/las-vegas-with-kids.html"
    },
    quickHeading: "Pick by what your teen likes",
    quickNote: "Start with one stop. Then check the ticket, height rule, weather and the ride back.",
    quick: [
      ["Free or nearly free", "Bellagio, then Pinball Hall of Fame", "Free fountains and flower displays, then free entry to Pinball, where games cost 25¢ or 50¢ a play."],
      ["Thrill rides", "Big Apple Coaster or the STRAT", "The coaster needs 54 inches. Big Shot on top of the STRAT tower needs 48, and riders 15 and under need a parent or guardian with them."],
      ["Get off the Strip", "Red Rock Canyon", "A 13-mile desert drive with stops, $20 a car. You need a car or a tour."],
      ["Weird and photogenic", "Omega Mart at AREA15", "Walk-through art behind a fake grocery store, from $45 a ticket. Good in rain or heat."],
      ["One big evening", "The Wizard of Oz at Sphere", "About 75 minutes, ages 6 and up. No late seating. For a shorter, priced view, ride the High Roller."]
    ],
    comparisonNote: "Cheapest first. Totals are our estimates for 2 adults and 2 teens ages 13 to 17, from prices read Dec 9-16, 2026. Time and why-go labels are our estimates unless marked official.",
    comparisonClass: "ds-table teen-ds",
    comparisonHeaders: ["Activity", "Cost", "Why go", "Time and area", "Check first"],
    rows: [
      ["Bellagio Conservatory and fountains", "Free\nNo ticket for either", "Classic Vegas photos, day or night", "60-90 min, center Strip", "Fountains every 30 min from 3 p.m. (noon weekends, holidays), every 15 from 8 p.m. to midnight (Travel Nevada, 2025 page). Holiday display to Jan 2, 2027"],
      ["Pinball Hall of Fame", "Free entry\nGames 25¢ or 50¢ a play", "Play as long or as little as you like", "1-2 hrs, south Strip", "Its site says open 10 a.m. daily to 9 p.m., 10 p.m. Fri-Sat; Travel Nevada says 11 to 9"],
      ["Red Rock Canyon Scenic Drive", "$20 a car\nBLM daily pass; check any booking fee when you reserve", "Desert scenery and a break from the Strip", "Half day, 17 miles west of Strip", "Oct 1-May 31: reserve online for 8 a.m.-5 p.m. entry; no public transit; drive, or look for a tour (BLM)"],
      ["Neon Museum", "From ≈ $63 for 4 in 2027\nFrom $21 adult, $10.50 ages 7-17, plus a ticket fee", "Old Vegas signs and design history", "60-90 min, Downtown", "Open 3-11 p.m. Sept-May, last entry 10 p.m.; outdoors; open in most rain, closes in extreme heat (its pages say above 105 or 110°F)"],
      ["High Roller observation wheel", "≈ $94-$139 for 4\n$23.50 a person by day or $34.75 anytime, on Fremont Street Experience's undated price list; fees not stated", "Skyline views without a long show", "30-minute ride (official), at the LINQ", "Price changes by date. Vegas.com lists noon opening, Visit Las Vegas 2 p.m."],
      ["Big Apple Coaster and Arcade", "≈ $103 for 4\nOne ride each, $25.64 a person with tax and fees on Travelocity; the hotel's own page would not load", "A real coaster, plus an arcade for siblings", "1-2 hrs, south Strip", "Coaster riders at least 54 inches without shoes; can stop for weather"],
      ["STRAT tower and Big Shot ride", "From ≈ $136 for 4\nTower plus one ride, from $33.95 a person; tax not stated", "A 160-foot launch on top of the tower, plus the view", "1-2 hrs, north Strip", "At least 48 inches; 15 and under with a parent or guardian. X-Scream is closed; Tue-Wed rides are unclear, so check"],
      ["Omega Mart at AREA15", "From ≈ $180 for 4\nFrom $45 a ticket; fees not stated. AREA15 itself is free to enter with an online booking", "Walk-through art and games", "2-4 hrs, off Strip", teenAccess.public_copy.comparison_check],
      ["SlotZilla zip line, Fremont Street", "From ≈ $196 for 4\nZip Line from $49 a person plus fees; Zoom Line from $69", "Fly over the Fremont Street crowd", "1 hr, Downtown", "Zip Line riders 50-300 lb, Zoom Line 80-300 lb; riders 13 and under need a partner 13 or older"],
      ["Sphere: The Wizard of Oz", "Price not posted\nNot on Sphere's or Ticketmaster's show pages (Dec 15); seats are sold on Ticketmaster", "A huge-screen show", "About 75 min (official), east of Strip", "Ages 6+; every guest needs a ticket; no late seating; effects can include haptics, flashing lights, fog and wind"]
    ],
    detailsEyebrow: "Check before you buy",
    detailsTitle: "Check these before you buy",
    detailsNote: "What can spoil each plan, and how to avoid it.",
    details: [
      ["Big Apple Coaster or STRAT rides", "Both are real thrill rides on the Strip.", "The coaster costs less per person; the STRAT ticket includes the tower view.", "Height rules decide it: 54 inches for the coaster, 48 for Big Shot. Weather can stop the coaster; ask the STRAT on windy days.", "At the STRAT, buy the one-ride ticket (from $33.95), not the unlimited pass (from $43.95), while X-Scream is closed. We could not confirm its third ride, Insanity, is running.", "SkyJump is a separate ticket: ages 14 and up, and 14-17 with a parent or guardian.", "The STRAT's pages disagree: rides run daily 2-10 p.m., or close Tuesday and Wednesday. Call or pick another day.", "Pair the coaster with the New York-New York arcade; it costs extra."],
      ["Omega Mart at AREA15", "Omega Mart is one ticketed exhibit inside AREA15, a complex of separate rides and shows.", "Best for teens who like art, puzzles and photos.", "Each attraction has its own ticket, age rule and effects.", "AREA15's Level 3A pass adds Omega Mart to 19 other attractions from $121 a person; only worth it if you stay most of the day.", "Kids' Omega Mart tickets start at $40, but the page does not say up to what age.", "AREA15 opens noon-8 p.m., Fri-Sat to 10 p.m. (Dec 9); each attraction can differ.", "Pair with a hotel break before dinner."],
      ["Red Rock Canyon Scenic Drive", "Red cliffs and short stops, about 30 minutes from the Strip.", "Best for teens who like views, photos or hiking.", "No car means no easy way there, and winter days are short.", "Reserve entry on Recreation.gov for 8 a.m.-5 p.m., October 1 to May 31.", "Bring water, snacks and layers.", "Nov-Feb the drive is open 6 a.m.-5 p.m.; Christmas Day 6 a.m.-noon (BLM, Dec 9).", "Pair with a low-key evening."],
      ["Sphere: The Wizard of Oz", "A 75-minute film on a giant wraparound screen.", "Best for teens who want this show, not just the building.", "We found no posted price, and everyone needs a ticket.", "Price all four seats with fees before you plan the night around it.", "Doors open 45 minutes early and late seating is not allowed.", "Flashing lights, fog, wind and loud sound are part of the show.", "Pair with one meal, not another big show."],
      ["Neon Museum", "Old casino signs in an outdoor yard, lit after dark.", "Best for teens who like design, photos or Vegas history.", "You stand outside the whole visit, so wind and cold matter.", "Go after dark to see the signs lit. 2027 prices start at $21 and can be higher at other times, so check the price for after dark.", "From January 1, 2027, arriving earlier or later than your ticket time can cost more.", "Phone and tablet photos are fine; cameras and large bags are not allowed. Closes in extreme heat.", "Pair with SlotZilla and Fremont Street."]
    ],
    plansEyebrow: "Sample plans",
    plansTitle: "Build the trip around one stop your teen picks",
    plans: {
      "Two easy days, from ≈ $186 for 4": "Day 1: Bellagio (free), Pinball, then the Big Apple Coaster (≈ $103). Day 2: Red Rock in the morning ($20 a car), the Neon Museum at 3 p.m. (from ≈ $63 in 2027). Games, fees, food and car extra.",
      "A third day, from ≈ $136 more": "Add the STRAT tower and Big Shot after 2 p.m., any day but Tuesday or Wednesday unless the STRAT confirms. Three days: from ≈ $322 for 4.",
      "Rain or cold": "Omega Mart (from ≈ $180 for 4), Pinball, or The Wizard of Oz at Sphere.",
      "Mixed ages": "Let the teen pick the main stop. Younger siblings can use the arcade, the hotel pool if it is open, or our all-ages guide."
    },
    clusterEyebrow: "More Las Vegas planning",
    clusterTitle: "Hotels, areas and day plans",
    clusterLinks: [
      ["All-ages activity hub", "Twelve picks that also work for younger siblings and grandparents.", "../things-to-do/las-vegas-with-kids.html", "Open all Las Vegas family activities"],
      ["Family hotel comparison", "Compare ten hotels by room for 4, nightly fee, parking, breakfast and which pools are open this winter.", "../where-to-stay/las-vegas-family-hotels.html", "Compare Las Vegas family hotels"],
      ["Stay-area guide", "Which part of the Strip or Downtown suits your plans.", "../where-to-stay/las-vegas-with-kids.html", "Compare Las Vegas stay areas"],
      ["Family itinerary", "Day plans with meals, weather swaps and hotel breaks.", "../family-itinerary/las-vegas-with-kids.html", "Open the Las Vegas family itinerary"]
    ],
    officialChecksEyebrow: "Before buying tickets",
    officialChecksTitle: "Three checks that change a teen plan",
    officialChecks: [
      ["Exact attraction, not the building", "AREA15 and Sphere host changing attractions and shows. Pick the exact ticket first, then check age, height, effects and refund terms.", [["https://www.area15.com/visit-us", "AREA15 visit information"], ["https://www.thesphere.com/shows/wizard-of-oz-experience", "The Wizard of Oz at Sphere"]]],
      ["Weather, height, and timed entry", "Big Apple Coaster riders must be at least 54 inches and Big Shot riders 48. Weather can stop the coaster and change Red Rock and Neon Museum plans.", [["https://thestrat.com/attractions/thrill-rides/big-shot", "STRAT Big Shot"], ["https://www.travelocity.com/things-to-do/the-big-apple-coaster-and-arcade-at-new-york-new-york-hotel-casino.a4065829.activity-details", "Big Apple Coaster on Travelocity"], ["https://www.blm.gov/programs/national-conservation-lands/nevada/red-rock-canyon", "Red Rock Canyon NCA"], ["https://neonmuseum.org/faqs/", "Neon Museum visit FAQ"]]],
      ["Curfew and minor rules", `On the Strip, under-18s without a parent, guardian or adult with legal custody may not be out from 9 p.m. Fri, Sat and legal holidays, or from 6 p.m. on December 31, to 5 a.m.; other nights from 10 p.m. (Clark County and Las Vegas police pages, read Dec 16). ${teenAccess.public_copy.official_check} City of Las Vegas rule, which covers Downtown (city post May 27, 2026): school year 10 p.m.-5 a.m. Sun-Thu, midnight-5 a.m. Fri-Sat; summer and school holidays midnight-5 a.m.; Fremont Street area from 9 p.m. Fri, Sat and legal holidays. County and police pages list different Downtown hours, so use the earlier time.`, [[teenAccess.sources[0].url, "AREA15 age-policy FAQ"], [teenAccess.sources[1].url, "AREA15 Code of Conduct"], ["https://www.lasvegasnevada.gov/News/Blog/Detail/curfew-guide-for-families-what-teens-parents-need-to-know-this-summer", "City youth-curfew guide"], ["https://www.clarkcountynv.gov/government/departments/juvenile_justice_services/common-laws-pertaining-to-juveniles", "Clark County curfew rules"]]]
    ],
    visibleFaqs: true,
    faqTitle: "Las Vegas with teens FAQ",
    faqs: [
      ["What are the strongest Las Vegas choices for teens?", "Start with what your teen likes: Big Apple Coaster or the STRAT's Big Shot for thrills, Omega Mart for walk-through art, Red Rock for desert scenery, Pinball for cheap games, SlotZilla for a zip line, or the High Roller, Neon Museum and Sphere for views, signs and a big show."],
      ["Can teenagers explore Las Vegas on their own?", teenAccess.public_copy.faq],
      ["What is the teen curfew on the Las Vegas Strip?", "Under-18s without a parent, guardian or adult with legal custody may not be on the Strip from 9 p.m. to 5 a.m. on Fridays, Saturdays and legal holidays, or from 6 p.m. on New Year's Eve. Other nights it starts at 10 p.m. Source: Clark County and Las Vegas police pages, read December 16, 2026."],
      ["How should a mixed-age family use this page?", "Let the teen choose one main stop, then split up: one adult with the teen, one with younger siblings at the arcade, the hotel or a pick from our all-ages guide."]
    ],
    sourcesIntro: "Read December 14-16, 2026: Omega Mart, STRAT, SlotZilla, Red Rock fees, Neon Museum 2027 admission and visit pages, Sphere show page, Ticketmaster show page, AREA15 passes and Code of Conduct, curfew pages, Travel Nevada's fountain page, Fremont Street Experience (High Roller price), Vegas.com (High Roller hours) and Travelocity (Big Apple Coaster). Neon daytime price and Red Rock hours read December 9; Bellagio holiday display December 11. High Roller ride length, Pinball, Sphere effects and the city curfew post read November 6. AREA15 FAQ checked October 9, 2026. Bellagio's and New York-New York's own pages did not load. Prices, hours and rules change, so check the exact ticket page near your visit.",
    sources: [
      ["AREA15 age-policy FAQ (October 9, 2026)", teenAccess.sources[0].url],
      ["AREA15 Code of Conduct (December 16, 2026)", teenAccess.sources[1].url],
      ["AREA15 visit information (December 9, 2026)", "https://www.area15.com/visit-us"],
      ["AREA15 passes and prices (December 15, 2026)", "https://www.area15.com/experiences/pass-bundles"],
      ["Omega Mart tickets (price, December 16)", "https://meowwolf.com/visit/las-vegas/tickets"],
      ["Neon Museum daytime admission (price, December 9)", "https://neonmuseum.org/whats-on/365-daytime-admission/"],
      ["Neon Museum 2027 admission (price, December 14)", "https://neonmuseum.org/whats-on/all-day-admission/"],
      ["Neon Museum plan your visit (December 16)", "https://neonmuseum.org/your-visit/"],
      ["STRAT Big Shot (price and rules, December 16)", "https://thestrat.com/attractions/thrill-rides/big-shot"],
      ["STRAT X-Scream (closed, December 16)", "https://thestrat.com/attractions/thrill-rides/x-scream"],
      ["STRAT tower and ride hours (December 16)", "https://thestrat.com/attractions/tower"],
      ["STRAT FAQ (SkyJump ages, December 16)", "https://thestrat.com/faq"],
      ["SlotZilla zip line (price and rules, December 16)", "https://fremontstreetexperience.com/slotzilla-zip-line/"],
      ["High Roller prices on Fremont Street Experience (undated page, read December 16)", "https://fremontstreetexperience.com/downtown-insider/things-to-do-in-las-vegas-teens/"],
      ["High Roller on Vegas.com (hours, ticket seller, December 15)", "https://www.vegas.com/attractions/on-the-strip/high-roller-las-vegas/"],
      ["High Roller on Visit Las Vegas (hours, December 16)", "https://www.visitlasvegas.com/listing/high-roller-observation-wheel-at-the-linq-promenade/37399/"],
      ["Big Apple Coaster on Travelocity (ticket seller, December 16)", "https://www.travelocity.com/things-to-do/the-big-apple-coaster-and-arcade-at-new-york-new-york-hotel-casino.a4065829.activity-details"],
      ["AREA15 free general admission", "https://www.area15.com/experiences/pass-bundles/it-begins"],
      ["Red Rock Canyon NCA (December 9, 2026)", "https://www.blm.gov/programs/national-conservation-lands/nevada/red-rock-canyon"],
      ["Red Rock Canyon fees and planning", "https://www.blm.gov/programs/national-conservation-lands/nevada/red-rock-canyon-national-conservation-area/planning-your-visit"],
      ["Red Rock Canyon timed entry", "https://www.recreation.gov/timed-entry/10075177/ticket/10075178"],
      ["Big Apple Coaster and Arcade, hotel page (did not load)", "https://newyorknewyork.mgmresorts.com/en/entertainment/the-big-apple-coaster-and-arcade.html"],
      ["High Roller FAQ", "https://www.caesars.com/linq/high-roller/how-much-are-high-roller-tickets"],
      ["Pinball Hall of Fame site", "https://pinballmuseum.org/"],
      ["Pinball Hall of Fame on Travel Nevada", "https://travelnevada.com/museums/pinball-hall-of-fame/"],
      ["Neon Museum visit FAQ", "https://neonmuseum.org/faqs/"],
      ["Bellagio fountain times on Travel Nevada (December 15)", "https://travelnevada.com/shows/fountains-of-bellagio/"],
      ["Bellagio fountains, hotel page (did not load)", "https://bellagio.mgmresorts.com/en/entertainment/fountains-of-bellagio.html"],
      ["Bellagio holiday display, Las Vegas tourism board (December 11)", "https://press.lvcva.com/news-releases/las-vegas-brings-holiday-magic-to-life-with-dazzling-displays-and-festive-experiences-all-season-lon/s/4e456f81-e3a5-4b9a-9f51-a2568b211633"],
      ["Bellagio Conservatory, hotel page (did not load)", "https://bellagio.mgmresorts.com/en/entertainment/conservatory-botanical-garden.html"],
      ["The Wizard of Oz at Sphere", "https://www.thesphere.com/shows/wizard-of-oz-experience"],
      ["The Wizard of Oz on Ticketmaster (December 15)", "https://www.ticketmaster.com/the-wizard-of-oz-at-sphere-tickets/artist/3552227"],
      ["Sphere FAQs", "https://www.thesphere.com/faqs"],
      ["Clark County curfew rules (December 16)", "https://www.clarkcountynv.gov/government/departments/juvenile_justice_services/common-laws-pertaining-to-juveniles"],
      ["Las Vegas police: local ordinances (December 16)", "https://www.lvmpd.com/services/tourist-safety/local-ordinances-and-state-laws"],
      ["City of Las Vegas youth-curfew guide", "https://www.lasvegasnevada.gov/News/Blog/Detail/curfew-guide-for-families-what-teens-parents-need-to-know-this-summer"],
      ["Red Rock Canyon photo source and license", "https://commons.wikimedia.org/wiki/File:Red_Rock_Canyon_National_Conservation_Area_(31583087693).jpg"],
      ["CC BY 2.0 license", "https://creativecommons.org/licenses/by/2.0/"]
    ]
  },
  "things-to-do/san-diego-with-teens.html": {
    heroPhoto: "san-diego-la-jolla-cove",
    frontComparison: true,
    frontComparisonPrefix: "sdt",
    frontComparisonClass: "sd-teen-glance",
    frontComparisonOrder: [0, 3, 1, 2, 4, 5, 6],
    baseReplacements: [
      ["<h1>Things to do in San Diego with teens</h1>", "<h1>Things to Do in San Diego With Teens: Coast, Zoo, Museums and Rainy-Day Plans</h1>"],
      ["<p>Compare coast, zoo, museum, ferry, and weather-backup options by teen interest, route friction, time, and mixed-age fit.</p>", "<p>Family of 4 (2 adults, 2 teens 13-16), tickets-only estimate: La Jolla coast free · SeaWorld from ≈ $240 · San Diego Zoo ≈ $312.</p>"],
      ["<strong>Source note:</strong> Official venue links are below. Age, duration, access, nap, and route labels are Family Tripwise planning estimates; confirm current conditions before going.", "<strong>Source note:</strong> Official links are below. Route and access notes are our planning estimates."],
      ["<p><strong>Last updated:</strong> July 20, 2026</p>", "<p><strong>Prices checked:</strong> December 4, 2026 (zoo Dec 7, SeaWorld Dec 9, kayak Dec 13, USS Midway Dec 14) <span aria-hidden=\"true\">·</span> <strong>La Jolla Cove, Mission Bay, zoo bus-tour facts:</strong> December 8-9, 2026</p>"]
    ],
    title: "Things to Do in San Diego With Teens: Coast, Zoo, Museums and Rainy-Day Plans",
    seoTitle: "Things to Do in San Diego With Teens: 10 Picks by Trip Style", // R1 step 2: <title> ≤60 chars; H1 keeps title
    description:
      "Compare 10 San Diego picks for teens, from sea cave kayaking and the USS Midway to the zoo, with costs and realistic one- and two-day plans.",
    city: "San Diego",
    sources: [
      ["San Diego Zoo tickets", "https://zoo.sandiegozoo.org/tickets"],
      ["USS Midway Museum tickets", "https://www.midway.org/visit/buy-tickets"],
      ["Everyday California La Jolla sea cave kayak tour (operator)", "https://www.everydaycalifornia.com/products/kayaking-tours"],
      ["San Diego Zoo plan your visit", "https://zoo.sandiegozoo.org/plan-your-visit"],
      ["San Diego Zoo Guided Bus Tour", "https://zoo.sandiegozoo.org/activities/guided-bus-tour"],
      ["City of San Diego: La Jolla Cove", "https://www.sandiego.gov/lifeguards/beaches/cove"],
      ["Birch Aquarium plan your visit", "https://aquarium.ucsd.edu/plan-your-visit"],
      ["Balboa Park visitor info", "https://balboapark.org/"],
      ["Fleet Science Center hours and admission", "https://www.fleetscience.org/hours-admission"],
      ["SeaWorld San Diego ticket offers", "https://seaworld.com/san-diego/tickets/special-offers/"],
      ["Belmont Park tickets", "https://www.belmontpark.com/tickets-reservation"],
      ["Flagship Coronado ferry routes and schedules (operator)", "https://www.flagshipsd.com/cruises/flagship-ferry"],
      ["San Diego County beach and bay status", "https://www.sandiegocounty.gov/content/sdc/deh/lwqd/beachandbay.html"],
      ["La Jolla Cove photo source and license (CC0)", "https://commons.wikimedia.org/wiki/File:La_Jolla_Cove_2020.jpg"]
    ],
    compactDetails: true,
    comparisonNote: "Family-of-4 figures are ticket-only estimates from official prices read December 4-14, 2026 (dates by venue above). Age, time, rain and booking fields are Family Tripwise editorial estimates, not venue guarantees.",
    comparisonClass: "teen-comparison ds-table sd-teen-ds",
    comparisonHeaders: ["Activity", "Best ages", "Time", "Family of 4 cost", "Area", "OK in rain?", "Book ahead?"],
    links: {
      allAges: "../things-to-do/san-diego-with-kids.html",
      stay: "../where-to-stay/san-diego-with-kids.html",
      itinerary: "../family-itinerary/san-diego-with-kids.html"
    },
    quick: [
      ["Best coast choice", "La Jolla coast plus one meal", "Good scenery and wildlife-viewing potential if parking, walking, and weather cooperate."],
      ["Best major attraction", "San Diego Zoo highlights", "Works when teens choose zones instead of chasing every exhibit."],
      ["Best rainy-day swap", "Birch Aquarium or Balboa Park museum", "Useful backup without rebuilding the entire day."]
    ],
    rows: [
      ["La Jolla Cove / coast", "12-17", "2-4 hrs", "Free, no ticket; check parking", "La Jolla", "No", "No"],
      ["La Jolla sea cave kayak tour", "13-17", "90 min tour", "From ≈ $218 (2 doubles at $109, a teen with each adult); wetsuits extra, price not listed; tax not stated", "La Jolla Shores", "No", "Book a tour time; sea conditions decide"],
      ["San Diego Zoo highlights", "10-17", "3-5 hrs", "≈ $312 ($78 ages 12+, any day); from ≈ $292 on select online Value Days", "Balboa Park", "No", "Check dated tickets"],
      ["USS Midway Museum", "13-17", "2-4 hrs", "≈ $156 online ($39 ages 13+; $41 at the door)", "Downtown waterfront", "Partial", "Online saves $2 each"],
      ["Birch Aquarium", "10-15", "90 min-2 hrs", "≈ $140 online ($34.95 ages 13+); walk-up ≈ $160; 3 hours free parking", "La Jolla", "Partial", "Check tickets"],
      ["Balboa Park museums", "10-17", "2-4 hrs", "Varies by museum; Fleet Science Center ≈ $120 ($29.95 ages 13+)", "Balboa Park", "Yes", "Check exhibits"],
      ["Coronado ferry and waterfront", "10-17", "2-3 hrs", "From ≈ $72 round trip ($9 one way; no age split shown)", "Downtown / Coronado", "No", "Check ferry times"],
      ["Mission Bay beach time", "10-17", "2-3 hrs", "Free, no ticket; check parking", "Mission Bay", "No", "No"],
      ["SeaWorld San Diego", "10-17", "Full day", "From ≈ $240 ($59.99 a person online, ages 3+, cheapest dates); parking, tax and service fees extra", "Mission Bay", "Partial", "Check dated tickets"],
      ["Belmont Park", "10-17", "2-4 hrs", "Check live; no ride prices on the official page Dec 4. Set a ride budget", "Mission Beach", "Partial", "Check ride tickets"]
    ],
    itemDescriptions: [
      "Scenery and a more independent-feeling stop",
      "A guided paddle to the sea caves, the active coast option",
      "Major all-age anchor if teens choose priorities",
      "Walk an aircraft carrier: flight deck, jets and hangar exhibits",
      "Compact weather backup near the coast",
      "Best flexible culture or rain option",
      "Scenic low-effort outing",
      "Easy downtime between bigger plans",
      "Rides, animals and shows in one full paid day",
      "Rides and boardwalk energy without a full theme-park day"
    ],
    details: [
      ["La Jolla Cove / coast", "Teens get scenery, wildlife viewing, photos, and a more independent-feeling stop.", "Best for tweens and teens who can handle crowds, stairs, and uneven coastal paths.", "Parking, crowds, stairs, slippery/uneven paths, and gear for younger siblings.", "Go early or off-peak and avoid pairing it with too many cross-town stops.", "Plan bathrooms and food before arrival so the day does not collapse after parking.", "No booking for a coast walk. The Cove has a permanent lifeguard station, restrooms and showers; do not approach or touch the seals (City of San Diego, Dec 8). Check weather, surf, closures and parking.", "Pair with Birch Aquarium or one La Jolla meal."],
      ["La Jolla sea cave kayak tour", "A guided 90-minute paddle to the sea caves.", "Under 15 ride a double with an adult; singles $89 from 15 (operator, Dec 13).", "Late arrival means no tour, no refund.", "Book a tour time; the operator says park on residential streets, not the shop-side lot.", "Guide, life jackets and paddles included; wetsuits extra.", "Runs year-round if weather and sea allow.", "Pair with La Jolla Cove and a Shores meal."],
      ["San Diego Zoo highlights", "The zoo still works for teens when the family chooses priority zones and skips trying to see everything.", "Best for animal-interested teens and mixed-age groups.", "Trying to see the whole zoo, heat, hills, and late starts.", "Use the 35-minute Guided Bus Tour (included with admission, no strollers on board; Zoo, Dec 9) or the map to cut walking, then focus on a few zones.", "Food/restrooms are inside, but plan a reset before everyone is done.", "Buy/check dated tickets and current hours.", "Pair with Balboa Park, not a full La Jolla plan the same day."],
      ["Birch Aquarium", "It is compact enough for a weather backup and close enough to pair with coast time.", "Best for younger teens or mixed-age groups.", "Older teens may find it too short unless the coast is part of the plan.", "Treat it as a 90-minute anchor, not a full-day promise.", "Use La Jolla food options as the reset after the visit.", "Check ticket windows, parking, and hours.", "Pair with La Jolla Shores or Cove depending on walking tolerance."],
      ["Balboa Park museums", "The park gives options when weather, mood, or sibling ages change.", "Best for teens when they choose the museum or exhibit.", "Museum fatigue and buying too many tickets.", "Pick one paid museum and one outdoor garden or food reset.", "Verify food/restroom options near the chosen museum.", "Check current exhibits and hours.", "Pair with the zoo only if both are shortened."],
      ["Coronado ferry and waterfront", "It turns transportation into part of the outing and gives a calmer coast feel.", "Best for teens who want scenery without a packed attraction schedule.", "Ferry timing, wind, and return logistics.", "Use it from Downtown when you want a lower-effort afternoon.", "Plan dinner or snacks near either landing.", "Check ferry times and weather.", "Pair with waterfront dinner or a beach walk."]
    ],
    plans: {
      "1-day teen plan": "Choose either zoo highlights or the La Jolla coast as the main anchor, add one nearby meal, and keep the optional second stop close to the hotel or first activity.",
      "2-day teen plan": "Day 1: zoo and Balboa Park. Day 2: La Jolla coast or Coronado ferry with food and beach time.",
      "Rainy-day plan": "Use Birch Aquarium or one Balboa Park museum as the anchor, keep meals close, and save coast time for the clearest weather window.",
      "Mixed-age plan": "Give teens the coast or food choice while younger siblings get Mission Bay, aquarium, or zoo bus-tour pacing."
    },
    faqs: [
      ["What should families prioritize in San Diego with teens?", "Start by asking whether the teen prefers coastline, animals, museums, or a lower-pressure ferry and waterfront day. La Jolla and the zoo are strong candidates, but the best anchor depends on that preference and the family's route."],
      ["What should families avoid with teens in San Diego?", "Avoid stacking the zoo, La Jolla, Coronado, and Mission Bay in one day; parking and drive time can overwhelm the fun."]
    ]
  },
  "things-to-do/san-antonio-with-teens.html": {
    heroPhoto: "san-antonio-natural-bridge-caverns",
    frontComparison: true,
    frontComparisonOrder: [0, 7, 1, 2, 3, 4, 6, 5],
    title: "Things to Do in San Antonio With Teens: 10 Picks by Trip Style",
    seoTitle: "Things to Do in San Antonio With Teens: 10 Picks and Costs", // R1 step 2: <title> ≤60 chars; H1 keeps title
    description:
      "Compare 10 things to do in San Antonio with teens by interest, time, cost, area, flexibility, mixed-age fit, and current official checks.",
    city: "San Antonio",
    schemaName: "San Antonio teen activity options",
    compactDetails: true,
    removeGeneratedAgeSections: true,
    baseReplacements: [
      ["<h1>Things to do in San Antonio with teens</h1>", "<h1>Things to Do in San Antonio With Teens: 10 Picks by Trip Style</h1>"],
      ["<p>A focused activity guide for teens in San Antonio, with the main kids guide kept as the broader planning hub.</p>", "<p>Let the older child choose one anchor. Family of 4 estimates: theme-park day from about $200, Alamo exhibit about $60, cave Adventure Tour about $560; parking, taxes and fees extra.</p>"],
      ["<p><strong>Last updated:</strong> July 5, 2026</p>", "<p><strong>Attraction facts and official sources checked:</strong> November 15, 2026 (four linked pages re-read December 8) <span aria-hidden=\"true\">·</span> <strong>Park ticket prices checked:</strong> November 1, 2026</p>"],
      ["<p><strong>How this guide was built:</strong> Family Tripwise compares official attraction and hotel information, family logistics, search-intent research, and practical planning tradeoffs like age fit, stroller friction, weather backup, nap timing, walking distance, and lodging base.</p>", "<p>Teen fit, time, free or paid, flexibility and mixed-age labels are Family Tripwise editorial estimates. Check the ticket, tour, height or minor rule, access, weather, schedule and route before booking.</p>"],
      ["<img src=\"https://commons.wikimedia.org/wiki/Special:Redirect/file/The%20San%20Antonio%20River%20Walk.jpg\" alt=\"The San Antonio River Walk with paths and restaurants along the water.\" loading=\"eager\" decoding=\"async\">", "<img src=\"https://commons.wikimedia.org/wiki/Special:Redirect/file/The%20San%20Antonio%20River%20Walk.jpg?width=1280\" alt=\"The San Antonio River Walk with paths and restaurants along the water.\" width=\"1280\" height=\"960\" loading=\"eager\" decoding=\"async\" fetchpriority=\"high\">"],
      ["<figcaption>Photo: Matt Harriger, Wikimedia Commons, CC BY-SA 2.0. <a href=\"https://commons.wikimedia.org/wiki/File:The_San_Antonio_River_Walk.jpg\">License and source</a>.</figcaption>", "<figcaption>Photo: Matt Harriger via <a href=\"https://commons.wikimedia.org/wiki/File:The_San_Antonio_River_Walk.jpg\">Wikimedia Commons</a>, <a href=\"https://creativecommons.org/licenses/by-sa/2.0/\">CC BY-SA 2.0</a>. No editorial changes; Family Tripwise serves a resized copy.</figcaption>"]
    ],
    links: {
      allAges: "./san-antonio-with-kids.html",
      stay: "../where-to-stay/san-antonio-with-kids.html",
      itinerary: "../family-itinerary/san-antonio-with-kids.html"
    },
    quickHeading: "Five ways to let the teen choose the anchor",
    quickNote: "Choose one meaningful payoff before filling the day. The answer depends on the teen's interest, exact ticket, trip base, heat, budget, and sibling fit rather than a universal ranking.",
    quick: [
      ["Adventure and physical challenge", "Natural Bridge Caverns, exact tour", "Choose a developed walking tour or an Adventure Tour only after checking age, physical demands, clothing, waiver, duration, and refund terms."],
      ["Coasters and a full park day", "Six Flags or SeaWorld", "Compare the exact ride priorities, height rules, operating calendar, heat exposure, ticket scope, and location before choosing the park."],
      ["Competitive indoor reset", "Andretti Indoor Karting & Games", "Use karting, laser tag, VR, bowling, or arcade time when the exact height, license, waiver, clothing, and price rules fit the group."],
      ["History with a defined mission", "Alamo exhibit or Mission San Jose", "Choose artifacts and one paid exhibit, or one free mission site and ranger program; do not turn five missions into a forced checklist."],
      ["Art, food, and lower-pressure city time", "Hopscotch, Pearl, River Walk, or Southtown", "Let the teen choose immersive art, a narrated cruise, a food stop, shops, photos, or a selected gallery, then keep the route bounded."]
    ],
    comparisonNote: "Prices read Nov 1 (parks, Alamo) and Nov 15 (cave, karting), 2026. Time, area and flexibility are our estimates.",
    comparisonCostNote: "Family of 4 estimate (2 adults, 2 teens 13-17): one park day from ≈ $196 (Six Flags) or from ≈ $216 (SeaWorld); Alamo exhibit ≈ $60; cave Adventure Tour ≈ $560 before tax; parking, taxes and fees extra.",
    comparisonClass: "teen-comparison ds-table sa-teen-ds",
    comparisonHeaders: ["Activity", "Teen reason", "Time", "Area / format", "Flexibility", "Check before choosing", "Pair nearby", "Cost"],
    rows: [
      ["Natural Bridge Caverns, exact tour", "Caves, geology, and an optional hands-on challenge instead of a generic sightseeing stop", "2-4 hrs plus drive", "North of city / developed or Adventure Tour", "Low", "Exact tour, minimum age, physical fit, clothing, waiver, availability, and refund rule", "Low-key meal or hotel reset", "Adventure Tours from $139.99 a person (≈ $560 for 4, estimate before tax); parking $10"],
      ["Six Flags Fiesta Texas", "Coasters and thrill rides can justify one teen-owned full day", "Half-full day", "La Cantera / outdoor theme park", "Low", "Calendar, ride closures, exact height rules, weather, ticket scope; ages 15 and under need a 21+ chaperone from 4 p.m.", "Hotel or La Cantera meal", "From $49 a ticket for a chosen date, plus taxes and a processing fee up to $9.99 (per ticket or per order not stated)"],
      ["Andretti Indoor Karting & Games", "Competitive racing, VR, laser tag, bowling, and arcade choices work as a heat or rain pivot", "1-4 hrs", "The Rim / indoor entertainment", "High", "Exact activity, height or license rule, waiver, clothing, walk-in availability, and total spend", "The Rim or La Cantera meal", "Races $29 a driver (≈ $116 for 4, one race each; tax not stated); laser tag or VR $15"],
      ["SeaWorld San Antonio", "Coasters, animal presentations, and optional water-park scope support different teen interests", "Half-full day", "Westover Hills / outdoor theme park", "Low", "Ride heights, showtimes, weather, closures; Aquatica runs select days March-October; chaperone rule on select dates", "West-side hotel reset", "Single-Day Ticket from $53.99 (ages 3+) for a chosen date; parking, taxes and fees extra"],
      ["Alamo church and Ralston Family Collections Center", "Artifacts and one defined story give Downtown history a concrete purpose", "1-2.5 hrs", "Downtown / historic site and indoor exhibit", "Medium", "Free church reservation; exhibit 9-5 (last entry 4 or 4:30 p.m.; Alamo pages differ); closed Christmas Day", "GO RIO or early meal", "Church free (reserve); exhibit $15 adult, $11 ages 12 and under"],
      ["Mission San Jose or one selected mission", "A free World Heritage site, architecture, and self-guided or ranger context without a paid attraction", "1.5-3 hrs", "Mission Reach / mixed indoor-outdoor historic site", "Medium", "Site hours 9-5, closed Thanksgiving, Christmas, New Year's Day; VIA route 42 reaches Concepción and San José only", "Southtown meal", "Free"],
      ["Hopscotch San Antonio", "Immersive installations and photos create a contained indoor visual stop", "60-90 min", "Downtown / indoor art experience", "Medium", "Closed Tuesday and Wednesday; Friday child-ticket cutoff (4:30 or 5 p.m.; pages differ), then Adult Night from 7 p.m. for ages 16+; parking $5 for 2 hours validated", "Travis Park or Downtown meal", "Paid; prices show only at booking (Nov 15); ages 4-15 discounted, 3 and under free"],
      ["GO RIO narrated cruise", "A seated 35-minute orientation supplies city context without another long walking block", "About 35 min plus wait", "Downtown River Walk / open-air cruise", "Medium", "Daily 10 a.m.-10 p.m.; untimed tickets, boats about every 15 min; no refunds; weather can pause service", "Alamo or Downtown meal", "Paid; no price on the official pages Nov 15; check live"],
      ["Pearl and Museum Reach, one teen-chosen stop", "Food, shops, photos, market timing, and river space offer a lower-pressure reset", "1-3 hrs", "Pearl / open district and river corridor", "High", "Chosen shop, meal or event, market date, heat, parking or ride plan, and return", "SAMA or hotel reset", "Free to browse; food varies"],
      ["Southtown and Blue Star, one selected gallery or food stop", "Murals, independent spaces, photos, and food can feel more self-directed than another major attraction", "1-3 hrs", "Southtown / neighborhood block", "High", "Exact gallery or shop hours, event date, weather, parking, walking limit, and evening return", "Mission San Jose or Downtown", "Free to browse; purchases vary"]
    ],
    detailsEyebrow: "High-friction choices",
    detailsTitle: "Five choices that need an exact decision",
    detailsNote: "All 10 choices are compared above. These five get more space because the tour, ride rule, waiver, ticket scope, or minor policy can materially change the family's answer.",
    details: [
      ["Natural Bridge Caverns, exact tour", "A cave tour gives adventure-oriented teens a destination-specific reason to leave the city center.", "Best when the family chooses between a developed walking tour and a more demanding Adventure Tour before buying.", "Adventure Tours (Nov 15): minimum age of eight, moderate-to-hard, 2-6 guests, $139.99-$279.99 a person. A parent or guardian signs and joins. No refunds; rescheduling costs $25 a person. Walking tours unpriced.", "Open the exact tour page together and match duration, physical fit, clothing, age, and booking terms to the whole group.", "Bring the listed clothing and change-of-clothes setup when using an Adventure Tour; keep the evening light.", "Recheck exact tour inventory, requirements, weather, waiver, price, and cancellation terms near the visit.", "Pair with one meal or hotel reset."],
      ["Six Flags Fiesta Texas", "A teen who actively wants coasters may prefer one committed park day to several smaller city stops.", "Best when the must-ride list and every rider's current eligibility justify the cost and heat exposure.", "Park policy (Nov 15): ages 15 and under need a 21+ chaperone from 4 p.m. daily, one per ten. Holiday in the Park: select dates Nov 21, 2026-Jan 4, 2027.", "Have the teen choose three priority rides and compare each current rule before buying.", "Treat the park as the anchor; do not add a cave tour or long Downtown block.", "Recheck calendar, ride pages, closures, height and access guide, weather, tickets, and chaperone policy.", "Pair with a simple La Cantera meal or hotel reset."],
      ["Andretti Indoor Karting & Games", "The family can choose racing, laser tag, VR, bowling, or arcade time instead of buying one broad attraction ticket.", "Best for a competitive teen and mixed-age group willing to choose the exact activity and spend limit.", "Intermediate races: 54-inch minimum, recommended age 12. Adult races: 18+, or 15+ with a license or permit (Nov 15). An adult signs under-18 waivers; flat closed-toe shoes.", "Select the race or attraction first, complete the current waiver correctly, and price the group's actual choices.", "Wear flat closed-toe shoes for racing and set the arcade or activity budget before arrival.", "Recheck pricing, height or license rule, waiver, clothing, hours, and walk-in availability.", "Pair with one nearby meal."],
      ["SeaWorld San Antonio", "The same park can serve ride-focused, animal-focused, or water-park teens, but those are different days.", "Best when the family agrees on park scope and checks each priority ride or program.", "On select dates, under-18s need a 21+ chaperone, one per five (Nov 15). Aquatica needs a combo ticket and opens select days March-October. No outside food.", "Choose SeaWorld only or the combined water-park product, then compare the teen's three priorities with current rules.", "Build a full-day heat and meal plan rather than treating the park as a quick add-on.", "Recheck hours, ticket scope, ride rules, showtimes, weather policy, closures, and chaperone policy.", "Pair with a west-side hotel reset."],
      ["Alamo or San Antonio Missions", "A defined artifact, architecture, or World Heritage mission gives history a concrete teen-selected purpose.", "Best when the teen chooses the Alamo exhibit or one mission site rather than receiving a long history checklist.", "Alamo church: free reservation; the paid exhibit closes Christmas Day. Missions: free, 9-5, closed Thanksgiving, Christmas and New Year's Day. Mission Reach can close for high water.", "Choose one product or site, confirm the exact entry and program, and limit the outdoor route to what current conditions support.", "Use one nearby meal or cruise as the flexible follow-up instead of adding another large museum.", "Recheck reservation, paid exhibit, NPS hours, programs, heat, closures, transport, and return plan.", "Pair the Alamo with GO RIO; pair Mission San Jose with Southtown."]
    ],
    plansEyebrow: "Bounded teen routes",
    plansTitle: "Three route shapes with one real anchor",
    plans: {
      "Adventure or park day": "Choose one exact Natural Bridge Caverns tour, Six Flags, or SeaWorld as the anchor. Add only a simple meal or hotel reset; do not combine two distant premium days.",
      "Downtown history and visual route": "Choose the Alamo exhibit or Hopscotch, then add GO RIO and one meal only if current entry times, weather, and walking remain practical.",
      "Missions, Southtown, or Pearl route": "Choose one mission site plus one Southtown stop, or use Pearl and Museum Reach as a food/photo reset. Confirm exact openings and the return rather than wandering across all three areas."
    },
    clusterLinks: [
      ["All-ages activity hub", "Use the 13-choice guide when younger siblings, grandparents, toddler pacing, free choices, or a broader first-trip shortlist change the answer.", "./san-antonio-with-kids.html", "Open San Antonio things to do with kids"],
      ["Family hotel comparison", "Compare 12 named properties by trip style, room setup, broad nightly range, pool or resort role, and bounded online-review observations.", "../where-to-stay/san-antonio-family-hotels.html", "Compare San Antonio family hotels"],
      ["Stay-area guide", "Choose the base before locking a teen route; Downtown, Pearl, younger-child corridors, SeaWorld, and La Cantera create different returns.", "../where-to-stay/san-antonio-with-kids.html", "Compare San Antonio stay areas"],
      ["Family itinerary", "Turn one teen-selected anchor, meals, heat, weather, and sibling alternatives into a realistic one-, two-, or three-day sequence.", "../family-itinerary/san-antonio-with-kids.html", "Build the San Antonio family itinerary"]
    ],
    officialChecksEyebrow: "Before locking the plan",
    officialChecksTitle: "Four current checks that can change the choice",
    officialChecks: [
      ["Exact cave or ride product", "Natural Bridge tour types, Six Flags rides, and SeaWorld or Aquatica products are not interchangeable. Check the selected ticket, rule, calendar, chaperone policy, and weather response.", [["https://naturalbridgecaverns.com/adventure-tour/", "Natural Bridge Adventure Tours"], ["https://www.sixflags.com/fiestatexas/frequently-asked-questions", "Six Flags FAQ"], ["https://www.sixflags.com/fiestatexas/code-of-conduct", "Six Flags park and chaperone policy"], ["https://seaworld.com/san-antonio/faq/", "SeaWorld FAQ and chaperone policy"]]],
      ["Karting, immersive art, and minor rules", "Andretti activities use different height, license, clothing, and waiver rules. Hopscotch uses advance tickets and lists child-ticket and adult-only-hour boundaries.", [["https://andrettikarting.com/sanantonio/pricing", "Andretti pricing and activity rules"], ["https://andrettikarting.com/sanantonio/faq", "Andretti FAQ"], ["https://www.letshopscotch.com/faq/", "Hopscotch FAQ"], ["https://letshopscotch.com/locations/san-antonio", "Hopscotch San Antonio hours"]]],
      ["History product and site hours", "The Alamo church, paid Collections Center, and NPS mission sites have different entry, hours, programs, heat exposure, and closure conditions.", [["https://www.thealamo.org/visit/calendar/alamo-free-timed-entry", "Alamo free church entry"], ["https://www.thealamo.org/visit/tours-and-experiences/alamo-collections-center", "Alamo Collections Center"], ["https://www.nps.gov/saan/planyourvisit/hours.htm", "San Antonio Missions hours"], ["https://www.nps.gov/saan/planyourvisit/directions.htm", "San Antonio Missions directions and conditions"]]],
      ["Cruise, district, and return plan", "GO RIO duration, boarding, and river conditions, Pearl event timing, Southtown openings, heat, parking, and the route back can change a flexible city block.", [["https://www.goriocruises.com/overview/", "GO RIO narrated cruise overview"], ["https://www.goriocruises.com/visitor-information/", "GO RIO visitor information"], ["https://www.goriocruises.com/faq/", "GO RIO FAQ"], ["https://events.atpearl.com/series/farmers-market/", "Pearl Farmers Market"], ["https://www.visitsanantonio.com/plan-your-trip/itineraries/teens/", "Visit San Antonio teen itinerary"]]]
    ],
    visibleFaqs: true,
    faqTitle: "San Antonio with teens FAQ",
    faqs: [
      ["What are useful San Antonio starting points for teens?", "Start with the teen's interest: an exact Natural Bridge cave tour for adventure, Six Flags or SeaWorld for a park day, Andretti for indoor competition, the Alamo or Mission San Jose for a defined history mission, or Hopscotch, GO RIO, Pearl, and Southtown for art, food, photos, and lower-pressure city time."],
      ["How should a mixed-age family use this page?", "Let the teen choose one anchor, then use the all-ages guide or a split plan when height, physical demands, effects, duration, ticket cost, or younger-child interests do not fit everyone."],
      ["Can teenagers visit San Antonio attractions on their own?", "This guide does not make independent-roaming or safety assurances. Check the exact venue's minor or chaperone rule, route, transport conditions, time of day, and your own family's supervision plan."]
    ],
    sourcesIntro: "Re-read December 8, 2026: Six Flags accessibility (no access-pass details on the page; its guide is linked), Alamo free church entry (free, reserve ahead, 9-5, closed Christmas Day), NPS hours (9-5, grounds sunrise to sunset, closed Thanksgiving, Christmas and New Year's Day) and the Visit San Antonio teen itinerary. Natural Bridge Adventure Tours, Six Flags park policy, FAQ and Holiday in the Park (the hours page showed no calendar text), Andretti pricing, race and FAQ, SeaWorld FAQ and weather policy, Alamo visit and Collections Center, NPS fees and directions, Hopscotch, GO RIO overview, visitor information and FAQ, and Pearl Farmers Market pages checked November 15, 2026. Reopen the exact ticket, tour, ride, event, route, and policy near the visit because prices, inventory, rules, weather, hours, and access can change.",
    sources: [
      ["Natural Bridge Caverns Adventure Tours", "https://naturalbridgecaverns.com/adventure-tour/"],
      ["Six Flags Fiesta Texas FAQ", "https://www.sixflags.com/fiestatexas/frequently-asked-questions"],
      ["Six Flags Fiesta Texas accessibility", "https://www.sixflags.com/fiestatexas/plan-your-visit/accessibility"],
      ["Six Flags Fiesta Texas park and chaperone policy", "https://www.sixflags.com/fiestatexas/code-of-conduct"],
      ["Six Flags Fiesta Texas hours and calendar", "https://www.sixflags.com/fiestatexas/plan-your-visit/park-hours"],
      ["Andretti San Antonio pricing and activity rules", "https://andrettikarting.com/sanantonio/pricing"],
      ["Andretti San Antonio FAQ", "https://andrettikarting.com/sanantonio/faq"],
      ["SeaWorld San Antonio FAQ and chaperone policy", "https://seaworld.com/san-antonio/faq/"],
      ["SeaWorld San Antonio weather policy", "https://seaworld.com/san-antonio/help/inclement-weather-policy/"],
      ["Alamo free church entry", "https://www.thealamo.org/visit/calendar/alamo-free-timed-entry"],
      ["Alamo Collections Center", "https://www.thealamo.org/visit/tours-and-experiences/alamo-collections-center"],
      ["San Antonio Missions hours", "https://www.nps.gov/saan/planyourvisit/hours.htm"],
      ["San Antonio Missions directions and conditions", "https://www.nps.gov/saan/planyourvisit/directions.htm"],
      ["San Antonio Missions fees and passes", "https://www.nps.gov/saan/planyourvisit/fees.htm"],
      ["Six Flags Fiesta Texas Holiday in the Park dates", "https://www.sixflags.com/fiestatexas/events/holiday-in-the-park"],
      ["Andretti San Antonio race requirements", "https://andrettikarting.com/sanantonio/race"],
      ["Hopscotch FAQ", "https://www.letshopscotch.com/faq/"],
      ["Hopscotch San Antonio hours", "https://letshopscotch.com/locations/san-antonio"],
      ["GO RIO visitor information", "https://www.goriocruises.com/visitor-information/"],
      ["GO RIO FAQ", "https://www.goriocruises.com/faq/"],
      ["GO RIO narrated cruise overview", "https://www.goriocruises.com/overview/"],
      ["Pearl Farmers Market", "https://events.atpearl.com/series/farmers-market/"],
      ["Visit San Antonio teen itinerary", "https://www.visitsanantonio.com/plan-your-trip/itineraries/teens/"],
      ["Natural Bridge Caverns photo source and license", "https://commons.wikimedia.org/wiki/File:Natural_bridge_caverns_plutos_anteroom.jpg"],
      ["CC BY 4.0 license", "https://creativecommons.org/licenses/by/4.0/"]
    ]
  }
};
