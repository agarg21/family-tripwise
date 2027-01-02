// Shared site chrome: one header, one related-guides block and one footer for every guide page.
// Every guide URL is listed here once; header, related links and the footer directory all read it,
// so a new guide only needs one entry to become reachable from every page.
import { researchGuides } from "./resort-research.mjs";

export const destinations = [
  {
    name: "Chicago",
    guides: [
      ["things-to-do/chicago-with-kids.html", "Things to do with kids"],
      ["things-to-do/chicago-with-teens.html", "Chicago with teens"],
      ["where-to-stay/chicago-with-kids.html", "Where to stay (areas)"],
      ["where-to-stay/chicago-family-hotels.html", "Family hotels"],
      ["where-to-stay/chicago-family-hotel-rooms.html", "Hotel rooms by setup"],
      ["family-itinerary/chicago-with-kids.html", "Family itinerary"],
      ["ski/skiing-near-chicago-with-kids.html", "Skiing near Chicago with kids"]
    ]
  },
  {
    name: "San Antonio",
    guides: [
      ["things-to-do/san-antonio-with-kids.html", "Things to do with kids"],
      ["things-to-do/san-antonio-with-teens.html", "San Antonio with teens"],
      ["where-to-stay/san-antonio-with-kids.html", "Where to stay (areas)"],
      ["where-to-stay/san-antonio-family-hotels.html", "Family hotels"],
      ["family-itinerary/san-antonio-with-kids.html", "Family itinerary"]
    ]
  },
  {
    name: "San Diego",
    guides: [
      ["things-to-do/san-diego-with-kids.html", "Things to do with kids"],
      ["things-to-do/san-diego-with-toddlers.html", "San Diego with toddlers"],
      ["things-to-do/san-diego-with-teens.html", "San Diego with teens"],
      ["where-to-stay/san-diego-with-kids.html", "Where to stay (areas)"],
      ["where-to-stay/san-diego-family-hotels.html", "Family hotels"],
      ["where-to-stay/san-diego-family-hotel-rooms.html", "Hotel rooms by setup"],
      ["family-itinerary/san-diego-with-kids.html", "Family itinerary"]
    ]
  },
  {
    name: "Las Vegas",
    guides: [
      ["things-to-do/las-vegas-with-kids.html", "Things to do with kids"],
      ["things-to-do/las-vegas-with-teens.html", "Las Vegas with teens"],
      ["where-to-stay/las-vegas-with-kids.html", "Where to stay (areas)"],
      ["where-to-stay/las-vegas-family-hotels.html", "Family hotels"],
      ["where-to-stay/las-vegas-family-hotel-rooms.html", "Hotel rooms by setup"],
      ["family-itinerary/las-vegas-with-kids.html", "Family itinerary"],
      ["ski/skiing-near-las-vegas-with-kids.html", "Skiing near Las Vegas with kids"]
    ]
  },
  {
    name: "New York City",
    short: "NYC",
    guides: [
      ["things-to-do/new-york-city-with-kids.html", "Things to do with kids"],
      ["things-to-do/new-york-city-with-teens.html", "New York City with teens"],
      ["where-to-stay/new-york-city-with-kids.html", "Where to stay (areas)"],
      ["where-to-stay/new-york-city-family-hotels.html", "Family hotels"],
      ["where-to-stay/new-york-city-family-hotel-rooms.html", "Hotel rooms by bed setup"],
      ["family-itinerary/new-york-city-with-kids.html", "Family itinerary"],
      ["ski/skiing-near-new-york-city-with-kids.html", "Skiing near New York City with kids"],
      ["ski/snow-tubing-near-new-york-city-with-kids.html", "Snow tubing near New York City with kids"],
      ["ski/okemo-conditions.html", "Okemo conditions (Vermont)"],
      ["ski/mount-snow-conditions.html", "Mount Snow conditions (Vermont)"],
      ["ski/hunter-mountain-conditions.html", "Hunter Mountain conditions (NY)"],
      ["ski/windham-conditions.html", "Windham conditions (NY)"],
      ["ski/killington-conditions.html", "Killington conditions (Vermont)"],
      ["ski/jay-peak-conditions.html", "Jay Peak conditions (Vermont)"],
      ["ski/stowe-conditions.html", "Stowe conditions (Vermont)"],
      ["ski/sugarbush-conditions.html", "Sugarbush conditions (Vermont)"],
      ["ski/stratton-conditions.html", "Stratton conditions (Vermont)"],
      ["ski/seven-springs-conditions.html", "Seven Springs conditions (Pennsylvania)"],
      ["ski/holiday-valley-conditions.html", "Holiday Valley conditions (NY)"],
      ["ski/winter-park-conditions.html", "Winter Park conditions (Colorado)"],
      ["ski/bogus-basin-conditions.html", "Bogus Basin conditions (Idaho)"],
      ["ski/breckenridge-conditions.html", "Breckenridge conditions (Colorado)"],
      ["ski/park-city-conditions.html", "Park City conditions (Utah)"],
      ["ski/vail-conditions.html", "Vail conditions (Colorado)"],
      ["ski/keystone-conditions.html", "Keystone conditions (Colorado)"],
      ["ski/copper-mountain-conditions.html", "Copper Mountain conditions (Colorado)"],
      ["ski/telluride-conditions.html", "Telluride conditions (Colorado)"],
      ["ski/crested-butte-conditions.html", "Crested Butte conditions (Colorado)"],
      ["ski/snowbird-conditions.html", "Snowbird conditions (Utah)"],
      ["ski/alta-conditions.html", "Alta conditions (Utah)"],
      ["ski/jackson-hole-conditions.html", "Jackson Hole conditions (Wyoming)"],
      ["ski/mt-bachelor-conditions.html", "Mt Bachelor conditions (Oregon)"],
      ["ski/timberline-conditions.html", "Timberline conditions (Oregon)"],
      ["ski/heavenly-conditions.html", "Heavenly conditions (Lake Tahoe)"],
      ["ski/kirkwood-conditions.html", "Kirkwood conditions (Lake Tahoe)"],
      ["ski/northstar-conditions.html", "Northstar conditions (Lake Tahoe)"],
      ["ski/stevens-pass-conditions.html", "Stevens Pass conditions (Washington)"],
      ["ski/wolf-creek-conditions.html", "Wolf Creek conditions (Colorado)"],
      ["ski/deer-valley-conditions.html", "Deer Valley conditions (Utah)"]
    ]
  },
  {
    name: "Orlando",
    guides: [
      ["things-to-do/orlando-with-kids.html", "Things to do with kids"],
      ["where-to-stay/orlando-family-hotels.html", "Family suite hotels"],
      ["where-to-stay/orlando-family-hotel-rooms.html", "Hotel rooms by setup"]
    ]
  },
  { name: "Washington, DC", short: "Washington DC", guides: [["where-to-stay/washington-dc-family-hotels.html", "Family hotels"], ["where-to-stay/washington-dc-family-hotel-rooms.html", "Hotel rooms by setup"], ["family-itinerary/washington-dc-with-kids.html", "Family itinerary"], ["ski/skiing-near-washington-dc-with-kids.html", "Skiing near DC with kids"]], similar: ["Boston", "New York City"] },
  { name: "Boston", guides: [["where-to-stay/boston-family-hotels.html", "Family hotels"], ["where-to-stay/boston-family-hotel-rooms.html", "Hotel rooms by setup"], ["family-itinerary/boston-with-kids.html", "Family itinerary"], ["ski/skiing-near-boston-with-kids.html", "Skiing near Boston with kids"]], similar: ["Washington, DC", "New York City"] },
  { name: "London", short: "London, UK", guides: [["where-to-stay/london-family-hotels.html", "Family hotels and apartments"]], similar: ["New York City", "Boston"] },
  { name: "Cancun", guides: [["where-to-stay/cancun-family-resorts.html", "Family resorts"]], similar: ["Puerto Vallarta"] },
  { name: "Puerto Vallarta", guides: [["where-to-stay/puerto-vallarta-family-resorts.html", "Family resorts"]], similar: ["Cancun"] },
  // D64 ski sprint (owner 11-29): the all-resorts hub plus the resorts researched in the sprint; the 31 hand-kept
  // conditions pages stay in the NYC set above.
  { name: "Ski resorts", short: "Ski conditions", skiHub: true, guides: [["ski/index.html", "All ski resort conditions"], ...researchGuides().map(([p, l]) => [p, l])] }
];

// QUEUE G17 (owner D37): the seasonal guides, in the header menu and near the top of each city's guide pages.
export const holidayGuides = [
  ["holidays/theme-park-christmas-events-with-kids.html", "Theme parks"],
  ["holidays/boston-christmas-with-kids.html", "Boston", "Boston"],
  ["holidays/chicago-christmas-with-kids.html", "Chicago", "Chicago"],
  ["holidays/las-vegas-christmas-with-kids.html", "Las Vegas", "Las Vegas"],
  ["holidays/new-york-city-christmas-with-kids.html", "New York City", "New York City"],
  ["holidays/orlando-christmas-with-kids.html", "Orlando", "Orlando"],
  ["holidays/san-antonio-christmas-with-kids.html", "San Antonio", "San Antonio"],
  ["holidays/san-diego-christmas-with-kids.html", "San Diego", "San Diego"],
  ["holidays/washington-dc-christmas-with-kids.html", "Washington, DC", "Washington, DC"]
];

// The home page and /deals/ stop promoting the Christmas guides after the holiday weekend; the header menu keeps them.
export const CHRISTMAS_UNTIL = "2027-01-03";

export const allGuidePaths = destinations.flatMap((d) => d.guides.map(([path]) => path));

function escHtml(value) {
  return String(value).replaceAll("&", "&amp;").replaceAll("<", "&lt;").replaceAll(">", "&gt;").replaceAll('"', "&quot;");
}

function citySlugFor(name) {
  return String(name).toLowerCase().replace(/[^a-z0-9]+/g, "-").replace(/^-|-$/g, "");
}

function byName(name) {
  const found = destinations.find((d) => d.name === name);
  if (!found) throw new Error(`site-chrome: unknown destination ${name}`);
  return found;
}

export function destinationFor(path) {
  return destinations.find((d) => d.guides.some(([p]) => p === path)) || null;
}

function link(prefix, path, label, current) {
  const aria = path === current ? ' aria-current="page"' : "";
  return `<a href="${prefix}${path}"${aria}>${escHtml(label)}</a>`;
}

// prefix: "./" for root pages, "../" for pages one folder deep. current: site-relative path of this page.
// Every page using the header must have exactly one <main id="main">; the skip link targets it.
// The C1 logo mark (brand/logo.svg): two parents with two kids between them, on teal.
const LOGO_MARK = `<svg class="brand-mark" viewBox="0 0 120 120" width="36" height="36" aria-hidden="true" focusable="false"><rect width="120" height="120" rx="26" fill="#0b4946"/><g transform="translate(60 62) scale(0.72) translate(-59 -62)"><circle cx="22" cy="30" r="10" fill="#fffaf2"/><rect x="12" y="45" width="20" height="59" rx="10" fill="#fffaf2"/><circle cx="46" cy="60" r="8" fill="#f0bd56"/><rect x="38.5" y="73" width="15" height="31" rx="7.5" fill="#f0bd56"/><circle cx="68" cy="66" r="7" fill="#8fd0c4"/><rect x="61.5" y="78" width="13" height="26" rx="6.5" fill="#8fd0c4"/><circle cx="96" cy="30" r="10" fill="#db6d4a"/><rect x="86" y="45" width="20" height="59" rx="10" fill="#db6d4a"/></g></svg>`;

export function siteHeader(prefix, current = "", { skipLabel = "Skip to main content" } = {}) {
  const here = destinationFor(current);
  // D23 batch 1 (docs/design/design-system.md "Site header"): one row at every width. Logo mark + wordmark,
  // Deals, This week and a "Cities" disclosure (<details>, works without JavaScript) holding the city links.
  // Under 480 px the This week button moves into the menu, whose label becomes "Menu".
  // The menu lists cities A–Z by full name (AGENTS.md: "New York City", not "NYC").
  const menuLinks = [...destinations]
    .sort((a, b) => a.name.localeCompare(b.name))
    .map((d) => {
      const aria = d.guides[0][0] === current ? ' aria-current="page"' : here === d ? ' aria-current="true"' : "";
      return `<a href="${prefix}${d.guides[0][0]}"${aria}>${escHtml(d.short?.includes(",") ? d.short : d.name)}</a>`; // "London, UK" stays disambiguated
    })
    .join("");
  // The group label is hidden from screen readers, so each link names itself (two "Chicago" links go to different pages).
  const holidayLinks = holidayGuides.map(([p, label]) => link(prefix, p, label, current).replace("<a ", `<a aria-label="Christmas with kids: ${escHtml(label)}" `)).join("");
  const thisWeekAttr = current === "this-week/index.html" ? ' aria-current="page"' : "";
  const thisWeek = `<a class="header-this-week" href="${prefix}this-week/"${thisWeekAttr}>This week</a>`;
  const deals = `<a class="header-this-week header-deals" href="${prefix}deals/"${current === "deals/index.html" ? ' aria-current="page"' : current.startsWith("deals/") ? ' aria-current="true"' : ""}>Deals</a>`;
  return `<a class="skip-link" href="#main">${escHtml(skipLabel)}</a><header class="site-header"><a class="brand" href="${prefix}index.html" aria-label="Family Tripwise home">${LOGO_MARK}<span class="brand-word"><span class="brand-word-a">family</span><span class="brand-word-b">tripwise</span></span></a><nav class="header-this-week-nav" aria-label="Fresh family events and deals">${deals}${thisWeek}</nav><details class="city-menu"><summary><span class="menu-wide">Cities</span><span class="menu-narrow">Menu</span></summary><nav class="site-nav city-menu-list" aria-label="Site menu: this week, holidays, cities and how we check"><a class="menu-this-week" href="${prefix}this-week/"${thisWeekAttr}>This week's events and deadlines</a><p class="menu-label" aria-hidden="true">Christmas with kids</p>${holidayLinks}<p class="menu-label" aria-hidden="true">Cities</p>${menuLinks}<a class="menu-how" href="${prefix}about.html">How we check our facts</a></nav></details></header>`;
}

// Guide pages listed under a city but far from it (persona review 11-17: an NYC Christmas link on a
// western Pennsylvania ski page reads as filler) carry no holiday line.
export const NO_HOLIDAY_NUDGE = new Set(["ski/seven-springs-conditions.html", "ski/holiday-valley-conditions.html", "ski/winter-park-conditions.html", "ski/bogus-basin-conditions.html", "ski/breckenridge-conditions.html", "ski/park-city-conditions.html", "ski/vail-conditions.html", "ski/keystone-conditions.html", "ski/copper-mountain-conditions.html", "ski/telluride-conditions.html", "ski/crested-butte-conditions.html", "ski/snowbird-conditions.html", "ski/alta-conditions.html", "ski/jackson-hole-conditions.html", "ski/mt-bachelor-conditions.html", "ski/timberline-conditions.html", "ski/heavenly-conditions.html", "ski/kirkwood-conditions.html", "ski/northstar-conditions.html", "ski/stevens-pass-conditions.html", "ski/wolf-creek-conditions.html", "ski/deer-valley-conditions.html", ...destinations.flatMap((d) => d.guides.map(([p]) => p)).filter((p) => /^ski\/.+-conditions\.html$/.test(p))]);
// D64 (persona and design reviews 11-29): every conditions page, eastern ones too, drops the NYC holiday line and lists ski pages, not city guides.

// One quiet line directly under the page's first photo, on the guide pages of a city with a holiday guide.
// After the holiday weekend (CHRISTMAS_UNTIL) the line leaves every page, including static pages that already carry it
// (HOLDS 01-02: "Coming for the holidays? Christmas..." read as stale in January). FT_BUILD_DATE previews a later day.
export const buildDay = () => process.env.FT_BUILD_DATE || new Intl.DateTimeFormat("en-CA", { timeZone: "America/New_York", year: "numeric", month: "2-digit", day: "2-digit" }).format(new Date());
export const holidayNudgeOn = (today = buildDay()) => today <= CHRISTMAS_UNTIL;
export function addHolidayLink(html, path, today = buildDay()) {
  if (!holidayNudgeOn(today)) return html.replace(/<p class="holiday-nudge">.*?<\/p>/, "");
  if (NO_HOLIDAY_NUDGE.has(path)) return html;
  const city = destinationFor(path);
  const guide = city && holidayGuides.find(([, , name]) => name === city.name);
  if (!guide || html.includes('class="holiday-nudge"')) return html;
  const main = html.indexOf("<main");
  const end = main < 0 ? -1 : html.indexOf("</figure>", main);
  if (end < 0) throw new Error(`site-chrome: ${path} has no photo to place the holiday link under`);
  const prefix = "../".repeat(path.split("/").length - 1);
  const line = `<p class="holiday-nudge">Coming for the holidays? <a href="${prefix}${guide[0]}">Christmas in ${escHtml(guide[1])} with kids, free and paid</a></p>`;
  return html.slice(0, end + 9) + line + html.slice(end + 9);
}

// Under a "ski conditions" heading the word repeats in every pill; drop it (design P3 11-20: long column at 390).
const camPill = (label) => label.replace(/ conditions \(/, " (");

/** Sprint resort pages: up to 12 nearby resorts (same state, then region, then the rest) and the all-resorts hub. */
function skiHubRelated(prefix, current) {
  if (current === "ski/index.html") return "";
  const REGION = { Vermont: "Northeast", NY: "Northeast", "New Hampshire": "Northeast", Maine: "Northeast", Pennsylvania: "Mid-Atlantic", Colorado: "Rockies", Utah: "Rockies", Wyoming: "Rockies", Idaho: "Rockies", Oregon: "Pacific Northwest", Washington: "Pacific Northwest", California: "West Coast" };
  const hand = destinations.filter((d) => !d.skiHub).flatMap((d) => d.guides).filter(([p]) => /^ski\/.+-conditions\.html$/.test(p))
    .map(([p, l]) => ({ p, l, st: l.match(/\(([^)]+)\)/)?.[1] })).map((m) => ({ ...m, r: REGION[m.st] ?? "" }));
  // S5: the hand-kept resorts left the footer, so among resorts in the same state or region they come first, a
  // state's only hand-kept resort (Jackson Hole, Bogus Basin) before states with many (inbound links; tests: >= 3).
  // Far resorts (score 2) keep the old order: research pages first.
  const perState = (st) => hand.filter((m) => m.st === st).length;
  hand.sort((a, b) => perState(a.st) - perState(b.st));
  const isHand = new Set(hand.map((m) => m.p));
  const meta = [...researchGuides().map(([p, l, r]) => ({ p, l, r, st: l.match(/\(([^)]+)\)/)?.[1] })), ...hand];
  const me = meta.find((m) => m.p === current);
  const score = (m) => (!me ? 2 : m.st === me.st ? 0 : m.r === me.r ? 1 : 2);
  // The resorts either side in the hub's order come first, so every page has inbound links from its neighbours.
  const own = researchGuides().map(([p]) => p);
  const at = own.indexOf(current);
  const sides = at < 0 ? [] : [own[at - 1], own[at + 1]].filter(Boolean);
  const ranked = meta.filter((m) => m.p !== current && !sides.includes(m.p)).map((m, i) => [m, i]).sort(([a, i], [b, j]) => score(a) - score(b) || (score(a) < 2 ? isHand.has(b.p) - isHand.has(a.p) : 0) || i - j).map(([m]) => m);
  const near = [...sides.map((p) => meta.find((m) => m.p === p)), ...ranked].slice(0, 12);
  return `<nav class="related-guides" aria-labelledby="related-guides-title"><h2 id="related-guides-title">More ski conditions</h2><ul>${near.map((m) => `<li>${link(prefix, m.p, camPill(m.l), current)}</li>`).join("")}</ul><p class="related-hub">${link(prefix, "ski/index.html", "All ski resort conditions, by region", current)}</p></nav>`;
}

export function relatedGuides(prefix, current) {
  const here = destinationFor(current);
  if (!here) return "";
  // D64 (design review cycle 3): every conditions page uses one pattern: nearby resorts, then the all-resorts hub.
  if (here.skiHub || /^ski\/.+-conditions\.html$/.test(current)) return skiHubRelated(prefix, current);
  const siblings = here.guides.filter(([p]) => p !== current);
  const similar = (here.similar || []).flatMap((name) => byName(name).guides.filter(([p]) => /where-to-stay\//.test(p)).map(([p, label]) => [p, `${byName(name).short || byName(name).name}: ${label.toLowerCase()}`]));
  const blocks = [];
  if (siblings.length) {
    // Far ski pages sit in the NYC set for links, but a Colorado page should not call these "New York City
    // family guides" or offer NYC's week (persona P3 11-17).
    const far = NO_HOLIDAY_NUDGE.has(current);
    if (far) {
      // Far ski pages list other ski conditions pages only, own region first (persona P2, repeat 11-17/18:
      // an NYC-first list under a Utah page). City guides stay in the footer directory.
      const label = (p) => here.guides.find(([g]) => g === p)?.[1] ?? "";
      const region = (p) => skiRegion(p, label(p));
      const mine = region(current);
      const ski = siblings.filter(([p]) => p.startsWith("ski/"));
      const state = (p) => label(p).match(/\(([^)]+)\)/)?.[1];
      // Own state first, then states grouped in list order (Colorado pages together).
      const order = [state(current), ...ski.map(([p]) => state(p))].filter((v, i, a) => v && a.indexOf(v) === i);
      const rank = (p) => order.indexOf(state(p)) < 0 ? -1 : order.indexOf(state(p));
      const byState = (items) => items.map((it, i) => [it, i]).sort(([[a], i], [[b], j]) => rank(a) - rank(b) || i - j).map(([it]) => it);
      const same = byState(ski.filter(([p]) => region(p) === mine));
      const other = byState(ski.filter(([p]) => region(p) !== mine));
      const list = (items) => `<ul>${items.map(([p, l]) => `<li>${link(prefix, p, camPill(l), current)}</li>`).join("")}</ul>`;
      const name = (r) => r === "west" ? "western" : "eastern";
      blocks.push(`<h2 id="related-guides-title">More ${name(mine)} ski conditions</h2>${list(same)}`);
      if (other.length) blocks.push(`<h2>${name(mine === "west" ? "east" : "west").replace(/^./, (c) => c.toUpperCase())} ski conditions</h2>${list(other)}`);
    } else {
      // NYC-set pages: western conditions pages are not "New York City family guides" (persona P3 11-16/17:
      // an Okemo or hotel page listed Utah and Oregon resorts there). City guides keep the heading; the
      // eastern conditions pages get their own list; western ones stay in the footer's western row.
      const isCam = ([p]) => /^ski\/.+-conditions\.html$/.test(p);
      const city = siblings.filter((g) => !isCam(g));
      const near = siblings.filter((g) => isCam(g) && skiRegion(g[0], g[1]) === "east");
      const items = (list) => `<ul>${list.map(([p, label]) => `<li>${link(prefix, p, label, current)}</li>`).join("")}</ul>`;
      if (city.length) blocks.push(`<h2 id="related-guides-title">More ${escHtml(here.name)} family guides</h2>${items(city)}`);
      if (near.length) blocks.push(`<h2${city.length ? "" : ' id="related-guides-title"'}>Eastern ski conditions</h2>${items(near.map(([p, l]) => [p, camPill(l)]))}`);
    }
  }
  if (similar.length) {
    blocks.push(`<h2${siblings.length ? "" : ' id="related-guides-title"'}>Similar family stay guides</h2><ul>${similar.map(([p, label]) => `<li>${link(prefix, p, label, current)}</li>`).join("")}</ul>`);
  }
  // A text link, not a pill: as a pill it read as one more ski resort (persona P3 11-20). It sits right
  // after the first list (the city guides), not after the ski pills, where it was easy to miss (design P3 11-20).
  if (!NO_HOLIDAY_NUDGE.has(current)) {
    const week = `<p class="related-this-week"><a href="${prefix}this-week/#${citySlugFor(here.name)}">${escHtml(here.short || here.name)} family events and deadlines this&nbsp;week</a></p>`;
    blocks.splice(blocks.length ? 1 : 0, 0, week);
  }
  return `<nav class="related-guides" aria-labelledby="related-guides-title">${blocks.join("")}</nav>`;
}

const defaultNote = "Family Tripwise uses research-based planning notes. Hotel fees, hours, policies, closures, and transit conditions can change, so verify important details before booking.";

// Ski conditions pages sit in the NYC guide set for links; east = the NYC-area states, everything else west.
// S5 (owner D84, 2026-12-28): the footer's ski rows link the first 22 small-mountain pages, not the famous
// hand-kept resorts (Breckenridge, Vail, Park City...), which stay linked from the /ski/ hub and nearby-resort lists.
export const SMALL_MOUNTAINS = ["holiday-valley", "seven-springs", "windham", "hunter-mountain", "bear-creek", "greek-peak",
  "massanutten", "wintergreen", "liberty", "bromley", "hidden-valley-pa", "jack-frost-big-boulder", "beech-mountain", "snow-trails",
  "afton-alps", "buck-hill", "wilmot", "lutsen-mountains", "terry-peak", "tamarack", "mount-sunapee", "wisp"];
const SMALL_EAST = /\((NY|Pennsylvania|Vermont|New Hampshire|Maine|Maryland|Virginia|West Virginia|North Carolina|Massachusetts|Connecticut)\)/;

export function skiRegion(p, label) {
  return /\((Vermont|NY|Pennsylvania|New Hampshire|Maine)\)/.test(label) || !/-conditions\.html$/.test(p) ? "east" : "west";
}

// Page lane (owner D88): one footer row; tools/free-museum-days.test.mjs keeps it equal to the pages that exist.
export const FREE_MUSEUM_GUIDES = [
  ["free-museum-days/chicago.html", "Chicago"],
  ["free-museum-days/new-york-city.html", "New York City"],
  ["free-museum-days/houston.html", "Houston"],
  ["free-museum-days/san-francisco.html", "San Francisco"],
  ["free-museum-days/los-angeles.html", "Los Angeles"]
];

// Page lane (owner D88), template 2; tools/theme-parks.test.mjs keeps it equal to the pages that exist.
export const THEME_PARK_GUIDES = [
  ["theme-parks/disneyland-with-small-kids.html", "Disneyland"],
  ["theme-parks/walt-disney-world-with-small-kids.html", "Walt Disney World"],
  ["theme-parks/universal-orlando-with-small-kids.html", "Universal Orlando"],
  ["theme-parks/dollywood-with-small-kids.html", "Dollywood"],
  ["theme-parks/cedar-point-with-small-kids.html", "Cedar Point"]
];

// Page lane (owner D88), template 3; tools/flying-with-a-baby.test.mjs keeps it equal to the pages that exist.
export const BABY_AIRLINE_GUIDES = [
  ["flying-with-a-baby/american.html", "American"],
  ["flying-with-a-baby/delta.html", "Delta"],
  ["flying-with-a-baby/southwest.html", "Southwest"],
  ["flying-with-a-baby/frontier.html", "Frontier"],
  ["flying-with-a-baby/alaska.html", "Alaska"]
];

// One guide beside the airline pages (owner D92).
export const CAR_SEAT_GUIDE = ["flying-with-a-baby/car-seats-on-planes.html", "Car seats on planes"];

// G26 (owner D87): cheapest-time pages; tools/cheapest-time.test.mjs keeps it equal to PLACES.
export const CHEAPEST_TIME_GUIDES = [
  ["cheapest-time/new-york-city.html", "New York City"],
  ["cheapest-time/las-vegas.html", "Las Vegas"],
  ["cheapest-time/hawaii.html", "Hawaii"],
  ["cheapest-time/cancun.html", "Cancun"]
];

export function siteFooter(prefix, current = "", { note = defaultNote } = {}) {
  // The footer lists the ski conditions pages on their own eastern and western lines, not under
  // "New York City:" (persona/design P2, repeat 11-16 to 11-18: a Utah page's footer filed it under NYC).
  const isCam = ([p]) => /^ski\/.+-conditions\.html$/.test(p);
  const row = (name, guides) => `<li><span class="guide-directory-city">${escHtml(name)}:</span> ${guides.map(([p, label]) => link(prefix, p, label, current)).join('<span aria-hidden="true"> · </span>')}</li>`;
  const all = destinations.flatMap((d) => d.guides);
  const small = SMALL_MOUNTAINS.map((slug) => all.find(([p]) => p === `ski/${slug}-conditions.html`)).filter(Boolean)
    .sort(([, a], [, b]) => a.localeCompare(b));
  const directory = destinations.map((d) => row(d.name, d.guides.filter((g) => !isCam(g) && !(d.skiHub && /-conditions\.html$/.test(g[0])))))
    .concat(row("Free museum days", FREE_MUSEUM_GUIDES))
    .concat(row("Theme parks with small kids", THEME_PARK_GUIDES))
    .concat(row("Flying with a baby", [...BABY_AIRLINE_GUIDES, CAR_SEAT_GUIDE]))
    .concat(row("Cheapest time to go", CHEAPEST_TIME_GUIDES))
    .concat([["Eastern ski conditions", true], ["Midwest and western ski conditions", false]].map(([name, east]) => {
      const list = small.filter(([, label]) => SMALL_EAST.test(label) === east).map(([p, label]) => [p, label.replace(/ conditions \(/, " (")]);
      return list.length ? row(name, list) : "";
    }))
    .join("");
  return `<footer class="site-footer"><p>${escHtml(note)}</p><nav class="guide-directory" aria-label="All family guides"><h2>All family guides</h2><ul>${directory}</ul></nav><p class="footer-links">${link(prefix, "news/", "Family travel news", current)}<span aria-hidden="true"> · </span>${link(prefix, "findings/", "What we found", current)}<span aria-hidden="true"> · </span>${link(prefix, "about.html", "How our family travel guides are built", current)}<span aria-hidden="true"> · </span>${link(prefix, "privacy.html", "Privacy", current)}<span aria-hidden="true"> · </span>${link(prefix, "terms.html", "Terms", current)}</p></footer>`;
}

// Related guides plus footer, for templates that end their page with the footer.
export function siteEnd(prefix, current, options) {
  return `${relatedGuides(prefix, current)}${siteFooter(prefix, current, options)}`;
}

// Removes the shared chrome so page-specific tests can measure only the page's own content.
export function stripSiteChrome(html) {
  return html
    .replace(/<a class="skip-link" href="#main">[^<]*<\/a>/, "")
    .replace(/<header class="site-header">[\s\S]*?<\/header>/, "")
    .replace(/<nav class="related-guides"[\s\S]*?<\/nav>/, "")
    .replace(/<footer class="site-footer">[\s\S]*?<\/footer>/, "");
}
