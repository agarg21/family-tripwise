// Holiday-week hours for the Washington DC itinerary, from one dated record.
// Evidence: docs/research/washington-dc-itinerary-facts-2026-12-17.md. Passed days drop on every build;
// after Jan 3, 2027 the box goes away.
import { ahead, buildDay, closedText, renderHoursBox } from "./holiday-hours-box.mjs";

const LAST_DAY = "2027-01-03";
const XMAS = ["2026-12-25", "Dec 25"];
// Wonderplace: closed Mondays and Tuesdays all year, plus Dec 24 and 25 (museum visit page and December calendar).
const WONDERPLACE_CLOSED = [["2026-12-21", "Dec 21"], ["2026-12-22", "Dec 22"], ["2026-12-24", "Dec 24"], XMAS, ["2026-12-28", "Dec 28"], ["2026-12-29", "Dec 29"]];
const venues = [
  { venue: "Natural History Museum", hours: "10 to 5:30", closed: [XMAS], notes: [[LAST_DAY, "No pass needed."]] },
  { venue: "American History Museum", hours: "10 to 5:30", closed: [XMAS], notes: [[LAST_DAY, "No pass needed."]] },
  { venue: "Wonderplace play area, ages 0 to 6", hours: "10 to 4", closed: WONDERPLACE_CLOSED, notes: [[LAST_DAY, "Inside American History. Open Wednesday to Sunday."]] },
  { venue: "Air and Space Museum", hours: "10 to 5:30", closed: [XMAS], notes: [[LAST_DAY, "Free timed pass for everyone, babies too."]] },
  { venue: "National Zoo", hours: "8 to 4", closed: [XMAS], notes: [[LAST_DAY, "Last entry at 3. Free pass for everyone, babies too."]] },
  { venue: "Washington Monument", hours: "9 to 5", closed: [XMAS], notes: [[LAST_DAY, "Last ticket time is 4. Tickets from age 2."]] }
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

export function dcHolidayVenues(today = buildDay()) {
  if (today > LAST_DAY) return [];
  return venues.map(({ venue, hours, closed, notes }) => ({ venue, hours, note: ahead(notes, today).join(" "), closed: closedText(ahead(closed, today)) }));
}

export function renderDcHolidayHours(today = buildDay()) {
  const eve = today <= "2026-12-24";
  return renderHoursBox({
    title: `Washington, DC holiday hours, ${today < "2026-12-19" ? "Dec\u00a019 " : ""}to Jan\u00a03`,
    tips: [
      ...(eve ? [["Thu Dec 24:", "the museums, Zoo and Monument don't list it as a closed day, but federal offices close by a new order. Check their pages before you go. Wonderplace is closed."]] : []),
      ["No passes yet?", "The Zoo adds a few the day before and the same day. The Monument adds some at 3 p.m. the day before ($1 each), or line up for free ones at its Lodge from 8:45 a.m."]
    ],
    lead: today <= "2026-12-25" ? ["Christmas Day:", "every stop on this plan is closed.", "See what's open Dec 24 and 25", "../holidays/washington-dc-christmas-with-kids.html#holiday-xmas-title"] : undefined,
    rows: dcHolidayVenues(today),
    notConfirmed: `${eve ? "any early closing on Dec 24, " : ""}when Air and Space releases its passes, and whether any passes are left for your day.`,
    read: "Official pages read Dec 17, 2026.",
    sources: eve ? [...sources, ORDER] : sources,
    detail: "These are each place's usual hours and its posted closed days; none posts separate hours for this holiday week. Wonderplace also closes every Monday and Tuesday. ZooLights is a separate evening event with its own tickets."
  });
}
