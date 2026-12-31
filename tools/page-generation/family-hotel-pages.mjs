import { withInterviewBox } from "./interview-box.mjs";
import { unlinkCompetitorGuides } from "./competitor-guides.mjs";
// D90 (G27): a page shell may return a string (the site) or a record (some tests); only HTML strings are unlinked.
const unlinkIfHtml = (page) => (typeof page === "string" ? unlinkCompetitorGuides(page) : page);
import { readFileSync } from "node:fs";
import { contributorCredit } from "./contributors.mjs";
import { sanDiegoCurrentFeeNote, sanDiegoCurrentRoomNote } from "./san-diego-hotel-evidence.mjs";
import { googleHotelSample, googleOneNight, liveSample, dropDate, readReceipt, dollars, kidsText, stayRange, shortRangeCompact, shortSeen, seenText, stayEstimate } from "./google-hotel-samples.mjs";
import { weekendPrice, weekendLive } from "./weekend-hotel-samples.mjs";
import { easternDate } from "./sitemap.mjs";

// Parent interview box (owner D75): pageShell returns HTML; test shells return an object with the HTML in .body.
const withBox = (path, page, today) => typeof page === "string" ? withInterviewBox(path, page, today) : { ...page, body: withInterviewBox(path, page.body, today) };

export function createFamilyHotelPages({ esc, pageShell }) {
  const money = (value) => `$${value.toLocaleString("en-US")}`;
  // Q18 (2026-10-31): hotel pages that retired editorial bands show the older observed one-night
  // samples instead. Group figures are the lowest and highest observed sample (never widened).
  const sampleNumbers = (amount) => amount.match(/\d[\d,]*/g).map((value) => Number(value.replace(/,/g, "")));
  const sampleGlance = ({ id, hotels, intro, groups, caveat, basis }) => {
    const assigned = groups.flatMap((group) => group.names);
    const missing = hotels.filter((hotel) => !assigned.includes(hotel.name)).map((hotel) => hotel.name);
    if (missing.length || new Set(assigned).size !== assigned.length) throw new Error(`Sample glance must list every hotel once: ${missing.join(", ")}`);
    const items = groups.map(({ label, names }) => {
      const members = names.map((name) => {
        const hotel = hotels.find((entry) => entry.name === name);
        if (!hotel?.olderSample && !hotel?.glanceNote) throw new Error(`Sample glance hotel lacks an observed sample: ${name}`);
        return hotel;
      });
      // Las Vegas (Q18): a hotel without one exact comparable figure (glanceNote) is left out of the
      // group's figures and named in the small note instead.
      const priced = members.filter((hotel) => !hotel.glanceNote);
      if (!priced.length) throw new Error(`Sample glance group has no exact sample: ${label}`);
      const values = priced.flatMap((hotel) => sampleNumbers(hotel.olderSample.amount));
      const low = Math.min(...values);
      const high = Math.max(...values);
      const notes = members.map((hotel) => hotel.glanceNote ? `${hotel.shortName}: ${hotel.glanceNote}` : hotel.olderSample.glanceBasis ? `${hotel.shortName} ${hotel.olderSample.amount} ${hotel.olderSample.glanceBasis}` : hotel.olderSample.basis !== "total" ? `${hotel.shortName} ${hotel.olderSample.amount} is ${hotel.olderSample.basis}` : null).filter(Boolean);
      const figure = low === high ? money(low) : `${money(low)}–${money(high)}`;
      return { line: `            <li><strong>${figure}</strong> ${esc(label)} (${members.length} ${members.length === 1 ? "hotel" : "hotels"})${notes.length ? ` <small>(${esc(notes.join("; "))})</small>` : ""}</li>`, names: `<strong>${esc(label)}:</strong> ${esc(members.map((hotel) => hotel.name).join(", "))}` };
    });
    return `      <section id="${id}" class="container answer-box hotel-budget-glance" aria-label="Nightly budget at a glance">
          <p><strong>About how much a night?</strong> ${esc(intro)}</p>
          <ul>
${items.map((item) => item.line).join("\n")}
          </ul>
          <p>${esc(caveat)}</p>
          <details><summary>Hotels in each group and how the samples were collected</summary>${items.map((item) => `<p>${item.names}</p>`).join("")}<p>${esc(basis)}</p></details>
      </section>`;
  };
const sanDiegoFamilyHotels = [
  {
    name: "Bahia Resort Hotel",
    shortName: "Bahia",
    google: { prefix: "sd-bahia", title: "Bahia Resort Hotel", acrossSearches: true },
    category: "Big suite on the bay",
    area: "Mission Bay",
    priceRange: "Check live rate",
    olderSample: { amount: "$339", source: "Expedia/Travelocity", seen: "2026-07-18", party: "2 adults" },
    strengths: ["The Bay Family Suite has three queen beds, a sofa bed and two bathrooms", "Parking carries no separate charge, with one vehicle allowed per room", "Bay/pool/location positives recur in online review patterns"],
    tradeoffs: ["The Family Suite is two connected rooms; the hotel does not post a maximum occupancy", "Room age and cleanliness comments are mixed"],
    familySetup: "Official Bay Family Suite page lists 675 sq ft with three queen beds and a full-size sofa bed: a main suite with two queens, a pull-out sofa and a balcony, plus a connecting room with one queen. It has two bathrooms, a refrigerator, microwave, toaster, and self-parking for one vehicle. Travelocity says it sleeps 8; the hotel does not post a limit. Travelocity also lists two-queen rooms of 320 sq ft for 4 and junior suites with two queens and a sofa bed for 6. The FAQ lists a $48 resort fee and no parking charge.",
    priceNote: "Family Suite can price higher than a standard room.",
    reviewSignal: "Family positives around bay, pool, location, and staff; conflicts around room age, cleanliness, and room-to-room variability.",
    parentCheck: "Verify Family Suite availability, occupancy for your party, room condition, crib/rollaway policy, total price, room location, and current pool/beach operations.",
    mapQuery: "Bahia Resort Hotel San Diego",
    sources: ["BAH-1", "BAH-2", "BAH-P", "BAH-R"]
  },
  {
    name: "San Diego Mission Bay Resort",
    shortName: "Mission Bay Resort",
    google: { prefix: "sd-mission-bay", title: "San Diego Mission Bay Resort", acrossSearches: true },
    category: "Bayfront pool and wading pool",
    area: "Mission Bay",
    priceRange: "Check live rate",
    olderSample: { amount: "$374", source: "Expedia", seen: "2026-07-18", party: "2 adults" },
    strengths: ["Waterfront pool plus a shallow wading pool for the youngest kids", "Beach access and daily kids' crafts for a day without driving", "Good contrast against suite/kitchen urban hotels"],
    tradeoffs: ["Parking and resort fee add up quickly", "Online review patterns include crowding, beds, maintenance, and room-location noise conflicts"],
    familySetup: "Official materials list a waterfront pool, shallow wading pool, beach access, daily kids' crafts (Bayside Creative Corner), a $46 resort fee plus tax, $47 self-parking, limited $35 rollaways, up to six people per room, and connecting rooms that are not guaranteed. Travelocity lists two-queen rooms of 366 sq ft for 4, a two-queen suite with a sofa bed for 6, and free cribs.",
    priceNote: "Room choice and $47 parking can move the total.",
    reviewSignal: "Pool and bay positives, with conflicts around crowding, comfort, maintenance, room condition, and room-location/noise variability.",
    parentCheck: "Verify exact room/floor access, total price with parking, current pool/wading-pool operations, activity calendar, bedding requests, and cancellation terms.",
    mapQuery: "San Diego Mission Bay Resort",
    sources: ["MBR-1", "MBR-2", "MBR-P", "MBR-R"]
  },
  {
    name: "Hyatt Regency Mission Bay Spa and Marina",
    shortName: "Hyatt Mission Bay",
    google: { prefix: "sd-hyatt-mb", title: "Hyatt Regency Mission Bay Spa and Marina", acrossSearches: true },
    category: "Waterslides on the bay",
    area: "Mission Bay",
    priceRange: "Check live rate",
    olderSample: { amount: "$351", source: "Expedia", seen: "2026-07-18", party: null },
    strengths: ["Several outdoor pools with waterslides, open all year, weather permitting (hotel FAQ)", "Marina suite with two queens for 6 (Travelocity)", "Kid enjoyment and waterslides recur in online review patterns"],
    tradeoffs: ["The hotel does not post a parking price; Travelocity lists $55 a night", "Rollaways are not allowed in standard Queen rooms", "Fee/value, pool temperature/size, and room variability appear in conflicts"],
    familySetup: "Travelocity lists two-queen rooms of 335 sq ft for 4, a 600 sq ft Marina suite with two queens for 6, free cribs, parking at $55 a night, and a $150 deposit per night. The hotel lists a $46 resort fee and microwaves on request, and does not allow rollaways in standard Queen rooms. It does not post a parking price.",
    priceNote: "Room and suite choice can move the total.",
    reviewSignal: "Waterslide, pool, location, suite/space, and kid-enjoyment positives; conflicts around fees, parking friction, room/value variability, and immediate-area walkability.",
    parentCheck: "Verify the parking cost and deposit, waterslide height/hour rules, exact suite or room bedding, final total, cancellation, and room location relative to pool/elevator/event areas.",
    mapQuery: "Hyatt Regency Mission Bay Spa and Marina",
    sources: ["HY-1", "HY-2", "HY-3", "HY-P", "HY-R"]
  },
  {
    name: "Paradise Point Resort & Spa",
    shortName: "Paradise Point",
    google: { prefix: "sd-paradise", title: "Paradise Point Resort & Spa", acrossSearches: true },
    category: "Five pools and mini golf on the bay",
    area: "Mission Bay",
    priceRange: "Check live rate",
    olderSample: { amount: "$349", source: "Expedia", seen: "2026-07-18", party: null },
    strengths: ["Five heated pools (one adults-only), a mile of beach, mini golf and sports courts", "Two-queen rooms are larger than most here, about 450 to 460 sq ft (Travelocity)", "Multiple-pool and family-orientation positives recur"],
    tradeoffs: ["Large footprint may be helpful or annoying depending on kid age and assigned room", "Price/fee perception and room-condition variability appear in conflicts"],
    familySetup: "Travelocity lists two-queen rooms of about 450 to 460 sq ft for 4, and a 646 sq ft Garden Bungalow with a king and a sofa bed for 4; it also lists a $100 deposit per night. Official pages list a $46 fee included in the rate, $49 doorstep parking a night, five heated pools (one adults-only), free pack and plays (not reservable) and some connecting rooms.",
    priceNote: "Larger rooms and bayfront locations can move higher.",
    reviewSignal: "Family orientation, multiple pools, spacious rooms, beach access, and resort-village positives; conflicts around total price, amenity value, property scale, and room condition.",
    parentCheck: "Verify room location, total with parking, current pool/restaurant/activity operations, room condition, and any active redevelopment, renovation, or property-name change before booking.",
    mapQuery: "Paradise Point Resort San Diego",
    sources: ["PP-1", "PP-P", "PP-R"]
  },
  {
    name: "Catamaran Resort Hotel and Spa",
    shortName: "Catamaran",
    google: { prefix: "sd-catamaran", title: "Catamaran Resort Hotel and Spa", acrossSearches: true },
    category: "Bay beach near the ocean side",
    area: "Pacific Beach",
    priceRange: "Check live rate",
    olderSample: { amount: "$396", source: "Expedia/Hotels.com", seen: "2026-07-18", party: null },
    strengths: ["Some studios and suites have a kitchenette", "On the bay, close to Pacific Beach food and the ocean side", "Location positives recur in online review patterns"],
    tradeoffs: ["Cribs: the hotel says on request, not guaranteed; Travelocity says none", "Restaurant kitchen renovation from Nov 9, 2026: modified hours and a limited menu, no end date posted", "Older/musty-room and small-pool conflicts appear in public signals"],
    familySetup: "Official FAQ lists a $46 resort fee (unit not stated), $47 self-parking and $50 valet per day, and request-only cribs and rollaways, plus kitchenettes with a mini refrigerator, microwave, and more kitchen items on request for some studios/suites. Studios list two queens plus a sofa bed \"based on availability\"; suites one king plus a sofa bed. Travelocity lists two-queen rooms of 334 sq ft for 4, bay-front suites for 6, and says no cribs or rollaways are available, so get either confirmed in writing. From Nov 9, 2026 the resort is renovating its restaurant kitchen, so the restaurant runs modified hours with a limited menu (no end date posted).",
    priceNote: "Room view, renovation status, and weekend dates can move the total substantially.",
    reviewSignal: "Bay/beach location, Pacific Beach convenience, pool/arcade, tropical grounds, and family beach practicality positives; conflicts around older rooms, mustiness, pool size, and resort-value expectations.",
    parentCheck: "Verify exact room/building/renovation status, parking, room layout, sofa-bed availability, crib/rollaway handling, pool/beach operations, noise exposure, and final total.",
    mapQuery: "Catamaran Resort Hotel and Spa San Diego",
    sources: ["CAT-1", "CAT-2", "CAT-P", "CAT-R"]
  },
  {
    name: "Homewood Suites San Diego Downtown/Bayside",
    shortName: "Homewood",
    google: { prefix: "sd-homewood", title: "Homewood Suites by Hilton San Diego Downtown/Bayside", acrossSearches: true },
    category: "Kitchen suite Downtown",
    area: "Downtown / Little Italy",
    priceRange: "Check live rate",
    olderSample: { amount: "$265", source: "Expedia/Hotels.com", seen: "2026-07-18", party: "2 adults" },
    strengths: ["Free hot breakfast, and a full kitchen in every suite", "No resort fee listed, an outdoor pool and free cribs (Travelocity)", "Lower rough range than many resort options"],
    tradeoffs: ["No self-parking and $65 valet create car friction", "Breakfast variety/staffing, parking, noise, and maintenance appear in conflicts"],
    familySetup: "Official Hilton page lists all-suite setup, in-room kitchens, connecting rooms, cribs, and outdoor pool. Travelocity lists a studio with two queens (401 sq ft) for 4, a 1-bedroom with two queens (570 sq ft) for 6, and a 2-bedroom for 8. Confirm the door, beds and headcount for your suite.",
    priceNote: "$65 valet matters if you keep a car.",
    reviewSignal: "Suite, breakfast, location, pool/workout area, and family-friendly lobby positives; conflicts around valet cost, breakfast consistency, parking friction, noise, and maintenance.",
    parentCheck: "Verify exact suite layout, occupancy, final total with valet, breakfast hours/menu, pool availability, valet wait/oversize rules, routes to first activities, and room-noise request.",
    mapQuery: "Homewood Suites San Diego Downtown Bayside",
    sources: ["HWS-1", "HWS-P", "HWS-R"]
  },
  {
    name: "LEGOLAND Hotel or Castle Hotel",
    shortName: "LEGOLAND Castle Hotel",
    areaNote: "Castle Hotel room only",
    google: { prefix: "sd-legoland-hotel", title: "LEGOLAND® Castle Hotel", acrossSearches: true, cellNote: "Castle Hotel only. Both LEGOLAND hotels also sell packages, priced differently." },
    category: "Beside LEGOLAND",
    area: "Carlsbad / LEGOLAND",
    priceRange: "Check live rate",
    olderSample: null,
    strengths: ["Castle Hotel rooms put kids in their own area with a bunk bed and a pull-out trundle", "Breakfast is included, and the park is next door", "Strong child-theme positives appear in online review patterns"],
    tradeoffs: ["Not a clean San Diego city-base for zoo, Mission Bay, Downtown, or La Jolla days", "Package/per-person pricing must not be compared as a plain room rate"],
    familySetup: "Castle Hotel (LEGOLAND support pages): a king bed, a kids' area with a bunk bed and a pull-out trundle, a mini-fridge, and cribs on request. Themed rooms sleep 5 with at most 2 adults; suites sleep 7 with at most 4 adults. LEGOLAND Hotel: a pool heated to 80°F year-round, early park access, and capacity by exact room size. Parking is generally not included: current support lists $40 self-parking and $55 overnight valet, with named passholder exceptions.",
    priceNote: "Compare room, tickets, breakfast, and parking as one family total.",
    reviewSignal: "Child-theme, bunk/kids sleeping areas, breakfast convenience, activities, and park proximity positives; conflicts around value, parking cost, food quality, and whether more than one or two nights is worth it.",
    parentCheck: "Compare room-total versus package-per-person total, tickets, parking, exact capacity, breakfast crowding, pool hours, early-access rules, cancellation, and whether North County fits the rest of the itinerary.",
    mapQuery: "LEGOLAND Hotel California Carlsbad",
    sources: ["LEG-1", "LEG-2", "LEG-P", "LEG-R"]
  },
  {
    name: "Loews Coronado Bay Resort",
    shortName: "Loews",
    google: { prefix: "sd-loews", title: "Loews Coronado Bay Resort", acrossSearches: true },
    category: "Bayfront resort with 3 pools",
    area: "Coronado",
    priceRange: "Check live rate",
    olderSample: { amount: "$360", source: "Expedia", seen: "2026-07-18", party: null },
    strengths: ["Three heated pools: two for families, one for adults", "Free shuttles to Coronado Village and the beach, no booking needed for the Village", "Pool/service/family amenity positives recur in online review patterns"],
    tradeoffs: ["More isolated from Coronado Village and San Diego attractions than central bases", "Parking/fees and property-condition comments appear in conflicts"],
    familySetup: "Official pages list three heated pools (two family pools and one adult pool), no-reservation Coronado Village shuttle service, and free beach shuttle service. Travelocity lists rooms with two doubles (about 430 sq ft) for 4, 750 sq ft suites for 4, and free cribs. The beds are doubles, not queens.",
    priceNote: "Room view, season, parking, and Coronado logistics can move the total.",
    reviewSignal: "Pool, service, family amenities, toddler/family pool enjoyment, children's pool, crib, laundry, and supervised-activity positives; conflicts around isolation, parking/fees, and property condition.",
    parentCheck: "Verify rate-specific fee inclusion, applicable parking nights and processing charge, final total, shuttle hours, room/suite layout, pool/kids-program status, and driving plan.",
    mapQuery: "Loews Coronado Bay Resort",
    sources: ["LOEWS-1", "LOEWS-P", "LOEWS-R"]
  },
  {
    name: "La Jolla Shores Hotel",
    shortName: "La Jolla Shores",
    google: { prefix: "sd-la-jolla-shores", title: "La Jolla Shores Hotel", acrossSearches: true },
    category: "Beachfront in La Jolla",
    area: "La Jolla Shores",
    priceRange: "Check live rate",
    olderSample: { amount: "$406", source: "Expedia", seen: "2026-07-21", party: "2 adults" },
    strengths: ["Right on the beach at La Jolla Shores", "Two-queen rooms, plus some king rooms with a kitchenette", "Beach, location, staff, and refreshed-room positives recur in online review patterns"],
    tradeoffs: ["Travelocity lists weekday exterior renovation until Jun 5, 2027", "Parking availability, billed days and tax basis need checking", "Exact kitchen and sofa-bed setups remain room-specific"],
    familySetup: "Official room pages show two-queen rooms, king rooms with a kitchenette, and a one-bedroom suite with a sleeper sofa and full kitchen; none lists a maximum occupancy. Travelocity says the two-queen rooms (400 sq ft) sleep 4, and says exterior renovation runs until June 5, 2027, on weekdays in business hours, with the fitness room unavailable; dates may change. We found no such notice on the hotel's own site, so ask. The site lists a heated pool and hot tub (the children's wading pool seen in August was not in the text read Nov 14 or Dec 8, so ask).",
    priceNote: "Larger rooms and peak dates can move much higher.",
    reviewSignal: "Beach access, location, staff, and refreshed-room positives recur; fees, noise/value, and room-condition variability appear in conflicts.",
    parentCheck: "Ask about the exterior renovation near your room. Verify current pool operations, exact room kitchen and bedding, parking availability and billed days, rate-specific fee inclusion, final total, and cancellation terms.",
    mapQuery: "La Jolla Shores Hotel",
    sources: ["LJS-OFFICIAL-ROOMS", "LJS-OFFICIAL-FAQ", "LJS-OFFICIAL-POLICY", "LJS-PRICE-EXPEDIA", "LJS-REVIEWS-EXPEDIA", "LJS-REVIEWS-TRIPADVISOR"]
  },
  {
    name: "Hotel del Coronado",
    shortName: "Hotel del",
    google: { prefix: "sd-del", title: "Hotel del Coronado", acrossSearches: true },
    category: "Landmark beach resort",
    area: "Coronado Beach",
    priceRange: "Check live rate",
    olderSample: { amount: "$619", source: "Expedia", seen: "2026-07-21", party: "2 adults" },
    strengths: ["On Coronado Beach, with heated pools and a kids' program for ages 4 to 12", "Guaranteed connecting rooms you can pick or request, and free cribs", "Beach, setting, history, and resort-experience positives recur"],
    tradeoffs: ["The five room neighborhoods do not offer the same room or pool experience", "Crowding and value are recurring conflicts at a very high total price"],
    familySetup: "Five room neighborhoods differ in rooms and access; Shore House villas have one to three bedrooms (sleeping up to 4 to 11 by size), a living room with a sofa bed, and full kitchens. Official pages list guaranteed connecting selection/request, complimentary cribs, select rollaways, heated pools, an ages 4-12 program, a $50 mandatory charge per room per night, and restoration finished June 2025. Travelocity lists two-queen rooms for 4 from 270 sq ft (Victorian) to 400 sq ft (The Views), and a Victorian garden room with two queens and a sofa bed for 6.",
    priceNote: "Premium dates, views, villas, parking, and larger family layouts can move far higher.",
    reviewSignal: "Beach, setting, history, pools, and the resort experience recur positively; room-neighborhood fit, crowding, service consistency, and value recur as conflicts.",
    parentCheck: "Choose the exact neighborhood and room first, then verify pool access, connecting-room handling, final total with parking, kids-program schedule, and cancellation terms.",
    mapQuery: "Hotel del Coronado",
    sources: ["DEL-OFFICIAL-FAQ", "DEL-OFFICIAL-STAY", "DEL-OFFICIAL-SHORE-HOUSE", "DEL-PRICE-EXPEDIA", "DEL-REVIEWS-EXPEDIA", "DEL-REVIEWS-TRIPADVISOR"]
  },
  {
    name: "The Dana on Mission Bay",
    shortName: "The Dana",
    google: { prefix: "sd-dana", title: "The Dana on Mission Bay", acrossSearches: true },
    category: "Simple bay base with pools",
    area: "Mission Bay",
    priceRange: "Check live rate",
    olderSample: { amount: "$326", source: "Expedia", seen: "2026-07-21", party: "2 adults" },
    strengths: ["Lowest nightly fee of the resorts here, two heated pools and free cribs", "Many suites take 6; every room type we read lists its limit", "Location, pools, grounds, and family-activity positives recur"],
    tradeoffs: ["There are no full kitchens", "Room condition, parking walks, and fee/value perception vary"],
    familySetup: "Standard rooms (300 sq ft) list a four-person maximum; many junior suites and suites list up to six with sofa sleepers (Travelocity says 5 for the two-queen junior suite). Official pages list free cribs, request-only connecting rooms, refrigerators, microwaves and two heated pools, but no kitchens.",
    priceNote: "Suites and peak weekends can move higher.",
    reviewSignal: "Mission Bay location, pools, grounds, staff, and family activities recur positively; room size or condition, parking distance, and total-value concerns vary.",
    parentCheck: "Verify exact room layout and occupancy, rollaway availability, payable stay total, card authorization and release terms, connecting request, pool/activity schedule, and cancellation.",
    mapQuery: "The Dana on Mission Bay",
    sources: ["DANA-OFFICIAL-FAQ", "DANA-OFFICIAL-ROOMS", "DANA-PRICE-EXPEDIA", "DANA-REVIEWS-EXPEDIA", "DANA-REVIEWS-BOOKING", "DANA-REVIEWS-TRIPADVISOR"]
  },
  {
    name: "Manchester Grand Hyatt San Diego",
    shortName: "Manchester Grand Hyatt",
    google: { prefix: "sd-manchester", title: "Manchester Grand Hyatt San Diego", acrossSearches: true },
    category: "Big waterfront hotel",
    area: "Downtown / Seaport Village",
    priceRange: "Check live rate",
    olderSample: { amount: "$329", source: "Expedia", seen: "2026-07-21", party: "2 adults" },
    strengths: ["On the Downtown waterfront, beside Seaport Village", "Rooms with two doubles for 4, and suites for 5 or 6 (Travelocity)", "Views, location, and large-hotel convenience recur positively"],
    tradeoffs: ["Only Coastline Pool is operating; the second rooftop pool is closed for renovation, with no reopening date posted", "A large convention-hotel footprint can change the experience"],
    familySetup: "Travelocity lists rooms with two doubles (340 sq ft) for 4, a 1,040 sq ft Signature Suite for 6 and a Grand Suite for 5. It also says cribs are not available, so confirm one in writing. Hyatt's FAQ says Coastline Pool is the only pool operating and the second rooftop pool is closed for renovation, with no reopening date posted.",
    priceNote: "Family suites, parking, and high-demand Downtown dates can move higher.",
    reviewSignal: "Bay views, Downtown access, rooms, and hotel scale recur positively; renovation status, pool expectations, club or service consistency, and value recur as conflicts.",
    parentCheck: "Verify the exact room or suite, a crib if you need one, Coastline Pool access, whether the second rooftop pool has reopened, destination fee, parking, final total, and cancellation terms.",
    mapQuery: "Manchester Grand Hyatt San Diego",
    sources: ["MGH-OFFICIAL-MAIN", "MGH-OFFICIAL-ROOMS", "MGH-OFFICIAL-FAQ", "MGH-OFFICIAL-RENOVATION", "MGH-PRICE-EXPEDIA", "MGH-REVIEWS-EXPEDIA", "MGH-REVIEWS-BOOKING", "MGH-REVIEWS-TRIPADVISOR"]
  }
];

const sanDiegoHotelSources = [
  ["Bahia Resort Hotel FAQ", "https://www.bahiahotel.com/faqs"],
  ["Bahia Bay Family Suite", "https://www.bahiahotel.com/rooms/bay-family-suite"],
  ["San Diego Mission Bay Resort amenities", "https://www.missionbayresort.com/resort-amenities/"],
  ["San Diego Mission Bay Resort FAQ", "https://www.missionbayresort.com/faq/"],
  ["Hyatt Regency Mission Bay", "https://www.hyatt.com/hyatt-regency/en-US/sanis-hyatt-regency-mission-bay-spa-and-marina"],
  ["Hyatt Mission Bay rooms", "https://www.hyatt.com/hyatt-regency/en-US/sanis-hyatt-regency-mission-bay-spa-and-marina/rooms"],
  ["Hyatt Mission Bay policies", "https://www.hyatt.com/hyatt-regency/en-US/sanis-hyatt-regency-mission-bay-spa-and-marina/policies"],
  ["Paradise Point amenities", "https://paradisepoint.com/resort/beach-resort-amenities/"],
  ["Catamaran Resort FAQ", "https://www.catamaranresort.com/faqs"],
  ["Catamaran rooms", "https://www.catamaranresort.com/rooms/rooms-overview"],
  ["Catamaran Studio room", "https://www.catamaranresort.com/rooms/studio"],
  ["Homewood Suites Downtown/Bayside", "https://www.hilton.com/en/hotels/sanhahw-homewood-suites-san-diego-downtown-bayside/"],
  ["LEGOLAND Hotel", "https://www.legoland.com/california/places-to-stay/legoland-hotel/"],
  ["LEGOLAND Castle Hotel room types", "https://www.legoland.com/california/places-to-stay/legoland-castle-hotel/room-types/"],
  ["LEGOLAND hotel parking support", "https://california-support.legoland.com/hc/en-us/articles/360001573591-Is-parking-included-with-my-stay-at-the-LEGOLAND-California-Hotel-or-Castle-Hotel"],
  ["Loews Coronado Bay Resort", "https://www.loewshotels.com/coronado-bay-resort"],
  ["Loews Coronado Bay services and amenities", "https://www.loewshotels.com/coronado-bay-resort/discover/services-amenities"],
  ["Loews Coronado Bay FAQ", "https://www.loewshotels.com/coronado-bay-resort/faqs"],
  ["Loews Coronado Bay shuttle service", "https://www.loewshotels.com/coronado-bay-resort/shuttle-service"],
  ["La Jolla Shores Hotel accommodations", "https://www.ljshoreshotel.com/accommodations/"],
  ["La Jolla Shores Hotel beachfront rooms", "https://www.ljshoreshotel.com/beachfront/"],
  ["La Jolla Shores Hotel coastal-view rooms", "https://www.ljshoreshotel.com/coastal-view/"],
  ["La Jolla Shores Hotel FAQ", "https://www.ljshoreshotel.com/faqs/"],
  ["La Jolla Shores Hotel resort policies", "https://www.ljshoreshotel.com/resort-policies/"],
  ["La Jolla Shores price and verified-review context", "https://www.expedia.com/La-Jolla-Hotels-La-Jolla-Shores-Hotel.h25973.Hotel-Information"],
  ["La Jolla Shores recent-review context", "https://www.tripadvisor.com/Hotel_Review-g32578-d217262-Reviews-La_Jolla_Shores_Hotel-La_Jolla_San_Diego_California.html"],
  ["Hotel del Coronado FAQ", "https://www.hoteldel.com/faq/"],
  ["Hotel del Coronado rooms", "https://www.hoteldel.com/stay/"],
  ["Hotel del Coronado Shore House villas", "https://www.hoteldel.com/stay/shore-house/"],
  ["Hotel del Coronado price and verified-review context", "https://www.expedia.com/Coronado-Hotels-Hotel-Del-Coronado.h7496.Hotel-Information"],
  ["Hotel del Coronado recent-review context", "https://www.tripadvisor.com/Hotel_Review-g32250-d125137-Reviews-Hotel_Del_Coronado-Coronado_California.html"],
  ["The Dana on Mission Bay FAQ", "https://thedana.com/san-diego-hotel/faq/"],
  ["The Dana on Mission Bay rooms", "https://thedana.com/san-diego-accommodations/"],
  ["The Dana price and verified-review context", "https://www.expedia.com/San-Diego-Hotels-The-Dana-On-Mission-Bay.h40953.Hotel-Information"],
  ["The Dana recent-review context", "https://www.booking.com/reviews/us/hotel/the-dana-on-mission-bay.html"],
  ["The Dana additional review context", "https://www.tripadvisor.com/Hotel_Review-g60750-d83646-Reviews-The_Dana_on_Mission_Bay-San_Diego_California.html"],
  ["Manchester Grand Hyatt San Diego", "https://www.hyatt.com/grand-hyatt/en-US/sanrs-manchester-grand-hyatt-san-diego"],
  ["Manchester Grand Hyatt rooms", "https://www.hyatt.com/grand-hyatt/en-US/sanrs-manchester-grand-hyatt-san-diego/rooms"],
  ["Manchester Grand Hyatt FAQ", "https://www.hyatt.com/grand-hyatt/en-US/sanrs-manchester-grand-hyatt-san-diego/faqs"],
  ["Manchester Grand Hyatt renovation status", "https://www.hyatt.com/grand-hyatt/en-US/sanrs-manchester-grand-hyatt-san-diego/renovation"],
  ["Manchester Grand Hyatt price and verified-review context", "https://www.expedia.com/San-Diego-Hotels-Manchester-Grand-Hyatt-San-Diego.h12073.Hotel-Information"],
  ["Manchester Grand Hyatt recent-review context", "https://www.booking.com/reviews/us/hotel/manchester-grand-hyatt-san-diego.html"],
  ["Manchester Grand Hyatt additional review context", "https://www.tripadvisor.com/Hotel_Review-g60750-d80219-Reviews-Manchester_Grand_Hyatt_San_Diego-San_Diego_California.html"],
  ["LEGOLAND Castle Hotel rooms: beds and headcount", "https://california-support.legoland.com/hc/en-us/articles/360001585412-What-s-included-in-the-Knights-Dragons-Themed-rooms-in-the-LEGOLAND-Castle-Hotel"],
  ["LEGOLAND Castle Hotel room amenities", "https://california-support.legoland.com/hc/en-us/articles/360002438772-What-amenities-are-included-in-each-room-at-the-LEGOLAND-Castle-Hotel"],
  ["Bahia on Travelocity", "https://www.travelocity.com/San-Diego-Hotels-Bahia-Resort-Hotel.h18241.Hotel-Information"],
  ["Mission Bay Resort on Travelocity", "https://www.travelocity.com/San-Diego-Hotels-San-Diego-Mission-Bay-Resort.h25598.Hotel-Information"],
  ["Hyatt Regency Mission Bay on Travelocity", "https://www.travelocity.com/San-Diego-Hotels-Hyatt-Regency-Mission-Bay-Spa-And-Marina.h858.Hotel-Information"],
  ["Paradise Point on Travelocity", "https://www.travelocity.com/San-Diego-Hotels-Paradise-Point-Resort-Spa.h3731.Hotel-Information"],
  ["Catamaran on Travelocity", "https://www.travelocity.com/San-Diego-Hotels-Catamaran-Resort-And-Spa.h24669.Hotel-Information"],
  ["Homewood Downtown/Bayside on Travelocity", "https://www.travelocity.com/San-Diego-Hotels-Homewood-Suites-By-Hilton-San-Diego-DowntownBayside.h13155016.Hotel-Information"],
  ["Loews Coronado Bay on Travelocity", "https://www.travelocity.com/Coronado-Hotels-Loews-Coronado-Bay-Resort.h25840.Hotel-Information"],
  ["La Jolla Shores on Travelocity", "https://www.travelocity.com/La-Jolla-Hotels-La-Jolla-Shores-Hotel.h25973.Hotel-Information"],
  ["Hotel del Coronado on Travelocity", "https://www.travelocity.com/Coronado-Hotels-Hotel-Del-Coronado.h7496.Hotel-Information"],
  ["The Dana on Travelocity", "https://www.travelocity.com/San-Diego-Hotels-The-Dana-On-Mission-Bay.h40953.Hotel-Information"],
  ["Manchester Grand Hyatt on Travelocity", "https://www.travelocity.com/San-Diego-Hotels-Manchester-Grand-Hyatt-San-Diego.h12073.Hotel-Information"]
];

function googleMapsUrl(query) {
  return `https://www.google.com/maps/search/?api=1&amp;query=${encodeURIComponent(query)}`;
}

// O49 (owner D40, 2026-11-06): the old shared My Maps embed showed a personal account; the map check is now a table of
// area groups with one Google Maps search link per hotel (no account, no embed).
// G13 (2026-11-14): official pages re-read Nov 14 (docs/research/san-diego-hotel-facts-2026-11-14.md); each line names what is older.
// G13 (2026-12-15): rooms, headcount, parking and breakfast from Travelocity (docs/research/san-diego-hotel-rooms-fees-2026-12-15.md).
const sanDiegoFactsRead = {
  "Bahia Resort Hotel": "Hotel FAQ and Family Suite pages read Nov 14, 2026; headcount, breakfast and nightly fee from Travelocity, read Dec 15, 2026.",
  "San Diego Mission Bay Resort": "Hotel amenities and FAQ pages read Nov 14, 2026; room sizes, headcount, breakfast, cribs and nightly fee from a Travelocity copy dated Oct 17, 2026.",
  "Hyatt Regency Mission Bay Spa and Marina": "Hyatt FAQ and policies pages read Nov 14, 2026; rooms, parking, pool count, deposit and nightly fee from a Travelocity copy dated Oct 17, 2026.",
  "Paradise Point Resort & Spa": "Hotel amenities and FAQ pages read Nov 14, 2026; rooms, breakfast, deposit and nightly fee from a Travelocity copy dated Oct 26, 2026.",
  "Catamaran Resort Hotel and Spa": "Hotel FAQ read Nov 14, 2026 and room pages Nov 29, 2026; headcount, breakfast and nightly fee from a Travelocity copy dated Oct 17, 2026.",
  "Homewood Suites San Diego Downtown/Bayside": "Hilton hotel-info page read Nov 14, 2026; exact suite facts Oct 11, 2026; studio, headcount, cribs and fee check from a Travelocity copy dated Oct 8, 2026.",
  "LEGOLAND Hotel or Castle Hotel": "LEGOLAND support pages on Castle Hotel beds and headcount read Dec 15, 2026; LEGOLAND Hotel and parking pages read Nov 14, 2026.",
  "Loews Coronado Bay Resort": "Hotel FAQ and amenities pages read Nov 14, 2026 (fee, parking, pools); room sizes, headcount and cribs from a Travelocity copy dated Oct 21, 2026.",
  "La Jolla Shores Hotel": "Hotel pages read Nov 14 and Dec 8, 2026; headcount, breakfast, nightly fee and exterior-work dates from a Travelocity copy dated Oct 14, 2026.",
  "Hotel del Coronado": "Hotel FAQ read Nov 14, 2026; Shore House page re-read Dec 8, 2026; rooms, parking, breakfast and nightly fee from a Travelocity copy dated Oct 21, 2026.",
  "The Dana on Mission Bay": "Hotel FAQ read Nov 14, 2026 and rooms page Dec 8, 2026; breakfast and nightly fee from a Travelocity copy dated Oct 18, 2026.",
  "Manchester Grand Hyatt San Diego": "Hyatt FAQ read Nov 14, 2026 (pools); rooms, parking, breakfast, cribs and nightly fee from a Travelocity copy dated Oct 21, 2026."
};

// What a family of 4 compares after the price. fee: null = none listed or stated where we looked, never "no fee".
// park: the cheapest listed price for one car; 0 = free.
const sanDiegoBasics = {
  Bahia: { label: "Bahia Resort", tags: "free parking", room: "2 queens. Or Bay Family Suite: 3 queens + sofa bed (sleeps 8)", fee: 55.08, parking: "Free, one car", park: 0, breakfast: "Extra: about $10–$30 each", pool: "Heated" },
  "Mission Bay Resort": { label: "Mission Bay Resort", tags: "kids' crafts", room: "2 queens", fee: 52.88, parking: "Self $47", park: 47, breakfast: "Extra: about $8–$25 each", pool: "Bayfront, plus a shallow kids' pool" },
  "Hyatt Mission Bay": { label: "Hyatt Regency Mission Bay", tags: "waterslides", room: "2 queens. Or Marina suite: 2 queens (sleeps 6)", fee: 52.91, parking: "Self or valet $55", park: 55, breakfast: "Extra: price not listed", pool: "3 pools with waterslides" },
  "Paradise Point": { label: "Paradise Point", tags: "larger rooms", room: "2 queens. Or bungalow: king + sofa bed", fee: 52.92, feeNote: "The hotel says its $46 fee is already in its own rate", parking: "Self $49", park: 49, breakfast: "Extra: about $15–$30 each", pool: "5 heated, one adults-only" },
  Catamaran: { label: "Catamaran Resort", tags: "some kitchenettes", room: "2 queens. Or bay-front suite: 2 doubles + sofa bed (sleeps 6)", fee: 52.79, parking: "Self $47, valet $50", park: 47, breakfast: "Extra: about $10–$50 each", pool: "One outdoor" },
  Homewood: { label: "Homewood Suites Downtown/Bayside", tags: "kitchen · free breakfast", room: "Studio: 2 queens. Or 1-bedroom: 2 queens (sleeps 6)", fee: null, parking: "Valet only, $65", park: 65, breakfast: "Free, hot", pool: "One outdoor" },
  "LEGOLAND Castle Hotel": { label: "LEGOLAND Castle Hotel", tags: "bunk beds · free breakfast", room: "King + kids' bunk bed and trundle (sleeps 5, at most 2 adults)", fee: null, parking: "Self $40, valet $55", park: 40, breakfast: "Free", pool: "Heated at the LEGOLAND Hotel; ask about the Castle's" },
  Loews: { label: "Loews Coronado Bay", tags: "free beach shuttle", room: "2 doubles", fee: 45, feeText: "$45 plus tax", parking: "Self $50, valet $55, plus tax", park: 50, breakfast: "Extra: price not listed", pool: "3 heated, one adults-only" },
  "La Jolla Shores": { label: "La Jolla Shores Hotel", tags: "on the beach", room: "2 queens. Exterior work listed to June 5, 2027", fee: 63.42, parking: "Self $55", park: 55, breakfast: "Extra: about $10–$35 an adult, $12–$25 a child", pool: "Heated" },
  "Hotel del": { label: "Hotel del Coronado", tags: "on the beach · kids' program", room: "2 queens: 270 sq ft in the Victorian, 400 in The Views", fee: 55.9, parking: "Self $59, valet $79", park: 59, breakfast: "Extra: about $52–$60 an adult, $25–$30 a child", pool: "Heated" },
  "The Dana": { label: "The Dana on Mission Bay", tags: "2 pools · lower fee", room: "2 queens. Or suites (many sleep 6)", fee: 28.74, parking: "Self $35", park: 35, breakfast: "Extra: about $15–$25 an adult, $10–$12 a child", pool: "2 heated" },
  "Manchester Grand Hyatt": { label: "Manchester Grand Hyatt", tags: "waterfront", room: "2 doubles", fee: 54.49, parking: "Self $45, valet $65", park: 45, breakfast: "Extra: about $33 an adult, $17 a child", pool: "One open; the second is closed" }
};
const sanDiegoBasic = (hotel) => sanDiegoBasics[hotel.shortName];
const sanDiegoFeeText = (hotel) => { const { fee, feeText } = sanDiegoBasic(hotel); return feeText ? `${feeText} a night` : fee === null ? "None listed" : `About $${Math.round(fee)} a night`; };
const sanDiegoFeeHotels = sanDiegoFamilyHotels.filter((hotel) => sanDiegoBasic(hotel).fee !== null);
const sanDiegoFeeRange = (() => { const all = sanDiegoFeeHotels.map((hotel) => Math.round(sanDiegoBasic(hotel).fee)); return `$${Math.min(...all)}–$${Math.max(...all)}`; })();
const sanDiegoParkRange = (() => { const all = Object.values(sanDiegoBasics).map((item) => item.park).filter(Boolean); return `$${Math.min(...all)}–$${Math.max(...all)}`; })();
// Two nights with the nightly fee and one car. Google does not say whether its price has the fee already, so the sum is a ceiling for it.
const sanDiegoCarTotal = (hotel, today) => {
  const w = sanDiegoCity.setPrice(hotel, "weekend", today), { fee, park } = sanDiegoBasic(hotel);
  return w?.both ? w.total + Math.round((fee ?? 0) * 2) + park * 2 : null;
};
// feeNote: the hotel says its rate already has the fee, so the total is a range (without the fee to with it).
const sanDiegoCarText = (hotel, today) => {
  const total = sanDiegoCarTotal(hotel, today), { fee, feeNote } = sanDiegoBasic(hotel);
  return total === null ? "" : feeNote ? `≈\u00a0${dollars(total - Math.round(fee * 2))}–${dollars(total)}` : `≈\u00a0${dollars(total)}`;
};

const sanDiegoMapGroup = (area) => /Downtown/.test(area) ? "Downtown" : /Coronado/.test(area) ? "Coronado" : area;
const sanDiegoMapRows = (hotels) => {
  const groups = new Map();
  hotels.forEach((hotel) => {
    const group = sanDiegoMapGroup(hotel.area);
    if (!groups.has(group)) groups.set(group, []);
    groups.get(group).push(`<a class="text-link" href="${googleMapsUrl(hotel.mapQuery)}">${esc(hotel.name)}</a>`);
  });
  return [...groups].map(([group, links]) => `          <div><dt>${esc(group)}</dt><dd>${links.join("<br>")}</dd></div>`).join("\n");
};

const sanDiegoHomewoodName = "Homewood Suites San Diego Downtown/Bayside";
const sanDiegoToday = process.env.FT_BUILD_DATE || easternDate();

function sanDiegoFamilyHotelPage(today = sanDiegoToday) {
  const hotels = sanDiegoFamilyHotels;
  const homewoodFive = sanDiegoHomewoodFive(today);
  const city = sanDiegoCity;
  const holidayList = city.holidayNames(hotels, today);
  const priced = hotels.map((hotel) => ({ hotel, w: city.setPrice(hotel, "weekend", today) })).filter((row) => row.w?.both).sort((a, b) => a.w.average - b.w.average);
  const liveFour = priced.length > 0;
  const pickPrice = (name) => {
    const hotel = hotels.find((entry) => entry.shortName === name);
    const w = city.setPrice(hotel, "weekend", today);
    return `${name}${w?.any ? ` ${city.figure(w).replace("≈ ", "≈\u00a0")}${w.both ? "" : ` (${city.oneNight(w)})`}` : ""}`;
  };
  const summaryPrice = (w) => w?.any ? `<strong>${esc(city.figure(w))} a night</strong> <small>${w.both ? `2 nights ≈ ${dollars(w.total)} · weekend estimate` : `${city.oneNight(w)} · estimate`}</small>` : `<strong class="no-price">${w ? "No price shown" : "No current price"}</strong> <small>check live rate</small>`;
  const byPrice = hotels.map((hotel, index) => ({ hotel, index, w: city.setPrice(hotel, "weekend", today) })).sort((a, b) => (a.w?.any ? a.w.average : Infinity) - (b.w?.any ? b.w.average : Infinity));
  const hotelCards = byPrice.map(({ hotel, index, w }) => {
    const feeNote = sanDiegoCurrentFeeNote(hotel.name);
    const roomNote = sanDiegoCurrentRoomNote(hotel.name);
    const basic = sanDiegoBasic(hotel), carTotal = sanDiegoCarTotal(hotel, today);
    return `          <details class="detail-card hotel-card" id="san-diego-hotel-${index + 1}" style="scroll-margin-top: 80px">
            <summary style="cursor: pointer;">
              <span class="eyebrow" style="display: block;">${esc(hotel.category)}</span>
              <h3 class="hotel-card-title">${esc(hotel.name)}</h3>
              <span style="display: block; margin-top: 6px;">${esc(`${hotel.area} · ${basic.tags}`)}</span>
              <span class="hotel-card-price">${summaryPrice(w)}</span>
            </summary>
            <dl class="hotel-facts">
              <div><dt>Room for 4</dt><dd>${esc(basic.room)}</dd></div>
              <div><dt>Weekend price</dt><dd>${w?.any ? `<small>${esc(`Family of 4, ${g18Sets.weekend.label}. ${city.weekendDetail(w)}. Google Hotels estimate, not a quote${hotel.google.cellNote ? `. ${hotel.google.cellNote}` : ""}`)}</small> ${q18LiveLink(hotel)}` : city.noPrice(hotel, today)} · <a href="#price-basis">Price basis</a>${hotel.name === sanDiegoHomewoodName && homewoodFive ? `<details class="hotel-price-more"><summary>Family of 5 price</summary><small class="hotel-price-sample">${esc(homewoodFive.text)}</small></details>` : ""}</dd></div>
              <div><dt>Nightly hotel fee</dt><dd>${esc(sanDiegoFeeText(hotel))}${basic.feeNote ? ` <small>${esc(basic.feeNote)}</small>` : ""}</dd></div>
              <div><dt>Parking a day</dt><dd>${esc(basic.parking)}</dd></div>
              <div><dt>Breakfast</dt><dd>${esc(basic.breakfast)}</dd></div>
              <div><dt>Pool</dt><dd>${esc(basic.pool)}</dd></div>${carTotal ? `
              <div class="hotel-fact-wide"><dt>2 nights with a car</dt><dd>${sanDiegoCarText(hotel, today)}${basic.fee === null ? "" : basic.feeNote ? ", the higher figure if the hotel fee is extra" : " if the hotel fee is extra"} <small>Google price + parking${basic.fee === null ? "" : " + hotel fee"}, before any tax Google left out</small></dd></div>` : ""}
              <div><dt>Map</dt><dd><a href="${googleMapsUrl(hotel.mapQuery)}">Open in Google Maps</a></dd></div>
            </dl>
            <section><h4>Why compare it</h4><ul>${hotel.strengths.slice(0, 2).map((item) => `<li>${esc(item)}</li>`).join("")}</ul></section>
            <details class="hotel-more"><summary>Room details, fees and what to confirm</summary><p>${esc(hotel.familySetup)}</p>${feeNote ? `<p class="hotel-fee-note">${esc(feeNote.text)} ${feeNote.sourceUrls.map((url, index) => `<a href="${esc(url)}">Fee source ${index + 1}</a>`).join("; ")}</p>` : ""}${roomNote ? `<details class="hotel-room-more"><summary>Exact room facts and what to confirm</summary><p class="hotel-room-note" data-room-policy="homewood-bayside">${esc(roomNote.text)} <a href="${esc(roomNote.sourceUrl)}">Exact-suite source</a>; <a href="${esc(roomNote.policySourceUrl)}">Hotel policy source</a>.</p></details>` : ""}<p>${esc(hotel.priceNote)} ${esc(hotel.parentCheck)}</p></details>
            <details class="hotel-more"><summary>Themes in sampled online reviews</summary><p>${esc(hotel.reviewSignal)}</p></details>
            <p class="hotel-facts-date">${esc(sanDiegoFactsRead[hotel.name])}</p>
          </details>`;
  }).join("\n");

  const comparisonRows = byPrice.map(({ hotel, index }) => {
    const basic = sanDiegoBasic(hotel);
    return `              <tr>
                <td><a href="#san-diego-hotel-${index + 1}">${esc(basic.label).replaceAll("/", "/<wbr>")}</a><small>${esc(hotel.area)}${/^Free/.test(basic.breakfast) ? "<br>Free breakfast" : ""}</small></td>
                <td>${city.compactPriceCell(hotel, today)}<small>${esc(basic.fee === null ? "No fee listed" : `Hotel fee: ${sanDiegoFeeText(hotel).replace(" a night", "").toLowerCase()}`)}</small>${sanDiegoCarTotal(hotel, today) ? `<small class="with-car">2 nights with ${basic.fee === null ? "car" : "car + fee"}: <b>${sanDiegoCarText(hotel, today)}</b></small>` : ""}</td>
                <td>${esc(basic.room)}<small class="chi-phone-parking">${basic.park === 0 ? "Free parking" : `${/^Valet/.test(basic.parking) ? "Valet parking" : "Parking"} ${/\$.*\$/.test(basic.parking) ? "from " : ""}$${basic.park} a day`}</small></td>
                <td>${esc(basic.parking)}</td>
              </tr>`;
  }).join("\n");

  // A first pick a parent can act on: only while the price data puts Bahia or Homewood lowest for two nights (Homewood from Dec 17).
  const named = (name) => hotels.find((hotel) => hotel.shortName === name);
  const homewoodFirst = priced[0]?.hotel.shortName === "Homewood";
  const startHere = priced[0]?.hotel.shortName === "Bahia" ? `          <li><span class="pick-chip">Start here</span> <span>${esc(pickPrice("Bahia"))}: lowest 2-night price here, free parking, on the bay. The catch: a hotel fee of about $55 a night, and reviews are mixed on room age</span></li>
` : homewoodFirst ? `          <li><span class="pick-chip">Start here</span> <span>${esc(pickPrice("Homewood"))}: lowest 2-night price here, full kitchen, free hot breakfast, no hotel fee listed. The catch: it is downtown, not on a beach, and parking is valet only, ${dollars(sanDiegoBasics.Homewood.park)} a day</span></li>
` : "";
  const [bahiaTotal, castleTotal, homewoodTotal, danaTotal] = ["Bahia", "LEGOLAND Castle Hotel", "Homewood", "The Dana"].map((name) => sanDiegoCarTotal(named(name), today));
  const carExample = bahiaTotal && castleTotal && homewoodTotal ? `
        <p class="price-basis"><strong>2 nights with a car:</strong> Bahia ≈&nbsp;${dollars(bahiaTotal)} if its hotel fee is extra; LEGOLAND Castle (Carlsbad) ≈&nbsp;${dollars(castleTotal)}; Homewood ≈&nbsp;${dollars(homewoodTotal)}. The last two include breakfast. Estimates, before any tax Google left out.</p>` : bahiaTotal && homewoodTotal && danaTotal ? `
        <p class="price-basis"><strong>2 nights with a car:</strong> Homewood ≈&nbsp;${dollars(homewoodTotal)}, breakfast included; The Dana ≈&nbsp;${dollars(danaTotal)} and Bahia ≈&nbsp;${dollars(bahiaTotal)} if their hotel fees are extra. Estimates, before any tax Google left out.</p>` : "";

  const itemListJson = {
    "@context": "https://schema.org",
    "@type": "ItemList",
    name: "San Diego family hotel options",
    itemListElement: hotels.map((hotel, index) => ({
      "@type": "ListItem",
      position: index + 1,
      name: hotel.name,
      description: (() => { const w = city.setPrice(hotel, "weekend", today); return `${hotel.category}; ${w?.any ? `Google Hotels listing ${city.figure(w)} per night${w.both ? "" : `, ${city.oneNight(w)}`} for ${q18Party} (${g18Sets.weekend.label}), seen ${sanDiegoSeenLong}; estimate, not a quote${hotel.google.cellNote ? `. ${hotel.google.cellNote}` : ""}` : "no current family-of-4 price shown; check live rate"}`; })()
    }))
  };

  const holidayTables = [city.holidayTable(hotels, "christmas", "Christmas weekend, Dec 25–27, 2026", "Fri Dec 25", "Sat Dec 26", today, true), city.holidayTable(hotels, "newYear", "New Year's weekend, Jan 1–3, 2027", "Fri Jan 1", "Sat Jan 2", today, true)].join("");
  const holiday = holidayTables ? `      <section id="san-diego-holiday-prices" class="container page-section" style="scroll-margin-top: 80px">
        <div class="section-heading"><p class="eyebrow">Holiday prices</p><h2>${holidayList.join(" and ")} weekend${holidayList.length > 1 ? "s" : ""}</h2></div>
        <p class="hotel-holiday-note">One night, family of 4 (${esc(q18Party)}). Google Hotels, seen ${sanDiegoSeen}: estimates, not quotes. Prices and rooms change fast; check live. Open a weekend for each hotel.</p>
        <div class="detail-card-grid hotel-card-grid" style="grid-template-columns: 1fr;">
${holidayTables}        </div>
        <details class="hotel-more"><summary>Reading these tables</summary><p>Two figures in a cell mean two searches differed. &quot;No price&quot; means none was shown on ${sanDiegoSeen}, not sold out.</p></details>
      </section>
` : "";

  const body = `    <main id="main">
      <section id="san-diego-hotel-intro" class="page-hero hotel-hero">
        <div class="container">
          <p class="eyebrow">San Diego · where to stay with kids</p>
          <h1>San Diego Family Hotels</h1>
          ${contributorCredit()}
          <p>${esc(liveFour ? (holidayList.length ? "12 hotels for a family of 4, with weekend and holiday prices" : "12 hotels for a family of 4, with weekend prices") : "12 hotels for a family of 4")}: pick by kitchen, pool, beach or LEGOLAND.</p>
        </div>
      </section>
${city.glance(hotels, [
    { label: "Downtown hotels", names: ["Homewood Suites San Diego Downtown/Bayside", "Manchester Grand Hyatt San Diego"] },
    { label: "Mission Bay and Pacific Beach resorts", names: ["The Dana on Mission Bay", "Bahia Resort Hotel", "Hyatt Regency Mission Bay Spa and Marina", "San Diego Mission Bay Resort", "Paradise Point Resort & Spa", "Catamaran Resort Hotel and Spa"] },
    { label: "At LEGOLAND, Carlsbad", names: ["LEGOLAND Hotel or Castle Hotel"] },
    { label: "Coronado beachfront", names: ["Hotel del Coronado"] },
    { label: "Coronado bayfront and La Jolla", names: ["Loews Coronado Bay Resort", "La Jolla Shores Hotel"] }
  ], today)}
      <section class="container media-section hero-photo-section">
        <figure class="licensed-photo hero-photo">
          <img src="../images/san-diego-hotel-del-coronado-2019.webp" style="object-position:50% 48%" alt="The Hotel del Coronado seen from Coronado Beach: a long white Victorian building with a red cone-shaped roof, palm trees, and people on the sand." loading="eager" fetchpriority="high" decoding="async" width="1600" height="742">
          <figcaption>Hotel del Coronado, one of the 12 hotels below, from Coronado Beach, October 2019 (an older photo). Photo: Beyond My Ken via <a href="https://commons.wikimedia.org/wiki/File:2019_Hotel_del_Coronado_from_beach.jpg">Wikimedia Commons</a>, <a href="https://creativecommons.org/licenses/by-sa/4.0/">CC BY-SA 4.0</a>. Resized and cropped to fit.</figcaption>
        </figure>
      </section>
      <section id="san-diego-hotel-answer" class="container answer-box price-answer" aria-label="Short answer">
        <p class="pick-heading"><strong>Pick by trip style</strong>${liveFour ? " (family of 4, a night, Jan 22–24)" : ""}</p>
        <ul class="pick-list">
${startHere}${homewoodFirst ? "" : `          <li><span class="pick-chip">Full kitchen</span> <span>${esc(pickPrice("Homewood"))}: full kitchen, free hot breakfast, no hotel fee listed</span></li>
`}          <li><span class="pick-chip">Pools or slides</span> <span>${esc(["The Dana", "Paradise Point", "Hyatt Mission Bay", "Mission Bay Resort"].map(pickPrice).join(", "))}</span></li>
          <li><span class="pick-chip">On the beach</span> <span>${esc(pickPrice("Hotel del"))}; La Jolla Shores (no price shown; Travelocity lists weekday exterior work to June 5, 2027)</span></li>
          <li><span class="pick-chip">LEGOLAND first</span> <span>${esc(pickPrice("LEGOLAND Castle Hotel"))}: kids' bunk beds, free breakfast; park tickets not included</span></li>
          <li><span class="pick-chip">5 or 6 in one unit</span> <span>LEGOLAND Castle room (5, at most 2 adults), Homewood 1-bedroom, Hyatt Marina suite or a Dana suite (6), Bahia Family Suite (8). <a href="./san-diego-family-hotel-rooms.html">Compare rooms by setup</a></span></li>
        </ul>
        <p class="price-basis"><strong>Main catch:</strong> ${sanDiegoFeeHotels.length} of the 12 charge a nightly hotel fee, about ${sanDiegoFeeRange}. Google may not include it.</p>
        <p class="price-basis"><strong>Parking:</strong> free at Bahia, ${sanDiegoParkRange} a day elsewhere.${liveFour ? " Google's price names no room, so a suite can cost more." : ""}</p>${carExample}
      </section>
      <section class="container trust-panel" aria-label="Review status">
        <p><strong>Hotel facts checked:</strong> November 14 to December 15, 2026; some booking-site pages are October copies (dates in each card). <strong>Online-review themes sampled:</strong> July 18-21, 2026. ${liveFour ? `<strong>Google family prices seen:</strong> ${sanDiegoSeenLong}.` : "No current family price shown."}</p>
      </section>
      <section id="hotel-comparison" class="band" data-glance-first>
        <div class="container">
          <div class="section-heading">
            <p class="eyebrow">Comparison</p>
            <h2>Quick hotel comparison</h2>
          </div>
          <p class="review-label">${liveFour ? `Cheapest first, per night, 2 adults + kids 5 and 8, ${esc(g18Sets.weekend.label)}. Google Hotels, seen ${sanDiegoSeen}: estimates, not quotes.` : "No current family price shown: check the live rate."} <a href="#price-basis">Price basis</a> · <a href="#san-diego-hotel-cards">Live rates in each hotel card</a>.</p>
          <div class="comparison-scroll" role="region" aria-label="San Diego hotel comparison" tabindex="0">
            <table class="comparison-table hotel-comparison sd-compare nyc-compare chi-compare">
              <thead><tr><th>Hotel</th><th>Weekend price (family of 4)</th><th>Room for 4</th><th>Parking a day</th></tr></thead>
              <tbody>
${comparisonRows}
              </tbody>
            </table>
          </div>
          <p class="review-label chi-table-note">${liveFour ? "Google does not name the room it priced, so the room shown may cost more. " : ""}Most nightly fees and "sleeps" numbers come from Travelocity, whose fee lists may be incomplete; tax may be extra. "No fee listed" means we saw none, so ask. "With car + fee" counts the fee as extra; if Google already included it, you pay less. Sources and dates are in each hotel card.</p>
          <details id="price-basis" style="scroll-margin-top: 80px"><summary>Full price basis</summary><p>${esc(sanDiegoPriceBasisFor(today))}</p></details>
          <details><summary>Spreadsheet copy</summary><p><a href="../downloads/san-diego-family-hotels.csv" download>Download the twelve-hotel comparison (.csv)</a>. Same prices as this page.</p></details>
        </div>
      </section>
${holiday}      <section class="container page-section rank-ready-section">
        <div class="section-heading">
          <p class="eyebrow">Where to base</p>
          <h2>One base or split?</h2>
        </div>
        <ul class="sd-routing">
          <li><strong>One base</strong> works when most days are in the city or at the coast. Mission Bay is bay beach; La Jolla Shores and Hotel del are on the ocean.</li>
          <li><strong>A night or two in Carlsbad</strong> makes sense only when LEGOLAND is the main event. Check the drive for your dates before you move rooms.</li>
        </ul>
        <p><a class="text-link" href="../where-to-stay/san-diego-with-kids.html">Compare San Diego stay areas first</a></p>
      </section>
      <section class="container page-section">
        <div class="section-heading">
          <p class="eyebrow">Hotels by area</p>
          <h2>The 12 hotels by area, each opens in Google Maps</h2>
        </div>
        <dl class="snapshot" aria-label="San Diego hotels by area">
${sanDiegoMapRows(hotels)}
        </dl>
        <p class="review-label" style="margin-top: var(--s-4)">Each name opens a Google Maps search for that hotel. Check drive times on your own dates.</p>
      </section>
      <section id="san-diego-hotel-cards" class="container page-section" style="scroll-margin-top: 80px">
        <div class="section-heading">
          <p class="eyebrow">Hotel cards</p>
          <h2>All 12 hotels${liveFour ? ", lowest weekend price first" : ""}</h2>
        </div>
        <p>Open a hotel for its room setup, live rate, review themes and what to confirm.</p>
        <div class="detail-card-grid hotel-card-grid" style="grid-template-columns: 1fr;">
${hotelCards}
        </div>
      </section>
      <section class="container page-section source-section">
        <div class="section-heading">
          <p class="eyebrow">Sources checked</p>
          <h2>How the hotel information was checked</h2>
        </div>
        <p>We read each hotel's official FAQ, fee or amenities pages on November 14, 2026, and booking-site listings on December 15, 2026. Several listings are stored October copies; each card gives its dates.</p>
        <details class="detail-card hotel-card"><summary><strong class="hotel-card-title">Method and all sources</strong></summary>
        <ul>
          <li>Room pages read November 29 (Catamaran) or December 8, 2026 (Dana, Hotel del, La Jolla Shores, LEGOLAND Castle); the Hyatts' room pages block automated reading, so their rooms come from Travelocity.</li>
          <li>The "Room for 4" headcounts come from Travelocity, except LEGOLAND Castle and The Dana (their own pages). Nightly fees come from Travelocity, except Loews (its own $45 plus tax). Hotels' own pages list lower figures, $46 to $50 at most resorts and $25 at The Dana; some say "plus tax", others do not say. Paradise Point says its fee is already in its own rate.</li>
          <li>"2 nights with a car" adds two nights of the cheapest parking listed and the hotel fee to Google's price. If Google already counted the fee, you pay less.</li>
          <li><span data-room-source-scope>The Homewood card's separate October 11, 2026 exact-suite check covers sleeping spaces and kitchen equipment only; its review sample keeps its July date.</span> </li>
          <li>Fee notes: Loews, La Jolla Shores and Dana fees re-read November 14 (first checked October 6, October 5 and October 8); Dana's card-authorization policy and Loews's $1.99 processing fee keep their October dates. Neither Hyatt posts a parking amount on pages we could read, so theirs comes from Travelocity.</li>
          <li>Reviews paraphrase a small directional sample, not representative ratings or firsthand stays.</li>
        </ul>
        <ul class="source-list">
${sanDiegoHotelSources.map(([label, href]) => `          <li><a href="${esc(href)}">${esc(label)}</a></li>`).join("\n")}
          <li><a href="https://commons.wikimedia.org/wiki/File:2019_Hotel_del_Coronado_from_beach.jpg">Hotel del Coronado photo source and attribution</a> by Beyond My Ken; <a href="https://creativecommons.org/licenses/by-sa/4.0/">CC BY-SA 4.0 license</a></li>
          <li>Google Hotels listing prices via DataForSEO, seen ${sanDiegoSeenLong}${homewoodFive ? ", including the Homewood family-of-5 listing" : ""}.</li>
          <li>Quotes and dates for the December 15, 2026 reads: docs/research/san-diego-hotel-rooms-fees-2026-12-15.md in github.com/agarg21/family-tripwise.</li>
          <li>Public Expedia, Hotels.com, KAYAK, Tripadvisor, Booking.com, Hyatt review, Tripster, and KidTripster pages sampled July 18-21, 2026 for online-review context.</li>
        </ul>
        </details>
      </section>
      <script type="application/ld+json">${JSON.stringify(itemListJson)}</script>
    </main>`;

  return pageShell({
    title: "Top Family Hotels in San Diego: 12 Options by Trip Style",
    description: "Compare 12 San Diego family hotels: weekend price for a family of 4, the room that fits 4, hotel fees, parking, breakfast and pools.",
    canonical: "where-to-stay/san-diego-family-hotels.html",
    body
  });
}

const lasVegasFamilyHotels = [
  {
    name: "Mandalay Bay Resort and Casino",
    google: { prefix: "lv-mandalay-bay", title: "Mandalay Bay" },
    category: "Pool-and-attraction resort",
    area: "South Strip",
    priceRange: "Check live rate",
    olderSample: { amount: "$106", basis: "total", source: "Expedia" },
    shortName: "Mandalay Bay",
    strengths: ["The 11-acre beach complex and Shark Reef can make the hotel part of the itinerary", "Official two-queen rooms list space for four"],
    familySetup: "Official materials list 550 sq ft two-queen rooms for up to four, plus an 11-acre beach complex with a wave pool, lazy river, pools, and Shark Reef on site.",
    reviewSignal: "Beach, pool, and room-size positives recur; check-in or service waits, noise, seasonal pool limits, and value when water features are closed appear as conflicts.",
    priceNote: "Weekends, events, and larger rooms can cost far more than the dates shown.",
    parentCheck: "Confirm which pools and water features operate on the exact dates, room occupancy, final total, parking, and the casino-floor path.",
    mapQuery: "Mandalay Bay Resort Las Vegas"
  },
  {
    name: "Four Seasons Hotel Las Vegas",
    google: { prefix: "lv-four-seasons", title: "Four Seasons Hotel Las Vegas", tableNote: "Unusually high: check live" },
    category: "Non-gaming luxury with Mandalay access",
    area: "South Strip",
    priceRange: "Check live rate",
    olderSample: { amount: "$351", basis: "total", source: "Expedia" },
    shortName: "Four Seasons",
    strengths: ["Official family materials describe a non-gaming and non-smoking hotel", "Guests receive private-pool and Mandalay Beach access"],
    familySetup: "The official family page lists a private pool, Mandalay Beach access, cribs or rollaways, childproofing items, children's toiletries, books, and games; exact room occupancy still depends on room type.",
    reviewSignal: "Service, cleanliness, room space, and the calmer setting recur positively; high prices, early or seasonal pool limits, airport noise, and occasional service or condition conflicts also appear.",
    priceNote: "Larger rooms, weekends, dining, and parking can move the stay much higher.",
    parentCheck: "Price the full stay and verify private and Mandalay pool hours, exact bedding, parking, and whether the south-Strip location fits the plan.",
    mapQuery: "Four Seasons Hotel Las Vegas"
  },
  {
    name: "Vdara Hotel & Spa",
    google: { prefix: "lv-vdara", title: "Vdara Hotel & Spa" },
    category: "Central non-gaming kitchenette suite",
    area: "Center Strip / CityCenter",
    priceRange: "Check live rate",
    olderSample: { amount: "$147", basis: "total", source: "Expedia", also: "a high-date private-residence listing showed about $471" },
    shortName: "Vdara",
    strengths: ["Every official Studio is a 582 sq ft suite with a kitchenette", "The property is casino-free and smoke-free while staying close to Aria and Bellagio"],
    familySetup: "The official Studio lists a king bed, pullout queen sofa, kitchenette, dining table, and maximum occupancy of four. Bedding and separation vary by exact suite.",
    roomCapacity: {
      label: "Vdara two-bedroom luxury suite",
      capacity: "up to six guests",
      note: "Studios and one-bedroom suites max at four. For five guests, compare a two-bedroom Penthouse, Loft, or Hospitality Suite, or price two rooms without assuming they connect.",
      source: "https://vdara.mgmresorts.com/en/hotel.html",
      fivePlusStart: false
    },
    reviewSignal: "Room space, non-gaming atmosphere, and access toward Aria and Bellagio recur positively; empty kitchenettes until supplies are requested, small fridges, parking walks, maintenance, and fee clarity recur as conflicts.",
    priceNote: "Compare the hotel's own Studio inventory with private-residence listings, which can price differently.",
    parentCheck: "Confirm the exact suite bedding, kitchen equipment supplied, parking route, pool season, final total, and cancellation terms.",
    mapQuery: "Vdara Hotel and Spa Las Vegas"
  },
  {
    name: "Marriott's Grand Chateau",
    google: { prefix: "lv-grand-chateau", title: "Marriott's Grand Chateau" },
    category: "Multi-bedroom kitchen and laundry base",
    area: "Center Strip / Harmon Avenue",
    priceRange: "Check live rate",
    olderSample: { amount: "$200s", basis: "before tax", source: "public listings", text: "low to mid $200s before tax; about $676 for a high date or larger villa" },
    glanceNote: "low to mid $200s before tax, no exact figure",
    shortName: "Grand Chateau",
    strengths: ["Official one- to three-bedroom villas add kitchens, living space, and in-unit laundry", "The property publishes no resort fee"],
    familySetup: "Official pages list guest rooms plus one-, two-, and three-bedroom villas with kitchens or kitchenettes, living and dining space, and in-unit laundry in villas. Two pools and valet-only parking are also listed.",
    roomCapacity: {
      label: "Grand Chateau two-king two-bedroom villa",
      capacity: "up to eight guests",
      note: "The audited two-king, two-sofa-bed category has two bathrooms and does not permit cribs or rollaways. Verify the exact villa and sleeping surfaces; other layouts differ.",
      source: "https://www.marriott.com/en-us/hotels/lasvg-marriotts-grand-chateau/rooms/",
      fivePlusStart: true
    },
    reviewSignal: "Space, kitchens, laundry, cleanliness, and central location recur positively; small or crowded pools, valet dependence, timeshare contact, noise, and limited food choices recur as conflicts.",
    priceNote: "Villa size is the main comparison point; larger villas and high dates cost more.",
    parentCheck: "Compare the exact villa, bedrooms and baths, housekeeping cadence, valet cost and wait, final total, and cancellation terms.",
    mapQuery: "Marriott's Grand Chateau Las Vegas"
  },
  {
    name: "Tahiti Village Resort",
    google: { prefix: "lv-tahiti-village", title: "Tahiti Village" },
    category: "Off-Strip lazy-river suite",
    area: "South Las Vegas Boulevard",
    priceRange: "Check live rate",
    olderSample: { amount: "$129", basis: "total", source: "Expedia" },
    shortName: "Tahiti Village",
    strengths: ["Official one- and two-bedroom suites publish kitchenette or full-kitchen setups", "The pool, lazy river, arcade, activities, and free parking support a stay-put day"],
    familySetup: "Official pages list a 580 sq ft one-bedroom with kitchenette, a 971 sq ft one-bedroom with full kitchen, and a 1,551 sq ft two-bedroom suite, plus pool, lazy river, arcade, activities, and free parking.",
    roomCapacity: {
      label: "Tahiti Village Royal Tahitian",
      capacity: "up to eight guests",
      note: "This is the two-bedroom suite formed from Moorea and Bora Bora units as one suite. Each one-bedroom category lists four guests; verify the named Royal Tahitian reservation rather than assuming a requested connector.",
      source: "https://tahitivillage.com/booknow/",
      fivePlusStart: true
    },
    reviewSignal: "Room space, kitchens, lazy river, pool, and the away-from-casino setting recur positively; crowding, partial pool closures, elevator or parking walks, service follow-through, room condition, and sales contact recur as conflicts.",
    priceNote: "Larger suites and peak pool dates can cost more.",
    parentCheck: "Verify the exact kitchen, pool and lazy-river operations, crib or Pack 'n Play availability if needed, shuttle schedule, final total, and cancellation terms.",
    mapQuery: "Tahiti Village Resort Las Vegas"
  },
  {
    name: "Hilton Vacation Club Cancun Resort Las Vegas",
    google: { prefix: "lv-cancun-resort", title: "Hilton Vacation Club Cancun Resort Las Vegas" },
    category: "Off-Strip waterslides and family space",
    area: "South Las Vegas Boulevard",
    priceRange: "Check live rate",
    pastStaySample: "$119",
    glanceNote: "no figure shown, its only sample was for a July 27 stay",
    shortName: "Cancun Resort",
    strengths: ["Hilton lists two pools and four waterslides", "Free parking and residence-style layouts can fit a car-based family trip"],
    familySetup: "Hilton lists two pools, four waterslides, free parking, non-smoking rooms, and resort residences. Hilton says cribs and confirmed connecting rooms are unavailable, while Expedia lists free cribs on request. Treat crib availability as unresolved and confirm it directly if needed.",
    roomCapacity: {
      label: "Cancun two-bedroom suite",
      capacity: "four to six guests",
      note: "HGV lists one-bedroom suites for two to four and two-bedroom penthouse suites for six to eight. Check the exact beds, kitchen, occupancy and availability for your dates.",
      source: "https://www.hiltongrandvacations.com/en/resorts-and-destinations/las-vegas/cancun-las-vegas-a-hilton-vacation-club",
      fivePlusStart: true
    },
    reviewSignal: "Family pool and space positives appear in the small sample; resort fee, service consistency, timeshare context, room condition, and distance from main Strip stops remain the main conflicts.",
    priceNote: "Expedia listed a mandatory resort charge of about $39.55 a night (July 22, 2026); confirm the current charge.",
    parentCheck: "Confirm the conflicting crib policy if needed, exact suite and kitchen, slide operations and rules, transport plan, final total, and cancellation terms.",
    mapQuery: "Hilton Vacation Club Cancun Resort Las Vegas"
  },
  {
    name: "Excalibur Hotel & Casino",
    google: { prefix: "lv-excalibur", title: "Excalibur Hotel & Casino" },
    category: "Themed lower-price south Strip base",
    area: "South Strip",
    priceRange: "Check live rate",
    olderSample: { amount: "$58", basis: "total", source: "Expedia" },
    shortName: "Excalibur",
    strengths: ["Newly renovated two-queen rooms officially list space for four", "The castle theme, arcade, and nearby Tournament of Kings can entertain younger children"],
    familySetup: "Official room pages list newly renovated 352 sq ft two-queen rooms for four and larger two-bedroom suites. Current property materials also list arcade or midway entertainment and a pool.",
    reviewSignal: "Low total, castle theme, arcade, and south-Strip access help some families; room condition varies sharply, with smoke, cleanliness, maintenance, queues, and tower or renovation status recurring as conflicts.",
    priceNote: "Renovated rooms, weekends, and event dates can cost much more.",
    parentCheck: "Confirm a renovated room and tower, exact pool season, casino route, final total, parking, and the newest room-condition reviews.",
    mapQuery: "Excalibur Hotel and Casino Las Vegas"
  },
  {
    name: "New York-New York Hotel & Casino",
    google: { prefix: "lv-new-york-new-york", title: "New York-New York Hotel & Casino" },
    category: "Older-kid Strip energy",
    area: "South Strip",
    priceRange: "Check live rate",
    olderSample: { amount: "$79", basis: "total", source: "Expedia" },
    shortName: "New York-New York",
    strengths: ["Official pages list remodeled two-queen rooms", "The Big Apple Coaster, arcade, food, and arena access can suit older kids"],
    familySetup: "Official property pages list remodeled two-queen rooms, the Big Apple Coaster and Arcade, a seasonal pool, and walkways toward neighboring south-Strip resorts.",
    reviewSignal: "Remodeled rooms, food and entertainment density, location, and older-kid energy are positives; casino noise or smoke exposure, coaster fit and cost, pool modesty, queues, and busy public areas are conflicts.",
    priceNote: "Event nights and specific remodeled-room choices can cost more.",
    parentCheck: "Check coaster height and comfort, room tower, pool season, casino path, event-night price, parking, and final total.",
    mapQuery: "New York-New York Hotel and Casino Las Vegas"
  },
  {
    name: "Las Vegas Hilton at Resorts World",
    google: { prefix: "lv-resorts-world-hilton", title: "Las Vegas Hilton at Resorts World" },
    category: "Modern North Strip resort",
    area: "North Strip",
    priceRange: "Check live rate",
    olderSample: { amount: "$134", basis: "including fees, tax not stated", source: "Hilton", glanceBasis: "includes fees; tax not stated", also: "Booking.com showed about $278 plus tax" },
    shortName: "Resorts World Hilton",
    strengths: ["Official Hilton two-queen rooms sleep four", "The resort's large multi-pool complex and food choices support an on-property day"],
    familySetup: "Hilton lists two-queen rooms for four. Resorts World lists a large multi-pool complex; the Athena infinity area is 21+, so families should verify which all-ages pools are operating.",
    reviewSignal: "Modern rooms, cleanliness, pool complex, and on-property food choice recur positively; check-in lines, long internal walks, high food costs, housekeeping inconsistency, and early or seasonal pool closures recur as conflicts.",
    priceNote: "Large offer and date swings were seen; compare the Hilton site and other listings.",
    parentCheck: "Verify which all-ages pools are open, exact Hilton tower and room, internal walking, parking, final total, and cancellation terms.",
    mapQuery: "Las Vegas Hilton at Resorts World"
  },
  {
    name: "Red Rock Casino Resort & Spa",
    google: { prefix: "lv-red-rock", title: "Red Rock Casino Resort and Spa" },
    category: "Summerlin nature and stay-put base",
    area: "Summerlin",
    priceRange: "Check live rate",
    olderSample: { amount: "$219", basis: "total", source: "Expedia" },
    shortName: "Red Rock",
    strengths: ["Bowling, cinema, arcade or Kids Quest, and pool options create non-Strip downtime", "The location can pair with a Red Rock Canyon day"],
    familySetup: "Official pages list a pool for registered guests, bowling, cinema, arcade or Kids Quest, and proximity to Red Rock Canyon. Kids Quest is a separate hourly paid program with current ages and rules to verify.",
    reviewSignal: "Pool, room quality, on-site activities, and the off-Strip setting appear positively; seasonally limited pools, long hotel walks, fees or value, and Strip distance recur as conflicts.",
    priceNote: "Weekends and premium rooms can cost more.",
    parentCheck: "Confirm pool operations, Kids Quest ages, hours and price, room-to-amenity walking, Red Rock transport, final total, and cancellation terms.",
    mapQuery: "Red Rock Casino Resort and Spa Las Vegas"
  }
];

// Page text for the ten hotels, read Dec 15, 2026 (docs/research/las-vegas-hotel-rooms-fees-pools-2026-12-15.md). The records above
// keep their July wording as historical evidence (tools/hotel-evidence.mjs); the page and download show these.
const lasVegasReread = {
  "Mandalay Bay Resort and Casino": {
    strengths: ["Two-queen rooms are 550 sq ft, against about 350 at Excalibur and New York-New York", "The Shark Reef aquarium is on site"],
    familySetup: "Standard two-queen rooms are 550 sq ft for 4 (Travelocity). Cribs are free and a rollaway is $40 a night. The beach complex has a wave pool and lazy river in season.",
    priceNote: "Events and larger rooms can cost far more than the dates shown. Travelocity also lists a $100-a-day deposit.",
    parentCheck: "Ask which pools will be open on your dates, the full total with fee and parking, and the walk to your room."
  },
  "Four Seasons Hotel Las Vegas": {
    strengths: ["No casino and no smoking in the hotel", "Guests can use the Mandalay Bay pools next door"],
    familySetup: "Two-queen rooms are 500 to 550 sq ft for 4, and some suites sleep 5 (Travelocity). Cribs are free; Travelocity lists a rollaway at about $57 a day. The hotel's family page (read Nov 5) also lists childproofing items, children's toiletries, books and games.",
    priceNote: "Larger rooms, dining and parking can move the stay much higher. Travelocity also lists a $150-a-day deposit.",
    parentCheck: "Ask for the full stay total, which pools will be open, and whether there is self parking (we saw only valet)."
  },
  "Vdara Hotel & Spa": {
    strengths: ["Every studio is a 582 sq ft suite with a kitchenette", "No casino and no smoking, close to Aria and Bellagio"],
    familySetup: "Studios are 582 sq ft with a king and a queen sofa bed, or two queens (Travelocity). Every room type listed there sleeps 4, so a family of 5 should price two rooms and ask if they connect. The hotel has no rollaways; Travelocity does not mention cribs. A Las Vegas pool guide (November 2026) says Vdara guests can use Aria's pool in winter.",
    priceNote: "Condo owners also rent units here at different prices. Travelocity also lists a $350-a-day deposit.",
    parentCheck: "Ask for the exact beds, which kitchen items are supplied, crib policy, winter pool access and the full total."
  },
  "Marriott's Grand Chateau": {
    strengths: ["Villas from one to three bedrooms, with kitchens and laundry in the unit", "Marriott says it charges no resort fee (read Nov 5)"],
    familySetup: "The standard room is 431 sq ft with a king and a double sofa bed for 4. One-bedroom villas also sleep 4; two-bedroom villas sleep 8 (Travelocity). No cribs and no rollaways. Travelocity lists renovation work on the exterior and some guest rooms from April 24, 2027 to November 17, 2027.",
    priceNote: "Larger villas cost more. Valet is the only parking: $25 a day on Marriott's page (Nov 5), $35 on Travelocity (Dec 15).",
    parentCheck: "Ask for the exact villa and beds, the valet price, how often rooms are cleaned, and the full total."
  },
  "Tahiti Village Resort": {
    strengths: ["One-bedroom suites have a kitchenette or a full kitchen", "Free parking, and a shuttle is included in the hotel fee"],
    familySetup: "One-bedroom suites are 581 sq ft with a kitchenette or 971 sq ft with a full kitchen; both have a king and a queen sofa bed for 4. The two-bedroom suite sleeps 8 (Travelocity). No cribs and no rollaways, so bring a travel crib.",
    priceNote: "Larger suites cost more. Travelocity also lists a $200 deposit per stay.",
    parentCheck: "Ask if the main pool has reopened, which kitchen you get, the shuttle times and the full total."
  },
  "Hilton Vacation Club Cancun Resort Las Vegas": {
    strengths: ["One- and two-bedroom suites with kitchens", "Free self parking, and waterslides when the pools are open"],
    familySetup: "One-bedroom suites have a king and a double sofa bed for 4; two-bedroom suites sleep 6 (Travelocity). Hilton says cribs are not available, while Travelocity lists free cribs, so ask the resort. Hilton also says connecting rooms cannot be confirmed.",
    priceNote: "Travelocity also lists a $300 deposit per stay.",
    parentCheck: "Ask when the pools and slides reopen, whether a crib is available, the exact suite, and the full total."
  },
  "Excalibur Hotel & Casino": {
    strengths: ["Castle theme and an arcade on the south Strip", "A waterslide when the pool is open"],
    familySetup: "Two-queen rooms are 352 sq ft for 4 in both the Royal and Resort towers (Travelocity). Cribs are free and a rollaway is $35 a night.",
    priceNote: "Renovated rooms and event dates can cost much more. Travelocity also lists a $50-a-day deposit.",
    parentCheck: "Ask which tower and whether the room is renovated, read the newest reviews on room condition, and get the full total."
  },
  "New York-New York Hotel & Casino": {
    strengths: ["Roller coaster and arcade on site, better for older kids", "Two-queen rooms sleep 4"],
    familySetup: "Two-queen rooms are 350 sq ft, or 450 sq ft for the larger type; both sleep 4 (Travelocity). Cribs are free and a rollaway is $35 a night.",
    priceNote: "Event nights can cost more. Travelocity also lists a $75-a-day deposit.",
    parentCheck: "Check the coaster's height rule and price, ask for a room away from its noise, and get the full total."
  },
  "Las Vegas Hilton at Resorts World": {
    strengths: ["Two-queen rooms are 400 sq ft for 4", "One of its pools stays open in winter, and there are many places to eat on site"],
    familySetup: "Two-queen rooms are 400 sq ft for 4; king rooms sleep 2 (Travelocity). Cribs are free and a rollaway is $50 a night. The resort has five pools in season.",
    priceNote: "Prices swing a lot by date; compare Hilton's site. Travelocity also lists a $150-a-night deposit.",
    parentCheck: "Ask which pools are open and allow children, how far your room is from them, and the full total."
  },
  "Red Rock Casino Resort & Spa": {
    strengths: ["Bowling, a cinema, an arcade and Kids Quest child care on site", "Free self and valet parking, and Red Rock Canyon is nearby"],
    familySetup: "Two-queen rooms are 515 sq ft for 4; king rooms sleep 2 (Travelocity). Cribs are free and a rollaway is $35 a night. Kids Quest takes ages 30 months to 12 at $15 per child per hour, food extra (read Nov 5); call ahead on holidays.",
    priceNote: "Premium rooms cost more. Travelocity also lists a $100-a-night deposit.",
    parentCheck: "Ask when the pool reopens, Kids Quest hours, how you will get to the Strip, and the full total."
  }
};
// What a family of 4 compares after the price. fee: null = the hotel says it charges none. park: cheapest listed price for one car a day; 0 = free.
// pool: winter status (short = the table and phone line), shown until March 1, 2027; season = the plain description after that.
const lasVegasBasics = {
  "Mandalay Bay": { tags: "Shark Reef", room: "2 queens, 550 sq ft", fee: 56.69, parking: "Self $20, valet $40", park: 20, breakfast: "Extra: about $20–$35 an adult, $13–$25 a child", open: true, pool: "One pool and a hot tub open; lazy river and wave pool closed", season: "Beach with a wave pool and lazy river, in season" },
  "Four Seasons": { tags: "no casino", room: "2 queens, 500–550 sq ft", fee: 62.36, parking: "Valet $45; no self parking listed", park: 45, valet: true, breakfast: "Extra: about $12–$33 each", open: true, pool: "Own pool closed to March 1, 2027; use Mandalay Bay's open pool", season: "Private pool in season, plus Mandalay Bay's" },
  Vdara: { tags: "kitchenette · no casino", room: "Studio: king + sofa bed, or 2 queens", fee: 62.36, parking: "Valet $40; no self parking listed", park: 40, valet: true, breakfast: "Extra: about $15–$30 each", open: false, pool: "Closed until April; ask about using Aria's", season: "One, April to October" },
  "Grand Chateau": { tags: "kitchens in villas · no hotel fee", room: "King + sofa bed. Or 2-bedroom villa (sleeps 8)", fee: null, parking: "Valet only: $25 (Marriott) or $35 (Travelocity)", park: 25, valet: true, breakfast: "Not free; price not listed", open: null, pool: "2 outdoor pools; we found no winter dates, so ask", season: "2 outdoor" },
  "Tahiti Village": { tags: "kitchens · free parking", room: "1-bedroom: king + sofa bed. Or 2-bedroom (sleeps 8)", fee: 44.07, parking: "Free", park: 0, breakfast: "Not free; price not listed", open: true, pool: "Heated main pool closed for repairs, expected back Jan 4, 2027; lazy river open 8am-4pm until then, then closes for winter", january: "Ask if the heated main pool has reopened after winter work; lazy river closed for winter", januaryFrom: "2027-01-04", season: "Main pool, plus a lazy river in season" },
  "Cancun Resort": { tags: "kitchens · free parking", room: "1-bedroom: king + sofa bed. Or 2-bedroom (sleeps 6)", fee: 39.55, parking: "Free self parking", park: 0, breakfast: "Extra: about $15–$45 each", open: false, pool: "Listed closed to March 1, 2027", season: "2 with waterslides, in season" },
  Excalibur: { tags: "castle theme", room: "2 queens, 352 sq ft", fee: 51.02, parking: "Self $20", park: 20, breakfast: "Extra: about $33–$39 an adult, $19–$20 a child", open: false, pool: "Closed until March", season: "One with a waterslide, March to October" },
  "New York-New York": { tags: "roller coaster", room: "2 queens, 350 sq ft", fee: 51.02, parking: "Self $20, valet $40", park: 20, breakfast: "Extra: about $15–$35 an adult, $10–$25 a child", open: false, pool: "Closed until March", season: "One, March to October" },
  "Resorts World Hilton": { tags: "newer resort", room: "2 queens, 400 sq ft", fee: 62.36, parking: "Self $25, valet $40", park: 25, breakfast: "Extra: $36 an adult, $15 a child (buffet)", open: true, pool: "One pool open (Bimini); the rest closed for the season", season: "Five in season" },
  "Red Rock": { tags: "bowling, cinema · free parking", room: "2 queens, 515 sq ft", fee: 62.15, parking: "Free, self or valet", park: 0, breakfast: "Extra: about $15–$35 each", open: false, pool: "Closed for the season, until March", season: "March to November" }
};
const lasVegasFactsRead = {
  "Mandalay Bay": "Travelocity listing read Dec 15, 2026; pool status from the Four Seasons page the same day. Shark Reef from MGM's pages, last readable July 22, 2026.",
  "Four Seasons": "Hotel amenities page (pools) and Travelocity listing read Dec 15, 2026; family page read Nov 5, 2026.",
  Vdara: "Travelocity listing read Dec 15, 2026. No-casino and no-smoking facts from MGM's pages, last readable July 22, 2026.",
  "Grand Chateau": "Travelocity listing read Dec 15, 2026; Marriott's page (no resort fee, villas, laundry, valet $25) read Nov 5, 2026.",
  "Tahiti Village": "Resort pool page read Dec 29, 2026; Travelocity listing read Dec 15, 2026.",
  "Cancun Resort": "Travelocity listing, Hilton and Hilton Grand Vacations pages read Dec 15, 2026. Only Travelocity lists the pool closure dates; Hilton calls the pools seasonal.",
  Excalibur: "Travelocity listing read Dec 15, 2026. Arcade and theme from MGM's pages, last readable July 22, 2026.",
  "New York-New York": "Travelocity copy with prices dated May 7, 2026, so confirm the fee. Coaster and arcade from MGM's pages, last readable July 22, 2026.",
  "Resorts World Hilton": "Resort pool page and Travelocity listing read Dec 15, 2026.",
  "Red Rock": "Resort pool page and Travelocity listing read Dec 15, 2026; activities and Kids Quest pages read Nov 5, 2026."
};
const lasVegasBasic = (hotel) => lasVegasBasics[hotel.shortName];
const lasVegasWinter = (today) => today < "2027-03-01";
const lasVegasPool = (hotel, today) => { const basic = lasVegasBasic(hotel); return !lasVegasWinter(today) ? basic.season : basic.january && today >= (basic.januaryFrom || "2027-01-01") ? basic.january : basic.pool; };
const lasVegasFeeText = (hotel) => { const { fee } = lasVegasBasic(hotel); return fee === null ? "None (Marriott)" : `About $${Math.round(fee)} a night`; };
const lasVegasFees = Object.values(lasVegasBasics).map((item) => item.fee).filter((fee) => fee !== null).map(Math.round);
const lasVegasFeeRange = `$${Math.min(...lasVegasFees)}–$${Math.max(...lasVegasFees)}`;
// Two nights with the nightly fee and one car. Google does not say whether its price has the fee already, so the sum is a ceiling for it.
const lasVegasCarTotal = (hotel, today) => {
  const w = lasVegasCity.setPrice(hotel, "weekend", today), { fee, park } = lasVegasBasic(hotel);
  return w?.both ? w.total + Math.round((fee ?? 0) * 2) + park * 2 : null;
};
const lvFact = (hotel, field) => lasVegasReread[hotel.name]?.[field] ?? hotel[field];

const lasVegasHotelSources = [
  ["Four Seasons amenities page: its pool and Mandalay Bay's pools", "https://www.fourseasons.com/lasvegas/services-and-amenities/"],
  ["Tahiti Village pool and lazy river", "https://tahitivillage.com/resort-experiences-amenities/pool-lazy-river/"],
  ["Cancun Resort, Hilton Grand Vacations", "https://www.hiltongrandvacations.com/en/resorts-and-destinations/las-vegas/cancun-las-vegas-a-hilton-vacation-club"],
  ["Mandalay Bay on Travelocity", "https://www.travelocity.com/Las-Vegas-Hotels-Mandalay-Bay-Resort-And-Casino.h203613.Hotel-Information"],
  ["Four Seasons on Travelocity", "https://www.travelocity.com/Paradise-Hotels-Four-Seasons-Hotel-Las-Vegas.h460435.Hotel-Information"],
  ["Vdara on Travelocity", "https://www.travelocity.com/Las-Vegas-Hotels-Vdara-Hotel-Spa-At-ARIA-Las-Vegas.h2565824.Hotel-Information"],
  ["Grand Chateau on Travelocity", "https://www.travelocity.com/Las-Vegas-Hotels-Marriotts-Grand-Chateau.h1217263.Hotel-Information"],
  ["Tahiti Village on Travelocity", "https://www.travelocity.com/Las-Vegas-Hotels-Tahiti-Village-Resort-Spa.h1445791.Hotel-Information"],
  ["Cancun Resort on Travelocity", "https://www.travelocity.com/Las-Vegas-Hotels-Cancun-Resort-By-Diamond-Resorts.h1144016.Hotel-Information"],
  ["Excalibur on Travelocity", "https://www.travelocity.com/Las-Vegas-Hotels-Excalibur-Hotel-Casino.h41308.Hotel-Information"],
  ["New York-New York on Travelocity", "https://www.travelocity.com/Las-Vegas-Hotels-New-York-New-York-Hotel-Casino.h41080.Hotel-Information"],
  ["Las Vegas Hilton on Travelocity", "https://www.travelocity.com/Las-Vegas-Hotels-Las-Vegas-Hilton-At-Resorts-World.h60884491.Hotel-Information"],
  ["Red Rock on Travelocity", "https://www.travelocity.com/Las-Vegas-Hotels-Red-Rock-Casino.h1380135.Hotel-Information"],
  ["Las Vegas pool guide (third party, Nov 3, 2026): Aria's pool for Vdara guests", "https://lasvegasthenandnow.com/las-vegas-pools-open-year-round/"],
  ["Mandalay Bay rooms", "https://mandalaybay.mgmresorts.com/en/hotel.html"],
  ["Mandalay Bay property facts", "https://mandalaybay.mgmresorts.com/en/contact-us.html"],
  ["Four Seasons family amenities", "https://www.fourseasons.com/lasvegas/services-and-amenities/family/"],
  ["Vdara hotel", "https://vdara.mgmresorts.com/en.html"],
  ["Vdara Studio suite", "https://vdara.mgmresorts.com/en/hotel/studio-suite.html"],
  ["Marriott's Grand Chateau", "https://www.marriott.com/en-us/hotels/lasvg-marriotts-grand-chateau/overview/"],
  ["Marriott's Grand Chateau rooms", "https://www.marriott.com/en-us/hotels/lasvg-marriotts-grand-chateau/rooms/"],
  ["Tahiti Village suites and amenities", "https://tahitivillage.com/"],
  ["Hilton Vacation Club Cancun Resort", "https://www.hilton.com/en/hotels/lascngv-hilton-vacation-club-cancun-resort-las-vegas/"],
  ["Hilton Cancun Resort hotel information", "https://www.hilton.com/en/hotels/lascngv-hilton-vacation-club-cancun-resort-las-vegas/hotel-info/"],
  ["Excalibur rooms", "https://excalibur.mgmresorts.com/en/hotel.html"],
  ["New York-New York hotel", "https://newyorknewyork.mgmresorts.com/en.html"],
  ["New York-New York amenities", "https://newyorknewyork.mgmresorts.com/en/amenities.html"],
  ["Resorts World pools", "https://www.rwlasvegas.com/pools/"],
  ["Las Vegas Hilton rooms", "https://www.hilton.com/en/hotels/rslvhvh-resorts-world-las-vegas/rooms/las-vegas-hilton/"],
  ["Red Rock family activities", "https://redrockresort.com/see-and-do/activities/"],
  ["Red Rock pool", "https://redrockresort.com/see-and-do/pool/"],
  ["Red Rock offer page (resort fee line)", "https://redrockresort.com/all-in-for-vegas/"],
  ["Kids Quest at Red Rock", "https://www.kidsquest.com/location/redrock/"]
];

function hotelComparisonCsv(headings, rows) {
  const cell = (value) => {
    const plain = String(value ?? "").replaceAll(/[\r\n\t]+/g, " ");
    const safe = /^\s*[=+\-@]/.test(plain) ? `'${plain}` : plain;
    return `"${safe.replaceAll('"', '""')}"`;
  };
  // A holiday column leaves the download with its prices, a week before arrival, so no past-stay heading stays behind.
  const keep = headings.map((heading, i) => !/^(?:Christmas|New Year's) weekend\b/.test(heading) || rows.some((row) => row[i]));
  return [headings, ...rows].map((row) => row.filter((_, i) => keep[i])).map((row) => row.map(cell).join(",")).join("\n") + "\n";
}

function sanDiegoHotelComparisonCsv(today = sanDiegoToday) {
  const page = "https://familytripwise.com/where-to-stay/san-diego-family-hotels.html";
  const homewood = sanDiegoHomewoodFive(today);
  const headings = ["Hotel", "Trip style", "Area", "Weekend price (USD, Google Hotels listing)", "Party", "Weekend priced", "Price seen", "Family-of-5 listing price (Google Hotels; not a quote)", "Price basis and fee limits", "Price context", "Room for 4", "Nightly hotel fee", "Parking a day", "Breakfast", "Pool", "2 nights with a car (USD estimate; Google price + parking + hotel fee if it is extra)", "Facts read", "Room and family setup", "Most important check", "Map", "Live comparison", "Christmas weekend, Dec 25-27, 2026 (USD, Google Hotels listing)", "New Year's weekend, Jan 1-3, 2027 (USD, Google Hotels listing)"];
  const rows = sanDiegoFamilyHotels.map((hotel) => {
    const w = sanDiegoCity.setPrice(hotel, "weekend", today);
    return [
      hotel.name, hotel.category, hotel.area,
      sanDiegoCity.csvCell(hotel, "weekend", today) || "Check live rate", q18Party, w ? g18Sets.weekend.label : "", w?.any ? "2026-12-17" : "",
      hotel.name === sanDiegoHomewoodName ? (homewood ? homewood.text : "No current family-of-5 price; check live rate.") : "", sanDiegoPriceBasisFor(today),
      hotel.priceNote, sanDiegoBasic(hotel).room, sanDiegoFeeText(hotel), sanDiegoBasic(hotel).parking, sanDiegoBasic(hotel).breakfast, sanDiegoBasic(hotel).pool, sanDiegoCarText(hotel, today).replace("\u00a0", " "), sanDiegoFactsRead[hotel.name], hotel.familySetup, hotel.parentCheck,
      `https://www.google.com/maps/search/?api=1&query=${encodeURIComponent(hotel.mapQuery)}`, `${page}#hotel-comparison`,
      sanDiegoCity.csvCell(hotel, "christmas", today), sanDiegoCity.csvCell(hotel, "newYear", today)
    ];
  });
  return hotelComparisonCsv(headings, rows);
}

// Q18 (OWNER D25, 2026-11-01): the July samples on Las Vegas and Chicago were for stays that have passed, so they are
// no longer shown. Each hotel now shows Google Hotels one-night listing prices for a family of four (2 adults + kids
// 5 and 8) on future Tuesday nights, pulled through DataForSEO (receipts docs/research/dataforseo-q18-*-2026-11-01.json).
// A figure is used only when exactly one unpaid USD row carries the hotel's exact title (googleOneNight). Each sample
// leaves the page 7 days before its arrival; the committed-page tests fail from then until the pages are regenerated.
// The records keep olderSample/pastStaySample as historical evidence (tools/hotel-evidence.mjs); pages and downloads no longer show them.
const q18Today = process.env.FT_BUILD_DATE || easternDate();
const q18Kids = [5, 8];
const q18Receipts = [...["q18-lv-chicago-hotel-prices-a", "q18-lv-chicago-hotel-prices-b", "q18-lv-chicago-hotel-prices-c", "q18-lv-hotel-prices-d", "q18-lv-hotel-prices-e", "q18-lv-hotel-prices-f"]
  .map((name) => readReceipt(`dataforseo-${name}-2026-11-01.json`)),
  // Q19 (OWNER D26, 2026-11-02): San Antonio, then San Diego and New York City, same party and rule.
  ...["q19-sa-hotel-prices-a", "q19-sa-hotel-prices-b", "q19-sa-hotel-prices-c"]
    .map((name) => readReceipt(`dataforseo-${name}-2026-11-02.json`))];
const q18Night = (label, title) => {
  const receipt = q18Receipts.find((entry) => entry.searches.some((search) => search.label === label));
  return receipt ? googleOneNight(receipt, label, { title, childAges: q18Kids }) : null;
};
// San Diego and New York City (Q19): every exact-title, unpaid USD price this hotel showed for the same night across the city's searches.
const q19CitySearches = ["a", "b", "c"].map((part) => readReceipt(`dataforseo-q19-sd-nyc-hotel-prices-${part}-2026-11-02.json`)).flatMap((receipt) => receipt.searches)
  .filter((search) => search.nights === 1 && search.party.adults === 2 && search.party.child_ages.join() === q18Kids.join());
const q19AcrossSearches = (google, today) => {
  const city = google.prefix.split("-")[0];
  const searches = q19CitySearches.filter((search) => search.label.startsWith(`${city}-`));
  const own = searches.find((search) => search.label === `${google.prefix}-1n`);
  if (!own) return [];
  const seen = new Set();
  return searches.flatMap((search) => {
    const rows = search.results.filter((row) => row.title === google.title);
    if (search.check_in !== own.check_in || rows.length !== 1 || rows[0].is_paid || rows[0].currency !== "USD" || !Number.isInteger(rows[0].price) || rows[0].price <= 0 || seen.has(rows[0].price)) return [];
    seen.add(rows[0].price);
    return [Object.freeze({ nightly: rows[0].price, title: google.title, check_in: search.check_in, check_out: search.check_out, nights: 1, observed_on: new Intl.DateTimeFormat("en-CA", { timeZone: "America/New_York", year: "numeric", month: "2-digit", day: "2-digit" }).format(new Date(search.checked_at.replace(" +00:00", "Z").replace(" ", "T"))), adults: 2, child_ages: [...search.party.child_ages] })];
  }).map((sample) => liveSample(sample, today, 7)).filter(Boolean).sort((a, b) => a.nightly - b.nightly);
};
const q18Samples = (google, today = q18Today) => google?.acrossSearches ? q19AcrossSearches(google, today) : (google ? ["", "-feb02", "-feb23"] : [])
  .map((tag) => liveSample(q18Night(`${google.prefix}${tag}-1n`, google.title), today, 7)).filter(Boolean)
  .sort((a, b) => a.check_in.localeCompare(b.check_in));
const q18Short = (iso) => new Date(`${iso}T12:00:00Z`).toLocaleDateString("en-US", { month: "short", day: "numeric", timeZone: "UTC" });
const q18Figure = (samples) => { const values = samples.map((sample) => sample.nightly); const low = Math.min(...values), high = Math.max(...values);
  return low === high ? dollars(low) : `${dollars(low)}–${dollars(high)}`; };
const q18Dates = (samples) => [...new Set(samples.map((sample) => sample.check_in))].map((date) => { const here = samples.filter((sample) => sample.check_in === date).map((sample) => dollars(sample.nightly));
  return `${here.length > 1 ? `${here.slice(0, -1).join(", ")} or ${here.at(-1)}` : here[0]} on ${q18Short(date)}, ${date.slice(0, 4)}${here.length > 1 ? " (differed between searches)" : ""}`; }).join(" · ");
const q18LiveDates = (hotels, today) => [...new Set(hotels.flatMap((hotel) => q18Samples(hotel.google, today).map((sample) => sample.check_in)))].sort();
const q18Long = (iso) => new Date(`${iso}T12:00:00Z`).toLocaleDateString("en-US", { month: "long", day: "numeric", timeZone: "UTC" });
const q18DateList = (dates) => { const parts = dates.map(q18Long); return `${parts.length > 1 ? `${parts.slice(0, -1).join(", ")} and ${parts.at(-1)}` : parts[0]}, ${dates.at(-1).slice(0, 4)}`; };
const q18MonthSpan = (dates) => { const m = (iso) => new Date(`${iso}T12:00:00Z`).toLocaleDateString("en-US", { month: "short", timeZone: "UTC" });
  return dates.length === 1 ? `${q18Short(dates[0])}, ${dates[0].slice(0, 4)}` : m(dates[0]) === m(dates.at(-1)) ? `${m(dates[0])} ${dates[0].slice(0, 4)}` : `${m(dates[0])}–${m(dates.at(-1))} ${dates.at(-1).slice(0, 4)}`; };
const q18LiveLink = (hotel) => `<a href="https://www.google.com/travel/search?q=${encodeURIComponent(hotel.mapQuery)}">Check live rate</a>`;
const q18Party = `2 adults + ${kidsText(q18Kids)}`;
const q18Seen = (samples) => seenText(samples[0]);
// Price cell: the figure first, then the dates it came from, then Check live rate.
const q18PriceCell = (hotel, today = q18Today, compact = false) => {
  const samples = q18Samples(hotel.google, today);
  if (!samples.length) {
    // Never say Google showed nothing when it did: a conflict is named, and expired samples are not "none".
    if (hotel.google?.conflict) return `<strong>No family price shown</strong><br><small>${esc(hotel.google.conflict)}</small> ${q18LiveLink(hotel)}`;
    if (q18Samples(hotel.google, "0000-00-00").length) return `<strong>No current family price</strong><br><small>Our Google prices for this hotel were for dates now too close or past.</small> ${q18LiveLink(hotel)}`;
    return `<strong>No family price found</strong><br><small>Google showed none for 2 adults + 2 kids on our dates.</small> ${q18LiveLink(hotel)}`;
  }
  if (compact) return `<strong>${esc(q18Figure(samples))} a night</strong><br><small>${esc(`${q18Dates(samples)}.${hotel.google.cellNote ? ` ${hotel.google.cellNote}` : ""}`)}</small> ${q18LiveLink(hotel)}`;
  return `<strong>${esc(q18Figure(samples))} a night</strong><br><small>${esc(`Google Hotels, family of 4, 1 weeknight: ${q18Dates(samples)}. Seen ${q18Short(samples[0].observed_on)}; not a quote.${hotel.google.cellNote ? ` ${hotel.google.cellNote}` : ""}`)}</small> ${q18LiveLink(hotel)}`;
};
// Table rows on pages whose line above the table carries the full basis: figure, date-by-date prices, live link.
const q18DateYears = (dates) => [...new Set(dates.map((iso) => iso.slice(0, 4)))].join(" and ");
const q18Observed = (hotels, today) => hotels.flatMap((hotel) => q18Samples(hotel.google, today)).map((sample) => sample.observed_on).sort().at(-1);
const q18CompactPriceCell = (hotel, today = q18Today) => {
  const samples = q18Samples(hotel.google, today);
  if (!samples.length) return q18PriceCell(hotel, today);
  return `<strong>${esc(q18Figure(samples))} a night</strong><br><small>${esc(samples.map((sample) => `${q18Short(sample.check_in)}: ${dollars(sample.nightly)}`).join(" · ")).replaceAll(": $", ":&nbsp;$").replace(/([A-Z][a-z]{2}) (\d)/g, "$1&nbsp;$2")}</small><br>${q18LiveLink(hotel)}`;
};
const q18CsvCells = (hotel, today = q18Today) => {
  const samples = q18Samples(hotel.google, today);
  return samples.length
    ? [`${q18Figure(samples)} per night (Google Hotels listing; room type, taxes and fees not shown)${hotel.google.cellNote ? `. ${hotel.google.cellNote}` : ""}`, q18Party, samples.map((sample) => `${sample.check_in} to ${sample.check_out}: ${dollars(sample.nightly)}`).join("; "), samples[0].observed_on]
    : [hotel.google?.csvNote || "Check live rate (no Google listing price for this party and these dates)", q18Party, "", ""];
};
// Glance: one line per group, sorted by its lowest figure, naming the hotel behind that figure.
const q18Glance = ({ id, hotels, groups, caveat, basis, today = q18Today, namedDates = false }) => {
  const assigned = groups.flatMap((group) => group.names);
  const missing = hotels.filter((hotel) => !assigned.includes(hotel.name)).map((hotel) => hotel.name);
  if (missing.length || new Set(assigned).size !== assigned.length) throw new Error(`Q18 glance must list every hotel once: ${missing.join(", ")}`);
  const lines = groups.map(({ label, names }) => {
    const members = names.map((name) => hotels.find((hotel) => hotel.name === name));
    const priced = members.flatMap((hotel) => q18Samples(hotel.google, today).map((sample) => ({ hotel, sample })));
    if (!priced.length) return null;
    const low = priced.reduce((a, b) => (b.sample.nightly < a.sample.nightly ? b : a));
    const top = priced.reduce((a, b) => (b.sample.nightly > a.sample.nightly ? b : a));
    const high = top.sample.nightly;
    const unpriced = members.filter((hotel) => !q18Samples(hotel.google, today).length).map((hotel) => hotel.shortName);
    return { low: low.sample.nightly, lowDate: low.sample.check_in, seen: low.sample.observed_on, names: `<strong>${esc(label)}:</strong> ${esc(members.map((hotel) => hotel.name).join(", "))}`,
      render: (lowDate, highDate) => ({ line: `            <li><strong>From ${esc(dollars(low.sample.nightly))}</strong> ${esc(label)} <small>(${esc(low.hotel.shortName)}${low.hotel.glanceLowNote ? `, ${esc(low.hotel.glanceLowNote)}` : ""}${lowDate ? `, ${esc(q18Short(low.sample.check_in))}` : ""}${high > low.sample.nightly ? `; ${top.hotel === low.hotel ? "up to" : top.hotel.glanceHighName ? `${esc(top.hotel.glanceHighName)} up to` : "group up to"} ${esc(dollars(high))}` : ""}${unpriced.length ? `; no price shown: ${esc(unpriced.join(", "))}` : ""})</small></li>`,
      highest: high > low.sample.nightly ? ` Highest: ${dollars(high)}, ${top.hotel.shortName}${highDate ? `, ${q18Short(top.sample.check_in)}` : ""}.` : "" }) };
  }).filter(Boolean).sort((a, b) => a.low - b.low);
  // One sampled date: no per-line dates. Every lowest on one date: the header says so once.
  const sampleDates = q18LiveDates(hotels, today);
  const sameLow = sampleDates.length > 1 && new Set(lines.map((entry) => entry.lowDate)).size === 1;
  for (const entry of lines) Object.assign(entry, entry.render(sampleDates.length > 1 && !sameLow, sampleDates.length > 1));
  if (!lines.length) return `      <section id="${id}" class="container answer-box hotel-budget-glance" aria-label="Nightly budget at a glance">
          <p><strong>About how much a night?</strong> No current family price is shown. Check live rates for your dates, room and kids' ages.</p>
      </section>`;
  // (no dates: the fallback above)
  const dates = q18LiveDates(hotels, today);
  return `      <section id="${id}" class="container answer-box hotel-budget-glance q18-glance" aria-label="Nightly budget at a glance">
          <p><strong>About how much a night?</strong> Family of 4, ${esc(namedDates ? `${dates.length > 1 ? "two Tuesdays" : "one Tuesday"}, ${dates.map(q18Short).join(" and ")}, ${dates.at(-1).slice(0, 4)}` : `${dates.length > 1 ? "weeknights" : "a weeknight"} ${q18MonthSpan(dates)}`)} (estimate${sameLow ? `; lowest ${q18Short(lines[0].lowDate)}` : ""}):</p>
          <ul>
${lines.map((entry) => entry.line).join("\n")}
          </ul>
          <p class="q18-basis">${esc(`Google Hotels, 2 adults + ${kidsText(q18Kids)}, seen ${q18Short(lines[0].seen)}. ${caveat}`)} <a href="#hotel-comparison">Check live rates for your dates</a>.</p>
          <details><summary>Hotels in each group and how prices were checked</summary>${lines.map((entry) => `<p>${entry.names}.${esc(entry.highest)}</p>`).join("")}<p>${esc(basis)}</p></details>
      </section>`;
};

// Q18 (2026-10-31, D25 2026-11-01): Las Vegas retired its editorial bands (upper ends never observed) and then its July 22
// samples (their stays had passed). Each hotel shows Google Hotels one-night prices for 2 adults + kids 5 and 8.
const q18BasisFor = (hotels, today, { taxes, extras, notPrices, seen = "October 31, 2026" }) => {
  const dates = q18LiveDates(hotels, today);
  if (!dates.length) return `No current family price is shown: the Google Hotels prices for ${q18Party} seen ${seen} were for dates that are now less than a week away or past. Check live rates for your dates, room and kids' ages. ${extras}`;
  return `Prices are Google Hotels listing prices per night for ${q18Party}, one night on Tuesday ${q18DateList(dates)}, seen ${seen}. Google does not show the room type, the number of rooms, or which ${taxes} are included, so these are estimates, not quotes${notPrices}. Weekends and events can cost more, and prices swung widely by date: check live rates for your own dates. Older July 2026 samples are no longer shown because their stays have passed. ${extras}`;
};
// G18 (OWNER D39): weekend and holiday price rendering shared by city hotel pages (docs/plan/hotel-price-samples.md).
const g18Sets = {
  weekend: { tags: ["jan22", "jan23"], label: "Fri–Sun, Jan 22–24, 2027" },
  christmas: { tags: ["dec25", "dec26"], label: "Christmas weekend, Fri Dec 25 – Sun Dec 27, 2026" },
  newYear: { tags: ["jan01", "jan02"], label: "New Year's weekend, Fri Jan 1 – Sun Jan 3, 2027" }
};
// likeForLike: a group's "From" uses hotels with both nights priced when any has both (LV). noPriceText: the conflict-free no-price line.
const weekendCity = ({ key, searches, seen, seenLong, likeForLike = false, noPriceText = "Google listed this hotel with no price for Jan 22-23.", feesNotShown = "Room type, taxes and fees not shown." }) => {
  const setPrice = (hotel, set, today = q18Today) => {
    const weekend = weekendPrice(searches, { prefix: hotel.google.prefix, title: hotel.google.title, tags: g18Sets[set].tags, childAges: q18Kids });
    return weekendLive(weekend, today) ? weekend : null;
  };
  const figure = (w) => (w.both ? `≈ ${dollars(w.average)}` : dollars(w.average));
  const oneNight = (w) => (w.fri.nightly !== null ? "Friday only" : "Saturday only");
  const also = (w) => [["Fri", w.fri], ["Sat", w.sat]].filter(([, night]) => night.also.length).map(([day, night]) => `${day} also ${night.also.map(dollars).join(", ")} in another search`).join("; ");
  const weekendDetail = (w) => [w.both ? `Fri ${dollars(w.fri.nightly)}, Sat ${dollars(w.sat.nightly)} · 2 nights ≈ ${dollars(w.total)}` : `${w.fri.nightly !== null ? "Saturday" : "Friday"}: no price shown`, also(w)].filter(Boolean).join(". ");
  const noPrice = (hotel, today) => {
    if (!weekendLive(weekendPrice(searches, { prefix: hotel.google.prefix, title: hotel.google.title, tags: g18Sets.weekend.tags, childAges: q18Kids }), today)) return `<strong>No current family price</strong><br><small>Our weekend prices are now too close or past.</small> ${q18LiveLink(hotel)}`;
    return `<strong>No price shown on ${seen}</strong><br><small>${esc(hotel.google.conflict || noPriceText)}</small> ${q18LiveLink(hotel)}`;
  };
  const weekendHead = (w) => `<strong>${esc(figure(w))} a night</strong>${w.both ? "" : ` <small>(${esc(oneNight(w))})</small>`}`;
  const priceCell = (hotel, today) => {
    const w = setPrice(hotel, "weekend", today);
    if (!w?.any) return noPrice(hotel, today);
    return `${weekendHead(w)}<br><small>${esc(`${weekendDetail(w)}.${hotel.google.cellNote ? ` ${hotel.google.cellNote}` : ""}`)}</small> ${q18LiveLink(hotel)}`;
  };
  // D52 (#12): table cell without the Fri/Sat detail and per-row link (both stay in the hotel card); notes that change the comparison stay.
  const compactPriceCell = (hotel, today) => {
    const w = setPrice(hotel, "weekend", today);
    const live = q18LiveLink(hotel).replace("Check live rate", "live rate");
    if (!w) return `<strong>No current family price</strong><br><small>our weekend dates are too close or past · ${live}</small>`;
    if (!w.any) return `<strong>No price shown</strong><br><small>${esc(`on ${seen}`)} · ${live}</small>`;
    return `${weekendHead(w)}<br><small>${w.both ? `${esc(`2 nights ≈ ${dollars(w.total)}`)} · ` : ""}${live}</small>${hotel.google.tableNote ? `<br><small>${esc(hotel.google.tableNote)}</small>` : ""}`;
  };
  const csvCell = (hotel, set, today) => {
    const w = setPrice(hotel, set, today);
    if (!w) return "";
    if (!w.any) return `No price shown on ${seen}`;
    return `${figure(w)} per night${w.both ? "" : `, ${oneNight(w)}`} (${weekendDetail(w)})`;
  };
  const holidayNight = (night) => (night.nightly === null ? `<span class="hotel-no-price">No price</span>` : `${dollars(night.nightly)}${night.also.length ? `<small> (also ${night.also.map(dollars).join(", ")})</small>` : ""}`);
  const holidayTable = (hotels, set, heading, friLabel, satLabel, today, collapsed = false) => {
    const rows = hotels.map((hotel) => ({ hotel, w: setPrice(hotel, set, today) }));
    if (!rows.every((row) => row.w)) return "";
    const priced = rows.filter((row) => row.w.any).sort((a, b) => a.w.low - b.w.low);
    const none = rows.filter((row) => !row.w.any).map((row) => row.hotel.shortName);
    // D52 (#12): a collapsed card names the lowest single night seen; the table opens on tap.
    // The "From" figure is the lowest night shown in the table, "also" figures from a second search included (integrity P2, 11-20).
    const nightValues = (w) => [w.fri, w.sat].flatMap((night) => [night.nightly, ...night.also]).filter((value) => value !== null);
    const cheapest = priced.map(({ hotel, w }) => ({ hotel, low: Math.min(...nightValues(w)) })).sort((a, b) => a.low - b.low)[0];
    if (collapsed && priced.length) return `          <details class="detail-card hotel-card hotel-holiday-card">
            <summary><h3 class="hotel-card-title">${esc(heading)}</h3><span class="hotel-card-price"><strong>From ${dollars(cheapest.low)} a night</strong> <small>${esc(cheapest.hotel.shortName)} · one-night estimate · see all ${priced.length} priced hotels · seen ${seen}</small></span></summary>
${holidayTable(hotels, set, heading, friLabel, satLabel, today).replace(/^ *<h3>.*<\/h3>\n/, "")}          </details>
`;
    return `          <h3>${esc(heading)}</h3>
            <div class="comparison-scroll" role="region" aria-label="${esc(heading)}" tabindex="0">
              <table class="comparison-table hotel-holiday-table">
                <thead><tr><th>Hotel</th><th>${esc(friLabel)}</th><th>${esc(satLabel)}</th><th>Seen</th></tr></thead>
                <tbody>
  ${priced.map(({ hotel, w }) => `                <tr><td>${esc(hotel.shortName)}</td><td>${holidayNight(w.fri)}</td><td>${holidayNight(w.sat)}</td><td>${seen}</td></tr>`).join("\n")}
                </tbody>
              </table>
            </div>
  ${none.length ? `          <p class="hotel-holiday-note">No price shown on ${seen} for either night: ${esc(none.join(", "))}. That does not mean sold out.</p>\n` : ""}`;
  };
  const holidayNames = (hotels, today) => [["christmas", "Christmas"], ["newYear", "New Year"]].filter(([set]) => hotels.every((hotel) => setPrice(hotel, set, today))).map(([, name]) => name);
  const glance = (hotels, groups, today, note = "") => {
    const holidayList = holidayNames(hotels, today);
    const lines = groups.map(({ label, names }) => {
      const members = names.map((name) => hotels.find((hotel) => hotel.name === name)).map((hotel) => ({ hotel, w: setPrice(hotel, "weekend", today) }));
      // "From" compares like with like: hotels with both nights priced; a one-night figure is named beside them.
      const anyPriced = members.filter((member) => member.w?.any).sort((a, b) => a.w.average - b.w.average);
      if (!anyPriced.length) return null;
      const bothPriced = likeForLike ? anyPriced.filter((member) => member.w.both) : [];
      const priced = bothPriced.length ? bothPriced : anyPriced;
      const [low, top] = [priced[0], priced.at(-1)];
      const oneNightOnly = bothPriced.length ? anyPriced.filter((member) => !member.w.both) : [];
      const unpriced = members.filter((member) => !member.w?.any).map((member) => member.hotel.shortName);
      // The lowest both-nights hotel shows its Fri+Sat sum (NYC persona P2, 11-07), which also tells a cheaper one-night figure apart.
      const parts = [`${low.hotel.shortName}${low.w.both ? `, 2 nights ≈ ${dollars(low.w.total)}` : `, ${oneNight(low.w)}`}${low.hotel.glanceLowNote ? `, ${low.hotel.glanceLowNote}` : ""}`];
      // After a 2-night sum, "up to" says it is a nightly figure.
      // A one-night figure above the both-nights top would contradict "group up to" (LV persona P2, 11-14): say what the cap covers.
      const oneNightAbove = oneNightOnly.some((member) => member.w.average > top.w.average);
      if (top !== low) parts.push(`${top.hotel.glanceHighName ? `${top.hotel.glanceHighName} up to` : oneNightAbove ? "both-night prices up to" : "group up to"} ${dollars(top.w.average)}${low.w.both ? " a night" : ""}${top.w.both ? "" : `, ${oneNight(top.w)}`}`);
      // One-night hotels dearer than the lead move to the details below (LV persona P2, 11-22: the glance listed four one-night
      // hotels); a cheaper one-night figure stays in the bullet because it changes the budget. The bullet keeps a count.
      const oneNightText = (member) => `${member.hotel.shortName} ${dollars(member.w.average)}, ${oneNight(member.w)}${member.w.average < low.w.average ? `, no ${member.w.fri.nightly !== null ? "Saturday" : "Friday"} price` : ""}`;
      const cheaperOne = oneNightOnly.filter((member) => member.w.average < low.w.average);
      const dearerOne = oneNightOnly.filter((member) => member.w.average >= low.w.average);
      const short = [...parts];
      for (const member of cheaperOne) parts.push(oneNightText(member));
      const more = dearerOne.length ? [`One night priced: ${dearerOne.map(oneNightText).join("; ")}.`] : [];
      if (dearerOne.length) parts.push(`${dearerOne.length} more with one night priced, listed below`);
      if (unpriced.length) parts.push(`no price shown: ${unpriced.join(", ")}`);
      // A bracket over about 25 words keeps its lead and "up to" figures; one-night and unpriced names move to the
      // group's details line (design P2s 12-04, LV then NYC).
      if (parts.join("; ").split(/\s+/).length > 25) {
        parts.splice(0, parts.length, ...short);
        more.splice(0, more.length, ...(cheaperOne.length || dearerOne.length ? [`One night priced: ${[...cheaperOne, ...dearerOne].map(oneNightText).join("; ")}.`] : []), ...(unpriced.length ? [`No price shown: ${unpriced.join(", ")}.`] : []));
        if (cheaperOne.length + dearerOne.length) parts.push(`${cheaperOne.length + dearerOne.length} more with one night priced, listed below`);
      }
      // A group led by one priced night (SA Wild Oak, persona P2 11-21) is not a "From" figure: name the night and list it after both-night groups.
      const lead = low.w.both ? `From ≈ ${dollars(low.w.average)}` : `${dollars(low.w.average)} ${oneNight(low.w)}`;
      return { low: low.w.average, both: low.w.both, lead, label, parts: low.w.both ? parts : [`${low.hotel.shortName}, no ${low.w.fri.nightly !== null ? "Saturday" : "Friday"} price shown${low.hotel.glanceLowNote ? `, ${low.hotel.glanceLowNote}` : ""}`, ...parts.slice(1)], more, names: members.map((member) => member.hotel.name) };
    }).filter(Boolean).sort((a, b) => (b.both - a.both) || (a.low - b.low));
    if (!lines.length) return `      <section id="${key}-budget-glance" class="container answer-box hotel-budget-glance" aria-label="Nightly budget at a glance">
            <p><strong>About how much a night?</strong> No current family price is shown. Check live rates for your dates, room and kids' ages.</p>
        </section>`;
    return `      <section id="${key}-budget-glance" class="container answer-box hotel-budget-glance q18-glance" aria-label="Nightly budget at a glance">
            <p><strong>About how much a night?</strong> Family of 4, ${esc(g18Sets.weekend.label)} (estimate):</p>
            <ul>
  ${lines.map((entry) => `            <li><strong>${esc(entry.lead)}</strong> ${esc(entry.label)} <small>(${esc(entry.parts.join("; "))})</small></li>`).join("\n")}
            </ul>
            <p class="q18-basis">${esc(`Google Hotels, ${q18Party}, seen ${seen}. ${feesNotShown}`)} ${holidayList.length ? `<a href="#${key}-holiday-prices">${holidayList.join(" and ")} prices</a> · ` : ""}<a href="#hotel-comparison">Check live rates for your dates</a>.</p>${note ? `
            <p class="q18-basis">${esc(note)}</p>` : ""}
            <details><summary>Hotels in each group and how prices were checked</summary>${lines.map((entry) => `<p><strong>${esc(entry.label)}:</strong> ${esc(entry.names.join(", "))}.${entry.more.length ? ` ${esc(entry.more.join(" "))}` : ""}</p>`).join("")}<p>Full method under Full price basis, below the table.</p></details>
        </section>`;
  };
  return { setPrice, figure, oneNight, weekendDetail, noPrice, weekendHead, priceCell, compactPriceCell, csvCell, holidayTable, holidayNames, glance };
};

// G18 (OWNER D39): Las Vegas weekend and holiday prices. No family-of-5 search: this page's five-person route is a named room check.
const lasVegasSeen = "Dec 2";
const lasVegasSeenLong = "December 2, 2026";
const lasVegasSearches = [..."abcdefgh".split(""), "retry"].flatMap((part) => readReceipt(`dataforseo-g18-lv-${part}-2026-12-02.json`).searches);
const lasVegasCity = weekendCity({ key: "las-vegas", searches: lasVegasSearches, seen: lasVegasSeen, seenLong: lasVegasSeenLong, likeForLike: true, noPriceText: "Google listed this hotel with no price for Friday or Saturday night.", feesNotShown: "Not shown: room type, taxes, fees, parking." });
const lasVegasPriceBasisFor = (today = q18Today) => {
  const live = lasVegasFamilyHotels.some((hotel) => lasVegasCity.setPrice(hotel, "weekend", today)?.any);
  const four = live
    ? `Prices are Google Hotels listing prices per night for ${q18Party}, seen ${lasVegasSeenLong}. Each weekend is two 1-night searches, Friday and Saturday, so each figure is one night: we show the average a night and the 2-night sum, labelled estimate. Where a search showed only one of the two nights we say so and do not add them up. The same hotel sometimes showed different prices in separate searches moments apart, and we do not know why, so those figures are shown too. Google does not show the room type, the number of rooms, or which taxes and resort fees are included, so these are estimates, not quotes or family-suite prices.`
    : `No current family price is shown: the Google Hotels prices for ${q18Party} seen ${lasVegasSeenLong} were for a weekend that is now less than a week away or past. Check live rates for your dates, room and kids' ages.`;
  return `${four} "No price shown" means Google listed no price on the day we looked; it does not mean sold out. Parking, resort charges, food, a suite or a second room may be extra. Older samples are no longer shown because their stays have passed or they did not match a normal family weekend.`;
};

function lasVegasHotelComparisonCsv(today = q18Today) {
  const headings = ["Hotel", "Trip style", "Area", `Weekend price, ${g18Sets.weekend.label} (USD, Google Hotels listing)`, "Christmas weekend price (Dec 25-27, 2026)", "New Year's weekend price (Jan 1-3, 2027)", "Party", "Price seen", "Price basis and fee limits", "Price context", "Room for 4", "Nightly hotel fee", "Parking a day", "Breakfast", lasVegasWinter(today) ? "Pool this winter (read December 15, 2026; Tahiti Village December 29)" : "Pool", "2 nights with a car (USD estimate; Google price + parking + hotel fee if it is extra)", "Facts read", "Room and family setup", "Most important check", "Map", "Live comparison"];
  const rows = lasVegasFamilyHotels.map((hotel) => {
    const basic = lasVegasBasic(hotel), total = lasVegasCarTotal(hotel, today);
    return [
      hotel.name, hotel.category, hotel.area, lasVegasCity.csvCell(hotel, "weekend", today), lasVegasCity.csvCell(hotel, "christmas", today), lasVegasCity.csvCell(hotel, "newYear", today), q18Party, lasVegasSeenLong,
      lasVegasPriceBasisFor(today), lvFact(hotel, "priceNote"),
      basic.room, lasVegasFeeText(hotel), basic.parking, basic.breakfast, lasVegasPool(hotel, today), total ? `≈ ${dollars(total)}` : "", lasVegasFactsRead[hotel.shortName],
      lvFact(hotel, "familySetup"), lvFact(hotel, "parentCheck"), `https://www.google.com/maps/search/?api=1&query=${encodeURIComponent(hotel.mapQuery)}`,
      "https://familytripwise.com/where-to-stay/las-vegas-family-hotels.html#hotel-comparison"
    ];
  });
  return hotelComparisonCsv(headings, rows);
}

function lasVegasFamilyHotelPage(today = q18Today) {
  const hotels = lasVegasFamilyHotels;
  const city = lasVegasCity;
  const lasVegasPriceBasis = lasVegasPriceBasisFor(today);
  const holidayList = city.holidayNames(hotels, today);
  const weekendOf = (hotel) => city.setPrice(hotel, "weekend", today);
  const liveFour = hotels.some((hotel) => weekendOf(hotel)?.any);
  const priceOf = (name) => { const w = weekendOf(hotels.find((hotel) => hotel.shortName === name)); return w?.any ? ` ${city.figure(w).replace("≈ ", "≈\u00a0")}${w.both ? "" : ` (${city.oneNight(w)})`}` : ""; };
  const summaryPrice = (hotel) => { const w = weekendOf(hotel); return w?.any ? `${city.weekendHead(w)} <small>${w.both ? `2 nights ≈ ${dollars(w.total)} · ` : ""}weekend estimate</small>` : `<strong class="no-price">No price shown</strong> <small>${w ? `none listed on ${lasVegasSeen}, not sold out` : "our weekend dates are too close or past"}</small>`; };
  const hotelId = index => `las-vegas-hotel-${index + 1}`;
  // Both nights priced first, cheapest first; then one-night figures; then unpriced. An average and a single night are not ranked together.
  const priceRank = (hotel) => { const w = weekendOf(hotel); return !w?.any ? [2, 0] : w.both ? [0, w.average] : [1, w.average]; };
  const byPrice = hotels.map((hotel, index) => ({ hotel, index })).sort((a, b) => { const [x, y] = [priceRank(a.hotel), priceRank(b.hotel)]; return x[0] - y[0] || x[1] - y[1]; });
  const winter = lasVegasWinter(today);
  const named = (name) => hotels.find((hotel) => hotel.shortName === name);
  const carText = (hotel) => { const total = lasVegasCarTotal(hotel, today); return total ? `≈ ${dollars(total)}` : ""; };
  const cards = byPrice.map(({ hotel, index }) => {
    const basic = lasVegasBasic(hotel), w = weekendOf(hotel), total = carText(hotel);
    return `          <details class="detail-card hotel-card" id="${hotelId(index)}">
            <summary style="cursor: pointer;">
              <span class="eyebrow" style="display: block;">${esc(hotel.category)}</span>
              <h3 class="hotel-card-title">${esc(hotel.name)}</h3>
              <span style="display: block; margin-top: 6px;">${esc(`${hotel.area} · ${basic.tags}`)}</span>
              <span class="hotel-card-price">${summaryPrice(hotel)}</span>
            </summary>
            <dl class="hotel-facts">
              <div><dt>Room for 4</dt><dd>${esc(basic.room)}</dd></div>
              <div><dt>Weekend price</dt><dd>${w?.any ? `<small>${esc(`Family of 4, ${g18Sets.weekend.label}. ${city.weekendDetail(w)}. Google Hotels estimate, not a quote.${hotel.google.tableNote ? ` ${hotel.google.tableNote}.` : ""}`)}</small> ${q18LiveLink(hotel)}` : city.noPrice(hotel, today)} · <a href="#las-vegas-price-basis">Price basis</a></dd></div>
              <div><dt>Nightly hotel fee</dt><dd>${esc(lasVegasFeeText(hotel))}</dd></div>
              <div><dt>Parking a day</dt><dd>${esc(basic.parking)}</dd></div>
              <div><dt>Breakfast</dt><dd>${esc(basic.breakfast)}</dd></div>
              <div><dt>${winter ? "Pool this winter" : "Pool"}</dt><dd>${esc(lasVegasPool(hotel, today))}</dd></div>${total ? `
              <div class="hotel-fact-wide"><dt>2 nights with a car</dt><dd>${total} if the hotel fee is extra <small>Google price + ${basic.valet ? "valet" : "parking"} + hotel fee, before any tax not shown</small></dd></div>` : ""}
              <div><dt>Map</dt><dd><a href="${googleMapsUrl(hotel.mapQuery)}">Open in Google Maps</a></dd></div>
            </dl>
            <section><h4>Why compare it</h4><ul>${lvFact(hotel, "strengths").map((item) => `<li>${esc(item)}</li>`).join("")}</ul></section>
            <details class="hotel-more"><summary>Room details and what to ask</summary><p>${esc(lvFact(hotel, "familySetup"))}</p><p>${esc(lvFact(hotel, "priceNote"))} ${esc(lvFact(hotel, "parentCheck"))}</p></details>
            <details class="hotel-more"><summary>Themes in online reviews sampled July 2026</summary><p>${esc(hotel.reviewSignal)}</p></details>
            <p class="hotel-facts-date">${esc(lasVegasFactsRead[hotel.shortName])}</p>
          </details>`;
  }).join("\n");

  // Table order: lowest observed family price first, unpriced hotels last; card anchors keep their record order.
  const rows = byPrice.map(({ hotel, index }) => {
    const basic = lasVegasBasic(hotel), total = carText(hotel);
    const parking = basic.park === 0 ? "Free parking" : `${basic.valet ? "Valet" : "Parking"} ${/\$.*\$/.test(basic.parking) ? "from " : ""}$${basic.park} a day`;
    return `              <tr>
                <td><a href="#${hotelId(index)}">${esc(hotel.name.replace("Hilton Vacation Club Cancun Resort Las Vegas", "Cancun Resort (Hilton Vacation Club)"))}</a><small>${esc(hotel.area).replaceAll("/", "/<wbr>")}</small></td>
                <td>${city.compactPriceCell(hotel, today)}<small>${esc(basic.fee === null ? "No hotel fee" : `Hotel fee: about $${Math.round(basic.fee)}`)}</small><small>${esc(parking)}</small>${total ? `<small class="with-car">2 nights with car + fee: <b>${total}</b></small>` : ""}</td>
                <td>${esc(basic.room)}<small class="chi-phone-parking"><b>Pool:</b> ${esc(lasVegasPool(hotel, today))}</small></td>
                <td>${esc(lasVegasPool(hotel, today))}</td>
              </tr>`;
  }).join("\n");
  const poolNames = (open) => hotels.filter((hotel) => lasVegasBasic(hotel).open === open).map((hotel) => hotel.shortName);
  const closedPools = poolNames(false);
  const [excaliburTotal, mandalayTotal] = ["Excalibur", "Mandalay Bay"].map((name) => carText(named(name)));
  // A first pick a parent can act on: only while the price data still puts Excalibur lowest for two nights.
  const startHere = byPrice[0].hotel.shortName === "Excalibur" && excaliburTotal ? `          <li><span class="pick-chip">Lowest price</span> <span>Excalibur${priceOf("Excalibur")}: castle theme, arcade. The catch: a hotel fee of about $51 a night${winter ? ", pool closed until March" : ""}, and some reviews report smoke and worn or unclean rooms</span></li>
` : "";

  // The top prices carry the with-car total; hotels with one priced night are named in the box's details.
  const glanceHotels = hotels.map((hotel) => carText(hotel) ? { ...hotel, glanceLowNote: `or ${carText(hotel)} with hotel fee and parking` } : hotel);
  const glanceShort = (text) => text.replace(/; \d+ more with one night priced, listed below/g, "");

  const faqs = [
    ["What is the best family hotel in Las Vegas?", `It depends on what you need. ${liveFour ? "Excalibur has the lowest 2-night price we saw." : "Excalibur has a castle theme and an arcade."} Vdara has kitchenettes and no casino. Grand Chateau and Tahiti Village have kitchens and two-bedroom units. Mandalay Bay has the big beach and wave pool, but only in season. Red Rock is off the Strip with bowling, a cinema and free parking.`],
    ...(winter ? [["Which Las Vegas hotel pools are open in winter?", `Of these 10 hotels, ${closedPools.length} list their pool as closed until March 2027 or later: ${closedPools.join(", ")}. Mandalay Bay keeps one pool open and closes its lazy river and wave pool; Four Seasons guests can use it. Resorts World keeps its Bimini Pool open. Tahiti Village ${today < "2027-01-04" ? "expects its heated main pool back on January 4, 2027 (read December 29)." : "closed its heated main pool for repairs over the holidays, so ask if it has reopened."} Four Seasons closes its own pool to March 1. We found no winter dates for Grand Chateau. Read December 15, 2026 unless noted; ask the hotel before you book.`]] : []),
    ["Should a family stay on or off the Las Vegas Strip?", "Stay on the Strip if most of your plans are there, so you can skip some car trips. Expect casinos, crowds and long walks. Stay off it if you want a kitchen, free parking or a day at Red Rock Canyon."],
    ["Do these nightly prices include resort fees and taxes?", `${liveFour ? `Not necessarily. The figures are Google Hotels listing prices per night for 2 adults and kids 5 and 8, ${g18Sets.weekend.label}, seen ${lasVegasSeenLong}. Google does not show the room type or which taxes and fees are included.` : "No current family price is shown on this page."} Nine of the ten hotels charge a nightly fee, about ${lasVegasFeeRange}, on Travelocity. Compare the full total for your dates before you book.`]
  ];
  const faqJson = {
    "@context": "https://schema.org",
    "@type": "FAQPage",
    mainEntity: faqs.map(([name, text]) => ({ "@type": "Question", name, acceptedAnswer: { "@type": "Answer", text } }))
  };
  const itemListJson = {
    "@context": "https://schema.org",
    "@type": "ItemList",
    name: "Las Vegas family hotel options",
    itemListElement: hotels.map((hotel, index) => ({ "@type": "ListItem", position: index + 1, name: hotel.name, description: (() => { const w = weekendOf(hotel); return `${hotel.category}; ${w?.any ? `Google Hotels listing ${city.figure(w)} per night${w.both ? "" : `, ${city.oneNight(w)}`} for ${q18Party} (${g18Sets.weekend.label}), seen ${lasVegasSeenLong}; estimate, not a quote` : "no current family-of-4 price shown; check live rate"}`; })() }))
  };

  const holidayTables = [city.holidayTable(hotels, "christmas", "Christmas weekend, Dec 25–27, 2026", "Fri Dec 25", "Sat Dec 26", today, true), city.holidayTable(hotels, "newYear", "New Year's weekend, Jan 1–3, 2027", "Fri Jan 1", "Sat Jan 2", today, true)].join("");
  const holiday = holidayTables ? `      <section id="las-vegas-holiday-prices" class="container page-section" style="scroll-margin-top: 80px">
        <div class="section-heading"><p class="eyebrow">Holiday prices</p><h2>${holidayList.join(" and ").replace("New Year", "New\u00a0Year")} weekend${holidayList.length > 1 ? "s" : ""}</h2></div>
        <p class="hotel-holiday-note">One night, family of 4 (${esc(q18Party)}). Google Hotels, seen ${lasVegasSeen}: estimates, not quotes. Open a weekend for each hotel; prices change fast, so check live. A big jump between nights may be a different room; Google does not say.</p>
        <div class="detail-card-grid hotel-card-grid" style="grid-template-columns: 1fr;">
${holidayTables}        </div>
        <details class="hotel-more"><summary>Reading these tables</summary><p>Two figures in a cell mean two searches differed. &quot;No price&quot; means none was shown on ${lasVegasSeen}, not sold out.</p></details>
      </section>
` : "";

  const body = `    <main id="main">
      <section id="las-vegas-hotel-intro" class="page-hero hotel-hero">
        <div class="container">
          <p class="eyebrow">Las Vegas, Nevada · family hotels</p>
          <h1>Las Vegas Family Hotels</h1>
          ${contributorCredit()}
          <p>${esc(liveFour ? `10 hotels for a family of 4, with weekend${holidayList.length ? " and holiday" : ""} prices` : "10 hotels for a family of 4")}. <a href="#las-vegas-room-fit">Party of 5 or more? Units that fit</a>.</p>
        </div>
      </section>
${glanceShort(city.glance(glanceHotels, [
    { label: "themed lower-price Strip hotels", names: ["Excalibur Hotel & Casino", "New York-New York Hotel & Casino"] },
    { label: "Strip resorts and suites", names: ["Mandalay Bay Resort and Casino", "Vdara Hotel & Spa", "Marriott's Grand Chateau", "Las Vegas Hilton at Resorts World", "Four Seasons Hotel Las Vegas"] },
    { label: "off-Strip resorts", names: ["Red Rock Casino Resort & Spa", "Tahiti Village Resort", "Hilton Vacation Club Cancun Resort Las Vegas"] }
  ], today, winter ? `Want to swim? ${closedPools.length} of the 10 list no open pool this winter. See who does, below.` : "Pools here are seasonal, so check they are open."))}
      <section class="container media-section hero-photo-section">
        <figure class="licensed-photo hero-photo">
          <img src="../images/las-vegas-excalibur-2022.webp" style="object-position:55% 40%" alt="The Excalibur hotel's castle front at night: white towers with lit orange, blue and gold pointed roofs, and a hotel tower behind." width="1600" height="1068" loading="eager" fetchpriority="high" decoding="async">
          <figcaption>Excalibur, one of the 10 hotels below, on the Las Vegas Strip, September 2022. Photo: Alberto-g-rovi via <a href="https://commons.wikimedia.org/wiki/File:Hotel_Excalibur-2022_(4).jpg">Wikimedia Commons</a>, <a href="https://creativecommons.org/licenses/by/3.0/">CC BY 3.0</a>. Resized and cropped.</figcaption>
        </figure>
      </section>
      <section id="las-vegas-hotel-answer" class="container answer-box price-answer" aria-label="Short answer">
        <p class="pick-heading"><strong>Pick by what you need</strong>${liveFour ? " (family of 4, a night, Jan 22–24)" : ""}</p>
        <ul class="pick-list">
${startHere}${winter ? `          <li><span class="pick-chip">A pool in January</span> <span>Mandalay Bay${priceOf("Mandalay Bay")} (one pool; lazy river closed), Resorts World Hilton${priceOf("Resorts World Hilton")} (one pool; ask if kids can use it), or Tahiti Village (heated main pool ${today < "2027-01-04" ? "expected back January 4" : "closed for repairs over the holidays, so ask if it has reopened"}${priceOf("Tahiti Village") ? "" : "; no price shown"})</span></li>
` : `          <li><span class="pick-chip">Pools and slides</span> <span>Mandalay Bay${priceOf("Mandalay Bay")}, Tahiti Village, Cancun Resort. All seasonal: ask what is open</span></li>
`}          <li><span class="pick-chip">A kitchen</span> <span>Vdara${priceOf("Vdara")}: kitchenette, no casino. Or Grand Chateau: villas with kitchens, no hotel fee${priceOf("Grand Chateau") ? "" : " (no price shown)"}</span></li>
          <li><span class="pick-chip">Off the Strip</span> <span>Red Rock${priceOf("Red Rock")}: bowling, cinema, free parking${winter ? "; pool closed for the season" : ""}</span></li>
          <li id="las-vegas-room-fit"><span class="pick-chip">5 or more</span> <span>Two-bedroom units at Grand Chateau (8), Tahiti Village (8) or Cancun Resort (6). <a href="./las-vegas-family-hotel-rooms.html">Compare rooms by setup</a></span></li>
        </ul>
        <p class="price-basis"><strong>Main catch:</strong> ${lasVegasFees.length} of the 10 charge a nightly hotel fee, about ${lasVegasFeeRange}. Google may not include it.${winter ? ` ${closedPools.length} list no open pool this winter.` : ""}</p>
        <p class="price-basis"><strong>Parking:</strong> free at Red Rock, Tahiti Village and Cancun Resort; $20–$45 a day elsewhere.</p>
        <p class="price-basis"><strong>Dates flexible?</strong> Sunday to Wednesday cost less than the weekend before at the Las Vegas hotels we priced: <a href="../cheapest-time/las-vegas.html">see the cheapest time to go to Las Vegas</a>.</p>${excaliburTotal && mandalayTotal ? `
        <p class="price-basis"><strong>2 nights with a car, if the hotel fee is extra:</strong> Excalibur ${excaliburTotal}, Mandalay Bay ${mandalayTotal}. Estimates, before any tax not shown.</p>` : ""}
      </section>
      <section class="container trust-panel" aria-label="Review status">
        <p><strong>Rooms, fees and pools checked:</strong> December 15, 2026 (New York-New York from a May copy). <strong>Online-review themes sampled:</strong> July 2026. ${liveFour ? `<strong>Google family prices seen:</strong> ${lasVegasSeenLong}.` : "No current family price shown."}</p>
      </section>
      <section id="hotel-comparison" class="band" data-glance-first>
        <div class="container">
          <div class="section-heading"><p class="eyebrow">Comparison</p><h2>Quick hotel comparison</h2></div>
          <p class="review-label">${liveFour ? `Cheapest first where both nights were priced, then one-night prices. Google Hotels per night, ${esc(g18Sets.weekend.label)}, 2 adults + kids 5 and 8, seen ${lasVegasSeen}. Estimates, not quotes.` : "No current family price shown: check live rates."} <a href="#las-vegas-price-basis">Price basis</a> · <a href="#las-vegas-hotel-cards">Each hotel's details</a>.</p>
          <div class="comparison-scroll" role="region" aria-label="Las Vegas hotel comparison" tabindex="0">
            <table class="comparison-table hotel-comparison nyc-compare chi-compare">
              <thead><tr><th>Hotel</th><th>Weekend price (family of 4)</th><th>Room for 4</th><th>${winter ? "Pool this winter" : "Pool"}</th></tr></thead>
              <tbody>
${rows}
              </tbody>
            </table>
          </div>
          <p class="review-label chi-table-note">${liveFour ? "Google does not name the room it priced, so the room shown may cost more. " : ""}Fees, parking and room sizes come mostly from Travelocity, read December 15 (New York-New York: a May copy); tax may be extra. ${liveFour ? `"With car + fee" counts the fee as extra; if Google already included it, you pay less. Fees are shown rounded.` : ""}${winter ? " Pools can open or close early, so ask the hotel." : ""} Sources and dates are in each hotel card.</p>
          <details id="las-vegas-price-basis" style="scroll-margin-top: 80px"><summary>Full price basis</summary><p>${esc(lasVegasPriceBasis)}</p></details>
          <details><summary>Spreadsheet copy</summary><p><a href="https://familytripwise.com/where-to-stay/las-vegas-family-hotels.html#hotel-comparison">Direct link to this comparison</a> or <a href="../downloads/las-vegas-family-hotels.csv" download>download the ten-hotel comparison (.csv)</a>. The download keeps each hotel's Google prices, dates, party and price limits.</p></details>
        </div>
      </section>
${holiday}      <section id="las-vegas-hotel-cards" class="container page-section" style="scroll-margin-top: 80px">
        <div class="section-heading"><p class="eyebrow">Hotel cards</p><h2>All 10 hotels: rooms, fees, pools and reviews</h2></div>
        <p>${liveFour ? `Weekend prices: family of 4 (${esc(q18Party)}), ${esc(g18Sets.weekend.label)}, Google Hotels, seen ${lasVegasSeen}; estimates, not quotes. Lowest weekend price first.` : "Open a hotel for its room, fees and what to ask."}</p>
        <div class="detail-card-grid hotel-card-grid" style="grid-template-columns: 1fr;">
${cards}
        </div>
      </section>
      <section class="container page-section">
        <div class="section-heading"><p class="eyebrow">Common questions</p><h2>Las Vegas family hotel FAQ</h2></div>
        <div class="card-grid">
${faqs.map(([question, answer]) => `          <details class="detail-card hotel-card faq-card"><summary><h3 class="hotel-card-title">${esc(question)}</h3></summary><p>${esc(answer)}</p></details>`).join("\n")}
        </div>
      </section>
      <section class="container page-section source-section">
        <div class="section-heading"><p class="eyebrow">Sources checked</p><h2>How the hotel information was checked</h2></div>
        <p>On December 15, 2026 we read each hotel's Travelocity listing, plus the official pool pages of Four Seasons, Tahiti Village (again December 29), Resorts World and Red Rock. Each card gives its dates.</p>
        <details class="detail-card hotel-card"><summary><strong class="hotel-card-title">Method and all sources</strong></summary>
        <ul>
          <li>Fees, parking, breakfast prices and "sleeps" numbers come from Travelocity, a booking site whose fee lists may be incomplete. The exceptions are Marriott's "No Resort Fees" and $25 valet (read November 5) and Cancun Resort's free self parking (Hilton, read December 15).</li>
          <li>Winter pools: Four Seasons posts the status of its own pool and of Mandalay Bay's. Tahiti Village, Resorts World and Red Rock post their own. Excalibur, New York-New York, Vdara and Cancun Resort dates come from Travelocity, and so does Red Rock's March reopening.</li>
          <li>MGM's own pages (Mandalay Bay, Vdara, Excalibur, New York-New York) could not be read again. Their themes and attractions come from our July 22, 2026 reading.</li>
          <li>"2 nights with a car" adds two days of the cheapest parking listed and two nights of the hotel fee to Google's price. The fee is added to the cent, so a total can be $1 off the rounded figures.</li>
          <li>Reviews paraphrase a small sample from public booking and review sites. They are not representative ratings or firsthand stays.</li>
          <li>${liveFour ? "Nightly prices are Google Hotels listing prices for a family of 4 on dated nights, not booking quotes; each one comes off this page a week before its date." : `No current family price is shown: the Google Hotels prices seen ${lasVegasSeenLong} were for dates now less than a week away or past.`}</li>
        </ul>
        <ul class="source-list">
${lasVegasHotelSources.map(([label, href]) => `          <li><a href="${esc(href)}">${esc(label)}</a></li>`).join("\n")}
          <li><a href="https://commons.wikimedia.org/wiki/File:Hotel_Excalibur-2022_(4).jpg">Excalibur photo source and attribution</a> by Alberto-g-rovi; <a href="https://creativecommons.org/licenses/by/3.0/">CC BY 3.0 license</a></li>
          <li>Public Expedia, Booking.com, Hotels.com, Tripadvisor, Trip.com, Hilton, and Marriott price or review pages checked July 22, 2026; exact URLs and evidence limits are recorded in the evidence pack.</li>
          <li>Google Hotels listing prices for 2 adults and kids 5 and 8, Friday and Saturday nights of ${esc(liveFour ? g18Sets.weekend.label : "dates no longer shown")}${holidayList.length ? ` and ${holidayList.join(" and ")} weekends` : ""}, seen ${lasVegasSeenLong} via DataForSEO (receipts docs/research/dataforseo-g18-lv-*-2026-12-02.json in github.com/agarg21/family-tripwise). Quotes and dates for the December 15 reads: docs/research/las-vegas-hotel-rooms-fees-pools-2026-12-15.md.</li>
        </ul>
        </details>
      </section>
      <script type="application/ld+json">${JSON.stringify(itemListJson)}</script>
      <script type="application/ld+json">${JSON.stringify(faqJson)}</script>
    </main>`;

  return pageShell({
    title: "Top Family Hotels in Las Vegas: 10 Options by Trip Style",
    description: winter ? "Compare 10 Las Vegas family hotels: weekend price for a family of 4, the room that fits 4, hotel fees, parking and which pools are open this winter." : "Compare 10 Las Vegas family hotels: weekend price for a family of 4, the room that fits 4, hotel fees, parking and pools.",
    canonical: "where-to-stay/las-vegas-family-hotels.html",
    nav: [["./las-vegas-with-kids.html", "Where to stay"], ["../things-to-do/las-vegas-with-kids.html", "Things to do"], ["../family-itinerary/las-vegas-with-kids.html", "Itinerary"]],
    body
  });
}


// G18 (OWNER D39): San Diego uses the shared renderer. Family of 5 stays a separate party on the same weekend, Homewood only.
const sanDiegoSeen = "Dec 17";
const sanDiegoSeenLong = "December 17, 2026";
const sanDiegoSearches = [..."abcdefghij".split(""), "retry", "retry2", "retry3", "retry4"].flatMap((part) => readReceipt(`dataforseo-g18-sd-${part}-2026-12-17.json`).searches);
const sanDiegoCity = weekendCity({ key: "san-diego", searches: sanDiegoSearches, seen: sanDiegoSeen, seenLong: sanDiegoSeenLong, likeForLike: true });
const sanDiegoFiveKids = [4, 8, 12];
function sanDiegoHomewoodFive(today = q18Today) {
  const weekend = weekendPrice(sanDiegoSearches, { prefix: "sd-homewood-five", title: "Homewood Suites by Hilton San Diego Downtown/Bayside", tags: g18Sets.weekend.tags, childAges: sanDiegoFiveKids });
  if (!weekend.any || !weekendLive(weekend, today)) return null;
  const line = `${sanDiegoCity.figure(weekend)} a night (${sanDiegoCity.weekendDetail(weekend)})`;
  return { weekend, line,
    text: `Google Hotels, family of 5 (2 adults and ${kidsText(sanDiegoFiveKids)}), ${g18Sets.weekend.label}: ${line}, seen ${sanDiegoSeenLong}. Room type and number of rooms not shown; taxes, valet and other fees may be extra. Not a quote; the hotel has not confirmed 3 kids in this room.` };
}
const sanDiegoPriceBasisFor = (today = q18Today) => {
  const live = sanDiegoFamilyHotels.some((hotel) => sanDiegoCity.setPrice(hotel, "weekend", today)?.any);
  const four = live
    ? `Prices are Google Hotels listing prices per night for ${q18Party}, seen ${sanDiegoSeenLong}. Each weekend is two 1-night searches, Friday and Saturday, so each figure is one night: we show the average a night and the 2-night sum, labelled estimate. Where a search showed only one of the two nights we say so and do not add them up. The same hotel sometimes showed different prices in separate searches moments apart, and we do not know why, so those figures are shown too. Google does not show the room type, the number of rooms, or which taxes and fees are included, so these are estimates, not quotes. LEGOLAND figures are the Castle Hotel room price, not a hotel-and-tickets package. On December 17 most searches by name for the Hotel del Coronado, LEGOLAND Castle Hotel and Paradise Point came back empty, so most of their prices (and the Loews Friday price) come from area searches or other hotels' searches for the same nights and family.`
    : `No current family price is shown: the Google Hotels prices for ${q18Party} seen ${sanDiegoSeenLong} were for a weekend that is now less than a week away or past. Check live rates for your dates, room and kids' ages.`;
  const five = sanDiegoHomewoodFive(today) ? ` The Homewood family-of-5 price is a separate Google Hotels search (2 adults and ${kidsText(sanDiegoFiveKids)}) for the same weekend.` : "";
  return `${four}${five} "No price shown" means Google listed no price on the day we looked; it does not mean sold out. Resort fees, parking, food and a second room may be extra. Older samples are no longer shown because their stays have passed or they did not match a normal family weekend.`;
};

const chicagoFamilyHotels = [
  {
    name: "Embassy Suites by Hilton Chicago Downtown Magnificent Mile",
    google: { prefix: "chi-embassy-suites", title: "Embassy Suites by Hilton Chicago Downtown Magnificent Mile" },
    category: "Two-room suite, breakfast, and pool",
    area: "Streeterville",
    priceRange: "Check live rate",
    olderSample: { amount: "$282", source: "Expedia", recorded: "2026-07-23", stay: "2026-08-11" },
    shortName: "Embassy Suites",
    strengths: ["Two-room suites can separate sleep from adult downtime", "Made-to-order breakfast and an indoor pool keep two recurring family costs or needs in one place"],
    familySetup: "Hilton describes two-room suites with a separate living room, a king or two double beds, a mini fridge, microwave and coffeemaker. It lists cribs, an evening reception and kids 17 and under free in the same suite, and no confirmed connecting rooms. The daily destination charge includes a $25 food and drink credit.",
    reviewSignal: "The inspected sample included positive mentions of suite space, breakfast, pool, and location. It also surfaced elevator disruption, crowding, room condition, towels, and housekeeping.",
    priceNote: "Larger suites and event dates can price well above the Google price.",
    parentCheck: "Confirm beds and the sofa bed, whether the door closes between rooms, elevator and pool status, and the final total with the destination charge.",
    mapQuery: "Embassy Suites Chicago Downtown Magnificent Mile"
  },
  {
    name: "Homewood Suites by Hilton Chicago-Downtown",
    google: { prefix: "chi-homewood", title: "Homewood Suites by Hilton Chicago-Downtown" },
    category: "Kitchen, breakfast, and indoor-pool base",
    area: "River North",
    priceRange: "Check live rate",
    olderSample: { amount: "$209", source: "Expedia", recorded: "2026-07-23", stay: "2026-08-16" },
    shortName: "Homewood",
    strengths: ["Full kitchens and hot breakfast reduce meal setup", "An indoor pool and published connecting rooms add flexibility for longer stays"],
    familySetup: "Hilton describes two-room suites with private bedrooms and full kitchens, and lists confirmed connecting rooms. It lists cribs as not available, so bring a travel crib if you need one. Some suites on Travelocity are studios, so check for the word bedroom.",
    reviewSignal: "The inspected sample included positive mentions of suite space, kitchen, breakfast, location, and the pool. It also surfaced dated condition, city noise, pool availability or crowding, breakfast variation, and valet waits or billing.",
    priceNote: "One-bedroom and two-queen suites and peak dates can price above the Google price.",
    parentCheck: "Confirm the exact suite layout, pool status, breakfast setup, recent room condition, valet total, and final price.",
    mapQuery: "Homewood Suites by Hilton Chicago Downtown 40 East Grand"
  },
  {
    name: "Residence Inn Chicago Downtown/River North",
    google: { prefix: "chi-residence-inn", title: "Residence Inn by Marriott Chicago Downtown/River North" },
    category: "Kitchen and breakfast without a pool requirement",
    area: "River North",
    priceRange: "Check live rate",
    olderSample: { amount: "$268", source: "Expedia", recorded: "2026-07-23", stay: "2026-08-16" },
    shortName: "Residence Inn",
    strengths: ["Every suite has a full-size kitchen and breakfast is listed as complimentary", "On-site laundry and grocery-shopping service can help on a longer trip"],
    familySetup: "Marriott lists all suites with full-size kitchens, on-site laundry and grocery-shopping service. Travelocity shows most studios and one-bedroom suites with a king and a double sofa bed, and a two-bedroom suite (844 sq ft) with two doubles. One Marriott dining answer says breakfast is for a fee; its overview page says free.",
    reviewSignal: "The inspected sample included positive mentions of kitchens, breakfast, location, staff, and suite usefulness. It also surfaced room-specific city noise, kitchen supplies, the small gym, and summer value.",
    priceNote: "Exact suite, events, and summer weekends can price above the Google price.",
    parentCheck: "Confirm studio or one-bedroom, who sleeps on the sofa bed, whether the bedroom has a door, parking, and the final total for that suite.",
    mapQuery: "Residence Inn Chicago Downtown River North"
  },
  {
    name: "Sable at Navy Pier Chicago, Curio Collection by Hilton",
    google: { prefix: "chi-sable", title: "Sable at Navy Pier Chicago, Curio Collection by Hilton" },
    category: "Navy Pier-centered younger-child trip",
    area: "Navy Pier / Streeterville",
    priceRange: "Check live rate",
    olderSample: { amount: "$311", source: "Expedia", recorded: "2026-07-23", stay: "2026-08-17" },
    shortName: "Sable",
    strengths: ["The hotel can put Chicago Children's Museum and pier activities at the day's starting point", "Two-queen rooms sleep four on Travelocity; Hilton lists lake and skyline views, mini fridges and cribs"],
    familySetup: "Hilton lists two-queen rooms, mini fridges, cribs and confirmed connecting rooms. The daily destination charge includes a $10 food and drink credit and Navy Pier Ferris Wheel and Chicago Children's Museum tickets; ask how many of your party get tickets. Hilton's amenities list names no pool.",
    reviewSignal: "The inspected sample included positive mentions of views, room condition, and Navy Pier access. It also surfaced the long pier approach, wayfinding, parking cost, service inconsistency, and elevator disruption.",
    priceNote: "Pier events, views and suites can price above the Google price.",
    parentCheck: "Decide whether a pier base helps more than it complicates other days, then verify bedding, event calendar, destination charge, and final total.",
    mapQuery: "Sable at Navy Pier Chicago"
  },
  {
    name: "Swissotel Chicago",
    google: { prefix: "chi-swissotel", title: "Swissotel Chicago" },
    category: "Purpose-built Kids Suite",
    area: "New Eastside",
    priceRange: "Check live rate",
    olderSample: { amount: "$235", source: "Expedia", recorded: null, stay: null },
    shortName: "Swissotel",
    strengths: ["The current Kids Suite offer creates separate adult and child spaces", "The offer includes toys, games, movie night, and breakfast under stated terms"],
    familySetup: "The Kids Suite is a king room connected to a room with double beds. Hotel pages read November 5, 2026 listed toys, games, a movie and breakfast for two adults and up to two children, subject to availability, with kids' ages given when booking. Accor's page, read December 15, 2026, shows standard two-double rooms for up to 4 people.",
    reviewSignal: "The inspected sample included positive mentions of views, river or lake location, room size, and staff. It also surfaced dated finishes, the experience fee, parking access, room assignment or service inconsistency, and offer availability.",
    priceNote: "The Google price is not a Kids Suite quote; the Kids Suite can price higher.",
    parentCheck: "Confirm the actual Kids Suite, breakfast terms, the resort fee, parking and final total rather than assuming a standard room includes the family setup.",
    mapQuery: "Swissotel Chicago"
  },
  {
    name: "InterContinental Chicago Magnificent Mile",
    google: { prefix: "chi-intercontinental", title: "InterContinental Chicago Magnificent Mile by IHG" },
    category: "Historic indoor-pool base",
    area: "Magnificent Mile",
    priceRange: "Check live rate",
    olderSample: { amount: "$305", source: "Expedia", recorded: "2026-07-23", stay: "2026-08-09" },
    shortName: "InterContinental",
    strengths: ["The junior Olympic-size indoor pool is a distinct weather-backup amenity", "IHG lists family movie nights on Fridays and Saturdays, 6 to 8pm, for hotel guests; ask where they are held"],
    familySetup: "IHG lists Classic and Premium rooms with two double beds or one king, and connecting rooms, cribs and rollaways on request (a fee can apply). Its pool page shows hours and no closure. A notice about pool seating and locker room work from August 10 to September 16, with no year, was still on its Happenings page on December 15, 2026, so ask whether the locker rooms are open. The notice also moved pool movie nights elsewhere in the hotel for that period. Pool hours conflict: 7am-10pm on the pool page, 5am-10pm on amenities.",
    reviewSignal: "The inspected sample included positive mentions of the pool, location, historic character, and staff. It also surfaced pool crowding or depth, variable rooms, maintenance details, and parking cost.",
    priceNote: "Larger rooms and events can price above the Google price.",
    parentCheck: "Ask about locker rooms, pool hours and depth, then confirm the two-double room, any connecting request, parking and final total.",
    mapQuery: "InterContinental Chicago Magnificent Mile"
  },
  {
    name: "Hilton Chicago",
    google: { prefix: "chi-hilton", title: "Hilton Chicago" },
    category: "Museum Campus and Grant Park base",
    area: "South Loop",
    priceRange: "Check live rate",
    olderSample: { amount: "$308", source: "Expedia", recorded: null, stay: null },
    shortName: "Hilton Chicago",
    strengths: ["Grant Park and Museum Campus can shape the first half of the trip", "Hilton lists two-queen and two-double rooms for four, including versions with two bathrooms, plus an indoor pool"],
    familySetup: "Hilton's rooms page lists two queens or two doubles for four people, the same rooms with two bathrooms, a two-bedroom suite with parlor for six, and a Family Connection set (one suite plus four bedrooms) for 16. It lists a heated indoor lap pool and connecting rooms. Hilton lists cribs but Travelocity says none are available, so ask.",
    reviewSignal: "The inspected sample included positive mentions of Grant Park location, historic public spaces, pool, staff, and larger layouts. It also surfaced housekeeping consistency, dated-room variation, event-scale crowds, and parking cost.",
    priceNote: "The Google price is not a specialty-layout quote; specialty layouts and convention dates can price far higher.",
    parentCheck: "Compare the standard room with the exact larger layout needed, then verify pool, event calendar, parking, and final total.",
    mapQuery: "Hilton Chicago 720 South Michigan Avenue"
  },
  {
    name: "Hotel Zachary Chicago, a Tribute Portfolio Hotel",
    google: { prefix: "chi-zachary", title: "Hotel Zachary, Chicago, a Tribute Portfolio Hotel" },
    category: "Wrigleyville and older-kid trip",
    area: "Lakeview / Wrigleyville",
    priceRange: "Check live rate",
    olderSample: { amount: "$363", source: "Expedia", recorded: "2026-07-23", stay: "2026-08-10" },
    shortName: "Hotel Zachary",
    strengths: ["Direct Wrigley Field positioning makes a Cubs game or concert the trip anchor", "Official inventory includes double-queen and ballpark-view categories"],
    familySetup: "Hotel pages list king and double-queen rooms across the street from Wrigley Field. The FAQ says standard rooms have no refrigerator (suites do), there is no pool or spa, and self-parking is not guaranteed.",
    reviewSignal: "The inspected sample included positive mentions of Wrigley views, room condition, staff, and event convenience. It also surfaced event pricing, noise, blocked streets or rideshare friction, parking, breakfast cost, and limited cold storage.",
    priceNote: "Cubs games and concerts can price far above the Google price.",
    parentCheck: "Check the Wrigley event calendar first, then bedding, refrigerator status, post-event transport, parking, and final total.",
    mapQuery: "Hotel Zachary Chicago"
  },
  {
    name: "Four Seasons Hotel Chicago",
    google: { prefix: "chi-four-seasons", title: "Four Seasons Hotel Chicago" },
    category: "Luxury family amenities and pool",
    area: "Gold Coast",
    priceRange: "Check live rate",
    olderSample: { amount: "$630", source: "Expedia", recorded: "2026-07-23", stay: "2026-08-09" },
    shortName: "Four Seasons",
    strengths: ["The current family program combines an indoor pool, child amenities, and a play space", "The hotel's own page lists the Executive Suite (575 sq ft, sofa bed) for 2 adults and 2 children; the standard Lake-View Room is for 2 adults and 1 child"],
    familySetup: "Four Seasons lists a 44-foot indoor pool, a kids' room, child-sized robes and cribs (king rooms only in the Lake-View Room), and says children 18 and under can share a parent's room at no extra charge, space permitting. A press page says children under five dine free but gives no conditions. Travelocity shows the two-double Lake View Room for 4; the hotel's own page says 2 adults and 1 child, so ask. Its two-double accessible Lake-View room does take 2 adults and 2 children.",
    reviewSignal: "The inspected sample included positive mentions of service, pool, child amenities, views, room space, and location. It also surfaced the high total, occasional service mismatch, pool crowding, and room-layout questions.",
    priceNote: "Two-double rooms, suites, dining, and parking can push the total well above the Google price.",
    parentCheck: "Price the exact room or suite and confirm bedding, pool timing, child-dining terms, parking, and the value of the family amenities.",
    mapQuery: "Four Seasons Hotel Chicago"
  },
  {
    name: "The Langham, Chicago",
    google: { prefix: "chi-langham", title: "The Langham, Chicago", conflict: "Our family-of-4 searches for Jan 22-23 did not find this hotel." },
    category: "Riverfront luxury with a larger pool",
    area: "Chicago River / River North",
    priceRange: "Check live rate",
    olderSample: { amount: "$600", source: "Expedia", recorded: "2026-07-23", stay: "2026-08-09" },
    shortName: "Langham",
    strengths: ["The 67-foot indoor pool can support an indoor reset; an 8th-floor Kids Suite play room is listed for hotel guests (see room details)", "Large rooms and a riverfront location can work when one central luxury base is the priority"],
    familySetup: "Langham's stay page lists Deluxe and Premier rooms for three guests; four starts at the Club Executive Room and Junior Suite. Travelocity shows the two-double Deluxe and Premier rooms for 4, so ask. Rollaway beds are free, but more than two adults outside Club rooms cost extra; ask if a rollaway can make a fourth bed. The pool is 67 feet, open 6am-8pm. The Kids Suite page (read December 8, 2026) lists an 8th-floor play room for hotel guests, open daily 9 a.m. to 6 p.m. An older overview page still says the Kids Suite is suspended, so ask. Kids 17 and under stay free in existing beds, with added fees for children 6 and older in Club rooms and suites. Connecting rooms are on request.",
    reviewSignal: "The inspected sample included positive mentions of room size, river location, pool, service, and cleanliness. It also surfaced weekend pool crowding, food and parking cost, and service or climate-control inconsistency.",
    priceNote: "A room for four, connecting rooms, suites, club access, food, and parking can push the total well above the Google price.",
    parentCheck: "Confirm a room that sleeps four, any connection, pool child rules, Kids Suite status, hours, ages and any fee, food plan, parking, and final total.",
    mapQuery: "The Langham Chicago"
  }
];

const chicagoHotelSources = [
  ["Embassy Suites Magnificent Mile", "https://www.hilton.com/en/hotels/chirees-embassy-suites-chicago-downtown-magnificent-mile/"],
  ["Homewood Suites Chicago-Downtown", "https://www.hilton.com/en/hotels/chihwhw-homewood-suites-chicago-downtown/"],
  ["Homewood Suites rooms (read Dec 8, 2026)", "https://www.hilton.com/en/hotels/chihwhw-homewood-suites-chicago-downtown/rooms/"],
  ["Residence Inn River North overview", "https://www.marriott.com/en-us/hotels/chirn-residence-inn-chicago-downtown-river-north/overview/"],
  ["Residence Inn River North rooms", "https://www.marriott.com/en-us/hotels/chirn-residence-inn-chicago-downtown-river-north/rooms/"],
  ["Residence Inn River North dining", "https://www.marriott.com/en-us/hotels/chirn-residence-inn-chicago-downtown-river-north/dining/"],
  ["Sable at Navy Pier", "https://sablehotel.com/"],
  ["Sable at Navy Pier (Hilton home page, read Dec 8, 2026)", "https://www.hilton.com/en/hotels/chipiqq-sable-at-navy-pier-chicago/"],
  ["Sable hotel information", "https://www.hilton.com/en-gb/hotels/chipiqq-sable-at-navy-pier-chicago/hotel-info/"],
  ["Swissotel Kids Suite offer", "https://www.swissotel.com/hotels/chicago/promotions/family/swissotel-kids-suite/"],
  ["Swissotel Kids Suite room", "https://www.swissotel.com/hotels/chicago/suites/kid-friendly-suite/"],
  ["InterContinental rooms", "https://www.ihg.com/intercontinental/hotels/us/en/chicago/ordha/hoteldetail/rooms"],
  ["InterContinental amenities and pool", "https://www.ihg.com/intercontinental/hotels/us/en/chicago/ordha/hoteldetail/amenities"],
  ["InterContinental pool page", "https://www.ihg.com/intercontinental/hotels/us/en/chicago/ordha/hoteldetail/amenities/pool"],
  ["InterContinental project notice", "https://www.ihg.com/intercontinental/hotels/us/en/chicago/ordha/hoteldetail/amenities/special-activations"],
  ["Hilton Chicago rooms (copy dated Dec 4, 2026)", "https://www.hilton.com/en/hotels/chichhh-hilton-chicago/rooms"],
  ["Hilton Chicago amenities", "https://www.hilton.com/en/hotels/chichhh-hilton-chicago/amenities/"],
  ["Hotel Zachary rooms", "https://www.hotelzachary.com/accommodations/"],
  ["Four Seasons family guide", "https://press.fourseasons.com/chicago/trending-now/reasons-to-stay-in-chicago-with-kids/"],
  ["Four Seasons hotel facts", "https://press.fourseasons.com/chicago/hotel-facts/"],
  ["The Langham pool", "https://www.langhamhotels.com/en/the-langham/chicago/wellness/swimming-pool/"],
  ["The Langham Kids Suite page (read Dec 8, 2026)", "https://www.langhamhotels.com/en/the-langham/chicago/stay/the-kids-suite/"],
  ["The Langham hotel overview", "https://www.langhamhotels.com/en/the-langham/chicago/discover/hotel-at-a-glance/"],
  ["The Langham child policy (read Dec 8, 2026)", "https://www.langhamhotels.com/en/the-langham/chicago/policy/"],
  ["Embassy Suites rooms (read Dec 8, 2026)", "https://www.hilton.com/en/hotels/chirees-embassy-suites-chicago-downtown-magnificent-mile/rooms/"],
  ["Embassy Suites hotel information", "https://www.hilton.com/en/hotels/chirees-embassy-suites-chicago-downtown-magnificent-mile/hotel-info/"],
  ["Homewood Suites hotel information", "https://www.hilton.com/en/hotels/chihwhw-homewood-suites-chicago-downtown/hotel-info/"],
  ["Sable hotel home page", "https://www.hilton.com/en/hotels/chipiqq-sable-at-navy-pier-chicago/"],
  ["Swissotel guest services and parking", "https://www.swissotel.com/hotels/chicago/explore-hotel/guest-services/"],
  ["Hilton Chicago hotel home page", "https://www.hilton.com/en/hotels/chichhh-hilton-chicago/"],
  ["Hotel Zachary FAQ", "https://www.hotelzachary.com/faq"],
  ["Hotel Zachary parking (Marriott)", "https://www.marriott.com/en-us/hotels/chitx-hotel-zachary-chicago-a-tribute-portfolio-hotel/overview/"],
  ["Four Seasons accommodations", "https://www.fourseasons.com/chicago/accommodations/"],
  ["The Langham rooms", "https://www.langhamhotels.com/en/the-langham/chicago/stay/"],
  ["Swissotel rooms on Accor (read Dec 15, 2026)", "https://all.accor.com/hotel/A5A7/index.en.shtml"],
  ["Embassy Suites on Travelocity: fee, parking, beds", "https://www.travelocity.com/Chicago-Hotels-Embassy-Suites-Chicago-Downtown-Magnificent-Mile.h570329.Hotel-Information"],
  ["Homewood on Travelocity (copy dated Oct 23, 2026)", "https://www.travelocity.com/Chicago-Hotels-Homewood-Suites-By-Hilton-Chicago-Downtown.h281523.Hotel-Information"],
  ["Residence Inn on Travelocity", "https://www.travelocity.com/Chicago-Hotels-Residence-Inn-By-Marriott-Chicago-Downtown-River-North.h1763534.Hotel-Information"],
  ["Hilton Chicago on Travelocity", "https://www.travelocity.com/Chicago-Hotels-Hilton-Chicago-Michigan-Ave-Cultural-Mile.h12570.Hotel-Information"],
  ["InterContinental on Travelocity", "https://www.travelocity.com/Chicago-Hotels-InterContinental-Chicago-Magnificent-Mile.h20205.Hotel-Information"],
  ["Swissotel on Travelocity", "https://www.travelocity.com/Chicago-Hotels-Swissotel-Chicago.h17288.Hotel-Information"],
  ["Sable on Travelocity", "https://www.travelocity.com/Chicago-Hotels-Sable-At-Navy-Pier-Chicago.h57651125.Hotel-Information"],
  ["Hotel Zachary on Travelocity (copy dated Oct 13, 2026)", "https://www.travelocity.com/Chicago-Hotels-Hotel-Zachary-Chicago.h23055991.Hotel-Information"],
  ["Four Seasons on Travelocity (copy dated Oct 21, 2026)", "https://www.travelocity.com/Chicago-Hotels-Four-Seasons-Hotel-Chicago.h25748.Hotel-Information"],
  ["The Langham on Travelocity (copy dated Oct 17, 2026)", "https://www.travelocity.com/Chicago-Hotels-The-Langham.h6309326.Hotel-Information"]
];

// Q18 (OWNER D25, 2026-11-01): the July 23 samples (August 2026 stays, passed) are no longer shown.
// G18 (OWNER D39): the Jan 19 samples gave way to a Fri-Sun weekend plus Christmas and New Year weekends.
const chicagoSeen = "Dec 17";
const chicagoSeenLong = "December 17, 2026";
const chicagoSearches = "abcdefghi".split("").flatMap((part) => readReceipt(`dataforseo-g18-chicago-${part}-2026-12-17.json`).searches);
const chicagoCity = weekendCity({ key: "chicago", searches: chicagoSearches, seen: chicagoSeen, seenLong: chicagoSeenLong, likeForLike: true });
// FAQ note on weekend gaps, built from the same receipts (11-14: hard-coded Nov 5 names went stale on re-observation).
const chicagoFaqGaps = (hotels, today) => {
  const one = [], none = [];
  for (const hotel of hotels) { const w = chicagoCity.setPrice(hotel, "weekend", today); if (!w?.any) none.push(hotel.shortName); else if (!w.both) one.push(`${hotel.shortName} showed ${dollars(w.average)} for ${chicagoCity.oneNight(w)}`); }
  const parts = [...one, ...(none.length ? [`${none.join(" and ")} no price`] : [])];
  return parts.length ? `; ${parts.join("; ")}` : "";
};
const chicagoExtras = "Parking, nightly hotel fees, food and a second room may be extra.";
const chicagoPriceBasisFor = (today = q18Today) => {
  const live = chicagoFamilyHotels.some((hotel) => chicagoCity.setPrice(hotel, "weekend", today)?.any);
  const four = live
    ? `Prices are Google Hotels listing prices per night for ${q18Party}, seen ${chicagoSeenLong}. Each weekend is two 1-night searches, Friday and Saturday, so each figure is one night: we show the average a night and the 2-night sum, labelled estimate. Where a search showed only one of the two nights we say so and do not add them up. Google does not show the room type, the number of rooms, or which taxes and fees are included, so these are estimates, not quotes or prices for a family suite or the Kids Suite. We have no booking quote for any of these ten hotels.`
    : `No current family price is shown: the Google Hotels prices for ${q18Party} seen ${chicagoSeenLong} were for a weekend that is now less than a week away or past. Check live rates for your dates, room and kids' ages.`;
  return `${four} "No price shown" means Google listed no price on the day we looked; it does not mean sold out. ${chicagoExtras} Older samples are no longer shown because their stays have passed or they did not match a normal family weekend.`;
};
const chicagoFactsRead = {
  "Embassy Suites by Hilton Chicago Downtown Magnificent Mile": "Hilton pages read Nov 5 and Dec 8, 2026; fee, beds and headcount from Travelocity, read Dec 15, 2026.",
  "Homewood Suites by Hilton Chicago-Downtown": "Hilton pages read Nov 5 to Dec 9, 2026; beds, headcount and fee check from a Travelocity copy dated Oct 23, 2026.",
  "Residence Inn Chicago Downtown/River North": "Marriott pages read Nov 5, 2026; beds, headcount and fees from Travelocity, read Dec 15, 2026.",
  "Sable at Navy Pier Chicago, Curio Collection by Hilton": "Hilton pages read Nov 5 to Dec 8, 2026; fee and headcount from Travelocity, read Dec 15, 2026.",
  "Swissotel Chicago": "Kids Suite and self-parking from hotel pages read Nov 5, 2026; rooms from Accor; fee, breakfast and no pool from Travelocity; both read Dec 15, 2026.",
  "InterContinental Chicago Magnificent Mile": "IHG pages read Dec 15, 2026; fee, breakfast and headcount from Travelocity, read Dec 15, 2026.",
  "Hilton Chicago": "Hilton pages read Dec 15, 2026 (rooms and amenities copies dated Dec 4); fee, parking and breakfast from Travelocity, read Dec 15, 2026.",
  "Hotel Zachary Chicago, a Tribute Portfolio Hotel": "Hotel pages read Nov 5 and Dec 15, 2026; beds, headcount, breakfast and fee check from a Travelocity copy dated Oct 13, 2026.",
  "Four Seasons Hotel Chicago": "Rooms page read Dec 15, 2026, family and pool pages Nov 5; parking, breakfast and fee check from a Travelocity copy dated Oct 21, 2026. The kids' dining press page is undated.",
  "The Langham, Chicago": "Rooms page read Dec 15, 2026, Kids Suite and policy pages Dec 8, pool page Nov 5; breakfast, connecting rooms and fee check from a Travelocity copy dated Oct 17, 2026."
};
// G13 (2026-12-15): what a family of 4 compares after the price. Sources and quotes: docs/research/chicago-hotel-rooms-fees-2026-12-15.md.
// fee: null = no mandatory fee on the Travelocity listing (the listing says it may not be complete), never "no fee".
const chicagoBasics = {
  "Embassy Suites": { tags: "pool · free breakfast", room: "2-room suite: 2 doubles + sofa bed (sleeps 6) or king + sofa bed (sleeps 4)", fee: 29.35, parking: "Self $65; no valet", park: 65, breakfast: "Free, made to order", pool: "Indoor" },
  Homewood: { tags: "kitchen · pool · free breakfast", room: "Suite: 2 queens + sofa bed (sleeps 6) or king (sleeps 4)", fee: null, parking: "Valet only, $76", park: 76, breakfast: "Free, hot", pool: "Indoor" },
  "Residence Inn": { tags: "kitchen · free breakfast", room: "Studio or 1-bedroom: king + sofa bed (sleeps 4). 2-bedroom suite (sleeps 6)", fee: null, parking: "Self $60, valet $74", park: 60, breakfast: "Free", pool: "None listed" },
  "Hilton Chicago": { tags: "pool", room: "2 queens or 2 doubles (sleeps 4), some with 2 bathrooms", fee: 29.35, parking: "Self $72, valet $88", park: 72, breakfast: "Extra: about $35 an adult, $17 a child", pool: "Indoor" },
  "Hotel Zachary": { tags: "by Wrigley Field", room: "2 queens (sleeps 4)", fee: null, parking: "Self $65, valet $80", park: 65, breakfast: "Extra: about $26 each", pool: "None (hotel FAQ)" },
  InterContinental: { tags: "pool", room: "Classic room: 2 doubles (sleeps 4)", fee: 35, parking: "Valet $88", park: 88, breakfast: "Extra: $45–$65 an adult, $20–$35 a child", pool: "Indoor; ask about locker rooms" },
  Swissotel: { tags: "Kids Suite", room: "Classic room: 2 doubles (up to 4 people). Kids Suite: 2 connected rooms", fee: 35.22, parking: "Self $70 (Nov 5), valet $87", park: 70, breakfast: "Extra: about $5–$35 each; included in the Kids Suite offer", pool: "None (Travelocity)" },
  Sable: { tags: "on Navy Pier", room: "2 queens (sleeps 4) or king suite (sleeps 4)", fee: 34.48, parking: "Self $65, valet $76", park: 65, breakfast: "Extra", pool: "None listed" },
  "Four Seasons": { tags: "pool", room: "Executive Suite (2 adults + 2 kids). The standard Lake-View Room takes 2 adults + 1 child", fee: null, parking: "Self $58, valet $89", park: 58, breakfast: "Extra: about $5–$35 each", pool: "Indoor, 44 feet" },
  Langham: { tags: "pool", room: "Club Executive Room or Junior Suite (4 guests). Deluxe and Premier take 3", fee: null, parking: "Valet $88", park: 88, breakfast: "Extra: about $20–$80 an adult, $10–$40 a child", pool: "Indoor, 67 feet" }
};
const chicagoFeeText = (hotel) => { const { fee } = chicagoBasics[hotel.shortName]; return fee === null ? "None listed" : `About $${Math.round(fee)} a night`; };
const chicagoFeeHotels = chicagoFamilyHotels.filter((hotel) => chicagoBasics[hotel.shortName].fee !== null);
const chicagoFeeRange = (() => { const all = chicagoFeeHotels.map((hotel) => Math.round(chicagoBasics[hotel.shortName].fee)); return `$${Math.min(...all)}–$${Math.max(...all)}`; })();
const chicagoParkRange = (() => { const all = Object.values(chicagoBasics).map((item) => item.park); return `$${Math.min(...all)}–$${Math.max(...all)}`; })();
const chicagoFeeNames = chicagoFeeHotels.map((hotel) => hotel.shortName).join(", ").replace(/, ([^,]*)$/, " and $1");

function chicagoHotelComparisonCsv(today = q18Today) {
  const page = "https://familytripwise.com/where-to-stay/chicago-family-hotels.html";
  const liveWeekend = chicagoFamilyHotels.some((hotel) => chicagoCity.setPrice(hotel, "weekend", today));
  const headings = ["Hotel", "Trip style", "Area", liveWeekend ? "Weekend price, Jan 22-24, 2027 (USD, Google Hotels listing)" : "Weekend price (USD, Google Hotels listing)", "Party", "Weekend priced", "Price seen", "Price basis and fee limits", "Price context", "Room and family setup", "Review sources checked", "Sampled guest themes", "Most important check", "Map", "Source page", "Live comparison", "Room for 4", "Nightly hotel fee (Travelocity)", "Parking a day", "Breakfast", "Pool", "Christmas weekend price, Dec 25-27, 2026 (Google Hotels; family of 4)", "New Year's weekend price, Jan 1-3, 2027 (Google Hotels; family of 4)", "Hotel facts read"];
  const rows = chicagoFamilyHotels.map((hotel) => { const w = chicagoCity.setPrice(hotel, "weekend", today); return [
    hotel.name, hotel.category, hotel.area,
    chicagoCity.csvCell(hotel, "weekend", today) || "Check live rate", q18Party, w ? g18Sets.weekend.label : "", w?.any ? "2026-12-17" : "", chicagoPriceBasisFor(today),
    hotel.priceNote, hotel.familySetup, "2026-07-23", hotel.reviewSignal, hotel.parentCheck,
    `https://www.google.com/maps/search/?api=1&query=${encodeURIComponent(hotel.mapQuery)}`,
    `${page}#sources-checked`, `${page}#hotel-comparison`,
    chicagoBasics[hotel.shortName].room, chicagoFeeText(hotel), chicagoBasics[hotel.shortName].parking, chicagoBasics[hotel.shortName].breakfast, chicagoBasics[hotel.shortName].pool,
    chicagoCity.csvCell(hotel, "christmas", today), chicagoCity.csvCell(hotel, "newYear", today), chicagoFactsRead[hotel.name]
  ]; });
  return hotelComparisonCsv(headings, rows);
}

function chicagoFamilyHotelPage(today = q18Today) {
  const hotels = chicagoFamilyHotels;
  const chicagoPriceCell = (hotel) => chicagoCity.priceCell(hotel, today);
  const chicagoPriceBasis = chicagoPriceBasisFor(today);
  const holidayList = chicagoCity.holidayNames(hotels, today);
  const priced = hotels.map((hotel) => ({ hotel, w: chicagoCity.setPrice(hotel, "weekend", today) })).filter((row) => row.w?.both).sort((a, b) => a.w.average - b.w.average);
  const liveFour = priced.length > 0;
  const pick = (names) => names.map((name) => { const w = chicagoCity.setPrice(hotels.find((hotel) => hotel.shortName === name), "weekend", today); return `${name}${w?.any ? ` ${chicagoCity.figure(w)}${w.both ? "" : ` (${chicagoCity.oneNight(w)})`}` : ""}`; }).join(", ");
  // D52 (#12): cards open on tap, lowest weekend price first (anchors keep record order); the summary carries category, name and price.
  const summaryPrice = (hotel) => { const w = chicagoCity.setPrice(hotel, "weekend", today); return w?.any ? `${chicagoCity.weekendHead(w)} <small>${w.both ? `2 nights ≈ ${dollars(w.total)} · ` : ""}weekend estimate</small>` : `<strong class="no-price">${w ? "No price shown" : "No current price"}</strong> <small>check live rate</small>`; };
  const lowest = (hotel) => { const w = chicagoCity.setPrice(hotel, "weekend", today); return w?.any ? w.average : Infinity; };
  const cards = hotels.map((hotel, index) => ({ hotel, index })).sort((a, b) => lowest(a.hotel) - lowest(b.hotel)).map(({ hotel, index }) => `          <details class="detail-card hotel-card" id="chicago-hotel-${index + 1}" style="scroll-margin-top: 80px">
            <summary style="cursor: pointer;">
              <span class="eyebrow" style="display: block;">${esc(hotel.category)}</span>
              <h3 class="hotel-card-title">${esc(hotel.name)}</h3>
              <span style="display: block; margin-top: 6px;">${esc(`${hotel.area} · ${chicagoBasics[hotel.shortName].tags}`)}</span>
              <span class="hotel-card-price">${summaryPrice(hotel)}</span>
            </summary>
            <dl class="hotel-facts">
              <div><dt>Room for 4</dt><dd>${esc(chicagoBasics[hotel.shortName].room)}</dd></div>
              <div><dt>${liveFour ? `Weekend price (family of 4, ${esc(g18Sets.weekend.label)})` : "Family price"}</dt><dd>${chicagoPriceCell(hotel)} · <a href="#chicago-price-basis">Price basis</a></dd></div>
              <div><dt>Nightly hotel fee</dt><dd>${esc(chicagoFeeText(hotel))}</dd></div>
              <div><dt>Parking a day</dt><dd>${esc(chicagoBasics[hotel.shortName].parking)}</dd></div>
              <div><dt>Breakfast</dt><dd>${esc(chicagoBasics[hotel.shortName].breakfast)}</dd></div>
              <div><dt>Pool</dt><dd>${esc(chicagoBasics[hotel.shortName].pool)}</dd></div>
              <div><dt>Map</dt><dd><a href="${googleMapsUrl(hotel.mapQuery)}">Open in Google Maps</a></dd></div>
            </dl>
            <section><h4>Why compare it</h4><ul>${hotel.strengths.map((item) => `<li>${esc(item)}</li>`).join("")}</ul></section>
            <details class="hotel-more"><summary>Room details and what to confirm</summary><p>${esc(hotel.familySetup)}</p><p>${esc(hotel.priceNote)} ${esc(hotel.parentCheck)}</p></details>
            <p class="hotel-facts-date">${esc(chicagoFactsRead[hotel.name])}</p>
            <details class="hotel-more"><summary>Themes in sampled online reviews</summary><p>${esc(hotel.reviewSignal)}</p></details>
          </details>`).join("\n");

  const rows = hotels.map((hotel, index) => ({ hotel, index, w: chicagoCity.setPrice(hotel, "weekend", today) })).sort((a, b) => (a.w?.any ? a.w.average : Infinity) - (b.w?.any ? b.w.average : Infinity)).map(({ hotel, index }) => `              <tr>
                <td><a href="#chicago-hotel-${index + 1}">${esc(hotel.shortName).replace("InterContinental", "Inter&shy;Continental")}</a><small>${esc(hotel.area)}</small></td>
                <td>${chicagoCity.compactPriceCell(hotel, today)}<small>${esc(chicagoBasics[hotel.shortName].fee === null ? "No fee listed" : `Hotel fee: ${chicagoFeeText(hotel).replace(" a night", "").toLowerCase()}`)}</small></td>
                <td>${esc(chicagoBasics[hotel.shortName].room)}<small class="chi-phone-parking">${/^Valet/.test(chicagoBasics[hotel.shortName].parking) ? "Valet parking" : "Parking from"} $${chicagoBasics[hotel.shortName].park} a day</small></td>
                <td>${esc(chicagoBasics[hotel.shortName].parking)}</td>
              </tr>`).join("\n");

  const faqs = [
    ["What is the best family hotel in Chicago?", "There is no single best hotel for every family. Embassy Suites and Homewood solve different suite needs, Sable puts Navy Pier at the door, Swissotel has a purpose-built Kids Suite, InterContinental and Hilton Chicago answer different pool and location jobs, Hotel Zachary fits a Wrigley trip, and Four Seasons or Langham serve different luxury priorities."],
    ["Which Chicago family hotels have an indoor pool?", "Embassy Suites Magnificent Mile, Homewood Suites Chicago-Downtown, InterContinental Magnificent Mile, Hilton Chicago, Four Seasons, and The Langham list indoor pools. Pool hours, closures, depth, crowding, and child rules can change. InterContinental's pool page, read December 15, 2026, shows hours and no closure, but a notice about locker room work from August 10 to September 16, with no year, was still posted, so ask before you plan a pool day. Hotel Zachary says it has no pool, and Travelocity says Swissotel has none."],
    ["Do these Chicago hotel prices include taxes and fees?", liveFour ? `Not necessarily. For a family of 4 (${q18Party}), a normal weekend, ${g18Sets.weekend.label}, showed about ${dollars(priced[0].w.average)} a night (${priced[0].hotel.shortName}) to ${dollars(priced.at(-1).w.average)} a night (${priced.at(-1).hotel.shortName}) on Google Hotels for hotels priced both nights, seen ${chicagoSeenLong}${chicagoFaqGaps(hotels, today)}. Google does not show the room type or which taxes and fees are included, so treat them as estimates, not prices for a family suite or Kids Suite. On Travelocity, ${chicagoFeeNames} list a nightly fee of about ${chicagoFeeRange}. Parking, food and a second room may be extra. Price your exact dates, ages, room and full stay total before deciding.` : "No current family price is shown on this page. Parking, nightly hotel fees, food and a second room may be extra. Price your exact dates, ages, room and full stay total before deciding."]
  ];
  const faqJson = {
    "@context": "https://schema.org",
    "@type": "FAQPage",
    mainEntity: faqs.map(([name, text]) => ({ "@type": "Question", name, acceptedAnswer: { "@type": "Answer", text } }))
  };
  const itemListJson = {
    "@context": "https://schema.org",
    "@type": "ItemList",
    name: "Chicago family hotel options",
    itemListElement: hotels.map((hotel, index) => ({ "@type": "ListItem", position: index + 1, name: hotel.name, description: (() => { const w = chicagoCity.setPrice(hotel, "weekend", today); return `${hotel.category}; ${w?.any ? `Google Hotels listing ${chicagoCity.figure(w)} per night${w.both ? "" : `, ${chicagoCity.oneNight(w)}`} for ${q18Party} (${g18Sets.weekend.label}), seen ${chicagoSeenLong}; estimate, not a quote` : "no current family-of-4 price shown; check live rate"}`; })() }))
  };

  const holidayTables = [chicagoCity.holidayTable(hotels, "christmas", "Christmas weekend, Dec 25–27, 2026", "Fri Dec 25", "Sat Dec 26", today, true), chicagoCity.holidayTable(hotels, "newYear", "New Year's weekend, Jan 1–3, 2027", "Fri Jan 1", "Sat Jan 2", today, true)].join("");
  const holiday = holidayTables ? `      <section id="chicago-holiday-prices" class="container page-section" style="scroll-margin-top: 80px">
        <div class="section-heading"><p class="eyebrow">Holiday prices</p><h2>${holidayList.join(" and ")} weekend${holidayList.length > 1 ? "s" : ""}</h2></div>
        <p class="hotel-holiday-note">One night, family of 4 (${esc(q18Party)}). Google Hotels, seen ${chicagoSeen}: estimates, not quotes. Open a weekend for each hotel; prices change fast, so check live.</p>
        <div class="detail-card-grid hotel-card-grid" style="grid-template-columns: 1fr;">
${holidayTables}        </div>
        <details class="hotel-more"><summary>Reading these tables</summary><p>Two figures in a cell mean two searches differed. &quot;No price&quot; means none was shown on ${chicagoSeen}, not sold out. Four Seasons' high figures are as Google showed them; we don't know why, so check live.</p></details>
      </section>
` : "";

  const body = `    <main id="main">
      <section id="chicago-hotel-intro" class="page-hero hotel-hero">
        <div class="container">
          <p class="eyebrow">Chicago · where to stay with kids</p>
          <h1>Chicago Family Hotels</h1>
          ${contributorCredit()}
          <p>${esc(liveFour ? (holidayList.length ? "10 hotels for a family of 4, with weekend and holiday prices" : "10 hotels for a family of 4, with weekend prices") : "10 hotels for a family of 4")}: pick by kitchen, breakfast or pool.</p>
          <p>Need a separate bedroom, a kitchen or 2 bedrooms? <a href="./chicago-family-hotel-rooms.html">Compare Chicago hotel rooms by setup</a>.</p>
        </div>
      </section>
${chicagoCity.glance(hotels, [
    { label: "Kitchens and breakfast suites", names: ["Embassy Suites by Hilton Chicago Downtown Magnificent Mile", "Homewood Suites by Hilton Chicago-Downtown", "Residence Inn Chicago Downtown/River North"] },
    { label: "Navy Pier, Wrigley and the Kids Suite", names: ["Sable at Navy Pier Chicago, Curio Collection by Hilton", "Hotel Zachary Chicago, a Tribute Portfolio Hotel", "Swissotel Chicago"] },
    { label: "Big downtown hotels with indoor pools", names: ["InterContinental Chicago Magnificent Mile", "Hilton Chicago"] },
    { label: "Luxury with pools", names: ["Four Seasons Hotel Chicago", "The Langham, Chicago"] }
  ], today)}
      <section class="container media-section hero-photo-section">
        <figure class="licensed-photo hero-photo">
          <img src="../images/chicago-millennium-park.webp" alt="Pritzker Pavilion trellis and the Chicago skyline in Millennium Park." width="1600" height="1200" loading="eager" fetchpriority="high" decoding="async">
          <figcaption>Photo: Behnazkhazai via <a href="https://commons.wikimedia.org/wiki/File:Millennium_park,chicago.JPG">Wikimedia Commons</a>, <a href="https://creativecommons.org/licenses/by-sa/3.0/">CC BY-SA 3.0</a>. Resized and cropped.</figcaption>
        </figure>
      </section>
      <section id="chicago-hotel-answer" class="container answer-box price-answer" aria-label="Short answer">
        <p class="pick-heading"><strong>Pick by trip style</strong>${liveFour ? ` (family of 4, a night, ${esc(g18Sets.weekend.label.replace("Fri–Sun, ", "").replace(/, \d{4}$/, ""))})` : ""}</p>
        <ul class="pick-list">
          <li><span class="pick-chip">Kitchen</span> <span>${esc(pick(["Homewood", "Residence Inn"]))}</span></li>
          <li><span class="pick-chip">Suite and breakfast</span> <span>${esc(pick(["Embassy Suites"]))}: two-room suites</span></li>
          <li><span class="pick-chip">Kids' own room</span> <span>${esc(pick(["Swissotel"]))}: Kids Suite${liveFour ? " (may cost more than this)" : ""}</span></li>
          <li><span class="pick-chip">Indoor pool</span> <span>Embassy Suites, Homewood, Hilton Chicago, Four Seasons, Langham, InterContinental (ask about locker rooms)</span></li>
          <li><span class="pick-chip">Navy Pier or Cubs</span> <span>${esc(pick(["Sable"]))} at Navy Pier; ${esc(pick(["Hotel Zachary"]))} by Wrigley Field</span></li>
        </ul>
        <p class="price-basis"><strong>Main catch:</strong> Travelocity lists nightly hotel fees of about ${chicagoFeeRange} at ${esc(chicagoFeeNames)}; Google may not include them. Parking: from ${chicagoParkRange} a day.</p>${(() => {
          const hotel = hotels.find((item) => item.shortName === "Embassy Suites"), w = chicagoCity.setPrice(hotel, "weekend", today), { park, fee } = chicagoBasics[hotel.shortName];
          return w?.both ? `
        <p class="price-basis"><strong>Example:</strong> ${esc(hotel.shortName)}, 2 nights ≈ ${dollars(w.total)} + 2 days' self-parking ${dollars(park * 2)} ≈ ${dollars(w.total + park * 2)} (estimate), plus tax and about ${dollars(Math.round(fee))} a night in fees if Google left them out.</p>` : "";
        })()}
      </section>
      <section class="band" id="hotel-comparison" data-glance-first>
        <div class="container">
          <div class="section-heading"><p class="eyebrow">Comparison</p><h2>Quick hotel comparison</h2></div>
          <p class="review-label">${liveFour ? `Per night, family of 4 (${esc(q18Party)}), ${esc(g18Sets.weekend.label)}. Google Hotels, seen ${chicagoSeen}: estimates, not quotes.` : "No current family price shown: check live rates."} <a href="#chicago-price-basis">Price basis</a> · <a href="#chicago-hotel-cards">Live rates in each hotel card</a> · <a href="./chicago-with-kids.html">Compare stay areas</a>.</p>
          <div class="comparison-scroll" role="region" aria-label="Chicago hotel comparison" tabindex="0">
            <table class="comparison-table hotel-comparison chi-compare">
              <thead><tr><th>Hotel</th><th>Weekend price (family of 4)</th><th>Room for 4</th><th>Parking a day</th></tr></thead>
              <tbody>
${rows}
              </tbody>
            </table>
          </div>
          <p class="review-label chi-table-note">${liveFour ? "Google does not name the room it priced, so the room shown may cost more. " : ""}Nightly fees are from Travelocity, whose list may be incomplete and leave out tax. "No fee listed" means we saw none there, so ask. Sources and dates are in each hotel card.</p>
          <details id="chicago-price-basis" class="review-label" style="scroll-margin-top: 80px"><summary>Full price basis</summary><p><strong>Price basis:</strong> ${esc(chicagoPriceBasis)}</p></details>
          <details><summary>Spreadsheet copy</summary><p><a href="../downloads/chicago-family-hotels.csv" download>Download the ten-hotel comparison (.csv)</a>. Same Google prices, dates, party and price limits as this page.</p></details>
        </div>
      </section>
${holiday}      <section id="chicago-hotel-cards" class="container page-section" style="scroll-margin-top: 80px">
        <div class="section-heading"><p class="eyebrow">Hotel cards</p><h2>All 10 hotels${liveFour ? ", lowest weekend price first" : ""}</h2></div>
        <p>Open a hotel for its room setup, live rate, review themes and what to confirm.</p>
        <div class="detail-card-grid hotel-card-grid" style="grid-template-columns: 1fr;">
${cards}
        </div>
      </section>
      <section class="container page-section">
        <div class="section-heading"><p class="eyebrow">Common questions</p><h2>Chicago family hotel FAQ</h2></div>
        <div class="card-grid">
${faqs.map(([question, answer]) => `          <details class="detail-card hotel-card faq-card"><summary><h3 class="hotel-card-title">${esc(question)}</h3></summary><p>${esc(answer)}</p></details>`).join("\n")}
        </div>
      </section>
      <section class="container page-section source-section" id="sources-checked">
        <div class="section-heading"><p class="eyebrow">Sources checked</p><h2>How the hotel information was checked</h2></div>
        <p>Hotel facts: hotel pages and booking-site listings read November 5 to December 15, 2026; a few are stored copies from October (each card gives its dates). Review themes sampled July 23, 2026. ${liveFour ? `Prices: Google Hotels listing prices for a family of 4, seen ${chicagoSeenLong}, not quotes.` : "No current family price shown."}</p>
        <details class="detail-card hotel-card"><summary><strong class="hotel-card-title">Method and all sources</strong></summary>
        <p>Amenity facts come from official hotel pages. Headcount per room comes from the hotel page where it says so, otherwise from Travelocity; nightly fees, and some breakfast and parking prices, come from Travelocity and may or may not include tax. Online-review notes paraphrase a small directional sample from public booking and review sites; they are not representative ratings or firsthand stays. ${liveFour ? "Nightly prices are Google Hotels listing prices for a family of 4 on dated nights, not booking quotes; each one comes off this page a week before its date." : `No current family price is shown: the Google Hotels prices seen ${chicagoSeenLong} were for dates now less than a week away or past.`}</p>
        <ul class="source-list">
${chicagoHotelSources.map(([label, href]) => `          <li><a href="${esc(href)}">${esc(label)}</a></li>`).join("\n")}
          <li><a href="https://commons.wikimedia.org/wiki/File:Millennium_park,chicago.JPG">Chicago photo source and attribution</a> by Behnazkhazai; <a href="https://creativecommons.org/licenses/by-sa/3.0/">CC BY-SA 3.0 license</a></li>
          <li>Public Expedia, Booking.com, Tripadvisor, Hotels.com, KAYAK, Hilton, Marriott, IHG, Swissotel, Four Seasons, and Langham review pages checked July 23, 2026; exact URLs and evidence limits are recorded in the evidence pack.</li>
          <li>Hotel facts read November 5, December 8 and December 15, 2026 (docs/research/chicago-hotel-facts-2026-11-05.md, chicago-hotels-stale-facts-reread-2026-12-08.md and chicago-hotel-rooms-fees-2026-12-15.md in github.com/agarg21/family-tripwise).</li>
          <li>Google Hotels listing prices for 2 adults and kids 5 and 8, two 1-night searches per weekend, seen ${chicagoSeenLong} via DataForSEO (receipts docs/research/dataforseo-g18-chicago-a to i-2026-12-17.json in github.com/agarg21/family-tripwise).</li>
        </ul>
        </details>
      </section>
      <script type="application/ld+json">${JSON.stringify(itemListJson)}</script>
      <script type="application/ld+json">${JSON.stringify(faqJson)}</script>
    </main>`;

  return pageShell({
    title: "Top Family Hotels in Chicago: 10 Options by Trip Style",
    description: "Compare 10 Chicago family hotels by nightly price for a family of 4, room setup, breakfast or kitchens, indoor pools, location and online-review themes.",
    canonical: "where-to-stay/chicago-family-hotels.html",
    nav: [["./chicago-with-kids.html", "Where to stay"], ["../things-to-do/chicago-with-kids.html", "Things to do"], ["../family-itinerary/chicago-with-kids.html", "Itinerary"]],
    body
  });
}

// G18 (OWNER D39): San Antonio weekend and holiday prices (no family of 5 search; this page's five-person route is a named room check).
const sanAntonioSeen = "Dec 17";
const sanAntonioSeenLong = "December 17, 2026";
const sanAntonioSearches = [..."abcdefghi".split(""), "retry", "retry2", "retry3", "retry4"].flatMap((part) => readReceipt(`dataforseo-g18-sa-${part}-2026-12-17.json`).searches);
const sanAntonioCity = weekendCity({ key: "san-antonio", searches: sanAntonioSearches, seen: sanAntonioSeen, seenLong: sanAntonioSeenLong });

const sanAntonioFamilyHotels = [
  {
    name: "Hyatt Regency Hill Country Resort and Villas",
    google: { prefix: "sa-hyatt-hill-country", title: "Hyatt Regency Hill Country Resort and Villas" },
    category: "Full resort and water-play trip",
    area: "West San Antonio / SeaWorld",
    priceRange: "Check live rate",
    shortName: "Hyatt Hill Country",
    olderSample: { amount: "$437", basis: "total", source: "Expedia" },
    strengths: ["The official resort pages publish a water park, pools, and the Big Spring lagoon", "Published two-queen rooms accommodate two adults and two children"],
    familySetup: "This is a resort-led stay near SeaWorld, not a convenient base for walking the River Walk. The exact room, water-feature operating schedule, and daily drive plan still matter.",
    reviewSignal: "A recent public sample with strong family context often praised the pools, lazy river, activities, grounds, and service. It also surfaced limited midday food, crowded kid-heavy periods, no in-room microwave in some rooms, and a sand-rinse complaint.",
    priceNote: "A public one-night example was about $437 total; room category and high-demand resort dates can move higher.",
    parentCheck: "Confirm the exact room occupancy, current water-feature schedule, food hours, parking, and final total.",
    mapQuery: "Hyatt Regency Hill Country Resort and Villas",
    anchorQuery: "SeaWorld San Antonio"
  },
  {
    name: "JW Marriott San Antonio Hill Country Resort and Spa",
    google: { prefix: "sa-jw-marriott", title: "JW Marriott San Antonio Hill Country Resort & Spa" },
    category: "Largest water-complex resort comparison",
    area: "North San Antonio / TPC Parkway",
    priceRange: "Check live rate",
    shortName: "JW Marriott",
    olderSample: { amount: "$505", basis: "total", source: "Expedia" },
    strengths: ["Marriott publishes a nine-acre water experience with a lazy river and slides", "Some public two-queen inventory accommodates five, but the exact room controls"],
    familySetup: "The resort can fill a large share of the trip by itself. It is far from Downtown, and current wristband, slide, pool, room-occupancy, and parking rules need a dated check.",
    reviewSignal: "A recent public sample often praised the water features, family activities, service, and food. Isolated reports flagged paid parking, a temporarily unavailable slide, and one bathroom-maintenance problem.",
    priceNote: "A public one-night example was about $505 total; family occupancy, weekends, and resort demand can push the total higher.",
    parentCheck: "The current River Bluff limit is five entry wristbands per room. Confirm exact occupancy, any rule change, water-feature operations, parking, and final total.",
    operationalNotice: "Room-rest notice checked September 22, 2026: Marriott lists guestroom and exterior work from summer 2026 through spring 2027, with possible daytime noise and temporary balcony restrictions. Its enhancement FAQ gives work hours of 9am-5pm and an earlier, early-2027 estimate for guestroom completion. These describe different scopes, not a guaranteed finish date. Before booking a nap-dependent stay, confirm work near the exact room and dates; this does not establish disruption in every room or closure of the water complex.",
    operationalSources: [["Marriott room notice", "https://www.marriott.com/en-us/hotels/satjw-jw-marriott-san-antonio-hill-country-resort-and-spa/rooms/"], ["Enhancement FAQ", "https://www.marriott.com/en-us/hotels/satjw-jw-marriott-san-antonio-hill-country-resort-and-spa/overview/enhancements/"]],
    mapQuery: "JW Marriott San Antonio Hill Country Resort and Spa",
    anchorQuery: "Natural Bridge Caverns"
  },
  {
    name: "Signia by Hilton La Cantera Resort and Spa",
    google: { prefix: "sa-signia", title: "La Cantera Resort & Spa, A Signia Hilton Resort" },
    category: "Pools near Six Flags",
    area: "La Cantera / Northwest",
    priceRange: "Check live rate",
    shortName: "La Cantera",
    olderSample: { amount: "$315", basis: "total", source: "Expedia" },
    strengths: ["The property publishes five pools, including a family pool and slide", "The location is the clearest resort start for a Six Flags-led trip"],
    familySetup: "Rooms, suites, and villas differ substantially. Treat this as a pools-and-Six-Flags comparison, not a claim that every room or pool setup works for every family.",
    reviewSignal: "Recent public reviews often praised the grounds, views, pools, rooms, staff, and local shuttle. Two current reports raised pool-service or towel-availability problems, while explicit family labeling was thin.",
    priceNote: "A public one-night example was about $315 total; larger layouts and popular weekends can move higher.",
    parentCheck: "Confirm the exact room, family-pool and slide status, shuttle details, parking, and final total.",
    mapQuery: "Signia by Hilton La Cantera Resort and Spa",
    anchorQuery: "Six Flags Fiesta Texas"
  },
  {
    name: "Hyatt Vacation Club at Wild Oak Ranch",
    google: { prefix: "sa-wild-oak", title: "Hyatt Vacation Club at Wild Oak Ranch", cellNote: "Room type not shown; sales offers may apply.", tableNote: "Sales offers may apply" },
    glanceLowNote: "sales offers possible",
    category: "Vacation-club resort with a lazy river",
    area: "West San Antonio / SeaWorld",
    priceRange: "Check live rate",
    shortName: "Wild Oak",
    olderSample: { amount: "$249", basis: "before taxes", source: "Expedia" },
    strengths: ["Official inventory includes studios and one- to three-bedroom villas", "Villas publish kitchens and in-room laundry; the resort publishes pools, slides, and a lazy river"],
    familySetup: "This is a vacation-club property, and some promotional offers involve a 120-minute sales presentation. Official resort page re-read December 8, 2026: studios and one-bedroom villas sleep up to four, two-bedroom villas up to eight (a September 30 check also listed a six-adult limit) and three-bedroom villas up to twelve. For five guests, a two-bedroom villa is the smallest published category to check, not a guarantee of availability, water access, or price. Confirm the assigned kitchen, laundry, and beds.",
    roomSource: ["Official Wild Oak room categories", "https://www.hyattvacationclub.com/resorts/wild-oak-ranch"],
    reviewSignal: "A recent family-heavy public sample often praised villa space, kitchens, pools, the lazy river, activities, and grounds. It also surfaced early restaurant closing, sales-presentation offers, firm beds, and cashless snack-purchase friction.",
    priceNote: "A public one-night example was about $249 before taxes; taxes, a villa or busy dates may add to it.",
    parentCheck: "For five guests, check the two-bedroom villa first. Confirm exact party and ages, bedding, availability, kitchen and laundry equipment, current water access, offer terms, and final stay total; the July 26 sample is not a five-person quote.",
    comparisonCheck: "Check the studio or villa, rate, and water access",
    mapQuery: "Hyatt Vacation Club at Wild Oak Ranch",
    anchorQuery: "SeaWorld San Antonio"
  },
  {
    name: "Embassy Suites by Hilton San Antonio Riverwalk Downtown",
    google: { prefix: "sa-embassy", title: "Embassy Suites by Hilton San Antonio Riverwalk Downtown" },
    category: "Two-room suite and breakfast Downtown",
    area: "Downtown / River Walk",
    priceRange: "Check live rate",
    shortName: "Embassy Suites",
    olderSample: { amount: "$165", basis: "total", source: "Expedia" },
    strengths: ["Hilton publishes two-room suites and free made-to-order breakfast", "Hilton lists an outdoor pool and a complimentary evening reception"],
    familySetup: "Choose the exact suite rather than assuming every listing has the same beds or occupancy. The hotel is central, but Hilton lists no self-parking, only $62 valet (unit not stated), plus a daily Texas Recovery Fee with no amount shown.",
    reviewSignal: "A recent public sample often praised the room space, breakfast, location, and staff. It also surfaced high valet cost and occasional maintenance or service variation.",
    priceNote: "A public one-night example was about $165 total before parking; larger suites and event dates can move higher.",
    parentCheck: "Confirm exact suite beds and occupancy, breakfast timing, pool status, parking, and final total.",
    mapQuery: "Embassy Suites San Antonio Riverwalk Downtown",
    anchorQuery: "The Alamo San Antonio"
  },
  {
    name: "Homewood Suites by Hilton San Antonio-Riverwalk/Downtown",
    google: { prefix: "sa-homewood", title: "Homewood Suites by Hilton San Antonio-Riverwalk/Downtown" },
    category: "Downtown kitchen and breakfast",
    area: "Downtown / River Walk",
    priceRange: "Check live rate",
    shortName: "Homewood",
    olderSample: { amount: "$156", basis: "total", source: "Expedia" },
    strengths: ["Hilton publishes full in-suite kitchens and free hot breakfast", "The hotel offers an outdoor pool in a central River Walk location"],
    familySetup: "Studio and one-bedroom layouts solve different sleep needs. Confirm the actual door separation, beds, occupancy and kitchen equipment. Hilton lists no self-parking, only $61.70 valet (unit not stated).",
    reviewSignal: "Recent public reviews often praised spacious suites, kitchens, breakfast, location, and staff. They also surfaced expensive parking, dated details, repair concerns, and isolated room-odor or cleanliness problems.",
    priceNote: "A public one-night example was about $156 total before parking; larger suites and event dates can move higher.",
    parentCheck: "Confirm studio versus one-bedroom layout, beds, kitchen equipment, pool status, parking, and final total.",
    mapQuery: "Homewood Suites San Antonio Riverwalk Downtown",
    anchorQuery: "Hemisfair San Antonio"
  },
  {
    name: "Home2 Suites by Hilton San Antonio Riverwalk",
    google: { prefix: "sa-home2", title: "Home2 Suites by Hilton San Antonio Riverwalk" },
    category: "Studio kitchen for a larger family",
    area: "Downtown / 118 Soledad Street",
    priceRange: "Check live rate",
    shortName: "Home2",
    olderSample: { amount: "$143", basis: "total", source: "public listing" },
    strengths: ["Hilton publishes in-suite kitchens and free breakfast", "Some public two-queen-and-sofa inventory lists occupancy up to six"],
    familySetup: "This is the 118 Soledad Street Riverwalk property, not the separate Home2 Suites Downtown location. Most rooms are studios, and exact beds, occupancy, and bathroom privacy need checking. Hilton lists free hot breakfast, an outdoor pool, no self-parking and $60 valet (unit not stated).",
    reviewSignal: "A recent family-heavy public sample often praised spacious studios, kitchenette utility, location, and staff. It also surfaced basic breakfast, expensive valet parking, barn-door bathroom privacy, and a May report that the pool was under construction.",
    priceNote: "A public one-night example was about $143 total before parking; exact room and demand can move higher.",
    parentCheck: "Confirm the 118 Soledad property, exact beds and occupancy, bathroom setup, current pool operation, parking, and final total.",
    mapQuery: "Home2 Suites by Hilton San Antonio Riverwalk 118 Soledad",
    anchorQuery: "The Alamo San Antonio"
  },
  {
    name: "Drury Plaza Hotel San Antonio Riverwalk",
    google: { prefix: "sa-drury", title: "Drury Plaza Hotel San Antonio Riverwalk" },
    category: "Included-food value Downtown",
    area: "Downtown / River Walk",
    priceRange: "Check live rate",
    shortName: "Drury",
    olderSample: { amount: "$151", basis: "total", source: "Expedia" },
    strengths: ["Drury publishes free hot breakfast and its evening 5:30 Kickback", "The property has rooftop outdoor and indoor pools plus in-room microwaves and refrigerators"],
    familySetup: "Drury lists breakfast 6-9:30 a.m. weekdays and 7-10 a.m. weekends, the Kickback 5:30-7 p.m., a two-room suite with a door between bedroom and living area, and overnight valet at $43 + tax per night. Busy breakfast, elevator and pool periods may matter.",
    reviewSignal: "A recent public sample often praised breakfast, the evening food, location, value, staff, and pools. It also surfaced slow or crowded elevators, buffet lines, pool-towel shortages, and valet cost.",
    priceNote: "A public one-night example was about $151 total before parking; suite categories and event dates can move higher.",
    parentCheck: "Confirm the exact room or suite, current food schedule, pool operations, parking, and final total.",
    mapQuery: "Drury Plaza Hotel San Antonio Riverwalk",
    anchorQuery: "Hemisfair San Antonio"
  },
  {
    name: "Hotel Contessa",
    google: { prefix: "sa-contessa", title: "Hotel Contessa" },
    category: "All-suite River Walk stay",
    area: "Downtown / River Walk",
    priceRange: "Check live rate",
    shortName: "Contessa",
    olderSample: { amount: "$192", basis: "total", source: "Expedia" },
    strengths: ["The property publishes an all-suite layout with separate living space", "A heated rooftop pool adds a contained Downtown reset"],
    familySetup: "A suite label does not guarantee enough beds for the family. The hotel lists a refrigerator but does not list a microwave, valet at $53 plus tax (unit not stated), and a daily destination fee with no amount shown. Confirm the sleeping surfaces and registered occupancy.",
    reviewSignal: "A recent public sample often praised suite space, location, staff, and the rooftop pool. It also surfaced third-guest bedding not being prepared, no microwave, worn decor, and high parking or total price.",
    priceNote: "A public one-night example was about $192 total before parking; room category and strong-demand dates can move higher.",
    parentCheck: "Confirm exact bedding and occupancy, living-room separation, microwave need, pool status, parking, and final total.",
    mapQuery: "Hotel Contessa San Antonio",
    anchorQuery: "The Alamo San Antonio"
  },
  {
    name: "Hyatt Regency San Antonio Riverwalk",
    google: { prefix: "sa-hyatt-riverwalk", title: "Hyatt Regency San Antonio Riverwalk" },
    category: "Classic first-visit location",
    area: "Downtown / Alamo and River Walk",
    priceRange: "Check live rate",
    shortName: "Hyatt Regency Riverwalk",
    olderSample: { amount: "$202", basis: "total", source: "Expedia" },
    strengths: ["The hotel directly connects the Alamo and River Walk planning zones", "Hyatt publishes a rooftop pool"],
    familySetup: "This is a location-led option rather than a suite, kitchen, or included-breakfast solution. Check the exact two-queen room, bathroom size, event calendar, and room placement.",
    reviewSignal: "Recent public reviews often praised location, access, cleanliness, and staff. They also surfaced parking cost, Fiesta or hallway noise, smaller bathrooms, elevators, and weaker value for standard rooms.",
    priceNote: "A public one-night example was about $202 total before parking; events and room categories can move higher.",
    parentCheck: "Confirm exact beds and occupancy, current pool status, event noise, room placement, parking, and final total.",
    mapQuery: "Hyatt Regency San Antonio Riverwalk",
    anchorQuery: "The Alamo San Antonio"
  },
  {
    name: "San Antonio Marriott Rivercenter on the River Walk",
    google: { prefix: "sa-rivercenter", title: "San Antonio Marriott Rivercenter on the River Walk" },
    category: "Indoor pool and Rivercenter access",
    area: "Downtown / Rivercenter",
    priceRange: "Check live rate",
    shortName: "Marriott Rivercenter",
    olderSample: { amount: "$281", basis: "total", source: "Expedia" },
    strengths: ["Marriott lists an indoor pool but also labels the amenity Indoor/Outdoor Pool; confirm the current configuration", "Direct Rivercenter access can simplify meals, weather pivots, and a first-visit route"],
    familySetup: "Published two-queen rooms accommodate four, while some larger suites differ. Marriott lists self-parking at $47 and valet at $70 a day, plus a $30 daily destination fee that includes a $15 daily food and drink credit. Convention volume can matter too.",
    reviewSignal: "A recent mostly general-traveler sample often praised the location, mall access, cleanliness, staff, and pool. It also surfaced high parking and total cost plus a busier convention-hotel feel.",
    priceNote: "A public one-night example was about $281 total before parking; suites, conventions, and event dates can move higher.",
    parentCheck: "Confirm exact room occupancy, current pool configuration and operation, event calendar, parking, and final total.",
    mapQuery: "San Antonio Marriott Rivercenter on the River Walk",
    anchorQuery: "LEGOLAND Discovery Center San Antonio"
  },
  {
    name: "Omni La Mansion del Rio",
    google: { prefix: "sa-la-mansion", title: "Omni La Mansión del Rio" },
    category: "Historic central River Walk stay",
    area: "Downtown / River Walk",
    priceRange: "Check live rate",
    shortName: "Omni",
    olderSample: { amount: "$188-$191", basis: "total", source: "Expedia" },
    strengths: ["The property publishes rooms with two double beds and a heated courtyard pool", "The central location fits a compact classic-sights trip"],
    familySetup: "This is a historic, location-led hotel rather than a large-family or kitchen solution. The courtyard pool is useful for a short reset, not a resort water day.",
    reviewSignal: "A recent public sample with meaningful family context often praised the location, courtyard, pool, and staff. It also surfaced a small or shallow pool, limited pool-bar hours, valet or garage friction, and warm halls or elevators.",
    priceNote: "Public one-night examples were about $188-$191 total before parking; room and event dates can move higher.",
    parentCheck: "Confirm exact beds and occupancy, room placement, current pool operation, parking access, and final total.",
    mapQuery: "Omni La Mansion del Rio",
    anchorQuery: "The Alamo San Antonio"
  }
];

// Page text for the twelve hotels, read Dec 16, 2026 (docs/research/san-antonio-hotel-rooms-fees-pools-2026-12-16.md). The records above
// keep their July wording as historical evidence (tools/hotel-evidence.mjs); the page shows these.
const sanAntonioPage = {
  "Hyatt Hill Country": {
    strengths: ["Water park with a lazy river and a waterslide, close to SeaWorld", "Cribs are free"],
    familySetup: "Rooms with two queens sleep 4 (Travelocity). A rollaway is $35 a day. This is a place to stay put: it is not close enough to walk to the River Walk.",
    priceNote: "Larger rooms and busy dates cost more.",
    parentCheck: "Ask if the lazy river and slide will be running on your dates, when food is served, and for the full total with fee and parking."
  },
  "JW Marriott": {
    strengths: ["The biggest water park here: 9 acres, with an 1,100-foot lazy river and tall slides", "Two-queen rooms are 463 sq ft and sleep 5"],
    familySetup: "Two-queen rooms are 463 sq ft and sleep 5 (Travelocity). Cribs are free and a rollaway is $25 a night. The resort gives out at most five water-park wristbands per room, and the big slides need a height of 48 inches.",
    priceNote: "Travelocity also lists a 1.24% destination fee.",
    parentCheck: "Ask which slides will be running, where building work is, and for the full total with fee and parking."
  },
  "La Cantera": {
    strengths: ["Five outdoor pools, with a kids' pool that has a splash zone and two slides", "Near Six Flags Fiesta Texas; the resort shuttle drops off there when available"],
    familySetup: "Two-queen rooms are 395 sq ft for 4 (Travelocity). A rollaway is $35 a night; we saw nothing about cribs. One of the pools is for adults only.",
    priceNote: "Suites and villas cost more.",
    parentCheck: "Ask which pools and slides will be open, shuttle times, crib policy, and for the full total with fee and parking."
  },
  "Wild Oak": {
    strengths: ["One- to three-bedroom villas have full kitchens and laundry; studios have a kitchenette", "Indoor pool, lazy river and waterslides, with free parking"],
    familySetup: "Studios (400 sq ft) and one-bedroom villas (876 sq ft) have a king and a sofa bed and sleep 4. Two-bedroom villas sleep 8, with no more than six adults; three-bedroom villas sleep 12. No cribs and no rollaways, so bring a travel crib. This is a vacation club: some low offers require a 120-minute sales presentation.",
    priceNote: "Larger villas cost more.",
    parentCheck: "Ask whether the rate needs a sales presentation, which villa you get, which pools will be open, and for the full total."
  },
  "Embassy Suites": {
    strengths: ["Two-room suites, so kids can sleep in their own room", "Free made-to-order breakfast, and a free evening reception"],
    familySetup: "Two-room suites with two queens sleep 6 (Travelocity). Travelocity also lists a studio, so check the room name before you book. Travelocity says cribs are not available. It lists a full renovation finished in October 2025.",
    priceNote: "Hilton also lists a daily Texas Recovery Fee with no amount; Travelocity lists a 0.52% destination fee and a $75-a-night deposit.",
    parentCheck: "Ask for the exact beds, whether there is a door between the rooms, the daily fee, whether the pool is heated, and the full total with valet."
  },
  Homewood: {
    strengths: ["Full kitchens and free hot breakfast", "Rooms with a sofa bed sleep 5 or more"],
    familySetup: "Rooms with two doubles and a sofa bed are 400 sq ft and sleep 5; two queens and a sofa bed are 460 sq ft (Travelocity). An 800 sq ft layout sleeps 8. Travelocity says cribs are not available.",
    priceNote: "Travelocity also lists a 1.25% destination fee. Valet is $61.70 on Hilton's page and $55 on Travelocity.",
    parentCheck: "Ask if your room has a separate bedroom, whether the pool is open and heated, and for the full total with valet."
  },
  Home2: {
    strengths: ["Studios with a kitchenette that sleep 6", "Free breakfast and free cribs"],
    familySetup: "Studios with two queens and a sofa bed are 320 sq ft and sleep 6 (Travelocity), so it is a tight fit for a big family. No rollaways. Book the 118 Soledad Street hotel; there is another Home2 Suites Downtown.",
    priceNote: "We found no nightly hotel fee listed.",
    parentCheck: "Ask if the pool is open and heated, how private the bathroom is, and for the full total with valet."
  },
  Drury: {
    strengths: ["Free hot breakfast, plus free evening food from 5:30 to 7 p.m.", "Indoor pool and a heated rooftop pool"],
    familySetup: "Two-queen rooms are 291 sq ft for 4; suites are 398 sq ft and also sleep 4 (Travelocity). Some suites have a door between the bedroom and living area. Cribs are free and a rollaway is $15 a night. Rooms have a microwave and refrigerator.",
    priceNote: "Valet is $43 plus tax, the lowest Downtown parking price we found. Travelocity also lists a $50 deposit per stay.",
    parentCheck: "Ask for a two-queen room or a suite with a door, this season's evening food hours, and the full total with valet."
  },
  Contessa: {
    strengths: ["Every room is a suite with a living area", "Heated rooftop pool"],
    familySetup: "Suites with two doubles sleep 4; king suites sleep only 3 (Travelocity). Travelocity says cribs are not available. Rooms have a refrigerator, but the hotel does not list a microwave. Travelocity says no one under 21 can use the pool from 8 to 10 p.m.",
    priceNote: "The hotel lists a $20 daily fee plus tax. Travelocity adds a small nightly charge, a 3% service fee, a 2.5% card surcharge and a $75-a-night deposit.",
    parentCheck: "Ask for two doubles, whether the pool is open (Travelocity says it closes from December to March), and every fee in the total."
  },
  "Hyatt Regency Riverwalk": {
    strengths: ["Sits between the Alamo and the River Walk", "Rooftop pool"],
    familySetup: "Two-queen rooms are 325 sq ft for 4 (Travelocity). Travelocity says cribs are not available. No kitchen and no free breakfast.",
    priceNote: "The fee is two charges on Travelocity: $29.50 destination and $3.19 service.",
    parentCheck: "Ask if the pool is heated, for a room away from event noise, and for the full total with fee and parking."
  },
  "Marriott Rivercenter": {
    strengths: ["Connects to the Shops at Rivercenter mall", "Has an indoor pool"],
    familySetup: "Two-queen rooms are 286 sq ft for 4 (Travelocity). Cribs are free. It is a large convention hotel, so some dates are busy.",
    priceNote: "The $35 fee is Travelocity's figure, used in our total. Marriott lists $30 a day and gives back a $15 daily food and drink credit. Valet is $70 on its page and $60 on Travelocity.",
    parentCheck: "Ask about conventions on your dates, whether the outdoor pool is open, and for the full total with fee and parking."
  },
  Omni: {
    strengths: ["Historic hotel on the River Walk with a heated courtyard pool", "Cribs and rollaways are free"],
    familySetup: "Rooms with two queens or two doubles are 300 sq ft for 4 (Travelocity). No kitchen and no free breakfast. The pool suits a quick swim, not a water day.",
    priceNote: "Travelocity also lists a $100-a-night deposit. Valet comes to about $70 a night with tax.",
    parentCheck: "Ask for two queens, how far the room is from event noise, and the full total with valet."
  }
};
// What a family of 4 compares after the price. fee: null = no dollar amount found. park: cheapest listed price for one car a day; 0 = free.
// pool: winter "sure" = the hotel says year-round or winter; "indoor" = an indoor pool is listed; null = no winter dates found.
const sanAntonioBasics = {
  "Hyatt Hill Country": { tags: "water park · near SeaWorld", room: "2 queens", fee: 70.05, parking: "Self $25, valet $45", park: 25, breakfast: "Extra: about $12–$25 each", winter: null, pool: "Outdoor, listed as heated; ask about the lazy river and slide" },
  "JW Marriott": { tags: "biggest water park", room: "2 queens, 463 sq ft (sleeps 5)", fee: 65.38, parking: "Self $34, valet $49", park: 34, breakfast: "Extra: about $32–$39 an adult, $15–$19 a child", winter: "sure", pool: "Temperature-controlled water park, advertised for winter; ask which slides run" },
  "La Cantera": { tags: "near Six Flags", room: "2 queens, 395 sq ft", fee: 57, parking: "Self $25, valet $45", park: 25, breakfast: "Extra: about $40 each", winter: null, pool: "5 outdoor; no winter dates found, so ask" },
  "Wild Oak": { tags: "kitchens in villas · free parking", room: "Studio (kitchenette) or 1-bedroom villa (kitchen): king + sofa bed", fee: 41.3, parking: "Free self parking", park: 0, breakfast: "Not free; price not listed", winter: "indoor", pool: "Indoor pool; ask about the lazy river" },
  "Embassy Suites": { tags: "two rooms · free breakfast", room: "2-room suite, 2 queens (sleeps 6)", fee: null, feeText: "A daily fee applies; amount not listed (Hilton)", feeShort: "Plus a daily fee, amount not listed", unpriced: true, parking: "Valet only, $62", park: 62, valet: true, breakfast: "Free", winter: null, pool: "Outdoor; ask if it is heated" },
  Homewood: { tags: "kitchen · free breakfast", room: "2 doubles + sofa bed, 400 sq ft (sleeps 5)", fee: null, feeText: "1.25% of the rate (Travelocity)", feeShort: "Hotel fee: 1.25%", parking: "Valet only, about $62", park: 61.7, valet: true, breakfast: "Free", winter: null, pool: "Outdoor; ask if it is heated" },
  Home2: { tags: "kitchenette · free breakfast", room: "Studio: 2 queens + sofa bed, 320 sq ft (sleeps 6)", fee: null, parking: "Valet only, $60", park: 60, valet: true, breakfast: "Free", winter: null, pool: "Outdoor; ask if it is open and heated" },
  Drury: { tags: "free breakfast and evening food", room: "2 queens, 291 sq ft", fee: null, parking: "Valet $43 plus tax", park: 43, valet: true, breakfast: "Free, plus evening food", winter: "indoor", pool: "Indoor, plus a heated rooftop pool" },
  Contessa: { tags: "all suites", room: "Suite: 2 doubles", fee: 26.02, parking: "Valet only, $59 plus tax", park: 59, valet: true, breakfast: "Extra: about $15–$25 each", winter: "sure", pool: "Rooftop, heated year-round (hotel); Travelocity says closed from December, so ask" },
  "Hyatt Regency Riverwalk": { tags: "by the Alamo", room: "2 queens, 325 sq ft", fee: 32.69, parking: "Self $55, valet $66", park: 55, breakfast: "Extra: about $15–$25 an adult, $6–$15 a child", winter: null, pool: "Rooftop, outdoor; ask if it is heated" },
  "Marriott Rivercenter": { tags: "mall next door", room: "2 queens, 286 sq ft", fee: 35.46, parking: "Self $47, valet $70", park: 47, breakfast: "Extra: about $24 each", winter: "indoor", pool: "Indoor; ask about the outdoor one" },
  Omni: { tags: "historic, on the River Walk", room: "2 queens or 2 doubles, 300 sq ft", fee: null, parking: "Valet only, $65 plus tax", park: 65, valet: true, breakfast: "Extra: about $25–$35 each", winter: "sure", pool: "Heated courtyard pool, open year-round" }
};
const sanAntonioFactsRead = {
  "Hyatt Hill Country": "Travelocity copy dated October 17, 2026; heated pools from ResortPass, read December 16, 2026. Hyatt's own pages block automated reading.",
  "JW Marriott": "Travelocity listing and the resort's holiday page (winter pools) read December 16, 2026; wristbands and slide heights from an October 23, 2026 copy of Marriott's page.",
  "La Cantera": "Travelocity listing read December 16, 2026; Hilton's resort page from a December 15, 2026 copy; kids' pool details from an undated copy of the resort's pool page.",
  "Wild Oak": "Resort page and Travelocity listing read December 16, 2026.",
  "Embassy Suites": "Travelocity copy dated September 30, 2026; Hilton pages from copies dated November 10 and 24, 2026.",
  Homewood: "Travelocity copy dated October 25, 2026; Hilton page from a December 1, 2026 copy.",
  Home2: "Travelocity listing read December 16, 2026; Hilton page read December 8, 2026.",
  Drury: "Travelocity copy dated October 18, 2026; Drury's page read December 8, 2026.",
  Contessa: "Hotel FAQ and Travelocity listing read December 16, 2026.",
  "Hyatt Regency Riverwalk": "Travelocity listing read December 16, 2026; location and rooftop pool from Hyatt's page, last readable September 5, 2026.",
  "Marriott Rivercenter": "Marriott's pages read December 8, 2026; breakfast, room size and cribs from a Travelocity copy dated September 30, 2026.",
  Omni: "Hotel pool and details pages and Travelocity listing read December 16, 2026."
};
const sanAntonioBasic = (hotel) => sanAntonioBasics[hotel.shortName];
const sanAntonioText = (hotel) => sanAntonioPage[hotel.shortName];
const sanAntonioFeeText = (hotel) => { const { fee, feeText } = sanAntonioBasic(hotel); return fee === null ? feeText ?? "None found" : `About $${Math.round(fee)} a night`; };
const sanAntonioFees = Object.values(sanAntonioBasics).map((item) => item.fee).filter((fee) => fee !== null).map(Math.round);
const sanAntonioFeeRange = `$${Math.min(...sanAntonioFees)}–$${Math.max(...sanAntonioFees)}`;
// Two nights with the nightly fee and one car. Google does not say whether its price has the fee already, so the sum is a ceiling for it.
const sanAntonioCarTotal = (hotel, today) => {
  const w = sanAntonioCity.setPrice(hotel, "weekend", today), { fee, park } = sanAntonioBasic(hotel);
  return w?.both ? Math.round(w.total + (fee ?? 0) * 2 + park * 2) : null;
};

const sanAntonioHotelSources = [
  ["JW Marriott holiday page: pools in winter", "https://www.jwhillcountrychristmas.com/resort-experience"],
  ["JW Marriott San Antonio experiences", "https://www.marriott.com/en-us/hotels/satjw-jw-marriott-san-antonio-hill-country-resort-and-spa/experiences/"],
  ["Omni La Mansion del Rio pool", "https://www.omnihotels.com/hotels/san-antonio-la-mansion-del-rio/wellness/pool"],
  ["Omni La Mansion del Rio details: valet price", "https://www.omnihotels.com/hotels/san-antonio-la-mansion-del-rio/property-details"],
  ["Hotel Contessa FAQ: pool, fee, valet", "https://www.thehotelcontessa.com/our-story/faq/"],
  ["Hotel Contessa amenities", "https://www.thehotelcontessa.com/stay/amenities/"],
  ["Hyatt Vacation Club at Wild Oak Ranch", "https://www.hyattvacationclub.com/resorts/wild-oak-ranch"],
  ["Signia by Hilton La Cantera resort amenities", "https://www.hilton.com/en/hotels/satcnsa-signia-la-cantera-resort-and-spa/resort/"],
  ["La Cantera pools", "https://www.lacanteraresort.com/resort/pools/"],
  ["Embassy Suites San Antonio Riverwalk Downtown", "https://www.hilton.com/en/hotels/sateses-embassy-suites-san-antonio-riverwalk-downtown/"],
  ["Homewood Suites San Antonio-Riverwalk/Downtown", "https://www.hilton.com/en/hotels/satdnhw-homewood-suites-san-antonio-riverwalk-downtown/"],
  ["Home2 Suites San Antonio Riverwalk", "https://www.hilton.com/en/hotels/satrlht-home2-suites-san-antonio-riverwalk/"],
  ["Drury Plaza Hotel San Antonio Riverwalk", "https://www.druryhotels.com/locations/san-antonio-tx/drury-plaza-hotel-san-antonio-riverwalk"],
  ["San Antonio Marriott Rivercenter overview", "https://www.marriott.com/en-us/hotels/satrc-san-antonio-marriott-rivercenter-on-the-river-walk/overview/"],
  ["San Antonio Marriott Rivercenter experiences", "https://www.marriott.com/en-us/hotels/satrc-san-antonio-marriott-rivercenter-on-the-river-walk/experiences/"],
  ["Hyatt Regency San Antonio Riverwalk", "https://www.hyatt.com/hyatt-regency/en-US/satrs-hyatt-regency-san-antonio-riverwalk"],
  ["Hyatt Regency Hill Country day pass on ResortPass", "https://www.resortpass.com/experiences/day-pass-3219696"],
  ["Hyatt Regency Hill Country on Travelocity", "https://www.travelocity.com/San-Antonio-Hotels-Hyatt-Regency-Hill-Country-Resort-Spa.h21664.Hotel-Information"],
  ["JW Marriott on Travelocity", "https://www.travelocity.com/San-Antonio-Hotels-JW-Marriott-San-Antonio-Hill-Country-Resort-Spa.h2841775.Hotel-Information"],
  ["La Cantera on Travelocity", "https://www.travelocity.com/San-Antonio-Hotels-Signia-By-Hilton-La-Cantera-Resort-Spa.h284306.Hotel-Information"],
  ["Wild Oak Ranch on Travelocity", "https://www.travelocity.com/San-Antonio-Hotels-Hyatt-Residence-Club-San-Antonio.h1113168.Hotel-Information"],
  ["Embassy Suites on Travelocity", "https://www.travelocity.com/San-Antonio-Hotels-Embassy-Suites-San-Antonio-Riverwalk-Downtown.h3257765.Hotel-Information"],
  ["Homewood Suites on Travelocity", "https://www.travelocity.com/San-Antonio-Hotels-Homewood-Suites-By-Hilton-San-Antonio-RiverwalkDowntown.h28373.Hotel-Information"],
  ["Home2 Suites on Travelocity", "https://www.travelocity.com/San-Antonio-Hotels-Home2-Suites-By-Hilton-San-Antonio-Riverwalk.h32150296.Hotel-Information"],
  ["Drury Plaza on Travelocity", "https://www.travelocity.com/San-Antonio-Hotels-Drury-Plaza-Hotel-San-Antonio-Riverwalk.h1534252.Hotel-Information"],
  ["Hotel Contessa on Travelocity", "https://www.travelocity.com/San-Antonio-Hotels-Hotel-Contessa-Suites-On-The-Riverwalk.h1234369.Hotel-Information"],
  ["Hyatt Regency Riverwalk on Travelocity", "https://www.travelocity.com/San-Antonio-Hotels-Hyatt-Regency-San-Antonio-Riverwalk.h10636.Hotel-Information"],
  ["Marriott Rivercenter on Travelocity", "https://www.travelocity.com/San-Antonio-Hotels-San-Antonio-Marriott-Rivercenter.h8023.Hotel-Information"],
  ["Omni La Mansion on Travelocity", "https://www.travelocity.com/San-Antonio-Hotels-Omni-La-Mansion-Del-Rio.h17329.Hotel-Information"]
];

const sanAntonioPriceBasisFor = (today = q18Today) => {
  const live = sanAntonioFamilyHotels.some((hotel) => sanAntonioCity.setPrice(hotel, "weekend", today)?.any);
  const four = live
    ? `Prices are Google Hotels listing prices per night for ${q18Party}, seen ${sanAntonioSeenLong}. Each weekend is two 1-night searches, Friday and Saturday, so each figure is one night: we show the average a night and the 2-night sum, labelled estimate. Where a search showed only one of the two nights we say so and do not add them up. The same hotel sometimes showed different prices in separate searches moments apart, and we do not know why, so those figures are shown too. Google does not show the room type, the number of rooms, or which taxes and fees are included, so these are estimates, not quotes or family-suite prices.`
    : `No current family price is shown: the Google Hotels prices for ${q18Party} seen ${sanAntonioSeenLong} were for a weekend that is now less than a week away or past. Check live rates for your dates, room and kids' ages.`;
  return `${four} "No price shown" means Google listed no price on the day we looked; it does not mean sold out. Parking, resort fees, food, a suite or a second room may be extra. Older samples are no longer shown because their stays have passed or they did not match a normal family weekend.`;
};

// R1 step 1 (OWNER D44, 2026-11-12): the stay-area page names the hotels from this same record in each area, with the same
// weekend figure, so the two pages cannot disagree. Pearl and Broadway have no hotel in the guide; the page says so.
const sanAntonioStayAreas = [
  ["Downtown / River Walk", ["Home2", "Drury", "Homewood", "Embassy Suites", "Hyatt Regency Riverwalk", "Omni", "Contessa", "Marriott Rivercenter"]],
  ["Pearl / Museum Reach", [], "hotels near Pearl San Antonio"],
  ["Broadway / Brackenridge / Alamo Heights", [], "hotels near Brackenridge Park San Antonio"],
  ["Westover Hills / SeaWorld", ["Wild Oak", "Hyatt Hill Country"]],
  ["La Cantera / Six Flags", ["La Cantera"]]
];
// Shared by every stay-area page (R1 step 1): cfg = { key, hotels, city, seenLong, areas: [[area, shortNames, mapQuery?]] }.
// hotel.areaNote (else glanceLowNote) is the hotel's own caveat and travels with its price.
const areaCountWords = ["no", "one", "two", "three", "four", "five", "six", "seven", "eight"];
// oneHotel: a one-hotel area shows that hotel's figure without "from" (persona P2, Chicago 11-12; on every stay-area page since 11-12).
// areaRule: the footnote under the outside line (LV counts base types, not only places).
function stayAreaHotels({ key, hotels, city, seenLong, areas, anchor = key, oneHotel = true, fees = "taxes and fees", unitNote = "", areaRule = "Areas follow each hotel's location in our hotel guide.", facts = null, extras = {}, title = `Which of our ${hotels.length} hotels sit in each area` }, today = q18Today) {
  const byShort = (name) => {
    const index = hotels.findIndex((hotel) => hotel.shortName === name);
    if (index < 0) throw new Error(`${key} stay-area hotel not in the record: ${name}`);
    return { hotel: hotels[index], index };
  };
  const placed = areas.flatMap(([, names]) => names);
  const outside = hotels.filter((hotel) => !placed.includes(hotel.shortName));
  const weekendOf = (hotel) => city.setPrice(hotel, "weekend", today);
  const live = hotels.some((hotel) => weekendOf(hotel)?.any);
  const nb = (text) => text.replace("≈ ", "≈\u00a0");
  const caveat = (hotel) => hotel.areaNote ?? hotel.glanceLowNote;
  const priceText = (hotel) => { const w = weekendOf(hotel); return w?.any ? `${nb(city.figure(w))}${w.both ? "" : ` (${city.oneNight(w)})`}${caveat(hotel) ? `, ${caveat(hotel)}` : ""}` : "no price shown"; };
  const priceCell = (hotel) => { const w = weekendOf(hotel); return w?.any ? `${esc(nb(city.figure(w)))}${w.both ? "" : ` <small>${esc(city.oneNight(w))}</small>`}` : "<small>no price shown</small>"; };
  const note = (hotel) => { const text = caveat(hotel) ?? (facts && weekendOf(hotel)?.any ? hotel.google?.tableNote : null); return text ? ` <small>${esc(text)}</small>` : ""; };
  const factList = (pairs) => `<span class="area-hotel-facts">${pairs.map(([label, text]) => `<span><b>${esc(label)}:</b> ${esc(text)}</span>`).join("")}</span>`;
  const href = (index) => `./${key}-family-hotels.html#${anchor}-hotel-${index + 1}`;
  const average = (hotel) => (weekendOf(hotel)?.any ? weekendOf(hotel).average : Infinity);
  const sorted = (names) => names.map(byShort).sort((a, b) => average(a.hotel) - average(b.hotel));
  // "From" compares like with like: Fri+Sat averages when any hotel in the area has both nights (as likeForLike does for LV).
  const fromOf = (entries) => {
    const priced = entries.filter(({ hotel }) => weekendOf(hotel)?.any);
    const both = priced.filter(({ hotel }) => weekendOf(hotel).both);
    return (both.length ? both : priced)[0]?.hotel ?? null;
  };
  // facts: one line of fee, parking and pool per hotel (LV, 12-16). extras: well-known hotels outside the guide, never priced here.
  const extraRows = (area) => (extras[area] ?? []).map(({ name, href: url, text }) => `              <li><a href="${esc(url)}">${esc(name)}</a><b><small>price not checked</small></b>${factList(text)}</li>`);
  const card = ([area, names, mapQuery]) => {
    const entries = sorted(names);
    if (!entries.length && extras[area]) return `          <article class="quick-pick area-hotel-card">
            <span>${esc(area)}</span>
            <strong class="area-hotel-from area-hotel-none">Price not checked</strong>
            <p class="area-hotel-unit">None in our ${hotels.length}-hotel guide yet; one option to check below. <a href="${googleMapsUrl(mapQuery)}">Hotels on a map</a></p>
            <ul class="area-hotel-list">
${extraRows(area).join("\n")}
            </ul>
          </article>`;
    if (!entries.length) return `          <article class="quick-pick area-hotel-card area-hotel-empty">
            <span>${esc(area)}</span>
            <p>None in our ${hotels.length}-hotel guide yet. <a href="${googleMapsUrl(mapQuery)}">Hotels on a map</a></p>
          </article>`;
    const low = live ? fromOf(entries) : null;
    const single = oneHotel && entries.length === 1;
    // A one-night "from" figure always says which night, as the glance and table do (one hotel or several).
    const head = !live ? "" : low
      ? `            <strong class="area-hotel-from">${single ? "" : "from "}${esc(nb(city.figure(weekendOf(low))))}</strong>
            <p class="area-hotel-unit">a night${!weekendOf(low).both ? `, ${esc(city.oneNight(weekendOf(low)))}` : ""}, family of 4 · ${single ? "1 hotel in our guide · " : ""}${unitNote ? `${esc(unitNote)}${facts ? "" : " · "}` : ""}${facts ? "" : "room size not checked"}</p>\n`
      : `            <strong class="area-hotel-from area-hotel-none">No price shown</strong>
            <p class="area-hotel-unit">Google listed no price for our sample weekend (not sold out) · check live rates for your dates</p>\n`;
    return `          <article class="quick-pick area-hotel-card">
            <span>${esc(area)}</span>
${head}            <ul class="area-hotel-list">
${entries.map(({ hotel, index }) => `              <li><a href="${href(index)}">${esc(hotel.shortName)}</a>${live && (low || facts) ? `<b>${priceCell(hotel)}${note(hotel)}</b>` : ""}${facts ? factList(facts(hotel, today)) : ""}</li>`).concat(extraRows(area)).join("\n")}
            </ul>
          </article>`;
  };
  const basis = live
    ? `Family of 4 (2 adults + ${kidsText(q18Kids)}), ${g18Sets.weekend.label} · ≈ is the average of the Friday and Saturday nights · Google Hotels, seen ${seenLong} · estimates, not quotes.`
    : `Our Google Hotels prices (seen ${seenLong}) were for a weekend that is now too close or past, so none are shown. Check live rates for your dates.`;
  const oneNightShown = hotels.some((hotel) => weekendOf(hotel)?.any && !weekendOf(hotel).both);
  const after = live ? `${oneNightShown ? "A single night is marked. " : ""}Google does not show the room type, the number of rooms, or which ${fees} are included: check the room sleeps 4. ` : "";
  const outsideLine = outside.length
    ? `\n        <p class="note">Outside these ${areaCountWords[areas.length] ?? areas.length} areas: ${outside.map((hotel) => { const { index } = byShort(hotel.shortName); return `<a href="${href(index)}">${esc(hotel.shortName)}</a>${live ? ` ${esc(priceText(hotel))}` : ""} (${esc(hotel.area)})`; }).join(" · ")}. ${esc(areaRule)}</p>`
    : "";
  return `      <section class="container page-section rank-ready-section area-hotels" id="${key}-area-hotels" aria-labelledby="${key}-area-hotels-title">
        <div class="section-heading">
          <p class="eyebrow">${facts ? "Compare hotels" : "Hotels by area"}</p>
          <h2 id="${key}-area-hotels-title">${esc(title)}</h2>
        </div>
        <p class="note">${esc(basis)}</p>
        <div class="quick-pick-grid area-hotel-grid${facts ? " area-hotel-grid-facts" : ""}">
${areas.map(card).join("\n")}
        </div>${after ? `\n        <p class="note">${esc(after.trim())}</p>` : ""}${outsideLine}
      </section>`;
}
const sanAntonioStayAreaHotels = (today = q18Today) => stayAreaHotels({ key: "san-antonio", hotels: sanAntonioFamilyHotels, city: sanAntonioCity, seenLong: sanAntonioSeenLong, areas: sanAntonioStayAreas }, today);
// San Diego: the five areas of the stay page; Catamaran (Pacific Beach) and LEGOLAND (Carlsbad) sit outside them per the record.
const sanDiegoStayAreas = [
  ["Mission Bay", ["Bahia", "Mission Bay Resort", "Hyatt Mission Bay", "Paradise Point", "The Dana"]],
  ["La Jolla", ["La Jolla Shores"]],
  ["Downtown / Little Italy", ["Homewood", "Manchester Grand Hyatt"]],
  ["Coronado", ["Loews", "Hotel del"]],
  ["Mission Valley / Hotel Circle", [], "hotels Mission Valley Hotel Circle San Diego"]
];
const sanDiegoStayAreaHotels = (today = sanDiegoToday) => stayAreaHotels({ key: "san-diego", hotels: sanDiegoFamilyHotels, city: sanDiegoCity, seenLong: sanDiegoSeenLong, areas: sanDiegoStayAreas }, today);

// New York City: the stay page's five bases. Residence Inn (Central Park South at Columbus Circle) counts as Midtown;
// no guide hotel is in Long Island City, so the page says so. Hotel-page anchors are nyc-hotel-N.
const newYorkCityStayAreas = [
  ["Upper West Side", ["Beacon"]],
  ["Midtown", ["Homewood", "Residence Inn", "Radio City", "Embassy Suites", "TRYP", "Kimberly", "Marquis", "Lotte Palace"]],
  ["Downtown / Tribeca", ["Conrad", "Four Seasons Downtown"]],
  ["Brooklyn Heights / Downtown Brooklyn", ["1 Hotel"]],
  ["Long Island City", [], "hotels Long Island City Queens"]
];
const newYorkCityStayAreaHotels = (today = nycToday) => stayAreaHotels({ key: "new-york-city", anchor: "nyc", hotels: newYorkCityFamilyHotels, city: nycCity, seenLong: nycSeenLong, areas: newYorkCityStayAreas }, today);

// Chicago: the stay page's five bases. InterContinental (Magnificent Mile) and Langham (river, River North) count as
// River North / Streeterville; Swissotel (New Eastside, inside the Loop community area) as Loop / Millennium Park.
// Hotel Zachary (Lakeview) and Four Seasons (Gold Coast) sit outside per the record; no guide hotel is in Lincoln Park or West Loop.
const chicagoStayAreas = [
  ["River North / Streeterville", ["Embassy Suites", "Homewood", "Residence Inn", "Sable", "InterContinental", "Langham"]],
  ["Lincoln Park", [], "hotels Lincoln Park Chicago"],
  ["Loop / Millennium Park", ["Swissotel"]],
  ["South Loop / Museum Campus", ["Hilton Chicago"]],
  ["West Loop", [], "hotels West Loop Chicago"]
];
const chicagoStayAreaHotels = (today = q18Today) => stayAreaHotels({ key: "chicago", hotels: chicagoFamilyHotels, city: chicagoCity, seenLong: chicagoSeenLong, areas: chicagoStayAreas, oneHotel: true }, today);

// Las Vegas: the stay page's six areas (12-16: real places, not "base types"). Vdara and Grand Chateau (Harmon Avenue) count as
// Center Strip, Tahiti Village and Cancun Resort (South Las Vegas Boulevard) as south of the Strip, by their record's area.
// Circus Circus and Golden Nugget are not guide hotels: facts from their Hotels.com listings (read Dec 16), no price shown.
const lasVegasStayAreas = [
  ["Center Strip", ["Vdara", "Grand Chateau"]],
  ["South Strip", ["Mandalay Bay", "Four Seasons", "Excalibur", "New York-New York"]],
  ["North Strip", ["Resorts World Hilton"]],
  ["Downtown / Fremont", [], "hotels Downtown Las Vegas Fremont Street"],
  ["South of the Strip", ["Tahiti Village", "Cancun Resort"]],
  ["Summerlin (west side)", ["Red Rock"]]
];
const lasVegasStayExtras = {
  "North Strip": [{ name: "Circus Circus", href: "https://www.hotels.com/ho118583", text: [["Hotel fee", "about $51 a night"], ["Parking", "free self parking"], ["Room for 4", "2 queens, about 350 sq ft"], ["Pool", "open March to October"]] }],
  "Downtown / Fremont": [{ name: "Golden Nugget", href: "https://www.hotels.com/ho152625/", text: [["Hotel fee", "about $52 a night"], ["Parking", "self parking included in the fee"], ["Room for 4", "2 double beds, about 370 sq ft; no cribs"], ["Pool", "closed November 5 to March 6"]] }]
};
const lasVegasStayFacts = (hotel, today) => {
  const { fee, parking } = lasVegasBasic(hotel);
  const lower = (text) => (/^(January|February|March|April|May|June|July|August|September|October|November|December)\b/.test(text) ? text : text.replace(/^[A-Z](?=[a-z])/, (letter) => letter.toLowerCase()));
  return [["Hotel fee", fee === null ? "none" : `about $${Math.round(fee)} a night`], ["Parking", lower(parking)], ["Pool", lower(lasVegasPool(hotel, today))]];
};
const lasVegasStayAreaHotels = (today = q18Today) => stayAreaHotels({ key: "las-vegas", hotels: lasVegasFamilyHotels, city: lasVegasCity, seenLong: lasVegasSeenLong, areas: lasVegasStayAreas, fees: "taxes and resort fees", unitNote: "hotel fee may be extra", title: "Hotels by area: price, fees and pools", facts: lasVegasStayFacts, extras: lasVegasStayExtras }, today);

// Stay-page cost glance (R1 step 1, LV persona P2 11-12: no cost on the first phone screen). It sits under the page top and
// repeats each area card's head figure (same record, same like-for-like rule), at most four areas, lowest first.
// rooms (Chicago persona P2, 11-12; one page per release; San Antonio 11-12: all its Nov 5 rows show visitors 4): the lead line says the figure is per night for 4 guests and the
// basis says Google shows no room type or room count, in the area cards' words; link texts stay on one line.
// SA design review 11-12 (readability 3): party named once in the lead, area gaps on their own line, basis ≤30 words.
// Las Vegas 11-12: all 558 Nov 5 result rows (9 receipts) show visitors 4 and no room fields, so rooms mode is on; in rooms mode
// hotel names do not wrap (P3 11-12: "Rock)" alone on a line at 390).
// San Diego and New York City 11-12: every family-of-4 Nov 5 row (SD 886, NYC 708; party 2 adults + kids 5, 8) shows visitors 4 and
// no room fields (the visitors-5 rows are the separate family-of-5 searches), so rooms mode is on for all five stay pages.
function stayAreaGlance({ key, hotels, city, seenLong, areas, extraNote = "taxes and fees may be extra", rooms = false, totalLine = null, lead = null, noneText = "none in our guide yet" }, today = q18Today) {
  const caveat = (hotel) => hotel.areaNote ?? hotel.glanceLowNote;
  const weekendOf = (hotel) => city.setPrice(hotel, "weekend", today);
  const byShort = (name) => { const hotel = hotels.find((entry) => entry.shortName === name); if (!hotel) throw new Error(`${key} stay glance hotel not in the record: ${name}`); return hotel; };
  const nb = (text) => text.replace("≈ ", "≈\u00a0");
  const none = areas.filter(([, names]) => !names.length).map(([area]) => area);
  const rows = areas.map(([area, names]) => {
    const priced = names.map(byShort).filter((hotel) => weekendOf(hotel)?.any);
    const both = priced.filter((hotel) => weekendOf(hotel).both);
    const pool = (both.length ? both : priced).sort((a, b) => weekendOf(a).average - weekendOf(b).average);
    return pool.length ? { area, hotel: pool[0], w: weekendOf(pool[0]), single: names.length === 1 } : null;
  }).filter(Boolean).sort((a, b) => a.w.average - b.w.average).slice(0, 4);
  // Areas with guide hotels but no Google price are named, never dropped silently (LV glance P3, 11-12).
  const unpriced = areas.filter(([, names]) => names.length && !names.map(byShort).some((hotel) => weekendOf(hotel)?.any)).map(([area]) => area);
  const sp = rooms ? "\u00a0" : " ";
  const links = `<a href="#${key}-area-hotels">Hotels${sp}by${sp}area</a> · <a href="./${key}-family-hotels.html">All${sp}${hotels.length}${sp}hotels</a>`;
  if (!rows.length) return `      <section id="${key}-stay-glance" class="container answer-box hotel-budget-glance" aria-label="Nightly cost at a glance">
            <p><strong>About how much a night?</strong> No current family price is shown. Check live rates for your dates. ${links}.</p>
        </section>`;
  return `      <section id="${key}-stay-glance" class="container answer-box hotel-budget-glance q18-glance" aria-label="Nightly cost at a glance">
            <p><strong>About how much a night?</strong> ${lead ? esc(lead) : `Family of 4${rooms ? ` (${esc(q18Party)})` : ""}, ${esc(g18Sets.weekend.label)} (estimate${rooms ? " for all 4 guests" : ""}${extraNote ? `; ${esc(extraNote)}` : ""}):`}</p>
            <ul>
${rows.map(({ area, hotel, w, single }) => `              <li><strong>${single ? "" : "From "}${esc(nb(city.figure(w)))}</strong> ${esc(area)} <small>(${esc(rooms ? (hotel.stayName ?? hotel.shortName).replace(/ /g, "\u00a0") : hotel.shortName)}${w.both ? "" : `, ${city.oneNight(w)}`}${caveat(hotel) ? `, ${esc(caveat(hotel))}` : ""})</small></li>`).join("\n")}
            </ul>
${totalLine?.(today) ? `            ${totalLine(today)}\n` : ""}${rooms ? `${unpriced.length || none.length ? `            <p class="q18-basis">${unpriced.length ? `${esc(unpriced.join(", "))}: no price for this weekend.${none.length ? " " : ""}` : ""}${none.length ? `${esc(none.join(", "))}: ${esc(noneText)}.` : ""}</p>
` : ""}            <p class="q18-basis">Google Hotels, seen ${esc(seenLong)}; ≈ is the Fri–Sat average. Room size and count not shown: confirm it sleeps 4. ${links}.</p>` : `            <p class="q18-basis">${unpriced.length ? `${esc(unpriced.join(", "))}: no price for this weekend. ` : ""}${none.length ? `${esc(none.join(", "))}: none in our guide yet. ` : ""}${esc(`Google Hotels, ${q18Party}, seen ${seenLong}; ≈ is the Fri–Sat average; room type not shown.`)} ${links}.</p>`}
        </section>`;
}
const sanAntonioStayAreaGlance = (today = q18Today) => stayAreaGlance({ key: "san-antonio", hotels: sanAntonioFamilyHotels, city: sanAntonioCity, seenLong: sanAntonioSeenLong, areas: sanAntonioStayAreas, rooms: true }, today);
const sanDiegoStayAreaGlance = (today = sanDiegoToday) => stayAreaGlance({ key: "san-diego", hotels: sanDiegoFamilyHotels, city: sanDiegoCity, seenLong: sanDiegoSeenLong, areas: sanDiegoStayAreas, rooms: true }, today);
const newYorkCityStayAreaGlance = (today = nycToday) => stayAreaGlance({ key: "new-york-city", hotels: newYorkCityFamilyHotels, city: nycCity, seenLong: nycSeenLong, areas: newYorkCityStayAreas, rooms: true }, today);
// Chicago: destination charges at Embassy Suites and Sable are in the record (chicagoExtras); the lead line says "fees" to stay ≤30 words (G13 12-10).
const chicagoStayAreaGlance = (today = q18Today) => stayAreaGlance({ key: "chicago", hotels: chicagoFamilyHotels, city: chicagoCity, seenLong: chicagoSeenLong, areas: chicagoStayAreas, extraNote: "taxes, parking, fees may be extra", rooms: true }, today);
// The stay page's real-cost line: 2 nights with the nightly fee and a car (same sums as the hotel page) for the lowest
// both-nights hotel and the first-trip area's Vdara, then the winter pool warning. Both go when the prices go.
const lasVegasStayTotal = (today) => {
  const totals = lasVegasFamilyHotels.map((hotel) => ({ name: hotel.shortName, total: lasVegasCarTotal(hotel, today) })).filter(({ total }) => total !== null).sort((a, b) => a.total - b.total);
  if (!totals.length) return null;
  const picks = [totals[0], ...totals.filter(({ name }, index) => index && name === "Vdara")];
  const noPool = lasVegasFamilyHotels.filter((hotel) => lasVegasBasic(hotel).open === false).length;
  return `<p><strong>2 nights with a car, if the hotel fee is extra:</strong> ${picks.map(({ name, total }) => `<strong>≈\u00a0${dollars(total)}</strong> ${esc(name)}`).join(", ")}. Tax may be extra.</p>${lasVegasWinter(today) ? `\n            <p><strong>Winter pools:</strong> ${noPool} of our ${lasVegasFamilyHotels.length} hotels list no open pool for guests (Four Seasons guests can use Mandalay Bay's).</p>` : ""}`;
};
// Hotel cost line for the itinerary box: same record and totals as the stay page; gone when the weekend sample is gone.
const lasVegasItineraryHotelLine = (today = q18Today) => {
  const named = (name) => lasVegasFamilyHotels.find((hotel) => hotel.shortName === name);
  const [south, center] = ["Excalibur", "Vdara"].map((name) => lasVegasCarTotal(named(name), today));
  if (!south || !center) return "";
  const basics = ["Excalibur", "Vdara"].map((name) => lasVegasBasic(named(name)));
  const parkOff = basics.map(({ park }) => park * 2);
  const shut = lasVegasWinter(today) && basics.every(({ open }) => open === false);
  return `<p><strong>Hotel, 2 nights:</strong> ≈\u00a0${dollars(south)} at Excalibur (South Strip) or ≈\u00a0${dollars(center)} at Vdara (Center Strip), with hotel fee and parking. ${shut ? "Both pools are closed for winter. " : ""}No car? Take off about $${parkOff[0]} or $${parkOff[1]}.</p>
        <p class="plan-basis">Hotel estimate: ${esc(g18Sets.weekend.label)}, ${esc(q18Party)}. Google Hotels, seen ${esc(lasVegasSeenLong)}; if the price already has the fee, you pay less. Tax may be extra.</p>`;
};
const lasVegasStayAreaGlance = (today = q18Today) => stayAreaGlance({ key: "las-vegas", hotels: lasVegasFamilyHotels, city: lasVegasCity, seenLong: lasVegasSeenLong, areas: lasVegasStayAreas, extraNote: "taxes, hotel fees, parking not shown", rooms: true, totalLine: lasVegasStayTotal, lead: `Family of 4 (${q18Party}), ${g18Sets.weekend.label}. Estimates; taxes, hotel fees and parking not shown:`, noneText: "price not checked" }, today);

function sanAntonioFamilyHotelPage(today = q18Today) {
  const hotels = sanAntonioFamilyHotels;
  const city = sanAntonioCity;
  const sanAntonioPriceBasis = sanAntonioPriceBasisFor(today);
  const holidayList = city.holidayNames(hotels, today);
  const weekendOf = (hotel) => city.setPrice(hotel, "weekend", today);
  const liveFour = hotels.some((hotel) => weekendOf(hotel)?.any);
  const named = (name) => hotels.find((hotel) => hotel.shortName === name);
  const priceOf = (name) => { const w = weekendOf(named(name)); return w?.any ? ` ${city.figure(w).replace("≈ ", "≈ ")}${w.both ? "" : ` (${city.oneNight(w)})`}` : ""; };
  const carText = (hotel) => { const total = sanAntonioCarTotal(hotel, today); return total ? `≈ ${dollars(total)}` : ""; };
  const summaryPrice = (hotel) => { const w = weekendOf(hotel); return w?.any ? `${city.weekendHead(w)} <small>${w.both ? `2 nights ≈ ${dollars(w.total)} · ` : ""}weekend estimate</small>` : `<strong class="no-price">No price shown</strong> <small>${w ? `none listed on ${sanAntonioSeen}, not sold out` : "our weekend dates are too close or past"}</small>`; };
  const hotelId = (index) => `san-antonio-hotel-${index + 1}`;
  // Both nights priced first, cheapest first; then one-night figures; then unpriced. An average and a single night are not ranked together.
  const priceRank = (hotel) => { const w = weekendOf(hotel); return !w?.any ? [2, 0] : w.both ? [0, w.average] : [1, w.average]; };
  const byPrice = hotels.map((hotel, index) => ({ hotel, index })).sort((a, b) => { const [x, y] = [priceRank(a.hotel), priceRank(b.hotel)]; return x[0] - y[0] || x[1] - y[1]; });
  const poolLabel = lasVegasWinter(today) ? "Pool in winter" : "Pool";
  const cards = byPrice.map(({ hotel, index }) => {
    const basic = sanAntonioBasic(hotel), text = sanAntonioText(hotel), w = weekendOf(hotel), total = carText(hotel);
    return `          <details class="detail-card hotel-card" id="${hotelId(index)}">
            <summary style="cursor: pointer;">
              <span class="eyebrow" style="display: block;">${esc(hotel.area)}</span>
              <h3 class="hotel-card-title">${esc(hotel.name)}</h3>
              <span style="display: block; margin-top: 6px;">${esc(basic.tags)}</span>
              <span class="hotel-card-price">${summaryPrice(hotel)}</span>
            </summary>
            <dl class="hotel-facts">
              <div><dt>Room for 4</dt><dd>${esc(basic.room)}</dd></div>
              <div><dt>Weekend price</dt><dd>${w?.any ? `<small>${esc(`Family of 4, ${g18Sets.weekend.label}. ${city.weekendDetail(w)}. Google Hotels estimate, not a quote.${hotel.google.tableNote ? ` ${hotel.google.tableNote}.` : ""}`)}</small> ${q18LiveLink(hotel)}` : city.noPrice(hotel, today)} · <a href="#san-antonio-price-basis">Price basis</a></dd></div>
              <div><dt>Nightly hotel fee</dt><dd>${esc(sanAntonioFeeText(hotel))}</dd></div>
              <div><dt>Parking a day</dt><dd>${esc(basic.parking)}</dd></div>
              <div><dt>Breakfast</dt><dd>${esc(basic.breakfast)}</dd></div>
              <div><dt>${poolLabel}</dt><dd>${esc(basic.pool)}</dd></div>${total ? `
              <div class="hotel-fact-wide"><dt>2 nights with a car</dt><dd>${total} <small>Google price + ${basic.valet ? "valet" : "self parking"}${basic.fee === null ? "" : " + hotel fee if it is extra"}, before any tax${basic.unpriced ? " or daily fee" : basic.feeText ? " or the 1.25% fee" : ""} not shown</small></dd></div>` : ""}
              <div><dt>Map</dt><dd><a href="${googleMapsUrl(hotel.mapQuery)}">Open in Google Maps</a></dd></div>
            </dl>
            <section><h4>Good for</h4><ul>${text.strengths.map((item) => `<li>${esc(item)}</li>`).join("")}</ul></section>${hotel.operationalNotice && today < "2027-04-01" ? `
            <p class="hotel-room-note"><strong>Building work:</strong> Travelocity lists work on the outside and some guest rooms from July 9, 2026 to March 31, 2027, in business hours. Marriott's notice (read September 22) says there may be daytime noise and limits on balconies. Planning naps? Ask about your exact room. ${hotel.operationalSources.map(([label, url]) => `<a href="${esc(url)}">${esc(label)}</a>`).join("; ")}.</p>` : ""}
            <details class="hotel-more"><summary>Room details and what to ask</summary><p>${esc(text.familySetup)}</p><p>${esc(text.priceNote)} ${esc(text.parentCheck)}</p></details>
            <details class="hotel-more"><summary>Themes in online reviews sampled July 2026</summary><p>${esc(hotel.reviewSignal)}</p></details>
            <p class="hotel-facts-date">${esc(sanAntonioFactsRead[hotel.shortName])}</p>
          </details>`;
  }).join("\n");

  const rows = byPrice.map(({ hotel, index }) => {
    const basic = sanAntonioBasic(hotel), total = carText(hotel);
    const parking = basic.park === 0 ? "Free parking" : `${basic.valet ? "Valet" : "Parking"} $${Math.round(basic.park)} a day`;
    return `              <tr>
                <td><a href="#${hotelId(index)}">${esc(hotel.name.replace("San Antonio Marriott Rivercenter on the River Walk", "Marriott Rivercenter").replace(/ by Hilton San Antonio.*$| San Antonio Riverwalk$| San Antonio Hill Country Resort and Spa$| Resort and Villas$|Signia by Hilton (?=La Cantera)/g, "").replace("Hyatt Regency Hill", "Hyatt Hill"))}</a><small>${esc(hotel.area).replaceAll("/", "/<wbr>")}</small></td>
                <td>${city.compactPriceCell(hotel, today)}<small>${esc(basic.fee === null ? basic.feeShort ?? "No nightly hotel fee found" : `Hotel fee: about $${Math.round(basic.fee)}`)}</small><small>${esc(parking)}</small>${basic.breakfast.startsWith("Free") ? "<small>Free breakfast</small>" : ""}${total ? `<small class="with-car">2 nights with car${basic.fee === null ? "" : " + fee"}: <b>${total}</b></small>` : ""}</td>
                <td>${esc(basic.room)}<small class="chi-phone-parking"><b>Pool:</b> ${esc(basic.pool)}</small></td>
                <td>${esc(basic.pool)}</td>
              </tr>`;
  }).join("\n");
  const totals = hotels.map((hotel) => ({ hotel, total: sanAntonioCarTotal(hotel, today) })).filter((entry) => entry.total).sort((a, b) => a.total - b.total);
  const [druryTotal, embassyTotal, jwTotal] = ["Drury", "Embassy Suites", "JW Marriott"].map((name) => carText(named(name)));
  const glanceHotels = hotels.map((hotel) => carText(hotel) ? { ...hotel, glanceLowNote: `or ${carText(hotel)} with ${sanAntonioBasic(hotel).fee === null ? "valet" : "hotel fee and parking"}${sanAntonioBasic(hotel).unpriced ? ", plus a daily fee" : ""}${hotel.glanceLowNote ? `; ${hotel.glanceLowNote}` : ""}` } : hotel);

  // Built from the prices (integrity P1 12-18: a hard-coded "three of the four resorts cost about $500" went false on Dec 17).
  const resortPrices = ["Hyatt Hill Country", "JW Marriott", "La Cantera", "Wild Oak"].map((name) => sanAntonioCity.setPrice(hotels.find((hotel) => hotel.shortName === name), "weekend", today)).filter((w) => w?.both).map((w) => w.average).sort((a, b) => a - b);
  const resortPriceText = resortPrices.length > 1 ? `, and the resorts we priced ran about ${dollars(resortPrices[0])} to ${dollars(resortPrices.at(-1))} a night on our sample weekend` : "";
  const faqs = [
    ["What is the best family hotel in San Antonio?", `It depends on the trip. For a Downtown trip on a budget, look at Drury Plaza first: free breakfast, free evening food and an indoor pool${totals[0]?.hotel.shortName === "Drury" ? ", and the lowest 2-night total with a car of the hotels we could price" : ""}. Embassy Suites has two-room suites. Homewood and Home2 have kitchens. For a water trip, JW Marriott has the biggest water park.`],
    ["Which San Antonio hotel pools are open in winter?", "JW Marriott promotes its temperature-controlled water park for winter. Omni La Mansion says its heated pool is open year-round. Hotel Contessa says its rooftop pool is heated year-round, though Travelocity lists it as closed from December to March. Drury Plaza, Marriott Rivercenter and Wild Oak Ranch list indoor pools. We found no winter dates for the rest. Read December 8 to 16, 2026 (some from pages saved in September to early December); ask the hotel before you book."],
    ["Should a family stay on the River Walk or at a San Antonio resort?", `Stay on the River Walk if the Alamo, the boats and Hemisfair lead the trip; you can walk, but parking costs $43 to $65 a night. Stay at a resort if pools, SeaWorld or Six Flags lead it. You will drive to Downtown${resortPriceText}.`],
    ["Which San Antonio hotels include breakfast or a kitchen?", "Embassy Suites, Homewood, Home2 and Drury include breakfast. Homewood has full kitchens and Home2 has kitchenettes. Drury also serves free evening food. At Wild Oak, one- to three-bedroom villas have full kitchens and studios have a kitchenette, but breakfast is not free."],
    ["Do these nightly prices include hotel fees and taxes?", `${liveFour ? `Not necessarily. The figures are Google Hotels listing prices per night for 2 adults and kids 5 and 8, ${g18Sets.weekend.label}, seen ${sanAntonioSeenLong}. Google does not show the room type or which taxes and fees are included.` : "No current family price is shown on this page."} Seven of the twelve hotels list a nightly fee in dollars, about ${sanAntonioFeeRange}. Compare the full total for your dates before you book.`]
  ];
  const faqJson = {
    "@context": "https://schema.org",
    "@type": "FAQPage",
    mainEntity: faqs.map(([name, text]) => ({ "@type": "Question", name, acceptedAnswer: { "@type": "Answer", text } }))
  };
  const itemListJson = {
    "@context": "https://schema.org",
    "@type": "ItemList",
    name: "San Antonio family hotel options",
    itemListElement: hotels.map((hotel, index) => ({ "@type": "ListItem", position: index + 1, name: hotel.name, description: (() => { const w = weekendOf(hotel); return `${sanAntonioBasic(hotel).tags.replaceAll(" · ", ", ")}; ${w?.any ? `Google Hotels listing ${city.figure(w)} per night${w.both ? "" : `, ${city.oneNight(w)}`} for ${q18Party} (${g18Sets.weekend.label}), seen ${sanAntonioSeenLong}; estimate, not a quote` : "no current family-of-4 price shown; check live rate"}`; })() }))
  };

  const holidayTables = [city.holidayTable(hotels, "christmas", "Christmas weekend, Dec 25–27, 2026", "Fri Dec 25", "Sat Dec 26", today, true), city.holidayTable(hotels, "newYear", "New Year's weekend, Jan 1–3, 2027", "Fri Jan 1", "Sat Jan 2", today, true)].join("");
  const holiday = holidayTables ? `      <section id="san-antonio-holiday-prices" class="container page-section" style="scroll-margin-top: 80px">
        <div class="section-heading"><p class="eyebrow">Holiday prices</p><h2>${holidayList.join(" and ").replace("New Year", "New Year")} weekend${holidayList.length > 1 ? "s" : ""}</h2></div>
        <p class="hotel-holiday-note">One night, family of 4 (${esc(q18Party)}). Google Hotels, seen ${sanAntonioSeen}: estimates, not quotes. Open a weekend for each hotel; prices change fast, so check live.</p>
        <div class="detail-card-grid hotel-card-grid" style="grid-template-columns: 1fr;">
${holidayTables}        </div>
        <details class="hotel-more"><summary>Reading these tables</summary><p>Where a cell has two figures, two searches differed. &quot;No price&quot; means none was shown on ${sanAntonioSeen}, not sold out.</p></details>
      </section>
` : "";

  const body = `    <main id="main">
      <section id="san-antonio-hotel-intro" class="page-hero hotel-hero">
        <div class="container">
          <p class="eyebrow">San Antonio, Texas · family hotels</p>
          <h1>San Antonio Family Hotels</h1>
          ${contributorCredit()}
          <p>${esc(liveFour ? `12 hotels for a family of 4, with weekend${holidayList.length ? " and holiday" : ""} prices` : "12 hotels for a family of 4")}. <a href="#san-antonio-room-fit">Party of 5 or more? Rooms that fit</a>.</p>
        </div>
      </section>
${city.glance(glanceHotels, [
    { label: "Downtown hotels with free breakfast, some with kitchens", names: ["Embassy Suites by Hilton San Antonio Riverwalk Downtown", "Homewood Suites by Hilton San Antonio-Riverwalk/Downtown", "Home2 Suites by Hilton San Antonio Riverwalk", "Drury Plaza Hotel San Antonio Riverwalk"] },
    { label: "classic River Walk hotels", names: ["Hyatt Regency San Antonio Riverwalk", "Omni La Mansion del Rio", "Hotel Contessa", "San Antonio Marriott Rivercenter on the River Walk"] },
    { label: "vacation-club resort near SeaWorld", names: ["Hyatt Vacation Club at Wild Oak Ranch"] },
    { label: "resorts with pools, slides or water parks", names: ["Signia by Hilton La Cantera Resort and Spa", "Hyatt Regency Hill Country Resort and Villas", "JW Marriott San Antonio Hill Country Resort and Spa"] }
  ], today)}
      <section class="container media-section hero-photo-section">
        <figure class="licensed-photo hero-photo">
          <img src="../images/san-antonio-hyatt-regency-atrium-2017.webp" style="object-position:50% 50%" alt="Looking down into a hotel atrium: a turquoise water channel, plants, lounge seating and a few guests far below." width="1280" height="853" loading="eager" fetchpriority="high" decoding="async">
          <figcaption>Inside the Hyatt Regency San Antonio Riverwalk, one of the 12 hotels below, July 2017 (an older photo; not a room). Photo: Phil Roeder via <a href="https://commons.wikimedia.org/wiki/File:Hyatt_Regency_(35877874016).jpg">Wikimedia Commons</a>, <a href="https://creativecommons.org/licenses/by/2.0/">CC BY 2.0</a>. Resized and cropped.</figcaption>
        </figure>
      </section>
      <section id="san-antonio-hotel-answer" class="container answer-box price-answer" aria-label="Short answer">
        <p class="pick-heading"><strong>Pick by what you need</strong>${liveFour ? " (family of 4, a night, Jan 22–24)" : ""}</p>
        <ul class="pick-list">
          <li><span class="pick-chip">${totals[0]?.hotel.shortName === "Drury" ? "Start here" : "Free food"}</span> <span>Drury Plaza${priceOf("Drury")}: free breakfast and evening food, indoor pool, lowest valet price of our Downtown hotels. The catch: reviews mention slow, crowded elevators</span></li>
          <li><span class="pick-chip">Two rooms</span> <span>Embassy Suites${priceOf("Embassy Suites")}: two-room suites, free breakfast</span></li>
          <li><span class="pick-chip">A kitchen</span> <span>Homewood${priceOf("Homewood")} or Home2${priceOf("Home2")}: free breakfast too</span></li>
          <li><span class="pick-chip">Water is the trip</span> <span>JW Marriott${priceOf("JW Marriott")}: biggest water park, advertised for winter.${today < "2027-04-01" ? " The catch: building work listed to March 31, 2027." : ""} La Cantera${priceOf("La Cantera")}: near Six Flags; ask which pools are open</span></li>
          <li><span class="pick-chip">Need a crib</span> <span>Free at Drury, Home2, Omni, Marriott Rivercenter, Hyatt Hill Country and JW Marriott. None listed at Embassy Suites, Homewood, Hyatt Regency Riverwalk, Contessa or Wild Oak; ask La Cantera</span></li>
          <li id="san-antonio-room-fit"><span class="pick-chip">5 or more</span> <span>Home2 studios or Embassy two-queen suites (6), or a two-bedroom villa at Wild Oak (8)</span></li>
        </ul>
        <p class="price-basis"><strong>Main catch:</strong> Downtown, parking is $43–$65 a night. Seven of the 12 also list a nightly hotel fee in dollars, about ${sanAntonioFeeRange}; Google may not include it.</p>${druryTotal && embassyTotal && jwTotal ? `
        <p class="price-basis"><strong>2 nights with a car, estimates:</strong> Drury ${druryTotal}; Embassy Suites ${embassyTotal} plus Hilton's unlisted fee; JW Marriott ${jwTotal} with its hotel fee. Tax extra unless shown.</p>` : ""}
        <p class="price-basis">Not sure where to base? <a href="./san-antonio-with-kids.html">Compare San Antonio areas</a>.</p>
      </section>
      <section class="container trust-panel" aria-label="Information freshness">
        <p><strong>Rooms, fees and pools checked:</strong> December 16, 2026 (some from pages saved Sept.–early Dec.; see each card). <strong>Online-review themes sampled:</strong> July 2026. ${liveFour ? `<strong>Google family prices seen:</strong> ${sanAntonioSeenLong}.` : "No current family price shown."}</p>
      </section>
      <section id="hotel-comparison" class="band" data-glance-first>
        <div class="container">
          <div class="section-heading"><p class="eyebrow">Comparison</p><h2>Quick hotel comparison</h2></div>
          <p class="review-label">${liveFour ? `Cheapest first where both nights were priced. Google Hotels per night, ${esc(g18Sets.weekend.label)}, 2 adults + kids 5 and 8, seen ${sanAntonioSeen}. Estimates, not quotes.` : "No current family price shown: check live rates."} <a href="#san-antonio-price-basis">Price basis</a> · <a href="#san-antonio-hotel-cards">Each hotel's details</a>.</p>
          <div class="comparison-scroll" role="region" aria-label="San Antonio hotel comparison" tabindex="0">
            <table class="comparison-table hotel-comparison nyc-compare chi-compare">
              <thead><tr><th>Hotel</th><th>Weekend price (family of 4)</th><th>Room for 4</th><th>${poolLabel}</th></tr></thead>
              <tbody>
${rows}
              </tbody>
            </table>
          </div>
          <p class="review-label chi-table-note">${liveFour ? "Google does not name the room it priced, so the room shown may cost more. " : ""}Fees, parking and room sizes come from hotel pages and Travelocity; tax may be extra. ${liveFour ? `"With car + fee" counts the fee as extra; if Google already included it, you pay less. ` : ""}Sources and dates are in each hotel card.</p>
          <details id="san-antonio-price-basis" style="scroll-margin-top: 80px"><summary>Full price basis</summary><p>${esc(sanAntonioPriceBasis)}</p></details>
        </div>
      </section>
${holiday}      <section id="san-antonio-hotel-cards" class="container page-section" style="scroll-margin-top: 80px">
        <div class="section-heading"><p class="eyebrow">Hotel cards</p><h2>All 12 hotels: rooms, fees, pools and reviews</h2></div>
        <p>${liveFour ? `Weekend prices: family of 4 (${esc(q18Party)}), ${esc(g18Sets.weekend.label)}, Google Hotels, seen ${sanAntonioSeen}; estimates, not quotes. Lowest weekend price first.` : "Open a hotel for its room, fees and what to ask."}</p>
        <div class="detail-card-grid hotel-card-grid" style="grid-template-columns: 1fr;">
${cards}
        </div>
      </section>
      <section class="container page-section">
        <div class="section-heading"><p class="eyebrow">Common questions</p><h2>San Antonio family hotel FAQ</h2></div>
        <div class="card-grid">
${faqs.map(([question, answer]) => `          <details class="detail-card hotel-card faq-card"><summary><h3 class="hotel-card-title">${esc(question)}</h3></summary><p>${esc(answer)}</p></details>`).join("\n")}
        </div>
      </section>
      <section class="container page-section source-section">
        <div class="section-heading"><p class="eyebrow">Sources checked</p><h2>How the hotel information was checked</h2></div>
        <p>On December 16, 2026 we read each hotel's Travelocity listing, plus pages from JW Marriott, La Cantera, Wild Oak, Contessa and Omni. Some listings came back as saved copies from fall. Each card gives its dates.</p>
        <details class="detail-card hotel-card"><summary><strong class="hotel-card-title">Method and all sources</strong></summary>
        <ul>
          <li>Room sizes and how many people a room sleeps come from Travelocity, a booking site. At Wild Oak, how many people each villa sleeps is from the resort's own page. Its fee lists may be incomplete.</li>
          <li>Parking uses the hotel's own price where it posts one: Embassy Suites, Homewood, Home2, Drury, Contessa, Omni and Marriott Rivercenter.</li>
          <li>"None found" for a hotel fee means neither source listed a nightly dollar amount. Travelocity lists small percentage fees at some hotels; they are in the cards and not in our totals.</li>
${liveFour ? `          <li>"2 nights with a car" adds two days of the cheapest parking listed and two nights of the hotel fee to Google's price. The fee is added to the cent, so a total can be $1 off the rounded figures.</li>
` : ""}          <li>Hyatt's own pages block automated reading, so facts for the two Hyatt Regency hotels come mostly from Travelocity.</li>
          <li>Reviews paraphrase a small sample from public Expedia and Booking.com pages checked July 26, 2026. They are not representative ratings or firsthand stays.</li>
          <li>${liveFour ? "Nightly prices are Google Hotels listing prices for a family of 4 on dated nights, not booking quotes; each one comes off this page a week before its date." : `No current family price is shown: the Google Hotels prices seen ${sanAntonioSeenLong} were for dates now less than a week away or past.`}</li>
        </ul>
        <ul class="source-list">
${sanAntonioHotelSources.map(([label, href]) => `          <li><a href="${esc(href)}">${esc(label)}</a></li>`).join("\n")}
          <li><a href="https://commons.wikimedia.org/wiki/File:Hyatt_Regency_(35877874016).jpg">Hyatt Regency atrium photo source</a> by Phil Roeder; <a href="https://creativecommons.org/licenses/by/2.0/">CC BY 2.0 license</a>.</li>
        </ul>
        </details>
      </section>
      <script type="application/ld+json">${JSON.stringify(itemListJson)}</script>
      <script type="application/ld+json">${JSON.stringify(faqJson)}</script>
    </main>`;

  return pageShell({
    title: "Top Family Hotels in San Antonio: 12 Options by Trip Style",
    description: liveFour ? "Compare 12 San Antonio family hotels: weekend price for a family of 4, the room that fits 4, hotel fees, parking, free breakfast and winter pools." : "Compare 12 San Antonio family hotels: the room that fits a family of 4, hotel fees, parking, free breakfast, kitchens and pools.",
    canonical: "where-to-stay/san-antonio-family-hotels.html",
    nav: [["./san-antonio-with-kids.html", "Where to stay"], ["../things-to-do/san-antonio-with-kids.html", "Things to do"], ["../family-itinerary/san-antonio-with-kids.html", "Itinerary"]],
    body
  });
}

const newYorkCityFamilyHotels = [
  {
    name: "Hotel Beacon",
    shortName: "Beacon",
    google: { prefix: "nyc-beacon", title: "Hotel Beacon", acrossSearches: true },
    priceAsk: "one- and two-bedroom suites",
    category: "Upper West Side kitchen and larger layouts",
    area: "Upper West Side",
    priceRange: "Check live rate",
    twoAdultSample: "$331",
    strengths: ["Every published studio and suite has a fully equipped kitchenette", "One- and two-bedroom suites let kids sleep in a separate room"],
    familySetup: "Travelocity lists the two-double studios for 3 people, so a family of 4 needs a one-bedroom suite (about 600 to 635 square feet). The two-bedroom suite, about 800 square feet, has a king, two doubles, a queen sofa bed and two bathrooms: Travelocity says it sleeps 6, while the hotel says up to eight with at most two children. The hotel says it charges no facility or resort fees. Travelocity shows weekday lobby work planned until November 23, 2027.",
    reviewSignal: "The inspected sample favored the Upper West Side location, staff, kitchen usefulness, room size, and park or transit access. It also surfaced dated bathrooms or kitchenettes, occasional maintenance issues, and weaker value on expensive dates.",
    priceNote: "A standard-room sample checked July 25, 2026 showed about $331 for one room and one night; one- and two-bedroom suites were not priced on the same basis.",
    parentCheck: "Confirm the exact suite, registered occupancy, sofa-bed use, kitchen equipment, recent condition, and final total.",
    mapQuery: "Hotel Beacon New York"
  },
  {
    name: "Homewood Suites by Hilton New York/Midtown Manhattan Times Square-South",
    shortName: "Homewood",
    google: { prefix: "nyc-homewood", title: "Homewood Suites by Hilton New York/Midtown Manhattan Times Square-South, NY", acrossSearches: true },
    priceAsk: "two-queen and one-bedroom rooms",
    category: "Kitchen and breakfast near Penn Station",
    area: "Midtown South",
    priceRange: "Check live rate",
    twoAdultSample: "$226",
    strengths: ["In-suite kitchens and free breakfast cut two daily costs", "Hilton lists connecting rooms and cribs"],
    familySetup: "The two-queen room is a studio of about 310 square feet, so parents and kids share one room. Only the one-bedroom suite (about 484 square feet) has a separate bedroom, with one king and a sofa bed. A larger two-queen room with a sofa bed is listed for 5. Hilton says breakfast is hot; Travelocity says it is on-the-go. Travelocity also lists a deposit of $50 a night.",
    reviewSignal: "The inspected sample favored breakfast, staff, kitchen supplies, cleanliness, location, and practical room setup. Breakfast quality varied, and exact room size or separation still mattered.",
    priceNote: "A sample checked July 25, 2026 showed about $226 for one room and one night; two-queen and one-bedroom categories were not priced on the same basis.",
    parentCheck: "Confirm studio versus one-bedroom layout, beds, occupancy, breakfast setup, kitchen equipment, and final total.",
    mapQuery: "Homewood Suites Midtown Manhattan Times Square South"
  },
  {
    name: "Residence Inn by Marriott New York Manhattan/Central Park",
    shortName: "Residence Inn",
    google: { prefix: "nyc-residence-cp", title: "Residence Inn by Marriott New York Manhattan/Central Park", acrossSearches: true },
    priceAsk: "two-double and view rooms",
    category: "Two doubles, kitchenette, and breakfast",
    area: "Central Park South / Columbus Circle",
    priceRange: "Check live rate",
    twoAdultSample: "$227",
    strengths: ["Two-double studios are listed for 4 people", "Kitchenettes, free hot breakfast, on-site laundry, and skyline views can simplify a short or longer stay"],
    familySetup: "Studios with two doubles are listed for 4 people in about 230 square feet, which is tight. Marriott lists kitchenettes with appliances, cookware and utensils; Travelocity lists a refrigerator, microwave and dishwasher but no stovetop, so ask if you plan to cook. Travelocity says cribs are free and rollaways are not available.",
    reviewSignal: "The inspected sample favored views, breakfast, location, staff, and cleanliness. Small rooms and inconsistent kitchen equipment were the main conflicts.",
    priceNote: "A sample checked July 25, 2026 showed about $227 for one room and one night; two-double and view categories were not priced on the same basis.",
    parentCheck: "Confirm exact beds and occupancy, room size, actual kitchenette equipment, breakfast timing, and final total.",
    mapQuery: "Residence Inn New York Manhattan Central Park"
  },
  {
    name: "Radio City Apartments",
    shortName: "Radio City",
    glanceLowNote: "apartment type not shown",
    // Stay page (persona P2 11-12: "Radio City" reads as the music hall; "apartment type" is jargon). Same fact as cellNote.
    stayName: "Radio City Apartments",
    areaNote: "may not have 2\u00a0bedrooms",
    google: { prefix: "nyc-radio-city", title: "Radio City Apartments", acrossSearches: true, cellNote: "Apartment type not shown, so this may not be the two-bedroom.", tableNote: "May not be the two-bedroom" },
    priceAsk: "the two-bedroom family layout",
    category: "Practical apartment for five-plus people",
    area: "Rockefeller Center / Times Square",
    priceRange: "Check live rate",
    twoAdultSample: "$190",
    strengths: ["The published two-bedroom has one queen, two twins, a sofa bed, and a kitchenette", "Official capacity is five guests plus one child age 12 or under"],
    familySetup: "The two-bedroom is about 470 square feet with a dining area and daily housekeeping. The hotel takes five guests plus one child age 12 or under there; Travelocity lists it for 5. On October 11 the booking engine showed other beds (a queen, two doubles and a sofa bed), so confirm. Two-double studios are listed for only 2 people. Travelocity lists no cribs, no rollaways and a $250 deposit per stay; ask if it is refundable. It is an older practical apartment-hotel, not a full-service resort.",
    reviewSignal: "The inspected sample favored location, kitchenette, staff, practicality, and value. Dated condition and room-level cleanliness variation were the main conflicts.",
    priceNote: "A studio sample checked July 25, 2026 showed about $190 for one room and one night; the two-bedroom family layout was not priced on the same basis.",
    parentCheck: "Confirm two-bedroom availability and occupancy, bed setup, kitchen equipment, elevator or room placement, and final total.",
    mapQuery: "Radio City Apartments New York"
  },
  {
    name: "Embassy Suites by Hilton New York Manhattan Times Square",
    shortName: "Embassy Suites",
    google: { prefix: "nyc-embassy", title: "Embassy Suites by Hilton New York Manhattan Times Square", acrossSearches: true },
    priceAsk: "sofa-bed rooms or two connecting rooms",
    category: "Breakfast start for a family of three",
    area: "Bryant Park / Herald Square",
    priceRange: "Check live rate",
    twoAdultSample: "$221",
    strengths: ["Breakfast and an evening reception are included", "King rooms with a sofa bed are listed for up to 3 people"],
    familySetup: "Do not assume the classic Embassy Suites two-room layout. Travelocity lists only king rooms, some with a sofa bed, of about 277 to 331 square feet for 2 or 3 people, and none for 4. Hilton lists connecting rooms, so ask about two linked rooms. Hilton lists cribs among the amenities, but Travelocity says cribs are not available, so ask about that too. Hilton says the nightly fee includes a $30 food and drink credit a day.",
    reviewSignal: "The inspected sample favored breakfast, evening snacks, location, staff, and some quiet-room experiences. Compact rooms, firm beds, the non-suite layout, parking confusion, and a mandatory nightly charge appeared as conflicts.",
    priceNote: "A sample checked July 25, 2026 showed about $221 for one room and one night; view, terrace, and sofa-bed categories were not priced on the same basis.",
    parentCheck: "Confirm how many people the exact room allows, whether two rooms can connect, the crib, the nightly fee, and final total.",
    mapQuery: "Embassy Suites New York Manhattan Times Square"
  },
  {
    name: "TRYP by Wyndham New York City Times Square / Midtown",
    shortName: "TRYP",
    google: { prefix: "nyc-tryp", title: "TRYP by Wyndham New York City Times Square South", acrossSearches: true, conflict: "Our family-of-4 searches for Jan 22-23 did not find this hotel.", csvNote: "Check live rate (our family-of-4 searches for Jan 22-23 did not find this hotel)" },
    priceAsk: "the TRYP FAMILY room",
    category: "One-room family layout for five to eight",
    area: "Penn Station / Midtown West",
    priceRange: "Check live rate",
    twoAdultSample: "$205",
    strengths: ["The Family Room is listed with two queens, a twin bunk bed and a twin sofa bed", "Every room has a mini-refrigerator and microwave"],
    familySetup: "The Family Room is listed for 8 people in about 301 to 333 square feet, so it is tight; a standard two-queen room is about 258 square feet. Listings have disagreed on its beds, and an October 11 check showed one bathroom, so confirm both. Wyndham lists a mini-refrigerator and microwave in every room, and no stove. Travelocity lists cribs and rollaways at $30 each a day, and says the nightly fee covers the gym, coffee, bottled water and phone calls.",
    reviewSignal: "The inspected sample favored family-room capacity, room size, Penn Station access, and value. It also surfaced inconsistent cleanliness, shower control, sofa-bed comfort, breakfast, rooftop availability, and room condition.",
    priceNote: "A standard-room sample checked July 25, 2026 showed about $205 for one room and one night. A sampled guest review reported about $654 on another date; that anecdote is not a comparable family-room quote.",
    parentCheck: "Confirm the exact family room and occupancy, its beds, rooftop status, bathroom condition, and final total.",
    mapQuery: "TRYP by Wyndham New York City Times Square Midtown"
  },
  {
    name: "The Kimberly Hotel",
    shortName: "Kimberly",
    google: { prefix: "nyc-kimberly", title: "The Kimberly Hotel", acrossSearches: true },
    priceAsk: "one- and two-bedroom suites",
    category: "Spacious Midtown East one-bedroom suite",
    area: "Midtown East",
    priceRange: "Check live rate",
    twoAdultSample: "$352",
    strengths: ["One-bedroom suites are 550-600 square feet with separate living and dining areas", "Suites have a wet bar with mini-refrigerator, coffee maker and microwave; all but 10 of the 154 suites have a balcony"],
    familySetup: "One-bedroom suites sleep 4 with two doubles, or a king and a sofa bed; the two-bedroom suite has two bathrooms and is listed for 5. Wet bar, balcony and beds differ by suite. The hotel says cribs are free, subject to availability, and children 17 and under do not pay extra. Travelocity lists a deposit of $300 a night.",
    reviewSignal: "The inspected sample favored suite space, kitchenettes, balconies, staff, cleanliness, and Midtown East location. It contained few negative reports, so exact view, balcony, layout, and price remain more important unknowns than a broad negative theme.",
    priceNote: "A standard-room sample checked July 25, 2026 showed about $352 for one room and one night; one- and two-bedroom suites were not priced on the same basis.",
    parentCheck: "Confirm the exact suite plan, sofa bed, balcony, wet bar equipment, registered occupancy, and final total.",
    mapQuery: "The Kimberly Hotel New York"
  },
  {
    name: "New York Marriott Marquis",
    shortName: "Marquis",
    google: { prefix: "nyc-marquis", title: "New York Marriott Marquis", acrossSearches: true },
    priceAsk: "family connecting rooms and view rooms",
    category: "Times Square convenience and family connectors",
    area: "Times Square",
    priceRange: "Check live rate",
    twoAdultSample: "$375",
    strengths: ["Two-double rooms put Broadway and Times Square at the door", "The Family Connector links two rooms and sleeps 7"],
    familySetup: "The standard room has two doubles in about 385 square feet, which may feel small for older children. The Family Connector is a different product, priced separately: two linked rooms with a king, two doubles and a sofa bed. Marriott's page also listed parking at $90 for cars and $100 for SUVs on November 5, so ask which rate applies. Travelocity says cribs are free and rollaways are not available.",
    reviewSignal: "The inspected sample favored location, room cleanliness and space, staff, and theater convenience. Smaller double beds, breakfast cost, the mandatory destination charge, and very high parking cost were conflicts.",
    priceNote: "A standard-room sample checked July 25, 2026 showed about $375 for one room and one night; family connectors and view categories were not priced on the same basis.",
    parentCheck: "Confirm exact two-double or connector layout, occupancy, destination charge, breakfast plan, and final total.",
    mapQuery: "New York Marriott Marquis"
  },
  {
    name: "Conrad New York Downtown",
    shortName: "Conrad",
    google: { prefix: "nyc-conrad", title: "Conrad New York Downtown", acrossSearches: true },
    priceAsk: "two-double, view and connecting rooms",
    category: "Separate living and sleeping space Downtown",
    area: "Battery Park City / Lower Manhattan",
    priceRange: "Check live rate",
    twoAdultSample: "$473",
    strengths: ["The all-suite hotel publishes separate living and sleeping areas starting around 430 square feet", "Two-double suites sleep four, with connecting rooms and cribs also listed"],
    familySetup: "Two-double suites are about 430 square feet; the version with an added sofa bed is still listed for 4. Hilton lists a two-bedroom family suite for 7. Hilton lists cribs, but Orbitz says no cribs are available, so ask. A Downtown base can simplify Battery Park, Oculus, ferry, and Lower Manhattan days while adding travel to a Midtown-heavy itinerary.",
    reviewSignal: "The inspected sample favored room space, separate living areas, service, cleanliness, and the calmer Downtown base. Distance from Midtown-heavy plans and the high total were the main decision conflicts.",
    priceNote: "A sample checked July 25, 2026 showed about $473 for one room and one night; two-double, view, and connecting categories were not priced on the same basis.",
    parentCheck: "Confirm two-double versus king-and-sofa layout, the door between rooms, occupancy, daily route, and final total.",
    mapQuery: "Conrad New York Downtown"
  },
  {
    name: "Lotte New York Palace",
    shortName: "Lotte Palace",
    google: { prefix: "nyc-palace", title: "Lotte New York Palace", acrossSearches: true, cellNote: "Google does not say whether this is a named family suite.", tableNote: "May not be a family suite" },
    priceAsk: "named family suites and Towers rooms",
    category: "Large family-suite splurge",
    area: "Midtown East / Rockefeller Center",
    priceRange: "Check live rate",
    twoAdultSample: "$593",
    strengths: ["The 765-square-foot Palace Family Suite publishes capacity up to six", "A two-double family-suite version adds one king, two doubles, a sleeper sofa, and two bathrooms for up to eight"],
    familySetup: "Superior rooms with two doubles are about 360 square feet. The named family suite is a premium category with two bedrooms and two bathrooms. Standard connecting rooms depend on availability. The hotel charges $75 a night for a rollaway and does not put one in rooms that already have two beds.",
    reviewSignal: "The inspected sample favored central location, staff, comfort, views, and public spaces. One busy-period report noted short staffing and long front-desk lines; exact category and price dominate the decision.",
    priceNote: "A standard-room sample checked July 25, 2026 showed about $593 for one room and one night; named family suites and Towers categories were not priced on the same basis.",
    parentCheck: "Confirm named family suite versus request-only connection, bed count, occupancy, two bathrooms, charges, and final total.",
    mapQuery: "Lotte New York Palace"
  },
  {
    name: "1 Hotel Brooklyn Bridge",
    shortName: "1 Hotel",
    google: { prefix: "nyc-1hotel", title: "1 Hotel Brooklyn Bridge", acrossSearches: true },
    priceAsk: "connecting rooms",
    category: "Brooklyn and DUMBO base with two beds",
    area: "DUMBO / Brooklyn Heights",
    priceRange: "Check live rate",
    twoAdultSample: "$664",
    strengths: ["The published Dumbo 2 Beds room has two double beds and sleeps four", "DUMBO is at the door, and the rooftop pool opens in the warm months"],
    familySetup: "Travelocity lists two-double rooms at about 301 square feet. A connecting suite and two-bed room takes up to 6. Travelocity says cribs are free and lists a deposit of $250 a night. This is a Brooklyn-first location, not the easiest base for a Midtown-heavy first trip.",
    reviewSignal: "The inspected sample favored DUMBO location, views, design, staff, and room comfort. Thin walls or noise, dark rooms, technology issues, crowded rooftop service, condition variation, and high price were conflicts.",
    priceNote: "A sample checked July 25, 2026 showed about $664 for one room and one night; connecting layouts were not priced on the same basis.",
    parentCheck: "The hotel lists its fee as $49 per room a night, plus tax. The rooftop pool is open to all ages in season. Confirm two-double versus connecting layout, pool season, Manhattan route, room brightness or noise, and final total.",
    mapQuery: "1 Hotel Brooklyn Bridge"
  },
  {
    name: "Four Seasons Hotel New York Downtown",
    shortName: "Four Seasons Downtown",
    glanceHighName: "Four Seasons",
    areaNote: "may be a larger room or two rooms",
    google: { prefix: "nyc-four-seasons", title: "Four Seasons Hotel New York Downtown", acrossSearches: true, cellNote: "The published two-double room takes 3 people, so this may be a larger room or two rooms; Google does not say.", tableNote: "May be a larger room or two rooms" },
    priceAsk: "the Liberty Suite or a second room",
    category: "Indoor-pool luxury base",
    area: "Tribeca / World Trade Center",
    priceRange: "Check live rate",
    twoAdultSample: "$904",
    strengths: ["A 75-foot indoor pool, the only indoor pool on this list", "Downtown location can pair the Oculus, One World, Battery Park, and Brooklyn Bridge"],
    familySetup: "Rooms with two double beds are published for two adults and one child or one adult and two children, not a default family of four. The Liberty Suite is 725 square feet with a king, a sofa bed and a crib. Optional rollaways are not available.",
    reviewSignal: "The recent sample favored service, cleanliness, Downtown location, room comfort, and pool. It was mostly positive and too thin for a broad consensus; current qualitative discussion also frames the pool as a lap-pool and spa environment rather than a water-play resort.",
    priceNote: "A sample checked July 25, 2026 showed about $904 for one room and one night; suites and a second room were not priced on the same basis.",
    parentCheck: "Confirm occupancy for the exact room, crib request, no-rollaway rule, child pool hours and fit, and final total.",
    mapQuery: "Four Seasons Hotel New York Downtown"
  }
];

const newYorkCityHotelSources = [
  ["Hotel Beacon rooms", "https://www.beaconhotel.com/rooms/"],
  ["Homewood Suites Midtown Manhattan Times Square-South", "https://www.hilton.com/en/hotels/nycmmhw-homewood-suites-new-york-midtown-manhattan-times-square-south-ny/"],
  ["Residence Inn Manhattan/Central Park overview", "https://www.marriott.com/en-us/hotels/nycpr-residence-inn-new-york-manhattan-central-park/overview/"],
  ["Residence Inn Manhattan/Central Park rooms", "https://www.marriott.com/en-us/hotels/nycpr-residence-inn-new-york-manhattan-central-park/rooms/"],
  ["Radio City Apartments two-bedroom layout", "https://www.radiocityapartments.com/en/apartments-to-rent-new-york-city/two-bedroom-apartment/"],
  ["Embassy Suites Manhattan Times Square", "https://www.hilton.com/en/hotels/nycmies-embassy-suites-new-york-manhattan-times-square/"],
  ["TRYP Times Square / Midtown", "https://www.wyndhamhotels.com/tryp/new-york-city-new-york/tryp-new-york-city-times-square-south-midtown/overview"],
  ["The Kimberly accommodations", "https://www.kimberlyhotel.com/accommodations/"],
  ["New York Marriott Marquis rooms", "https://www.marriott.com/en-us/hotels/nycmq-new-york-marriott-marquis/rooms/"],
  ["New York Marriott Marquis family connectors", "https://www.marriott.com/en-us/hotels/nycmq-new-york-marriott-marquis/rooms/premium-accommodations/"],
  ["Conrad New York Downtown suites", "https://www.hilton.com/en/hotels/nyccici-conrad-new-york-downtown/suites/"],
  ["Lotte New York Palace suites", "https://www.lottenypalace.com/suites"],
  ["Lotte New York Palace FAQ", "https://www.lottenypalace.com/faq"],
  ["1 Hotel Brooklyn Bridge rooms", "https://www.1hotels.com/brooklyn-bridge/sleep"],
  ["1 Hotel Brooklyn Bridge policies", "https://www.1hotels.com/brooklyn-bridge/policies"],
  ["Four Seasons New York Downtown accommodations", "https://www.fourseasons.com/newyorkdowntown/accommodations/"],
  ["Four Seasons New York Downtown Liberty Suite", "https://www.fourseasons.com/newyorkdowntown/accommodations/suites/liberty-suite/"],
  ["Hotel Beacon on Travelocity (booking site)", "https://www.travelocity.com/New-York-Hotels-Hotel-Beacon.h7422476.Hotel-Information"],
  ["Homewood Suites on Travelocity (booking site)", "https://www.travelocity.com/New-York-Hotels-Homewood-Suites-New-YorkMidtown-Manhattan-Times-Square.h6830159.Hotel-Information"],
  ["Residence Inn Central Park on Travelocity (booking site)", "https://www.travelocity.com/New-York-Hotels-Residence-Inn-New-York-ManhattanCentral-Park.h6434849.Hotel-Information"],
  ["Radio City Apartments on Travelocity (booking site)", "https://www.travelocity.com/New-York-Hotels-Radio-City-Apartments.h6842904.Hotel-Information"],
  ["Embassy Suites on Travelocity (booking site)", "https://www.travelocity.com/New-York-Hotels-Embassy-Suites-By-Hilton-New-York-Manhattan-Times-Square.h17171021.Hotel-Information"],
  ["TRYP Times Square on Travelocity (booking site)", "https://www.travelocity.com/New-York-Hotels-TRYP-By-Wyndham-New-York-City-Times-Square-South.h4621019.Hotel-Information"],
  ["The Kimberly on Travelocity (booking site)", "https://www.travelocity.com/New-York-Hotels-The-Kimberly-Hotel.h21300.Hotel-Information"],
  ["New York Marriott Marquis on Travelocity (booking site)", "https://www.travelocity.com/New-York-Hotels-New-York-Marriott-Marquis.h15838.Hotel-Information"],
  ["Conrad New York Downtown on Orbitz (booking site)", "https://www.orbitz.com/New-York-Hotels-Conrad-New-York-Downtown.h423480.Hotel-Information"],
  ["Lotte New York Palace on Orbitz (booking site)", "https://www.orbitz.com/New-York-Hotels-Lotte-New-York-Palace.h4818.Hotel-Information"],
  ["1 Hotel Brooklyn Bridge on Travelocity (booking site)", "https://www.travelocity.com/New-York-Hotels-1-Hotel-Brooklyn-Bridge.h15399642.Hotel-Information"],
  ["Four Seasons New York Downtown on Expedia (booking site)", "https://www.expedia.com/New-York-Hotels-Four-Seasons-Hotel-New-York-Downtown.h15438428.Hotel-Information"]
];

// Q17b (OWNER D9/O2): the October 11, 2026 five-person samples for November 8-13, 2026 (Hotel Beacon, Radio City
// Apartments, TRYP) were withdrawn on 2026-10-31 because their stay could not be re-observed before it passed. The
// records stay in docs/research. G18 (OWNER D39): the page now shows a Fri-Sun weekend plus Christmas and New Year weekends
// from two 1-night searches per weekend (tools/page-generation/weekend-hotel-samples.mjs).
const nycToday = process.env.FT_BUILD_DATE || easternDate();
const nycKids = [4, 8, 12];
const nycBeaconName = "Hotel Beacon";
const nycTrypName = "TRYP by Wyndham New York City Times Square / Midtown";
const nycRadioName = "Radio City Apartments";
const nycTrypGoogleTitle = "TRYP by Wyndham New York City Times Square South";
const nycSearches = "abcdefghij".split("").flatMap((part) => readReceipt(`dataforseo-g18-nyc-${part}-2026-12-02.json`).searches);
const nycSeen = "Dec 2";
const nycSeenLong = "December 2, 2026";
const nycCity = weekendCity({ key: "nyc", searches: nycSearches, seen: nycSeen, seenLong: nycSeenLong, likeForLike: true }); // persona P2 12-04: "From" uses both-night prices
const nycSets = g18Sets;
const { setPrice: nycSet, figure: nycFigure, oneNight: nycOneNight, weekendDetail: nycWeekendDetail, noPrice: nycNoPrice, weekendHead: nycWeekendHead, priceCell: nycPriceCell, compactPriceCell: nycCompactPriceCell, csvCell: nycCsvCell, holidayTable: nycHolidayTable, holidayNames: nycHolidayNames, glance: nycGlance } = nycCity;
const nycFive = [nycBeaconName, nycTrypName, nycRadioName];
const nycFiveGoogle = { [nycBeaconName]: { prefix: "nyc5-beacon", title: "Hotel Beacon", short: "Hotel Beacon" }, [nycTrypName]: { prefix: "nyc5-tryp", title: nycTrypGoogleTitle, short: "TRYP Times Square" }, [nycRadioName]: { prefix: "nyc5-radio-city", title: "Radio City Apartments", short: "Radio City Apartments" } };
// Family of 5 sits on the same weekend; it leaves the page a week before arrival with the family-of-4 figures.
function nycListings(today = nycToday) {
  const all = nycFive.map((name) => { const google = nycFiveGoogle[name]; return { name, ...google, weekend: weekendPrice(nycSearches, { prefix: google.prefix, title: google.title, tags: nycSets.weekend.tags, childAges: nycKids }) }; });
  // Priced hotels show their family-of-5 figure; the others say no price was shown (integrity P2 12-04: Dec 2 priced Radio City only).
  const rows = all.filter((row) => row.weekend.any && weekendLive(row.weekend, today));
  if (!rows.length) return null;
  const unpriced = all.filter((row) => !rows.includes(row));
  const line = (w) => (w.both ? `${nycFigure(w)} a night (${nycWeekendDetail(w)})` : `${dollars(w.average)}, ${nycOneNight(w)} (${nycWeekendDetail(w)})`);
  return { rows, unpriced, line, party: `2 adults and ${kidsText(nycKids)}`,
    text: Object.fromEntries([...rows.map((row) => [row.name, `Google Hotels, family of 5 (2 adults and ${kidsText(nycKids)}), ${nycSets.weekend.label}: ${line(row.weekend)}, seen ${nycSeenLong}. Room type not shown; not a quote; hotels have not confirmed 3 kids in this room.`]),
      ...unpriced.map((row) => [row.name, `No family-of-5 price shown on ${nycSeen} (not sold out); check live rate.`])]),
    cell: Object.fromEntries(rows.map((row) => [row.name, `${line(row.weekend)}; seen ${nycSeen}`])) };
}

// G13 (2026-12-15): what a family of 4 compares after the price. Sources and quotes: docs/research/nyc-hotel-rooms-fees-2026-12-15.md.
// fee: null = no mandatory fee on the booking-site listing (the listing says it may not be complete), never "no fee"; feeText when the hotel itself answers.
const nycBasics = {
  Beacon: { label: "Hotel Beacon", tags: "kitchenette", room: "1-bedroom suite: 2 doubles, or 1 bed + sofa bed. Studios take 3", fee: null, feeText: "None, the hotel says", parking: "Off-site, about $65", park: 65, breakfast: "Extra: about $35 each", pool: "None" },
  Homewood: { label: "Homewood Suites Times Square-South", tags: "kitchen · free breakfast", room: "Studio: 2 queens. Or 1-bedroom suite: king + sofa bed", fee: null, parking: "Self $65", park: 65, breakfast: "Free", pool: "None" },
  "Residence Inn": { label: "Residence Inn Central Park", tags: "kitchenette · free breakfast", room: "Studio: 2 doubles, small at about 230 sq ft", fee: null, parking: "Valet only, $65; oversized $80", park: 65, breakfast: "Free", pool: "None" },
  "Radio City": { label: "Radio City Apartments", tags: "kitchenette", room: "1-bedroom: 2 doubles or 2 queens + sofa bed. Or 2-bedroom (sleeps 5)", fee: null, parking: "None on site", park: null, breakfast: "None", pool: "None" },
  "Embassy Suites": { label: "Embassy Suites Times Square", tags: "free breakfast", room: "No room for 4 listed: rooms take 2 or 3", fee: 34.43, parking: "Nearby, $100", park: 100, breakfast: "Free, made to order", pool: "None" },
  TRYP: { label: "TRYP Times Square", tags: "bunk-bed family room", room: "2 queens. Or Family Room: 2 queens, bunk bed, sofa bed (sleeps 8)", fee: 27.22, parking: "Self $55", park: 55, breakfast: "Extra: about $20 each", pool: "None" },
  Kimberly: { label: "The Kimberly Hotel", tags: "suites", room: "2 doubles. Or 1-bedroom suite", fee: null, parking: "Valet $60; minivan or SUV $70", park: 60, breakfast: "Extra: $10–$50 an adult, $10–$30 a child", pool: "None" },
  Marquis: { label: "Marriott Marquis", tags: "Broadway at the door", room: "2 doubles. Or Family Connector: 2 linked rooms (sleeps 7)", fee: 51.64, parking: "$150; another Marriott list says $90 a car", phoneParking: "Parking $90–$150 a day", park: 150, breakfast: "Extra: about $51 an adult, $26 a child", pool: "None" },
  Conrad: { label: "Conrad Downtown", tags: "all suites", room: "Suite: 2 doubles", fee: null, parking: "Self $65, valet $90", park: 65, breakfast: "Extra: about $25–$38 an adult, $12–$16 a child", pool: "None" },
  "Lotte Palace": { label: "Lotte New York Palace", tags: "2-bedroom family suite", room: "2 doubles. Or 2-bedroom Family Suite (sleeps 6 or 8)", fee: 33.86, parking: "Garage $90, valet $110", park: 90, breakfast: "Extra: about $24–$100 each", pool: "None" },
  "1 Hotel": { label: "1 Hotel Brooklyn Bridge", tags: "summer rooftop pool", room: "2 doubles", fee: 56.23, parking: "Valet $80", park: 80, breakfast: "Extra: about $13–$22 each", pool: "Rooftop, closed in winter" },
  "Four Seasons Downtown": { label: "Four Seasons Downtown", tags: "indoor pool", room: "Liberty Suite: king + sofa bed (2 adults + 2 kids). 2-double rooms take 3", fee: null, parking: "Valet $90", park: 90, breakfast: "Extra: about $25–$60 an adult", pool: "Indoor, 75 feet" }
};
const nycBasic = (hotel) => nycBasics[hotel.shortName];
const nycFeeText = (hotel) => { const { fee, feeText } = nycBasic(hotel); return feeText ?? (fee === null ? "None listed" : `About $${Math.round(fee)} a night`); };
const nycFeeHotels = newYorkCityFamilyHotels.filter((hotel) => nycBasic(hotel).fee !== null);
const nycFeeRange = (() => { const all = nycFeeHotels.map((hotel) => Math.round(nycBasic(hotel).fee)); return `$${Math.min(...all)}–$${Math.max(...all)}`; })();
const nycParkRange = (() => { const all = Object.values(nycBasics).map((item) => item.park).filter((park) => park !== null); return `$${Math.min(...all)}–$${Math.max(...all)}`; })();
const nycFeeNames = nycFeeHotels.map((hotel) => hotel.shortName).join(", ").replace(/, ([^,]*)$/, " and $1");

// Q19 (OWNER D26, 2026-11-02): the July 25 two-adult samples are gone from the page and CSV; records keep them as history.
// Each hotel shows Google Hotels prices for a family of 4 on the sampled weekends. The family-of-5 listings stay as a second, separate party.
const newYorkCityPriceBasisFor = (today = nycToday) => {
  const l = nycListings(today);
  const live = newYorkCityFamilyHotels.some((hotel) => nycSet(hotel, "weekend", today)?.any);
  const four = live
    ? `Prices are Google Hotels listing prices per night for ${q18Party}, seen ${nycSeenLong}. Each weekend is two 1-night searches, Friday and Saturday, so each figure is one night: we show the average a night and the 2-night sum, labelled estimate. Where a search showed only one of the two nights we say so and do not add them up. The same hotel sometimes showed different prices in separate searches moments apart, and we do not know why, so those figures are shown too. Google does not show the room type, the number of rooms, or which taxes and fees are included, so these are estimates, not quotes. We have no booking quote for any of these twelve hotels.`
    : `No current family-of-4 price is shown: the Google Hotels prices for ${q18Party} seen ${nycSeenLong} were for a weekend that is now less than a week away or past. Check live rates for your dates, room and kids' ages.`;
  const five = l ? ` The family-of-5 prices are separate Google Hotels searches (${l.party}) for the same weekend.` : "";
  return `${four}${five} "No price shown" means Google listed no price on the day we looked; it does not mean sold out. Parking, food, extras and a second room may be extra. Older samples are no longer shown because their stays have passed or they did not match a normal family weekend.`;
};
const nycFamily5Cell = (hotel, listing) => (listing?.cell[hotel.name] ? `<br><small class="family-listing">Family of 5 (2 adults + 3 kids): ${esc(listing.cell[hotel.name])}</small>` : "");
const nycPickPrice = (name, today) => {
  const hotel = newYorkCityFamilyHotels.find((entry) => entry.shortName === name);
  const w = nycSet(hotel, "weekend", today);
  return `${name}${w?.any ? ` ${nycFigure(w)}${w.both ? "" : ` (${nycOneNight(w)})`}` : ""}`;
};
const nycFactsRead = {
  Beacon: "Hotel pages read Nov 5, 2026; room sizes, headcount, parking, breakfast and lobby work from a Travelocity copy dated Oct 24, 2026.",
  Homewood: "Hilton pages read Nov 5, 2026 (parking, kitchen); room sizes, headcount, beds, deposit and fee check from a Travelocity copy dated Oct 17, 2026.",
  "Residence Inn": "Marriott pages read Nov 5, 2026 (parking, kitchenette, breakfast); room size, headcount, cribs and fee check from a Travelocity copy dated Oct 24, 2026. Travelocity lists valet at $70.",
  "Radio City": "Hotel page read Nov 5, 2026; headcount, parking, cribs, deposit and fee check from a Travelocity copy dated Oct 21, 2026.",
  "Embassy Suites": "Hilton pages read Nov 5, 2026; rooms, sizes, fee, parking and crib line from a Travelocity copy dated Oct 20, 2026.",
  TRYP: "Wyndham page read Dec 8, 2026; beds, room sizes, headcount, fee, cribs, parking and breakfast from a Travelocity copy dated Sep 27, 2026.",
  Kimberly: "Hotel pages read Nov 5, 2026 (suites, parking); headcount, breakfast, deposit and fee check from a Travelocity copy dated Oct 7, 2026.",
  Marquis: "Marriott pages read Nov 5 and Dec 8, 2026 (parking); room size, headcount, fee, breakfast, cribs and rollaways from a Travelocity copy dated Oct 10, 2026.",
  Conrad: "Hilton pages read Nov 5, 2026 (suites, headcount); parking, breakfast, crib line and fee check from Orbitz, read Dec 15, 2026.",
  "Lotte Palace": "Hotel pages read Nov 5, 2026 (family suites, garage price, no pool); fee, valet, breakfast and superior-room size and headcount from Orbitz, read Dec 15, 2026.",
  "1 Hotel": "Hotel pages read Nov 5, 2026 ($49 fee plus tax, rooms); fee total, room size, cribs, deposit, parking, breakfast and pool dates from Travelocity, read Dec 15, 2026.",
  "Four Seasons Downtown": "Hotel pages read Dec 15, 2026, pool size Nov 5; parking, breakfast and fee check from an Expedia copy dated Oct 3, 2026."
};
const nycFactsLine = (hotel) => nycFactsRead[hotel.shortName];
const nycPriceContext = (hotel, today) => `${nycSet(hotel, "weekend", today)?.any ? "Google's price does not name a room, so price" : "Price"} ${hotel.priceAsk} for your dates.`;

function newYorkCityHotelComparisonCsv(today = nycToday) {
  const page = "https://familytripwise.com/where-to-stay/new-york-city-family-hotels.html";
  const listing = nycListings(today);
  const listed = [nycBeaconName, nycTrypName, nycRadioName];
  const headings = ["Hotel", "Trip style", "Area", "Weekend price, Jan 22-24, 2027 (USD, Google Hotels listing)", "Party", "Weekend priced", "Price seen", "Family-of-5 listing price (Google Hotels; not a quote)", "Price basis and fee limits", "Price context", "Room and family setup", "Review sources checked", "Sampled guest themes", "Most important check", "Map", "Source page", "Live comparison", "Room for 4", "Nightly hotel fee (booking sites)", "Parking a day", "Breakfast", "Pool", "Christmas weekend price, Dec 25-27, 2026 (Google Hotels; family of 4)", "New Year's weekend price, Jan 1-3, 2027 (Google Hotels; family of 4)", "Hotel facts read"];
  const rows = newYorkCityFamilyHotels.map((hotel) => [
    hotel.name, hotel.category, hotel.area,
    nycCsvCell(hotel, "weekend", today) || hotel.google?.csvNote || "Check live rate", q18Party, nycSet(hotel, "weekend", today) ? nycSets.weekend.label : "", nycSet(hotel, "weekend", today)?.any ? "2026-12-02" : "",
    listed.includes(hotel.name) ? (listing?.text[hotel.name] || "No current family-of-5 price; check live rate.") : "",
    newYorkCityPriceBasisFor(today), nycPriceContext(hotel, today), hotel.familySetup, "2026-07-25", hotel.reviewSignal, hotel.parentCheck,
    `https://www.google.com/maps/search/?api=1&query=${encodeURIComponent(hotel.mapQuery)}`,
    `${page}#sources-checked`, `${page}#hotel-comparison`,
    nycBasic(hotel).room, nycFeeText(hotel), nycBasic(hotel).parking, nycBasic(hotel).breakfast, nycBasic(hotel).pool,
    nycCsvCell(hotel, "christmas", today), nycCsvCell(hotel, "newYear", today), nycFactsLine(hotel)
  ]);
  return hotelComparisonCsv(headings, rows);
}

function newYorkCityFamilyHotelPage(today = nycToday) {
  const hotels = newYorkCityFamilyHotels;
  const listing = nycListings(today);
  const priceBasis = newYorkCityPriceBasisFor(today);
  const anchor = (name) => `#nyc-hotel-${hotels.findIndex((hotel) => hotel.name === name) + 1}`;
  // Table and cards: lowest observed family price first, unpriced last; anchors keep their record order.
  const lowestPrice = (hotel) => { const w = nycSet(hotel, "weekend", today); return w?.any ? w.average : Infinity; };
  const summaryPrice = (hotel) => { const w = nycSet(hotel, "weekend", today); return w?.any ? `${nycWeekendHead(w)} <small>${w.both ? `2 nights ≈ ${dollars(w.total)} · ` : ""}weekend estimate</small>` : `<strong class="no-price">${w ? "No price shown" : "No current price"}</strong> <small>check live rate</small>`; };
  const byPrice = hotels.map((hotel, index) => ({ hotel, index })).sort((a, b) => lowestPrice(a.hotel) - lowestPrice(b.hotel));
  const cards = byPrice.map(({ hotel, index }) => `          <details class="detail-card hotel-card" id="nyc-hotel-${index + 1}" style="scroll-margin-top: 80px">
            <summary style="cursor: pointer;">
              <span class="eyebrow" style="display: block;">${esc(hotel.category)}</span>
              <h3 class="hotel-card-title">${esc(hotel.name)}</h3>
              <span style="display: block; margin-top: 6px;">${esc(`${hotel.area} · ${nycBasic(hotel).tags}`)}</span>
              <span class="hotel-card-price">${summaryPrice(hotel)}</span>
            </summary>
            <dl class="hotel-facts">
              <div><dt>Room for 4</dt><dd>${esc(nycBasic(hotel).room)}</dd></div>
              <div><dt>Weekend price</dt><dd>${(() => { const w = nycSet(hotel, "weekend", today); return w?.any ? `<small>${esc(`Family of 4, ${nycSets.weekend.label}. ${nycWeekendDetail(w)}. Google Hotels estimate, not a quote${hotel.google.cellNote ? `. ${hotel.google.cellNote}` : ""}`)}</small> ${q18LiveLink(hotel)}` : nycNoPrice(hotel, today); })()}${nycFamily5Cell(hotel, listing)} <a href="#price-basis">Price basis</a></dd></div>
              <div><dt>Nightly hotel fee</dt><dd>${esc(nycFeeText(hotel))}</dd></div>
              <div><dt>Parking a day</dt><dd>${esc(nycBasic(hotel).parking)}</dd></div>
              <div><dt>Breakfast</dt><dd>${esc(nycBasic(hotel).breakfast)}</dd></div>
              <div><dt>Pool</dt><dd>${esc(nycBasic(hotel).pool)}</dd></div>
              <div><dt>Map</dt><dd><a href="${googleMapsUrl(hotel.mapQuery)}">Open in Google Maps</a></dd></div>
            </dl>
            <section><h4>Why compare it</h4><ul>${hotel.strengths.map((item) => `<li>${esc(item)}</li>`).join("")}</ul></section>
            <details class="hotel-more"><summary>Room details and what to confirm</summary><p>${esc(hotel.familySetup)}</p><p>${esc(nycPriceContext(hotel, today))} ${esc(hotel.parentCheck)}</p>${listing?.text[hotel.name] ? `<p class="hotel-price-sample">${esc(listing.text[hotel.name])}</p>` : ""}</details>
            <details class="hotel-more"><summary>Themes in sampled online reviews</summary><p>${esc(hotel.reviewSignal)}</p></details>
            <p class="hotel-facts-date">${esc(nycFactsLine(hotel))}</p>
          </details>`).join("\n");

  const rows = byPrice.map(({ hotel, index }) => `              <tr>
                <td><a href="#nyc-hotel-${index + 1}">${esc(nycBasic(hotel).label)}</a><small>${esc(hotel.area)}${/^Free/.test(nycBasic(hotel).breakfast) ? "<br>Free breakfast" : ""}</small></td>
                <td>${nycCompactPriceCell(hotel, today)}<small>${esc(nycBasic(hotel).fee === null ? (nycBasic(hotel).feeText ? "No hotel fee" : "No fee listed") : `Hotel fee: ${nycFeeText(hotel).replace(" a night", "").toLowerCase()}`)}</small></td>
                <td>${esc(nycBasic(hotel).room)}<small class="chi-phone-parking">${nycBasic(hotel).phoneParking ? nycBasic(hotel).phoneParking : nycBasic(hotel).park === null ? "No parking on site" : `${/^Valet/.test(nycBasic(hotel).parking) ? "Valet parking" : "Parking"} ${(nycBasic(hotel).parking.match(/\$/g) || []).length > 1 ? "from " : ""}$${nycBasic(hotel).park} a day`}</small></td>
                <td>${esc(nycBasic(hotel).parking)}</td>
              </tr>`).join("\n");

  const holidayNames = nycHolidayNames(hotels, today);
  // Built from the data (integrity P2 12-04: a hard-coded "Four Seasons showed only Friday" went false on Dec 2).
  const nycOneNightNote = (list, day) => { const one = list.map((hotel) => ({ hotel, w: nycSet(hotel, "weekend", day) })).filter((row) => row.w?.any && !row.w.both); return one.length ? ` ${one.map((row) => `${row.hotel.shortName} showed only ${row.w.fri.nightly !== null ? "Friday" : "Saturday"}, at ${dollars(row.w.average)}`).join("; ")}.` : ""; };
  const priced = hotels.map((hotel) => ({ hotel, w: nycSet(hotel, "weekend", today) })).filter((row) => row.w?.both).sort((a, b) => a.w.average - b.w.average);
  const liveFour = priced.length > 0;
  const costAnswer = liveFour
    ? `For a family of 4 (${q18Party}), a normal weekend, ${nycSets.weekend.label}, showed about ${dollars(priced[0].w.average)} a night (${priced[0].hotel.shortName}) to ${dollars(priced.at(-1).w.average)} a night (${priced.at(-1).hotel.shortName}) on Google Hotels, seen ${nycSeenLong}.${nycOneNightNote(hotels, today)} Room type, taxes and fees were not shown, so these are estimates, not quotes. ${holidayNames.length ? `${holidayNames.join(" and ")} weekend${holidayNames.length > 1 ? "s" : ""} cost${holidayNames.length > 1 ? "" : "s"} more at most of these hotels. ` : ""}Booking sites list a nightly hotel fee of about ${nycFeeRange} at ${nycFeeNames}. Parking, food and a second room may be extra.`
    : "No current family price is shown, so check the live rate for your exact room, party and dates. Parking, food, extras and a second room may be extra.";
  const faqs = [
    ["What is the best family hotel in New York City?", "There is no single best hotel for every family. Residence Inn Central Park and Homewood Suites are good first looks: both have a room for 4, a kitchen or kitchenette and free breakfast. Hotel Beacon and Radio City Apartments have bigger layouts with kitchenettes. Embassy Suites adds breakfast but lists no room for 4, TRYP has a specific large-family room, Marriott Marquis puts Broadway at the door, Conrad creates separate Downtown living space, and Four Seasons is the indoor-pool luxury comparison."],
    ["Which New York City hotels on this list work for a family of five?", "Radio City Apartments publishes a two-bedroom layout for five guests plus one child age 12 or under. The TRYP Family Room is listed for 8, Lotte publishes family suites for six or eight, the Marriott Marquis Family Connector is listed for 7, the Kimberly two-bedroom suite for 5, and the Hotel Beacon two-bedroom suite for 6, though the hotel allows at most two children. Confirm the exact category and registered occupancy before paying."],
    ["How much do these New York City family hotels cost?", costAnswer]
  ];
  const faqJson = {
    "@context": "https://schema.org",
    "@type": "FAQPage",
    mainEntity: faqs.map(([name, text]) => ({ "@type": "Question", name, acceptedAnswer: { "@type": "Answer", text } }))
  };
  const itemListJson = {
    "@context": "https://schema.org",
    "@type": "ItemList",
    name: "New York City family hotel options",
    itemListElement: hotels.map((hotel, index) => ({ "@type": "ListItem", position: index + 1, name: hotel.name, description: (() => { const w = nycSet(hotel, "weekend", today); return `${hotel.category}; ${w?.any ? `Google Hotels listing ${nycFigure(w)} per night${w.both ? "" : `, ${nycOneNight(w)}`} for ${q18Party} (${nycSets.weekend.label}), seen ${nycSeenLong}; estimate, not a quote${hotel.google.cellNote ? `. ${hotel.google.cellNote}` : ""}` : "no current family-of-4 price shown; check live rate"}${listing?.cell[hotel.name] ? `; family of 5: ${listing.cell[hotel.name]}` : ""}`; })() }))
  };

  const family5 = listing
    ? `        <details class="price-more"><summary>Family of 5? Prices for ${listing.rows.length === 1 ? "1 hotel" : `${listing.rows.length} hotels`}</summary>
        <ul class="pick-list price-rows">
${[...listing.rows].sort((x, y) => x.weekend.average - y.weekend.average).map((row) => `          <li><span class="pick-chip">${esc(nycFigure(row.weekend))}/night</span> <span><a href="${anchor(row.name)}">${esc(row.short)}</a> · ${esc(row.weekend.both ? nycWeekendDetail(row.weekend) : `${nycOneNight(row.weekend)}; ${nycWeekendDetail(row.weekend)}`)}</span></li>`).join("\n")}
        </ul>
        <p class="price-basis">2 adults + ${esc(kidsText(nycKids))} · Fri–Sun, Jan 22–24, 2027 · Google Hotels, seen ${esc(nycSeen)} · room type not shown · not a quote · 3 kids not confirmed.</p>${listing.unpriced.length ? `<p class="price-basis">No price shown for 5: ${esc(listing.unpriced.map((row) => row.short).join(", "))} (not sold out).</p>` : ""}</details>
`
    : "";

  // A first pick a parent can act on: only while the price data still puts Residence Inn lowest for two nights.
  const startHere = priced[0]?.hotel.shortName === "Residence Inn" ? `          <li><span class="pick-chip">Start here</span> <span>${esc(nycPickPrice("Residence Inn", today))}: lowest 2-night price here, free breakfast, kitchenette, no hotel fee listed. The catch: a studio of about 230&nbsp;sq&nbsp;ft</span></li>
` : "";
  const firstPick = hotels.find((hotel) => hotel.shortName === "Residence Inn"), firstWeekend = nycSet(firstPick, "weekend", today);
  const firstExample = firstWeekend?.both ? `
        <p class="price-basis"><strong>Example:</strong> Residence Inn, 2 nights ≈ ${dollars(firstWeekend.total)}. With a car, add 2 days of valet parking (${dollars(nycBasic(firstPick).park * 2)}): ≈ ${dollars(firstWeekend.total + nycBasic(firstPick).park * 2)} (estimate), before any tax Google left out.</p>` : "";
  const holidayTables = [nycHolidayTable(hotels, "christmas", "Christmas weekend, Dec 25–27, 2026", "Fri Dec 25", "Sat Dec 26", today, true), nycHolidayTable(hotels, "newYear", "New Year's weekend, Jan 1–3, 2027", "Fri Jan 1", "Sat Jan 2", today, true)].join("");
  const holiday = holidayTables ? `      <section id="nyc-holiday-prices" class="container page-section" style="scroll-margin-top: 80px">
        <div class="section-heading"><p class="eyebrow">Holiday prices</p><h2>${holidayNames.join(" and ")} weekend${holidayNames.length > 1 ? "s" : ""}</h2></div>
        <p class="hotel-holiday-note">One night, family of 4 (${esc(q18Party)}). Google Hotels, seen ${nycSeen}: estimates, not quotes; prices change fast, so check live. Open a weekend for each hotel. Two figures in a cell mean two searches differed; &quot;No price&quot; means none was shown, not sold out.</p>
        <div class="detail-card-grid hotel-card-grid" style="grid-template-columns: 1fr;">
${holidayTables}        </div>
      </section>
` : "";
  const body = `    <main id="main">
      <section id="nyc-hotel-intro" class="page-hero hotel-hero">
        <div class="container">
          <p class="eyebrow">New York City · Where to stay</p>
          <h1>New York City Family Hotels</h1>
          ${contributorCredit()}
          <p>${esc(liveFour ? (holidayNames.length ? "12 family hotels, with weekend and holiday prices for 4" : "12 family hotels, with weekend prices for 4") : "12 family hotels")}: pick by kitchen, breakfast or pool.</p>
          <p>Need bunk beds, two queens or a suite with a door? <a href="./new-york-city-family-hotel-rooms.html">Compare NYC hotel rooms by bed setup</a>. Dates flexible? <a href="../cheapest-time/new-york-city.html">See the cheapest time to visit New York</a>.</p>
        </div>
      </section>
${nycGlance(hotels, [
    { label: "Midtown and Times Square", names: ["Homewood Suites by Hilton New York/Midtown Manhattan Times Square-South", "Radio City Apartments", "New York Marriott Marquis", "Embassy Suites by Hilton New York Manhattan Times Square", "TRYP by Wyndham New York City Times Square / Midtown"] },
    { label: "Central Park and Upper West Side", names: ["Residence Inn by Marriott New York Manhattan/Central Park", "Hotel Beacon"] },
    { label: "Downtown and Brooklyn", names: ["Conrad New York Downtown", "1 Hotel Brooklyn Bridge", "Four Seasons Hotel New York Downtown"] },
    { label: "Midtown East", names: ["Lotte New York Palace", "The Kimberly Hotel"] }
  ], today)}
      <section class="container media-section hero-photo-section">
        <figure class="licensed-photo hero-photo">
          <img src="../images/new-york-city-central-park.webp" alt="A cast-iron bridge among trees in Central Park, New York City." width="1280" height="894" loading="eager" fetchpriority="high" decoding="async">
          <figcaption>Photo: Jet Lowe / National Park Service, public domain via <a href="https://commons.wikimedia.org/wiki/File:Central_Park_New_York_City_New_York_23_cropped.jpg">Wikimedia Commons</a>. Resized and cropped to fit.</figcaption>
        </figure>
      </section>
      <section id="nyc-hotel-answer" class="container answer-box price-answer" aria-label="Short answer">
        <p class="pick-heading"><strong>Pick by trip style</strong>${liveFour ? " (family of 4, a night, Jan 22–24)" : ""}</p>
        <ul class="pick-list">
${startHere}          <li><span class="pick-chip">Kitchen</span> <span>${esc(["Residence Inn", "Homewood", "Radio City", "Beacon"].map((name) => nycPickPrice(name, today)).join(", ").replace("(Saturday only)", "(Saturday only, apartment type not shown)"))}</span></li>
          <li><span class="pick-chip">Breakfast</span> <span>${esc(["Residence Inn", "Homewood"].map((name) => nycPickPrice(name, today)).join(", "))}; Embassy Suites only for a family of 3</span></li>
          <li><span class="pick-chip">Indoor pool</span> <span>${esc(nycPickPrice("Four Seasons Downtown", today))}${nycSet(hotels.find((hotel) => hotel.shortName === "Four Seasons Downtown"), "weekend", today)?.any ? " (may be a larger room or two rooms)" : ""}</span></li>
          <li><span class="pick-chip">Baby or toddler</span> <span>Free cribs listed: Homewood, Residence Inn, Kimberly, Marquis, 1 Hotel, Four Seasons. Confirm for your room.</span></li>
          <li><span class="pick-chip">5+ in one unit</span> <span>Radio City or Kimberly 2-bedroom (5), Beacon 2-bedroom (6; hotel says 2 kids at most), Marquis connector (7, two linked rooms), TRYP Family Room or Lotte Family Suite (8)</span></li>
        </ul>
        <p class="price-basis"><strong>Main catch:</strong> booking sites list a nightly hotel fee of about ${nycFeeRange} at ${esc(nycFeeNames)}. Google may not include it.</p>
        <p class="price-basis"><strong>Parking:</strong> ${nycParkRange} a day, by hotel. Room limits differ too, so confirm your party in writing.</p>${firstExample}
${family5}      </section>
      <section id="hotel-comparison" class="band" data-glance-first>
        <div class="container">
          <div class="section-heading"><p class="eyebrow">Comparison</p><h2>Quick hotel comparison</h2></div>
          <p class="review-label">${liveFour ? `Per night, 2 adults + kids 5 and 8, Fri–Sun, Jan 22–24, 2027. Google Hotels, seen ${nycSeen}: estimates, not quotes.` : "No current family price shown: check the live rate."} <a href="#price-basis">Price basis</a> · <a href="#nyc-hotel-cards">Live rates in each hotel card</a> · <a href="./new-york-city-with-kids.html">Compare stay areas</a>.</p>
          <div class="comparison-scroll" role="region" aria-label="NYC twelve-hotel comparison" tabindex="0">
            <table class="comparison-table hotel-comparison nyc-compare chi-compare">
              <thead><tr><th>Hotel</th><th>Weekend price (family of 4)</th><th>Room for 4</th><th>Parking a day</th></tr></thead>
              <tbody>
${rows}
              </tbody>
            </table>
          </div>
          <p class="review-label chi-table-note">${liveFour ? "Google does not name the room it priced, so the room shown may cost more. " : ""}Nightly fees and most "sleeps" numbers come from booking sites, whose fee lists may be incomplete; tax may be extra. "No fee listed" means we saw none there, so ask. Sources and dates are in each hotel card.</p>
          <details id="price-basis" style="scroll-margin-top: 80px"><summary>Full price basis</summary><p>${esc(priceBasis)}</p></details>
          <details><summary>Spreadsheet copy</summary><p><a href="../downloads/new-york-city-family-hotels.csv" download>Download the twelve-hotel comparison (.csv)</a>. Same prices as this page.</p></details>
        </div>
      </section>
${holiday}      <section id="nyc-hotel-cards" class="container page-section" style="scroll-margin-top: 80px">
        <div class="section-heading"><p class="eyebrow">Hotel cards</p><h2>All 12 hotels${liveFour ? ", lowest weekend price first" : ""}</h2></div>
        <p>Open a hotel for its room setup, live rate, review themes and what to confirm.</p>
        <div class="detail-card-grid hotel-card-grid" style="grid-template-columns: 1fr;">
${cards}
        </div>
      </section>
      <section class="container page-section">
        <div class="section-heading"><p class="eyebrow">Common questions</p><h2>New York City family hotel FAQ</h2></div>
        <div class="card-grid">
${faqs.map(([question, answer]) => `          <details class="detail-card hotel-card faq-card"><summary><h3 class="hotel-card-title">${esc(question)}</h3></summary><p>${esc(answer)}</p></details>`).join("\n")}
        </div>
      </section>
      <section id="sources-checked" class="container page-section source-section">
        <div class="section-heading"><p class="eyebrow">Sources checked</p><h2>How the hotel information was checked</h2></div>
        <p>Hotel pages were read November 5 to December 15, 2026. Booking-site listings were read December 15; several are stored copies from late September and October (each card gives its dates). Review themes: July 25, 2026. ${liveFour ? `Google family prices seen ${nycSeenLong}.` : "No current family price shown."} No booking quotes, so compare the same room, occupancy, taxes and parking before booking.</p>
        <details class="detail-card hotel-card"><summary><strong class="hotel-card-title">Method and all sources</strong></summary>
        <p>Kitchens and most amenities come from official hotel pages. Most room sizes, "no pool", cribs, rollaways and deposits come from Travelocity, Orbitz or Expedia unless a card names the hotel. How many people a room takes comes from the hotel where it says so, otherwise from Travelocity or Orbitz; nightly fees, and some breakfast and parking prices, come from Travelocity, Orbitz or Expedia and may or may not include tax. Online-review notes paraphrase a small directional sample from public booking and review pages; most public slices did not expose a reliable family-only count, so treat the themes as general guest signals rather than parent consensus. Prices are Google Hotels family listings, not live quotes.</p>
        <ul class="source-list">
${newYorkCityHotelSources.map(([label, href]) => `          <li><a href="${esc(href)}">${esc(label)}</a></li>`).join("\n")}
          <li><a href="https://commons.wikimedia.org/wiki/File:Central_Park_New_York_City_New_York_23_cropped.jpg">New York City photo source</a>, Jet Lowe / National Park Service, public domain.</li>
          <li>Public Expedia and Booking.com review pages checked July 25, 2026; exact URLs, sample freshness, conflicts, and evidence limits are recorded in the evidence pack.</li>
          <li>Quotes and dates for the December 15, 2026 reads: docs/research/nyc-hotel-rooms-fees-2026-12-15.md in github.com/agarg21/family-tripwise.</li>
          <li>Google Hotels listing prices via DataForSEO, seen ${nycSeenLong}, including the family-of-5 searches.</li>
        </ul>
        </details>
      </section>
      <script type="application/ld+json">${JSON.stringify(itemListJson)}</script>
      <script type="application/ld+json">${JSON.stringify(faqJson)}</script>
    </main>`;

  return pageShell({
    title: "Top Family Hotels in New York City: 12 Options by Trip Style",
    description: "Compare 12 New York City family hotels: weekend price for a family of 4, the room that fits 4, hotel fees, parking, breakfast and kitchens.",
    canonical: "where-to-stay/new-york-city-family-hotels.html",
    nav: [["./new-york-city-with-kids.html", "Where to stay"], ["../things-to-do/new-york-city-with-kids.html", "Things to do"], ["../family-itinerary/new-york-city-with-kids.html", "Itinerary"]],
    body
  });
}

  return Object.freeze({
    hotelCatalog: structuredClone({
      "san-diego": sanDiegoFamilyHotels,
      "las-vegas": lasVegasFamilyHotels,
      "chicago": chicagoFamilyHotels,
      "new-york-city": newYorkCityFamilyHotels,
      "san-antonio": sanAntonioFamilyHotels
    }),
    sanDiegoFamilyHotelPage,
    sanDiegoHotelComparisonCsv,
    lasVegasFamilyHotelPage: (today) => unlinkIfHtml(withBox("where-to-stay/las-vegas-family-hotels.html", lasVegasFamilyHotelPage(today), today)), // D90 (G27)
    lasVegasFact: lvFact,
    lasVegasBasics,
    sanAntonioBasics,
    lasVegasHotelComparisonCsv,
    chicagoFamilyHotelPage: (today) => withBox("where-to-stay/chicago-family-hotels.html", chicagoFamilyHotelPage(today), today),
    chicagoHotelComparisonCsv,
    newYorkCityFamilyHotelPage: (today) => withBox("where-to-stay/new-york-city-family-hotels.html", newYorkCityFamilyHotelPage(today), today),
    newYorkCityHotelComparisonCsv,
    sanAntonioFamilyHotelPage,
    sanAntonioStayAreaHotels,
    sanDiegoStayAreaHotels,
    newYorkCityStayAreaHotels,
    chicagoStayAreaHotels,
    lasVegasStayAreaHotels,
    lasVegasStayAreaGlance,
    lasVegasItineraryHotelLine,
    sanAntonioStayAreaGlance,
    sanDiegoStayAreaGlance,
    newYorkCityStayAreaGlance,
    chicagoStayAreaGlance,
    q18Samples
  });
}
