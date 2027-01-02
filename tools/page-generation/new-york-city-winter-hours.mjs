// Holiday-week hours for the two New York City kids guides (things to do, itinerary), from one dated record.
// Evidence: docs/research/new-york-city-winter-break-hours-2026-12-17.md. Passed days drop on every build;
// after Jan 3, 2027 the box goes away and the guides return to their usual wording.
import { ahead, buildDay, closedText, renderHoursBox } from "./holiday-hours-box.mjs";

const LAST_DAY = "2027-01-03";
const XMAS = ["2026-12-25", "Dec 25"];
const NEW_YEAR = ["2027-01-01", "Jan 1"];
const MONDAYS = [["2026-12-21", "Dec 21"], ["2026-12-28", "Dec 28"]];
const join = (days) => closedText(days).slice(7, -1);

// Bronx Zoo Holiday Lights nights from Dec 19 (zoo FAQ): daytime entry ends at noon on each of them.
const LIGHTS = [["2026-12-23", "Dec 19-23"], ["2026-12-31", "Dec 26-31"], [LAST_DAY, "Jan 2-3"]];
const zooNoon = (today) => `Go in by noon on ${join(ahead(LIGHTS, today)).replace("Dec 19-23", today < "2026-12-19" ? "Dec 18-23" : "Dec 19-23")}: later entry needs a Holiday Lights ticket.`;

const venues = [
  { venue: "Children's Museum of Manhattan", hours: "10 to 5", closed: [MONDAYS[0], XMAS, MONDAYS[1], NEW_YEAR], notes: (today) => { const early = ahead([["2026-12-24", "Dec 24"], ["2026-12-31", "Dec 31"]], today); return early.length ? `Closes at 4 on ${join(early)}.` : ""; } },
  { venue: "Museum of Natural History", hours: "10 to 5:30", closed: [XMAS], notes: (today) => { const late = ahead([["2026-12-19", "10 to 8 on Dec 19"], ["2026-12-30", "9 to 8 Dec 26 to 30"], ["2027-01-02", "10 to 8 on Jan 2"]], today); return late.length ? `Longer days: ${late.join(", ")}.` : ""; } },
  { venue: "Intrepid Museum", hours: "10 to 5", closed: [XMAS], notes: () => "Last entry at 4." },
  { venue: "Transit Museum, Brooklyn", hours: "10 to 4", closed: [["2026-12-21", "Dec 21"], ["2026-12-22", "Dec 22"], XMAS, ["2026-12-28", "Dec 28"], ["2026-12-29", "Dec 29"], NEW_YEAR], notes: () => "Open Wednesday to Sunday." },
  { venue: "New York Hall of Science, Queens", hours: "10 to 5", closed: [["2026-12-21", "Dec 21"], ["2026-12-22", "Dec 22"]], notes: (today) => { const extra = ahead([["2026-12-28", "Mon Dec 28"], ["2026-12-29", "Tue Dec 29"]], today); return `Last entry at 4.${extra.length ? ` Open ${join(extra)}, when it usually closes.` : ""}`; } },
  { venue: "Bronx Zoo", hours: "10 to 4:30", closed: [XMAS, NEW_YEAR], notes: zooNoon },
  { venue: "Statue of Liberty and Ellis Island", hours: "Last ferry 3:30", closed: [XMAS], notes: () => "" }
];
const sources = [
  ["Children's Museum plan your visit", "https://cmom.org/plan-your-visit/", "Dec 17"],
  ["Children's Museum visitor guidelines", "https://cmom.org/visit/visitor-guidelines/", "Dec 17"],
  ["Museum of Natural History hours", "https://www.amnh.org/plan-your-visit/hours", "Dec 17"],
  ["Museum of Natural History holiday visits", "https://www.amnh.org/plan-your-visit/holiday-visit-tips", "Dec 17"],
  ["Intrepid visitor information", "https://intrepidmuseum.org/plan-your-visit/visitor-information", "Dec 17"],
  ["Transit Museum: know before you visit", "https://www.nytransitmuseum.org/know-before-you-visit/", "Dec 17"],
  ["New York Hall of Science visit page", "https://nysci.org/visit", "Dec 17"],
  ["Bronx Zoo plan your visit", "https://bronxzoo.com/plan-your-visit", "Dec 17"],
  ["Bronx Zoo Holiday Lights dates", "https://bronxzoo.com/holiday-lights/faqs", "Dec 15"],
  ["Statue of Liberty FAQs, National Park Service", "https://www.nps.gov/stli/planyourvisit/frequently-asked-questions.htm", "Dec 17"],
  ["Top of the Rock tickets", "https://www.rockefellercenter.com/tickets/top-of-the-rock-observation-deck/", "Dec 17"],
  ["Central Park, planning a visit", "https://www.centralparknyc.org/visit", "Dec 8"],
  ["Staten Island Ferry schedule", "https://www.nyc.gov/html/dot/html/ferrybus/siferryschedule.shtml", "Dec 8"]
];

// Wording used elsewhere on the itinerary; returns to the plain rule once the dates pass.
export function newYorkHolidayWording(today = buildDay()) {
  const mondays = ahead([["2026-12-21", "Dec 21"], ["2026-12-28", "28"]], today);
  const closed = ahead([XMAS, NEW_YEAR], today).join(" and ");
  const when = mondays.length === 2 ? "Dec 21 and 28" : mondays.length ? "Dec 28" : "";
  return {
    museum: `The Children's Museum is closed most Mondays${when ? `, including ${when}` : ""}${mlkShown(today) ? " (open Mon Jan 18, MLK Day)" : ""}. Strollers stay at its free check.${closed ? ` The museum and the Bronx Zoo are closed ${closed}.` : ""}`,
    glance: today <= LAST_DAY ? " Coming by Jan 3? See the holiday hours below first." : mlkShown(today) ? " Coming Jan 16 to 18? See the MLK weekend hours below first." : "",
    zoo: today <= LAST_DAY ? " On most days through Jan 3, go into the zoo by noon." : mlkShown(today) ? " The zoo is closed Mon Jan 18 (MLK Day)." : ""
  };
}

export function newYorkHolidayVenues(today = buildDay()) {
  if (today > LAST_DAY) return [];
  return venues.map(({ venue, hours, closed, notes }) => ({ venue, hours, note: notes(today), closed: closedText(ahead(closed, today)) }));
}

export function renderNewYorkHolidayHours(today = buildDay()) {
  if (today > LAST_DAY) return renderNewYorkMlkHours(today);
  const unclear = ahead([["2026-12-24", "Dec 24"], ["2026-12-31", "Dec 31"]], today);
  return renderHoursBox({
    title: `New York City holiday hours, ${today < "2026-12-19" ? "Dec\u00a019 " : ""}to Jan\u00a03`,
    first: ahead([
      ["2026-12-21", ["Mon Dec 21:", "pick Natural History or the Bronx Zoo (go in by noon). The Intrepid is open too; we'd pick it for ages 6 and up. The Children's Museum, the Transit Museum and the Hall of Science are closed."]],
      ["2026-12-25", ["Christmas Day:", "the stops listed here are closed, or not confirmed open. Central Park and the Staten Island Ferry are open, and both are free.", ["What's open Dec 24 and 25", "../holidays/new-york-city-christmas-with-kids.html#holiday-xmas-title"]]],
      ["2026-12-28", ["Mon Dec 28:", "pick Natural History or the Hall of Science. The Intrepid is open too; we'd pick it for ages 6 and up. The Children's Museum and the Transit Museum are closed."]],
      ["2027-01-01", ["New Year's Day:", "pick Natural History or the Hall of Science. The Intrepid is open too; we'd pick it for ages 6 and up. The Children's Museum, the Transit Museum and the zoo are closed."]]
    ], today),
    rows: newYorkHolidayVenues(today),
    notConfirmed: `${today <= "2026-12-25" ? "the Hall of Science on Dec 25, " : ""}${unclear.length ? `any early closing on ${join(unclear)} not shown here, and ` : ""}Top of the Rock's holiday hours. Check their pages first.`,
    read: "Official pages read Dec 8 to 17, 2026.",
    sources,
    detail: `The Children's Museum and the Hall of Science post dates that match this year's weekdays but show no year.${today <= "2026-12-25" ? " The Hall of Science lists the holidays it opens, and Dec 25 isn't among them." : ""} Top of the Rock lists 8 a.m. to midnight daily. Monday and Tuesday closings come from each place's usual week.`
  });
}

// MLK weekend, Sat Jan 16 to Mon Jan 18, 2027 (NYC public schools closed Jan 18). Shown Jan 4 to Jan 18, then gone.
// Evidence: docs/research/new-york-city-mlk-weekend-hours-2027-01-02.md.
const MLK_FROM = "2027-01-04";
const MLK_LAST = "2027-01-18";
const mlkShown = (today) => today >= MLK_FROM && today <= MLK_LAST;
const mlkVenues = [
  { venue: "Museum of Natural History", hours: "10 to 5:30", note: (today) => today <= "2027-01-16" ? "Open till 8 on Sat Jan 16." : "", closed: "" },
  { venue: "Children's Museum of Manhattan", hours: "10 to 5", note: () => "Open Mon Jan 18: it opens on federal holiday Mondays.", closed: "" },
  { venue: "Intrepid Museum", hours: "10 to 5", note: () => "Last entry at 4. Open every day in winter, holidays too.", closed: "" },
  { venue: "New York Hall of Science, Queens", hours: "10 to 5", note: () => "Last entry at 4. Open Mon Jan 18, one of the school holidays it lists.", closed: "" },
  { venue: "Bronx Zoo", hours: "10 to 4:30", note: () => "Open Sat and Sun.", closed: "Closed Mon Jan 18 (MLK Day)." },
  { venue: "Transit Museum, Brooklyn", hours: "10 to 4", note: () => "Open Wednesday to Sunday.", closed: "Closed Mon Jan 18." }
];
const mlkSources = [
  ["Children's Museum visitor guidelines", "https://cmom.org/visit/visitor-guidelines/", "Jan 2"],
  ["Museum of Natural History hours", "https://www.amnh.org/plan-your-visit/hours", "Jan 2"],
  ["Intrepid visitor information", "https://intrepidmuseum.org/plan-your-visit/visitor-information", "Jan 2"],
  ["New York Hall of Science visit page", "https://nysci.org/visit", "Jan 2"],
  ["Bronx Zoo hours and rates", "https://bronxzoo.com/plan-your-visit/hours-and-rates", "Jan 2"],
  ["Transit Museum: know before you visit", "https://www.nytransitmuseum.org/know-before-you-visit/", "Jan 2"],
  ["NYC public schools 2026-27 calendar (PDF)", "https://www.schools.nyc.gov/docs/default-source/sections/calendar/2026-27-school-year-calendar.pdf", "Dec 27"]
];

export function newYorkMlkVenues(today = buildDay()) {
  if (!mlkShown(today)) return [];
  return mlkVenues.map(({ venue, hours, note, closed }) => ({ venue, hours, note: note(today), closed }));
}

export function renderNewYorkMlkHours(today = buildDay()) {
  return renderHoursBox({
    title: "New York City MLK weekend hours, Jan\u00a016 to 18",
    first: [["Mon Jan 18 (MLK Day, no school):", "pick Natural History, the Children's Museum or the Hall of Science. The Intrepid is open too; we'd pick it for ages 6 and up. The Bronx Zoo and the Transit Museum are closed."]],
    rows: newYorkMlkVenues(today),
    notConfirmed: "MLK weekend hours for the Statue of Liberty ferry and Top of the Rock; we haven't checked them. Check their pages first.",
    read: "Venue pages read Jan 2, 2027.",
    sources: mlkSources,
    detail: "The Natural History and Hall of Science pages print these dates without a year; the weekdays match 2027. The Transit Museum lists no MLK Day opening, so Monday follows its usual week."
  });
}
