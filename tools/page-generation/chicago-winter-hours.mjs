// Holiday-week hours for the two Chicago guides (things to do, itinerary), from one dated record.
// Evidence: docs/research/chicago-winter-break-hours-2026-12-17.md. Passed days drop on every build;
// after Jan 3, 2027 the box goes away and the guides return to their usual wording.
const LAST_DAY = "2027-01-03";
const CHRISTMAS_PAGE = "../holidays/chicago-christmas-with-kids.html";

export const buildDay = () => process.env.FT_BUILD_DATE || new Intl.DateTimeFormat("en-CA", { timeZone: "America/New_York" }).format(new Date());

// The Children's Museum is closed on Tuesdays except in its winter weeks: Dec 22 and 29 are open.
const openTuesdays = (today) => today <= "2026-12-22" ? "Dec 22 and 29" : today <= "2026-12-29" ? "Dec 29" : "";

export function chicagoHolidayWording(today = buildDay()) {
  const tuesdays = openTuesdays(today);
  const zoo = today <= LAST_DAY ? " Zoo gates close 3:30 p.m. through Jan 3." : "";
  return {
    catch: tuesdays
      ? `Children's Museum: usually closed Tuesdays, but open ${tuesdays}. Art Institute: closed Tuesdays, Christmas and New Year's Day.${zoo}`
      : `Children's Museum and Art Institute: closed Tuesdays. The Art Institute also closes Thanksgiving, Christmas and New Year's Day.${zoo}`,
    fact: tuesdays ? `Usually closed Tuesdays, but open ${tuesdays} (winter hours read December 17, 2026).` : "Closed Tuesdays.",
    firstStop: tuesdays ? `usually closed Tuesdays, but open ${tuesdays}; check entry times). On any other Tuesday,` : "closed Tuesdays; check entry times). On a Tuesday,",
    row: tuesdays ? `usually closed Tuesday, but open ${tuesdays}` : "closed Tuesday",
    glance: tuesdays ? `usually closed Tuesday, open ${tuesdays}` : "closed Tuesday"
  };
}

const regularDays = [["2026-12-23", "Dec 21 to 23"], ["2026-12-30", "Dec 26 to 30"], ["2027-01-03", "Jan 2 and 3"]];
const days = [
  { until: "2026-12-24", label: "Christmas Eve, Thu Dec 24", text: "Children's Museum 10 to 2. Griffin MSI 9:30 to 4. Zoo 10 to 3:30." },
  { until: "2026-12-25", label: "Christmas Day, Fri Dec 25", text: "Zoo 10 to 3:30.", closed: "Closed: Children's Museum, Griffin MSI, Field, Adler and Art Institute." },
  { until: "2026-12-31", label: "New Year's Eve, Thu Dec 31", text: "Children's Museum 10 to 2, with a kids' dance party at 11:15 a.m. Griffin MSI 9:30 to 4. Zoo 10 to 3:30." },
  { until: "2027-01-01", label: "New Year's Day, Fri Jan 1", text: "Children's Museum noon to 5. Griffin MSI 11 to 5:30. Zoo 10 to 3:30.", closed: "Closed: Art Institute." }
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

const esc = (value) => String(value).replaceAll("&", "&amp;").replaceAll("<", "&lt;").replaceAll(">", "&gt;").replaceAll('"', "&quot;");

export function holidayDays(today = buildDay()) {
  const regular = regularDays.filter(([until]) => today <= until).map(([, label]) => label);
  if (!regular.length) return [];
  const tuesdays = openTuesdays(today);
  return [
    {
      label: regular.join(", "),
      text: `Children's Museum 10 to 5${tuesdays ? `, Tuesday ${tuesdays} too` : ""}. Griffin MSI (the science museum) 9:30 to 5:30. Zoo 10 to 3:30.`,
      ...(tuesdays ? { closed: "Closed Tuesdays: Art Institute and Garfield Park Conservatory." } : {})
    },
    ...days.filter((day) => today <= day.until)
  ];
}

export function renderChicagoHolidayHours(today = buildDay()) {
  const list = holidayDays(today);
  if (!list.length) return "";
  const eve = today <= "2026-12-24";
  return `      <!-- winter-hours:start -->
      <section id="holiday-hours" class="container answer-box holiday-hours" aria-labelledby="holiday-hours-title">
        <h2 id="holiday-hours-title">Holiday hours: what's open in Chicago</h2>
        <ul>
${list.map((day) => `          <li><strong>${esc(day.label)}</strong> <span>${esc(day.text)}</span>${day.closed ? ` <span class="holiday-closed">${esc(day.closed)}</span>` : ""}</li>`).join("\n")}
        </ul>
        <p>Lincoln Park Zoo is free. <a class="text-link" href="${CHRISTMAS_PAGE}">${eve ? "Christmas lights, Santa and shows" : "More holiday outings"} in Chicago</a></p>
        <details>
          <summary>Check before you go, and sources</summary>
${eve ? "          <p>On Dec 24 Navy Pier, the building the Children's Museum is in, lists 11 to 5, not 10. Check before you come at 10.</p>\n" : ""}          <p>The Field and Adler pages we read list no Christmas Eve or New Year's hours. Shedd's calendar says 9 to 5, with no dates. Garfield Park posts no holiday hours.</p>
          <p>Official pages: ${sources.map(([label, url, read]) => `<a class="text-link" href="${url}">${esc(label)}</a> (read ${read})`).join(", ")}.</p>
        </details>
      </section>
      <!-- winter-hours:end -->
`;
}
