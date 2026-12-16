import { readFileSync } from "node:fs";
import { join } from "node:path";
import { fileURLToPath } from "node:url";
import { test } from "node:test";
import assert from "node:assert/strict";
import { stripSiteChrome } from "./page-generation/site-chrome.mjs";

const root = fileURLToPath(new URL("../", import.meta.url));
const pagePath = join(root, "site", "where-to-stay", "san-diego-family-hotels.html");
const html = readFileSync(pagePath, "utf8");

test("publishes the San Diego family hotel page as an indexable comparison guide", () => {
  const sitemap = readFileSync(join(root, "site", "sitemap.xml"), "utf8");

  assert.match(html, /<link rel="canonical" href="https:\/\/familytripwise\.com\/where-to-stay\/san-diego-family-hotels\.html">/);
  assert.doesNotMatch(html, /<meta[^>]+name=["']robots["'][^>]+noindex/i);
  assert.equal((sitemap.match(/https:\/\/familytripwise\.com\/where-to-stay\/san-diego-family-hotels\.html/g) || []).length, 1);
  assert.match(html, /<title>Top Family Hotels in San Diego: 12 Options by Trip Style<\/title>/);
  assert.match(html, /<h1>San Diego Family Hotels<\/h1>/);
  assert.match(html, /Hotel facts checked:<\/strong> November 14 to December 15, 2026; some booking-site pages are October copies \(dates in each card\)/);
  assert.match(html, /Online-review themes sampled:<\/strong> July 18-21, 2026/);
  assert.equal((html.match(/type="application\/ld\+json">/g) || []).length, 1); // the page's own schema; the sitewide tag is checked in site-schema.test.mjs
  assert.doesNotMatch(html, /"@type":"FAQPage"/);
});

test("covers 12 named hotel options with dated price samples and map links", () => {
  const hotelNames = [
    "Bahia Resort Hotel",
    "San Diego Mission Bay Resort",
    "Hyatt Regency Mission Bay Spa and Marina",
    "Paradise Point Resort &amp; Spa",
    "Catamaran Resort Hotel and Spa",
    "Homewood Suites San Diego Downtown/Bayside",
    "LEGOLAND Hotel or Castle Hotel",
    "Loews Coronado Bay Resort",
    "La Jolla Shores Hotel",
    "Hotel del Coronado",
    "The Dana on Mission Bay",
    "Manchester Grand Hyatt San Diego"
  ];

  for (const name of hotelNames) {
    assert.match(html, new RegExp(name.replace(/[.*+?^${}()|[\]\\]/g, "\\$&")));
  }

  // Q19 (D26, 2026-11-02): July samples are gone; each row shows Google Hotels family-of-4 prices or says none.
  for (const range of ["$340-$630+", "$375-$500+", "$270-$350+", "$240-$360+", "$395-$740+", "$265-$350+", "$235-$360+", "$350-$550+", "$600-$900+", "$250-$400+", "$300-$450+"]) {
    assert.ok(!html.includes(range), range);
  }
  const table = html.match(/<table class="comparison-table hotel-comparison sd-compare nyc-compare chi-compare">[\s\S]*?<\/table>/)[0];
  assert.equal((table.match(/<td><strong>[^<]* a night<\/strong>/g) || []).length, 11);
  assert.equal((table.match(/<td><strong>No price shown<\/strong><br><small>on Nov 21/g) || []).length, 1);
  assert.ok(html.includes("Fri $222, Sat $256 · 2 nights ≈ $478. Fri also $256 in another search"));
  assert.ok(html.includes("Castle Hotel only. Both LEGOLAND hotels also sell packages"));
  // G13 2026-12-15: every hotel compares the room for 4, nightly fee, parking, breakfast and pool.
  for (const label of ["Room for 4", "Nightly hotel fee", "Parking a day", "Breakfast", "Pool"]) assert.equal((html.match(new RegExp(`<dt>${label}</dt>`, "g")) || []).length, 12, label);
  assert.equal((table.match(/Hotel fee: /g) || []).length, 10);
  assert.equal((table.match(/No fee listed/g) || []).length, 2);
  // Both nights priced only (10 hotels): 478 + 2 x 55.08 fee, free parking; 543 + 2 x 65 valet, no fee listed.
  assert.equal((html.match(/<dt>2 nights with a car<\/dt>/g) || []).length, 10);
  assert.match(html, /Bahia up to ≈ \$588 \(with its hotel fee\)\. Homewood ≈ \$673 \(with valet\)/);
  assert.match(html, /exterior renovation runs until June 5, 2027/);
  assert.doesNotMatch(html, /August 17, 2026|Aug 17/);
  assert.doesNotMatch(html, /Older 1-night|Jul 18\)|July 18 or 21/);
  const answer = html.match(/<section id="san-diego-hotel-answer"[\s\S]*?<\/section>/)[0];
  const glance = html.match(/<section id="san-diego-budget-glance"[\s\S]*?<\/section>/)[0];
  assert.match(glance, /Family of 4, Fri–Sun, Jan 22–24, 2027 \(estimate\)/);
  assert.match(glance, /From ≈ \$272<\/strong> Downtown hotels <small>\(Homewood, 2 nights ≈ \$543; group\sup\sto\s\$415 a night\)/);
  assert.match(glance, /From ≈ \$638<\/strong> Coronado and La Jolla <small>\(Hotel del, 2 nights ≈ \$1,276; Loews \$362, Saturday only, no Friday price; no\sprice\sshown: La Jolla Shores\)/);
  assert.ok(html.indexOf('id="san-diego-budget-glance"') < html.indexOf('id="san-diego-hotel-answer"'));
  assert.equal((answer.match(/<span class="pick-chip">/g) || []).length, 6);
  assert.match(answer, /<strong>Main catch:<\/strong> 10 of the 12 charge a nightly hotel fee, about \$29–\$63\. Google may not include it\./);
  assert.match(answer, /<strong>Parking:<\/strong> free at Bahia, \$35–\$65 a day elsewhere/);
  assert.match(html, /Google Hotels, family of 5 \(2 adults and [^<]*a night[^<]*seen November 21, 2026/);
  assert.doesNotMatch(html, /November 8-13|1,355\.19|1,647\.58|271\.04|329\.52/);
    assert.match(html, /https:\/\/www\.google\.com\/maps\/search\/\?api=1&amp;query=Bahia%20Resort%20Hotel%20San%20Diego/);
  assert.match(html, /<dt>One base or split\?<\/dt>/);
  assert.match(html, /Keep one San Diego base when most days are around the city or coast/);
  assert.match(html, /Compare a short North County split only when LEGOLAND anchors the trip and park-hotel downtime may justify moving rooms/);
  assert.match(html, /Mission Bay means bay access; Catamaran adds nearby Pacific Beach; La Jolla Shores is the direct ocean-beach option/);
  assert.match(html, /Verify date-specific drive and traffic plus the same-date room, parking, and package total/);
  assert.doesNotMatch(html, /<dt>Hotels covered<\/dt>/);
  assert.equal((html.match(/<dl class="snapshot sd-routing">[\s\S]*?<\/dl>/g)?.[0].match(/<dt>/g) || []).length, 1);
  const quickPicks = html.match(/<div class="quick-pick-grid hotel-pick-grid">([\s\S]*?)<\/div>/)?.[1] || "";
  assert.match(quickPicks, /Bahia suite or Hyatt slides/);
  assert.match(quickPicks, /Start with Bahia when a family suite and bay downtime matter/);
  assert.match(quickPicks, /start with Hyatt when waterslides are the hotel-day priority/);
  assert.match(quickPicks, /<span>Bay plus Pacific Beach<\/span><strong>Catamaran Resort<\/strong>/);
  assert.doesNotMatch(quickPicks, /Six different stay shapes|Mission Bay Resort for a wading pool|Paradise Point for scale|The Dana for clearer room-capacity details/);
  assert.equal((html.match(/<article class="quick-pick">/g) || []).length, 6);
  assert.equal((html.match(/<details class="detail-card hotel-card" id="san-diego-hotel-\d+"/g) || []).length, 12);
  assert.equal((html.match(/<summary>Themes in sampled online reviews<\/summary>/g) || []).length, 12);
  assert.equal((html.match(/<summary>Room details, fees and what to confirm<\/summary>/g) || []).length, 12);
  assert.doesNotMatch(html, /<h2>How to use this page<\/h2>/);
  assert.match(html, /small directional sample/);
  assert.match(html, /not representative ratings/);
  assert.doesNotMatch(html, /What online reviews commonly mention|recurring positives and concerns/);
  assert.doesNotMatch(html, /review[- ]signal/i);
  // G13 2026-11-14: the wading pool was not in the official text read Nov 14, so the page asks instead of asserting it.
  // G13 2026-12-08: room pages re-read Dec 8; still no wading pool in the text.
  assert.match(html, /heated pool and hot tub \(the children(?:'|&#39;)s wading pool seen in August was not in the text read Nov 14 or Dec 8, so ask\)/i);
  assert.match(html, /Shore House page re-read Dec 8, 2026/);
  assert.doesNotMatch(html, /Castle Hotel page last read Aug 17|room capacities last read Aug 17|sofa-bed details by room last read Aug 17/);
  assert.match(html, /parking availability and billed days/i);
  assert.doesNotMatch(html, /La Jolla Shores[^]*?current construction, pool\/deck operations/i);
  assert.match(html, /three heated pools \(two family pools and one adult pool\), no-reservation Coronado Village shuttle service/i);
  assert.match(html, /resort fee \$45 a room a night plus tax \(was \$42 on 2026-10-06\)\. Parking per the FAQ: self \$50 or valet \$55 a night, each plus tax/i);
  assert.doesNotMatch(html, /amenities page still says \$47 self-parking|\$45\/\$55 parking|which self-parking figure applies/i);
  assert.match(html, /no-reservation Coronado Village shuttle service/i);
  assert.match(html, /second rooftop pool is closed for renovation, with no reopening date posted/i);
  assert.match(html, /whether the second rooftop pool has reopened/i);
  assert.doesNotMatch(html, /December 2026 fourth-floor/i);
  assert.match(html, /Official pages list a \$46 fee included in the rate, \$49 doorstep parking a night/i);
  assert.match(html, /The FAQ lists a \$48 resort fee and no parking charge/i);
  assert.doesNotMatch(html, /Bedding wording conflicts/i);
  assert.doesNotMatch(html, /\$48 resort fee includes one-vehicle parking/i);
  assert.equal((html.match(/The range uses older public examples/g) || []).length, 0);
});

test("starts with the comparison, retaining one trip-style surface before media", () => {
  const tripStyleIndex = html.indexOf("Pick the closest trip style");
  const reviewStatusIndex = html.indexOf('aria-label="Review status"');
  const mediaIndex = html.indexOf('class="container media-section hero-photo-section"');

  const comparisonIndex = html.indexOf('id="hotel-comparison"');
  assert.ok(reviewStatusIndex < comparisonIndex);
  assert.ok(comparisonIndex < tripStyleIndex);
  // G14 (owner 2026-10-29): the credited photo now sits at the top, before the review status and comparison.
  assert.ok(html.indexOf("</h1>") < mediaIndex && mediaIndex < reviewStatusIndex);
  assert.equal((html.match(/Pick the closest trip style/g) || []).length, 1);
  assert.doesNotMatch(html, /Start with the kind of trip you want/);
  assert.doesNotMatch(html, /For Mission Bay water time, compare the six bay resorts/);
  assert.equal((html.match(/<article class="quick-pick">/g) || []).length, 6);
  assert.equal((stripSiteChrome(html).match(/href="\.\.\/where-to-stay\/san-diego-with-kids\.html"/g) || []).length, 1);
  assert.match(html, /Compare San Diego stay areas first/);
  assert.ok(html.indexOf("Compare San Diego stay areas first") > comparisonIndex);
  assert.equal((html.match(/<dl class="snapshot sd-routing">/g) || []).length, 1);
  assert.ok(html.indexOf('<dl class="snapshot sd-routing">') > comparisonIndex);
  assert.ok(html.indexOf("One base or split?") > comparisonIndex);
  assert.ok(html.indexOf("One base or split?") < html.indexOf("Compare San Diego stay areas first"));
});

test("map check lists hotels by area with Google Maps links and embeds no personal map (O49)", () => {
  assert.doesNotMatch(html, /google\.com\/maps\/d\/|19tptDfcCGkrLLpofrO8ponPdeCefQKc|class="google-my-map"|\bPOC\b/);
  assert.equal((html.match(/<iframe/g) || []).length, 0);
  assert.match(html, /<h2>The 12 hotels by area, each opens in Google Maps<\/h2>/);
  assert.match(html, /aria-label="San Diego hotels by area"/);
  for (const area of ["Mission Bay", "Pacific Beach", "Downtown", "Carlsbad / LEGOLAND", "Coronado", "La Jolla Shores"]) {
    assert.match(html, new RegExp(`<dt>${area}</dt>`));
  }
  const mapSection = html.slice(html.indexOf("The 12 hotels by area"), html.indexOf("<p class=\"eyebrow\">Hotel cards</p>"));
  assert.equal((mapSection.match(/google\.com\/maps\/search\/\?api=1/g) || []).length, 12);
  assert.match(html, /https:\/\/www\.hyatt\.com\/grand-hyatt\/en-US\/sanrs-manchester-grand-hyatt-san-diego\/faqs/);
  assert.match(html, /https:\/\/www\.loewshotels\.com\/coronado-bay-resort\/faqs/);
  assert.match(html, /https:\/\/www\.ljshoreshotel\.com\/faqs\//);
  assert.doesNotMatch(html, /class="san-diego-schematic-map"|schematic-marker|Schematic map for clustering/i);
  assert.doesNotMatch(html, /maps\.googleapis\.com|key=YOUR_API_KEY|maps\/embed\/v1/i);
});

test("avoids affiliate, ordinal ranking, generic tradeoff blocks, and unsupported claims", () => {
  assert.doesNotMatch(html, /affiliate/i);
  assert.doesNotMatch(html, /#1|No\. 1|number one/i);
  assert.doesNotMatch(html, /safest hotel|quietest hotel|guaranteed family|personally verified/i);
  assert.doesNotMatch(html, /\b\d+\s*(?:minute|minutes|mile|miles)\b/i);
  assert.doesNotMatch(html, /human-review-gated|Evidence status|researched candidates|Research-based and source-dated/i);
  assert.doesNotMatch(html, /<h4>Tradeoffs to check<\/h4>/i);
  assert.doesNotMatch(html, /<dt>Planning band<\/dt>/i);
  assert.doesNotMatch(html, /<th>Fees\/parking signal<\/th>/i);
  assert.doesNotMatch(html, /book now|reserve now|get deal|check availability/i);
  assert.match(html, /Pick the closest trip style/);
  assert.doesNotMatch(html, /universal winner|Release boundary|human-review question/i);
});
