// Holiday-week hours for the two Chicago guides (things to do, itinerary), from one dated record.
// Evidence: docs/research/chicago-winter-break-hours-2026-12-17.md. Passed days drop on every build;
// after Jan 3, 2027 the box goes away and the guides return to their usual wording.
const LAST_DAY = "2027-01-03";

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

const esc = (value) => String(value).replaceAll("&", "&amp;").replaceAll("<", "&lt;").replaceAll(">", "&gt;").replaceAll('"', "&quot;");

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
  const list = holidayDays(today);
  if (!list.length) return "";
  const venue = ([name, hours, note]) => `<span class="holiday-venue">${esc(name)} <b>${esc(hours)}</b>${note ? ` <small>(${esc(note)})</small>` : ""}</span>`;
  const later = [["2026-12-24", "Christmas Eve"], ["2026-12-31", "New Year's Eve"], ["2027-01-01", "New Year's Day"]].filter(([day]) => today <= day).map(([, label]) => label);
  const special = later.length > 1 ? `${later.slice(0, -1).join(", ")} or ${later.at(-1)}` : later[0];
  return `      <!-- winter-hours:start -->
      <section id="holiday-hours" class="container answer-box holiday-hours" aria-labelledby="holiday-hours-title">
        <h2 id="holiday-hours-title">Holiday hours: what's open in Chicago</h2>
        <ul>
${list.map((day) => `          <li><strong>${esc(day.label)}</strong> ${day.open.map(venue).join(" ")}${day.closed ? ` <span class="holiday-closed">${esc(day.closed)}</span>` : ""}</li>`).join("\n")}
        </ul>
        <p><strong>Not confirmed:</strong> Shedd's holiday hours${special ? `, and Field and Adler hours on ${esc(special)}` : ""}. Check their pages first.</p>
        <p class="holiday-read">From official pages read November 2 to December 17, 2026.</p>
        <details>
          <summary>Sources and dates</summary>
          <ul>
${sources.map(([label, url, read]) => `            <li><a class="text-link" href="${url}">${esc(label)}</a> (read ${read})</li>`).join("\n")}
          </ul>
          <p>Shedd's calendar says 9 to 5 but shows no dates. Garfield Park posts no holiday hours.</p>
        </details>
      </section>
      <!-- winter-hours:end -->
`;
}
