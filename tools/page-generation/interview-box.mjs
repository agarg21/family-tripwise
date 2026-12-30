// Parent interview sign-up box (owner D75, 2026-12-27; QUEUE G25; spec docs/plan/parent-interviews-2026-12.md).
// One box on 10 hotel pages (family hotels + rooms, 5 cities), placed after the first hotel list or comparison,
// never in the first phone screen or the answer box. It links out to the owner's Google Form (prefilled city, utm);
// GA's outbound-link click event counts taps by page (link_url carries utm_campaign). Nothing is collected here.
// Off switch: `enabled: false`, `form_closed: true` (set when the form page says it no longer accepts responses),
// or the build date passing `until`.
import { easternDate } from "./sitemap.mjs";

export const interviewBox = {
  enabled: true,
  form_closed: false,
  until: "2027-01-31",
  form: "https://docs.google.com/forms/d/e/1FAIpQLScXB4k4qFd-5YgpDEoKpEm_Jldi-u8Q8KHu5SPeKBrloIr2Dw/viewform",
  city_entry: "entry.149408955",
  utm: "utm_source=site&utm_medium=interview_box&utm_campaign=parent-interviews-2026-12"
};

// Page key → city name (as the form's city choice spells it), the heading's name and the section the box goes before.
const cities = {
  "new-york-city": { form: "New York City", name: "New York City" },
  orlando: { form: "Orlando", name: "Orlando" },
  "las-vegas": { form: "Las Vegas", name: "Las Vegas" },
  "washington-dc": { form: "Washington, DC", name: "Washington, DC" },
  chicago: { form: "Chicago", name: "Chicago" }
};
// Hotels pages: after the first comparison (before the next section). Rooms pages: after "All N hotels at a glance";
// NYC rooms: after its "Start with these" picks (its 21-row table runs about 5 phone screens).
export const interviewPages = {
  "where-to-stay/new-york-city-family-hotels.html": { city: "new-york-city", before: '<section id="nyc-hotel-cards"', wrap: true },
  "where-to-stay/las-vegas-family-hotels.html": { city: "las-vegas", before: '<section id="las-vegas-hotel-cards"', wrap: true },
  "where-to-stay/chicago-family-hotels.html": { city: "chicago", before: '<section id="chicago-hotel-cards"', wrap: true },
  "where-to-stay/orlando-family-hotels.html": { city: "orlando", before: ['<section id="orlando-more-prices"', '<section id="stay-check"'] },
  "where-to-stay/washington-dc-family-hotels.html": { city: "washington-dc", before: '<section id="prices"' },
  "where-to-stay/new-york-city-family-hotel-rooms.html": { city: "new-york-city", before: '<section id="compare"' },
  "where-to-stay/orlando-family-hotel-rooms.html": { city: "orlando", before: '<section id="by-room"' },
  "where-to-stay/las-vegas-family-hotel-rooms.html": { city: "las-vegas", before: '<section id="by-room"' },
  "where-to-stay/washington-dc-family-hotel-rooms.html": { city: "washington-dc", before: '<section id="by-room"' },
  "where-to-stay/chicago-family-hotel-rooms.html": { city: "chicago", before: '<section id="by-room"' }
};

// The deploy sets FT_INTERVIEW_FORM_CLOSED=1 when tools/interview-form-check.mjs reads the form as closed.
export const formClosedAtBuild = () => process.env.FT_INTERVIEW_FORM_CLOSED === "1";

export function interviewBoxOn(today, box = interviewBox) {
  return Boolean(box.enabled && !box.form_closed && today <= box.until);
}

// "January 31, 2027" from the until date (also gives the box a date for the dated-sources check).
const untilText = (box) => new Date(`${box.until}T12:00:00Z`).toLocaleDateString("en-US", { month: "long", day: "numeric", year: "numeric", timeZone: "UTC" });

export function interviewFormUrl(cityKey, box = interviewBox) {
  const city = encodeURIComponent(cities[cityKey].form);
  return `${box.form}?usp=pp_url&${box.city_entry}=${city}&${box.utm}`;
}

// `wrap`: pages whose sections carry the .container width class get it on this section too.
export function interviewBoxHtml(cityKey, { wrap = false, depth = "../" } = {}, box = interviewBox) {
  const { name } = cities[cityKey];
  const href = interviewFormUrl(cityKey, box).replaceAll("&", "&amp;");
  return `<section class="${wrap ? "container " : ""}interview-section" id="parent-interviews" aria-labelledby="parent-interviews-title">
        <div class="interview-box">
          <h2 id="parent-interviews-title">Planning a trip to ${name} with kids?</h2>
          <p>We'd like to talk with 5 parents about how they choose a hotel. 15&#8209;minute video chat, $10 gift card as thanks. Still choosing or already booked: both welcome.</p>
          <p><a class="interview-button" href="${href}" target="_blank" rel="noopener">Tell us about your trip<span class="visually-hidden"> (opens a Google Form in a new tab)</span></a></p>
          <p class="interview-small">Open until ${untilText(box)}. Run by Family Tripwise. Opens a short Google Form; we use your answers only to set up the call and send the gift card. <a href="${depth}privacy.html#parent-interviews">How we handle your answers</a></p>
        </div>
      </section>
`;
}

// Adds the box to a listed page's HTML (once). Unlisted pages, or the box switched off, return the HTML unchanged.
export function withInterviewBox(path, html, today = process.env.FT_BUILD_DATE || easternDate()) {
  const page = interviewPages[path];
  if (!page || !interviewBoxOn(today) || formClosedAtBuild()) return html;
  // `before` may list fallbacks (a section that leaves on a date); the first one present is used.
  const before = [page.before].flat().find((a) => html.includes(a));
  const at = before ? html.indexOf(before) : -1;
  if (at < 0 || html.indexOf(before, at + 1) >= 0) throw new Error(`interview box: anchor ${page.before} must appear once in ${path}`);
  return html.slice(0, at) + interviewBoxHtml(page.city, page) + html.slice(at);
}
