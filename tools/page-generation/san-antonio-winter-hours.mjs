// Holiday-week hours for two San Antonio guides (kids, itinerary), from one dated record.
// Evidence: docs/research/san-antonio-boston-winter-break-hours-2026-12-17.md. Passed days drop on every build;
// after Jan 3, 2027 the box goes away and the guides return to their usual wording.
import { ahead, buildDay, closedText, renderHoursBox } from "./holiday-hours-box.mjs";

const LAST_DAY = "2027-01-03";
const XMAS = ["2026-12-25", "Dec 25"];
const NEW_YEAR = ["2027-01-01", "Jan 1"];
const DOSEUM_HOLIDAYS = [["2026-12-24", "Dec 24"], XMAS, ["2026-12-31", "Dec 31"]];
// The Witte's closure notice (Dec 22-25) shows no year, so it is always worded as a notice to confirm.
const witteNotice = (today) => today <= "2026-12-25";

export function sanAntonioHolidayWording(today = buildDay()) {
  const days = ahead(DOSEUM_HOLIDAYS, today);
  const closed = days.length ? `closed Dec ${days.length < 2 ? days[0].slice(4) : `${days.slice(0, -1).map((day) => day.slice(4)).join(", ")} and ${days.at(-1).slice(4)}`}` : "";
  return {
    doseumAlso: closed ? ` It's also ${closed}.` : "",
    doseumTable: closed ? `closed Tuesdays; also ${closed}` : "closed Tuesdays",
    backup: witteNotice(today)
      ? "If that doesn't work, use the zoo or Witte (check their hours). The Witte is closed Dec 24 and 25 and may close Dec 22 and 23, so see the holiday hours near the top."
      : "If that doesn't work, use the zoo or Witte (check their hours).",
    witteTable: `closed Thanksgiving, Christmas Eve, Christmas Day and New Year's Day${witteNotice(today) ? "; its site also says closed Dec 22 to 25, with no year, so confirm" : ""}`
  };
}

const venues = [
  { venue: "The DoSeum", hours: "9 to 5", closed: [["2026-12-22", "Tue Dec 22"], ["2026-12-24", "Dec 24"], XMAS, ["2026-12-29", "Tue Dec 29"], ["2026-12-31", "Dec 31"]], notes: [["2026-12-23", "Closes at 4 on Dec 23."], [LAST_DAY, "Sundays from noon."]] },
  { venue: "Witte Museum", hours: "10 to 5", closed: [["2026-12-24", "Dec 24"], XMAS, NEW_YEAR], notes: [[LAST_DAY, "Tuesdays to 6, Sundays from noon."]], maybe: ["2026-12-23", (today) => `May also close ${today <= "2026-12-22" ? "Dec 22 and 23" : "today, Dec 23"}: its notice shows no year, so call first.`] },
  { venue: "The Alamo", hours: "9 to 5:30", closed: [XMAS] },
  { venue: "San Antonio Missions", hours: "9 to 5", closed: [XMAS, NEW_YEAR] },
  { venue: "San Antonio Botanical Garden", hours: "9 to 4", closed: [XMAS, NEW_YEAR] },
  { venue: "San Antonio Zoo", hours: "hours vary", closed: [], notes: [["2026-12-25", "Open 11 to 9 on Dec 25."], [LAST_DAY, "Holiday lights daily to Jan 3."]] }
];
const sources = [
  ["The DoSeum hours and 2026 closures", "https://www.thedoseum.org/hours-directions", "Dec 17"],
  ["Witte Museum plan your visit", "https://www.wittemuseum.org/plan-your-visit/", "Dec 17"],
  ["The Alamo FAQs", "https://www.thealamo.org/faqs", "Dec 17"],
  ["San Antonio Missions hours", "https://www.nps.gov/saan/planyourvisit/hours.htm", "Dec 17"],
  ["Botanical Garden plan your visit", "https://sabgtx.org/plan-your-visit/", "Dec 17"],
  ["San Antonio Zoo Lights", "https://sazoo.org/zoolights-2-2/", "Dec 15"],
  ["San Antonio Zoo, Dec 25 Locals Day", "https://sazoo.org/sitewrench-calendar/san-antonio-zoo/?swwpc_calendar_id=839&swwpc_event_id=6531902&swwpc_event_date=2026-12-25", "Dec 15"]
];

export function sanAntonioHolidayVenues(today = buildDay()) {
  if (today > LAST_DAY) return [];
  return venues.map(({ venue, hours, closed, notes = [], maybe }) => ({ venue, hours, note: ahead(notes, today).join(" "), closed: [closedText(ahead(closed, today)), maybe && today <= maybe[0] ? maybe[1](today) : ""].filter(Boolean).join(" ") }));
}

export function renderSanAntonioHolidayHours(today = buildDay()) {
  const early = ahead([["2026-12-24", "Dec 24"], ["2026-12-31", "Dec 31"]], today);
  return renderHoursBox({
    title: `San Antonio holiday hours, ${today < "2026-12-19" ? "Dec\u00a019 " : ""}to Jan\u00a03`,
    tips: ahead([
      ["2026-12-22", ["Tue Dec 22:", "pick the Alamo, or the zoo (check its hours). The DoSeum is closed, and the Witte may be too."]],
      ["2026-12-24", ["Thu Dec 24:", "pick the Alamo, the missions or the Botanical Garden, and go early: we couldn't confirm closing times. The DoSeum and the Witte are closed."]]
    ], today),
    lead: today <= "2026-12-25" ? ["Open Christmas Day:", "the zoo, 11 to 9, $8 a person online for Bexar County residents, regular prices for others. The museums, the Alamo and the missions close.", "More that's open Dec 24 and 25", "../holidays/san-antonio-christmas-with-kids.html#holiday-xmas-title"] : undefined,
    rows: sanAntonioHolidayVenues(today),
    notConfirmed: `${today <= "2027-01-01" ? "whether The DoSeum opens Jan 1 (it has posted no 2027 dates), " : ""}the zoo's daily hours${early.length ? "," : " and"} Six Flags and SeaWorld hours${early.length ? `, and any early closing on ${early.join(" and ")} not shown here` : ""}. Check their pages first.`,
    read: "Official pages read Dec 15 to 17, 2026.",
    sources,
    detail: "The DoSeum lists its 2026 closures by date. The Witte, the Alamo, the missions and the Botanical Garden post usual hours and closed holidays, with no year."
  });
}
