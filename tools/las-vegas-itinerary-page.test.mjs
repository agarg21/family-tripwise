import assert from "node:assert/strict";
import { cpSync, mkdtempSync, readFileSync, readdirSync, rmSync, statSync } from "node:fs";
import { tmpdir } from "node:os";
import { dirname, join, relative } from "node:path";
import test from "node:test";
import { fileURLToPath } from "node:url";

import { upgradePriorityPages } from "./upgrade-priority-pages.mjs";

const root = join(dirname(fileURLToPath(import.meta.url)), "..");
const target = "family-itinerary/las-vegas-with-kids.html";

function schemas(html) {
  return [...html.matchAll(/<script type="application\/ld\+json">([\s\S]*?)<\/script>/g)].map((match) => JSON.parse(match[1]));
}

function filesUnder(directory, base = directory) {
  return readdirSync(directory).flatMap((name) => {
    const path = join(directory, name);
    return statSync(path).isDirectory() ? filesUnder(path, base) : [relative(base, path)];
  });
}

test("keeps one canonical, indexable Las Vegas family-itinerary page", () => {
  const html = readFileSync(join(root, "site", target), "utf8");
  const sitemap = readFileSync(join(root, "site", "sitemap.xml"), "utf8");

  assert.match(html, /<title>Las Vegas Itinerary With Kids: 1, 2 and 3 Day Plans<\/title>/);
  assert.match(html, /<h1>Las Vegas Itinerary With Kids: Realistic 1, 2 and 3 Day Plans<\/h1>/);
  assert.match(html, /<link rel="canonical" href="https:\/\/familytripwise\.com\/family-itinerary\/las-vegas-with-kids\.html">/);
  assert.doesNotMatch(html, /<meta[^>]+name="robots"[^>]+noindex/i);
  assert.equal((sitemap.match(/https:\/\/familytripwise\.com\/family-itinerary\/las-vegas-with-kids\.html/g) || []).length, 1);
  assert.match(html, /Official facts read:<\/strong> November 1 to December 8, 2026\. <strong>Older:<\/strong> Bellagio and Shark Reef pages, August 3, 2026/);
  // G13 rank 12 (Dec 8): the July 23 route-source date is gone (Visit Las Vegas + High Roller FAQ re-read; Red Rock overview link-only).
  assert.doesNotMatch(html, /July 23, 2026/);
});

test("renders one compact selection, execution, pivot, and stop-rule flow", () => {
  const html = readFileSync(join(root, "site", target), "utf8");
  assert.doesNotMatch(html, /Quick route decisions/);
  assert.equal((html.match(/<article class="detail-card itinerary-plan">/g) || []).length, 3);
  assert.equal((html.match(/<article class="plan-card">/g) || []).length, 4);
  assert.equal((html.match(/<article class="activity-card faq-card">/g) || []).length, 3);
  assert.equal((html.match(/<tbody>[\s\S]*?<\/tbody>/)?.[0].match(/<tr>/g) || []).length, 5);

  for (const required of [
    "One-day first look",
    "Two-day first trip",
    "Three-day balanced trip",
    "Change the plan for age, pool time, heat, nature, or budget",
    "Four rules that protect the itinerary",
    "Finish the activity and lodging decisions"
  ]) assert.match(html, new RegExp(required));

  for (const blocked of [
    "Nap-friendly structure",
    "Condensed weekend plan",
    "1-day, 2-day, 3-day, toddler, teen, and rainy-day variants",
    "Vdara Hotel &amp; Spa",
    "Hilton Grand Vacations Club Paradise",
    "Best 1-day plan",
    "safest",
    "stroller-friendly"
  ]) assert.doesNotMatch(html, new RegExp(blocked, "i"));
});

test("places one conditional pool-to-base handoff after the pivot and before stop rules", () => {
  const html = readFileSync(join(root, "site", target), "utf8");
  const start = html.indexOf('<section class="container page-section rank-ready-section itinerary-base-handoff"');
  const end = html.indexOf("</section>", start);
  const section = html.slice(start, end);

  assert.ok(start > html.indexOf("Change the plan for age, pool time, heat, nature, or budget"));
  assert.ok(start < html.indexOf("Four rules that protect the itinerary"));
  assert.equal((section.match(/<article class="quick-pick">/g) || []).length, 3);

  for (const required of [
    "Decide whether the pool changes the base",
    "Keep one central base",
    "Compare a South Strip pool-led base",
    "Price the hotel move before choosing it",
    "Check your hotel's guest access",
    "../where-to-stay/las-vegas-with-kids.html",
    "../where-to-stay/las-vegas-family-hotels.html"
  ]) assert.match(section, new RegExp(required));

  for (const blocked of [
    "guaranteed pool",
    "safest",
    "always move",
    "usually better"
  ]) assert.doesNotMatch(section, new RegExp(blocked, "i"));
});

test("aligns schema, visible FAQ, sources, image, and all four cluster routes", () => {
  const html = readFileSync(join(root, "site", target), "utf8");
  const blocks = schemas(html);
  const itemList = blocks.find((block) => block["@type"] === "ItemList");
  const faq = blocks.find((block) => block["@type"] === "FAQPage");

  assert.equal(itemList.name, "Las Vegas family itinerary lengths");
  assert.deepEqual(itemList.itemListElement.map((item) => item.name), [
    "One-day first look",
    "Two-day first trip",
    "Three-day balanced trip"
  ]);
  assert.equal(faq.mainEntity.length, 3);
  const visible = html.slice(0, html.indexOf('<script type="application/ld+json">'));
  for (const question of faq.mainEntity.map((item) => item.name)) {
    assert.ok(visible.includes(`<h3>${question}</h3>`), `FAQ is not visible: ${question}`);
  }

  for (const required of [
    "../things-to-do/las-vegas-with-kids.html",
    "../things-to-do/las-vegas-with-teens.html",
    "../where-to-stay/las-vegas-with-kids.html",
    "../where-to-stay/las-vegas-family-hotels.html",
    "bellagio.mgmresorts.com/en/entertainment/fountains-of-bellagio.html",
    "discoverykidslv.org/about/faq/",
    "www.blm.gov/programs/national-conservation-lands/nevada/red-rock-canyon",
    "images/las-vegas-bellagio-fountains.webp",
    "Chensiyuan",
    "creativecommons.org/licenses/by-sa/4.0/"
  ]) assert.match(html, new RegExp(required));
});

test("regeneration is idempotent and changes no unrelated site file", () => {
  const temp = mkdtempSync(join(tmpdir(), "family-tripwise-las-vegas-itinerary-"));
  const copy = join(temp, "site");
  cpSync(join(root, "site"), copy, { recursive: true });

  try {
    const before = new Map(filesUnder(copy).map((path) => [path, readFileSync(join(copy, path))]));
    upgradePriorityPages(copy);
    const afterFirst = new Map(filesUnder(copy).map((path) => [path, readFileSync(join(copy, path))]));
    upgradePriorityPages(copy);
    const afterSecond = new Map(filesUnder(copy).map((path) => [path, readFileSync(join(copy, path))]));

    assert.deepEqual(afterSecond, afterFirst);
    const changed = [...afterFirst].filter(([path, contents]) => !before.get(path)?.equals(contents)).map(([path]) => path);
    assert.deepEqual(changed, []);
  } finally {
    rmSync(temp, { recursive: true, force: true });
  }
});

test("leads with a family-of-4 ticket plan and dated official facts", () => {
  const html = readFileSync(join(root, "site", target), "utf8");
  const box = html.match(/<section id="las-vegas-itinerary-answer" class="container answer-box"[\s\S]*?<\/section>/)?.[0] || "";
  assert.ok(html.indexOf('id="las-vegas-itinerary-answer"') < html.indexOf('class="container media-section"'));
  assert.ok(html.indexOf('class="container media-section"') < html.indexOf('class="container trust-panel"'));
  assert.match(box, /closes most Mondays and major holidays, and opens at noon Sundays/);
  assert.match(box, /Springs Preserve closes Tuesdays and Wednesdays/);
  assert.match(box, /3-day order works if you arrive Tuesday to Saturday/);
  assert.match(box, /\(Downtown\)/);
  assert.match(box, /Omega Mart, from \u2248 \$180 for four plus any fees \(\$45 starting price a ticket, no child price shown, read Nov 1\)/);
  assert.match(box, /2 adults, kids 6 and 10/);
  assert.match(box, /\u2248 \$80 to \$140/);
  assert.match(box, /1 day \u2248 \$80/);
  assert.match(box, /3 days \u2248 \$140/);
  assert.match(box, /estimate/i);
  assert.match(box, /Prices read: DISCOVERY Nov 7, Springs Nov 2, Bellagio free \(Aug 3; Visit Las Vegas Dec 8\)\. Hotel, food, travel extra; taxes, fees unchecked\./);
  assert.doesNotMatch(box, /USD/);
  const facts = html.match(/<section id="las-vegas-itinerary-answer-facts"[\s\S]*?<\/section>/)?.[0] || "";
  assert.equal((facts.match(/<li>/g) || []).length, 9);
  assert.equal((facts.match(/\(checked December 8, 2026\)/g) || []).length, 2);
  assert.match(facts, /High Roller:<\/strong> A 30-minute ride[\s\S]*?lists no prices, hours or age rules/);
  assert.match(facts, /Bellagio Conservatory and fountains:<\/strong> Free to see on Bellagio's own pages \(read August 3, 2026\)/);
  assert.equal((facts.match(/\(checked November 7, 2026\)/g) || []).length, 5);
  assert.equal((facts.match(/\(checked November 3, 2026\)/g) || []).length, 1);
  assert.doesNotMatch(html, /read Oct 27|checked October 27/);
  assert.match(facts, /\$20 a private vehicle for the day\. A timed-entry reservation is required October 1 to May 31/);
  assert.match(facts, /href="https:\/\/discoverykidslv\.org\/about\/faq\/"/);
  assert.equal((facts.match(/\(checked November 2, 2026\)/g) || []).length, 1);
  assert.match(facts, /href="https:\/\/discoverykidslv\.org\/hours-directions\/"/);
  assert.match(facts, /href="https:\/\/discoverykidslv\.org\/visit\/buy-tickets\/"/);
  assert.match(facts, /href="https:\/\/www\.springspreserve\.org\/visitor-information\/tickets\.html"/);
  assert.doesNotMatch(html, /stroller-friendly|review due|recheck by/i);
});

test("phone label on the swaps cost column keeps party and estimate", () => {
  const html = readFileSync(join(root, "site", target), "utf8");
  const css = readFileSync(join(root, "site", "styles.css"), "utf8");
  assert.match(html, /itinerary-pivot-comparison pivot-cost-column/);
  assert.match(css, /\.pivot-cost-column[^{]*td:nth-child\(4\)::before\s*\{\s*content: "Tickets for 4, estimate: "/);
});

test("review #12: lower detail sits in closed blocks without dropping content", () => {
  const html = readFileSync(join(root, "site", target), "utf8");
  assert.equal((html.match(/<details open>\s*<summary><h3>/g) || []).length, 1);
  assert.match(html, /<details class="deal-terms-details">\s*<summary>See the 5 swaps, with ticket costs for 4<\/summary>[\s\S]*?<tbody>/);
  assert.match(html, /<summary>Central base, pool-led base or a hotel move<\/summary>[\s\S]*?Keep one central base/);
  assert.match(html, /<summary>See the 4 rules<\/summary>[\s\S]*?One main job per half day/);
  assert.match(html, /<summary>How we checked: sources, dates and what to confirm<\/summary>[\s\S]*?choose the route shape first[\s\S]*?class="source-list"/);
  assert.match(html, /AREA15 \(its home page\) and the Neon Museum visit FAQ re-read November 20, 2026/);
  assert.match(html, /<ul class="pick-list">[\s\S]*?Compare 12 current choices by age[\s\S]*?ten-hotel page for rough nightly totals/);
});
