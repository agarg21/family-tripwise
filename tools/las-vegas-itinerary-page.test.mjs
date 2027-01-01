import assert from "node:assert/strict";
import { cpSync, mkdtempSync, readFileSync, readdirSync, rmSync, statSync } from "node:fs";
import { tmpdir } from "node:os";
import { dirname, join, relative } from "node:path";
import test from "node:test";
import { fileURLToPath } from "node:url";

import { upgradePriorityPages } from "./upgrade-priority-pages.mjs";
import { createFamilyHotelPages } from "./page-generation/family-hotel-pages.mjs";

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
  assert.match(html, /Ticket prices and hours read:<\/strong> December 9 to 16, 2026\. <strong>Older:<\/strong> museum visitor tips, November 7, 2026/);
  // G13 rank 12 (Dec 8): the July 23 route-source date is gone (Visit Las Vegas + High Roller FAQ re-read; Red Rock overview link-only).
  assert.doesNotMatch(html, /July 23, 2026/);
});

test("gives three real days, five costed swaps and three rules, all in plain sight or one tap away", () => {
  const html = readFileSync(join(root, "site", target), "utf8");
  assert.doesNotMatch(html, /Quick route decisions/);
  assert.equal((html.match(/<article class="detail-card itinerary-plan">/g) || []).length, 3);
  assert.equal((html.match(/<h4>Tickets for 4<\/h4>/g) || []).length, 3);
  assert.equal((html.match(/<article class="plan-card">/g) || []).length, 3);
  assert.equal((html.match(/<article class="activity-card faq-card">/g) || []).length, 3);
  assert.equal((html.match(/<tbody>[\s\S]*?<\/tbody>/)?.[0].match(/<tr>/g) || []).length, 5);

  for (const required of [
    "Day 1: the Strip for free",
    "Day 2: Downtown",
    "Day 3: sharks on the South Strip",
    "Swap a day for weather, age or budget",
    "Three rules for a calmer trip",
    "Plan the rest of the trip"
  ]) assert.ok(html.includes(required), required);

  for (const blocked of [
    "Nap-friendly structure",
    "Condensed weekend plan",
    "toddler, teen, and rainy-day variants",
    "Vdara Hotel &amp; Spa",
    "Hilton Grand Vacations Club Paradise",
    "Best 1-day plan",
    "pool-led",
    "safest",
    "stroller-friendly"
  ]) assert.doesNotMatch(html, new RegExp(blocked, "i"));
});

test("pool advice is a dated observation and does not send swimmers to closed pools", () => {
  const html = readFileSync(join(root, "site", target), "utf8");
  const start = html.indexOf('<section class="container page-section rank-ready-section itinerary-base-handoff"');
  const section = html.slice(start, html.indexOf("</section>", start));
  assert.ok(start > html.indexOf("Swap a day for weather, age or budget"));
  assert.ok(start < html.indexOf("Three rules for a calmer trip"));
  assert.equal((section.match(/<article class="quick-pick">/g) || []).length, 3);
  assert.match(section, /On December 15, 2026, Mandalay Bay and Resorts World each had one pool open, 9 a\.m\. to 4 p\.m\. Mandalay Bay's wave pool and lazy river were closed/);
  assert.match(section, /about \$24 to \$32 for all four for each 24 hours/);
  assert.match(section, /\.\.\/where-to-stay\/las-vegas-with-kids\.html/);
  assert.match(section, /\.\.\/where-to-stay\/las-vegas-family-hotels\.html/);
  assert.doesNotMatch(section, /guaranteed pool|always move/i);
});

test("aligns schema, visible FAQ, sources, image, and all four cluster routes", () => {
  const html = readFileSync(join(root, "site", target), "utf8");
  const blocks = schemas(html);
  const itemList = blocks.find((block) => block["@type"] === "ItemList");
  const faq = blocks.find((block) => block["@type"] === "FAQPage");

  assert.equal(itemList.name, "Las Vegas family itinerary days");
  assert.deepEqual(itemList.itemListElement.map((item) => item.name), [
    "Day 1: the Strip for free",
    "Day 2: Downtown",
    "Day 3: sharks on the South Strip"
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
    "www.blm.gov/programs/national-conservation-lands/nevada/red-rock-canyon-national-conservation-area/planning-your-visit",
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

test("leads with a family-of-4 ticket plan and dated facts", () => {
  const html = readFileSync(join(root, "site", target), "utf8");
  const box = html.match(/<section id="las-vegas-itinerary-answer" class="container answer-box"[\s\S]*?<\/section>/)?.[0] || "";
  assert.ok(html.indexOf('id="las-vegas-itinerary-answer"') < html.indexOf('class="container media-section"'));
  assert.ok(html.indexOf('class="container media-section"') < html.indexOf('class="container trust-panel"'));
  assert.match(box, /opens at noon on Sundays and closes most Mondays and some holidays/);
  assert.match(box, /Many hotel pools close for winter/);
  assert.match(box, /2 adults, kids 6 and 10/);
  // Computed from the published prices: museum 4 x $20, Shark Reef 2 x $29.99 + 2 x $24.99.
  assert.match(box, /<p class="plan-figure">\$0 to \$190<\/p>/);
  assert.match(box, /1 day \$0</);
  assert.match(box, /2 days \u2248 \$80</);
  assert.match(box, /3 days \u2248 \$190</);
  assert.match(box, /With kids 2 and 4, three days is about \$140/);
  assert.match(box, /estimate/i);
  assert.match(box, /museum Dec 9; Shark Reef Dec 16 on Vegas\.com, a ticket seller, taxes and fees included/);
  assert.doesNotMatch(box, /USD/);
  const facts = html.match(/<section id="las-vegas-itinerary-answer-facts"[\s\S]*?<\/section>/)?.[0] || "";
  assert.equal((facts.match(/<li>/g) || []).length, 16);
  assert.match(facts, /Johnny Rockets at Flamingo Las Vegas[^<]*Open 24 Hours[\s\S]*?\(checked December 31, 2026\)/);
  assert.equal((facts.match(/\(checked December 31, 2026\)/g) || []).length, 3);
  assert.equal((facts.match(/\(checked December 16, 2026\)/g) || []).length, 7);
  assert.equal((facts.match(/\(checked December 11, 2026\)/g) || []).length, 1);
  assert.equal((facts.match(/\(checked December 9, 2026\)/g) || []).length, 3);
  assert.equal((facts.match(/\(checked November 7, 2026\)/g) || []).length, 1);
  assert.match(facts, /\$60 for anyone over 48 inches, taxes and fees included, on an October 17 copy of Expedia's page/);
  assert.match(facts, /through January 2, 2027/);
  for (const source of ["https://discoverykidslv.org/hours-directions/", "https://discoverykidslv.org/visit/buy-tickets/", "https://discoverykidslv.org/about/faq/", "https://www.springspreserve.org/visitor-information/tickets.html", "https://www.vegas.com/attractions/on-the-strip/mandalay-bay-shark-reef/"]) assert.ok(facts.includes(`href="${source}"`), source);
  assert.doesNotMatch(html, /August 3|stroller-friendly|review due|recheck by/i);
});

test("phone label on the swaps cost column keeps party and estimate", () => {
  const html = readFileSync(join(root, "site", target), "utf8");
  const css = readFileSync(join(root, "site", "styles.css"), "utf8");
  assert.match(html, /itinerary-pivot-comparison pivot-cost-column/);
  assert.match(css, /\.pivot-cost-column[^{]*td:nth-child\(4\)::before\s*\{\s*content: "Tickets for 4, estimate: "/);
});

test("review #12: swaps, facts and sources sit in closed blocks; the three days are open", () => {
  const html = readFileSync(join(root, "site", target), "utf8");
  assert.equal((html.match(/<details open>\s*<summary><h3>/g) || []).length, 3);
  assert.match(html, /<details class="deal-terms-details">\s*<summary>See 5 swaps with costs<\/summary>[\s\S]*?<tbody>/);
  assert.match(html, /<summary>How we checked: sources and dates<\/summary>[\s\S]*?class="source-list"/);
  assert.match(html, /<ul class="pick-list">[\s\S]*?Six areas by weekend price/);
});

test("the Bellagio garden is never shown as open after its holiday display without a check, and unread pages say so", () => {
  const html = readFileSync(join(root, "site", target), "utf8");
  assert.match(html, /holiday display ends January 2, 2027; after that, check it is open/);
  assert.doesNotMatch(html, /garden and light show all run in winter/);
  assert.equal((html.match(/\(hotel page, did not load\)/g) || []).length, 3);
});

test("the hotel line uses the stay page's record and leaves with its weekend sample", () => {
  const html = readFileSync(join(root, "site", target), "utf8");
  const stay = readFileSync(join(root, "site/where-to-stay/las-vegas-with-kids.html"), "utf8");
  const pages = createFamilyHotelPages({ esc: String, pageShell: () => "" });
  const live = pages.lasVegasItineraryHotelLine("2026-12-16");
  const total = live.match(/\$[\d,]+(?= at Vdara)/)?.[0];
  assert.ok(total);
  assert.match(live, /Both pools are closed for winter\. No car\? Take off about \$40 or \$80\./);
  assert.equal(pages.lasVegasItineraryHotelLine("2027-01-20"), "");
  if (html.includes("Hotel, 2 nights:")) assert.ok(html.includes(`${total} at Vdara`) && stay.includes(`${total}</strong> Vdara`));
});

test("names the casino rule for kids and the museum food rule, each from its own dated page (D83 LV gap, Dec 31)", () => {
  const html = readFileSync(join(root, "site", target), "utf8");
  assert.match(html, /<h4>Casino floors<\/h4><p>Nevada law bars anyone under 21 from gambling or loitering where games are played\. Our reading: walk through/);
  assert.match(html, /<h4>Lunch<\/h4><p>The museum allows snacks and water only in its break areas on floors 1 and 2, and no full meals\. Eat before, or after if you go at opening\.<\/p>/);
  assert.match(html, /leg\.state\.nv\.us\/nrs\/nrs-463\.html/);
  assert.match(html, /discoverykidslv\.org\/blog\/discovery-childrens-museum-guide\//);
  assert.match(html, /Museum guide posted February 20, 2026\./);
});
