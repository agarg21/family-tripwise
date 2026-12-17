// Holiday-week hours for the two Las Vegas kids guides (things to do, itinerary), from one dated record.
// Evidence: docs/research/las-vegas-orlando-winter-break-hours-2026-12-17.md. Passed days drop on every build;
// after Jan 3, 2027 the box goes away and the guides return to their usual wording.
import { ahead, buildDay, closedText, renderHoursBox } from "./holiday-hours-box.mjs";

const LAST_DAY = "2027-01-03";
const EVE = ["2026-12-24", "Dec 24"];
const XMAS = ["2026-12-25", "Dec 25"];
const NYE = ["2026-12-31", "Dec 31"];
const NEW_YEAR = ["2027-01-01", "Jan 1"];
const and = (days) => closedText(days).slice(7, -1);

const venues = [
  { venue: "Bellagio garden", hours: "24 hours", closed: [], notes: (today) => today <= "2027-01-02" ? "Free. The holiday display ends Jan 2." : "Free. The holiday display has ended, so check it is open." },
  { venue: "Bellagio fountains", hours: "From 3", closed: [], notes: () => "Free. From noon on Saturdays, Sundays and holidays." },
  { venue: "DISCOVERY Children's Museum", hours: "10 to 5", closed: [EVE, XMAS, NEW_YEAR], notes: (today) => {
    const mondays = ahead([["2026-12-21", "Dec 21"], ["2026-12-28", "Dec 28"]], today);
    return `Sundays from noon.${mondays.length ? ` Says it opens Mondays in winter break (${and(mondays)}), but posts no Monday hours.` : ""}${today <= NYE[0] ? " Dec 31: ticketed party, 10 to noon." : ""}`;
  } },
  { venue: "Springs Preserve", hours: "9 to 4", closed: [["2026-12-22", "Dec 22"], ["2026-12-23", "Dec 23"], XMAS, ["2026-12-29", "Dec 29"], ["2026-12-30", "Dec 30"]], notes: () => "Last entry at 3." },
  { venue: "Red Rock Canyon drive", hours: "6 to 5", closed: [], notes: (today) => `Reserve ahead to enter between 8 and 5.${today <= XMAS[0] ? " Dec 25: be in by noon, but its holiday list looks like last year's, so confirm." : ""}` },
  { venue: "Fremont Street light show", hours: "Hourly from 6", closed: [], notes: (today) => `Free.${today <= NYE[0] ? " Not with kids on Dec 31: the party is 21 and over." : ""}` }
];
const sources = [
  ["DISCOVERY home page: holiday and Monday notes", "https://discoverykidslv.org/", "Dec 17"],
  ["DISCOVERY hours", "https://discoverykidslv.org/hours-directions/", "Dec 16"],
  ["Springs Preserve tickets and hours", "https://www.springspreserve.org/visitor-information/tickets.html", "Dec 16"],
  ["Red Rock Canyon winter hours", "https://www.redrockcanyonlv.org/winter-hours-safety-tips/", "Dec 17"],
  ["Las Vegas tourism board: Bellagio holiday display", "https://press.lvcva.com/news-releases/las-vegas-brings-holiday-magic-to-life-with-dazzling-displays-and-festive-experiences-all-season-lon/s/4e456f81-e3a5-4b9a-9f51-a2568b211633", "Dec 11"],
  ["Travel Nevada: Bellagio fountains", "https://travelnevada.com/shows/fountains-of-bellagio/", "Dec 15"],
  ["Fremont Street light show schedule", "https://vegasexperience.com/viva-vision-light-show-schedule/", "Dec 9"]
];
const nyeSource = ["Vegas Unzipped guide: Fremont Street on Dec 31", "https://www.vegasunzipped.com/las-vegas-new-years-eve/", "Dec 17"];

// Wording used elsewhere on the guides; returns to the plain rule once the dates pass.
export function lasVegasHolidayWording(today = buildDay()) {
  const shut = ahead([EVE, XMAS, NYE, NEW_YEAR], today);
  const or = shut.length > 1 ? `${shut.slice(0, -1).join(", ")} or ${shut.at(-1)}` : shut[0];
  return {
    glance: today <= NEW_YEAR[0] ? " Coming by Jan 1? See the holiday hours below first." : "",
    dayTwo: shut.length ? `not a Monday, ${or}` : "not a Monday",
    dayTwoTip: shut.length ? `Not a Monday, ${or}.` : "Not a Monday.",
    party: today <= NYE[0] ? " On Dec 31 it's a ticketed party, 10 to noon." : ""
  };
}

export function lasVegasHolidayVenues(today = buildDay()) {
  if (today > LAST_DAY) return [];
  return venues.map(({ venue, hours, closed, notes }) => ({ venue, hours, note: notes(today), closed: closedText(ahead(closed, today)) }));
}

export function renderLasVegasHolidayHours(today = buildDay()) {
  const days = ahead([EVE, XMAS, NYE, NEW_YEAR], today);
  return renderHoursBox({
    title: `Las Vegas holiday hours, ${today < "2026-12-19" ? "Dec\u00a019 " : ""}to Jan\u00a03`,
    first: ahead([
      ["2026-12-24", ["Christmas Eve:", "the children's museum is closed. Pick the Bellagio: the garden is open 24 hours and the fountains start at 3. Both are free. Add the flamingos if you confirm their hours."]],
      ["2026-12-25", ["Christmas Day:", "the museum and Springs Preserve are closed. Pick the Bellagio: the garden never closes and the fountains start at noon. Both are free.", ["What's open Dec 24 and 25", "../holidays/las-vegas-christmas-with-kids.html#holiday-xmas-title"]]],
      ["2026-12-31", ["New Year's Eve:", "skip the Downtown day. Fremont Street's party is 21 and over, and the museum is a ticketed noon party (10 to noon, \u2248\u00a0$100 for 4). It posts no regular hours for that afternoon.", ["New Year's Eve with kids", "../holidays/las-vegas-christmas-with-kids.html#new-years-eve"]]],
      ["2027-01-01", ["New Year's Day:", "the museum is closed. Pick Springs Preserve (\u2248\u00a0$60 for 4), or the Bellagio garden and fountains for free."]]
    ], today),
    rows: lasVegasHolidayVenues(today),
    notConfirmed: days.length
      ? `holiday hours at Shark Reef, the Flamingo habitat and Adventuredome (check ${and(days)}). We found only their usual hours.`
      : "holiday hours at Shark Reef, the Flamingo habitat and Adventuredome. We found only their usual hours.",
    read: "Pages read Dec 9 to 17, 2026.",
    sources: today <= NYE[0] ? [...sources, nyeSource] : sources,
    detail: `Springs Preserve is closed every Tuesday and Wednesday.${today <= XMAS[0] ? " Red Rock's holiday list shows Thanksgiving as Nov 27, which was last year's date." : ""}${today <= NYE[0] ? " The 21-and-over rule comes from Vegas Unzipped, a local guide updated Dec 15; Fremont Street's own page did not load for us." : ""}`
  });
}
