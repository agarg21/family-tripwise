// Holiday-week hours for the Chicago guides (things to do, itinerary, teens), from one dated record.
// Evidence: docs/research/chicago-winter-break-hours-2026-12-17.md. Passed days drop on every build;
// after Jan 3, 2027 the MLK weekend box (Jan 4 to 18) takes over on the kids guide and itinerary; gone from Jan 19.
import { ahead, buildDay, closedText, renderHoursBox } from "./holiday-hours-box.mjs";

export { buildDay };
const LAST_DAY = "2027-01-03";

// The Children's Museum is closed on Tuesdays except in its winter weeks: Dec 22 and 29 are open.
const openTuesdays = (today) => today <= "2026-12-22" ? "Dec 22 and 29" : today <= "2026-12-29" ? "Dec 29" : "";

export function chicagoHolidayWording(today = buildDay()) {
  const tuesdays = openTuesdays(today);
  const zoo = today <= LAST_DAY ? " Zoo gates close 3:30 p.m. through Jan 3." : "";
  return {
    catch: tuesdays
      ? `Children's Museum: usually closed Tuesdays, but open ${tuesdays}. Art Institute: closed Tuesdays, Christmas and New Year's Day.${zoo}`
      : `Children's Museum and Art Institute: closed Tuesdays. The Art Institute also closes Thanksgiving, Christmas and New Year's Day.${zoo}`,
    fact: tuesdays ? `Usually closed Tuesdays, but open ${tuesdays}; holiday hours above read December 17, 2026.` : "Closed Tuesdays.",
    firstStop: tuesdays ? `usually closed Tuesdays, but open ${tuesdays}; check entry times). On any other Tuesday,` : "closed Tuesdays; check entry times). On a Tuesday,",
    row: today <= LAST_DAY
      ? "usually Mon, Wed, Thu 10-2, Fri-Sun 10-5, closed Tuesday (read Dec 11); different hours Dec 21 to Jan 3, see holiday hours above"
      : "closed Tuesday; Mon, Wed, Thu 10-2, Fri-Sun 10-5 (read Dec 11)",
    glance: tuesdays ? `usually closed Tuesday, open ${tuesdays}` : "closed Tuesday"
  };
}

// Each row: label, the venues open that day as [name, hours], and what is closed. Shown in date order.
const MUSEUM = "Children's Museum";
const PIER = "Navy Pier, its building, lists 11; check first";
const regularDays = [["2026-12-21", "2026-12-23", "Dec 21 to 23"], ["2026-12-26", "2026-12-30", "Dec 26 to 30"], ["2027-01-02", "2027-01-03", "Jan 2 and 3"]];
const days = [
  { from: "2026-12-24", label: "Christmas Eve, Thu Dec 24", open: [[MUSEUM, "10 to 2", PIER], ["Griffin science museum", "9:30 to 4"], ["Lincoln Park Zoo", "10 to 3:30"]] },
  { from: "2026-12-25", label: "Christmas Day, Fri Dec 25", open: [["Lincoln Park Zoo", "10 to 3:30", "free, open every day of the year"]], closed: "Closed: Children's Museum, Griffin, Field, Adler and Art Institute." },
  { from: "2026-12-31", label: "New Year's Eve, Thu Dec 31", open: [[MUSEUM, "10 to 2", PIER], ["Griffin science museum", "9:30 to 4"], ["Lincoln Park Zoo", "10 to 3:30"]] },
  { from: "2027-01-01", label: "New Year's Day, Fri Jan 1", open: [[MUSEUM, "noon to 5"], ["Griffin science museum", "11 to 5:30"], ["Lincoln Park Zoo", "10 to 3:30"]], closed: "Closed: Art Institute." }
];
const sources = [
  ["Children's Museum winter hours", "https://www.chicagochildrensmuseum.org/winter-weeks-of-play", "Dec 17"],
  ["Griffin MSI hours", "https://www.griffinmsi.org/hours", "Dec 15"],
  ["Lincoln Park Zoo hours", "https://www.lpzoo.org/visit/hours-location/", "Nov 2"],
  ["Art Institute FAQs", "https://www.artic.edu/faqs", "Nov 8"],
  ["Field Museum", "https://www.fieldmuseum.org/", "Nov 8"],
  ["Adler Planetarium", "https://www.adlerplanetarium.org/plan-your-visit/", "Dec 17"],
  ["Navy Pier hours", "https://navypier.org/plan-your-visit/hours-and-admission/", "Dec 15"],
  ["Garfield Park Conservatory", "https://garfieldconservatory.org/visit/", "Dec 15"],
  ["Shedd calendar", "https://www.sheddaquarium.org/calendar", "Dec 17"]
];

export function holidayDays(today = buildDay()) {
  const regular = regularDays.filter(([, until]) => today <= until);
  const tuesdays = openTuesdays(today);
  return [
    ...(regular.length ? [{
      from: regular[0][0],
      label: regular.map(([, , label]) => label).join(", "),
      open: [[MUSEUM, "10 to 5", tuesdays ? `Tuesday ${tuesdays} too` : ""], ["Griffin science museum", "9:30 to 5:30"], ["Field Museum", "9 to 5"], ["Lincoln Park Zoo", "10 to 3:30", "free"]],
      ...(tuesdays ? { closed: "Closed Tuesdays: Art Institute and Garfield Park Conservatory." } : {})
    }] : []),
    ...days.filter((day) => today <= day.from)
  ].sort((a, b) => a.from.localeCompare(b.from));
}

export function renderChicagoHolidayHours(today = buildDay()) {
  if (today > LAST_DAY) return renderChicagoMlkHours(today);
  const later = [["2026-12-24", "Christmas Eve"], ["2026-12-31", "New Year's Eve"], ["2027-01-01", "New Year's Day"]].filter(([day]) => today <= day).map(([, label]) => label);
  const special = later.length > 1 ? `${later.slice(0, -1).join(", ")} or ${later.at(-1)}` : later[0];
  return renderHoursBox({
    title: "Holiday hours: what's open in Chicago",
    rows: holidayDays(today),
    notConfirmed: `Shedd's holiday hours${special ? `, and Field and Adler hours on ${special}` : ""}. Check their pages first.`,
    read: "From official pages read November 2 to December 17, 2026.",
    sources,
    detail: "Shedd's calendar says 9 to 5 but shows no dates. Garfield Park posts no holiday hours."
  });
}

// MLK weekend, Sat Jan 16 to Mon Jan 18, 2027. Shown Jan 4 to Jan 18, then gone.
// Evidence: docs/research/chicago-mlk-weekend-hours-2027-01-02.md (official pages, stored copies of Jan 1 and 2).
const MLK_FROM = "2027-01-04";
const MLK_LAST = "2027-01-18";
export const chicagoMlkShown = (today) => today >= MLK_FROM && today <= MLK_LAST;
const mlkVenues = [
  { venue: "Children's Museum", hours: "Sat\u2013Sun 10 to 5", note: "Mondays usually 10 to 2; no 2027 MLK Day hours posted. Closed Tuesdays.", closed: "" },
  { venue: "Griffin science museum", hours: "9:30 to 4", note: "Daily from Jan 4. The Coal Mine is closed until spring.", closed: "" },
  { venue: "Field Museum", hours: "9 to 5", note: "Daily, last entry 4.", closed: "" },
  { venue: "Shedd Aquarium", hours: "9 to 5", note: "Days not listed; MLK Day hours not posted.", closed: "" },
  { venue: "Lincoln Park Zoo", hours: "10 to 5", note: "Free, open every day; buildings close 4:30.", closed: "" }
];
const mlkSources = [
  ["Children's Museum hours", "https://www.chicagochildrensmuseum.org/hours-tickets-and-faq", "Jan 1"],
  ["Children's Museum MLK Day 2026 page", "https://www.chicagochildrensmuseum.org/mlk-day-celebration", "Jan 2"],
  ["Griffin MSI hours", "https://www.griffinmsi.org/hours", "Jan 1"],
  ["Field Museum", "https://www.fieldmuseum.org/", "Jan 1"],
  ["Shedd plan a visit", "https://www.sheddaquarium.org/plan-a-visit/", "Jan 2"],
  ["Lincoln Park Zoo hours", "https://www.lpzoo.org/visit/hours-location/", "Jan 2"]
];

export function chicagoMlkVenues(today = buildDay()) {
  if (!chicagoMlkShown(today)) return [];
  return mlkVenues.map((row) => ({ ...row }));
}

export function renderChicagoMlkHours(today = buildDay()) {
  return renderHoursBox({
    title: "Chicago MLK weekend hours, Jan\u00a016 to 18",
    first: [["Mon Jan 18 (MLK Day):", "the Griffin museum, the Field and Lincoln Park Zoo list daily hours. The Children's Museum hasn't posted MLK Day hours, so go Sat or Sun, or check first."]],
    rows: chicagoMlkVenues(today),
    notConfirmed: "the Children's Museum's and Shedd's hours on Mon Jan 18. Check their pages first.",
    read: "Official pages read Jan 1 and 2, 2027.",
    sources: mlkSources,
    detail: "No stop lists an MLK Day closure. The Children's Museum listed 10 to 5 for MLK Day 2026 (Jan 19, its event page); it lists no 2027 event. Shedd's page says 9 to 5 with no days. The zoo page lists gates 10 to 5 \"starting January 4\" with no year; its page was updated Dec 28, 2026."
  });
}

// Teens guide: its own venues, by venue. Evidence: docs/research/chicago-teens-winter-2026-12-17.md.
const XMAS = ["2026-12-25", "Dec 25"];
const NEW_YEAR = ["2027-01-01", "Jan 1"];
const teenVenues = [
  { venue: "Griffin science museum", hours: "9:30 to 5:30", closed: [XMAS], notes: (today) => ahead([["2026-12-24", "Dec 24: to 4."], ["2026-12-31", "Dec 31: to 4."], ["2027-01-01", "Jan 1: 11 to 5:30."]], today).join(" ") },
  { venue: "Skating ribbon", hours: "8 am to 10 pm", closed: [], notes: (today) => ["Five 2-hour sessions, the last at 8 pm.", ...ahead([["2026-12-25", `${today <= "2026-12-24" ? "Dec 24 and 25" : "Dec 25"}: last session 2 pm.`], ["2026-12-31", "Dec 31: last session 5 pm."]], today)].join(" ") },
  { venue: "Art Institute", hours: "11 to 5", closed: [["2026-12-22", "Dec 22"], XMAS, ["2026-12-29", "Dec 29"], NEW_YEAR], notes: () => "Thursdays to 8." },
  { venue: "Flyover at Navy Pier", hours: "11 to 8", closed: [XMAS], notes: (today) => `Fridays and Saturdays to 10.${today <= "2026-12-31" ? " Dec 31: last show 10 pm." : ""}` }
];
const teenSources = [
  ["Griffin MSI hours", "https://www.griffinmsi.org/hours", "Dec 15"],
  ["Skating ribbon sessions", "https://www.maggiedaleypark.com/things-to-do-see/ice-skating-ribbon", "Dec 17"],
  ["Art Institute closed days", "https://www.artic.edu/faqs", "Nov 8"],
  ["Flyover at Navy Pier", "https://navypier.org/pier-locations/flyover/", "Dec 17"],
  ["360 CHICAGO hours", "https://360chicago.com/hours-pricing", "Dec 17"]
];

export function chicagoTeenHolidayVenues(today = buildDay()) {
  if (today > LAST_DAY) return [];
  return teenVenues.map(({ venue, hours, closed, notes }) => ({ venue, hours, note: notes(today), closed: closedText(ahead(closed, today)) }));
}

export function renderChicagoTeenHolidayHours(today = buildDay()) {
  const unclear = ahead([["2026-12-24", "Dec 24"], ["2026-12-31", "Dec 31"]], today);
  const holidays = ahead([["2026-12-24", "Dec 24"], XMAS, ["2026-12-31", "Dec 31"], NEW_YEAR], today);
  const skating = today <= NEW_YEAR[0] ? "skating sessions on Jan 1, " : "";
  const and = (days) => closedText(days).slice(7, -1);
  return renderHoursBox({
    title: `Chicago holiday hours, ${today < "2026-12-19" ? "Dec\u00a019 " : ""}to Jan\u00a03`,
    first: ahead([
      ["2026-12-25", ["Christmas Day:", "the museums and Flyover are closed. Pick skating, ≈\u00a0$84 for 4 with rental skates. Book ahead: sessions start at 8, 11 and 2.", ["What's open Dec 24 and 25", "../holidays/chicago-christmas-with-kids.html#holiday-xmas-title"]]],
      ["2026-12-29", ["Tue Dec 29:", "the Art Institute is closed. Pick the Griffin museum, or 360 CHICAGO if the sky is clear."]]
    ], today),
    rows: chicagoTeenHolidayVenues(today),
    notConfirmed: `${skating}${unclear.length ? `Art Institute hours on ${and(unclear)}, and ` : ""}${holidays.length ? `360 CHICAGO and boat tours on ${and(holidays)}` : "boat tour times"}. Check their pages first.`,
    read: "From official pages read November 8 to December 17, 2026.",
    sources: teenSources,
    detail: `The skating page lists sessions at 8, 11, 2, 5 and 8 for December 11 to January 3 and does not name January 1. The Art Institute's hours come from an undated copy of its visit page; the first hour, 10 to 11, is for members. 360 CHICAGO lists 9 am to 11 pm daily and posts no holiday hours.`
  }).replace(/(\d) (am|pm)\b/g, "$1\u00a0$2").replace(">What's open Dec 24 and 25<", ">What's open Dec\u00a024\u00a0and\u00a025<");
}
