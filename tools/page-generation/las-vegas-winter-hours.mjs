// Holiday-week hours for the two Las Vegas kids guides (things to do, itinerary), from one dated record.
// Evidence: docs/research/las-vegas-orlando-winter-break-hours-2026-12-17.md. Passed days drop on every build;
// after Jan 3, 2027 the box goes away and the guides return to their usual wording.
import { ahead, buildDay, closedText, renderHoursBox } from "./holiday-hours-box.mjs";
import { unlinkCompetitorGuides } from "./competitor-guides.mjs";

const LAST_DAY = "2027-01-03";
const EVE = ["2026-12-24", "Dec 24"];
const XMAS = ["2026-12-25", "Dec 25"];
const NYE = ["2026-12-31", "Dec 31"];
const NEW_YEAR = ["2027-01-01", "Jan 1"];
const and = (days) => closedText(days).slice(7, -1);

const venues = [
  { venue: "Bellagio garden", hours: (today) => today <= "2027-01-02" ? "24 hours" : "Check hours", closed: [], notes: (today) => today <= "2027-01-02" ? "Free. The holiday display ends Jan 2; check it is open after that." : "Free. The holiday display has ended, so check it is open." },
  { venue: "Bellagio fountains", hours: "From 3 pm", closed: [], notes: () => "Free. From noon on Saturdays, Sundays and holidays." },
  { venue: "DISCOVERY Children's Museum", hours: "10 to 5", closed: [EVE, XMAS, NEW_YEAR], notes: (today) => {
    const mondays = ahead([["2026-12-21", "Dec 21"], ["2026-12-28", "Dec 28"]], today);
    return `Sundays from noon.${mondays.length ? ` Likely open ${mondays.length > 1 ? "Mondays " : "Monday "}${and(mondays)} for winter break, but no Monday hours are posted, so call.` : ""}${today <= NYE[0] ? " Dec 31: ticketed party, 10 am to noon." : ""}`;
  } },
  { venue: "Springs Preserve", hours: "9 to 4", closed: [["2026-12-22", "Dec 22"], ["2026-12-23", "Dec 23"], XMAS, ["2026-12-29", "Dec 29"], ["2026-12-30", "Dec 30"]], notes: () => "Last entry at 3. To Jan 31, one child free with each paying adult, only at the ticket window." },
  { venue: "Red Rock Canyon drive", hours: "6 am to 5 pm", closed: [], notes: (today) => `Reserve ahead to enter between 8 and 5.${today <= XMAS[0] ? " Dec 25: one official page says it closes at noon, another says last entry is noon. Go early and confirm." : ""}` },
  { venue: "Fremont Street light show", hours: "Hourly from 6 pm", closed: [], notes: (today) => `Free.${today <= NYE[0] ? " Not with kids on Dec 31." : ""}` }
];
const sources = [
  ["DISCOVERY home page: holiday and Monday notes", "https://discoverykidslv.org/", "Dec 17"],
  ["DISCOVERY hours", "https://discoverykidslv.org/hours-directions/", "Dec 16"],
  ["Springs Preserve tickets and hours", "https://www.springspreserve.org/visitor-information/tickets.html", "Dec 16"],
  ["Springs Preserve plan your visit (last entry)", "https://www.springspreserve.org/visitor-information/plan-your-visit.html", "Dec 19"],
  ["Springs Preserve: free child admission", "https://www.springspreserve.org/events/?id=2467&lang=en", "Dec 19"],
  ["Red Rock Canyon, Bureau of Land Management", "https://www.blm.gov/programs/national-conservation-lands/nevada/red-rock-canyon", "Dec 9"],
  ["Clark County School District: winter break to Jan 1", "https://www.ccsd.net/article/3670051", "Dec 30"],
  ["Red Rock Canyon winter hours", "https://www.redrockcanyonlv.org/winter-hours-safety-tips/", "Dec 17"],
  ["Las Vegas tourism board: Bellagio holiday display", "https://press.lvcva.com/news-releases/las-vegas-brings-holiday-magic-to-life-with-dazzling-displays-and-festive-experiences-all-season-lon/s/4e456f81-e3a5-4b9a-9f51-a2568b211633", "Dec 11"],
  ["Travel Nevada: Bellagio fountains", "https://travelnevada.com/shows/fountains-of-bellagio/", "Dec 15"],
  ["Fremont Street light show schedule", "https://vegasexperience.com/viva-vision-light-show-schedule/", "Dec 9"]
];
// Owner D90 (G27): break dates from CCSD's own notice (posted Dec 17, read Dec 30), not a local guide.
// Owner D90 (G27): the 21+ rule now comes from Fremont Street Experience's own event page (read Dec 30), not two local guides.
const nyeSources = [["Fremont Street Experience: Countdown Under the Canopy, 21+", "https://fremontstreetexperience.com/countdown-under-the-canopy/", "Dec 30"]];

// Wording used elsewhere on the guides; returns to the plain rule once the dates pass.
export function lasVegasHolidayWording(today = buildDay()) {
  const shut = ahead([EVE, XMAS, NYE, NEW_YEAR], today);
  const list = `a Monday${shut.length > 1 ? `, ${shut.slice(0, -1).join(", ")}` : ""}${shut.length ? ` or ${shut.at(-1)}` : ""}`;
  return {
    glance: today <= NEW_YEAR[0] ? " Coming by Jan 1? See the holiday hours below first." : "",
    dayTwo: `not ${list}`,
    dayTwoTip: `Not ${list}.`,
    party: today <= NYE[0] ? " On Dec 31 it's a ticketed party, 10 to noon." : ""
  };
}

// Springs Preserve: free child ages 3-17 with each paid adult, ticket window only, Dec 1 to Jan 31, 2027 (official page read Dec 19).
export const springsPreserveOffer = (text, today = buildDay()) => (today <= "2027-01-31" ? text : "");

export function lasVegasHolidayVenues(today = buildDay()) {
  if (today > LAST_DAY) return [];
  return venues.map(({ venue, hours, closed, notes }) => ({ venue, hours: typeof hours === "function" ? hours(today) : hours, note: notes(today), closed: closedText(ahead(closed, today)) }));
}

// Owner D90 (G27): the box names competing guides as sources without linking them.
export function renderLasVegasHolidayHours(today = buildDay()) {
  const box = renderLasVegasHolidayHoursLinked(today);
  return box ? unlinkCompetitorGuides(box) : box;
}

function renderLasVegasHolidayHoursLinked(today) {
  const days = ahead([EVE, XMAS, NYE, NEW_YEAR], today);
  return renderHoursBox({
    title: `Las Vegas holiday hours, ${today < "2026-12-19" ? "Dec\u00a019 " : ""}to Jan\u00a03`,
    first: ahead([
      ["2026-12-24", ["Christmas Eve:", "the children's museum is closed. Pick Springs Preserve by day (9 to 4, \u2248\u00a0$38 for 4 at the ticket window, kids free), then the free Bellagio garden and fountains from 3 pm."]],
      ["2026-12-25", ["Christmas Day:", "the museum and Springs Preserve are closed. Pick the Bellagio: the garden never closes and the fountains start at noon. Both are free.", ["What's open Dec 24 and 25", "../holidays/las-vegas-christmas-with-kids.html#holiday-xmas-title"]]],
      ["2026-12-31", ["New Year's Eve:", "pick the children's museum party (10 am to noon, ticket needed, \u2248\u00a0$100 for 4) or Springs Preserve. Skip Fremont Street: its party is 21 and over, its own page says.", ["New Year's Eve with kids", "../holidays/las-vegas-christmas-with-kids.html#new-years-eve"]]],
      ["2027-01-01", ["New Year's Day:", "the museum is closed. Pick Springs Preserve (\u2248\u00a0$38 for 4 at the ticket window, kids free) or the free Bellagio garden and fountains."]]
    ], today),
    rows: lasVegasHolidayVenues(today),
    notConfirmed: days.length
      ? `holiday hours at Shark Reef, the Flamingo habitat and Adventuredome (check ${and(days)}). We found only usual hours${today <= EVE[0] ? ", plus a 4 pm Shark Reef Santa dive through Dec 24 in local guides" : ""}.`
      : "holiday hours at Shark Reef, the Flamingo habitat and Adventuredome. We found only their usual hours.",
    read: "Pages read Dec 9 to 30, 2026.",
    sources: today <= NYE[0] ? [...sources, ...nyeSources] : sources,
    detail: `Springs Preserve is closed every Tuesday and Wednesday, and lists only Thanksgiving and Christmas as closed holidays. The children's museum says it opens Mondays in winter break; the school district's break runs to Jan 1.${today <= XMAS[0] ? " Red Rock: the Bureau of Land Management lists 6 am to noon on Christmas Day; the canyon's winter page says last entry is noon, in a list that still shows last year's Thanksgiving date." : ""}${today <= NYE[0] ? " Fremont Street's own event page calls its Dec 31 party \u201cstrictly a 21+ event\u201d, gates 7 pm (read Dec 30; the page shows no year)." : ""}`
  }).replace(/(\d) (am|pm)\b/g, "$1\u00a0$2").replace(">What's open Dec 24 and 25<", ">What's open Dec\u00a024\u00a0and\u00a025<");
}
