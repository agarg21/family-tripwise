// The home page (G16, 2026-12-17; before that it was inline in generate-pages.mjs). Rendered by the full build and by the
// daily refresh, because its deal line, hotel figures and Christmas block change by date.
// Every figure comes from the record its own page uses: hotels from lowestWeekends() (the family-hotels and the
// rooms-by-setup pages together, so no linked page shows a lower total), the deal from spendSave().
import { latestNews } from "./news-pages.mjs";
import { CHRISTMAS_UNTIL, destinations, holidayGuides, siteHeader, siteFooter } from "./site-chrome.mjs";
import { contributorCredit } from "./contributors.mjs";
import { withLinkPreview } from "./link-previews.mjs";
import { placeSitePageHero } from "./hero-photos.mjs";
import { weekendTotals, studyToday, STUDY_SETS, STUDY_KIDS } from "./holiday-hotel-study.mjs";
import { allRoomSetups, roomSetupPrice } from "./room-setups-page.mjs";
import { currentChecks, isRealDeal, readDealChecks, spendSave } from "./deals-pages.mjs";
import { christmasHotelFinding } from "./findings-hub-page.mjs";

const e = (value) => String(value).replaceAll("&", "&amp;").replaceAll("<", "&lt;").replaceAll(">", "&gt;").replaceAll('"', "&quot;");
const usd = (n) => `$${Number(n).toLocaleString("en-US")}`;
const monthDay = (iso, month = "short") => new Date(`${iso}T12:00:00Z`).toLocaleDateString("en-US", { month, day: "numeric", timeZone: "UTC" });
export const citySlug = (name) => name.toLowerCase().replace(/[^a-z0-9]+/g, "-").replace(/^-|-$/g, "");

// One plain line per city, only facts its guide already states.
const CITY_LINES = {
  "Boston": "Museum days around nap time. Boarding the USS Constitution is free.",
  "Cancun": "Six all-inclusive resorts compared by room size and kids-club ages.",
  "Chicago": "Free: Lincoln Park Zoo, Millennium Park and Maggie Daley Park.",
  "Las Vegas": "Free: the Flamingo's wildlife habitat, the Bellagio garden and fountains.",
  "London": "Three two-bedroom apartments with kitchens, for up to 6 with a sofa bed.",
  "New York City": "Free: Central Park, the Staten Island Ferry and Brooklyn Bridge Park.",
  "Orlando": "Twelve outings beyond the theme parks, and suites near Disney and Universal.",
  "Puerto Vallarta": "Resorts for a family of 4, and suites that list room for 5.",
  "San Antonio": "Free: the Missions, Hemisfair's playground and the Japanese Tea Garden.",
  "San Diego": "Free: the beaches. Plus the zoo, SeaWorld and the LEGOLAND hotels.",
  "Washington, DC": "Free: the Smithsonian museums and the National Zoo (zoo passes required)."
};
const HOTEL_SHORT = {
  "The New Yorker Hotel": "The New Yorker, Penn Station",
  "Residence Inn by Marriott Boston Downtown/South End": "Residence Inn, Roxbury",
  "Homewood Suites by Hilton Chicago-Downtown": "Homewood Suites, Downtown",
  "Holiday Inn Resort Orlando Suites - Waterpark by IHG": "Holiday Inn Resort Orlando Suites",
  "Bahia Resort Hotel": "Bahia Resort, Mission Bay",
  "Embassy Suites by Hilton San Antonio Riverwalk Downtown": "Embassy Suites, Riverwalk",
  "Homewood Suites by Hilton Washington, D.C. Downtown": "Homewood Suites, Downtown",
  "Embassy Suites by Hilton Washington DC Convention Center": "Embassy Suites, Convention Center",
  "Excalibur Hotel & Casino": "Excalibur, on the Strip",
  "Sunscape Cancun Resort & Spa": "Sunscape Cancun",
  "Hilton Vallarta Riviera All-Inclusive Resort": "Hilton Vallarta Riviera"
};

// Hotels whose own guide says they also list a nightly hotel fee (Google may not include it).
const LISTS_FEE = new Set(["The New Yorker Hotel", "Excalibur Hotel & Casino", "Holiday Inn Resort Orlando Suites - Waterpark by IHG", "Bahia Resort Hotel", "Embassy Suites by Hilton San Antonio Riverwalk Downtown"]);
// What the figure is when it is not a plain hotel room, or why a city has none.
const PRICE_KIND = { "Cancun": "all-inclusive, 2 nights", "Puerto Vallarta": "resort, 2 nights" };
const PRICE_NOTE = { "Residence Inn by Marriott Boston Downtown/South End": "Ask which suite sleeps 4.", "Puerto Vallarta": "Ask if meals are included." };
const NO_PRICE = { "London": "Priced for a family of 6: totals are in the guide." };

// Each city's lowest both-nights total for 2 adults and kids 5 and 8 across every page we link from its card.
export function lowestWeekends(today = studyToday()) {
  const rooms = allRoomSetups().filter((data) => data.weekend.label === STUDY_SETS.weekend.label && data.party.adults === 2 && String(data.party.child_ages) === String(STUDY_KIDS));
  return destinations.filter((d) => !d.skiHub).map((d) => {
    const pages = new Set(d.guides.map(([path]) => path));
    const all = [
      ...weekendTotals(today).filter((c) => pages.has(c.page)).flatMap((c) => c.priced),
      ...rooms.filter((data) => pages.has(data.path)).flatMap((data) => data.hotels.flatMap((h) => {
        const p = roomSetupPrice(data, h, today);
        return p?.both ? [{ title: h.price_title, hotel: h.price_title, total: p.total, seen: p.seen, page: data.path, anchor: h.id }] : [];
      }))
    ].sort((a, b) => a.total - b.total);
    return { name: d.name, pages, priced: new Set(all.map((h) => h.title)).size, lowest: all[0] ?? null };
  });
}

function guideLabel(path, label) {
  if (/-with-teens\.html$/.test(path)) return "With teens";
  if (/-with-toddlers\.html$/.test(path)) return "With toddlers";
  if (/^things-to-do\//.test(path)) return "Things to do";
  if (/^family-itinerary\//.test(path)) return "Day-by-day plan";
  if (/-family-hotel-rooms\.html$/.test(path)) return "Rooms that fit 4+";
  if (/-family-resorts\.html$/.test(path)) return "Family resorts";
  if (path === "where-to-stay/london-family-hotels.html") return "Family apartments";
  if (/-family-hotels\.html$/.test(path)) return "Family hotels";
  if (/^where-to-stay\//.test(path)) return "Best areas to stay";
  return label;
}

const chip = (href, label) => `<a class="home-chip" href="${href}">${e(label)}</a>`;
const cities = () => destinations.filter((d) => !d.skiHub).sort((a, b) => a.name.localeCompare(b.name));

const cityLabel = (d) => (d.short === "NYC" ? d.name : d.short || d.name);

function cityCard(d, hotel, anyPrice) {
  const price = hotel?.lowest;
  const guides = d.guides.filter(([path]) => !path.startsWith("ski/"));
  return `          <article class="home-city" id="${citySlug(d.name)}">
            <h3>${e(cityLabel(d))}</h3>${price ? `
            <p class="home-price"><strong>≈ ${usd(price.total)}</strong> ${PRICE_KIND[d.name] ?? "hotel, 2 nights"} <span><a href="./${price.page}${price.anchor ? `#${price.anchor}` : ""}">${e(HOTEL_SHORT[price.title] ?? price.hotel)}</a>, ${hotel.priced > 1 ? `lowest of ${hotel.priced}` : "the only one priced"}.${LISTS_FEE.has(price.title) ? " Lists a nightly fee too." : ""}${PRICE_NOTE[price.title] ?? PRICE_NOTE[d.name] ? ` ${PRICE_NOTE[price.title] ?? PRICE_NOTE[d.name]}` : ""}</span></p>` : anyPrice && NO_PRICE[d.name] ? `
            <p class="home-price"><span>${e(NO_PRICE[d.name])}</span></p>` : ""}
            <p>${e(CITY_LINES[d.name])}</p>
            <ul class="home-links" role="list">${guides.map(([path, label]) => `<li><a href="./${path}">${e(guideLabel(path, label))}</a></li>`).join("")}</ul>
          </article>`;
}

// The biggest priced, real saving (OWNER D22). An offer open to everyone goes before one limited to some residents
// (v2.eligibility), which the /deals/ hub may still list first with that limit beside it.
export function topDeal(today, checks = readDealChecks()) {
  return currentChecks(checks, today).filter((c) => isRealDeal(c, today))
    .sort((a, b) => Boolean(a.v2.eligibility) - Boolean(b.v2.eligibility) || spendSave(b, today).save - spendSave(a, today).save || a.id.localeCompare(b.id))[0] ?? null;
}

export function homePage(today = studyToday()) {
  const finding = christmasHotelFinding(today);
  const hotels = lowestWeekends(today);
  const hotelFor = (d) => hotels.find((h) => h.name === d.name);
  const seen = hotels.filter((h) => h.lowest).map((h) => h.lowest.seen).sort();
  // "Not sure where?" names the three lowest totals above; it goes with the prices.
  const cheapest = hotels.filter((h) => h.lowest).sort((a, b) => a.lowest.total - b.lowest.total).slice(0, 3);
  const deal = topDeal(today);
  const saving = deal && spendSave(deal, today);
  const christmas = today <= CHRISTMAS_UNTIL;
  const skiCities = destinations.flatMap((d) => d.guides.filter(([path]) => path.startsWith("ski/skiing-near-")).map(([path]) => [path, d.short || d.name]));
  return placeSitePageHero(withLinkPreview(`<!doctype html>
<html lang="en">
  <head>
    <meta charset="utf-8">
    <meta name="viewport" content="width=device-width, initial-scale=1">
    <title>Family Tripwise: Family Travel Planning by City</title>
    <meta name="description" content="Family Tripwise helps parents plan where to stay, what to do, and realistic itineraries with kids.">
    <link rel="canonical" href="https://familytripwise.com/">
    <link rel="stylesheet" href="./styles.css">
  </head>
  <body>
    ${siteHeader("./")}
    <main id="main" class="home-page">
      <section class="page-hero">
        <div class="container">
          <p class="eyebrow">Free family travel guides</p>
          <h1>Plan better trips with kids</h1>
          <p>Family hotels in ${cities().length} cities, plus things to do and day plans in most. Most prices are for a family of 4.</p>
          <nav class="home-chips" aria-label="Pick a city">${cities().map((d) => chip(`#${citySlug(d.name)}`, cityLabel(d))).join("")}</nav>
          <p class="home-now-line"><strong>Right now:</strong> ${christmas ? `<a href="#christmas">Christmas with kids</a> · ` : ""}<a href="./this-week/">This week's events</a> · <a href="./deals/">Deals</a> · <a href="./ski/">Ski reports</a></p>
        </div>
      </section>
      <section class="container page-section" id="destinations" aria-labelledby="home-cities-title">
        <h2 id="home-cities-title">Pick your city</h2>${seen.length ? `
        <p class="home-basis">Lowest 2-night total of the hotels we priced for 2 adults and kids 5 and 8, ${e(STUDY_SETS.weekend.label)}. Google Hotels estimates, not quotes, seen ${monthDay(seen[0])}${seen.at(-1) !== seen[0] ? ` to ${monthDay(seen.at(-1))}` : ""}, ${seen.at(-1).slice(0, 4)}; taxes, resort fees and parking may be extra.</p>` : ""}${christmas ? "" : `
        <p class="home-basis">For your next holiday trip: <a href="./holidays/holiday-hotel-prices-family-of-4.html">see where hotel prices jumped over the holidays</a>.</p>`}
        <div class="home-grid">
${cities().map((d) => cityCard(d, hotelFor(d), seen.length > 0)).join("\n")}${cheapest.length === 3 ? `
          <aside class="home-city home-unsure" aria-labelledby="home-unsure-title">
            <h3 id="home-unsure-title">Not sure where yet?</h3>
            <p>Lowest hotel prices above (hotel fees may be extra):</p>
            <ul>${cheapest.map((h) => `<li><a href="#${citySlug(h.name)}">${e(cityLabel(destinations.find((d) => d.name === h.name)))}</a> ≈ ${usd(h.lowest.total)}</li>`).join("")}</ul>
            <p>Flights, food and parking not included.</p>
          </aside>` : ""}
        </div>
      </section>
      <section class="container page-section" aria-labelledby="home-now-title">
        <h2 id="home-now-title">Happening now</h2>
        <div class="home-grid home-grid-now">${christmas ? `
          <article class="home-city" id="christmas">
            <h3>Christmas with kids</h3>
            <p>Lights, Santa and what's open on Christmas Day, with the cost for a family of 4 where prices are posted.</p>
            <div class="home-chips">${holidayGuides.map(([path, label]) => chip(`./${path}`, label)).join("")}${chip("./holidays/holiday-hotel-prices-family-of-4.html", "Holiday hotel prices")}</div>
          </article>` : ""}
          <article class="home-city">
            <h3><a href="./deals/">Family travel deals, checked</a></h3>${deal ? `
            <p class="home-price home-save"><strong>Save ≈ ${usd(saving.save)}</strong> <span>${e(deal.operator)} ${e(deal.category.toLowerCase())}, over ${e(deal.v2.spend_save.unit_short)}${deal.v2.eligibility ? ` (${e(deal.v2.eligibility)})` : ""}. Estimate for ${e(saving.party)} (checked ${monthDay(deal.observed_on)}${deal.v2.saver_flag ? `; ${e(deal.v2.saver_flag.replace(/^May/, "may"))}` : ""}). <a href="./deals/${e(deal.id)}.html">See the math and what it leaves out</a></span></p>` : ""}
            <p>We list an offer only when it saves at least 5% against booking the same trip without it.</p>
          </article>
          <article class="home-city">
            <h3><a href="./news/">Family travel news</a></h3>
            <p>Price, date and rule changes, checked on official pages.</p>${latestNews(today).length ? `
            <ul class="home-links home-news" role="list">${latestNews(today).map((n) => `<li><a href="./${n.path}">${n.html}</a></li>`).join("")}</ul>` : ""}
          </article>
          <article class="home-city">
            <h3><a href="./findings/">What we found</a></h3>
${finding ? `
            <p class="holiday-answer-figure"><strong>${e(finding.figure)}</strong><small>The same ${finding.hotels} ${e(finding.city)} hotels, a holiday weekend vs January; ${e(finding.lowCity)} ${e(finding.lowFigure)}. Family of 4, estimates.</small></p>` : ""}
            <p>Our own dated price checks for a family of 4, with the data.</p>
          </article>
          <article class="home-city">
            <h3><a href="./this-week/">This week's family events</a></h3>
            <p>Dated events and ticket deadlines by city, with costs where they are published.</p>
          </article>
          <article class="home-city">
            <h3><a href="./ski/">Ski resorts with kids</a></h3>
            <p>Is it open, the snow forecast, kids' lessons and ticket prices, resort by resort. Or start from home:</p>
            <div class="home-chips">${skiCities.map(([path, label]) => chip(`./${path}`, label)).join("")}</div>
          </article>
        </div>
      </section>
      <section class="container page-section home-trust" aria-labelledby="home-trust-title">
        <h2 id="home-trust-title">Can you trust this?</h2>
        <ul>
          <li>Prices, hours and rules in our guides come with a date and a source. Hotel prices are Google Hotels estimates.</li>
          <li>How they're made: our guides are AI-assisted research from dated official sources, not firsthand visits.</li>
          <li>When we can't confirm something, the page says what to check before you book.</li>
        </ul>
        ${contributorCredit().replaceAll('href="../', 'href="./')}
      </section>
    </main>
    ${siteFooter("./")}
  </body>
</html>
`), "index.html");
}

export function writeHomePage(writeSite, today = studyToday()) {
  writeSite("index.html", homePage(today));
}
