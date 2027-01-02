// Holiday-week hours for the Washington DC itinerary, from one dated record.
// Evidence: docs/research/washington-dc-itinerary-facts-2026-12-17.md. Passed days drop on every build;
// after Jan 3, 2027 the MLK weekend box (Jan 4 to 18) takes over; gone from Jan 19.
import { ahead, buildDay, closedText, renderHoursBox } from "./holiday-hours-box.mjs";

const LAST_DAY = "2027-01-03";
// Wonderplace: closed Mondays and Tuesdays all year, plus Dec 24 and 25 (museum visit page and December calendar).
const WONDERPLACE_CLOSED = [["2026-12-21", "21"], ["2026-12-22", "22"], ["2026-12-24", "24"], ["2026-12-25", "25"], ["2026-12-28", "28"], ["2026-12-29", "29"]];
// Every stop closes Dec 25; the box says so once at the top instead of on each row.
const venues = [
  { venue: "Natural History Museum", hours: "10 to 5:30", note: "No pass needed." },
  { venue: "American History Museum", hours: "10 to 5:30", note: "No pass needed." },
  { venue: "Wonderplace play area", hours: "10 to 4", note: "For ages 0 to 6, inside American History. Open Wednesday to Sunday.", closed: WONDERPLACE_CLOSED },
  { venue: "Air and Space Museum", hours: "10 to 5:30", note: "Free timed pass for all ages." },
  { venue: "National Zoo", hours: "8 to 4", note: "Last entry at 3. Free pass for all ages." },
  { venue: "Washington Monument", hours: "9 to 5", note: "Last ticket time is 4. Tickets from age 2." }
];
const sources = [
  ["Natural History visit page", "https://naturalhistory.si.edu/visit", "Dec 17"],
  ["American History visit page", "https://americanhistory.si.edu/visit", "Dec 17"],
  ["American History December calendar", "https://americanhistory.si.edu/press/releases/December-2026-calendar", "Dec 17"],
  ["Air and Space visit page", "https://airandspace.si.edu/visit/museum-dc", "Dec 17"],
  ["National Zoo hours", "https://nationalzoo.si.edu/visit/hours", "Dec 17"],
  ["National Zoo FAQs", "https://nationalzoo.si.edu/visit/faqs", "Dec 17"],
  ["Washington Monument tickets, National Park Service", "https://www.nps.gov/wamo/planyourvisit/fees.htm", "Dec 17"],
  ["Washington Monument tickets, Recreation.gov", "https://www.recreation.gov/ticket/facility/234635", "Dec 17"]
];
const ORDER = ["Order closing federal offices on Dec 24, 2026", "https://www.federalregister.gov/documents/2026/12/17/2026-25792/providing-for-the-closing-of-executive-departments-and-agencies-of-the-federal-government-on", "Dec 17"];

// Metro holiday service (docs/research/dc-metro-holiday-service-2026-12-17.md): track work Dec 18-30, then the New Year's Eve hours.
const METRO_WORK = "https://www.wmata.com/ride/alerts-and-advisories/winter-2026-major-construction.html";
const METRO_NYE = "https://www.wmata.com/events/new-year-s-eve-2026.html";
// Free fares 8 p.m.-2 a.m. Dec 31: Metro news page "Updated: 12/17/2026", read Dec 20 (docs/research/holiday-jan1-3-nyc-dc-sd-2026-12-20.md).
const METRO_FREE = "https://www.wmata.com/news/holiday-service-information-for-christmas-and-new-year-s-eve--fa.html";
export function dcMetroHoliday(today = buildDay()) {
  if (today <= "2026-12-30") return {
    lines: [["Metro (subway) to Dec\u00a030:", `${today <= "2026-12-19" ? "track work slows Green trains and cuts the Yellow Line short from the night of Dec\u00a018. From Dec\u00a020, take" : "track work slows most lines. Take"} Orange or Silver to the Mall museums (Smithsonian or Federal Triangle station), each about every 20 minutes. Blue won't go that far.`, ["Metro changes", METRO_WORK]]],
    sources: [["Metro winter track work", METRO_WORK, "Dec 17"]]
  };
  if (today === "2026-12-31") return {
    lines: [["Metro on New Year's Eve:", "rides are free from 8 p.m. to 2 a.m. Trains run 5 a.m. to 2 a.m., but the last one differs by station, so check yours.", ["Metro's page", METRO_NYE], ["Free rides", METRO_FREE]]],
    sources: [["Metro New Year's Eve hours", METRO_NYE, "Dec 17"], ["Metro free rides notice, updated Dec 17", METRO_FREE, "Dec 20"]]
  };
  return { lines: [], sources: [] };
}

export function dcHolidayVenues(today = buildDay()) {
  if (today > LAST_DAY) return [];
  return venues.map(({ venue, hours, note, closed = [] }) => {
    const days = ahead(closed, today);
    return { venue, hours, note, closed: days.length ? closedText([`Dec ${days[0]}`, ...days.slice(1)]) : "" };
  });
}

export function renderDcHolidayHours(today = buildDay()) {
  if (today > LAST_DAY) return renderDcMlkHours(today);
  const eve = today <= "2026-12-24";
  const metro = dcMetroHoliday(today);
  return renderHoursBox({
    title: `Washington, DC holiday hours${today < "2026-12-19" ? ", Dec\u00a019" : ""} to Jan\u00a03`,
    first: [
      ...(today <= "2026-12-25" ? [["Christmas Day:", "every stop on this plan is closed.", ["What's open instead", "../holidays/washington-dc-christmas-with-kids.html#holiday-xmas-title"]]] : []),
      ...(eve ? [["Thu Dec 24:", "no closure posted for the museums, Zoo or Monument. Federal offices close that day, so check each page before you go. Wonderplace is closed."]] : [])
    ],
    rows: dcHolidayVenues(today),
    after: [...metro.lines, ["No passes yet?", "The Zoo adds a few the day before and the same day. The Monument adds some at 3 p.m. the day before ($1 each), and gives out free ones at its Lodge from 8:45 a.m.", ["Zoo passes", "https://nationalzoo.si.edu/passes/entry"], ["Monument tickets", "https://www.recreation.gov/ticket/facility/234635"], ["Air and Space passes", "https://airandspace.si.edu/visit/museum-dc"]]],
    notConfirmed: `${eve ? "any early closing on Dec 24, " : ""}when Air and Space releases its passes, and whether any passes are left for your day.`,
    read: "These are usual hours, read on the official pages Dec 17, 2026. Apart from Wonderplace's closed days, no stop posts separate hours for this holiday week.",
    sources: [...sources, ...metro.sources, ...(eve ? [ORDER] : [])],
    detail: "Wonderplace also closes every Monday and Tuesday. ZooLights is a separate evening event with its own tickets."
  });
}

// MLK weekend, Sat Jan 16 to Mon Jan 18, 2027 (MLK Day is a federal holiday). Shown Jan 4 to Jan 18, then gone.
// Evidence: docs/research/washington-dc-mlk-weekend-hours-2027-01-02.md (pass rules still the Dec 17 read).
const MLK_FROM = "2027-01-04";
const MLK_LAST = "2027-01-18";
export const dcMlkShown = (today) => today >= MLK_FROM && today <= MLK_LAST;
const mlkVenues = [
  { venue: "Natural History Museum", hours: "10 to 5:30", note: "No pass needed.", closed: "" },
  { venue: "American History Museum", hours: "10 to 5:30", note: "No pass needed.", closed: "" },
  { venue: "Wonderplace play area", hours: "10 to 4", note: "For ages 0 to 6, inside American History. Open Wednesday to Sunday.", closed: "Closed Mon Jan 18." },
  { venue: "Air and Space Museum", hours: "10 to 5:30", note: "Free timed pass for all ages.", closed: "" },
  { venue: "National Zoo", hours: "8 to 4", note: "Last entry at 3. Free pass for all ages.", closed: "" },
  { venue: "Washington Monument", hours: "9 to 5", note: "Last ticket time is 4. Tickets from age 2.", closed: "" }
];
const mlkSources = [
  ["Natural History visit page", "https://naturalhistory.si.edu/visit", "Jan 2"],
  ["Wonderplace page (American History hours)", "https://americanhistory.si.edu/explore/exhibitions/wonderplace", "Jan 2"],
  ["Air and Space visit page", "https://airandspace.si.edu/visit/museum-dc", "Jan 2"],
  ["National Zoo hours", "https://nationalzoo.si.edu/visit/hours", "Jan 2"],
  ["National Zoo visit page (passes)", "https://nationalzoo.si.edu/visit", "Dec 17"],
  ["National Zoo FAQs (pass release)", "https://nationalzoo.si.edu/visit/faqs", "Dec 17"],
  ["Washington Monument hours, National Park Service", "https://www.nps.gov/wamo/planyourvisit/hours.htm", "Jan 2"],
  ["Washington Monument tickets, National Park Service", "https://www.nps.gov/wamo/planyourvisit/fees.htm", "Dec 17"],
  ["Washington Monument tickets, Recreation.gov", "https://www.recreation.gov/ticket/facility/234635", "Dec 17"]
];

export function dcMlkVenues(today = buildDay()) {
  if (!dcMlkShown(today)) return [];
  return mlkVenues.map((row) => ({ ...row }));
}

export function renderDcMlkHours(today = buildDay()) {
  return renderHoursBox({
    title: "Washington, DC MLK weekend hours, Jan\u00a016 to 18",
    first: [["Sat Jan 16 to Mon Jan 18 (MLK Day):", "usual hours at every stop; none lists an MLK closure. Wonderplace is closed Monday, and the Monument's January maintenance day isn't posted yet."]],
    rows: dcMlkVenues(today),
    after: [["Book ahead:", "Air and Space and the Zoo need a free pass for everyone. No Zoo pass left? The Zoo adds a few the day before and the same day.", ["Zoo passes", "https://nationalzoo.si.edu/passes/entry"], ["Monument tickets", "https://www.recreation.gov/ticket/facility/234635"], ["Air and Space passes", "https://airandspace.si.edu/visit/museum-dc"]]],
    notConfirmed: "the Monument's maintenance closing day for January 2027 (its page still lists 2026 dates), and whether passes are left for your day.",
    read: "Hours read on the official pages Jan 2, 2027; pass rules Dec 17, 2026. No stop posts separate MLK weekend hours.",
    sources: mlkSources,
    detail: "The Smithsonian museums and the Zoo say they are open every day except Dec 25. The Monument closes July 4, Dec 25 and one maintenance day a month."
  });
}
