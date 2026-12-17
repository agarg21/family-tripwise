// Holiday-hours box shared by the city guides (<city>-winter-hours.mjs).
// Each city module keeps its own dated record; the box disappears when no day is left.
// The markers let the engine replace the box and the weekly source audit skip it (tools/evidence-audit.mjs).
export const buildDay = () => process.env.FT_BUILD_DATE || new Intl.DateTimeFormat("en-CA", { timeZone: "America/New_York" }).format(new Date());

// Dated entries still ahead, from [[last day, text], ...]; closedText: "Closed Dec 24 and Dec 25."
export const ahead = (dates, today) => dates.filter(([day]) => today <= day).map(([, label]) => label);
export const closedText = (days) => days.length ? `Closed ${days.length < 2 ? days[0] : `${days.slice(0, -1).join(", ")} and ${days.at(-1)}`}.` : "";

const esc = (value) => String(value).replaceAll("&", "&amp;").replaceAll("<", "&lt;").replaceAll(">", "&gt;").replaceAll('"', "&quot;");

const venue = ([name, hours, note]) => `<span class="holiday-venue">${esc(name)} <b>${esc(hours)}</b>${note ? ` <small>(${esc(note)})</small>` : ""}</span>`;
const closedLine = (text) => text ? ` <span class="holiday-closed">${esc(text)}</span>` : "";
const keepDates = (text = "") => text.replace(/(Tue )?(Dec|Jan) (\d+)/g, (date) => date.replaceAll(" ", "\u00a0"));
// Two shapes: by day ({ label, open: [[venue, hours, note?]], closed? }) when hours change with the date,
// by venue ({ venue, hours, note?, closed? }) when each venue keeps its hours and only its closed days differ.
const item = (row) => row.venue
  ? `          <li class="holiday-hours-row"><strong>${esc(row.venue)}</strong> <b>${esc(row.hours)}</b>${row.note ? ` <span>${esc(keepDates(row.note))}</span>` : ""}${closedLine(keepDates(row.closed))}</li>`
  : `          <li><strong>${esc(row.label)}</strong> ${row.open.map(venue).join(" ")}${closedLine(row.closed)}</li>`;

// A line is [label, answer, ...[link text, link]]; order on the page: first, tips, lead, rows, after.
const line = ([label, answer, ...links]) => `        <p><strong>${esc(label)}</strong> ${esc(answer)}${links.map(([text, url]) => ` <a class="text-link" href="${esc(url)}">${esc(text)}</a>`).join(links.length > 1 ? " \u00b7" : "")}</p>\n`;

// sources: [[label, url, read date]]; tips: optional [[label, answer], ...] for dates that trip families up; lead: optional [label, answer, link text?, link?] above the rows.
export function renderHoursBox({ title, first = [], tips = [], lead, rows, after = [], notConfirmed, read, sources, detail }) {
  if (!rows.length) return "";
  return `      <!-- winter-hours:start -->
      <section id="holiday-hours" class="container answer-box holiday-hours" aria-labelledby="holiday-hours-title">
        <h2 id="holiday-hours-title">${esc(title)}</h2>
${first.map(line).join("")}${tips.map(([label, answer]) => `        <p><strong>${esc(label)}</strong> ${esc(answer)}</p>\n`).join("")}${lead ? `        <p><strong>${esc(lead[0])}</strong> ${esc(lead[1])}${lead[2] ? ` <a class="text-link" href="${esc(lead[3])}">${esc(lead[2])}</a>` : ""}</p>\n` : ""}        <ul>
${rows.map(item).join("\n")}
        </ul>
${after.map(line).join("")}        <p><strong>Not confirmed:</strong> ${esc(notConfirmed)}</p>
        <p class="holiday-read">${esc(read)}</p>
        <details>
          <summary>Sources and dates</summary>
          <ul>
${sources.map(([label, url, date]) => `            <li><a class="text-link" href="${esc(url)}">${esc(label)}</a> (read ${date})</li>`).join("\n")}
          </ul>
          <p>${esc(detail)}</p>
        </details>
      </section>
      <!-- winter-hours:end -->
`;
}
