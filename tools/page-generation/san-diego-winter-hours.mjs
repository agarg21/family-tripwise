// Holiday-week hours for three San Diego guides (kids, toddlers, itinerary), from one dated record.
// Evidence: docs/research/san-diego-winter-break-hours-2026-12-17.md; zoo hours docs/research/sd-zoo-chicago-lights-hours-2026-12-21.md and docs/research/sd-zoo-hours-reread-2026-12-28.md. Passed days drop on every build;
// after Jan 3, 2027 the box goes away and the guides return to their usual wording.
import { buildDay, renderHoursBox } from "./holiday-hours-box.mjs";

const LAST_DAY = "2027-01-03";
// The zoo posts its hours a few days at a time: 9 to 8 for Dec 18 to 23, nothing after (read Dec 21);
// read again Dec 27 ET (stored copy Dec 28 03:33 UTC): 9 to 8 for Dec 25 to Jan 3, nothing for Dec 24.
const ZOO_POSTED_TO = "2026-12-23";
const ZOO_NEXT_FROM = "2026-12-25";

// The New Children's Museum is closed Tuesdays, but its calendar shows it open Dec 22 and closed Dec 24, 25 and 29.
export function sanDiegoHolidayWording(today = buildDay()) {
  const tuesday = today <= "2026-12-22" ? " except Dec 22" : "";
  const also = today <= "2026-12-24" ? "; also closed Dec 24 and 25" : today === "2026-12-25" ? "; also closed Dec 25" : "";
  const season = today <= LAST_DAY;
  return {
    museum: `closed Tuesdays${tuesday}${also}`,
    zoo: season && today >= ZOO_NEXT_FROM
      ? "Open 9 a.m. to 8 p.m. through January 3, 2027, per the zoo's page when we read it on December 27. Its Jungle Bells lights run until 8 p.m. through January 3."
      : season
      ? `${today <= ZOO_POSTED_TO ? "Open 9 a.m. to 8 p.m. through December 23, 2026. The zoo's page had no hours for later days" : "The zoo's page had no hours for days after December 23, 2026"} when we read it. Its Jungle Bells page lists lights until 8 p.m. through January 3, except December 24. Check the opening time for ${today <= ZOO_POSTED_TO ? "those days" : "your day"}.`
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
  { venue: "San Diego Zoo", hours: (today) => today <= ZOO_POSTED_TO ? "9 to 8, to Dec\u00a023" : today === "2026-12-24" ? "check hours" : "9 to 8", closed: [], early: "No later hours posted when we read it Dec 21. Holiday lights 5 to 8 p.m. to Jan 3, not Dec 24 (Santa noon to 4).", note: ["2026-12-24", "Holiday lights 5 to 8 p.m. On Dec 24: no lights, Santa noon to 4, hours not posted."], after: "Holiday lights 5 to 8 p.m." },
  { venue: "LEGOLAND", hours: "10 to 7", closed: [], note: [LAST_DAY, "To 6 on Jan 3."] }
];
const sources = [
  ["New Children's Museum calendar", "https://thinkplaycreate.org/calendar/", "Dec 17"],
  ["New Children's Museum hours", "https://thinkplaycreate.org/visit/", "Dec 17"],
  ["Fleet Science Center hours", "https://www.fleetscience.org/hours-admission", "Dec 17"],
  ["Natural History Museum hours", "https://www.sdnhm.org/visit/", "Dec 17"],
  ["Birch Aquarium hours", "https://aquarium.ucsd.edu/plan-your-visit", "Dec 17"],
  ["San Diego Zoo hours", "https://zoo.sandiegozoo.org/plan-your-visit", "Dec 27"],
  ["San Diego Zoo Jungle Bells", "https://zoo.sandiegozoo.org/jungle-bells", "Dec 21"],
  ["LEGOLAND Christmas hours", "https://www.legoland.com/california/our-company/blog/legoland-christmas-bricktacular-guide/", "Dec 14"]
];

export function sanDiegoHolidayVenues(today = buildDay()) {
  if (today > LAST_DAY) return [];
  return venues.map(({ venue, hours, closed, note, after, early }) => {
    const days = ahead(closed, today);
    return { venue, hours: typeof hours === "function" ? hours(today) : hours, note: early && today <= ZOO_POSTED_TO ? early : note && today <= note[0] ? note[1] : after || "", closed: days.length ? `Closed ${list(days)}.` : "" };
  });
}

export function renderSanDiegoHolidayHours(today = buildDay()) {
  const early = ahead([["2026-12-24", "Dec 24"], ["2026-12-31", "Dec 31"]], today);
  return renderHoursBox({
    title: `San Diego holiday hours, ${today < "2026-12-19" ? "Dec\u00a019 " : ""}to Jan\u00a03`,
    lead: today <= "2026-12-25" ? ["Open Christmas Day:", "the zoo and LEGOLAND (its schedule covers the day without naming it, so confirm). These museums and the aquarium close.", "More that's open Dec 24 and 25", "../holidays/san-diego-christmas-with-kids.html#holiday-xmas-title"] : undefined,
    rows: sanDiegoHolidayVenues(today),
    notConfirmed: today >= ZOO_NEXT_FROM
      ? (early.length ? `SeaWorld's daily hours, and any early closing at the museums or aquarium on ${list(early)}. Check their pages first.` : "SeaWorld's daily hours. Check its page first.")
      : `the zoo's ${today <= ZOO_POSTED_TO ? "hours after Dec 23" : "hours"}, ${early.length ? `SeaWorld's daily hours and any early closing on ${list(early)}` : "and SeaWorld's daily hours"}. Check their pages first.`,
    read: today >= ZOO_NEXT_FROM ? "Official pages read Dec 14 to 27, 2026." : "Official pages read Dec 14 to 21, 2026.",
    sources,
    detail: "Fleet, the Natural History Museum and Birch post their usual daily hours and their closed holidays, with no year. LEGOLAND's table covers Dec 19 to Jan 3 without naming Christmas."
  });
}
