import assert from "node:assert/strict";
import { readFileSync } from "node:fs";
import test from "node:test";
import { dcItineraryPath, dcItineraryCheckedOn, dcOlderFacts, dcVenues, dcMetro, washingtonDcItineraryPage, dcItineraryMaintenance, dcCapitolHillSources } from "./page-generation/washington-dc-itinerary-page.mjs";
import { stripSiteChrome } from "./page-generation/site-chrome.mjs";

const read = (path) => readFileSync(path, "utf8");
const html = read(`site/${dcItineraryPath}`);
const research = read("docs/research/washington-dc-itinerary-facts-2026-12-17.md") + read("docs/research/dc-ankylosaurus-skull-2026-12-17.md");

test("DC itinerary is generated, canonical, in the sitemap and linked from the DC hotels page", () => {
  assert.equal(html, washingtonDcItineraryPage());
  assert.match(html, /<link rel="canonical" href="https:\/\/familytripwise.com\/family-itinerary\/washington-dc-with-kids.html">/);
  assert.equal(html.split('<main id="main">').length - 1, 1);
  assert.ok(read("site/sitemap.xml").includes(`<loc>https://familytripwise.com/${dcItineraryPath}</loc>`));
  const hotels = stripSiteChrome(read("site/where-to-stay/washington-dc-family-hotels.html"));
  assert.ok(hotels.includes('href="../family-itinerary/washington-dc-with-kids.html"'));
  assert.ok(html.includes('href="../where-to-stay/washington-dc-family-hotels.html"'));
});

test("short answer leads with the plan, the pass catch and observed costs only", () => {
  const box = html.match(/<section id="dc-itinerary-answer"[\s\S]*?<\/section>/)[0];
  assert.equal((box.match(/<p>/g) || []).length, 3);
  assert.match(box, /free pass for every person, babies included/);
  assert.match(box, /\$30–40 per vehicle/);
  assert.match(box, /\$1\.00 fee each/);
  assert.match(box, /2 adults and kids 4 and 8/);
  assert.match(box, /\$4 booked ahead/);
});

test("every venue card carries an official source and the observation date; research record lists every source", () => {
  assert.equal(dcItineraryCheckedOn, "2026-12-17");
  for (const venue of dcVenues) {
    const card = html.match(new RegExp(`<article class="detail-card" id="venue-${venue.id}">[\\s\\S]*?</article>`))[0];
    assert.ok(card.includes(`href="${venue.source}"`), venue.id);
    assert.match(card, /Official fact, checked December 17, 2026 unless dated/);
    assert.ok(research.includes(`| ${venue.source} `) || research.includes(`| ${venue.source} (`), venue.source);
  }
  for (const [url] of dcVenues.flatMap((venue) => venue.extraSources || [])) assert.ok(research.includes(url), url);
  assert.ok(research.includes(dcMetro.source));
  assert.ok(html.includes(`href="${dcMetro.source}"`));
});

test("page makes no route, stroller-practicality, firsthand or forward review-date claims", () => {
  const text = stripSiteChrome(html).replace(/<[^>]+>/g, " ");
  assert.doesNotMatch(text, /stroller[- ]friendly|minute walk|\bwe (visited|stayed|tried)\b|review (by|before)|recheck by/i);
  assert.match(text, /We have not tested walking times, stroller routes or queues/);
  assert.match(text, /planning estimates/);
});

test("maintenance clock is dated and never renews facts", () => {
  const before = dcItineraryMaintenance("2026-10-26");
  assert.equal(before.evidence_state, "not-yet-observed-at-report-date");
  const after = dcItineraryMaintenance("2027-01-01");
  assert.equal(after.automatic_fact_renewal, false);
  assert.ok(after.official.filter((row) => row.checked_on <= "2026-12-17").every((row) => row.freshness.state === "review-due"));
  const fresh = dcItineraryMaintenance("2026-12-18").official;
  assert.ok(fresh.filter((row) => row.checked_on === "2026-12-17").length >= 8);
  assert.ok(fresh.filter((row) => row.checked_on === "2026-12-17").every((row) => row.freshness.state === "within-review-interval"));
  // sources not re-read on 2026-12-17 keep their own older date
  assert.deepEqual(fresh.filter((row) => row.checked_on < "2026-12-14").map((row) => row.checked_on).sort(), ["2026-11-20", "2026-12-04", "2026-12-04", "2026-12-04"]);
});

test("facts not re-read keep their older date; American History hours come from its visit page again", () => {
  for (const row of dcOlderFacts) assert.ok(row.checked_on < "2026-12-17");
  const space = html.match(/<article class="detail-card" id="venue-air-and-space">[\s\S]*?<\/article>/)[0];
  assert.match(space, /Gallery opening release<\/a> \(read November 20\)/);
  const history = html.match(/<article class="detail-card" id="venue-american-history">[\s\S]*?<\/article>/)[0];
  assert.match(history, /10:00 a\.m\.–5:30 p\.m\. daily; closed Christmas Day/);
  assert.doesNotMatch(history, /undated|fact sheet/);
  const text = stripSiteChrome(html).replace(/<[^>]+>/g, " ");
  assert.doesNotMatch(text, /there is no storage|October 27|Ocean Terrace closes at 3/);
  assert.match(text, /its visit page mentions no lockers or bag storage/);
  assert.match(text, /the hours page says 4 p\.m\. \(last entry 3:30 p\.m\.\); the visit page and FAQ say 3:30 p\.m\./);
  const rows = dcItineraryMaintenance("2026-12-18").official;
  assert.equal(rows.find((row) => row.url.includes("wonderplace")).checked_on, "2026-12-17");
  assert.equal(rows.find((row) => row.url.includes("wamo/planyourvisit/hours")).checked_on, "2026-12-04");
  assert.equal(rows.find((row) => row.url.includes("seven-year-transformation")).checked_on, "2026-11-20");
});

test("Monument closure days and the Air and Space gallery release are dated, not forward claims", () => {
  const text = stripSiteChrome(html).replace(/<[^>]+>/g, " ");
  assert.doesNotMatch(text, /November 11|November 26|Thanksgiving/);
  // Dec 8 (the only date the two NPS pages disagreed on, read Dec 4) has passed: no expired conflict, no undated "updated July 1".
  assert.doesNotMatch(text, /updated July 1|December 8/);
  assert.match(text, /NPS lists no other closure day for the rest of 2026 and no 2027 days yet/);
  assert.match(text, /closes about one maintenance day a month, and no 2027 days are posted yet/);
  assert.match(text, /visit page says the renovation is complete/);
});

test("Natural History cafés and the Ankylosaurus skull (read Dec 17) follow the calendar", () => {
  const on = (day) => stripSiteChrome(washingtonDcItineraryPage(day)).replace(/<[^>]+>/g, " ");
  const now = on("2026-12-18");
  assert.match(now, /Ocean Terrace \(first floor\) opens only Dec 26 to Jan 3/);
  assert.match(now, /rare Ankylosaurus skull/);
  assert.match(on("2027-01-03"), /Ankylosaurus/);
  const after = on("2027-01-04");
  assert.doesNotMatch(after, /Ankylosaurus|Dec 26 to Jan 3/);
  assert.match(after, /Ocean Terrace \(first floor\) is closed until March 1, 2027/);
  assert.doesNotMatch(on("2027-03-01"), /closed until March 1/);
});

test("Capitol Hill swap comes only from dated official pages and claims no route, stroller or age rule", () => {
  const gap = readFileSync("docs/research/dc-itinerary-serp-gap-2026-12-31.md", "utf8");
  for (const [url, name, on] of dcCapitolHillSources) {
    assert.ok(gap.includes(url), url);
    assert.match(on, /^2026-12-(15|31)$/);
    assert.ok(html.includes(`href="${url}">${name}</a> (read `), url);
  }
  assert.match(html, /<span>Capitol Hill for any day<\/span><p>Botanic Garden: free, no tickets; indoor Conservatory 10 a\.m\.–5 p\.m\. daily/);
  assert.match(html, /Library of Congress: free timed tickets; closed Sundays, Mondays and some federal holidays\./);
  assert.doesNotMatch(html, /Capitol Hill[^<]*(minute|walk|stroller[- ]friendly)/);
});
