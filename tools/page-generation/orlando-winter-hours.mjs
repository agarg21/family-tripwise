// Holiday-week hours for the Orlando kids guide, from one dated record.
// Evidence: docs/research/las-vegas-orlando-winter-break-hours-2026-12-17.md. Passed days drop on every build;
// after Jan 3, 2027 the box goes away and the guide returns to its usual wording.
import { ahead, buildDay, closedText, renderHoursBox } from "./holiday-hours-box.mjs";

const LAST_DAY = "2027-01-03";
const EVE = ["2026-12-24", "Dec 24"];
const XMAS = ["2026-12-25", "Dec 25"];
const EVE_WEEK = ["2026-12-24", "Dec 20-24"];
const and = (days) => closedText(days).slice(7, -1);
// Closing times grouped by hour: "To 7 on Dec 20-24 and Dec 26-30. To 6 on Dec 31-Jan 3."
const until = (groups, today) => groups.map(([dates, label]) => [ahead(dates, today), label]).filter(([left]) => left.length)
  .map(([left, label]) => `${label} on ${and(left)}.`).join(" ");

const venues = [
  { venue: "Orlando Science Center", hours: "10 to 5", closed: [EVE, XMAS], notes: (today) => { const wed = ahead([["2026-12-23", "Dec 23"], ["2026-12-30", "Dec 30"]], today); return wed.length ? `Open Wednesday ${and(wed)}, when it usually closes.` : ""; } },
  { venue: "Crayola Experience", hours: "From 10", closed: [XMAS], notes: (today) => until([[[["2026-12-19", "Dec 19"], ["2026-12-23", "Dec 21-23"], ["2026-12-30", "Dec 26-30"], ["2027-01-02", "Jan 2"]], "To 8"], [[["2026-12-20", "Dec 20"], ["2026-12-31", "Dec 31"], ["2027-01-01", "Jan 1"], [LAST_DAY, "Jan 3"]], "To 6"], [[EVE], "To 4"]], today) },
  { venue: "Kennedy Space Center", hours: "From 9", closed: [XMAS], notes: (today) => `${until([[[EVE_WEEK, ["2026-12-30", "Dec 26-30"]], "To 7"], [[[LAST_DAY, "Dec 31-Jan 3"]], "To 6"], [[["2026-12-19", "Dec 19"]], "To 5"]], today)} Last entry an hour before closing.` },
  { venue: "Gatorland", hours: "10 to 5", closed: [], notes: () => "Says it is open on all holidays." },
  { venue: "SEA LIFE Orlando", hours: "Hours vary", closed: [], notes: (today) => today <= XMAS[0] ? "11 to 9 on Dec 24 and 25. Other days: check its calendar." : "Check its calendar for your day." },
  { venue: "Leu Gardens", hours: "9 to 4", closed: [XMAS], notes: () => "Last entry at 3." },
  { venue: "Winter Park boat tour", hours: "10 to 4", closed: [XMAS], notes: () => "Leaves hourly. No reservations." },
  { venue: "Wekiwa Springs", hours: "8 to sunset", closed: [], notes: () => "Open every day. Reserve online first." },
  { venue: "Lake Eola swan boats", hours: "10 to 7", closed: [["2026-12-21", "Dec 21"], ["2026-12-28", "Dec 28"]], notes: () => "Usual hours. Its page doesn't mention holidays, so check first." }
];
const sources = [
  ["Kennedy Space Center hours by date", "https://www.kennedyspacecenter.com/info/plan-your-visit/hours-of-operation/", "Dec 17"],
  ["Kennedy Space Center holiday tips", "https://www.kennedyspacecenter.com/info/plan-your-visit/holiday-information-and-tips/", "Dec 17"],
  ["Orlando Science Center calendar", "https://www.osc.org/calendar/month/", "Dec 17"],
  ["Crayola Experience hours", "https://www.crayolaexperience.com/orlando/plan-your-visit/hours", "Dec 15"],
  ["Gatorland hours", "https://www.gatorland.com/plan-your-visit/hours-and-prices/", "Dec 15"],
  ["Crayola New Year's Eve party", "https://www.crayolaexperience.com/orlando/plan-your-visit/events/detail/2026/12/31/orlando/jazzberry-jammin-new-years-eve", "Dec 16"],
  ["ICON Park holiday hours (SEA LIFE)", "https://iconparkorlando.com/holiday-hours/", "Dec 15"],
  ["Leu Gardens hours", "https://www.leugardens.org/Visit/Admission-Hours", "Dec 11"],
  ["Winter Park boat tour", "https://www.scenicboattours.com/boat-tours", "Dec 16"],
  ["Wekiwa Springs hours", "https://www.floridastateparks.org/parks-and-trails/wekiwa-springs-state-park/hours-fees", "Dec 15"],
  ["Lake Eola swan boats", "https://www.orlando.gov/Parks-the-Environment/Directory/Lake-Eola-Park/Rent-a-Swan-Boat-at-Lake-Eola", "Dec 15"]
];

// One line for the answer box at the top of the guide; gone once the dates pass.
export const orlandoHolidayGlance = (today = buildDay()) => today <= LAST_DAY ? `<p><strong>Coming by Jan\u00a03?</strong> <a href="#holiday-hours">See the holiday hours</a> first.</p>\n` : "";

export function orlandoHolidayVenues(today = buildDay()) {
  if (today > LAST_DAY) return [];
  return venues.map(({ venue, hours, closed, notes }) => ({ venue, hours, note: notes(today), closed: closedText(ahead(closed, today)) }));
}

export function renderOrlandoHolidayHours(today = buildDay()) {
  return renderHoursBox({
    title: `Orlando holiday hours, ${today < "2026-12-19" ? "Dec\u00a019 " : ""}to Jan\u00a03`,
    first: ahead([
      ["2026-12-24", ["Christmas Eve:", "pick Crayola, but leave by 4. It is \u2248\u00a0$124 plus tax for 4. The Science Center is closed."]],
      ["2026-12-25", ["Christmas Day:", "pick Gatorland (\u2248\u00a0$128 plus tax for 4; call to confirm) or, if it rains, SEA LIFE with the Orlando Eye (from \u2248\u00a0$140). Five of the places below are closed.", ["What's open Dec 24 and 25", "../holidays/orlando-christmas-with-kids.html#holiday-xmas-title"]]],
      ["2026-12-30", ["Kennedy Space Center, Dec 26 to 30:", "the bus tour needs a spot in its virtual queue. The center says it can reach capacity that week, and a dated ticket still gets you in."]],
      ["2026-12-31", ["New Year's Eve:", "pick the Science Center's countdown party, 11 am to 4 pm per local news (\u2248\u00a0$102 for 4 online), or Crayola's, noon to 4 (\u2248\u00a0$124 plus tax).", ["New Year's Eve with kids", "../holidays/orlando-christmas-with-kids.html#new-years-eve"]]],
      ["2027-01-01", ["New Year's Day:", "pick the Science Center (10 to 5) or Crayola (10 to 6)."]]
    ], today),
    rows: orlandoHolidayVenues(today),
    notConfirmed: "holiday hours at Fun Spot, the Mennello Museum and Boggy Creek airboats. Call or check their calendars first.",
    read: "Mostly the places' own pages, read Dec 11 to 17, 2026.",
    sources: today <= "2026-12-31" ? [...sources, ["The Community Paper: Science Center New Year's Eve party", "https://www.yourcommunitypaper.com/articles/tis-the-season-at-orlando-science-center/", "Dec 16"]] : sources,
    detail: "Hours can change, so check the day before. Crayola's hours page lists its dates with no year; they match this year's weekdays. Jan 2 and 3 are its usual weekend hours."
  }).replace(/(\d) (am|pm)\b/g, "$1\u00a0$2").replace(">What's open Dec 24 and 25<", ">What's open Dec\u00a024\u00a0and\u00a025<");
}
