import { ageState } from "../evidence-audit.mjs";
import { easternDate } from "./sitemap.mjs";
// Leu Gardens' own Admission & Hours page, read 2026-12-30 (prices unchanged; the price record keeps its Dec 11 read, tariffReadOn, which the calculator tests pin): seasonal hours and the 2027 free days (sponsored by Orlando Health).
// The page is rebuilt daily, so the next free day and the hours in force follow the build date; after the last listed date it says to check.
export const buildDate = process.env.FT_BUILD_DATE || easternDate();
export const leuSchedule = {
  hours: [
    {from:"2026-11-18",to:"2027-01-03",open:"9 am-4 pm",lastEntry:"3 pm"},
    {from:"2027-01-04",to:"2027-03-14",open:"9 am-5 pm",lastEntry:"4 pm",early:["2027-02-13"]},
  ],
  freeDays:["2027-01-04","2027-02-01","2027-03-01","2027-03-13","2027-03-14","2027-04-05","2027-05-03","2027-06-07"],
};
const longDay = iso => new Date(`${iso}T12:00:00Z`).toLocaleDateString("en-US",{timeZone:"UTC",month:"long",day:"numeric"});
const shortDay = iso => new Date(`${iso}T12:00:00Z`).toLocaleDateString("en-US",{timeZone:"UTC",month:"short",day:"numeric"});
export function leuToday(today) {
  const hours = leuSchedule.hours.find(h=>today>=h.from&&today<=h.to) ?? null;
  const free = leuSchedule.freeDays.find(d=>d>=today) ?? null;
  return {hours, free, earlyClose:(hours?.early??[]).filter(d=>d>=today)};
}
export function leuCheck(today) {
  const {hours, free, earlyClose} = leuToday(today);
  const h = !hours ? "Check its hours before you go" : hours.to==="2027-01-03" ? `Closes at ${hours.open.split("-")[1]} through ${shortDay(hours.to)}` : `Open ${hours.open} through ${shortDay(hours.to)}${earlyClose.length?` (4 pm on ${earlyClose.map(shortDay).join(", ")})`:""}`;
  const f = !free ? "" : free===today ? ". Free today" : `. Free on ${shortDay(free)}`;
  return `${h}${f}`;
}
export function leuPlan(today) {
  const {hours, free, earlyClose} = leuToday(today);
  const h = !hours ? "Its posted seasonal hours have ended; check its hours page before you go." : `Through ${longDay(hours.to)} the gardens are open ${hours.open}, last entry ${hours.lastEntry}${earlyClose.length?`, closing at 4 pm on ${earlyClose.map(longDay).join(", ")}`:""}.`;
  const f = !free ? "No more free days are listed yet." : free===today ? "Today is a listed free day." : `Next listed free day: ${longDay(free)}, ${free.slice(0,4)}.`;
  return `${h} Closed Thanksgiving and Christmas Day. ${f} The historic house is temporarily closed.`;
}
export const activityPath = "things-to-do/orlando-with-kids.html";
export const checkedOn = "2026-12-15";
export const ratesCheckedOn = "2026-12-15";
// Pages not re-read on Dec 15-16 keep their own last observation.
export const sourceCheckedOn = {mennello: "2026-12-11", leu: "2026-12-30", kids: "2026-12-04", sea: "2026-12-04", seaFaq: "2026-12-04", seaHours: "2026-12-04", gatorTickets: "2026-12-04", gatorRules: "2026-12-04"};
export const reviewsRetrievedOn = "2026-10-13"; // last sample; retired 2026-11-09 before its 30-day lapse (search showed only undated titles; full bodies throttled)
export const retiredReviewSample = {retrieved_on: reviewsRetrievedOn, retired_on: "2026-11-09", venues: ["Orlando Science Center", "Crayola Experience"], reason: "Older than the 30-day review-signal interval on 2026-11-12; a 2026-11-09 search exposed only undated review titles and a full review page was throttled in October, so no fresh dated sample could be built."};
// SEA LIFE sells two-attraction tickets; the page gives one price with no child price or tax line.
export const seaLifeTicket = {
  checked_on: "2026-12-15",
  url: "https://www.visitsealife.com/orlando/tickets-passes/",
  product: "SEA LIFE + Orlando Eye or Madame Tussauds",
  currency: "USD",
  each: 35,
  walk_up_from: 51,
  sea_life_from: 29,
  child_price: null,
  selected_visit_date: null,
  tax_fee_inclusion: null
};
export const sources = {
  osc: "https://www.osc.org/visit/",
  oscRates: "https://www.osc.org/es/visita/",
  kids: "https://www.osc.org/visit/exhibits/kidstown/",
  crayola: "https://www.crayolaexperience.com/orlando/plan-your-visit/faqs",
  crayolaHours: "https://www.crayolaexperience.com/orlando/plan-your-visit/hours",
  sea: "https://www.visitsealife.com/orlando/plan-your-day/",
  seaFaq: "https://www.visitsealife.com/orlando/plan-your-day/information/faqs/",
  seaHours: "https://www.visitsealife.com/orlando/plan-your-day/before-you-visit/opening-hours/",
  mennello: "https://www.mennellomuseum.org/About/Visitor-Information",
  leu: "https://www.leugardens.org/Visit/Admission-Hours",
  gator: "https://www.gatorland.com/plan-your-visit/hours-and-prices/",
  gatorTickets: "https://www.gatorland.com/tickets/",
  gatorRules: "https://www.gatorland.com/plan-your-visit/",
  lake: "https://www.orlando.gov/Parks-the-Environment/Directory/Lake-Eola-Park",
  seaGuide: "https://www.visitsealife.com/orlando/information/blog/sea-life-orlando-visitor-guide/",
  lakeBoat: "https://www.orlando.gov/Parks-the-Environment/Directory/Lake-Eola-Park/Rent-a-Swan-Boat-at-Lake-Eola",
  springs: "https://disneyworld.disney.go.com/faq/disney-springs/disney-springs-parking/"
};
export const lakeEolaSwanBoatRental = {
  id: "lake-eola-swan-boat", name: "Lake Eola swan boat rental", currency: "USD",
  product: "Optional boat rental, not park admission", unit: "per boat per 30-minute rental",
  centsPerRental: 1500, rentalMinutes: 30, maximumPeoplePerBoat: 5, maximumPoundsPerBoat: 1400,
  checkedOn: "2026-12-15", recheckOn: "2026-12-29", closedWeekdays: [1],
  sourceUrl: "https://www.orlando.gov/Parks-the-Environment/Directory/Lake-Eola-Park/Rent-a-Swan-Boat-at-Lake-Eola",
  unitSourceUrl: "https://www.visitorlando.org/media/press-kits/post/wallet-friendly-orlando-experiences-under-20/",
  taxAndFeeStatus: "Tax and transaction-fee inclusion not established.",
  conditions: ["No reservations; first-come, first-served and weather permitting", "Debit or credit only",
    "Published Tuesday-Sunday hours are subject to change; no chosen-date operation verified",
    "Actual passenger weights and child-supervision/age requirements are not assessed"],
  exclusions: ["Park admission remains separately unpriced in the maintained record", "Parking, transport, meals and purchases",
    "Longer rentals, extra sessions and any unestablished tax or fees"]
};
export const activities = [
  {id:"science-center",name:"Orlando Science Center",budget:102,duration:null,returnRule:null,meal:"Bring your own food and eat it in the park outside, not in the exhibit halls.",sourceIds:["oscRates","osc","kids"],
    tickets:"Online: $29 adult, $27 ages 13-17, $22 ages 2-12. Example $102 online; tax or fees not stated. No price is posted for under 2. Door prices are higher and its two pages differ ($31 or $32 an adult).",
    plan:"Closed Wednesdays, except in Orange County public school breaks. Also closed Christmas Eve, Christmas Day, Thanksgiving and Easter Sunday. Parking is $7. KidsTown is for ages 7 and under."},
  {id:"crayola",name:"Crayola Experience",budget:123.96,duration:[180,240],returnRule:"Yes: get a hand stamp before you leave, and come back the same day.",meal:"No outside food or drink. The cafe opens weekends only; there is a snack counter.",sourceIds:["crayola","crayolaHours"],
    tickets:"$30.99 plus tax for everyone 3 and up; 2 and under free. Example $123.96 plus tax. Buying online ahead takes $3 off each ticket.",
    plan:"The operator suggests 3-4 hours. Parking at the Florida Mall is free. Under-15s need an adult. Open 10 am-4 pm on Christmas Eve and closed Christmas Day."},
  {id:"sea-life",name:"SEA LIFE Orlando",budget:null,duration:[60,180],returnRule:null,meal:"No outside food or drink inside.",sourceIds:["sea","seaFaq","seaHours","seaGuide"],
    tickets:`$${seaLifeTicket.each} each on sale for two attractions (${seaLifeTicket.product}), from $${seaLifeTicket.walk_up_from} at the door. SEA LIFE alone starts at $${seaLifeTicket.sea_life_from}. Under 2 free. We found no child price and no tax line, so $140 for 4 uses the same price for everyone.`,
    plan:"Its own pages differ on time: 1 to 1.5 hours in the visitor guide, 2-3 hours in the FAQ. Hours change by date. Parking is free on levels 4-7 of the ICON Park garage."},
  {id:"mennello",name:"Mennello Museum",budget:19,duration:null,returnRule:null,meal:null,sourceIds:["mennello"],
    tickets:"$8 adult, $3 ages 6-17, under 6 free. Example $19. Tax or fees not stated.",
    plan:"A small art museum with a garden. Closed Mondays; open 10:30 am-4:30 pm, from noon on Sunday. Its holiday list is out of date, so call before a holiday visit. The lot next door is free."},
  {id:"leu",name:"Harry P. Leu Gardens",budget:40,duration:null,returnRule:null,meal:null,sourceIds:["leu"],
    tickets:"$15 adult, $10 ages 4-17, under 4 free. Example $40; tax or fees not stated. Evening events cost extra.",
    plan:leuPlan(buildDate)},
  {id:"gatorland",name:"Gatorland",budget:127.96,duration:null,returnRule:null,meal:null,sourceIds:["gator","gatorTickets","gatorRules"],
    tickets:"$36.99 adult (13 and up), $26.99 ages 3-12, under 3 free, plus tax. Example $127.96 plus tax. Buying online takes $3 off each single-day ticket.",
    plan:"Open daily 10 am-5 pm, rain or shine, holidays included. Parking is free. Strollers rent for $11, or $16 double. Ziplines cost extra. No outside food or coolers."},
  {id:"lake-eola",name:"Lake Eola Park",budget:null,duration:null,returnRule:null,meal:null,sourceIds:["lake","lakeBoat"],
    tickets:"The city lists no entry price. Swan boats are $15 for 30 minutes and seat up to 5. Cards only, no reservations.",
    plan:"Playgrounds for ages 2-5 and 5-12, restrooms and a paved 0.9 mile path around the lake. Swan boats run 10 am-7 pm and are closed Mondays. The city lists street parking."}
];
// Outings without an age-by-age price record (a car fee, a price range or passes by height). Read dates are per source.
export const moreOutings = [
  {id:"wekiwa",name:"Wekiwa Springs State Park",
    tickets:"$6 per car, up to 8 people. Booking adds no extra fee.",
    plan:"Book your day online first, up to 60 days ahead: there is no entry without a reservation. Cancel and the fee comes back; a no-show loses it. The water is 72 degrees all year, about 4 feet deep on average. No lifeguards: stay with your kids in the water.",
    sources:[["Hours and fees","https://www.floridastateparks.org/parks-and-trails/wekiwa-springs-state-park/hours-fees","2026-12-15"],["Day-use reservations","https://floridastateparks.org/learn/day-use-entry-reservation-pilot-program-information","2026-12-16"],["Swimming","https://www.floridastateparks.org/learn/swimming-wekiwa-springs","2026-12-16"]]},
  {id:"boat-tour",name:"Winter Park Scenic Boat Tour",
    tickets:"$20 adult, $10 ages 2-11, tax included; under 2 free. Example $60.",
    plan:"An hour on the water with a guide. Boats leave every hour from 10 am to 4 pm, every day except Christmas. No reservations: first come, first served. The pages we read say nothing about strollers or shade, so call 407-644-4056.",
    sources:[["Boat tour prices","https://scenicboattours.com/boat-tours","2026-12-16"],["Tour length and boarding","https://scenicboattours.com/","2026-12-16"]]},
  {id:"airboat",name:"Boggy Creek Airboat Adventures",
    tickets:"The half-hour tour is listed at $34-$41 each, with no split by age and no tax line. Under 3 free.",
    plan:"No minimum age or height. Life vests are required under 6, and ear protection is there if you ask. Tours run 9 am-5:30 pm; walk-ins are fine but booking is advised. Parking is free. Weather can delay tours.",
    sources:[["Tour prices","https://bcairboats.com/","2026-12-16"],["FAQ","https://bcairboats.com/faq/","2026-12-16"],["Half-hour tour","https://bcairboats.com/30-minute-airboat-tour/","2026-12-16"]]},
  {id:"fun-spot",name:"Fun Spot America",
    tickets:"Walking in and parking are free. A day of rides is $59.95 online or $69.95 at the park, plus tax. An adult riding only with a child under 54 inches can use a $19.95 pass.",
    plan:"Tax is extra. ≈ $140 covers two kids' passes and one adult companion pass, and only with a child under 54 inches; the other adult watches. ≈ $240 is four full passes. Ride heights vary, so check the park map. Rides are not advised under age 2. The Orlando park has a free splash pad; we found no winter hours for it.",
    sources:[["Prices and rules","https://fun-spot.com/policies-and-frequently-asked-questions/","2026-12-16"],["Free parking and splash pad","https://fun-spot.com/free-parking-and-a-free-splash-pad/","2026-12-16"]]},
  {id:"kennedy",name:"Kennedy Space Center",
    tickets:"$77 ages 12 and up, $67 ages 3-11. Example $288, plus $15 to park. The ticket page does not say if tax is included.",
    plan:"About 50 miles east of Orlando, open 9 am-5 pm and later in peak weeks. Closed Christmas Day. Space Shuttle Atlantis, the Gateway exhibits, the bus tour and the Planet Play area are included. Spaceport KSC needs 44 inches. You can bring food in a small soft cooler. Strollers rent for $8 plus tax.",
    sources:[["Tickets","https://tickets.kennedyspacecenter.com/webstore/shop/viewitems.aspx?cg=consumer&c=admission","2026-12-16"],["Directions and parking","https://www.kennedyspacecenter.com/info/plan-your-visit/travel-information-and-parking/","2026-12-16"],["Hours by date","https://www.kennedyspacecenter.com/info/plan-your-visit/hours-of-operation/","2026-12-17"],["FAQ","https://www.kennedyspacecenter.com/info/faq","2026-12-16"],["First-timer's guide","https://www.kennedyspacecenter.com/ze/blog/a-first-timers-guide-to-kennedy-space-center-visitor-complex/","2026-12-16"]]}
];
// Starting one-day ticket prices for 4 (two adults, kids 3 and 10). Dated observations, not quotes.
export const parkDaysRaw = [
  {name:"LEGOLAND Florida",cost:"From ≈ $276",basis:"4 × $69 online; under 2 free",note:"In Winter Haven, outside Orlando. Offer ends Jan 3, 2027; the gate price is $129 each. Tax not stated.",url:"https://www.legoland.com/florida/tickets-passes/tickets/",read:"2027-01-01",
    // The $69 online offer ends Jan 3 (read Jan 1). From Jan 4 only the observed gate price stands until a new read.
    until:"2027-01-03",after:{cost:"≈ $516 at the gate",basis:"4 × $129 gate price; under 2 free",note:"In Winter Haven, outside Orlando. The $69 online offer was set to end Jan 3, 2027; check the online price for your date. Tax not stated."}},
  {name:"SeaWorld Orlando",cost:"From ≈ $280",basis:"4 × $69.99; 2 and under free",note:"Taxes, fees and parking are extra.",url:"https://seaworld.com/orlando/limited-time-offers/",read:"2026-12-15"},
  {name:"Walt Disney World",cost:"≈ $501 to $911",basis:"One park, one day: $129-$229 for ages 10 and up, $114-$224 ages 3-9",note:"Reported by GoParkDay on Nov 17, not read from Disney. Tax not stated. News sites say Christmas-week prices have since gone up.",url:"https://goparkday.com/disney-world/tickets",read:"2026-12-15"},
  {name:"Universal Orlando",cost:"From ≈ $500",basis:"Universal Studios or Islands of Adventure, one day: 4 × $124.99",note:"Epic Universe starts at ≈ $560 for 4 (4 × $139.99). A 3-day ticket ran up to ≈ $1,912 for 4 over Christmas 2026, per Thrill Data on Dec 20. All before tax.",url:"https://www.universalorlando.com/web/en/us/tickets-packages/park-tickets",read:"2026-12-21"}
];
// Each row as shown on the build date: a dated offer past its end falls back to its `after` text.
export const parkDaysOn = (iso) => parkDaysRaw.map(({until, after, ...p}) => until && iso > until ? {...p, ...after} : p);
export const parkDays = parkDaysOn(buildDate);
// Standard tariffs only; conditional concessions and advertised packages are separate products.
const plusDays = (iso, days) => new Date(Date.parse(`${iso}T00:00:00Z`) + days * 864e5).toISOString().slice(0, 10);
const band = (label, minimumAge, maximumAge, cents) => ({ label, minimumAge, maximumAge, cents });
const admissionBasis = {
  "science-center": {sourceId:"oscRates",channel:"online general admission",bands:[band("Youth",2,12,2200),band("Teen",13,17,2700),band("Standard adult",18,null,2900)],unknownReason:"Under-two pricing was not established in the inspected admission table."},
  crayola: {sourceId:"crayola",channel:"standard full admission",bands:[band("Under three",0,2,0),band("Standard admission",3,null,3099)],taxAndFeeStatus:"Tax is additional; final transaction fees unknown."},
  "sea-life": {sourceId:"sea",channel:"unpriced standalone admission",bands:[],unknownReason:"The posted price is for a two-attraction package; child prices are not posted."},
  mennello: {sourceId:"mennello",channel:"standard museum admission",bands:[band("Under six",0,5,0),band("Child",6,17,300),band("Standard adult",18,null,800)]},
  leu: {sourceId:"leu",channel:"regular daytime general admission",bands:[band("Under four",0,3,0),band("Child",4,17,1000),band("Standard adult",18,null,1500)]},
  gatorland: {sourceId:"gator",channel:"standard day pass before online discount",bands:[band("Under three",0,2,0),band("Child",3,12,2699),band("Standard adult ticket",13,null,3699)],taxAndFeeStatus:"Tax is additional (Gatorland tickets page); final transaction fees unknown."},
  "lake-eola": {sourceId:"lake",channel:"unpriced park visit",bands:[],unknownReason:"No entry price was listed in the inspected city page; missing price is not a zero-cost day."}
};
// A later read that re-saw the same prices does not move the price record (Leu: hours re-read Dec 30, prices unchanged).
const tariffReadOn = {leu: "2026-12-11"};
export const rateSourceIds = new Set(Object.values(admissionBasis).filter(b=>b.bands.length).map(b=>b.sourceId));
export const admissionTariffs = activities.map(record => {
  const basis = admissionBasis[record.id], inspected = tariffReadOn[basis.sourceId] ?? sourceCheckedOn[basis.sourceId] ?? (basis.bands.length ? ratesCheckedOn : checkedOn);
  return {id:record.id,name:record.name,currency:"USD",product:"Single-visit standard admission",channel:basis.channel,
    checkedOn:inspected,olderFrom:plusDays(inspected,14),sourceUrl:sources[basis.sourceId],
    taxAndFeeStatus:basis.taxAndFeeStatus ?? "Tax and transaction-fee inclusion unknown.",
    exclusions:["Parking, transport, meals and optional experiences", "Senior, student, military, membership and other conditional concessions", "Online discounts, promotions, special events and annual passes"],
    bands:basis.bands,unknownReason:basis.unknownReason ?? null};
});
export const reviewSignals = []; // retired 2026-11-09; see retiredReviewSample
export function orlandoActivityMaintenance(today) {
  return {page_url:`https://familytripwise.com/${activityPath}`,model_path:"tools/page-generation/orlando-activity-data.mjs",automatic_fact_renewal:false,
    official: Object.entries(sources).map(([id,url])=>{const on=sourceCheckedOn[id] ?? (rateSourceIds.has(id)?ratesCheckedOn:checkedOn);return {id,url,checked_on:on,freshness:ageState(on,14,today)};}),
    reviews:reviewSignals.map(r=>({...r,retrieved_on:reviewsRetrievedOn,freshness:ageState(reviewsRetrievedOn,30,today)})),
    retired_reviews:retiredReviewSample,
    ticket_promotion:{...seaLifeTicket,freshness:ageState(seaLifeTicket.checked_on,7,today),limitation:"One posted package price; no child price, tax line or visit date. Recheck before booking."},
    unknowns:activities.filter(r=>r.budget===null).map(r=>({id:r.id,exact_family_cost:null})),
    limitation:"Dated published rates and rules, not confirmed operation, a complete checkout, firsthand experience or family suitability. Future-dated reports cannot use these as already observed."};
}
