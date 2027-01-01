import assert from "node:assert/strict";
import { readFileSync } from "node:fs";
import test from "node:test";
import { bostonItineraryPath, bostonItineraryCheckedOn, bostonVenues, bostonTransit, bostonTrailSources, bostonItineraryPage, bostonItineraryMaintenance } from "./page-generation/boston-itinerary-page.mjs";
import { stripSiteChrome } from "./page-generation/site-chrome.mjs";

const read = (path) => readFileSync(path, "utf8");
const html = read(`site/${bostonItineraryPath}`);
const research = read("docs/research/boston-itinerary-facts-2026-12-05.md");

test("Boston itinerary is generated, canonical, in the sitemap and linked from the Boston hotels page", () => {
  assert.equal(html, bostonItineraryPage());
  assert.match(html, /<link rel="canonical" href="https:\/\/familytripwise.com\/family-itinerary\/boston-with-kids.html">/);
  assert.equal(html.split('<main id="main">').length - 1, 1);
  assert.ok(read("site/sitemap.xml").includes(`<loc>https://familytripwise.com/${bostonItineraryPath}</loc>`));
  const hotels = stripSiteChrome(read("site/where-to-stay/boston-family-hotels.html"));
  assert.ok(hotels.includes('href="../family-itinerary/boston-with-kids.html"'));
  assert.ok(hotels.includes('id="rest"'));
  assert.ok(html.includes('href="../where-to-stay/boston-family-hotels.html#rest"'));
});

test("short answer leads with the plan, the weekday/stroller catch and observed costs only", () => {
  const box = html.match(/<section id="boston-itinerary-answer"[\s\S]*?<\/section>/)[0];
  assert.equal((box.match(/<p>/g) || []).length, 3);
  assert.match(box, /closed Tuesdays/);
  assert.match(box, /Wednesday–Sunday only/);
  assert.match(box, /Museum of Science \$122 and Children's Museum \$96/);
  // Aquarium: 2 x $39.95 + 2 x $30.95 (ticket page read Dec 25) = $141.80; with the Museum of Science $122 = $263.80.
  assert.match(box, /Swap in the Aquarium \(≈ \$142\) for the Children's Museum: ≈ \$264/);
  assert.doesNotMatch(box, /USD|check its ticket site/);
});

test("every venue card carries an official source and the observation date; research record lists every source", () => {
  assert.equal(bostonItineraryCheckedOn, "2026-12-05");
  for (const venue of bostonVenues) {
    const card = html.match(new RegExp(`<article class="detail-card" id="venue-${venue.id}">[\\s\\S]*?</article>`))[0];
    assert.ok(card.includes(`href="${venue.source}"`), venue.id);
    assert.equal(venue.extraSource?.[2] ?? bostonItineraryCheckedOn, bostonItineraryCheckedOn, venue.id);
    assert.match(card, venue.checkedOn ? /Official visitor page<\/a> checked December 17, 2026/ : venue.diningSource ? /Official visitor page<\/a> checked December 5, 2026/ : /Official fact, checked December 5, 2026/);
    if (venue.diningSource) {
      assert.ok(read("docs/research/boston-itinerary-serp-gap-2026-12-31.md").includes(venue.diningSource[0].replace("https://", "")), venue.diningSource[0]);
      assert.ok(card.includes(`href="${venue.diningSource[0]}">${venue.diningSource[1]}</a> checked December 31, 2026`), venue.id);
    }
    assert.ok(research.includes(venue.source), venue.source);
    if (venue.extraSource) assert.ok(research.includes(venue.extraSource[0]), venue.extraSource[0]);
    if (venue.priceSource) {
      assert.ok(read("docs/research/boston-aquarium-prices-2026-12-25.md").includes(venue.priceSource[0]), venue.priceSource[0]);
      assert.ok(card.includes(`href="${venue.priceSource[0]}"`) && card.includes("Ticket prices</a> checked December 25, 2026"), venue.id);
    }
  }
  assert.ok(research.includes(bostonTransit.source));
  assert.ok(html.includes(`href="${bostonTransit.source}"`));
});

test("page makes no route, stroller-practicality, firsthand, re-entry or forward review-date claims it cannot support", () => {
  const text = stripSiteChrome(html).replace(/<[^>]+>/g, " ");
  assert.doesNotMatch(text, /stroller[- ]friendly|minute walk|\bwe (visited|stayed|tried)\b|review (by|before)|recheck by/i);
  assert.match(text, /We have not tested walking times, stroller routes or queues/);
  assert.match(text, /planning estimates/);
  assert.match(text, /does not state a re-entry rule/);
  assert.match(text, /Closed for the season/);
  assert.doesNotMatch(text, /2027 (season|fares?) (is|are|runs?)/i);
});

test("maintenance clock is dated and never renews facts", () => {
  assert.equal(bostonItineraryMaintenance("2026-10-26").evidence_state, "not-yet-observed-at-report-date");
  const after = bostonItineraryMaintenance("2026-12-20");
  assert.equal(after.automatic_fact_renewal, false);
  assert.ok(after.official.filter((row) => row.checked_on <= "2026-12-20").every((row) => row.freshness.state === (["2026-12-05", "2026-11-14"].includes(row.checked_on) ? "review-due" : "within-review-interval")));
  assert.ok(bostonItineraryMaintenance("2026-12-26").official.filter((row) => row.checked_on === "2026-12-25").every((row) => row.freshness.state === "within-review-interval"));
  const later = { "https://www.neaq.org/visit/": "2026-12-17", "https://www.neaq.org/visit/tickets/": "2026-12-25", ...Object.fromEntries(bostonTrailSources.map(([url, , on]) => [url, on])), "https://www.mos.org/visit/food-and-beverage": "2026-12-31", "https://bostonchildrensmuseum.org/visit/food-lodging/": "2026-12-31", "https://www.pier6boston.com/": "2026-12-31" };
  assert.ok(after.official.every((row) => row.checked_on === (later[row.url] ?? "2026-12-05")));
  assert.ok(bostonItineraryMaintenance("2026-12-14").official.filter((row) => row.checked_on === "2026-12-05").every((row) => row.freshness.state === "within-review-interval"));
  assert.ok(bostonItineraryMaintenance("2026-12-05").official.filter((row) => row.checked_on === "2026-12-05").every((row) => row.freshness.state === "within-review-interval"));
});

test("Swan Boats facts keep their source labels; Aquarium price line carries no stale load claim", () => {
  const card = html.match(/<article class="detail-card" id="venue-swan-boats">[\s\S]*?<\/article>/)[0];
  assert.match(card, /the operator says it reopens Saturday, April 17, 2027/i);
  assert.match(card, /no year stated/);
  assert.doesNotMatch(html, /did not load for us/);
});

test("Freedom Trail swap cites the official Trail and NPS pages and claims no price, time or stroller verdict", () => {
  assert.match(html, /site 15 of 16 on the 2\.5-mile, red-lined Freedom Trail/);
  assert.match(html, /Junior Ranger badge/);
  for (const [url] of bostonTrailSources) assert.ok(html.includes(url.replace(/&/g, "&amp;")), url);
  assert.match(html, /Freedom Trail facts:<\/strong>[^<]*<a[^>]*>Freedom Trail Foundation visit page<\/a> and <a[^>]*>its 2025 brochure<\/a>, read December 31, 2026; the <a[^>]*>National Park Service Junior Ranger page<\/a> as of November 14, 2026/);
  const card = html.match(/<article class="quick-pick"><span>Add the Freedom Trail on Day 3<\/span><p>([^<]*)<\/p>/)[1];
  assert.match(card, /finish its checklist/);
  assert.doesNotMatch(card, /\$|\bfree\b|minute|hour|stroller/i);
  assert.match(html, /no walking time or stroller advice, and no handbook price/);
});

test("Day 1 named lunch is the Museum's own Riverview Café, dated Dec 31, with no price or kids' menu claimed", () => {
  const mos = bostonVenues.find((venue) => venue.id === "museum-of-science");
  assert.deepEqual(mos.diningSource, ["https://www.mos.org/visit/food-and-beverage", "Eating at the Museum", "2026-12-31"]);
  assert.match(html, /<h4>Lunch<\/h4><p>Riverview Café in the Museum \([^<]*usually 11 a\.m\.–3:30 p\.m\., no holiday hours listed\)/);
  assert.match(html, /<a href="https:\/\/www\.mos\.org\/visit\/food-and-beverage">Eating at the Museum<\/a> checked December 31, 2026/);
  assert.match(html, /No prices, kids&#39; menu or holiday hours listed\./);
  assert.doesNotMatch(html, /Riverview Café[^<]*\$\d/);
  assert.ok(bostonItineraryMaintenance("2026-12-31").official.some(({ url, checked_on }) => url.endsWith("/food-and-beverage") && checked_on === "2026-12-31"));
});

test("Day 2 lunch uses the Children's Museum's own food page (Dec 31): own lunch in its eating areas, no café or deal terms claimed", () => {
  const bcm = bostonVenues.find((venue) => venue.id === "childrens-museum");
  assert.deepEqual(bcm.diningSource, ["https://bostonchildrensmuseum.org/visit/food-lodging/", "Food and Lodging", "2026-12-31"]);
  const html = read("site/family-itinerary/boston-with-kids.html");
  assert.match(html, /<h4>Lunch<\/h4><p>Children&#39;s Museum: bring lunch to its indoor eating areas or the Milk Bottle Plaza/);
  assert.doesNotMatch(html, /Ask the Children&#39;s Museum about bringing lunch/);
  assert.doesNotMatch(html, /free cookie|free fries|15% off/);
});

test("Day 3 named lunch is Pier 6 from its own page, dated Dec 31, with no price, distance or holiday hours claimed", () => {
  assert.match(html, /<h4>Lunch<\/h4><p>Pier 6 in Charlestown \(1 8th St\.\) opens at 11 a\.m\. on the ship&#39;s days|<h4>Lunch<\/h4><p>Pier 6 in Charlestown \(1 8th St\.\) opens at 11 a\.m\. on the ship(?:'|&#x27;|&apos;)s days/);
  assert.ok(html.includes('href="https://www.pier6boston.com/">Pier 6 hours and menus</a> checked December 31, 2026'));
  assert.doesNotMatch(html, /Pier 6[^<]*(\$\d|minute|walk|stroller)/);
  assert.doesNotMatch(html, /Eat before or after the ship\./);
});
