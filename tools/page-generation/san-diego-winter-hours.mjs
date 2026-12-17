// Holiday-week hours for three San Diego guides (kids, toddlers, itinerary), from one dated record.
// Evidence: docs/research/san-diego-winter-break-hours-2026-12-17.md. Passed days drop on every build;
// after Jan 3, 2027 the box goes away and the guides return to their usual wording.
import { buildDay, renderHoursBox } from "./holiday-hours-box.mjs";

const LAST_DAY = "2027-01-03";

// The New Children's Museum is closed Tuesdays, but its calendar shows it open Dec 22 and closed Dec 24, 25 and 29.
export function sanDiegoHolidayWording(today = buildDay()) {
  const tuesday = today <= "2026-12-22" ? " except Dec 22" : "";
  const also = today <= "2026-12-24" ? "; also closed Dec 24 and 25" : today === "2026-12-25" ? "; also closed Dec 25" : "";
  const season = today <= LAST_DAY;
  return {
    museum: `closed Tuesdays${tuesday}${also}`,
    zoo: season
      ? "When we read it, the zoo's page had no hours posted after December 17, 2026. Its Jungle Bells page lists lights until 8 p.m. from December 19 to January 3, except December 24. Check the opening time for your day."
      : "Hours change by season, so check the hours for your day."
  };
}

// Closed days still ahead, as [date, label].
const ahead = (dates, today) => dates.filter(([day]) => today <= day).map(([, label]) => label);
const list = (items) => items.length < 2 ? items.join("") : `${items.slice(0, -1).join(", ")} and ${items.at(-1)}`;
const XMAS = ["2026-12-25", "Dec 25"];
const venues = [
  { venue: "New Children's Museum", hours: "9 to 4", closed: [["2026-12-24", "Dec 24"], XMAS, ["2026-12-29", "Tue Dec 29"]], note: ["2026-12-22", "Usually closed Tuesdays, but open Dec 22."] },
  { venue: "Fleet Science Center and Natural History Museum", hours: "10 to 5", closed: [XMAS] },
  { venue: "Birch Aquarium", hours: "from 9", closed: [XMAS, ["2027-01-01", "Jan 1"]], note: [LAST_DAY, "Closing time varies."] },
  { venue: "San Diego Zoo", hours: "to 8", closed: [], note: ["2026-12-24", "Holiday lights until 8 p.m. On Dec 24: no lights, Santa noon to 4, closing time not posted."], after: "Holiday lights until 8 p.m." },
  { venue: "LEGOLAND", hours: "10 to 7", closed: [], note: [LAST_DAY, "To 6 on Jan 3."] }
];
const sources = [
  ["New Children's Museum calendar", "https://thinkplaycreate.org/calendar/", "Dec 17"],
  ["New Children's Museum hours", "https://thinkplaycreate.org/visit/", "Dec 17"],
  ["Fleet Science Center hours", "https://www.fleetscience.org/hours-admission", "Dec 17"],
  ["Natural History Museum hours", "https://www.sdnhm.org/visit/", "Dec 17"],
  ["Birch Aquarium hours", "https://aquarium.ucsd.edu/plan-your-visit", "Dec 17"],
  ["San Diego Zoo Jungle Bells", "https://zoo.sandiegozoo.org/jungle-bells", "Dec 14"],
  ["LEGOLAND Christmas hours", "https://www.legoland.com/california/our-company/blog/legoland-christmas-bricktacular-guide/", "Dec 14"]
];

export function sanDiegoHolidayVenues(today = buildDay()) {
  if (today > LAST_DAY) return [];
  return venues.map(({ venue, hours, closed, note, after }) => {
    const days = ahead(closed, today);
    return { venue, hours, note: note && today <= note[0] ? note[1] : after || "", closed: days.length ? `Closed ${list(days)}.` : "" };
  });
}

export function renderSanDiegoHolidayHours(today = buildDay()) {
  const early = ahead([["2026-12-24", "Dec 24"], ["2026-12-31", "Dec 31"]], today);
  return renderHoursBox({
    title: `San Diego holiday hours, ${today < "2026-12-19" ? "Dec\u00a019 " : ""}to Jan\u00a03`,
    lead: today <= "2026-12-25" ? ["Open Christmas Day:", "the zoo and LEGOLAND (its schedule covers the day without naming it, so confirm). These museums and the aquarium close.", "More that's open Dec 24 and 25", "../holidays/san-diego-christmas-with-kids.html#holiday-xmas-title"] : undefined,
    rows: sanDiegoHolidayVenues(today),
    notConfirmed: `the zoo's opening time, ${early.length ? `SeaWorld's daily hours and any early closing on ${list(early)}` : "and SeaWorld's daily hours"}. Check their pages first.`,
    read: "Official pages read Dec 14 to 17, 2026.",
    sources,
    detail: "Fleet, the Natural History Museum and Birch post their usual daily hours and their closed holidays, with no year. LEGOLAND's table covers Dec 19 to Jan 3 without naming Christmas."
  });
}
