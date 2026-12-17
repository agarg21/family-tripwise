// Holiday-week hours for the Boston itinerary, from one dated record.
// Evidence: docs/research/san-antonio-boston-winter-break-hours-2026-12-17.md. Passed days drop on every build;
// after Jan 3, 2027 the box goes away.
import { ahead, buildDay, closedText, renderHoursBox } from "./holiday-hours-box.mjs";

const LAST_DAY = "2027-01-03";
const XMAS = ["2026-12-25", "Dec 25"];
const NEW_YEAR = ["2027-01-01", "Jan 1"];
const venues = [
  { venue: "Museum of Science", hours: "9 to 5", closed: [XMAS], notes: [["2026-12-24", "Closes at 2 on Dec 24."]] },
  { venue: "New England Aquarium", hours: (today) => today <= "2026-12-25" ? "9 to 5" : "9 to 6", closed: [XMAS], notes: [["2026-12-20", "To 6 on weekends."], ["2026-12-24", "Closes at 3 on Dec 24 (last entry about 1:40)."], ["2026-12-25", "Open 9 to 6 daily Dec 26 to Jan 3."]] },
  { venue: "Boston Children's Museum", hours: "9 to 4", closed: [["2026-12-22", "Tue Dec 22"], ["2026-12-29", "Tue Dec 29"]], notes: [["2027-01-02", "Opens at 10 on Jan 2."]] },
  { venue: "USS Constitution Museum", hours: "10 to 5", closed: [XMAS, NEW_YEAR], notes: [["2026-12-24", "Closes at 2 on Dec 24."]] },
  { venue: "USS Constitution ship", hours: "10 to 4", closed: [["2026-12-21", "Dec 21"], ["2026-12-22", "Dec 22"], XMAS, ["2026-12-28", "Dec 28"], ["2026-12-29", "Dec 29"], NEW_YEAR], notes: [[LAST_DAY, "Open Wednesday to Sunday."]] }
];
const sources = [
  ["Museum of Science hours", "https://www.mos.org/visit/hours", "Dec 15"],
  ["New England Aquarium visit page", "https://www.neaq.org/visit/", "Dec 17"],
  ["Boston Children's Museum tickets and hours", "https://bostonchildrensmuseum.org/ticketing/", "Dec 17"],
  ["USS Constitution hours", "https://ussconstitutionmuseum.org/hours-admission/", "Dec 17"]
];

export function bostonHolidayVenues(today = buildDay()) {
  if (today > LAST_DAY) return [];
  return venues.map(({ venue, hours, closed, notes = [] }) => ({ venue, hours: typeof hours === "function" ? hours(today) : hours, note: ahead(notes, today).join(" "), closed: closedText(ahead(closed, today)) }));
}

export function renderBostonHolidayHours(today = buildDay()) {
  const unclear = ahead([["2026-12-24", "Dec 24"], XMAS, ["2026-12-31", "Dec 31"], NEW_YEAR], today);
  return renderHoursBox({
    title: `Boston holiday hours, ${today < "2026-12-19" ? "Dec\u00a019 " : ""}to Jan\u00a03`,
    tips: today <= "2026-12-29" ? [[today <= "2026-12-22" ? "Tue Dec 22 and Tue Dec 29:" : "Tue Dec 29:", "pick the Museum of Science or the Aquarium. The Children's Museum and the ship are closed."]] : [],
    lead: today <= "2026-12-25" ? ["Christmas Day:", "the Museum of Science, the Aquarium, the ship and its museum all close. The Children's Museum hasn't posted its hours, so don't count on it.", "What's open Dec 24 and 25", "../holidays/boston-christmas-with-kids.html#holiday-xmas-title"] : undefined,
    rows: bostonHolidayVenues(today),
    notConfirmed: unclear.length ? `the Children's Museum's hours on ${closedText(unclear).slice(7, -1)}${today <= "2026-12-24" ? ", and whether the ship closes early on Dec 24" : ""}. The Children's Museum's own holiday list is from an earlier year, so check its ticket calendar.` : "any last-minute changes. Check each page first.",
    read: "Official pages read Dec 15 to 17, 2026.",
    sources,
    detail: "The Aquarium's holiday hours match this year's weekdays. The Museum of Science and the USS Constitution post closed holidays and early closings with no year. The Aquarium's last entry is 1 hour 20 minutes before closing (its FAQ, read Dec 5). Tuesday and Monday closings come from each place's usual week."
  });
}
