import test from "node:test";
import assert from "node:assert/strict";
import { readFileSync } from "node:fs";
import { holidayCitiesData, validateForecast, holidayCityPage, holidayCityPath, validateHolidayCity, validateChristmasDinner, validateChristmasOpen, validateNewYears, openEvents, stepped, priceIsFresh, answerNote } from "./page-generation/holiday-city-page.mjs";
import { easternDate } from "./page-generation/sitemap.mjs";

const data = holidayCitiesData();
const sd = data.cities["san-diego"];
const by = Object.fromEntries(sd.events.map((ev) => [ev.id, ev]));

// G23 row 1: after the season the page keeps a dated past-season record (data-past-season sections, prices with read dates).
// The rules below (no stale dollars, no ended outing named) apply to the rest of the page.
const live = (html) => html.replace(/<section[^>]*data-past-season>[\s\S]*?<\/section>/g, "");

test("city records validate and family ranges follow their published prices", () => {
  assert.deepEqual(validateHolidayCity(sd), []);
  assert.equal(by.lightscape.cost_low, 2 * 28 + 2 * 18);
  assert.equal(by["north-pole-limited"].cost_low, 2 * 30 + 2 * 15);
  assert.equal(by["holiday-wonderland"].cost_low, 4 * 24);
  assert.equal(by["skating-by-the-sea"].cost_low, 4 * 35);
  assert.equal(by["skating-by-the-sea"].cost_high, 4 * 45);
  assert.equal(by["jungle-bells"].cost_low, 2 * 73 + 2 * 63);
  assert.equal(by["jungle-bells"].cost_high, 2 * 78 + 2 * 68);
  assert.equal(by["seaworld-christmas"].cost_low, Math.round(4 * 59.99));
  assert.equal(by["legoland-bricktacular"].cost_low, 4 * 69);
});

test("the page leads with what is free and the paid range", () => {
  const html = holidayCityPage("san-diego", data, "2026-11-04");
  assert.match(html, /≈ \$60 to \$292/); // the Swiss Winter Village ($60, read Dec 18) is now the lowest
  assert.match(html, /<strong>Free:<\/strong>/);
  assert.match(html, /From ≈ \$92/);
  assert.doesNotMatch(html.match(/<main[\s\S]*<\/main>/)[0], /not observed|Skate rental and museum|Chicago/i);
});

test("events drop after their dates", () => {
  const html = holidayCityPage("san-diego", data, "2026-12-06");
  assert.doesNotMatch(html, /id="december-nights"/);
  assert.match(html, /id="parade-of-lights"/);
  assert.equal(openEvents(sd, "2027-03-01").length, 0);
  assert.match(holidayCityPage("san-diego", data, "2027-03-01"), /What Ran in 2026/);
});

test("an old read hides every dollar figure", () => {
  const today = "2027-01-03";
  // Every season price was re-read Dec 8-15, so each still shows on Jan 3, its last night.
  assert.equal(priceIsFresh(by.lightscape, today), true);
  assert.match(holidayCityPage("san-diego", data, today).match(/<article id="wild-holidays"[\s\S]*?<\/article>/)[0], /\$272 to \$292/);
  // Aged to a Dec 1 read, every figure hides.
  const aged = structuredClone(data);
  for (const ev of aged.cities["san-diego"].events) ev.price_observed_on = ev.observed_on = "2026-12-01";
  assert.equal(priceIsFresh(aged.cities["san-diego"].events.find((ev) => ev.id === "lightscape"), today), false);
  // One figure left on Jan 3 is typed into a dated plan line, not read from a card: the Fleet museum, read Dec 17, gone after Jan 3.
  const main = holidayCityPage("san-diego", aged, today).match(/<main[\s\S]*<\/main>/)[0].replace(/≈(?:\s|&nbsp;)\$110 for(?:\s|&nbsp;)4/, "");
  assert.doesNotMatch(main, /\$\d/);
  assert.doesNotMatch(live(holidayCityPage("san-diego", aged, "2027-01-04").match(/<main[\s\S]*<\/main>/)[0]), /\$\d/);
  assert.match(main, /Check live/);
});

test("headings follow the count off season", () => {
  assert.doesNotMatch(holidayCityPage("san-diego", data, "2027-03-01"), /0.Outings|Family of 4 Cost/);
});

test("the committed page is the city page", () => {
  const committed = readFileSync(new URL(`../site/${holidayCityPath("san-diego")}`, import.meta.url), "utf8");
  assert.ok(committed.includes("Christmas in San Diego With Kids") || committed.includes("Christmas in San&nbsp;Diego With Kids"));
  assert.equal(committed.includes("Lightscape"), easternDate() <= "2027-01-03");
});

test("Orlando: family ranges follow their published prices and stale reads hide dollars", () => {
  const orl = data.cities.orlando;
  const o = Object.fromEntries(orl.events.map((ev) => [ev.id, ev]));
  assert.deepEqual(validateHolidayCity(orl), []);
  assert.equal(o["mickeys-party"].cost_low, 2 * 189 + 2 * 179);
  assert.equal(o["mickeys-party"].cost_high, 2 * 229 + 2 * 219);
  assert.equal(o["dazzling-nights"].cost_low, 2 * 35 + 2 * 33);
  assert.equal(o["seaworld-christmas"].cost_low, Math.round(4 * 69.99)); // offers page read Dec 15
  assert.equal(o["asian-lantern"].cost_low, Math.round(89.96)); // 4-pack, below 4 x $27.99
  assert.equal(o["icon-park"].cost_low, 4 * 35);
  assert.equal(o["legoland-bricktacular"].cost_low, 4 * 69); // $69 online offer read Dec 7, to Jan 3
  assert.equal(o["crayola-christmas"].cost_low, Math.round(4 * 30.99));
  assert.equal(o["gatorland-ho-down"].cost_low, Math.round(2 * 36.99 + 2 * 26.99));
  assert.equal(o["festival-of-trees"].cost_low, 2 * 23 + 2 * 15);
  const html = holidayCityPage("orlando", data, "2026-11-04");
  assert.match(html, /≈ \$50 to \$896/); // Leu Gardens by day, added Dec 18, is the lowest
  // Festival of Trees (Nov 14-22) leaves after its end; the range falls back to the Asian Lantern 4-pack ($89.96), below the Orlando Renaissance Festival
  // ($30 adults + $23 kids before fees, FAQ read Dec 9; Dec 12-20), below Southern Hill Farms ($27.94 x 4, read Dec 3).
  assert.equal(o["southern-hill-christmas-festival"].cost_low, Math.round(4 * 27.94));
  assert.equal(o["orlando-renaissance-festival"].cost_low, 2 * 30 + 2 * 23);
  assert.match(holidayCityPage("orlando", data, "2026-11-23"), /≈ \$50 to \$896/);
  assert.doesNotMatch(holidayCityPage("orlando", data, "2026-11-23"), /festival-of-trees/);
  assert.match(html, /where-to-stay\/orlando-family-hotels\.html/);
  // Magic Show price re-read Dec 6 stays fresh to its last show (Jan 2).
  // Dec 15 re-reads (Crayola, Dazzling Nights, SeaWorld, Now Snowing rides, Gaylord parking, SEA LIFE + Eye) and Gatorland's
  // Dec 14 read stay fresh to their last day; Wekiva's Nov 26 lines leave with its card after Dec 21; the Magic Show (Dec 6) ends Jan 2;
  // LEGOLAND Florida's $69 offer (read Dec 7) hides after Jan 3.
  const dec21 = holidayCityPage("orlando", data, "2026-12-21").match(/<main[\s\S]*<\/main>/)[0];
  // Dec 16: EPCOT ($806 since Dec 25; was $816, $204, $11.99), ice! ($107 to $165 and its ticket prices) and Universal's 3-day ticket (from Dec 21: $452 to $478 each) joined, then the
  // New Year's Eve table: Science Center $102 online / $114 at the door, Boxi Park $45 ($15 ahead, $20 at the door).
  // Dec 17: the Christmas Day dinner table (6 places, its own test below) joined.
  // Dec 18: Leu Gardens by day, Snowcat Ridge and Kennedy Space Center (their own test below) joined.
  // Dec 20: the Jan 1 to 3 plan joined ($174 in tickets; Snowcat Ridge from $168 on Friday).
  // Dec 20: the indoor Christmas Day table joined (its own test below); it leaves after Dec 25.
  assert.deepEqual([...new Set(dec21.match(/\$[\d.,]+/g))].sort(), ["$1,808", "$1,912,", "$10", "$10,", "$102", "$107", "$11", "$11.25", "$11.99", "$112", "$114", "$124", "$126", "$128", "$129", "$135", "$136", "$138", "$140", "$15", "$15,", "$150", "$159", "$16", "$164", "$165", "$168", "$174", "$175", "$176", "$18.99", "$19", "$19,", "$19.99", "$190", "$192", "$199.", "$20", "$200", "$202", "$204", "$208", "$214", "$22.22", "$22.50", "$230", "$24", "$240", "$252", "$26.99", "$266,", "$269", "$276", "$28.57", "$28.87", "$280", "$286", "$286,", "$288", "$29.96", "$29.99", "$297", "$3", "$30", "$30.99", "$302", "$304", "$31.22", "$31.50", "$31.95", "$33", "$33.", "$338", "$35", "$35,", "$36.22", "$36.99", "$360", "$38", "$38.46", "$38.99", "$40", "$40.95", "$40.95,", "$43.95", "$44", "$45", "$45,", "$46.22", "$46.50", "$47.95", "$49", "$49.99", "$5", "$50", "$51", "$51.95", "$516", "$521", "$55", "$6", "$64.99", "$67", "$67.", "$68.95", "$680", "$69", "$69.99", "$7", "$720", "$74", "$77", "$77,", "$80", "$806", "$806.", "$846", "$85", "$86", "$89.99", "$920", "$98"]);
  // Wekiva Island: the admission fee has no stated unit, so it stays in Ticket details and the figure says Check live.
  const wek = holidayCityPage("orlando", data, "2026-11-26");
  assert.match(wek, /\$5 admission fee but doesn&#39;t say if it is per person or per car/);
  assert.doesNotMatch(holidayCityPage("orlando", data, "2026-12-22"), /wekiva/);
  assert.deepEqual([...new Set(holidayCityPage("orlando", data, "2026-12-30").match(/<main[\s\S]*<\/main>/)[0].match(/\$[\d.,]+/g))].sort(), ["$1,808", "$1,912,", "$10", "$10,", "$102", "$107", "$11.25", "$11.99", "$112", "$114", "$124", "$128", "$129", "$136", "$140", "$15", "$15,", "$164", "$165", "$168", "$174", "$19", "$19,", "$19.99", "$192", "$199.", "$20", "$200", "$204", "$208", "$214", "$22.22", "$24", "$266,", "$276", "$280", "$288", "$297", "$3", "$30.99", "$31.22", "$33", "$33.", "$35", "$35,", "$36.22", "$360", "$38", "$38.99", "$40.95", "$40.95,", "$43.95", "$44", "$45", "$45,", "$46.22", "$47.95", "$49", "$49.99", "$5", "$50", "$51", "$51.95", "$516", "$55", "$6", "$64.99", "$67", "$67.", "$680", "$69", "$69.99", "$7", "$720", "$77", "$77,", "$806", "$806.", "$846", "$85", "$89.99", "$920"]);
  assert.deepEqual([...new Set(holidayCityPage("orlando", data, "2027-01-03").match(/<main[\s\S]*<\/main>/)[0].match(/\$[\d.,]+/g))].sort(), ["$1,808", "$1,912", "$1,912,", "$10,", "$102", "$107", "$11.25", "$124", "$128", "$129", "$136", "$140", "$15", "$15,", "$165", "$19", "$19,", "$19.99", "$208", "$22.22", "$24", "$266,", "$27.99", "$276", "$280", "$297", "$3", "$30.99", "$31.22", "$33", "$33.", "$34.95", "$35", "$35,", "$36.22", "$38", "$38.99", "$44", "$46.22", "$49", "$50", "$51", "$516", "$55", "$6", "$64.99", "$69", "$69.99", "$89.96", "$90"]);
  // Jan 4 (SeaWorld's last event day): SeaWorld (tickets Dec 15, Dinner with Santa Dec 13).
  assert.deepEqual([...new Set(holidayCityPage("orlando", data, "2027-01-04").match(/<main[\s\S]*<\/main>/)[0].match(/\$[\d.,]+/g))].sort(), ["$128", "$19.99", "$27.99", "$280", "$44", "$69.99", "$89.96", "$90"]);
  // Jan 5 to Feb 14: only the lantern festival is open (back Jan 2 after the flood; tickets re-read Jan 2). After Feb 14: no priced outing.
  for (const d of ["2027-01-05", "2027-01-15"]) assert.deepEqual([...new Set(holidayCityPage("orlando", data, d).match(/<main[\s\S]*<\/main>/)[0].match(/\$[\d.,]+/g))].sort(), ["$27.99", "$89.96", "$90"]);
  assert.doesNotMatch(live(holidayCityPage("orlando", data, "2027-02-15").match(/<main[\s\S]*<\/main>/)[0]), /\$\d/);
  assert.doesNotMatch(holidayCityPage("orlando", data, "2026-11-10"), /id="[^"]*san-diego/);
});

test("a paused outing (venue shut, no reopening date) leaves the page from its date; a dated news line says why", () => {
  const orl = data.cities.orlando;
  const ids = (d) => openEvents(orl, d).map((ev) => ev.id);
  assert.ok(ids("2026-12-14").includes("asian-lantern"));
  for (const d of ["2027-01-02", "2027-02-01"]) assert.ok(ids(d).includes("asian-lantern"), `${d}: back after paused.until`);
  assert.match(holidayCityPage("orlando", data, "2027-01-02"), /id="asian-lantern"[\s\S]*?price checked Jan 2/);
  for (const d of ["2026-12-15", "2026-12-31", "2027-01-01"]) {
    assert.ok(!ids(d).includes("asian-lantern"));
    assert.doesNotMatch(holidayCityPage("orlando", data, d), /#asian-lantern|id="asian-lantern"|Lantern night/);
  }
  assert.match(holidayCityPage("orlando", data, "2026-12-15"), /Asian Lantern Festival: back Sat Jan 2<\/a>: the Central Florida Zoo in Sanford, shut by flooding since Nov 23, said it would welcome guests back Dec 31 and lantern nights from Sat Jan 2/);
  const bad = { ...orl, events: orl.events.map((ev) => (ev.id === "asian-lantern" ? { ...ev, paused: { from: "soon" } } : ev)) };
  assert.ok(validateHolidayCity(bad).some((x) => /paused needs/.test(x)));
  const badUntil = { ...orl, events: orl.events.map((ev) => (ev.id === "asian-lantern" ? { ...ev, paused: { ...ev.paused, until: "2026-12-01" } } : ev)) };
  assert.ok(validateHolidayCity(badUntil).some((x) => /paused until/.test(x)));
});

test("San Antonio: family ranges follow their published prices and stale reads hide dollars", () => {
  const sa = data.cities["san-antonio"];
  const o = Object.fromEntries(sa.events.map((ev) => [ev.id, ev]));
  assert.deepEqual(validateHolidayCity(sa), []);
  assert.equal(o.illuminate.cost_low, Math.round(2 * (29.99 + 3) + 2 * (26.99 + 3)));
  assert.equal(o["six-flags"].cost_low, 4 * 35);
  // Zoo FAQ (read Dec 15): $30-$40 ages 12+, $24-$31 ages 3-11; Christmas Day is an $8 Community Locals Day.
  assert.deepEqual([o["zoo-lights"].cost_low, o["zoo-lights"].cost_high], [2 * 30 + 2 * 24, 2 * 40 + 2 * 31]);
  assert.equal(o["zoo-lights"].cost_steps[0].cost_low, 4 * 8);
  assert.equal(o["zoo-lights"].cost_steps[1].cost_high, 142);
  assert.equal(o["pearl-ice-rink"].cost_low, 4 * 20);
  assert.equal(o["river-boat"].cost_low, Math.round(3 * 22.19 + 10.28)); // child price is ages 1 to 5 only (three guides, Dec 19)
  assert.equal(o.caverns.cost_low, Math.round(2 * 26.99 + 2 * 18.99));
  assert.equal(o.seaworld.cost_low, Math.round(4 * 49.99));
  const html = holidayCityPage("san-antonio", data, "2026-11-04");
  assert.match(html, /≈ \$32 to \$200/);
  assert.match(html, /No strollers, ice chests or carriers/
  );
  assert.match(html, /<a class="holiday-nowrap" href="#holiday-table-title">all free outings<\/a>/); // names 2 of 8 (design P2, 12-20)
  // Dec 14-15 reads: the zoo costs ≈ $32 only on Christmas Day; dollars hold to Jan 14 and hide after.
  const zoo = (d) => holidayCityPage("san-antonio", data, d).match(/id="zoo-lights"[\s\S]*?<\/article>/)[0];
  assert.match(zoo("2026-12-24"), /≈ \$108 to \$142/);
  assert.match(zoo("2026-12-25"), /≈ \$32<small>/);
  assert.match(zoo("2026-12-26"), /≈ \$108 to \$142/);
  assert.doesNotMatch(zoo("2026-12-26"), /\$8 a person/);
  assert.match(holidayCityPage("san-antonio", data, "2027-01-02"), /From ≈ \$140<small>[^<]*price checked Dec 15/);
  // Third-party prices sit beside "Check live" only while fresh; older reads hide on their own clocks; no holiday wording lingers.
  const on = (d) => holidayCityPage("san-antonio", data, d);
  assert.match(on("2026-12-26"), /Check live<small><b class="holiday-outside">from \$18<\/b> a ticket, per a news report/);
  assert.doesNotMatch(on("2026-12-27"), /from \$18\b|\$18<\/b>/); // the ice! news price; The DoSeum's own $18 ticket stays
  assert.match(on("2026-12-19"), /\$42 lowest seat/);
  // The Christmas Day dinner section has its own $168 row (Fogo de Chão); everywhere else the old show price must be gone.
  const noDinner = (html) => html.replace(/<section class="container page-section" aria-labelledby="christmas-dinner">[^]*?<\/section>/, "");
  assert.doesNotMatch(noDinner(on("2026-12-20")), /\$42 lowest seat|\$168/);
  assert.doesNotMatch(on("2026-12-26"), /Christmas Day|Christmas Eve/);
  assert.doesNotMatch(on("2027-01-02"), /Good to know:<\/strong>\s*<\/p>/);
  assert.doesNotMatch(live(holidayCityPage("san-antonio", data, "2027-01-15").match(/<main[\s\S]*<\/main>/)[0]), /\$\d/);
});

test("Washington, DC: family ranges follow their published prices and stale reads hide dollars", () => {
  const dc = data.cities["washington-dc"];
  const o = Object.fromEntries(dc.events.map((ev) => [ev.id, ev]));
  assert.deepEqual(validateHolidayCity(dc), []);
  assert.equal(o.zoolights.cost_low, 4 * 10);
  assert.equal(o["mount-vernon"].cost_low, 2 * 58 + 36);
  assert.equal(o.meadowlark.cost_low, 4 * 19);
  assert.equal(o.meadowlark.cost_high, 4 * 24); // two NOVA Parks pages, read Dec 9: $23 (ticket page) vs $24 (event page) Dec 4-31; the range keeps the higher
  // Enchant and the Nutcracker: only a family guide's prices (Dec 6), labelled, outside the range.
  assert.equal(o.enchant.cost_low, undefined);
  assert.match(o.enchant.outside_price, new RegExp(`\\$${2 * 28 + 2 * 19} for 4, per Mommy Poppins`));
  assert.match(o["twb-nutcracker"].outside_price, new RegExp(`\\$${4 * 49} for 4, per Mommy Poppins`));
  assert.equal(o["building-museum-rink"].cost_low, 2 * 15 + 2 * 12 + 4 * 5);
  const html = holidayCityPage("washington-dc", data, "2026-11-04");
  assert.match(html, /≈ \$30 to \$152/);
  assert.match(html, /family-itinerary\/washington-dc-with-kids\.html/);
  assert.match(html, /[Ss]elect nights/);
  assert.match(html, /≈ \$38 for 4 on Jan 2 \(\$46 to \$48 on Dec 14\)/);
  const dec15 = holidayCityPage("washington-dc", data, "2026-12-15");
  assert.match(dec15, /≈ \$92 to \$96<small>tickets for 4, estimate; \$23 to \$24 each, Dec 4 to 31/);
  assert.match(holidayCityPage("washington-dc", data, "2027-01-02"), /≈ \$76 to \$96<small>tickets for 4, estimate; \$19 each online/);
  assert.match(dec15, /Kids Night Jan 2: one free child 2 to 12 per paying guest, so ≈ \$38 for 4/);
  assert.match(dec15, /10 a\.m\. to 5 p\.m\. Closed Dec 25\. Open until 8 p\.m\. on Dec 15, 17, 22 and 29\./);
  assert.doesNotMatch(dec15, /Kids Nights Dec 14|Dec 8, 10|Dec 5 \(morning\)/);
  assert.match(html, /Two NOVA Parks pages differ for Dec 4 to 31: \$23 each on the ticket page, \$24 on the event page/);
  // Bull Run prices re-read Dec 15, ZooLights/Meadowlark Dec 9, Mount Vernon Dec 10: still shown Dec 20, hidden once that read passes 30 days.
  assert.match(holidayCityPage("washington-dc", data, "2026-12-20"), /≈ \$40<small>tickets for 4, estimate; \$10 each/);
  // Dec 9 reads, and Bull Run's Dec 15 one, are still fresh on the last night (Jan 3).
  const jan3 = holidayCityPage("washington-dc", data, "2027-01-03");
  assert.match(jan3, /≈ \$40<small>tickets for 4/);
  assert.equal(priceIsFresh(o["bull-run"], "2027-01-03"), true);
  assert.equal(priceIsFresh(o["bull-run"], "2027-01-15"), false);
  assert.equal(o["washington-harbour-rink"].cost_low, 2 * 12 + 2 * 10 + 4 * 8);
  assert.equal(o["sculpture-garden-rink"].cost_low, 2 * 15 + 2 * 12 + 4 * 7);
  for (const id of ["zoolights", "meadowlark"]) assert.equal(priceIsFresh(o[id], "2027-01-09"), false);
});

test("NYC: published prices, what's free, and passed sessions leave", () => {
  const nyc = data.cities["new-york-city"];
  assert.deepEqual(validateHolidayCity(nyc), []);
  const n = Object.fromEntries(nyc.events.map((ev) => [ev.id, ev]));
  assert.equal(n.lightscape.cost_low, 2 * 29 + 2 * 15);
  assert.equal(n.lightscape.cost_high, 2 * 44 + 2 * 28);
  assert.equal(n["bronx-zoo"].cost_low, Math.round(2 * 29.95 + 2 * 14.95));
  assert.equal(n["bronx-zoo"].cost_high, Math.round(2 * 37.95 + 2 * 22.95));
  assert.equal(n["nybg-train-show"].cost_low, 2 * 35 + 2 * 15);
  // Dec 16 reads: weekdays $35/$15 (NYBG admission page), weekends $39/$17 (Secret NYC), $39+/$27+ (Mommy Poppins), both named on the card.
  assert.equal(n["nybg-train-show"].cost_high, 2 * 39 + 2 * 27);
  assert.match(n["nybg-train-show"].table_cost_note, /\$112 weekends, per Secret NYC/);
  const nybg = (day) => holidayCityPage("new-york-city", data, day).match(/id="nybg-train-show"[\s\S]*?<\/article>/)[0];
  assert.match(nybg("2026-12-16"), /≈ \$100 to \$132/);
  assert.doesNotMatch(nybg("2026-12-16"), /\$22/);
  assert.match(nybg("2026-12-04"), /Parking; check live\./);
  assert.match(nybg("2027-01-02"), /≈ \$100/);
  // The four big shows post no price: ticket sites' and guides' figures (read Dec 16) are named, and never enter the range.
  const sum = (a, c) => 2 * a + 2 * c;
  for (const [id, low] of [["elf-experience", sum(45, 35)], ["nycb-nutcracker", 4 * 82], ["radio-city", 4 * 45]]) assert.ok(JSON.stringify(n[id].outside_price).includes(`from ≈ $${low} for 4`), id);
  // The circus prices follow the dates they were listed for: Dec 17-20 samples leave on Dec 21, Dec 28-31 ones on Jan 1.
  const circus = (d) => holidayCityPage("new-york-city", data, d).match(/<article id="big-apple-circus"[\s\S]*?<\/article>/)[0];
  assert.ok(circus("2026-12-17").includes(`≈ $${4 * 67} to $${4 * 100}`));
  assert.ok(circus("2026-12-21").includes(`≈ $${4 * 83} to $${4 * 100}`));
  assert.doesNotMatch(circus("2026-12-21"), /\$(67|78|183|268)\b/);
  assert.match(circus("2027-01-01"), /Check live/);
  assert.doesNotMatch(circus("2027-01-01"), /\$(83|100|226|332|904)\b/);
  assert.doesNotMatch(holidayCityPage("new-york-city", data, "2026-12-16"), /\$(198|314)\b|Dec 1[24]\b[^<]*\$\d/);
  for (const id of ["elf-experience", "big-apple-circus", "nycb-nutcracker", "radio-city"]) assert.ok(!n[id].cost_low && /per /.test(JSON.stringify(n[id].outside_price)), id);
  assert.match(circus("2026-12-17"), /Broadway\.com starts far higher/);
  assert.equal(n["bryant-park-rink"].cost_low, Math.round(4 * 18.72));
  assert.equal(n["bryant-park-rink"].cost_high, Math.round(4 * 64.48));
  const now = holidayCityPage("new-york-city", data, "2026-11-04");
  assert.match(now, /third party/);
  assert.match(now, /Free with your own skates/);
  assert.doesNotMatch(now, /not observed/i);
  const later = holidayCityPage("new-york-city", data, "2026-11-17");
  assert.doesNotMatch(later, /id="vessel-lighting"/);
  assert.doesNotMatch(holidayCityPage("new-york-city", data, "2026-12-04"), /Sensory Inclusive Night/);
  // Bronx Zoo tickets, FAQs, schedule and event page re-read Dec 6: Deal Days Dec 3/10/17 ($90 low end) end after Dec 17;
  // train/parking $ and ticket range show to the Jan 3 close; nights list shrinks.
  const bz = (day) => holidayCityPage("new-york-city", data, day).match(/<article id="bronx-zoo"[\s\S]*?<\/article>/)[0];
  assert.match(bz("2026-12-08"), /≈ \$90 to \$122/);
  assert.match(bz("2026-12-08"), /Deal Days Thu Dec 10 and 17/);
  assert.match(bz("2026-12-08"), /Dec 10-13, 17-23/);
  assert.match(bz("2026-12-15"), /Last Deal Day Thu Dec 17/);
  assert.match(bz("2026-12-15"), /\$4 a ride/);
  assert.doesNotMatch(bz("2026-12-15"), /Dec 10-13/);
  assert.match(bz("2026-12-18"), /≈ \$142<small>tickets for 4, estimate; any-night tickets; dated tickets up to ≈ \$122/);
  assert.doesNotMatch(bz("2026-12-18"), /\$29\.95|≈ \$90/);
  assert.match(bz("2027-01-03"), /≈ \$142/);
  assert.match(bz("2027-01-03"), /parking \$22/);
  // Harry Potter forest (Fever ticket page re-read Dec 27): 4 x $39.90 regular Family Bundle; the 30% sale (stated end Dec 27) is history only.
  assert.equal(n["hp-forbidden-forest"].cost_low, Math.round(4 * 39.9));
  assert.equal(n["hp-forbidden-forest"].price_until, undefined);
  const hp = (day) => holidayCityPage("new-york-city", data, day).match(/<article id="hp-forbidden-forest"[\s\S]*?<\/article>/)[0];
  assert.match(hp("2026-12-28"), /≈ \$160<small>tickets for 4, estimate; 4 Family Bundle tickets at the \$39\.90 regular price[^<]*price checked Dec 27/);
  assert.match(hp("2026-12-28"), /said ended Sun Dec 27\. Check live in case a new sale starts/);
  assert.doesNotMatch(hp("2026-12-28"), /\$28 on|\$(31\.92|32|128)(?![\d.])/);
  assert.match(hp("2027-01-03"), /≈ \$160/);
  const stale = holidayCityPage("new-york-city", data, "2027-01-19").match(/<main[\s\S]*<\/main>/)[0]; // 31 days after the newest NYC price reads (Dec 19: the Museum of the City of New York)
  assert.doesNotMatch(stale, /\$\d/);
  assert.match(stale, /Free with your own skates/);
  assert.equal(openEvents(nyc, "2027-03-01").length, 0);
});

test("Chicago: records, top range and dated lines", () => {
  const chi = data.cities.chicago;
  const c = Object.fromEntries(chi.events.map((ev) => [ev.id, ev]));
  assert.deepEqual(validateHolidayCity(chi), []);
  assert.equal(c.zoolights.cost_low, 4 * 7);
  assert.equal(c.zoolights.cost_high, 4 * 12);
  assert.equal(c["winter-wonderfest"].cost_low, 4 * 27);
  assert.equal(c["winter-wonderfest"].cost_high, 4 * 32);
  assert.equal(c["morton-illumination"].cost_low, 4 * 22);
  assert.equal(c["holiday-magic"].cost_low, Math.round(4 * 29.95));
  const now = holidayCityPage("chicago", data, "2026-11-04");
  assert.match(now, /≈ \$25 to \$128/);
  assert.match(now, /Museum admission, check price/);
  assert.match(now, /Free Mon to Thu, own skates/);
  assert.match(now, /free Mondays to Dec 14/);
  assert.doesNotMatch(now, /Nov&nbsp;7 to Dec&nbsp;31/);
  assert.doesNotMatch(now, /not observed|Macy|Rockefeller/i);
  const nov22 = holidayCityPage("chicago", data, "2026-11-22");
  assert.doesNotMatch(nov22, /id="mag-mile-lights"/);
  assert.doesNotMatch(nov22, /id="tree-lighting"/);
  const dec15 = holidayCityPage("chicago", data, "2026-12-15");
  assert.doesNotMatch(dec15, /free Mondays to|Free on reserved|Free Mondays with|Check Dec 1/);
  assert.match(dec15, /Dec 21 and 28 are not free/);
  const dec24 = holidayCityPage("chicago", data, "2026-12-24");
  // "read" and "checked" dates are when we looked (the rink was read Dec 19), not an outing's past date.
  assert.doesNotMatch(dec24.replace(/(?:read|checked|read Dec \d+ to) Dec 19/g, ""), /Santa through|Dec 19/);
  // Dec 14-15 re-reads: WonderFest, Holiday Magic, ZooLights, Garfield Park and the children's museum keep their prices to their Jan 3 close.
  const chiCard = (id, day) => holidayCityPage("chicago", data, day).match(new RegExp(`<article id="${id}"[\\s\\S]*?</article>`))?.[0] ?? "";
  assert.match(chiCard("winter-wonderfest", "2027-01-03"), /≈ \$108 to \$128[\s\S]*price checked Dec 14/);
  for (const [id, figure] of [["holiday-magic", "≈ \\$120"], ["zoolights", "≈ \\$28 to \\$48"], ["garfield-winter-show", "From ≈ \\$25"], ["ccm-winter-weeks", "≈ \\$84 to \\$100"]]) assert.match(chiCard(id, "2027-01-03"), new RegExp(`${figure}[\\s\\S]*price checked Dec 15`), id);
  // Skydeck (prices read Dec 14): 2 adults at $32 + 2 kids at $24, a starting price; Santa lines leave after Dec 24, the card after Jan 4.
  assert.equal(c["skydeck-holidays"].cost_low, 2 * 32 + 2 * 24);
  assert.match(chiCard("skydeck-holidays", "2026-12-15"), /From ≈ \$112[\s\S]*Christmas Eve 10 a\.m\. to 5 p\.m\./);
  assert.doesNotMatch(chiCard("skydeck-holidays", "2026-12-25"), /Santa photo sessions/);
  assert.equal(chiCard("skydeck-holidays", "2027-01-05"), "");
  // Morton Illumination price re-read Dec 3 (Oct 1 release): shows through its Jan 2 last night, then the card leaves.
  for (const day of ["2026-12-05", "2027-01-02"]) assert.match(chiCard("morton-illumination", day), /≈ \$88[\s\S]*?read Dec 3/);
  // Lightscape costs re-read Dec 6: shown to the Jan 3 close (30-day clock runs to Jan 5).
  assert.match(chiCard("chicago-lightscape", "2027-01-03"), /Under \$30 a ticket/);
  // Light of Christmas drive-thru (location page read Dec 14, again Dec 21: "per car"): a whole-car price, so it is the
  // family-of-4 figure, dated by the Dec 21 price read; it stays to the Jan 3 last night.
  const loc = chiCard("light-of-christmas-drive-thru", "2027-01-03");
  assert.match(loc, /Admission \$29\.99 to \$39\.99 per car, by night, taxes and fees included \(read Dec 21\)/);
  assert.match(loc, /≈ \$30 to \$40<small>tickets for 4, estimate; one ticket per car, fees included, price checked Dec 21/);
  assert.doesNotMatch(loc, /per car or per person/);
  assert.equal(chiCard("light-of-christmas-drive-thru", "2027-01-04"), "");
  // Maggie Daley ribbon read Dec 11: its rental prices show through Jan 10, then hide.
  assert.match(chiCard("maggie-daley-ribbon", "2027-01-10"), /≈ \$68 to \$84/);
  assert.doesNotMatch(chiCard("maggie-daley-ribbon", "2027-01-11"), /\$\d/);
  // Millennium Park rink read Dec 19: its prices show through Jan 18, then no price is left on the page.
  assert.match(chiCard("mccormick-rink", "2027-01-18"), /rentals ≈ \$73 to \$89/);
  const stale = holidayCityPage("chicago", data, "2027-01-19").match(/<main[\s\S]*<\/main>/)[0];
  assert.doesNotMatch(stale, /\$\d/);
  assert.match(stale, /Free Mon to Thu, own skates/);
  assert.match(holidayCityPage("chicago", data, "2027-03-08"), /What Ran in 2026/);
});

test("an event with an unconfirmed end is never listed as over by December", () => {
  const html = readFileSync(new URL("../site/holidays/new-york-city-christmas-with-kids.html", import.meta.url), "utf8");
  const note = html.match(/Coming in December\?<\/strong>([^<]*)</)?.[1] ?? "";
  assert.ok(!note.includes("Grand Central"), note);
});

for (const city of ["orlando", "new-york-city"]) {
  test(`a dated pick (${city} Thanksgiving weekend) shows until its last day, then drops itself`, () => {
    const label = "Thanksgiving weekend, Fri Nov 27 to Sun Nov 29";
    assert.ok(holidayCityPage(city, holidayCitiesData(), "2026-11-10").includes(label));
    assert.ok(holidayCityPage(city, holidayCitiesData(), "2026-11-29").includes(label));
    assert.ok(!holidayCityPage(city, holidayCitiesData(), "2026-11-30").includes(label));
  });
}

test("the NYC Thanksgiving highlight in the answer box drops after Nov 29", () => {
  const text = "free Santa photos Fri Nov 27";
  assert.ok(holidayCityPage("new-york-city", holidayCitiesData(), "2026-11-29").includes(text));
  assert.ok(!holidayCityPage("new-york-city", holidayCitiesData(), "2026-11-30").includes(text));
});

test("Las Vegas: family figures follow published prices; guide-only prices are labelled unofficial and stay out of the range", () => {
  const lv = data.cities["las-vegas"];
  assert.deepEqual(validateHolidayCity(lv), []);
  const l = Object.fromEntries(lv.events.map((ev) => [ev.id, ev]));
  assert.equal(l["ethel-m-cactus-garden"].cost_low, 4 * 3);
  assert.equal(l["oasis-ice-rink"].cost_low, 4 * 30);
  assert.equal(l["glittering-lights"].cost_low, 39); // one carload ticket covers the car (re-read Dec 15)
  const main = holidayCityPage("las-vegas", data, "2026-11-10").match(/<main[\s\S]*<\/main>/)[0];
  assert.match(main, /≈ \$12 to \$120/);
  // Enchant and the Magical Forest: no official ticket price; a named guide's figure is labelled and never in the family range (Dec 17).
  const card = (id, d) => holidayCityPage("las-vegas", data, d).match(new RegExp(`<article id="${id}"[\\s\\S]*?</article>`))?.[0] ?? "";
  assert.match(card("magical-forest", "2026-12-17"), /≈ \$100 to \$120 for 4<\/strong>, unofficial price/);
  assert.match(card("enchant-las-vegas", "2026-12-17"), /≈ \$158 for 4<\/strong>, unofficial price/);
  assert.equal(l["magical-forest"].cost_low, undefined);
  assert.equal(l["natural-history-museum"].cost_low, 2 * 14 + 2 * 7);
  assert.equal(l["discovery-holidays"].cost_low, 4 * 20);
  assert.deepEqual([l["shark-reef-santa"].cost_low, l["shark-reef-santa"].cost_high], [2 * 29 + 24, 2 * 36 + 31]); // age 4 is free
  // Short runs leave the day after they end; the New Year's Eve list leads from Dec 26 and leaves after Dec 31.
  for (const [id, last] of [["silverton-santa", "2026-12-20"], ["shark-reef-santa", "2026-12-24"], ["nutcracker", "2026-12-27"], ["mystic-falls", "2027-01-01"]]) {
    assert.ok(card(id, last), `${id} on ${last}`);
    assert.equal(card(id, new Date(Date.parse(last) + 86400000).toISOString().slice(0, 10)), "", `${id} after ${last}`);
  }
  // The indoor pick never calls closed or ended museums open (integrity P2, Dec 17).
  const cold = (d) => holidayCityPage("las-vegas", data, d).match(/Cold, windy or wet day:[\s\S]*?<\/li>/)?.[0] ?? "";
  assert.match(cold("2026-12-23"), /two museums are open/);
  assert.match(cold("2026-12-25"), /Both museums are closed on Christmas Day/);
  for (const d of ["2026-12-24", "2026-12-25", "2027-01-02"]) assert.doesNotMatch(cold(d), /two museums are open/, d);
  assert.match(holidayCityPage("las-vegas", data, "2026-12-31"), /id="new-years-eve"[\s\S]*?Noon Year&#39;s Eve[\s\S]*?≈ \$100/);
  assert.doesNotMatch(holidayCityPage("las-vegas", data, "2027-01-01"), /id="new-years-eve"/);
  // Garden and rink prices re-read Dec 11 (fresh to Jan 10); Glittering Lights and Summerlin re-read Dec 15 (fresh to Jan 14).
  for (const day of ["2026-12-22", "2027-01-03"]) assert.match(holidayCityPage("las-vegas", data, day).match(/id="glittering-lights"[\s\S]*?<\/article>/)[0], /≈ \$39 to \$44/);
  // Enchant's pages post no ticket price (Dec 15): no figure from the old Nov 10 read.
  assert.equal(l["enchant-las-vegas"].cost_low, undefined);
  // The answer note never names an outing that has ended (integrity P2 12-15: it named the garden and rink to Jan 14).
  const note = (d) => holidayCityPage("las-vegas", data, d).match(/<p class="holiday-answer-figure">[\s\S]*?<\/p>/)?.[0] ?? "";
  for (const [word, last] of [["Ethel M", "2027-01-03"], ["Oasis", "2027-01-04"], ["Enchant", "2026-12-27"], ["Magical Forest", "2027-01-01"]]) {
    const next = new Date(Date.parse(last) + 86400000).toISOString().slice(0, 10);
    assert.ok(note(last).includes(word), `${word} on ${last}`);
    assert.ok(!note(next).includes(word), `${word} on ${next}`);
  }
  // Summerlin rink prices hide with the card's read date.
  const summerlin = (d) => holidayCityPage("las-vegas", data, d).match(/id="summerlin-holidays"[\s\S]*?<\/article>/)[0];
  assert.match(summerlin("2027-01-14"), /≈ \$72 midweek/);
  assert.doesNotMatch(summerlin("2027-01-15"), /\$\d/);
  assert.match(summerlin("2026-12-24"), /Santa photos, \$49\.99/);
  assert.doesNotMatch(summerlin("2026-12-25"), /Santa photos|Santa daily/);
  assert.match(holidayCityPage("las-vegas", data, "2026-12-22"), /≈ \$12 to \$120/);
  assert.doesNotMatch(holidayCityPage("las-vegas", data, "2027-01-15").match(/<main[\s\S]*<\/main>/)[0], /\$\d/);
});

test("seo_title overrides stay at 60 characters or fewer and keep the city's Christmas-with-kids query", () => {
  for (const [slug, city] of Object.entries(data.cities)) {
    if (!city.seo_title) continue;
    assert.ok(city.seo_title.length <= 60, `${slug}: ${city.seo_title.length} chars`);
    assert.match(city.seo_title, new RegExp(`^${city.short} Christmas With Kids`), slug);
    const html = readFileSync(new URL(`../site/${holidayCityPath(slug)}`, import.meta.url), "utf8");
    const title = html.match(/<title>(.*?)<\/title>/)[1].replace(/&amp;/g, "&");
    if (/Family of 4 Cost/.test(title)) assert.equal(title, city.seo_title, slug);
  }
});

test("every holiday city title stays at 60 characters or fewer in each state (costs, dates only, ended)", () => {
  for (const slug of Object.keys(data.cities)) {
    for (const day of ["2026-11-12", "2026-12-20", "2027-02-01"]) {
      const title = holidayCityPage(slug, data, day).match(/<title>(.*?)<\/title>/)[1].replace(/&amp;/g, "&");
      assert.ok(title.length <= 60, `${slug} ${day}: ${title.length} chars "${title}"`);
      assert.match(title, /Christmas With Kids/, slug);
    }
  }
});

test("answer note counts only the outings whose prices are fresh that day (no fixed count drifts)", () => {
  for (const today of ["2026-11-14", "2026-12-05"]) {
    const html = holidayCityPage("chicago", undefined, today);
    assert.ok(!html.includes("{n}"), today);
    const shown = html.match(/estimate for the (\d+) priced outing/)?.[1];
    if (shown) assert.equal(Number(shown), (html.match(/class="holiday-figure">(From )?≈ \$/g) ?? []).length, today);
  }
  assert.equal(answerNote("estimate for the {n} priced outings; x", 1), "estimate for the 1 priced outing; x");
});

test("NYC Winter Lantern Festival: the bundle price for 4 (ticket page Dec 15), a news line that drops after opening week", () => {
  const data0 = holidayCitiesData();
  const before = holidayCityPage("new-york-city", undefined, "2026-11-15");
  assert.ok(before.includes('id="winter-lantern-festival"'));
  const wlf = data0.cities["new-york-city"].events.find((ev) => ev.id === "winter-lantern-festival");
  assert.equal(wlf.cost_low, Math.round(4 * (19.99 + 1)));
  assert.ok(before.includes("≈ $84"));
  assert.ok(before.includes("opens Thu, Nov 19 at Snug Harbor"));
  assert.ok(!before.includes("{n}"));
  const after = holidayCityPage("new-york-city", undefined, "2026-11-23");
  assert.ok(!after.includes("opens Thu, Nov 19 at Snug Harbor"));
  assert.ok(!holidayCityPage("new-york-city", undefined, "2027-01-11").includes('id="winter-lantern-festival"'));
});

test("NYC Polar Express (Kingston): peak/off-peak range for 4, news line drops after Nov 22, card after Dec 30", () => {
  const before = holidayCityPage("new-york-city", undefined, "2026-11-15");
  assert.ok(before.includes('id="polar-express-kingston"'));
  assert.ok(before.includes("≈ $172 to $212"));
  assert.ok(before.includes("running from Kingston (Hudson Valley)"));
  assert.ok(!holidayCityPage("new-york-city", undefined, "2026-11-23").includes("running from Kingston (Hudson Valley)"));
  assert.ok(!holidayCityPage("new-york-city", undefined, "2026-12-31").includes('id="polar-express-kingston"'));
});

test("NYC Christmas Carousel (Greeley Square): $40 for 4 riders, news line drops after Nov 22, card after Jan 2", () => {
  const before = holidayCityPage("new-york-city", undefined, "2026-11-15");
  assert.ok(before.includes('id="herald-christmas-carousel"'));
  assert.ok(before.includes("≈ $40"));
  assert.ok(before.includes("a two-level carousel is open in Greeley"));
  assert.ok(before.includes("VR sleigh ride $10; snow slide $7 a ride or $15 for 3"));
  assert.ok(!before.includes("staff ramp"));
  assert.ok(!holidayCityPage("new-york-city", undefined, "2026-11-23").includes("a two-level carousel is open in Greeley"));
  assert.ok(!holidayCityPage("new-york-city", undefined, "2027-01-03").includes('id="herald-christmas-carousel"'));
});

test("Orlando Magic Show Holiday Edition (re-read Dec 6): priced from the Dec 18 and Jan 2 pages, dates step down as shows pass, card after Jan 2", () => {
  const ev = data.cities.orlando.events.find((x) => x.id === "holiday-magic-show");
  assert.equal(ev.cost_low, Math.round(4 * 49.99));
  assert.equal(ev.cost_high, Math.round(4 * 89.99));
  const card = (day) => holidayCityPage("orlando", undefined, day).match(/id="holiday-magic-show"[\s\S]*?<\/article>/)?.[0];
  const page = (day) => holidayCityPage("orlando", undefined, day);
  assert.ok(page("2026-11-22").includes("Got Talent finalist Drew Thomas at Grande Lakes Orlando"));
  assert.ok(!page("2026-11-23").includes("Got Talent finalist Drew Thomas at Grande Lakes Orlando"));
  assert.match(card("2026-12-06"), /Sun Dec 6 at 5 p\.m\., then Dec 11–13, 18–22/);
  assert.match(page("2026-12-06"), /Dec 6 to Jan 2, select dates/);
  assert.match(card("2026-12-06"), /Dec 18 and Jan 2 show pages/);
  assert.doesNotMatch(card("2026-12-06"), /December prices not read|none listed Dec 13/);
  // No passed show date is listed once it is over.
  const when = (day) => card(day).match(/When:<\/strong>([^<]*)/)[1];
  assert.doesNotMatch(when("2026-12-07"), /Dec 6/);
  assert.match(card("2026-12-07"), /^[\s\S]*When:<\/strong> Dec 11–13/);
  assert.doesNotMatch(when("2026-12-14"), /Dec 11|Dec 13|11–13/);
  assert.match(page("2026-12-14"), /Dec 18 to Jan 2/);
  assert.doesNotMatch(when("2026-12-23"), /Dec 18|Dec 21|Dec 22|18–22/);
  // Every past show date leaves the card and the table the day after it.
  const shows = ["2026-12-06", "2026-12-11", "2026-12-12", "2026-12-13", "2026-12-18", "2026-12-19", "2026-12-20", "2026-12-21", "2026-12-22", "2026-12-24", "2026-12-26", "2026-12-27", "2026-12-28", "2026-12-31", "2027-01-01"];
  for (const d of shows) {
    const next = new Date(Date.parse(d) + 864e5).toISOString().slice(0, 10);
    const day = Number(d.slice(8));
    const re = d.startsWith("2027") ? /Jan 1[,–.]/ : new RegExp(`Dec ${day}(?!\\d)|[ ,]${day}(?=[,.–]| and)`);
    assert.doesNotMatch(when(next).replace(/7 p\.m\. on .*$/, ""), re, `${d} still listed on ${next}`);
    const row = page(next).match(/href="#holiday-magic-show"[\s\S]*?class="holiday-when">([^<]*)/)[1];
    assert.ok(Date.parse(`${row.split(" to ")[0].replace(/,.*/, "")} ${row.startsWith("Jan") ? 2027 : 2026}`) > Date.parse(d), `${row} on ${next}`);
  }
  assert.match(page("2026-12-25"), /Dec 26 to Jan 2, select dates/);
  assert.match(when("2026-12-29"), /^ Dec 31, plus Jan 1–2, 2027\. All at 5 p\.m\.$/);
  assert.match(when("2027-01-02"), /^ Sat Jan 2, 2027 at 5 p\.m\.$/);
  assert.match(card("2027-01-02"), /≈ \$200 to \$360/);
  assert.ok(!page("2027-01-03").includes('id="holiday-magic-show"'));
});

test("DC Enchant free kid tickets (read Nov 18): news line and card line drop after Dec 9", () => {
  const before = holidayCityPage("washington-dc", undefined, "2026-11-18");
  assert.ok(before.includes("free kid tickets on Fri Nov 20 and Tue-Wed Dec 1-2 and 8-9, up to 2"));
  assert.ok(before.includes("Free kid tickets on Fri Nov 20 and Tue-Wed Dec 1-2 and 8-9:"));
  assert.ok(before.includes("kids-light-up-the-night"));
  // Stepped lines (from/until): no past dates in the news or card line (persona P2 12-02).
  const dec3 = holidayCityPage("washington-dc", undefined, "2026-12-03");
  assert.ok(dec3.includes("free kid tickets Tue-Wed Dec 8-9, up to 2"));
  assert.ok(dec3.includes("Free kid tickets Tue-Wed Dec 8-9: up to 2"));
  assert.ok(!/Nov 20 and Tue|Dec 1-2 and|Wed Dec 2 and Tue/.test(dec3));
  const after = holidayCityPage("washington-dc", undefined, "2026-12-10");
  assert.ok(!/free kid tickets on Fri Nov 20/i.test(after));
  assert.ok(after.includes('id="enchant"'));
});

test("Chicago Lightscape (read Nov 18, re-read Dec 6): unpriced card, news line drops after Nov 25, family and sensory lines drop, card after Jan 3", () => {
  const before = holidayCityPage("chicago", undefined, "2026-11-18");
  assert.ok(before.includes('id="chicago-lightscape"'));
  assert.ok(before.includes("20 of its 24 installations are new this year"));
  assert.ok(before.includes("Sensory night Wed Dec 2"));
  assert.doesNotMatch(before.match(/id="chicago-lightscape"[\s\S]*?<\/article>/)[0], /\$\d+ for 4|≈ \$/);
  assert.ok(!holidayCityPage("chicago", undefined, "2026-11-26").includes("20 of its 24 installations are new this year"));
  assert.ok(holidayCityPage("chicago", undefined, "2026-12-09").includes("Jingle Jam family nights with Santa: Wed Dec 9 and 16"));
  const dec10 = holidayCityPage("chicago", undefined, "2026-12-10");
  assert.ok(dec10.includes("Jingle Jam family night with Santa: Wed Dec 16") && !dec10.includes("Dec 9 and 16"));
  assert.ok(holidayCityPage("chicago", undefined, "2026-12-16").includes("Jingle Jam family night with Santa: Wed Dec 16"));
  const dec = holidayCityPage("chicago", undefined, "2026-12-17");
  assert.ok(!dec.includes("family night") && !dec.includes("Family Night") && !dec.includes("Sensory night Wed Dec 2"));
  assert.ok(!holidayCityPage("chicago", undefined, "2027-01-04").includes('id="chicago-lightscape"'));
  // Dec 6 re-read (main page + FAQs): costs line stays to the Jan 3 close; 21+ nights named.
  const dec20 = holidayCityPage("chicago", undefined, "2026-12-20").match(/id="chicago-lightscape"[\s\S]*?<\/article>/)[0];
  assert.ok(dec20.includes("Under $30 a ticket on many gold, blue and purple calendar dates") && dec20.includes("parking $18 a car booked ahead"));
  assert.ok(dec20.includes("Fri Jan 1 is 21+ only") && !dec20.includes("Dec 10")); // no past 21+ night
});

// The Boston page as it stood before the Dec 14-15 re-read: seven outings, one of them priced, nothing confirmed open on Dec 25.
function bostonBeforeDec15(all) {
  const copy = structuredClone(all);
  const city = copy.cities.boston;
  const added = new Set(["comm-ave-lights", "la-salette", "enchanted-village", "snowport", "sowa-market", "festival-of-trees", "night-lights", "edaville", "pru-santa",
    "greenway-ferris-wheel", "quincy-rink", "winterlights-bradley", "disney-on-ice", "sturbridge-candlelight", "aquarium-break", // these six: Dec 18
    "frog-pond", "quincy-market-tree", "museum-of-illusions", "holiday-sing-along"]); // Dec 19
  city.events = city.events.filter((ev) => !added.has(ev.id));
  city.picks = [];
  city.highlights = [];
  city.christmas_days = { until: "2026-12-25", eve_unknown: true, unknown_inline: true, say_none_open: true, items: [
    { id: "holiday-pops-kids", short: "Pops Kids’ Matinee", dec24: "11 a.m., the last Kids’ Matinee of the season" },
    { id: "zoolights", short: "Stone Zoo ZooLights", dec24: "usual hours 4 to 9:30 p.m.", dec25: "closed", dec25_note: "zoo’s page gives no year" },
  ] };
  return copy;
}

test("Boston Faneuil Hall lighting (read Nov 18): unpriced Nov 21 card, not counted free, drops after Nov 21", () => {
  const before = holidayCityPage("boston", undefined, "2026-11-18");
  const card = before.match(/id="faneuil-lighting"[\s\S]*?<\/article>/)[0];
  assert.match(card, /No ticket listed/);
  assert.match(card, /tree is lit at 6 p\.m\./);
  assert.doesNotMatch(card, /\$\d|Free:/);
  assert.doesNotMatch(before.match(/id="holiday-answer"[\s\S]*?<\/section>/)[0].match(/<strong>Free:[\s\S]*?<\/li>/)[0], /faneuil/);
  assert.match(before.match(/id="holiday-answer"[\s\S]*?<\/section>/)[0], /Sat Nov 21:<\/strong> <a href="#faneuil-lighting">/);
  const after = holidayCityPage("boston", undefined, "2026-11-22");
  assert.ok(!after.includes('id="faneuil-lighting"') && !after.includes('href="#faneuil-lighting"'));
});

test("NYC Brookfield Place (read Nov 19; Santa hours Dec 3): free sold-out Nutcracker Nov 21-22 and Santa selfies Dec 5-24, each drops after its end", () => {
  const before = holidayCityPage("new-york-city", undefined, "2026-11-19");
  const nut = before.match(/id="bfpl-nutcracker"[\s\S]*?<\/article>/)[0];
  assert.match(nut, /sold out/);
  assert.match(nut, /Sold out ahead:[^<]*<\/strong> All advance tickets are gone/);
  assert.match(nut, /walk-ons may be let in/i);
  assert.match(nut, /advance tickets sold out; checked Nov 19/);
  assert.match(before, /This weekend, Nov 21-22:/);
  assert.match(before, /Free<small>advance tickets sold out<\/small>/);
  assert.doesNotMatch(nut, /\$\d/);
  assert.match(before, /This weekend, Sat Nov 21 to Sun Nov 22/);
  const after = holidayCityPage("new-york-city", undefined, "2026-11-23");
  assert.ok(!after.includes('id="bfpl-nutcracker"') && !after.includes("This weekend, Sat Nov 21") && !after.includes("This weekend, Nov 21-22"));
  const santa = after.match(/id="bfpl-santa"[\s\S]*?<\/article>/)[0];
  assert.match(santa, /closed Mondays/);
  // Hours read Dec 3 on the event page: two sessions a day, virtual queue from 15 minutes before.
  assert.match(santa, /10\u00a0a\.m\. to 2\u00a0p\.m\. and 4 to 7\u00a0p\.m\.|10 a\.m\. to 2 p\.m\. and 4 to 7 p\.m\./);
  assert.match(santa, /15 minutes before each session/);
  assert.doesNotMatch(santa, /hours vary/);
  // Brookfield's hours belong to Brookfield only: other cities' Santa Eve lines keep their own wording.
  for (const city of ["orlando", "chicago"]) {
    const eve = holidayCityPage(city, undefined, "2026-12-03").match(/Christmas Eve, Thu Dec 24(?::|<\/h3>)[\s\S]*?Christmas Day, Fri Dec 25/)?.[0] ?? "";
    assert.match(eve, /Bass Pro Santa/);
    assert.doesNotMatch(eve, /4 to 7\u00a0?p\.m\.|4 to 7 p\.m\./);
  }
  assert.ok(!holidayCityPage("new-york-city", undefined, "2026-12-25").includes('id="bfpl-santa"'));
});

test("Chicago Garfield Park winter flower show (read Nov 18): from $25 for non-residents, residents free, indoor pick, drops after Jan 3", () => {
  const before = holidayCityPage("chicago", undefined, "2026-11-18");
  const card = before.match(/id="garfield-winter-show"[\s\S]*?<\/article>/)[0];
  assert.match(card, /From ≈ \$25/);
  assert.match(card, /no price listed for age 4/);
  assert.match(card, /Free for Chicago residents/);
  assert.match(before, /Cold or wet day:<\/strong>[^\n]*#garfield-winter-show/);
  assert.ok(!holidayCityPage("chicago", undefined, "2027-01-04").includes('id="garfield-winter-show"'));
});

test("Chicago Thanksgiving Parade (re-read Nov 18): 7:45 a.m. start shown with the organizer site's 8 to 11 a.m. as a conflict", () => {
  const page = holidayCityPage("chicago", undefined, "2026-11-19");
  const card = page.match(/id="thanksgiving-parade"[\s\S]*?<\/article>/)[0];
  assert.match(card, /starts 7:45 a\.m\./);
  assert.match(card, /organizer&#39;s site lists 8 to 11 a\.m\. \(sources differ\)/);
  assert.ok(!card.includes("Earlier than last year"));
  assert.ok(!card.includes("2025 time"));
  assert.match(page, /Free parade from 7:45 a\.m\. \(the organizer&#39;s site says 8 to 11\)/);
});

test("Chicago CTA Holiday Train and Bus (read Nov 18): just the CTA fare, fare estimate for 4, news line drops after Nov 27, card after Dec 22", () => {
  const page = holidayCityPage("chicago", undefined, "2026-11-19");
  const card = page.match(/id="cta-holiday-train"[\s\S]*?<\/article>/)[0];
  assert.match(card, /Just the CTA fare/);
  assert.match(card, /About \$6\.25 for 4 on one &#39;L&#39; ride, estimate/);
  assert.match(card, /Sat Dec 5, 12 and 19/);
  // Dec 15 schedule read: the line lists only the days still to run.
  const cta = (d) => holidayCityPage("chicago", undefined, d).match(/id="cta-holiday-train"[\s\S]*?<\/article>/)[0];
  assert.match(cta("2026-12-15"), /Train days left, by line: Red Dec 15, 17, 19; Purple Dec 16, 18, 19; Yellow Dec 22</);
  assert.match(cta("2026-12-20"), /Train days left, by line: Yellow Dec 22<[\s\S]*Bus routes left: Mon Dec 21 #34\./);
  assert.doesNotMatch(cta("2026-12-22"), /Bus routes left|Dec 19|Dec 21 /);
  // The news line names every train still to run, each day.
  assert.match(holidayCityPage("chicago", undefined, "2026-12-17"), /Last CTA Holiday Train days<\/a>: Red Dec 17, 19; Purple Dec 18, 19; Yellow Dec 22\./);
  assert.match(holidayCityPage("chicago", undefined, "2026-12-18"), /Last CTA Holiday Train days<\/a>: Purple Dec 18, 19; Red Dec 19; Yellow Dec 22\./);
  // The photo dates shrink as Saturdays pass (no past dates on the page).
  const photos = (d) => holidayCityPage("chicago", undefined, d).match(/id="cta-holiday-train"[\s\S]*?<\/article>/)[0];
  assert.match(photos("2026-12-06"), /Sat Dec 12 and 19/);
  assert.match(photos("2026-12-13"), /Sat Dec 19,/);
  assert.match(page, /href="#cta-holiday-train">CTA Holiday Train and Bus<\/a>: Santa rides/);
  assert.ok(!holidayCityPage("chicago", undefined, "2026-11-28").includes("Santa rides the Holiday Bus from Tue Nov 24"));
  assert.ok(!holidayCityPage("chicago", undefined, "2026-12-20").includes("Photos with Santa on the train"));
  assert.ok(!holidayCityPage("chicago", undefined, "2026-12-23").includes('id="cta-holiday-train"'));
});

test("San Antonio Ballet Nutcracker (read Nov 18): from $124 for 4 at the all-in $31 seat, garage parking, drops after Dec 13", () => {
  const page = holidayCityPage("san-antonio", undefined, "2026-11-19");
  const card = page.match(/id="ballet-sa-nutcracker"[\s\S]*?<\/article>/)[0];
  assert.match(card, /From ≈ \$124/);
  assert.match(card, /includes fees and tax/);
  assert.match(card, /\$20 event parking, \$17 if you prepay/);
  assert.match(card, /Every person needs a ticket/);
  assert.ok(!holidayCityPage("san-antonio", undefined, "2026-12-14").includes('id="ballet-sa-nutcracker"'));
});

test("San Antonio Merry-Achi Christmas (read Nov 19): from $168 for 4 at the all-in $42 seat, one show Dec 23, drops after", () => {
  const page = holidayCityPage("san-antonio", undefined, "2026-11-19");
  const card = page.match(/id="merryachi-christmas"[\s\S]*?<\/article>/)[0];
  assert.match(card, /From ≈ \$168/);
  assert.match(card, /fees and tax included/);
  assert.match(card, /Every person needs a ticket/);
  assert.doesNotMatch(card, /\$20 event parking/);
  assert.ok(holidayCityPage("san-antonio", undefined, "2026-12-23").includes('id="merryachi-christmas"'));
  assert.ok(!holidayCityPage("san-antonio", undefined, "2026-12-24").includes('id="merryachi-christmas"'));
});

test("San Antonio Magik Theatre Grinch (read Nov 19): $92 to $110 for 4 plus fees, sensory show Dec 5, drops after Dec 24", () => {
  const page = holidayCityPage("san-antonio", undefined, "2026-11-19");
  const card = page.match(/id="magik-grinch"[\s\S]*?<\/article>/)[0];
  assert.match(card, /≈ \$92 to \$110/);
  assert.match(card, /plus fees and tax/);
  assert.match(card, /ages 3 and up/);
  assert.match(card, /Pay What You Wish/);
  assert.ok(!holidayCityPage("san-antonio", undefined, "2026-11-28").includes("Pay What You Wish"));
  assert.ok(!holidayCityPage("san-antonio", undefined, "2026-12-06").includes("sensory-friendly Grinch"));
  assert.ok(!holidayCityPage("san-antonio", undefined, "2026-12-25").includes('id="magik-grinch"'));
});

test("NYC Origami Holiday Tree at AMNH (re-read Dec 1): ≈ $118 for 4 outside NY State, residents line, quiet-day tip drops after Nov 24, card stays to the museum's Jan 20 listing", () => {
  const page = holidayCityPage("new-york-city", undefined, "2026-11-19");
  const card = page.match(/id="amnh-origami-tree"[\s\S]*?<\/article>/)[0];
  assert.match(card, /≈ \$118/);
  assert.match(card, /2 × \$37 \+ 2 × \$22/);
  assert.match(card, /2026 to January 20, per the museum&#39;s exhibitions list/);
  assert.match(card, /prints the end as &quot;January 20, 2026&quot;, likely meaning 2027/);
  assert.doesNotMatch(card, /unless noted/);
  assert.match(page, /NY residents ≈ \$78/);
  assert.match(page, /Cold or wet day:<\/strong>[^\n]*#amnh-origami-tree/);
  assert.ok(!page.includes("Origami Holiday Tree, American Museum of Natural History: opens Nov 23"));
  assert.ok(!holidayCityPage("new-york-city", undefined, "2026-11-25").includes("Best ticket availability: Mon Nov 23"));
  assert.ok(holidayCityPage("new-york-city", undefined, "2026-12-21").includes('id="amnh-origami-tree"'));
  assert.ok(!holidayCityPage("new-york-city", undefined, "2027-01-21").includes('id="amnh-origami-tree"'));
});

test("DC National Menorah lighting (read Nov 19): free ticket needed, Sun Dec 6 3:30 p.m., drops after Dec 6", () => {
  const page = holidayCityPage("washington-dc", undefined, "2026-11-19");
  const card = page.match(/id="national-menorah"[\s\S]*?<\/article>/)[0];
  assert.match(card, /Free<small>free ticket needed/);
  assert.match(card, /3:30 to 5:30 p\.m\./);
  assert.match(card, /no stroller rules posted/);
  assert.match(card, /2026 performers not posted yet/);
  assert.ok(!holidayCityPage("washington-dc", undefined, "2026-12-07").includes('id="national-menorah"'));
});

test("NYC Ballet Nutcracker (re-read Nov 26, show page Dec 5): audio-described show dates, fees, no rush, line drops after Dec 2", () => {
  const card = (d) => holidayCityPage("new-york-city", undefined, d).match(/id="nycb-nutcracker"[\s\S]*?<\/article>/)[0];
  assert.match(card("2026-12-02"), /Audio-described show Wed Dec 2, 7\sp\.m\./);
  assert.doesNotMatch(card("2026-12-02"), /Nov 29/);
  assert.match(card("2026-11-26"), /show no prices/);
  assert.match(card("2026-12-17"), /From ≈ \$328<small>tickets for 4, unofficial price, per ticket nonprofit TDF; the official pages we read showed no price/);
  assert.match(card("2026-12-17"), /Christmas Eve: a 2 p\.m\. show, per SeatGeek/);
  assert.match(card("2026-12-05"), /NYC Ballet Nutcracker page \(read Dec 5\)/);
  assert.match(card("2026-11-26"), /\$30 rush seats/);
  assert.match(card("2026-11-26"), /exchanged into The Nutcracker/);
  assert.doesNotMatch(card("2026-11-26"), /\$20/);
  assert.match(card("2026-11-26"), /read Nov 26 unless noted/);
  assert.match(card("2026-11-26"), /per its own page \(read Nov 9\)/);
  assert.match(card("2026-12-02"), /Audio-described/);
  assert.ok(!card("2026-12-03").includes("Audio-described"));
});

test("NYC Winter Lantern Festival Queens (ticket page Dec 14): $84 bundle for 4, ends Jan 3, news line drops after Nov 22", () => {
  const page = holidayCityPage("new-york-city", undefined, "2026-11-19");
  const card = page.match(/id="winter-lantern-festival-queens"[\s\S]*?<\/article>/)[0];
  assert.match(card, /≈ \$84/);
  assert.match(card, /to Jan 3, 2027/);
  assert.ok(!holidayCityPage("new-york-city", undefined, "2027-01-04").includes('id="winter-lantern-festival-queens"'));
  assert.match(card, /Parking is free/);
  assert.doesNotMatch(card, /bus trip/);
  assert.ok(page.includes("a second site opens Thu, Nov 19 at Queens County Farm Museum"));
  assert.ok(!holidayCityPage("new-york-city", undefined, "2026-11-23").includes("a second site opens"));
  assert.ok(holidayCityPage("new-york-city", undefined, "2026-11-23").includes('id="winter-lantern-festival-queens"'));
});

test("DC Nutcracker Tea Party line drops after Dec 6; labelled guide price shows to the close; Dec 22 time conflict line", () => {
  const data = holidayCitiesData();
  const card = (d) => holidayCityPage("washington-dc", data, d).split('id="twb-nutcracker"')[1].split("</article>")[0];
  assert.match(card("2026-12-06"), /Nutcracker Tea Party \(Sun Dec 6/);
  assert.doesNotMatch(card("2026-12-07"), /Tea Party \(Sun Dec 6/);
  assert.match(card("2026-12-27"), /From ≈ \$196<small>tickets for 4, unofficial price, per Mommy Poppins \(Dec 6\)/);
  assert.equal(4 * 61, 244);
  assert.match(card("2026-12-17"), /\$61 for weekend matinees \(≈ \$244 for 4\)/);
  assert.match(card("2026-12-22"), /Tue Dec 22: the show page lists 7pm but its group form lists 6pm/);
  assert.doesNotMatch(card("2026-12-23"), /Tue Dec 22: the show page/);
});

test("R1 #12: NYC compact cards open from a name, cost and date row; nothing dropped", () => {
  const nyc = holidayCityPage("new-york-city", undefined, "2026-11-20");
  const gc = nyc.match(/id="grand-central-train-show"[\s\S]*?<\/article>/)[0];
  assert.match(gc, /class="holiday-card holiday-card-compact">\s*<details><summary><h3>Holiday Train Show at Grand Central<\/h3><span class="holiday-card-glance"><strong>Free<\/strong> · /);
  for (const part of [/holiday-place/, /holiday-figure/, /<strong>When:<\/strong>/, /<strong>Ticket:<\/strong>/, /<strong>Good to know:<\/strong>/, /holiday-source/]) assert.match(gc, part);
  assert.doesNotMatch(gc, /ds-card-more/);
  const glance = (id) => nyc.match(new RegExp(`id="${id}"[\\s\\S]*?<span class="holiday-card-glance">([\\s\\S]*?)</span>`))[1];
  assert.match(glance("bfpl-nutcracker"), /^<strong>Free<\/strong> \(advance tickets sold out\)/);
  assert.match(glance("nybg-train-show"), /for 4, estimate<\/strong> \(\$112 weekends, per Secret NYC; \$132 per Mommy Poppins\)/);
  assert.match(glance("amnh-origami-tree"), /for 4, estimate<\/strong> \(outside NY State; NY residents/);
  assert.match(nyc, /<script src="\.\.\/holiday-cards\.js" defer><\/script>/);
  const cards = nyc.match(/<article id="/g).length;
  assert.equal(cards, (nyc.match(/holiday-card-compact"/g) ?? []).length);
  assert.match(nyc, /<details class="holiday-news-more"><summary>\d+ more new this season<\/summary>/);
  assert.equal((nyc.split('<section class="container holiday-news"')[1].split("<details")[0].match(/<li>/g) ?? []).length, 4);
  // Compact cards are set per city (all eight since Dec 17); the full-card form stays covered by switching the flag off.
  const full = structuredClone(holidayCitiesData());
  delete full.cities["las-vegas"].compact_cards;
  const lv = holidayCityPage("las-vegas", full, "2026-12-16");
  assert.doesNotMatch(lv, /holiday-card-compact/);
  assert.match(lv, /<details class="ds-card-more"><summary>Ticket details, tips and sources<\/summary>/);
  // Chicago's news list folds after 3 lines (news_limit, Dec 15).
  assert.equal((holidayCityPage("chicago", undefined, "2026-12-15").split('<section class="container holiday-news"')[1].split("<details")[0].match(/<li>/g) ?? []).length, 3);
});

test("San Diego, Chicago, San Antonio, DC and Las Vegas: every outing card folds to one row and keeps its full record (design P2, Dec 16)", () => {
  for (const slug of ["chicago", "san-antonio", "washington-dc", "san-diego", "las-vegas"]) {
    const html = holidayCityPage(slug, undefined, "2026-12-16");
    const cards = html.match(/<article id="[\s\S]*?<\/article>/g);
    assert.ok(cards.length >= 10, slug);
    for (const c of cards) {
      assert.match(c, /holiday-card-compact/);
      for (const part of [/<span class="holiday-card-glance"><strong>/, /holiday-place/, /holiday-figure/, /<strong>When:<\/strong>/, /<strong>Ticket:<\/strong>/, /holiday-source/]) assert.match(c, part);
    }
    assert.match(html, /<script src="\.\.\/holiday-cards\.js" defer><\/script>/);
  }
  // Caveats the open card used to show travel with the closed row.
  const row = (slug, id, day = "2026-12-16") => holidayCityPage(slug, undefined, day).match(new RegExp(`id="${id}"[\\s\\S]*?holiday-card-glance">([\\s\\S]*?)</summary>`))[1];
  assert.match(row("san-antonio", "river-boat"), /≈ \$77 for 4, estimate<\/strong> \(a ticket reseller(&#39;|'|’)s price\)/);
  assert.match(row("san-antonio", "six-flags"), /\(plus fee, tax and parking\)/);
  assert.match(row("chicago", "holiday-magic"), /Select dates, Nov 21 to Jan 3/);
  assert.match(row("chicago", "ccm-winter-weeks"), /\(lower price with Illinois ID\)/);
  assert.match(row("chicago", "light-of-christmas-drive-thru"), /≈ \$30 to \$40 for 4, estimate<\/strong> \(per car, fees included; car needed\)/);
  // The per-car price drops once its Dec 14 price read is too old, even though the unit was read later.
  const old = structuredClone(data);
  old.cities.chicago.events.find((ev) => ev.id === "light-of-christmas-drive-thru").price_observed_on = "2026-10-01";
  const stale = holidayCityPage("chicago", old, "2026-12-16").match(/id="light-of-christmas-drive-thru"[\s\S]*?<\/summary>/)[0];
  assert.match(stale, /<strong>Check live<\/strong>/);
  assert.doesNotMatch(stale, /29\.99/);
});

test("San Diego: KPBS prices for the three shows with no official price are labelled, dated and hide when old (Dec 17)", () => {
  const on = (city, id, day) => holidayCityPage("san-diego", city, day).match(new RegExp(`<article id="${id}"[\\s\\S]*?</article>`))[0];
  for (const [id, total, each, read] of [["gsb-nutcracker", "156", 39, "Dec 16"], ["noel-noel-rady-shell", "180", 45, "Dec 17"], ["coastal-christmas", "80", null, "Dec 17"]]) {
    const card = on(undefined, id, "2026-12-17");
    assert.match(card, new RegExp(`holiday-card-glance"><strong>From ≈ \\$${total} for 4</strong>${id === "coastal-christmas" ? " plus fees, select nights" : ""}, unofficial price`));
    assert.match(card, new RegExp(`unofficial price, per KPBS \\(${read}\\)`));
    assert.match(card, /www\.kpbs\.org\/events\/ongoing\//);
    if (each) assert.equal(each * 4, Number(total));
  }
  const [adult, child] = on(undefined, "coastal-christmas", "2026-12-17").match(/\$(\d+) for adults and \$(\d+) for children/).slice(1).map(Number);
  assert.equal(2 * adult + 2 * child, 80);
  // KPBS lists only the Dec 17-20 Nutcracker shows, so its figure leaves with them; the older box office figure stays in the details.
  assert.match(on(undefined, "gsb-nutcracker", "2026-12-20"), /\$156/);
  const late = on(undefined, "gsb-nutcracker", "2026-12-21");
  assert.doesNotMatch(late, /\$156|\$39|lists only/);
  assert.match(late, /holiday-card-glance"><strong>Check live<\/strong>/);
  assert.match(late, /lowest on Nov 13 \(≈ \$236 for 4\)/);
  // Third-party figures sit in price order with the rest (table and cards).
  const order = [...holidayCityPage("san-diego", undefined, "2026-12-17").matchAll(/<article id="([^"]+)"[\s\S]*?holiday-card-glance"><strong>[^<]*?(Free|\$\d+)/g)].map((m) => (m[2] === "Free" ? 0 : Number(m[2].slice(1))));
  assert.equal(order.length, 24); // four added Dec 18, Old Town Dec 19, WorldBeat Kwanzaa Dec 26
  assert.deepEqual(order, [...order].sort((a, b) => a - b));
  assert.match(on(undefined, "coastal-christmas", "2026-12-17"), /on select nights, plus fees/);
  // The range at the top stays built from official prices only.
  assert.match(holidayCityPage("san-diego", undefined, "2026-12-17"), /holiday-answer-figure">[^\n]*<strong>≈ \$60 to \$292/);
  // Buy one, get one free is a one-night offer.
  assert.match(holidayCityPage("san-diego", undefined, "2026-12-17"), /buy one ticket, get one free/i);
  assert.doesNotMatch(holidayCityPage("san-diego", undefined, "2026-12-18"), /buy one ticket, get one free|buy-one-get-one/i);
  const old = structuredClone(data);
  for (const ev of old.cities["san-diego"].events) ev.observed_on = "2026-10-01";
  for (const id of ["gsb-nutcracker", "noel-noel-rady-shell"]) assert.doesNotMatch(on(old, id, "2026-12-17"), /\$\d/, id);
  assert.doesNotMatch(on(old, "coastal-christmas", "2026-12-17"), /\$\d/);
});

test("San Diego: Las Posadas and La Pastorela show dated, labelled facts and leave on time (read Dec 17)", () => {
  const page = (day) => holidayCityPage("san-diego", data, day);
  const card = (id, day) => page(day).match(new RegExp(`<article id="${id}"[\\s\\S]*?</article>`))?.[0] ?? "";
  assert.match(card("las-posadas", "2026-12-18"), /Free[\s\S]*Visit San Diego says 4 p\.m\./);
  assert.ok((page("2026-12-18").match(/5 to 7 p\.m\. \(one listing says 4\)/g) ?? []).length >= 4, "table, glance row and update line carry the disputed start");
  assert.match(page("2026-12-18"), /This weekend[^\n]*Snow and Santa Friday/);
  assert.match(page("2026-12-19"), /Free tonight: Las Posadas[\s\S]*Tonight: free Las Posadas/);
  assert.doesNotMatch(page("2026-12-19"), /Snow and Santa Friday/);
  assert.match(page("2026-12-20"), /This weekend[^\n]*Tonight&#39;s boat parade/);
  assert.doesNotMatch(page("2026-12-20"), /Posadas/);
  const play = card("la-pastorela", "2026-12-18");
  const [adult, child] = play.match(/\$(\d+) adults and \$(\d+) under 12/).slice(1).map(Number);
  assert.match(play, new RegExp(`≈ \\$${2 * adult + 2 * child}[\\s\\S]*unofficial price`));
  assert.match(play, /holiday-card-glance">[^\n]*some sold out/);
  assert.match(play, /KPBS reported the sell-outs on Dec 17/);
  assert.equal((play.match(/showed no price|lists dates but no price/g) ?? []).length, 1, "the missing official price is said once per card");
  // Phones give outing names the wider column, San Diego only so far (design P2, Dec 18).
  assert.match(page("2026-12-18"), /holiday-table-city holiday-table-names/);
  assert.doesNotMatch(holidayCityPage("orlando", data, "2026-12-18"), /holiday-table-names/);
  assert.match(card("la-pastorela", "2026-12-22"), /Last show: Tue Dec 22/);
  assert.doesNotMatch(card("la-pastorela", "2026-12-21"), /2 p\.m\.|Dec 19|Dec 20/);
  assert.doesNotMatch(page("2026-12-23"), /Pastorela/);
});

test("Orlando: cards fold to one row each; two dated, credited holiday photos (design P2s, Dec 15)", () => {
  // The desktop copy beside the h1 is the same photo as the banner (its own test below), so it is set aside here.
  const onePerWidth = (page) => page.replace(/<figure class="licensed-photo brand-hero-photo">[\s\S]*?<\/figure>/, "");
  const html = onePerWidth(holidayCityPage("orlando", undefined, "2026-12-15"));
  const articles = html.match(/<article id="[\s\S]*?<\/article>/g);
  assert.ok(articles.length >= 20);
  for (const a of articles) {
    assert.match(a, /holiday-card-compact">\s*<details><summary>/);
    for (const part of [/holiday-place/, /holiday-figure/, /<strong>When:<\/strong>/, /<strong>Ticket:<\/strong>/, /holiday-source/]) assert.match(a, part);
  }
  const figures = html.match(/<figure[\s\S]*?<\/figure>/g);
  assert.equal(figures.length, 2);
  assert.match(figures[1], /lake-eola-christmas-tree\.webp[\s\S]*December 2017, an older photo[\s\S]*Michael Rivera[\s\S]*CC BY-SA 4\.0/);
  assert.match(figures[0], /seneff-arts-plaza-christmas\.webp[\s\S]*January 2025[\s\S]*Farragutful[\s\S]*CC BY-SA 4\.0/);
  for (const d of ["2026-12-15", "2026-12-28", "2027-01-03", "2027-01-04"]) assert.match(holidayCityPage("orlando", undefined, d), /holiday-answer-figure">[\s\S]*?<small>estimate; /, `${d}: the cost keeps its estimate label`);
  assert.equal((onePerWidth(holidayCityPage("orlando", undefined, "2027-02-15")).match(/<figure/g) ?? []).length, 1, "no outing-section photo once the season is over");
});

test("San Antonio SeaWorld sale price (read Nov 29, Cyber Monday, no end stated) shows to Nov 30 and hides after", () => {
  const ev = data.cities["san-antonio"].events.find((x) => x.id === "seaworld");
  assert.equal(priceIsFresh(ev, "2026-11-30"), true);
  assert.equal(priceIsFresh(ev, "2026-12-01"), false);
  assert.match(holidayCityPage("san-antonio", data, "2026-11-30"), /From ≈ \$200/);
  const after = holidayCityPage("san-antonio", data, "2026-12-01");
  assert.doesNotMatch(after, /≈ \$200|\$49\.99 each/);
});

test("NYC Thanksgiving storm news line (governor release Nov 25): shows through Nov 27, drops Nov 28", () => {
  const on = holidayCityPage("new-york-city", data, "2026-11-26");
  assert.match(on, /Thanksgiving storm<\/a>: state of emergency for the NYC area/);
  assert.match(on, /[Gg]usts to 60 mph Thu 10 a\.m\. until 1 a\.m\. Fri/);
  assert.doesNotMatch(holidayCityPage("new-york-city", data, "2026-11-28"), /Thanksgiving storm<\/a>/);
});

test("NYC parade move credits the Mayor's Office (Nov 25); 8:30 a.m. start credits NYC Event Management (read Nov 26); drops after Nov 28", () => {
  const on = holidayCityPage("new-york-city", data, "2026-11-26");
  assert.match(on, /Thursday&#39;s storm \(Mayor&#39;s Office, Nov 25\)/);
  assert.match(on, /8:30 a\.m\. ET, rain or shine, per NYC Event Management \(read Nov 26/);
  assert.doesNotMatch(on, /the city gives no time/);
  assert.match(on, /mayor-mamdani-issues-travel-advisory-for-thanksgiving-day-as-coa/);
  assert.match(on, /cecm\/cultural-events\/community-notices\.page/);
  const after = holidayCityPage("new-york-city", data, "2026-11-29");
  assert.doesNotMatch(after, /Thursday&#39;s storm \(Mayor&#39;s Office, Nov 25\)/);
  assert.doesNotMatch(after, /per NYC Event Management \(read Nov 26/);
});

test("a sale price hides after price_until with its own reason", () => {
  // LEGOLAND's sale was re-read Dec 15 and runs to Jan 3, the event's last day.
  assert.equal(priceIsFresh(by["legoland-bricktacular"], "2027-01-03"), true);
  assert.equal(priceIsFresh(by["legoland-bricktacular"], "2027-01-04"), false);
  assert.match(holidayCityPage("san-diego", data, "2026-12-16").match(/<article id="legoland-bricktacular"[\s\S]*?<\/article>/)[0], /From ≈ \$276[\s\S]*offer to Jan 3, with a free return visit/);
  const sale = structuredClone(data);
  Object.assign(sale.cities["san-diego"].events.find((ev) => ev.id === "legoland-bricktacular"), { price_observed_on: "2026-11-30", price_until: "2026-12-06" });
  const card = holidayCityPage("san-diego", sale, "2026-12-07").match(/<article id="legoland-bricktacular"[\s\S]*?<\/article>/)[0];
  assert.doesNotMatch(card, /\$69|\$276|too old to show/);
  assert.match(card, /sale price we read on Nov 30 showed only to Dec 6; it may have ended/);
});

test("source line drops the card-wide 'unless noted' date when every source carries its own read date (P3 12-01)", () => {
  const html = holidayCityPage("san-diego", data, "2026-12-01");
  const jb = html.match(/<article id="jungle-bells"[\s\S]*?<\/article>/)[0];
  assert.match(jb, /Zoo hours \(read Dec 27\) and parking \(read Dec 21\)<\/a> · <a [^>]*>KPBS listing: zoo hours \(read Dec 19\)<\/a><\/p>/);
  assert.doesNotMatch(jb, /unless noted/);
  // A card with an undated source keeps the suffix.
  const mixed = sd.events.find((ev) => !ev.sources.every((s) => /\(read /.test(s.label)));
  if (mixed) assert.match(html.match(new RegExp(`<article id="${mixed.id}"[\\s\\S]*?</article>`))[0], /unless noted\)<\/p>/);
});

test("Jungle Bells card shows the zoo's own Dec 25 to Jan 3 hours from Dec 27 (read Dec 27 ET) instead of the KPBS listing", () => {
  const jb = (day) => holidayCityPage("san-diego", holidayCitiesData(), day).match(/<article id="jungle-bells"[\s\S]*?<\/article>/)[0];
  assert.match(jb("2026-12-28"), /Zoo hours: 9 a\.m\. to 8 p\.m\. through Jan 3, per the zoo(&#39;|')s page read Dec 27\./);
  assert.doesNotMatch(jb("2026-12-28"), /KPBS, the local public radio station, lists/);
  assert.match(jb("2026-12-24"), /KPBS, the local public radio station, lists/);
  assert.doesNotMatch(jb("2026-12-24"), /through Jan 3, per the zoo/);
});

test("stepped dated parts show one at a time and never list nights already past", () => {
  const data = holidayCitiesData();
  const goodToKnow = (day) => holidayCityPage("san-diego", data, day).match(/Good to know:<\/strong> Nights left:[^<]*/)?.[0] ?? "";
  assert.match(goodToKnow("2026-12-01"), /Nights left: Dec 4 to 6, 11 to 13/);
  assert.equal((goodToKnow("2026-12-07").match(/Nights left/g) ?? []).length, 1);
  assert.doesNotMatch(goodToKnow("2026-12-07"), /Dec 4 to 6|dog night/);
  assert.match(goodToKnow("2026-12-24"), /Nights left: Dec 26 to 30\. Rain/);
  assert.equal(goodToKnow("2026-12-31"), "");
  const bad = { ...data.cities["san-diego"], events: data.cities["san-diego"].events.map((ev) => (ev.id === "jingle-jets" ? { ...ev, watch: [{ text: "x", until: "2026-12-06", from: "2026-12-07" }, { text: "$5 off", until: "2026-12-06" }] } : ev)) };
  const errors = validateHolidayCity(bad).join("\n");
  assert.match(errors, /jingle-jets: watch part needs text and an ISO until/);
  assert.match(errors, /jingle-jets: watch holds a price/);
});

test("Christmas Eve/Day section uses only recorded Dec 24-25 facts, lists the rest as unknown and drops after Dec 25 (G16 row 9)", async () => {
  const { validateChristmasDays } = await import("./page-generation/holiday-city-page.mjs");
  const data = holidayCitiesData();
  const nyc = data.cities["new-york-city"];
  assert.deepEqual(validateChristmasDays(nyc), []);
  const section = (day) => holidayCityPage("new-york-city", data, day).match(/<section[^>]*holiday-xmas-title[\s\S]*?<\/section>/)?.[0] ?? "";
  const dec1 = section("2026-12-01");
  // by_day since the Dec 16 re-read: one card per day, each open outing with its cost for 4.
  // cost_groups since Dec 19: name, cost for 4 at the right, hours under the name.
  const days = (d) => section(d).replaceAll("\u00a0", " ").replaceAll("&nbsp;", " ").split("<h3>").slice(1);
  const [eve16, day16] = days("2026-12-16");
  assert.match(eve16, /^Christmas Eve, Thu Dec 24/);
  assert.match(eve16, /#radio-city">[^<]*<\/a><\/span> <strong class="holiday-day-cost">From ≈ \$180<\/strong> <span class="holiday-day-when">Shows at 11 a\.m\., 2, 5 and 8 p\.m\., per NYTIX\. Price on Nov 30, per a local guide; Christmas may cost more\./);
  assert.match(eve16, /#bryant-park-rink">[^\n]*?Free with your own skates; 4 rentals <span class="holiday-nowrap">≈ \$75 to \$258/);
  assert.match(eve16, /#macys-santaland">[^<]*<\/a><\/span> <span class="holiday-day-when">Last day, 10 a\.m\. to 9 p\.m\./);
  assert.match(eve16, /Not on:<\/strong> <a href="#bronx-zoo">/);
  assert.match(day16, /<li><span><a href="#elf-experience">Elf Experience<\/a><\/span> <strong class="holiday-day-cost">From ≈ \$160<\/strong> <span class="holiday-day-when">11 a\.m\. to 5 p\.m\. Price per Blooloop; Christmas not priced\./);
  assert.match(day16, /#big-apple-circus">[^<]*<\/a><\/span> <strong class="holiday-day-cost">From ≈ \$904<\/strong> <span class="holiday-day-when">Noon show on AXS; Broadway\.com also lists 4 p\.m\. Price per Broadway\.com\./);
  assert.match(day16, /Not on:[^\n]*#grand-central-train-show">Grand Central train show<\/a>[^\n]*#merchants-house-christmas-carol">[^<]*<\/a> \(no show\)/);
  assert.match(day16, /No Christmas Day hours posted:<\/strong> <a href="#nycb-nutcracker">/);
  // The top box points to the Christmas Day list Dec 15-25 only, and its count matches the list.
  const top = (day) => holidayCityPage("new-york-city", data, day).split('id="holiday-xmas-title"')[0];
  assert.doesNotMatch(top("2026-12-14"), /Open on Christmas Day:/);
  const openCount = (days("2026-12-15")[1].split("Not on:")[0].match(/<li>/g) ?? []).length;
  assert.ok(top("2026-12-15").includes(`${openCount - 1} more options, plus <a href="#christmas-open">zoos and museums</a> from <strong class="holiday-nowrap">≈&nbsp;$38 for 4</strong>; if it rains, the Jewish Museum, ≈&nbsp;$48`));
  // Christmas Eve: outings on regular hours carry that label, and the unknown list covers both days.
  assert.match(days("2026-12-15")[0], /#met-christmas-tree">[^<]*<\/a><\/span> <strong class="holiday-day-cost">≈ \$60<\/strong> <span class="holiday-day-when">10 a\.m\. to 5 p\.m\.\*</);
  assert.match(days("2026-12-15")[0], /Greeley Square Christmas Carousel<\/a>[^\n]*?10 a\.m\. to 10 p\.m\., not in bad weather\.\*/);
  assert.match(days("2026-12-15")[1], /Not on:[^\n]*#nybg-train-show[\s\S]*no holiday hours<\/summary>[^\n]*#lightscape/);
  assert.match(section("2026-12-15"), /\* Regular hours: no change was listed for that day/);
  assert.match(top("2026-12-26"), /No ticket listed:/);
  assert.doesNotMatch(section("2026-12-24"), /\.\.<\/li>/);
  assert.doesNotMatch(dec1, /#holiday-nostalgia-train|#prospect-park-nye-fireworks/);
  // AMNH's listing end (Jan 20, year misprinted) stays unconfirmed: the tree is never listed as "no Christmas hours posted".
  assert.match(dec1, /#amnh-origami-tree/);
  const dec25 = section("2026-12-25");
  assert.match(dec25, /What's open Christmas Day 2026/);
  assert.doesNotMatch(dec25, /Christmas Eve|Dec 24/);
  assert.equal(section("2026-12-26"), "");
  // Orlando (by_day since the Dec 15 re-read): one card per day, each open outing with its cost for 4.
  const orl = data.cities.orlando;
  assert.deepEqual(validateChristmasDays(orl), []);
  const orlDays = (d) => holidayCityPage("orlando", data, d).replaceAll(" ", " ").match(/<section[^>]*holiday-xmas-title[\s\S]*?<\/section>/)?.[0] ?? "";
  const [orlEve, orlDay] = orlDays("2026-12-15").split("<h3>").slice(1);
  // Free and paid lists since Dec 19.
  const orlPlain = (v) => v.replaceAll("&nbsp;", " ");
  assert.match(orlPlain(orlEve), /#eola-tree-show">[^<]*<\/a><\/span> <strong class="holiday-day-cost">Free<\/strong> <span class="holiday-day-when">Shows hourly, 5:45 to 9:45 p\.m\./);
  assert.match(orlPlain(orlEve), /#morse-christmas-eve">[^<]*<\/a><\/span> <strong class="holiday-day-cost">Free<\/strong> <span class="holiday-day-when">9:30 a\.m\. to 4 p\.m\.; live music from 1 p\.m\./);
  assert.match(orlPlain(orlEve), /#crayola-christmas">Crayola Experience<\/a><\/span> <strong class="holiday-day-cost">≈ \$124<\/strong> <span class="holiday-day-when">10 a\.m\. to 4 p\.m\./);
  assert.match(orlEve, /Not on:<\/strong> [^\n]*#frontyard[^\n]*#winter-garden-holidays/);
  assert.match(orlPlain(orlDay), /#eola-tree-show[\s\S]*#gatorland-ho-down">Gatorland<\/a><\/span> <strong class="holiday-day-cost">≈ \$128<\/strong> <span class="holiday-day-when">10 a\.m\. to 5 p\.m\.; says open all holidays, so call to confirm\.[\s\S]*#icon-park[\s\S]*#legoland-bricktacular[^\n]*10 a\.m\. to 7 p\.m\./);
  assert.match(orlDay, /#disney-springs">[^\n]*per a local trip guide; hours not posted, no Santa/);
  assert.match(orlDay, /Not on:<\/strong> <a href="#crayola-christmas">[^\n]*#holiday-magic-show[^\n]*\(no show listed\)[^\n]*#frontyard/);
  // Outings over by Dec 23 are not listed; the ballet has no Christmas Day answer. Every outing in season has a Dec 24-25 line since Dec 21.
  assert.doesNotMatch(orlDays("2026-12-15"), /#mickeys-party|#lake-eola"/);
  assert.doesNotMatch(orlDay, /couldn&#39;t confirm holiday hours/);
  assert.match(orlPlain(orlDay), /#dazzling-nights">[^\n]*Evening only, says Leu Gardens/);
  assert.match(orlDay, /Not on:<\/strong> [^\n]*#charlie-brown">[^\n]*\(no show listed\)/);
  assert.doesNotMatch(orlDay, /No Christmas Day hours posted/);
  assert.equal(orlDays("2026-12-26"), "");
  const orlAfter = holidayCityPage("orlando", data, "2026-12-26");
  assert.doesNotMatch(orlAfter, /Christmas Day|Christmas Eve|gatorland/);
  // The Ho-Down ends Dec 20; Gatorland stays listed as an open park through Christmas Day.
  assert.match(holidayCityPage("orlando", data, "2026-12-21"), /id="gatorland-ho-down"[\s\S]*?When:<\/strong> Regular park 10 a\.m\. to 5 p\.m\. every day/);
  // DC: "Dec 22 to 24" (Frost Fair storytimes) counts as the record speaking to Dec 24; ZooLights has no nights Dec 24-25 (skip).
  assert.deepEqual(validateChristmasDays(data.cities["washington-dc"]), []);
  const dcDays = (d) => holidayCityPage("washington-dc", data, d).replaceAll("\u00a0", " ").match(/<section[^>]*holiday-xmas-title[\s\S]*?<\/section>/)?.[0] ?? "";
  const [dcEve, dcDay] = dcDays("2026-12-15").split("<h3>").slice(1);
  assert.match(dcEve, /#washington-harbour-rink">[^<]*<\/a><\/span> <strong class="holiday-day-cost">≈ \$76<\/strong> <span class="holiday-day-when">Sessions 11 a\.m\. to 6:30 p\.m\./);
  assert.match(dcEve, /#twb-nutcracker">Washington Ballet Nutcracker<\/a><\/span> <span class="holiday-day-when">Shows at 11 a\.m\. and 4 p\.m\./);
  assert.match(dcEve, /#frost-fair">[^<]*<\/a><\/span> <strong class="holiday-day-cost">Free<\/strong> <span class="holiday-day-when">Storytime 10:30 a\.m\.; closes at 3 p\.m\./);
  assert.match(dcDay, /#national-tree[\s\S]*#cjm-dec-25[\s\S]*#washington-harbour-rink[\s\S]*1 to 10:30 p\.m\.[\s\S]*Not on:<\/strong> <a href="#seasons-greenings">[^\n]*#frost-fair[^\n]*#sculpture-garden-rink/);
  // Christmas Day hours from a local guide (read Dec 19), each naming it.
  for (const id of ["enchant", "light-yards", "dc-temple-lights", "meadowlark", "gaylord-ice", "museum-of-illusions"]) assert.match(dcDay, new RegExp(`#${id}">[^\n]*?p\\.m\\.(; [a-z ]+\\.)?\\*`), id);
  assert.match(dcDay, /\* Hours per the guide Mommy Poppins/);
  assert.match(dcEve, /Not on:<\/strong> [^\n]*#zoolights[^\n]*#holiday-market[^\n]*\(ends Dec 23\)/);
  assert.match(dcDay, /Not on:<\/strong> [^\n]*#zoolights/);
  assert.match(dcEve, /No hours posted, so check first:[\s\S]*#national-tree[^\n]*Usual hours 10 a\.m\. to 10 p\.m\./);
  assert.doesNotMatch(dcDays("2026-12-15"), /#mount-vernon/);
  // The Folger closes early on Dec 31 too; that line outlives Christmas, and no Dec 24-25 text does.
  assert.match(holidayCityPage("washington-dc", data, "2026-12-15"), /Closes at 3 p\.m\. on Dec 24 and 31; closed Dec 25\./);
  const dcAfter = holidayCityPage("washington-dc", data, "2026-12-26");
  assert.match(dcAfter, /Closes at 3 p\.m\. on Dec 31\./);
  assert.doesNotMatch(dcAfter, /naming Christmas Eve|names? (neither|Christmas Eve)|(Closed|Dec 24 and 31|not|Not on) Dec 2[45]\b|Dec 24: 11|#washington-harbour-rink">Open/);
  assert.doesNotMatch(dcDays("2026-12-25"), /Christmas Eve, Thu/);
  assert.equal(dcDays("2026-12-26"), "");
  // Chicago: ZooLights closed both days (its own read date), Christkindlmarket's last downtown day, 4 closed Dec 25.
  assert.deepEqual(validateChristmasDays(data.cities.chicago), []);
  assert.match(validateChristmasDays({ ...data.cities.chicago, christmas_days: { until: "2026-12-25", items: [{ id: "zoolights", dec24: "open", dec24_note: "x" }] } }).join(), /dec24_note needs dec24 "closed"/);
  // by_day since Dec 16 (design P2): one card per day, our under-6 pick first, each open outing with its cost.
  const chiDays = (d) => (holidayCityPage("chicago", data, d).match(/<section[^>]*holiday-xmas-title[\s\S]*?<\/section>/)?.[0] ?? "").replaceAll("\u00a0", " ").replaceAll("&nbsp;", " ").split("<h3>").slice(1);
  const [chiEve, chiDay] = chiDays("2026-12-16");
  assert.match(chiEve, /^Christmas Eve, Thu Dec 24<\/h3>/); // free and paid lists since Dec 19
  assert.match(chiEve, /<li><span><strong>Our pick for under 6:<\/strong> <a href="#ccm-winter-weeks">[^<]*<\/a><\/span> <strong class="holiday-day-cost">≈ \$84 to \$100<\/strong> <span class="holiday-day-when">10 a\.m\. to 2 p\.m\./);
  assert.match(chiEve, /#griffin-msi">[^\n]*?Check live<\/strong> <span class="holiday-day-when">9:30 a\.m\. to 4 p\.m\./);
  assert.match(chiEve, /#christkindlmarket">Christkindlmarket downtown<\/a><\/span> <strong class="holiday-day-cost">Free entry<\/strong> <span class="holiday-day-when">11 a\.m\. to 4 p\.m\., its last day\./);
  assert.match(chiEve, /#winter-wonderfest">[^\n]*?≈ \$108 to \$128</);
  // Closed on Dec 24 stays out of the open list (persona P2, 12-01).
  assert.match(chiEve, /Not on:<\/strong> <a href="#zoolights">[^<]*<\/a>; <a href="#holiday-magic">[^<]*<\/a> \(not on its event dates\)\./);
  assert.doesNotMatch(chiEve.split("Not on:")[0], /#zoolights|#holiday-magic/);
  assert.deepEqual([...chiDay.split("Not on:")[0].matchAll(/<li><span>(?:<strong>[^<]*<\/strong> )?<a href="#([^"]+)"/g)].map((m) => m[1]), ["lincoln-park-zoo-day", "morton-illumination", "chicago-christmas-tree", "art-on-the-mart", "garfield-winter-show", "light-of-christmas-drive-thru", "maggie-daley-ribbon", "skydeck-holidays"]);
  // Firm hours first; outings without posted Eve hours sit under their own label; the children's museum posts hours since the Dec 17 read.
  const [firm, check] = chiEve.split("No hours posted, so check first:");
  assert.match(firm, /#morton-illumination/);
  assert.match(firm, /#ccm-winter-weeks/);
  assert.doesNotMatch(check, /#ccm-winter-weeks/);
  assert.match(firm, /#maggie-daley-ribbon">[^\n]*?Sessions at 8 a\.m\., 11 a\.m\. and 2 p\.m\./i); // read Dec 17, as on the teens guide
  assert.match(chiDay, /Adler and Children(&#39;|')s Museum are closed; we couldn(&#39;|')t confirm Shedd/);
  const ribbon = data.cities.chicago.events.find((ev) => ev.id === "maggie-daley-ribbon");
  assert.equal(4 * 21, ribbon.cost_high);
  for (const card of [chiEve, chiDay]) assert.match(card, /#maggie-daley-ribbon">[^\n]*?≈ \$84<\/strong>[^\n]*? Holiday price, skates included/);
  assert.match(chiDay, /read Dec 1\d to Dec 20/);
  assert.match(chiDay, /Our pick for under 6:<\/strong> <a href="#lincoln-park-zoo-day">[^\n]*#skydeck-holidays">[^\n]*From ≈ \$112<[^\n]*per Mommy Poppins/);
  // The arboretum card prices its night lights; its grounds are free on Christmas Day, so $88 never shows here.
  assert.match(chiDay, /#morton-illumination">[^<]*<\/a><\/span> <strong class="holiday-day-cost">Free<\/strong> <span class="holiday-day-when">Daytime walk,[^<]*Children(&#39;|')s Garden closed; no light show\.</);
  assert.doesNotMatch(chiEve + chiDay, /\$88|#cta-holiday-train|#metra-holiday-train|#navy-pier-nye-fireworks/);
  assert.match(chiDay, /Not on:[^\n]*#ccm-winter-weeks[^\n]*#griffin-msi[^\n]*#winter-wonderfest[^\n]*#chicago-lightscape[^\n]*#zoolights[^\n]*#holiday-magic/);
  // Dec 20: the Park District lists Garfield Park open on Dec 25, so it left the no-hours list for the open list.
  // Dec 20: the drive-thru organizer says it is open on Christmas Eve and Day, so it left the no-hours list too.
  assert.doesNotMatch(chiDay.split("Not on:")[1] ?? "", /#light-of-christmas-drive-thru/);
  assert.doesNotMatch(chiDay.split("No holiday hours posted:")[1], /#garfield-winter-show/);
  assert.match(chiDay.split("Not on:")[0], /#garfield-winter-show/);
  assert.equal(chiDays("2026-12-25").length, 1);
  assert.doesNotMatch(holidayCityPage("chicago", data, "2026-12-25"), /Thu Dec 24|Christmas Eve and Day hours/);
  const chiBad = (it) => validateChristmasDays({ ...data.cities.chicago, christmas_days: { until: "2026-12-25", items: [it] } }).join();
  assert.match(chiBad({ id: "zoolights", dec24: "closed", dec24_pick: true }), /dec24_cost and dec24_pick need an open dec24/);
  assert.match(chiBad({ id: "zoolights", dec25: "closed", dec25_cost: "Free" }), /need dec25 "open"/);
  assert.match(chiBad({ id: "zoolights", dec24: "closed", dec24_check: true }), /dec24_check needs an open dec24/);
  assert.match(validateChristmasDays({ ...data.cities.chicago, christmas_days: { until: "2026-12-25", items: [{ id: "griffin-msi", dec24: "open" }, { id: "zoolights", dec24: "open", dec24_pick: true }] } }).join(), /dec24_pick marks one outing, listed first/);
  assert.match(chiBad({ id: "zoolights", dec24: "open", dec24_cost: "$5" }), /holds a price/);
  // Las Vegas (Dec 17): one card per day with the day's cost for 4; unposted hours get their own list; Enchant's Christmas Day stays unknown.
  assert.deepEqual(validateChristmasDays(data.cities["las-vegas"]), []);
  const lvSection = holidayCityPage("las-vegas", data, "2026-12-17").match(/<section[^>]*holiday-xmas-title[\s\S]*?<\/section>/)?.[0] ?? "";
  // Free and paid lists since Dec 19.
  const [lvEve, lvDay] = lvSection.replaceAll("&nbsp;", " ").split("<h3>Christmas Day");
  assert.match(lvEve, /Our pick for under 6:<\/strong> <a href="#ethel-m-cactus-garden">[^<]*<\/a><\/span> <strong class="holiday-day-cost">≈ \$12<\/strong> <span class="holiday-day-when">5 to 8 p\.m\./);
  assert.match(lvEve, /No hours posted, so check first:[\s\S]*#magical-forest[\s\S]*#enchant-las-vegas/);
  assert.match(lvDay, /Our pick for under 6:<\/strong> <a href="#bellagio-conservatory">[^<]*<\/a><\/span> <strong class="holiday-day-cost">Free<\/strong> <span class="holiday-day-when">Open 24 hours\./);
  assert.match(lvDay, /#glittering-lights">[^<]*<\/a><\/span> <strong class="holiday-day-cost">≈ \$39 to \$44<\/strong> <span class="holiday-day-when">From 4:30 or 5 to 10 p\.m\./);
  assert.match(lvDay, /#oasis-ice-rink">[^<]*<\/a><\/span> <strong class="holiday-day-cost">From ≈ \$120<\/strong> <span class="holiday-day-when">2 p\.m\. to 2 a\.m\./);
  assert.match(lvDay, /Not on:<\/strong>[^\n]*#ethel-m-cactus-garden[^\n]*#magical-forest/);
  assert.match(lvDay, /No Christmas Day hours posted:<\/strong>[^\n]*#enchant-las-vegas/);
  assert.doesNotMatch(lvSection, /#summerlin-parade/);
  // unknown_inline (no city uses it now): with no outing confirmed open Dec 25, the unknowns are a visible line, not a collapsed list.
  const lvNoOpenData = structuredClone(data);
  const lvCd = lvNoOpenData.cities["las-vegas"].christmas_days;
  lvCd.items = lvCd.items.filter((i) => i.dec25 !== "open" && i.id !== "enchant-las-vegas" && i.id !== "summerlin-holidays");
  for (const k of ["by_day", "by_day_note", "hours_source", "cost_groups", "show_check", "day_lead"]) delete lvCd[k];
  lvNoOpenData.cities["las-vegas"].picks = lvNoOpenData.cities["las-vegas"].picks.filter((p) => !p.in_days);
  lvCd.unknown_inline = true;
  const lvNoOpen = holidayCityPage("las-vegas", lvNoOpenData, "2026-12-01").match(/<section[^>]*holiday-xmas-title[\s\S]*?<\/section>/)?.[0] ?? "";
  assert.match(lvNoOpen, /Might be open Thu Dec 24 and Fri Dec 25, check first:<\/strong>[^\n]*<a href="#summerlin-holidays">Rock Rink and holiday train \(Downtown Summerlin; its shops are closed that day\)<\/a>[^\n]*#enchant-las-vegas[^\n]*\(no Christmas Eve or Day hours posted\)\.<\/li>/);
  assert.match(holidayCityPage("las-vegas", lvNoOpenData, "2026-12-25"), /Might be open Fri Dec 25, check first:[^\n]*\(no Christmas hours posted\)/);
  assert.match(validateChristmasDays({ ...data.cities["las-vegas"], christmas_days: { ...data.cities["las-vegas"].christmas_days, unknown_inline: "yes", unknown_short: { nope: "x" } } }).join(), /unknown_inline is true or false.*unknown unknown_short nope/);
  assert.doesNotMatch(lvNoOpen, /<details/);
  assert.equal(holidayCityPage("las-vegas", data, "2026-12-26").includes("holiday-xmas-title"), false);
  assert.doesNotMatch(holidayCityPage("las-vegas", data, "2026-12-25"), /Christmas Eve, Thu|Closed Thu Dec 24/);
  // San Antonio (Dec 14-15 reads): one card per day with the day's cost for 4; Illuminate closed Dec 25; unread calendars named.
  assert.deepEqual(validateChristmasDays(data.cities["san-antonio"]), []);
  const saSection = holidayCityPage("san-antonio", data, "2026-12-15").match(/<section[^>]*holiday-xmas-title[\s\S]*?<\/section>/)?.[0] ?? "";
  const [saEve, saDay] = saSection.replaceAll("&nbsp;", " ").split("<h3>Christmas Day"); // free and paid lists since Dec 19
  assert.match(saDay, /Our pick for under 6:<\/strong> <a href="#zoo-lights">San Antonio Zoo<\/a><\/span> <strong class="holiday-day-cost">≈ \$32<\/strong> <span class="holiday-day-when">11 a\.m\. to 9 p\.m\./);
  assert.match(saDay, /#pearl-ice-rink">[^<]*<\/a><\/span> <strong class="holiday-day-cost">≈ \$80<\/strong> <span class="holiday-day-when">11 a\.m\. to 4 p\.m\./);
  assert.match(saDay, /Not on:<\/strong> [^\n]*#missions-break[^\n]*#illuminate[^\n]*#six-flags">[^<]*<\/a> \(per a local guide\)/);
  assert.match(saDay, /#seaworld">SeaWorld San Antonio<\/a><\/span> <strong class="holiday-day-cost">Check live<\/strong> <span class="holiday-day-when">Open, says SeaWorld; likely 1 to 9 p\.m\., per two independent sites; confirm\./); // open per its own FAQ, read Dec 15
  assert.doesNotMatch(saDay, /couldn&#39;t confirm holiday hours[^\n]*#seaworld"/);
  assert.match(saEve, /#rock-holidays">Rink at The Rock<\/a><\/span> <strong class="holiday-day-cost">Free entry<\/strong> <span class="holiday-day-when">11 a\.m\. to 7 p\.m\./);
  assert.doesNotMatch(saSection, /#caverns|#holidays-at-hemisfair/);
  // Boston's Dec 1-14 record (one line per day, nothing confirmed open Dec 25) keeps the say_none_open and unknown_inline forms covered.
  assert.deepEqual(validateChristmasDays(data.cities.boston), []);
  const bosOld = bostonBeforeDec15(data);
  const bosSection = holidayCityPage("boston", bosOld, "2026-12-01").match(/<section[^>]*holiday-xmas-title[\s\S]*?<\/section>/)?.[0] ?? "";
  assert.match(bosSection, /Christmas Eve, Thu Dec 24:<\/strong> <a href="#holiday-pops-kids">[^<]*<\/a>: 11 a\.m\./);
  assert.match(bosSection, /Christmas Day, Fri Dec 25:<\/strong> nothing on this page is confirmed open\./);
  assert.match(bosSection, /Closed Fri Dec 25:<\/strong> <a href="#zoolights">[^<]*<\/a> \(zoo’s page gives no year\)/);
  assert.doesNotMatch(holidayCityPage("las-vegas", data, "2026-12-01"), /confirmed open\./);
  assert.match(validateChristmasDays({ ...bosOld.cities.boston, christmas_days: { ...bosOld.cities.boston.christmas_days, say_none_open: true, items: [{ id: "zoolights", dec25: "open" }] } }).join("\n"), /say_none_open with an outing open/);
  assert.match(bosSection, /Might be open Thu Dec 24 and Fri Dec 25, check first:<\/strong> <a href="#nutcracker">/);
  assert.doesNotMatch(bosSection, /#pru-santa|#first-night|<details/);
  assert.equal(holidayCityPage("boston", data, "2026-12-26").includes("holiday-xmas-title"), false);
  // San Diego (12-02): zoo open Dec 25 (Jungle Bells + Santa's Factory, read Dec 2); Midway and Safari Park evenings not on either day.
  assert.deepEqual(validateChristmasDays(data.cities["san-diego"]), []);
  const sdSection = holidayCityPage("san-diego", data, "2026-12-02").match(/<section[^>]*holiday-xmas-title[\s\S]*?<\/section>/)?.[0] ?? "";
  // by_day layout (12-15): one card per day, with each outing's cost for 4 on that day.
  const [sdEve, sdDay] = sdSection.split("<h3>Christmas Day, Fri Dec 25</h3>");
  for (const id of ["rady-ice-rink", "jungle-bells", "legoland-bricktacular", "skating-by-the-sea", "del-lightshow", "seaworld-christmas", "old-town-lights"]) for (const part of [sdEve.split("Christmas Eve, Thu Dec 24</h3>")[1], sdDay]) assert.match(part.split("Not on:")[0], new RegExp(`<li><span>(?:<strong>[^<]*</strong> )?<a href="#${id}"`), id);
  assert.match(sdEve, /#jungle-bells">San Diego Zoo<\/a><\/span> <strong class="holiday-day-cost">≈ \$272 to \$292<\/strong> <span class="holiday-day-when">Santa&#39;s Factory noon to 4&nbsp;p\.m\./);
  assert.match(sdDay, /#jungle-bells">San Diego Zoo<\/a><\/span> [^\n]*?9&nbsp;a\.m\. to 8&nbsp;p\.m\., per KPBS/);
  assert.match(sdEve, /Not on:<\/strong> <a href="#wild-holidays">[^<]*<\/a> \(daytime Santa 10 a\.m\. to 3 p\.m\.\); <a href="#jingle-jets">/);
  assert.match(sdDay, /Not on:<\/strong>[^\n]*#wild-holidays[^\n]*#jingle-jets/);
  assert.match(sdDay, /No holiday hours posted:<\/strong> <a href="#lightscape">/);
  assert.match(sdDay, /Not on:<\/strong>[^\n]*#old-globe-grinch[^\n]*#coastal-christmas/); // only Dec 22, 23 and 26 were left on its site Dec 21
  assert.match(sdDay, /read Dec 14 to Dec 21;/);
  const sdNow = holidayCityPage("san-diego", data, "2026-12-15");
  assert.match(sdNow, /Rady Children&#39;s Ice Rink<\/a><\/span> <strong class="holiday-day-cost">≈ \$100<\/strong> <span class="holiday-day-when">Noon to 5&nbsp;p\.m\. and 5:30 to 7:30&nbsp;p\.m\./); // the Dec 25 price, not today's
  // A price too old to show on the day leaves the line.
  const oldRink = structuredClone(data);
  oldRink.cities["san-diego"].events.find((ev) => ev.id === "rady-ice-rink").observed_on = "2026-11-20";
  assert.doesNotMatch(holidayCityPage("san-diego", oldRink, "2026-12-15"), /Ice Rink<\/a>: noon[^\n]{0,90}\$100/);
  assert.equal(holidayCityPage("san-diego", data, "2026-12-25").includes("Christmas Eve, Thu"), false);
  assert.equal(holidayCityPage("san-diego", data, "2026-12-26").includes("holiday-xmas-title"), false);
  // The gate price and the price's source follow the cost; outside prices are bold with their source (persona P2, 12-17).
  const plain = (slug) => holidayCityPage(slug, data, "2026-12-17").replaceAll("&nbsp;", " ");
  assert.equal(plain("san-diego").match(/From ≈ \$276<\/strong> <span class="holiday-day-when">10 a\.m\. to 7 p\.m\. \$556 at the gate\.<\/span>/g)?.length, 2);
  assert.match(plain("las-vegas"), /≈ \$82 to \$103<\/strong> <span class="holiday-day-when">Dive at 4 p\.m\., Santa&#39;s last day\. A local guide&#39;s prices\./);
  assert.match(plain("las-vegas"), /≈ \$100 to \$120<\/strong> <span class="holiday-day-when">On its date list;[^<]*Price per local guides\./);
  assert.match(plain("orlando"), /≈ \$806<\/strong>[^\n]*before tax, Dec 24 to 30, per independent news sites/);
  assert.match(plain("san-antonio"), /≈ \$40 to \$50 a car<\/strong> <span class="holiday-day-when">5:30 to 11 p\.m\.[^<]*per a local guide\./);
  assert.match(validateChristmasDays({ ...data.cities["san-diego"], christmas_days: { ...data.cities["san-diego"].christmas_days, items: [{ id: "rady-ice-rink", dec24: "open", day_note: "x" }] } }).join(), /day_note is true/);
  // Layout (design P2, 12-17): notes sit under the Christmas Day card when Christmas Eve is clearly longer, beside it on Dec 25, else below both; never lost.
  // Every city uses the free and paid lists since Dec 19, so San Antonio without them covers the side layout.
  const noGroups = structuredClone(data);
  delete noGroups.cities["san-antonio"].christmas_days.cost_groups;
  for (const it of noGroups.cities["san-antonio"].christmas_days.items) { delete it.dec24_pick; delete it.dec25_pick; } // plain lists put the pick first
  for (const [slug, day, side, from = data] of [["san-antonio", "2026-12-17", true, noGroups], ["san-antonio", "2026-12-17", false], ["las-vegas", "2026-12-17", false], ["san-diego", "2026-12-17", false], ["san-diego", "2026-12-25", false]]) {
    const part = holidayCityPage(slug, from, day).match(/<section[^>]*holiday-xmas-title[\s\S]*?<\/section>/)[0];
    assert.equal(part.includes("holiday-days-side"), side, `${slug} ${day}`);
    assert.equal(part.match(/so check the day before\./g).length, 1);
    assert.equal(part.match(/<div\b/g).length, part.match(/<\/div>/g).length);
  }
  const bad = { ...nyc, christmas_days: { until: "2026-12-24", skip: ["nope"], items: [{ id: "rockefeller-tree", dec25: "maybe" }, { id: "met-christmas-tree", dec24: "$5 entry" }, { id: "dyker-heights-lights", dec25: "open" }, { id: "lightscape", dec24: "x", dec25_note: "y" }] } };
  const errors = validateChristmasDays(bad).join("\n");
  assert.match(errors, /until must be an ISO Dec 25/);
  assert.match(errors, /unknown skip nope/);
  assert.match(errors, /dec25 is open, closed or absent/);
  assert.match(errors, /met-christmas-tree: holds a price/);
  assert.match(errors, /dyker-heights-lights: its record says nothing about Dec 24 or 25/);
  assert.match(errors, /lightscape: dec25_note needs dec25/);
});

test("Orlando Holiday on the Drive (city page read Dec 2): card and news line drop after Dec 3", () => {
  const dec2 = holidayCityPage("orlando", undefined, "2026-12-02");
  assert.ok(dec2.includes('id="holiday-on-the-drive"'));
  assert.ok(dec2.includes("Thu Dec 3, 2026, 5 to 9 p.m."));
  assert.ok(/College Park(&#39;|'|’)s one-night holiday event/.test(dec2));
  const dec4 = holidayCityPage("orlando", undefined, "2026-12-04");
  assert.ok(!/one-night holiday event/.test(dec4));
  assert.ok(!dec4.includes('id="holiday-on-the-drive"'));
});

test("Dated parts in dates, table_when, answer_when and extra drop as their days pass (past-date sweep, Dec 2)", () => {
  const sa = (d) => holidayCityPage("san-antonio", undefined, d);
  const alamo = (d) => sa(d).match(/id="alamo-saturdays"[\s\S]*?<\/article>/)[0];
  assert.match(alamo("2026-12-02"), /When:<\/strong> Dec 5, 10 a\.m\. to 2 p\.m\. living history; Dec 12/);
  assert.doesNotMatch(sa("2026-12-02"), /Nov 28, 6 to 8 p\.m\. tree lighting|4 Saturdays/);
  assert.match(sa("2026-12-02"), /3 Saturdays, Dec 5 to 19/);
  assert.match(sa("2026-12-06"), /2 Saturdays, Dec 12 and 19/);
  assert.doesNotMatch(alamo("2026-12-06"), /living history|musket/);
  assert.match(alamo("2026-12-13"), /When:<\/strong> Dec 19, 6 to 8 p\.m\. holiday movie<\/p>/);
  const extra = (d) => holidayCityPage("new-york-city", undefined, d).match(/id="bryant-park-santa"[\s\S]*?<\/article>/)[0];
  assert.match(extra("2026-12-02"), /Sat-Sun Dec 5-6/);
  assert.match(extra("2026-12-07"), /No extra costs listed for the free photos\./);
  assert.doesNotMatch(extra("2026-12-07"), /ticketed Santa meet/);
  const magic = (d) => holidayCityPage("chicago", undefined, d).match(/id="holiday-magic"[\s\S]*?<\/article>/)[0];
  assert.match(magic("2026-12-10"), /Not listed: Dec 14 to 16, Dec 24 and 25\./);
  assert.doesNotMatch(magic("2026-12-10"), /Dec 7 to 9|Nov 26/);
  const parade = (d) => holidayCityPage("las-vegas", undefined, d).match(/id="summerlin-parade"[\s\S]*?<\/article>/)[0];
  assert.match(parade("2026-12-05"), /Five Friday and Saturday nights left \(Dec 5, 11/);
  assert.match(parade("2026-12-12"), /Three Friday and Saturday nights left \(Dec 12, 18 and 19\)/);
  assert.match(parade("2026-12-19"), /Last night: Sat Dec 19/);
  for (const d of ["2026-12-06", "2026-12-12", "2026-12-15", "2026-12-19"]) assert.equal((parade(d).match(/nights left|Last (two )?night/g) ?? []).length, 1, d);
  const party = (d) => holidayCityPage("orlando", undefined, d).match(/id="mickeys-party"[\s\S]*?<\/article>/)[0];
  assert.match(party("2026-12-05"), /When:<\/strong> Dec 6, 8, 10/);
  assert.match(party("2026-12-21"), /When:<\/strong> Tue Dec 22, 2026/);
  for (const slug of Object.keys(holidayCitiesData().cities)) assert.deepEqual(validateHolidayCity(holidayCitiesData().cities[slug]), [], slug);
});

test("NYC Gansevoort Forest (District page read Dec 2): free card with the Jan 18 weekday caveat, news line to Dec 9", () => {
  const dec2 = holidayCityPage("new-york-city", undefined, "2026-12-02");
  assert.ok(dec2.includes('id="gansevoort-forest"'));
  assert.ok(dec2.includes("Jan 18, 2027 is a Monday"));
  assert.ok(dec2.includes("after dark, no ticket listed, on view to Jan 18"));
  const dec10 = holidayCityPage("new-york-city", undefined, "2026-12-10");
  assert.ok(!dec10.includes("after dark, no ticket listed, on view to Jan 18"));
  assert.ok(dec10.includes('id="gansevoort-forest"'));
});

test("San Antonio Rock movies list steps down as each listed date passes", () => {
  const card = (d) => holidayCityPage("san-antonio", undefined, d).match(/id="rock-holidays"[\s\S]*?<\/article>/)[0];
  assert.ok(card("2026-12-20").includes("Elf Dec 20, The Grinch Dec 21, Rudolph Dec 23 and Frozen Dec 26"));
  const d21 = card("2026-12-21");
  assert.ok(d21.includes("include The Grinch Dec 21, Rudolph Dec 23 and Frozen Dec 26") && !d21.includes("Elf"));
  const d22 = card("2026-12-22");
  assert.ok(d22.includes("include Rudolph Dec 23 and Frozen Dec 26") && !d22.includes("Grinch Dec 21"));
  assert.ok(card("2026-12-23").includes("Rudolph Dec 23"));
  const d24 = card("2026-12-24");
  assert.ok(d24.includes("include Frozen Dec 26") && !d24.includes("Rudolph"));
  assert.ok(card("2026-12-26").includes("Frozen Dec 26"));
  assert.ok(!card("2026-12-27").includes("Free movies include"));
});

test("Orlando Mickey's party: sold out from Dec 3 (Disney page read Dec 3), no price, sorts last, out of the range", () => {
  const party = (d) => holidayCityPage("orlando", undefined, d).match(/id="mickeys-party"[\s\S]*?<\/article>/)[0];
  const dec2 = party("2026-12-02");
  assert.match(dec2, /≈ \$736 to \$896/);
  assert.doesNotMatch(dec2, /Sold out/);
  for (const d of ["2026-12-03", "2026-12-04", "2026-12-22"]) {
    const card = party(d);
    assert.match(card, /Sold out<small>all 2026 nights, per Disney&#39;s page, read Dec 3/, d);
    assert.doesNotMatch(card, /\$\d/, d);
  }
  const page = holidayCityPage("orlando", undefined, "2026-12-03");
  assert.doesNotMatch(page, /\$896/);
  assert.doesNotMatch(page, /Disney&#39;s big night/);
  const ids = [...page.matchAll(/<article id="([^"]+)"/g)].map((m) => m[1]);
  assert.equal(ids.at(-1), "mickeys-party");
  assert.match(holidayCityPage("orlando", undefined, "2026-12-04"), /id="dazzling-nights"[\s\S]*?From ≈ \$136/);
  assert.match(holidayCityPage("orlando", undefined, "2027-01-02"), /id="dazzling-nights"[\s\S]*?From ≈ \$136/);
});

test("cost_steps change the skating card as value sessions end (Hotel del read Dec 3)", () => {
  const card = (today) => openEvents(sd, today).find((ev) => ev.id === "skating-by-the-sea");
  assert.equal(card("2026-12-04").cost_low, 4 * 35);
  assert.match(card("2026-12-04").cost_priced, /before noon Dec 5, 6, 12 and 13, and all day Dec 8 \(from 4 p.m.\)/);
  assert.doesNotMatch(card("2026-12-07").cost_priced, /Dec 5|Dec 6/);
  assert.equal(card("2026-12-15").cost_low, 4 * 40);
  assert.doesNotMatch(card("2026-12-15").cost_priced, /\$35/);
  assert.equal(card("2026-12-18").cost_low, 4 * 45);
  assert.match(holidayCityPage("san-diego", data, "2026-12-18"), /≈ \$180<small>tickets for 4, estimate; \$45 each, skates included/);
  assert.match(holidayCityPage("san-diego", data, "2026-12-04"), /≈ \$140 to \$180<small>tickets for 4, estimate; \$35 to \$45 each by date and time, skates included, price checked Dec 15/);
  const bad = { ...sd, events: sd.events.map((ev) => (ev.id === "skating-by-the-sea" ? { ...ev, cost_steps: [{ from: "2026-12-15", cost_low: 999 }] } : ev)) };
  assert.ok(validateHolidayCity(bad).some((x) => /cost_steps\[0\] cost range/.test(x)));
});

test("Orlando Dec 16: EPCOT card, news-site prices for EPCOT and ice! stay out of the range, Universal shows its 3-day ticket", () => {
  const page = (d) => holidayCityPage("orlando", undefined, d).replaceAll("&nbsp;", " ");
  const card = (d, id) => page(d).match(new RegExp(`<article id="${id}"[\\s\\S]*?</article>`))?.[0] ?? "";
  const o = Object.fromEntries(data.cities.orlando.events.map((ev) => [ev.id, ev]));
  assert.ok(o["epcot-festival"].outside_price.includes(`$${2 * 204 + 2 * 199}`));
  assert.ok(o["ice-gaylord"].outside_price.includes(`$${Math.round(2 * 31.22 + 2 * 22.22)} to $${Math.round(2 * 46.22 + 2 * 36.22)}`));
  // Christmas-week 3-day prices, $452 to $478 each (Thrill Data, Dec 20); the $297 "from" price is for quiet dates.
  assert.ok(o["universal-holidays"].cost_label.includes(`$${(4 * 452).toLocaleString("en-US")} to $${(4 * 478).toLocaleString("en-US")}`));
  assert.match(card("2026-12-31", "universal-holidays"), /One day from ≈ \$680 for 4; 3 days ≈ \$1,808 to \$1,912/);
  assert.doesNotMatch(card("2027-01-01", "universal-holidays"), /\$680/);
  assert.match(page("2026-12-16"), /≈ \$50 to \$360/); // Leu Gardens by day $50, read Dec 18
  assert.match(card("2026-12-16", "epcot-festival"), /Check live<\/strong><span class="holiday-outside-line">: <b class="holiday-outside">≈ \$806 for 4<\/b> before tax[\s\S]*Meet Santa at CommuniCore Hall/);
  assert.doesNotMatch(card("2026-12-25", "epcot-festival"), /Meet Santa/);
  assert.equal(card("2026-12-31", "epcot-festival"), "");
  assert.doesNotMatch(page("2026-12-31").match(/<main[\s\S]*<\/main>/)[0], /EPCOT Festival|Not counted: [^<]*EPCOT/);
  // The big multi-day Universal price lists with the unpriced outings, not above the $106 one.
  const order = [...page("2026-12-16").matchAll(/<article id="([^"]+)"/g)].map((m) => m[1]);
  assert.ok(order.indexOf("universal-holidays") > order.indexOf("seaworld-christmas"));
});

test("Orlando Now Snowing rides and Gaylord parking keep their Dec 15 re-read prices to the season's end", () => {
  const card = (html, id) => html.match(new RegExp(`<article id="${id}"[\\s\\S]*?</article>`))[0];
  for (const d of ["2026-12-06", "2027-01-03"]) {
    const html = holidayCityPage("orlando", undefined, d);
    if (d <= "2026-12-31") assert.match(card(html, "now-snowing"), /Skating \$15 for 30 minutes; train \$10 and wagon \$7 a person; private carriage \$85 for up to 4\./);
    assert.match(card(html, "ice-gaylord"), /Day-guest parking \$38 self, \$55 valet, plus tax, per entry\./);
    assert.match(card(html, "ice-gaylord"), /FAQ \(read Dec 15\)/);
  }
});

test("Single past dates step down (Dec 4 sweep): Macy's dates (store page Dec 16), Lincoln Park non-free Mondays, WonderFest holiday hours", () => {
  const card = (slug, id, d) => holidayCityPage(slug, undefined, d).match(new RegExp(`id="${id}"[\\s\\S]*?<\\/article>`))[0];
  const macys = card("new-york-city", "macys-santaland", "2026-12-04");
  assert.match(macys, /Free slots open 7 days ahead/);
  assert.match(macys, /Nov 27 to Dec 24, 2026, 10 a\.m\. to 9 p\.m\., per the Herald Square store page/);
  const lpz = (d) => card("chicago", "zoolights", d);
  assert.match(lpz("2026-12-21"), /Dec 21 and 28 are not free Mondays\./);
  assert.match(lpz("2026-12-22"), /Dec 28 is not a free Monday\./);
  assert.doesNotMatch(lpz("2026-12-22"), /Dec 21 and 28/);
  const wf = (d) => card("chicago", "winter-wonderfest", d);
  assert.match(wf("2026-12-24"), /Dec 24 and 31 have holiday hours/);
  assert.match(wf("2026-12-25"), /Dec 31 has holiday hours/);
  assert.doesNotMatch(wf("2026-12-25"), /Dec 24 and 31/);
  assert.match(wf("2027-01-01"), /Last entry is an hour before closing, and some dates close at 5 p\.m\. There&#39;s no stroller parking;/);
  assert.doesNotMatch(wf("2027-01-01"), /(has|have) holiday hours/);
});

test("SA SeaWorld preschool card line drops after Dec 31, 2026 while the card stays to Jan 4", () => {
  assert.match(holidayCityPage("san-antonio", data, "2026-12-06"), /Preschool Card, with free visits through Dec 31, 2026/);
  const jan = holidayCityPage("san-antonio", data, "2027-01-02");
  assert.match(jan, /Christmas Celebration/);
  assert.doesNotMatch(jan, /Preschool Card/);
});

test("Orlando Shakes Carol card drops passed show notes (Dec 6 read)", () => {
  const card = (today) => holidayCityPage("orlando", undefined, today).split('id="orlando-shakes-christmas-carol"')[1].split("</article>")[0];
  assert.match(card("2026-12-06"), /Talkback after the Dec 6/);
  assert.doesNotMatch(card("2026-12-07"), /Talkback|left Dec 6/);
  assert.match(card("2026-12-07"), /shows left Dec 9, 11–13/);
  assert.doesNotMatch(card("2026-12-18"), /Dec 17/);
  assert.match(card("2026-12-24"), /ticket calendar for your date/);
  assert.doesNotMatch(card("2026-12-24"), /Dec 23 at/);
});

test("Orlando single past dates step down (Dec 7 sweep): Wekiva movies, Santa days and donuts, farm and Gatorland weekends, Lake Eola movies, Charlie Brown ASL", () => {
  const card = (id, d) => holidayCityPage("orlando", undefined, d).match(new RegExp(`id="${id}"[\\s\\S]*?<\\/article>`))[0];
  const wk = card("wekiva-winter-wonderland", "2026-12-07");
  assert.doesNotMatch(wk, /Polar Express Dec 6|Dec 6, 11|Dec 6 and 20/);
  assert.match(wk, /The Grinch Dec 13/);
  assert.match(wk, /Only Dec 11, 12 and 13 say/);
  assert.match(wk, /Donuts with Santa \(Sun Dec 20, 9 to 11 a\.m\.\) \$15/);
  assert.match(card("wekiva-winter-wonderland", "2026-12-06"), /Polar Express Dec 6/);
  assert.doesNotMatch(card("wekiva-winter-wonderland", "2026-12-14"), /Grinch Dec 13|Only Dec/);
  assert.match(card("wekiva-winter-wonderland", "2026-12-14"), /No remaining Workshop date says &quot;with Santa&quot;/);
  assert.doesNotMatch(card("charlie-brown", "2026-12-14"), /Dec 13/);
  assert.match(card("charlie-brown", "2026-12-13"), /relaxed show Dec 13, 2 p\.m\./);
  assert.match(card("southern-hill-christmas-festival", "2026-12-07"), /Sat and Sun Dec 12, 13, 19 and 20, 2026, 1 to 8 p\.m\./);
  assert.doesNotMatch(card("southern-hill-christmas-festival", "2026-12-07"), /Dec 5: How the Grinch/);
  assert.match(card("gatorland-ho-down", "2026-12-20"), /Sun Dec 20, 2026/);
  assert.match(card("lake-eola", "2026-12-07"), /East Lawn Dec 12 and 19 at 7 p\.m\./);
  assert.match(card("lake-eola", "2026-12-07"), /Santa is first come[\s\S]*We found no stroller rules\./);
  assert.match(card("charlie-brown", "2026-12-07"), /Uses fog and haze effects\. Audio-described show Dec 19, 2 p\.m\./);
});

test("Safari Park Santa lines show his dated hours and drop after Christmas Eve (Dec 8 re-read)", () => {
  const card = (today) => holidayCityPage("san-diego", data, today).match(/<article id="wild-holidays"[\s\S]*?<\/article>/)?.[0] ?? "";
  assert.match(card("2026-12-08"), /<li>Photo with Santa at Safari Base Camp: Sat-Sun Dec 12 to 13, 10 a\.m\. to 5 p\.m\./);
  assert.match(card("2026-12-20"), /<li>Photo with Santa at Safari Base Camp: Dec 18 to 23/);
  assert.doesNotMatch(card("2026-12-20"), /Dec 12 to 13/);
  for (const today of ["2026-12-26", "2027-01-03"]) assert.doesNotMatch(card(today), /Santa/);
});

test("Orlando movie nights (city list read Dec 8): Lake Eola titles and Luminary Polar Express step off as dates pass", () => {
  const dec8 = holidayCityPage("orlando", undefined, "2026-12-08");
  assert.ok(dec8.includes("Elf Sat Dec 12 and A Christmas Story Sat Dec 19"));
  assert.ok(dec8.includes("The Polar Express (movie)</a>: family movie night Wed Dec 16"));
  const dec13 = holidayCityPage("orlando", undefined, "2026-12-13");
  assert.ok(!/Elf Sat Dec 12/.test(dec13));
  assert.ok(dec13.includes("A Christmas Story, Sat Dec 19 at 7 p.m."));
  assert.ok(dec13.includes("family movie night Wed Dec 16"));
  const dec17 = holidayCityPage("orlando", undefined, "2026-12-17");
  assert.ok(!/family movie night Wed Dec 16/.test(dec17));
  const dec20 = holidayCityPage("orlando", undefined, "2026-12-20");
  assert.ok(!/A Christmas Story/.test(dec20));
});

test("Boston Discovery Museum Noon Year's Eve (read Dec 11): $19 a person, ≈ $76 for 4, in the New Year's Eve table to Dec 31, drops after", () => {
  const page = holidayCityPage("boston", undefined, "2026-12-11");
  const card = page.match(/id="discovery-noon-year"[\s\S]*?<\/article>/)[0];
  assert.match(card, /≈ \$76/);
  assert.match(card, /10 a\.m\. to noon/);
  assert.match(card, /free with admission/);
  assert.match(page, /aria-labelledby="new-years-eve"[^]*href="#discovery-noon-year"[^]*≈ \$76/);
  // One priced card (persona P1 12-11): no paid-mode headline or 'per outing' figure; the answer lists it as Priced.
  const onePriced = holidayCityPage("boston", bostonBeforeDec15(holidayCitiesData()), "2026-12-11");
  const answer = onePriced.match(/id="holiday-answer"[\s\S]*?<\/section>/)[0];
  assert.match(answer, /<strong>Priced:<\/strong> <a href="#discovery-noon-year">[^<]+<\/a>, New Year&#39;s Eve morning: ≈&nbsp;\$76 for 4 \(estimate\)/);
  assert.match(answer, /of \d+ free/);
  assert.doesNotMatch(answer, /per outing/);
  assert.match(onePriced, /<title>Boston Christmas With Kids: Dates and What's Free<\/title>/);
  const after = holidayCityPage("boston", undefined, "2027-01-01");
  assert.ok(!after.includes('id="discovery-noon-year"') && !after.includes("Noon Year&#39;s Eve"));
});

test("paid_mode_min: only Boston needs 2 priced outings; other cities keep paid mode, and a Priced line never prints an empty when", () => {
  for (const [slug, day] of [["las-vegas", "2026-12-12"], ["chicago", "2027-01-02"]]) {
    const page = holidayCityPage(slug, undefined, day);
    assert.doesNotMatch(page, /Priced:<\/strong>/, `${slug} ${day}`);
  }
  for (let d = new Date("2026-12-11"); d <= new Date("2027-01-10"); d.setDate(d.getDate() + 1)) {
    const day = d.toISOString().slice(0, 10);
    for (const slug of ["boston", "chicago", "las-vegas", "new-york-city", "orlando", "san-antonio", "san-diego", "washington-dc"]) assert.doesNotMatch(holidayCityPage(slug, undefined, day), /, : ≈/, `${slug} ${day}`);
  }
});

test("G13 (12-13): the answer figure stays at 30 words or fewer on every city page (Chicago and Las Vegas notes were 32 and 34)", () => {
  let checked = 0;
  for (const slug of Object.keys(data.cities)) {
    for (const day of ["2026-12-13", "2026-12-20"]) {
      const fig = holidayCityPage(slug, data, day).match(/<p class="holiday-answer-figure">[\s\S]*?<\/p>/);
      if (!fig) continue;
      checked++;
      const words = fig[0].replace(/<[^>]+>/g, " ").replace(/&[a-z#0-9]+;/g, "x").trim().split(/\s+/).length;
      assert.ok(words <= 30, `${slug} ${day}: ${words} words`);
    }
  }
  assert.ok(checked >= 6, `only ${checked} answer figures found`);
  assert.match(holidayCityPage("chicago", data, "2026-12-13"), /estimate for the \d+ priced outings[^<]*Not counted: New Year(&#39;|')s Eve parties, outings without clear prices\./);
  // The note swaps at New Year and never goes blank while a figure shows.
  for (const day of ["2027-01-01", "2027-01-02"]) assert.match(holidayCityPage("chicago", data, day), /estimate for the \d+ priced outings[^<]*Not counted: outings with no clear price for 4\./);
  for (const slug of Object.keys(data.cities)) for (const day of ["2026-12-31", "2027-01-01", "2027-01-02"]) assert.doesNotMatch(holidayCityPage(slug, data, day), /class="holiday-answer-figure">(?:(?!<\/p>)[\s\S])*<small><\/small>/, `${slug} ${day}`);
  assert.match(validateHolidayCity({ ...data.cities.chicago, answer_note: [{ text: "x", from: "2027-01-01" }] }).join(), /answer_note: each dated part needs an until date/);
});

test("Orlando Lake Eola Sun Dec 13 weather cancellation (city notice) shows only on Dec 13", () => {
  const page = (d) => holidayCityPage("orlando", undefined, d);
  const card = (d) => page(d).match(/id="lake-eola"[\s\S]*?<\/article>/)[0];
  assert.match(card("2026-12-13"), /<strong>When:<\/strong> Canceled Sun Dec 13 for weather risk \(city notice\)\. Fri to Sun/);
  assert.match(card("2026-12-13"), /City: Dec 13 cancellation notice \(read Dec 13\)/);
  assert.match(page("2026-12-13"), /Lake Eola canceled Sun Dec 13<\/a>: the city canceled all holiday events at Lake Eola Park that day for weather risk/);
  assert.match(page("2026-12-13"), /Our pick for under 6:<\/strong> <a href="#lake-eola">Lake Eola holiday nights<\/a>, canceled Sun Dec 13 for weather risk/);
  assert.match(page("2026-12-13"), /Kids under 6:<\/strong> <a href="#lake-eola">Lake Eola holiday nights<\/a>\. Canceled Sun Dec 13/);
  assert.doesNotMatch(page("2026-12-13"), /storm|Only Sunday/);
  for (const d of ["2026-12-12", "2026-12-14"]) {
    assert.doesNotMatch(page(d), /Canceled Sun Dec 13|canceled Sun Dec 13|Dec 13 cancellation notice/);
    assert.match(page(d), /Our pick for under 6:<\/strong> <a href="#lake-eola">Lake Eola holiday nights<\/a>, (from published details: )?free train, snow and Santa/);
  }
});

test("San Diego Dec 14-15 reads: Rady rink price steps up Dec 21, Jingle Jets is priced, past dates leave", () => {
  const data = holidayCitiesData();
  const card = (id, day) => holidayCityPage("san-diego", data, day).match(new RegExp(`<article id="${id}"[\\s\\S]*?</article>`))?.[0] ?? "";
  assert.match(card("rady-ice-rink", "2026-12-20"), /≈ \$70 to \$100<small>[^<]*≈\s\$100 from Dec 21/);
  assert.match(card("rady-ice-rink", "2026-12-21"), /≈ \$100<small>/);
  assert.doesNotMatch(card("rady-ice-rink", "2026-12-21"), /Dec 20|up to \$25/);
  assert.doesNotMatch(card("rady-ice-rink", "2026-12-26"), /Christmas (Eve|Day)/);
  assert.equal(by["jingle-jets"].cost_low, 2 * 30 + 2 * 20);
  assert.match(card("jingle-jets", "2026-12-17"), /≈ \$100<small>/);
  assert.doesNotMatch(holidayCityPage("san-diego", data, "2026-12-15"), /Dec 13 and 20/);
  assert.match(card("north-pole-limited", "2026-12-15"), /Last trains: Fri Dec 18 and Sat Dec 19/);
  assert.doesNotMatch(card("seaworld-christmas", "2026-12-25"), /Orcas/);
  assert.doesNotMatch(card("skating-by-the-sea", "2026-12-26"), /Christmas/);
  for (const id of ["legoland-bricktacular", "seaworld-christmas"]) assert.doesNotMatch(card(id, "2027-01-01"), /Dec 31|New Year/, id);
});

test("Boston Dec 14-15 reads: free and priced outings, Christmas days by day, past dates and sold-out nights leave", () => {
  const data = holidayCitiesData();
  const by = Object.fromEntries(data.cities.boston.events.map((ev) => [ev.id, ev]));
  const page = (day) => holidayCityPage("boston", data, day);
  const card = (id, day) => page(day).match(new RegExp(`<article id="${id}"[\\s\\S]*?</article>`))?.[0] ?? "";
  // Family of 4 (2 adults, kids 4 and 8) from the published prices.
  assert.equal(by["sowa-market"].cost_low, 2 * 10);
  assert.deepEqual([by["festival-of-trees"].cost_low, by["festival-of-trees"].cost_high], [2 * 24 + 2 * 8, 2 * 29 + 2 * 10]);
  assert.deepEqual([by["night-lights"].cost_low, by["night-lights"].cost_high], [2 * 26 + 2 * 16, 2 * 29 + 2 * 19]);
  assert.equal(by.edaville.cost_low, Math.round(4 * 38.15));
  const answer = page("2026-12-16").match(/id="holiday-answer"[\s\S]*?<\/section>/)[0];
  assert.match(answer, /≈ \$16 to \$153/); // the Greenway Ferris wheel ($16, read Dec 18) is now the lowest
  assert.match(answer, /Open Christmas Day<\/a>:<\/strong> <a href="#museum-of-illusions">[^\n]*?plus <a href="#la-salette">the free La Salette lights<\/a>/);
  // A news report's ZooLights price is labelled and stays out of the family range.
  assert.match(card("zoolights", "2026-12-16"), /≈ \$80<small>tickets for 4, unofficial price, per WBUR/);
  assert.equal(by.zoolights.cost_low, undefined);
  const section = page("2026-12-16").match(/<section[^>]*holiday-xmas-title[\s\S]*?<\/section>/)[0];
  const [eve, day] = section.split("<h3>Christmas Day, Fri Dec 25</h3>");
  for (const id of ["holiday-pops-kids", "enchanted-village", "sowa-market", "snowport", "festival-of-trees", "la-salette", "zoolights"]) assert.match(eve.split("Christmas Eve, Thu Dec 24</h3>")[1].split("Not on:")[0], new RegExp(`<li><span>(?:<strong>[^<]*</strong> )?<a href="#${id}"`), id);
  assert.deepEqual([...day.split("Not on:")[0].matchAll(/<li><span><a href="#([^"]+)"/g)].map((m) => m[1]), ["quincy-market-tree", "la-salette", "comm-ave-lights", "museum-of-illusions"]);
  assert.match(card("edaville", "2026-12-18"), /sold out Fri Dec 18 and Sat Dec 19/);
  assert.doesNotMatch(page("2026-12-19"), /Fri Dec 18|Dec 18 and 19/);
  // Free-text lines never name an outing after its card has gone.
  for (const d of ["2026-12-28", "2027-01-04", "2027-01-15"]) assert.doesNotMatch(live(page(d)), /Edaville|Snowport/, d);
  for (const d of ["2027-01-04", "2027-01-15"]) assert.doesNotMatch(live(page(d)), /Enchanted Village|La Salette/, d);
  assert.doesNotMatch(page("2026-12-20").replace(/(?:read|checked|price on|read Dec 14 to) Dec 1[89]\b|\(Dec 18\)/gi, ""), /is sold out|are sold out|Dec 1[89]\b|selling out/); // our own check dates are not event dates
  for (const d of ["2026-12-26", "2026-12-27"]) assert.doesNotMatch(page(d).replace(/(?:read|checked) Dec 2[0-5]\b/gi, ""), /Christmas Eve|Christmas Day|Dec 2[0-5]\b/, d); // our own check dates are not event dates
  assert.doesNotMatch(card("holiday-pops-kids", "2026-12-21"), /Dec 19|Dec 20/);
  for (const id of ["edaville", "sowa-market", "snowport"]) assert.equal(card(id, "2026-12-28"), "", id);
});

test("New Year's Eve tables (read Dec 16 to 21): San Antonio and San Diego times and costs, lead the page from Dec 26, leave after Dec 31", () => {
  const section = (html) => html.match(/<section class="container page-section" aria-labelledby="new-years-eve">[^]*?<\/section>/)?.[0] ?? "";
  const sa = (day) => holidayCityPage("san-antonio", data, day);
  const sdPage = (day) => holidayCityPage("san-diego", data, day);
  const t = section(sa("2026-12-16"));
  assert.match(t, /Kids Countdown at Hemisfair[^]*countdown at 8 p\.m\.[^]*Free[^]*Fireworks 9:15 p\.m\.[^]*Fireworks 10 p\.m\.; park open to 11 p\.m\.[^]*From ≈ \$140[^]*Rock the Clock[^]*≈ \$120/);
  assert.equal(Math.round(4 * 29.99), 120);
  // Dec 21: two noon parties lead the table; the unconfirmed ones stay in the tips, named as such.
  assert.match(t, /LEGOLAND Noon Year[^]*ball drop at noon[^]*From ≈ \$88[^]*Noon balloon drop[^]*≈ \$20 for 2 kids[^]*Kids Countdown at Hemisfair/);
  assert.equal(Math.round(4 * 21.99), 88);
  // The DoSeum (Dec 21): the row stays credited to the San Antonio Current, and the page says its ticket page was not read.
  assert.match(t, /Noon balloon drop[^]*The DoSeum Kids Countdown[^]*countdown at noon[^]*≈ \$100[^]*\$25 each, adults and kids from age 1 \(San Antonio Report, Dec 23\); time per the San Antonio Current[^]*Kids Countdown at Hemisfair/);
  assert.match(t, /<a href="https:\/\/www\.sacurrent\.com\/[^"]+">The DoSeum Kids Countdown<\/a>/);
  assert.match(t, /San Antonio Current says strollers/);
  // Dec 23: the San Antonio Report says adults and kids from 1 each pay, so the ≈ $100 (4 × $25) basis is named, still as a news claim.
  assert.match(t, /city parking and the San Antonio Report Dec 23/);
  assert.doesNotMatch(t, /ask if adults need a ticket/);
  assert.equal(4 * 25, 100);
  assert.match(t, /last year&#39;s party sold out[^]*couldn(?:&#39;|')t open the museum(?:&#39;|')s ticket page/);
  assert.match(t, /Not confirmed:<\/strong> two more noon parties, both free/);
  assert.match(sa("2026-12-26"), /Closed Tue Dec 29\. On Thu Dec 31 it opens only for its noon Kids Countdown party/);
  assert.equal(Math.round(2 * 109.99 + 2 * 49.99), 320);
  const d = section(sdPage("2026-12-16"));
  assert.match(d, /≈ \$68[^]*From ≈ \$276[^]*≈ \$60 to \$120[^]*From ≈ \$240/);
  assert.equal(4 * 17, 68);
  assert.match(t, /check that they cover the fireworks/);
  assert.match(d, /Fireworks countdown 6:45 p\.m\., per a local guide[^]*doesn(&#39;|')t say about fireworks/);
  for (const page of [sa, sdPage]) {
    const order = (html) => html.indexOf('id="new-years-eve"') < html.indexOf('id="holiday-table-title"');
    assert.equal(order(page("2026-12-25")), false);
    assert.equal(order(page("2026-12-26")), true);
    assert.notEqual(section(page("2026-12-31")), "");
    assert.doesNotMatch(page("2027-01-01"), /new-years-eve|New Year&#39;s Eve/);
    assert.equal((page("2026-12-16").match(/href="#new-years-eve"/g) ?? []).length, 1);
  }
  const city = data.cities["san-diego"];
  assert.deepEqual(validateNewYears(city), []);
  const b = city.new_years;
  assert.match(validateNewYears({ ...city, new_years: { ...b, until: "2026-12-30", read: "2026-10-01", items: [{ name: "x", id: "nope", when: "noon", cost: "Free" }, { name: "y", url: "https://example.com/", when: "noon" }] } }).join("\n"), /ISO Dec 31[^]*price-age limit[^]*unknown nope[^]*one of the sources[^]*one of cost or card_cost/);
});

test("New Year's Eve tables (read Dec 16): Boston and Chicago noon countdowns and costs, lead the page from Dec 26, leave after Dec 31", () => {
  const section = (html) => html.match(/<section class="container page-section" aria-labelledby="new-years-eve">[^]*?<\/section>/)?.[0] ?? "";
  const bos = (day) => holidayCityPage("boston", data, day);
  const chi = (day) => holidayCityPage("chicago", data, day);
  const b = section(bos("2026-12-16"));
  assert.match(b, /Bessie(&#39;|')s[^]*≈ \$76[^]*Library noon countdowns[^]*Free[^]*High Street Place[^]*≈ \$30[^]*Fireworks 7 p\.m\.[^]*Free[^]*Midnight/);
  assert.equal(2 * 15, 30); // two adults; the venue says kids are included
  const c = section(chi("2026-12-16"));
  // Dec 26: earliest celebration first, so the 11:15 a.m. dance party sits above the noon Lincoln Park party.
  assert.match(c, /Glenview[^]*≈ \$144[^]*Oak Park[^]*≈ \$120[^]*11:15 a\.m\.[^]*≈ \$84 to \$100[^]*Lincoln Park Cultural Center[^]*≈ \$20[^]*ZooLights[^]*≈ \$28 to \$48[^]*Navy Pier[^]*Free/);
  assert.equal(4 * 36, 144);
  assert.equal(4 * 30, 120);
  assert.equal(4 * 5, 20);
  assert.match(c, /CTA trains and buses are free from 10 p\.m\. Dec 31 to 4 a\.m\. Jan 1, per CTA(&#39;|')s Dec 28 notice[^<]*Red Line to Grand\/State/);
  assert.match(c, /transitchicago\.com\/ring-in-the-new-year/);
  assert.doesNotMatch(c, /no 2026 notice from CTA/);
  assert.match(c, /≈&nbsp;\$48 to \$68/); // noon party $20 + ZooLights $28 to $48
  for (const page of [bos, chi]) {
    const order = (html) => html.indexOf('id="new-years-eve"') < html.indexOf('id="holiday-table-title"');
    assert.equal(order(page("2026-12-25")), false);
    assert.equal(order(page("2026-12-26")), true);
    assert.notEqual(section(page("2026-12-31")), "");
    assert.doesNotMatch(page("2027-01-01"), /new-years-eve|New Year&#39;s Eve/);
    assert.equal((page("2026-12-16").match(/href="#new-years-eve"/g) ?? []).length, 1);
  }
});

test("New Year's Eve table (read Dec 17): Washington, DC costs, leads the page from Dec 26, leaves after Dec 31", () => {
  const section = (html) => html.match(/<section class="container page-section" aria-labelledby="new-years-eve">[^]*?<\/section>/)?.[0] ?? "";
  const dc = (day) => holidayCityPage("washington-dc", data, day);
  const s = section(dc("2026-12-17"));
  assert.match(s, /Noon Yards Eve[^]*Free[^]*National Building Museum[^]*≈ \$54 for 4[^]*Fairfax Museum[^]*Free[^]*Science Center Lab[^]*≈ \$60[^]*#first-night-alexandria[^]*≈ \$46[^]*metrobar[^]*\$20[^]*Alexandria fireworks[^]*8 p\.m\. and midnight[^]*Free/);
  assert.deepEqual([4 * 5, 4 * 15, 4 * 11.5], [20, 60, 46]);
  assert.match(s, /name a guide or news site are unofficial/);
  // The rinks leave with the season on Jan 4 though they run longer; the weekend-only line leaves after Dec 19 (its last night, Dec 20, ended 8:30 p.m. before this release; the rain line took its slot).
  assert.doesNotMatch(dc("2027-01-04"), /1 Outing|id="building-museum-rink"/);
  assert.match(dc("2026-12-19"), /This weekend only/);
  assert.doesNotMatch(dc("2026-12-20"), /This weekend only/);
  const order = (html) => html.indexOf('id="new-years-eve"') < html.indexOf('id="holiday-table-title"');
  assert.equal(order(dc("2026-12-25")), false);
  assert.equal(order(dc("2026-12-26")), true);
  assert.notEqual(section(dc("2026-12-31")), "");
  assert.doesNotMatch(dc("2027-01-01"), /id="new-years-eve"|First Night/);
});

test("St. John the Divine card: free with the donation beside it, Christmas lines leave with their day, $ text hides with its read (trend flag 12-16)", () => {
  const card = (d) => holidayCityPage("new-york-city", undefined, d).match(/<article id="st-john-divine"[\s\S]*?<\/article>/)[0];
  assert.match(card("2026-12-17").match(/<summary>[\s\S]*?<\/summary>/)[0], /<strong>Free<\/strong> \(\$20 a person donation suggested\)/);
  assert.match(card("2026-12-24"), /giant puppets/);
  assert.doesNotMatch(card("2026-12-25"), /giant puppets|58069/);
  assert.match(card("2026-12-25"), /one service, at 10:30 a\.m\./);
  assert.doesNotMatch(card("2026-12-26"), /Dec 25: one service|Christmas Eve, Thu|2026-27-events/);
  assert.ok(!holidayCityPage("new-york-city", undefined, "2027-01-16").includes('id="st-john-divine"'));
});

test("New Year's Eve tables (read Dec 16): NYC and Orlando countdowns and costs, lead the page from Dec 26, leave after Dec 31", () => {
  const section = (html) => html.match(/<section class="container page-section" aria-labelledby="new-years-eve">[^]*?<\/section>/)?.[0] ?? "";
  const nyc = (day) => holidayCityPage("new-york-city", data, day);
  const orl = (day) => holidayCityPage("orlando", data, day);
  const n = section(nyc("2026-12-16"));
  assert.match(n, /noon and 2 p\.m\.[^]*≈ \$40[^]*Museum of Manhattan[^]*≈ \$68[^]*Gowanus[^]*Free[^]*fireworks at midnight[^]*Free/);
  assert.equal(4 * 17, 68);
  assert.match(n, /\$17 each online or \$18 at the door/); // 4 x $17 = $68
  assert.match(n, /about 30 minutes each \(museum, Dec 25\)/); // CMOM event page, read Dec 25
  assert.match(n, /included with admission, per a local guide/); // official page lists no price
  const o = section(orl("2026-12-16"));
  assert.match(o, /confetti at noon[^]*Free[^]*1 and 3 p\.m\.[^]*≈ \$124[^]*ends with a countdown[^]*≈ \$102[^]*ball drop at 7 p\.m\.[^]*≈ \$45[^]*fireworks 7 p\.m\.[^]*≈ \$276[^]*Old Town[^]*Free[^]*SeaWorld[^]*≈ \$280/);
  assert.equal(2 * 29 + 2 * 22, 102);
  assert.match(o, /\$114 at the door/); // 2 x $32 + 2 x $25
  assert.match(orl("2026-12-16"), /Not counted: New Year(&#39;|')s Eve,/); // $45 sits below the paid range
  assert.doesNotMatch(orl("2027-01-01"), /Not counted: New Year/);
  assert.equal(3 * 15, 45); // ages 4 and 8: 5 and under free
  assert.doesNotMatch(orl("2026-12-16"), /kid-friendly hour|time not posted/);
  // Disney and Universal (read Dec 19): the Dec 30 tip leaves with its night; row count matches the news line.
  assert.match(o, /EPCOT fireworks[^]*6:30 p\.m\.[^]*≈ \$846[^]*CityWalk countdown[^]*Free/);
  assert.equal(2 * 214 + 2 * 209, 846);
  assert.equal(o.match(/<tr><th scope="row">/g).length, 9);
  assert.match(orl("2026-12-30"), /Nine ideas from free[^]*<strong>Disney fireworks before bedtime:<\/strong> Magic Kingdom on Wed Dec 30, 6:30 p\.m\.[^<]*≈&nbsp;\$846[^<]*per news sites/);
  assert.doesNotMatch(orl("2026-12-31"), /before bedtime|Wed Dec 30/);
  assert.match(orl("2026-12-31"), /News sites said Dec 3 that Magic Kingdom(&#39;|')s one-day tickets for today had sold out/);
  for (const page of [nyc, orl]) {
    const order = (html) => html.indexOf('id="new-years-eve"') < html.indexOf('id="holiday-table-title"');
    assert.equal(order(page("2026-12-25")), false);
    assert.equal(order(page("2026-12-26")), true);
    assert.notEqual(section(page("2026-12-31")), "");
    assert.doesNotMatch(page("2027-01-01"), /#new-years-eve|id="new-years-eve"/);
  }
});

test("New York's answer box folds the skating line into Free once it would pass 4 bullets", () => {
  const box = (day) => holidayCityPage("new-york-city", data, day).split('id="holiday-answer"')[1].split("</section>")[0];
  for (const day of ["2026-12-16", "2026-12-18", "2026-12-25", "2026-12-26", "2026-12-31", "2027-01-01", "2027-01-05"]) {
    // Four bullets besides the day-by-day line, which took over from the note under the box (Dec 19).
    assert.ok(box(day).match(/<li>(?!<strong>Day-by-day)/g).length <= 4, day);
    // The rink is never called free without its condition: in the box if named there, and always in the table the line links to.
    assert.equal((box(day).match(/#bryant-park-rink/g) ?? []).length, (box(day).match(/with your own skates/g) ?? []).length, day);
    const table = holidayCityPage("new-york-city", data, day).split('id="holiday-table-title"')[1].split("</table>")[0];
    assert.match(table.split("<tr>").find((x) => x.includes('href="#bryant-park-rink"')), /with your own skates/, day);
  }
  assert.match(box("2026-12-18"), /Grand Central<\/a>[^<]*; <a href="#hudson-yards-santa">[^<]*<\/a>, weekday evenings to Dec&nbsp;23; <a class="holiday-nowrap" href="#holiday-table-title">all free outings<\/a><\/li>/);
  const words = box("2026-12-18").match(/<strong>Free:<\/strong>[\s\S]*?<\/li>/)[0].replace(/<[^>]+>/g, "").split(/\s+/).length;
  assert.ok(words <= 28, `${words} words`);
});

test("every answer box names at most three free outings, links to the table for the rest (design P2, 12-20)", () => {
  const data = holidayCitiesData();
  let capped = 0;
  for (const slug of Object.keys(data.cities)) {
    for (const day of ["2026-12-20", "2026-12-21", "2026-12-25", "2026-12-26", "2027-01-01", "2027-01-05", "2027-01-20"]) {
      const html = holidayCityPage(slug, data, day);
      const line = html.split('id="holiday-answer"')[1]?.split("</section>")[0].match(/<li><strong>Free:<\/strong>([\s\S]*?)<\/li>/)?.[1];
      if (!line) continue;
      const names = [...line.matchAll(/<a href="#([^"]+)">/g)].map((m) => m[1]);
      assert.ok(names.length >= 1 && names.length <= 3, `${slug} ${day}: ${names.length} named`);
      if (!line.includes("all free outings")) continue;
      capped += 1;
      assert.equal(names.length, 2, `${slug} ${day}`);
      assert.match(html, /<h2 id="holiday-table-title">/, `${slug} ${day}: the link has a target`);
      // "More" is true: the table lists at least one free outing the line does not name.
      const rows = html.split('id="holiday-table-title"')[1].split("</table>")[0].split("<tr>").filter((x) => /<td class="holiday-cost">Free/.test(x));
      assert.ok(rows.some((x) => !names.some((id) => x.includes(`href="#${id}"`))), `${slug} ${day}: nothing more to see`);
    }
  }
  assert.ok(capped >= 8);
  // Closed on New Year's Day, so not named that day.
  const freeLine = (slug, day) => holidayCityPage(slug, data, day).split('id="holiday-answer"')[1].split("</section>")[0].match(/<strong>Free:[\s\S]*?<\/li>/)[0];
  for (const [slug, id] of [["new-york-city", "#grand-central-train-show"], ["washington-dc", "#open-studio"]]) {
    assert.ok(freeLine(slug, "2026-12-31").includes(id), slug);
    assert.ok(!freeLine(slug, "2027-01-01").includes(id), slug);
  }
  // Nor any other outing whose own dates say it closes on Jan 1 (integrity P2: DC's Frost Fair took Open Studio's place).
  for (const [slug, city] of Object.entries(data.cities)) {
    const line = holidayCityPage(slug, data, "2027-01-01").split('id="holiday-answer"')[1]?.split("</section>")[0].match(/<strong>Free:[\s\S]*?<\/li>/)?.[0] ?? "";
    for (const ev of city.events.filter((x) => line.includes(`"#${x.id}"`))) assert.doesNotMatch(JSON.stringify(ev.dates), /closed[^.;"]*(?:Jan 1\b|New Year)/i, `${slug}: ${ev.id} is closed Jan 1`);
  }
  assert.match(freeLine("chicago", "2026-12-20"), /Christmas tree<\/a>, to Jan&nbsp;10; .*theMART<\/a>, Thu to Sun to Dec&nbsp;27/);
});

test("DC's Christmas meal row leads with our pick and says the low price is the regular menu", () => {
  const box = holidayCityPage("washington-dc", holidayCitiesData(), "2026-12-20").split('id="holiday-answer"')[1].split("</section>")[0];
  assert.match(box, /≈&nbsp;\$194<\/strong>, Fishers &amp; Bakers buffet; others from ≈&nbsp;\$98 \(burgers, regular menu\)/);
});

test("every city page shows its photo beside the h1 on desktop and once as the phone banner (design P2, 12-17)", () => {
  const data = holidayCitiesData();
  for (const [slug, day] of Object.keys(data.cities).flatMap((s) => [[s, "2026-12-17"], [s, "2027-06-01"]])) {
    const html = holidayCityPage(slug, data, day);
    assert.match(html, /<main id="main" class="holiday-page holiday-city (?:holiday-hero-narrow )?brand-hero-beside">/, slug);
    assert.doesNotMatch(html, /holiday-hero-photo/, `${slug}: the photo slot is filled`);
    const beside = html.match(/<figure class="licensed-photo brand-hero-photo">[\s\S]*?<\/figure>/g) ?? [];
    const banner = html.match(/<section class="container media-section hero-photo-section">[\s\S]*?<\/section>/g) ?? [];
    assert.equal(beside.length, 1, slug);
    assert.equal(banner.length, 1, slug);
    const part = (block, re) => block.match(re)?.[1];
    for (const re of [/src="([^"]+)"/, /alt="([^"]+)"/, /<figcaption>([\s\S]*?)<\/figcaption>/]) {
      assert.ok(part(beside[0], re), slug);
      assert.equal(part(beside[0], re), part(banner[0], re), `${slug}: same photo, alt text and credit at every width`);
    }
  }
});

test("Orlando, San Diego and Chicago keep an open under-6 pick to Jan 3, and pick prices follow the card (Dec 17)", () => {
  const data = holidayCitiesData();
  const box = (slug, d, src = data) => holidayCityPage(slug, src, d).split('id="holiday-answer"')[1].split("</section>")[0].replaceAll("\u00a0", " ").replaceAll("&nbsp;", " ");
  const pick = (slug, d, src) => [...box(slug, d, src).matchAll(/<strong>Our pick for under 6:<\/strong> <a href="#([^"]+)">[^<]*<\/a>([^<]*)/g)];
  const want = {
    orlando: { "2026-12-17": "lake-eola", "2026-12-20": "lake-eola", "2026-12-21": "now-snowing", "2026-12-24": "crayola-christmas", "2026-12-25": null, "2026-12-26": "now-snowing", "2026-12-31": "now-snowing", "2027-01-01": "crayola-christmas", "2027-01-03": "crayola-christmas" },
    "san-diego": { "2026-12-17": "holiday-wonderland", "2026-12-23": "holiday-wonderland", "2026-12-24": "old-town-lights", "2026-12-25": null, "2026-12-26": "jungle-bells", "2027-01-03": "jungle-bells" },
    // Dec 25: the Christmas Day line and card carry that day's pick, so the box never names two.
    chicago: { "2026-12-17": "zoolights", "2026-12-23": "zoolights", "2026-12-24": "ccm-winter-weeks", "2026-12-25": null, "2026-12-26": "ccm-winter-weeks", "2027-01-03": "ccm-winter-weeks" },
  };
  for (const [slug, days] of Object.entries(want)) for (const [d, id] of Object.entries(days)) {
    const got = pick(slug, d);
    assert.deepEqual(got.map((m) => m[1]), id ? [id] : [], `${slug} ${d}`);
    assert.doesNotMatch(holidayCityPage(slug, data, d), /\{(cost|link)/, `${slug} ${d}`);
    if (!id) continue;
    const ev = data.cities[slug].events.find((x) => x.id === id);
    assert.ok(d <= ev.end_on, `${slug} ${d}: the pick is still on`);
  }
  assert.match(pick("chicago", "2026-12-26")[0][2], /≈ \$84 to \$100 for 4/);
  // Both prices add up from the two cards.
  const page = (slug, d) => holidayCityPage(slug, data, d).replaceAll("\u00a0", " ").replaceAll("&nbsp;", " ");
  assert.match(page("chicago", "2026-12-17"), /<h3 id="dec-26-to-30">[^\n]*<a href="#ccm-winter-weeks">The Children(?:&#39;|')s Museum<\/a> at Navy Pier[^\n]*<strong class="holiday-nowrap">≈ \$100 for 4<\/strong>[^\n]*<a href="#lincoln-park-zoo-day">Lincoln Park Zoo<\/a>[^\n]*<a href="#zoolights">ZooLights<\/a> at the same zoo[^\n]*<strong class="holiday-nowrap">≈ \$28 to \$48 for 4<\/strong> bought ahead/);
  assert.match(page("san-diego", "2026-12-17"), /<h3 id="dec-26-to-30">[^\n]*<a href="#jungle-bells">The San Diego Zoo<\/a>, <strong class="holiday-nowrap">≈ \$272 to \$292 for 4<\/strong>, plus \$16 parking[^\n]*on the same ticket, to 8 p\.m\./);
  // The weekend lines never name a train day or night that has passed.
  const weekend = (slug, d) => page(slug, d).match(/<li><strong>(?:This weekend, Dec 18 to 20|Sunday, Dec 20):<\/strong>[^\n]*?<\/li>/)?.[0] ?? "";
  assert.match(weekend("chicago", "2026-12-18"), /Purple Line Dec 18 and 19, Red Line Dec 19/);
  assert.doesNotMatch(weekend("chicago", "2026-12-19"), /Dec 18 and/);
  assert.match(weekend("chicago", "2026-12-20"), /#zoolights/);
  assert.doesNotMatch(weekend("chicago", "2026-12-20"), /train|Dec 1[89]/i);
  assert.doesNotMatch(weekend("san-diego", "2026-12-20"), /Friday or Saturday/);
  for (const slug of Object.keys(want)) assert.equal(weekend(slug, "2026-12-21"), "", slug);
  assert.doesNotMatch(page("san-diego", "2026-12-29"), /Mon Dec 28 at 8 a\.m\./);
  for (const slug of Object.keys(want)) assert.doesNotMatch(page(slug, "2026-12-31"), /(?:<strong>|Plans for )Dec 26 to 30/);
  // A card whose price read is too old takes its figure off the pick too.
  const aged = structuredClone(data);
  for (const ev of aged.cities.chicago.events) if (ev.id === "ccm-winter-weeks") ev.observed_on = ev.price_observed_on = "2026-11-20";
  assert.match(pick("chicago", "2026-12-26", aged)[0][2], /check live for prices/);
  // @date: the price step on that day, before it starts.
  const rink = structuredClone(data);
  rink.cities["san-diego"].picks[0] = { label: "Rink", ids: ["rady-ice-rink"], why: "{cost:rady-ice-rink@2026-12-26}" };
  assert.match(holidayCityPage("san-diego", rink, "2026-12-17").replaceAll("\u00a0", " "), /Rink:<\/strong>[^\n]*?<\/a>\. ≈ \$100 for 4<\/li>/);
  assert.match(validateHolidayCity({ ...data.cities.chicago, picks: [{ label: "x", ids: [], why: "{cost:nope}" }] }).join(), /cost token: nope has no price/);
  // Christmas Eve and Day cards lead with a pick that is open that day.
  for (const slug of Object.keys(want)) assert.equal(pick(slug, "2026-12-24")[0][1], data.cities[slug].christmas_days.items.find((it) => it.dec24_pick).id, `${slug}: one Christmas Eve pick`);
  // "Kids under 6" lines: one open pick a day from Dec 24, the museum's hours conflict named, no lights promised on Dec 24.
  assert.doesNotMatch(page("chicago", "2026-12-24"), /Kids under 6:<\/strong>/);
  assert.match(page("chicago", "2026-12-24"), /Our pick for under 6:<\/strong>[^\n]*Navy Pier lists 11 a\.m\./);
  assert.match(page("san-diego", "2026-12-24"), /from Dec 25:<\/strong>[^\n]*Light shows from 5 p\.m\./i);
  for (const bad of ["{cost:Zoo}", "{cost: zoolights}", "{cost:zoolights@bad}", "{link:zoolights}"]) assert.match(validateHolidayCity({ ...data.cities.chicago, picks: [{ label: "x", ids: [], why: bad }] }).join(), /misspelled/, bad);
  assert.match(pick("chicago", "2026-12-20")[0][2], /bought ahead; closed Dec 24 and 25/);
  const days = (slug) => holidayCityPage(slug, data, "2026-12-17").match(/<section[^>]*holiday-xmas-title[\s\S]*?<\/section>/)[0].split("<h3>").slice(1);
  for (const [slug, eve, day] of [["orlando", "crayola-christmas", "eola-tree-show"], ["san-diego", "old-town-lights", "jungle-bells"], ["chicago", "ccm-winter-weeks", "lincoln-park-zoo-day"]]) {
    const cards = days(slug);
    assert.match(cards[0], new RegExp(`<li>(?:<span>)?<strong>Our pick for under 6:</strong> <a href="#${eve}"`));
    assert.match(cards[1], new RegExp(`<li>(?:<span>)?<strong>Our pick for under 6:</strong> <a href="#${day}"`));
  }
});

test("New York, DC, Boston, San Antonio and Las Vegas name a plan for this weekend and for Dec 26 to 30 (Dec 17)", () => {
  const data = holidayCitiesData();
  const line = (slug, d, label) => holidayCityPage(slug, data, d).replaceAll("\u00a0", " ").replaceAll("&nbsp;", " ").match(new RegExp(`<li><strong>${label}:</strong>[^\n]*?</li>|<h3 id="[^"]*">Plans for ${label}</h3>[^\n]*?</ul>`))?.[0] ?? "";
  for (const slug of ["new-york-city", "washington-dc", "boston", "san-antonio", "las-vegas"]) {
    const events = Object.fromEntries(data.cities[slug].events.map((ev) => [ev.id, ev]));
    for (const [label, days, gone] of [["This weekend, Dec 18 to 20", ["2026-12-17", "2026-12-18", "2026-12-19"], "2026-12-20"], ["Sunday, Dec 20", ["2026-12-20"], "2026-12-21"], ["Dec 26 to 30", ["2026-12-17", "2026-12-26", "2026-12-27", "2026-12-28", "2026-12-29", "2026-12-30"], "2026-12-31"]]) {
      for (const d of days) {
        const li = line(slug, d, label);
        assert.ok(li, `${slug} ${d}: ${label}`);
        assert.doesNotMatch(li, /\{(cost|link)|check live for prices/, `${slug} ${d}`);
        // Every outing the line links to is still on that day.
        for (const [, id] of li.matchAll(/href="#([^"]+)"/g)) assert.ok(events[id].end_on >= d, `${slug} ${d}: ${id} is over`);
      }
      assert.equal(line(slug, gone, label), "", `${slug}: ${label} drops`);
    }
    const sat = line(slug, "2026-12-19", "This weekend, Dec 18 to 20"), sun = line(slug, "2026-12-20", "Sunday, Dec 20");
    assert.doesNotMatch(sat, /\bFri\b/, `${slug}: Friday is over on Saturday`);
    assert.doesNotMatch(sun, /\b(Fri|Sat)\b/, `${slug}: Saturday is over on Sunday`);
  }
  const dcPlan = (d) => holidayCityPage("washington-dc", data, d).match(/<h3 id="dec-26-to-30">[^\n]*?<\/ul>/)[0].replace(/<strong class="holiday-nowrap">([^<]*)<\/strong>/g, "$1"); // its own block since Dec 18
  assert.match(dcPlan("2026-12-28"), /building-museum-rink/);
  assert.doesNotMatch(dcPlan("2026-12-29"), /building-museum-rink/); // closed Tuesdays and Wednesdays
  assert.doesNotMatch(line("new-york-city", "2026-12-28", "Dec 26 to 30"), /1930s subway/); // last Sunday ride Dec 27
  const bosPlan = (d) => holidayCityPage("boston", data, d).match(/<h3 id="dec-26-to-30">[^\n]*?<\/ul>/)[0].replace(/<strong class="holiday-nowrap">([^<]*)<\/strong>/g, "$1"); // its own block since Dec 18
  assert.doesNotMatch(bosPlan("2026-12-28"), /snowport|edaville/i);
  for (const d of ["2026-12-26", "2026-12-30"]) assert.match(bosPlan(d), /comm-ave-lights/);
  // The answer box links to the dated plans while one is showing. Day plans have their own priced line, so the note names only the weekend (Dec 19).
  const plans = (slug, d) => holidayCityPage(slug, data, d).replaceAll("&nbsp;", " ").match(/See our plans for (.*?)<\/p>/)?.[1].replace(/<[^>]+>/g, "");
  for (const slug of Object.keys(data.cities)) {
    assert.equal(plans(slug, "2026-12-18"), "this weekend", slug);
    assert.equal(plans(slug, "2026-12-22"), undefined, slug);
    assert.equal(plans(slug, "2026-12-25"), undefined, slug);
    assert.equal(plans(slug, "2026-12-31"), undefined, slug);
  }
  // New York keeps a free line after Santaland and the Santa visits end; not on Dec 25, when the cathedral's hours aren't confirmed.
  assert.match(line("new-york-city", "2026-12-24", "Keeping tickets at zero"), /macys-santaland/);
  assert.equal(line("new-york-city", "2026-12-25", "Keeping tickets at zero"), "");
  assert.match(line("new-york-city", "2026-12-26", "Keeping tickets at zero"), /st-john-divine/);
});

test("DC rare dinosaur skull (read Dec 17): free outing, plan lines and news drop after Jan 3", () => {
  const dc = (day) => holidayCityPage("washington-dc", data, day).replaceAll("\u00a0", " ");
  const now = dc("2026-12-18");
  assert.match(now, /id="ankylosaurus-skull"/);
  assert.match(now, /or the <a href="#ankylosaurus-skull">rare dinosaur skull<\/a> indoors/);
  assert.match(dc("2026-12-27"), /Tue, Dec 29<\/strong>[^\n]*?About 1&nbsp;p\.m\.:<\/strong> Lunch[^\n]*?<a href="#ankylosaurus-skull">/); // moved from Sunday to Tuesday Dec 19
  assert.doesNotMatch(dc("2026-12-27"), /Café closes at 3 p\.m\./);
  assert.doesNotMatch(live(dc("2027-01-04")), /ankylosaurus/i);
});

test("Orlando Christmas Day dinner (read Dec 17): six posted prices add up for 4, lowest first, leaves after Dec 25", () => {
  const city = data.cities.orlando;
  const section = (day) => holidayCityPage("orlando", data, day).match(/<section class="container page-section" aria-labelledby="christmas-dinner">[^]*?<\/section>/)?.[0] ?? "";
  const family = (adult, child) => Math.round(2 * adult + 2 * child);
  assert.deepEqual(city.christmas_dinner.items.map((it) => it.cost), [family(31.5, 31.5), family(46.5, 22.5), family(55, 20), family(68.95, 31.95), family(85, 30), family(80, 40)]);
  const sums = [126, 138, 150, 201.8, 230, 240];
  const bills = [159, 175, 190, 269, 286, 304];
  assert.deepEqual(bills, sums.map((x, i) => Math.round(x * (1.065 + [0.2, 0.2, 0.2, 0.27, 0.18, 0.2][i])))); // 6.5% tax + 20% tip, or the hotel's own 27% / 18% service charge
  const rows = dinnerRows(holidayCityPage("orlando", data, "2026-12-18"), sums, 0.065, bills);
  assert.deepEqual([...rows.matchAll(/<strong>(with tax and tip|with tax and service)<\/strong>/g)].map((m) => m[1]), ["with tax and tip", "with tax and tip", "with tax and tip", "with tax and service", "with tax and service", "with tax and tip"]);
  const tips = city.christmas_dinner.tips.map((t) => t.text).join(" "); // the three-day tip moved into the Dec 24 and 25 plan (Dec 19)
  for (const x of [269, 286, 159]) assert.ok(tips.includes(`≈ $${x}`), `tips name ≈ $${x}`);
  assert.match(holidayCityPage("orlando", data, "2026-12-18"), /<dt><a href="#christmas-dinner">Dec&nbsp;25&nbsp;meal<\/a><\/dt><dd><strong class="holiday-nowrap">≈&nbsp;\$269<\/strong>, Rosen Plaza buffet; others from ≈&nbsp;\$159 \(reserve\)<\/dd>/);
  const { fee_note, ...noNote } = city.christmas_dinner;
  assert.match(validateChristmasDinner({ ...city, christmas_dinner: noNote }).join("\n"), /needs lead_all_in and a fee_note/);
  for (const bad of [{ service_rate: 27 }, { tax_rate: 0 }, { service_rate: 0.18, fee_rate: 0.04 }, { service_rate: 0.18, tax_tip_included: true }]) assert.match(validateChristmasDinner({ ...city, christmas_dinner: { ...noNote, fee_note, items: [{ ...noNote.items[5], ...bad }] } }).join("\n"), /a service charge replaces the tip/);
  assert.match(holidayCityPage("orlando", data, "2026-12-25"), /href="#christmas-dinner"[^]*id="christmas-dinner"/);
  assert.doesNotMatch(holidayCityPage("orlando", data, "2026-12-26"), /christmas-dinner|places to eat/);
  assert.deepEqual(validateChristmasDinner(city), []);
  const b = city.christmas_dinner;
  assert.match(validateChristmasDinner({ ...city, christmas_dinner: { ...b, until: "2026-12-26", read: "2026-09-01", items: [{ ...b.items[5], url: "https://example.com/" }, { ...b.items[0], note: "" }] } }).join("\n"), /ISO Dec 25[^]*price-age limit[^]*one of the sources[^]*needs name[^]*lowest cost first[^]*add up/);
});

// Rows with tax_rate + tip_rate: each shows its total from the unrounded prices and a tap-to-call phone; tips stay at 4 in view.
// bills: each row's total, when a place adds a fee or its price already includes tax and tip.
function dinnerRows(html, sums, rate, bills = sums.map((x) => Math.round(x * (1.2 + rate)))) {
  const section = html.match(/aria-labelledby="christmas-dinner">[^]*?<\/section>/)[0];
  assert.deepEqual([...section.matchAll(/<td class="holiday-cost"><span class="holiday-nowrap">≈ \$(\d+)<\/span><small class="holiday-nowrap"><strong>(?:with tax and tip|with tax, tip and fee|with tax and service|tax and tip included)<\/strong><\/small>(?:<small class="holiday-nowrap">≈ \$(\d+) before<\/small>)?/g)].map((m) => [Number(m[1]), Number(m[2] ?? m[1])]), sums.map((x, i) => [bills[i], Math.round(x)]));
  assert.equal([...section.matchAll(/href="tel:\+1\d{10}"/g)].length, sums.length);
  assert.ok(section.includes(`with ${+(rate * 100).toFixed(3)}% sales tax and a 20% tip`));
  assert.equal(section.match(/<ul class="holiday-picks">([^]*?)<\/ul>/)[1].split("<li>").length - 1, 4);
  assert.match(section, /<summary>All \d+ sources<\/summary>/);
  return section;
}

test("New York Christmas Day dinner (read Dec 18): five places add up for 4, a free 4-year-old counts as free, leaves after Dec 25", () => {
  const city = data.cities["new-york-city"];
  const page = (day) => holidayCityPage("new-york-city", data, day);
  const b = city.christmas_dinner;
  assert.deepEqual(b.items.map((it) => it.cost), [2 * 25 + 2 * 8.5, 2 * 24 + 2 * 15, Math.round(2 * 83 + 83 / 2), 2 * 70 + 2 * 35, 2 * 145 + 2 * 65]);
  const ny = dinnerRows(page("2026-12-18"), [67, 78, 207.5, 210, 420], 0.08875);
  assert.deepEqual([67, 420, 2 * 83].map((x) => Math.round(x * 1.28875)), [86, 541, 214]); // 8.875% sales tax + 20% tip
  assert.match(ny, /Sinigual, ≈&nbsp;\$86 with tax and tip[^]*drops to ≈&nbsp;\$214/);
  assert.deepEqual(validateChristmasDinner(city), []);
  assert.match(page("2026-12-18"), /<dt><a href="#christmas-dinner">Dec&nbsp;25&nbsp;meal<\/a><\/dt><dd><strong class="holiday-nowrap">≈&nbsp;\$86<\/strong>, Sinigual; others from ≈&nbsp;\$101<\/dd>/);
  assert.match(page("2026-12-25"), /id="christmas-dinner"[^]*2 adults \+ kids 4 and 8/);
  assert.doesNotMatch(page("2026-12-26"), /christmas-dinner|places to eat/);
  const fogo = b.items[2];
  assert.match(validateChristmasDinner({ ...city, christmas_dinner: { ...b, items: [{ ...fogo, note: "$83 adult, $41.50 child" }] } }).join("\n"), /a free child must be named/);
  assert.match(validateChristmasDinner({ ...city, christmas_dinner: { ...b, items: [{ ...fogo, kids: [0, 40] }] } }).join("\n"), /both kids[^]*add up/);
});

test("Chicago Christmas Day dinner (read Dec 18): five places add up for 4, tax and tip sums hold, leaves after Dec 25", () => {
  const city = data.cities.chicago;
  const page = (day) => holidayCityPage("chicago", data, day);
  assert.deepEqual(validateChristmasDinner(city), []);
  assert.deepEqual(city.christmas_dinner.items.map((it) => it.cost), [Math.round(2 * 15 + 2 * 7.95), Math.round(2 * 73 + 73 / 2), 2 * 75 + 2 * 18, 4 * 58, 2 * 150 + 75]);
  const bills = [60, 240, 245, 306, 507];
  assert.deepEqual(bills, [45.9 * 1.3075, 182.5 * 1.3175, 186 * 1.3175, 232 * 1.3175, 375 * 1.3525].map(Math.round)); // 11.75% tax downtown (10.75% at Fireside) + 20% tip, or Miru's 23.5% service charge
  const rows = dinnerRows(page("2026-12-18"), [45.9, 182.5, 186, 232, 375], 0.1175, bills);
  assert.equal([...rows.matchAll(/with tax and service</g)].length, 1);
  assert.match(rows, /Fireside is outside downtown, where tax is 10\.75%\./);
  const tips = city.christmas_dinner.tips.map((t) => t.text).join(" ");
  for (const x of [60, Math.round(146 * 1.3175), 240]) assert.ok(tips.includes(`≈ $${x}`), `tips name ≈ $${x}`);
  assert.match(page("2026-12-18"), /<dt><a href="#christmas-dinner">Dec&nbsp;25&nbsp;meal<\/a><\/dt><dd><strong class="holiday-nowrap">≈&nbsp;\$240<\/strong>, Fogo de Chão; others from ≈&nbsp;\$60 \(call first\)<\/dd>/);
  assert.match(page("2026-12-25"), /id="christmas-dinner"[^]*Giordano&#39;s deep dish by Millennium Park is closed that day/);
  assert.doesNotMatch(page("2026-12-26"), /christmas-dinner|places to eat/);
});

test("DC Christmas Day dinner (read Dec 18): five places add up for 4, tax, surcharge and tip sums hold, leaves after Dec 25", () => {
  const city = data.cities["washington-dc"];
  const page = (day) => holidayCityPage("washington-dc", data, day);
  assert.deepEqual(validateChristmasDinner(city), []);
  assert.deepEqual(city.christmas_dinner.items.map((it) => it.cost), [Math.round(4 * 17.99), 2 * 57.5 + 28, 2 * 57.5 + 28, Math.round(2 * 81 + 81 / 2), 2 * 77 + 2 * 39]);
  const full = 1.05 * 1.1 + 0.2; // 5% surcharge, 10% DC meal tax on food and surcharge, 20% tip on the food
  const card = (id) => city.events.find((ev) => ev.id === id);
  const day = Math.round(143 * full + card("washington-harbour-rink").cost_low); // the tips must move when a card is re-priced
  const tips = city.christmas_dinner.tips.map((t) => t.text).join(" ");
  const bills = [98, 194, 194, 263, 302];
  assert.deepEqual(bills, [4 * 17.99 * full, 143 * full, 143 * full, 202.5 * 1.3, 232 * 1.3].map(Math.round));
  const dc = dinnerRows(page("2026-12-18"), [71.96, 143, 143, 202.5, 232], 0.1, bills);
  assert.equal([...dc.matchAll(/with tax, tip and fee/g)].length, 3);
  assert.match(dc, /20% tip\. The three Founding Farmers places add a 5% surcharge, counted here\./);
  for (const x of [Math.round(143 * full), Math.round(2 * 57.5 * full), Math.round(2 * 81 * 1.3), 2 * 51 + 2 * 25, card("washington-harbour-rink").cost_low, day, day + card("zoolights").cost_low]) assert.ok(tips.includes(`≈ $${x}`), `tips name ≈ $${x}`);
  assert.match(page("2026-12-18"), /<dt><a href="#christmas-dinner">Dec&nbsp;25&nbsp;meal<\/a><\/dt><dd><strong class="holiday-nowrap">≈&nbsp;\$194<\/strong>, Fishers &amp; Bakers buffet; others from ≈&nbsp;\$98 \(burgers, regular menu\)<\/dd>/);
  assert.match(page("2026-12-25"), /&nbsp;meal<[^]*id="christmas-dinner"/);
  assert.doesNotMatch(page("2026-12-26"), /christmas-dinner|places to eat/);
});

test("Boston Christmas Day dinner (read Dec 18): five places add up for 4, tax, fee and tip sums hold, leaves after Dec 25", () => {
  const city = data.cities.boston;
  const page = (day) => holidayCityPage("boston", data, day);
  assert.deepEqual(validateChristmasDinner(city), []);
  assert.deepEqual(city.christmas_dinner.items.map((it) => it.cost), [2 * 25 + 12 + 14, Math.round(2 * 75 + 75 / 2), 2 * 98 + 10 + 13, 4 * 75, 2 * 235 + 80]);
  const card = (id) => city.events.find((ev) => ev.id === id);
  const fogo = Math.round(187.5 * 1.27); // 7% Massachusetts meals tax + 20% tip
  const tips = city.christmas_dinner.tips.map((t) => t.text).join(" ");
  const bills = [100, 238, 278, 381, 550];
  assert.deepEqual(bills, [76 * (1.04 * 1.07 + 0.2), 187.5 * 1.27, 219 * 1.27, 300 * 1.27, 550].map(Math.round)); // Alcove's 4% kitchen fee, taxed; the hotel includes tax and tip
  const bos = dinnerRows(page("2026-12-18"), [76, 187.5, 219, 300, 550], 0.07, bills);
  assert.match(bos, /≈ \$550<\/span><small class="holiday-nowrap"><strong>tax and tip included<\/strong><\/small><small>/);
  assert.deepEqual([...bos.matchAll(/<strong>(with tax and tip|with tax, tip and fee|tax and tip included)<\/strong>/g)].map((m) => m[1]), ["with tax, tip and fee", "with tax and tip", "with tax and tip", "with tax and tip", "tax and tip included"]);
  const { fee_note, ...noNote } = city.christmas_dinner;
  assert.match(validateChristmasDinner({ ...city, christmas_dinner: noNote }).join("\n"), /needs lead_all_in and a fee_note/);
  assert.match(validateChristmasDinner({ ...city, christmas_dinner: { ...noNote, fee_note, items: [{ ...noNote.items[4], fee_rate: 0.04 }] } }).join("\n"), /never on a row that includes/);
  for (const x of [fogo, Math.round(2 * 75 * 1.27)]) assert.ok(tips.includes(`≈ $${x}`), `tips name ≈ $${x}`);
  assert.equal(card("enchanted-village").free, true);
  assert.match(page("2026-12-18"), /<dt><a href="#christmas-dinner">Dec&nbsp;25&nbsp;meal<\/a><\/dt><dd><strong class="holiday-nowrap">≈&nbsp;\$238<\/strong>, Fogo de Chão; others from ≈&nbsp;\$100 \(September menu, as in our plan\)<\/dd><[^]*Alcove adds a 4% kitchen fee, counted here; the hotel&#39;s price already includes tax and tip\./);
  assert.match(page("2026-12-25"), /&nbsp;meal<[^]*id="christmas-dinner"/);
  assert.doesNotMatch(page("2026-12-26"), /christmas-dinner|places to eat/);
});

test("Las Vegas Christmas Day dinner (read Dec 18): five places add up for 4, tax and tip sums hold, leaves after Dec 25", () => {
  const city = data.cities["las-vegas"];
  const page = (day) => holidayCityPage("las-vegas", data, day);
  assert.deepEqual(validateChristmasDinner(city), []);
  const before = [4 * 19.95, 2 * 29.99 + 2 * 19.99, 2 * 44 + 2 * 22, 2 * 83 + 83 / 2, 2 * 79.99 + 2 * 59.99];
  assert.deepEqual(city.christmas_dinner.items.map((it) => it.cost), before.map(Math.round));
  const card = (id) => city.events.find((ev) => ev.id === id);
  const all = (x) => Math.round(x * 1.28375); // 8.375% Clark County sales tax + 20% tip
  const tips = city.christmas_dinner.tips.map((t) => t.text).join(" ");
  for (const x of [all(before[1]), all(before[2]), all(2 * 83), Math.round(4 * 37.95)]) assert.ok(tips.includes(`≈ $${x}`), `tips name ≈ $${x}`);
  assert.match(tips, /Garden Court buffet, ≈ \$169 [^]*Rainforest Cafe, ≈ \$128 [^]*Fogo drops to ≈ \$213 with tax and tip/);
  const section = dinnerRows(page("2026-12-18"), before, 0.08375);
  assert.deepEqual([102, 128, 169, 266, 359], before.map(all));
  assert.match(section, /<details[^]*Also open:[^]*<\/details>[^]*Read Dec 18 from[^]*<summary>All \d+ sources<\/summary>/);
  const d = city.christmas_dinner;
  assert.match(validateChristmasDinner({ ...city, christmas_dinner: { ...d, tip_rate: undefined, more_label: "", items: [{ ...d.items[0], phone: "796-7111" }] } }).join("\n"), /phone needs 10 digits[^]*go together[^]*more_label/);
  assert.equal(card("bellagio-conservatory").free, true);
  for (const day of ["2026-12-18", "2026-12-25"]) assert.match(page(day), /<dt><a href="#christmas-dinner">Dec&nbsp;25&nbsp;meal<\/a><\/dt><dd><strong class="holiday-nowrap">≈&nbsp;\$169<\/strong>, Garden Court buffet; others from ≈&nbsp;\$102 \(per a local guide\)<\/dd>[^]*id="christmas-dinner"/, day);
  assert.doesNotMatch(page("2026-12-26"), /christmas-dinner|places to eat/);
});

test("San Diego Christmas Day dinner (read Dec 18): five places add up for 4, tax and tip sums hold, leaves after Dec 25", () => {
  const city = data.cities["san-diego"];
  const page = (day) => holidayCityPage("san-diego", data, day);
  assert.deepEqual(validateChristmasDinner(city), []);
  assert.deepEqual(city.christmas_dinner.items.map((it) => it.cost), [2 * 18 + 16, 2 * 57 + 2 * 28, Math.round(2 * 77 + 77 / 2), Math.round(2 * 89.95 + 2 * 19.95), Math.round(2 * 99.95 + 2 * 24.95)]);
  const card = (id) => city.events.find((ev) => ev.id === id);
  const all = (x) => Math.round(x * 1.2775); // 7.75% San Diego sales tax + 20% tip
  const day = all(219.8) + card("rady-ice-rink").cost_steps[0].cost_low;
  const tips = city.christmas_dinner.tips.map((t) => t.text).join(" ");
  dinnerRows(page("2026-12-18"), [52, 170, 192.5, 219.8, 249.8], 0.0775);
  for (const x of [all(52), all(219.8), all(2 * 77), all(2 * 60 + 2 * 30), all(219.8) - all(192.5)]) assert.ok(tips.includes(`≈ $${x}`), `tips name ≈ $${x}`);
  assert.ok(tips.includes(`≈ $${day + card("jungle-bells").cost_low} to $${day + card("jungle-bells").cost_high}`));
  assert.equal(card("del-lightshow").free, true);
  assert.match(page("2026-12-18"), /<dt><a href="#christmas-dinner">Dec&nbsp;25&nbsp;meal<\/a><\/dt><dd><strong class="holiday-nowrap">≈&nbsp;\$281<\/strong>, The Prado; others from ≈&nbsp;\$66 \(burgers, as in our plan; call first\)<\/dd>/);
  assert.match(page("2026-12-25"), /&nbsp;meal<[^]*id="christmas-dinner"/);
  assert.doesNotMatch(page("2026-12-26"), /christmas-dinner|places to eat/);
});

test("San Antonio Christmas Day dinner (read Dec 18): five places add up for 4, Hard Rock's adult price from age 3 is named, leaves after Dec 25", () => {
  const city = data.cities["san-antonio"];
  const page = (day) => holidayCityPage("san-antonio", data, day);
  assert.deepEqual(validateChristmasDinner(city), []);
  assert.deepEqual(city.christmas_dinner.items.map((it) => it.cost), [Math.round(2 * 29.99 + 2 * 19.99), 2 * 55 + 2 * 17, Math.round(2 * 67 + 67 / 2), 2 * 85 + 35, 2 * 75 + 2 * 30]);
  const sec = dinnerRows(page("2026-12-18"), [99.96, 144, 167.5, 205, 210], 0.0825);
  assert.deepEqual([Math.round(144 * 1.2825), Math.round(2 * 67 * 1.2825), Math.round(4 * 65 * 1.2625)], [185, 172, 328]); // 8.25% tax; 20% tip, or Hard Rock's 18% gratuity
  assert.match(sec, /Dean&#39;s, ≈&nbsp;\$185[^]*drops to ≈&nbsp;\$172[^]*this family pays 4 x \$65, ≈&nbsp;\$328/);
  for (const day of ["2026-12-18", "2026-12-25"]) assert.match(page(day), /<dt><a href="#christmas-dinner">Dec&nbsp;25&nbsp;meal<\/a><\/dt><dd><strong class="holiday-nowrap">≈&nbsp;\$185<\/strong>, Dean&#39;s brunch buffet; others from ≈&nbsp;\$128 \(hours not posted\)<\/dd>[^]*id="christmas-dinner"/, day);
  assert.doesNotMatch(page("2026-12-26"), /christmas-dinner|places to eat/);
});

test("New York, Dec 26 to 30 (read Dec 18): Kwanzaa, the New Victory circus and the Columbus Circle show, each leaving on time", () => {
  const n = Object.fromEntries(data.cities["new-york-city"].events.map((ev) => [ev.id, ev]));
  const page = (day) => holidayCityPage("new-york-city", data, day).replaceAll("\u00a0", " ").replaceAll("&nbsp;", " ");
  assert.equal(n["bcm-kwanzaa"].cost_low, 4 * 15);
  assert.equal(n["new-victory-tilt"].cost_low, 4 * 30);
  assert.equal(n["mcny-gingerbread"].cost_low, 2 * 23); // 18 and under free
  // One line per day since Dec 19: the total follows the cards, past days leave, links hold.
  const plan = (day) => page(day).match(/<h3 id="dec-26-to-30">[^\n]*?<\/ul>/)[0].replace(/<strong class="holiday-nowrap">([^<]*)<\/strong>/g, "$1");
  const paid = { 26: "bcm-kwanzaa", 28: "amnh-origami-tree" };
  for (let d = 19; d <= 30; d += 1) {
    const day = `2026-12-${d}`, html = page(day), p = plan(day);
    const left = Object.entries(paid).filter(([on]) => d <= Number(on)).reduce((t, [, id]) => t + n[id].cost_low, 0);
    if (left) assert.ok(p.includes(`≈ $${left} for 4 in tickets`), `${day}: ${left}`);
    else assert.doesNotMatch(p, /for 4 in tickets/, day);
    for (const [, id] of p.matchAll(/href="#([^"]+)"/g)) assert.ok(html.includes(`<article id="${id}"`), `${day}: ${id}`);
    for (const [label, last] of Object.entries({ Sat: 26, Sun: 27, Mon: 28, Tue: 29, Wed: 30 })) assert.equal(p.includes(`>${label}, Dec ${last}</strong>`), d <= last, `${day} ${label}`);
    assert.doesNotMatch(p, /<\/strong> <\/li>|undefined|\{|check live for prices/, day);
    assert.equal(/Wet or very cold/.test(p), d <= 29, day);
  }
  const card = (id, day) => page(day).match(new RegExp(`<article id="${id}"[\\s\\S]*?</article>`))?.[0] ?? "";
  assert.doesNotMatch(card("mcny-gingerbread", "2026-12-31"), /Elf|Kids Art Studio/);
  assert.equal(card("mcny-gingerbread", "2027-01-19"), "");
  assert.doesNotMatch(card("hudson-yards-lights", "2026-12-31"), /Free rides on the carousel|noon to 7/);
  assert.equal(card("hudson-yards-lights", "2027-01-08"), "");
  // The rides end Dec 30: nothing about them in the card, table or Free line after that (integrity P2).
  for (const day of ["2026-12-31", "2027-01-01", "2027-01-07"]) assert.doesNotMatch(page(day).replace(/Christmas Carousel/g, ""), /Hudson Yards[^<]*carousel|free carousel|carousel[^<]*Hudson Yards/i, day);
  assert.doesNotMatch(card("hudson-yards-lights", "2026-12-31"), /carousel(?!")|\brides\b/i);
  assert.match(plan("2026-12-19"), /≈ \$178 for 4 in tickets, or ≈ \$120 for 4 if you pick the Met/);
  assert.match(page("2026-12-23"), /free for everyone Dec 23 and 30/);
  assert.doesNotMatch(page("2026-12-24"), /Dec 23 and 30/);
  assert.match(card("amnh-origami-tree", "2026-12-28"), /Dec 26 to 30, 9 a\.m\. to 8 p\.m\./);
  assert.match(page("2026-12-19"), /Last family storytime/);
  assert.doesNotMatch(page("2026-12-20"), /Last family storytime/);
  assert.match(page("2026-12-18"), /<article id="new-victory-tilt"[\s\S]*?From ≈ \$120/);
  assert.doesNotMatch(page("2026-12-31"), /kwanzaa/i);
  assert.match(page("2027-01-03"), /id="columbus-circle-stars"/);
  assert.doesNotMatch(page("2027-01-04"), /columbus-circle-stars|new-victory-tilt/);
});

test("One Times Square (read Dec 18): regular ticket for 4, gone by Dec 31 when the venue is closed", () => {
  const ev = data.cities["new-york-city"].events.find((x) => x.id === "one-times-square");
  const page = (day) => holidayCityPage("new-york-city", data, day);
  assert.equal(ev.cost_low, 4 * 44);
  assert.match(ev.cost_priced[1].text, new RegExp(`\\$27 each, ≈ \\$${4 * 27} for 4`));
  assert.match(page("2026-12-18"), /2027 numerals go up in Times Square[^]*<article id="one-times-square"/);
  assert.equal(page("2026-12-18").match(/expected (?:between )?6:45/g).length, 2); // the raising ends soon after the first entry time
  assert.doesNotMatch(page("2026-12-27"), /numerals go up|6:45|\$27 each/);
  assert.match(page("2026-12-30"), /id="one-times-square"/);
  assert.doesNotMatch(page("2026-12-31"), /(?:id="|#)one-times-square/);
});

test("A dinner section's fold label names the same three-day total as the plan inside it", () => {
  for (const slug of ["washington-dc"]) { // Boston's, Chicago's, Orlando's and Las Vegas's moved into their Dec 24 and 25 plans (Dec 19)
    const b = data.cities[slug].christmas_dinner;
    const total = b.more_label.match(/outings and one dinner: ≈ \$(\d+) for 4/)[1];
    assert.ok(b.tips.find((t) => t.more && t.label === "Dec 24 to 26 for 4").text.includes(`≈ $${total}`), slug);
  }
});

test("Orlando, Dec 26 to 30 (read Dec 18): Kennedy drone show, Snowcat Ridge and Leu Gardens by day, each leaving on time", () => {
  const o = Object.fromEntries(data.cities.orlando.events.map((ev) => [ev.id, ev]));
  const page = (day) => holidayCityPage("orlando", data, day).replaceAll("\u00a0", " ").replaceAll("&nbsp;", " ");
  assert.equal(o["leu-by-day"].cost_low, 2 * 15 + 2 * 10);
  assert.equal(o["kennedy-drone-show"].cost_low, 2 * 77 + 2 * 67);
  assert.equal(o["snowcat-ridge"].cost_low, Math.round(4 * 40.95));
  assert.deepEqual([47.95, 51.95, 43.95, 50.95].map((x) => Math.round(4 * x)), [192, 208, 176, 204]);
  const plan = (day) => page(day).match(/<ul class="holiday-pick-lines">[^\n]*?<\/ul>/)[0].replace(/<strong class="holiday-nowrap">([^<]*)<\/strong>/g, "$1");
  // One line per day (Dec 18 rewrite): past days leave, links hold, and the lead total is the days still to come.
  const block = (day) => page(day).match(/<div class="holiday-plan"><h3 id="dec-26-to-30">[^\n]*/)[0].replace(/<[^>]+>/g, (t) => (t.startsWith('<a href="#') ? t : ""));
  const days = ["Sat, Dec 26", "Sun, Dec 27", "Mon, Dec 28", "Tue, Dec 29", "Wed, Dec 30"];
  for (let d = 18; d <= 30; d += 1) {
    const day = `2026-12-${d}`, text = block(day);
    days.forEach((label, i) => assert.equal(text.includes(label), d <= 26 + i, `${day} ${label}`));
    for (const [, id] of text.matchAll(/href="#([^"]+)"/g)) assert.ok(page(day).includes(`<article id="${id}"`), `${day}: ${id}`);
    const lead = d <= 26 ? "≈ $338 for 4 in tickets" : d <= 28 ? "≈ $288 for 4 in tickets" : d === 29 ? "Two free days that start after lunch" : "A free afternoon at Lake Eola, after an optional science center morning (≈ $102 for 4)";
    assert.ok(text.includes(lead), `${day}: ${lead}`);
  }
  assert.equal(o["leu-by-day"].cost_low + o["kennedy-drone-show"].cost_low, 338);
  assert.ok(o["universal-holidays"].cost_priced[1].includes("$1,808 to $1,912") && o["epcot-festival"].outside_price.includes("$806"));
  // Snowcat Ridge costs more on Dec 24 and 25: each day's list shows only that day's price.
  const day = (h) => [...h.matchAll(/Snowcat Ridge snow tubing \(Dade City\)<\/a><\/span> ([^\n]*?)<\/li>/g)].map((m) => m[1].replace(/<[^>]+>/g, ""));
  assert.deepEqual(day(page("2026-12-18")), ["From ≈ $176 9 a.m. to 9 p.m.", "From ≈ $204 3 to 11 p.m."]);
  assert.match(page("2027-01-03"), /<article id="snowcat-ridge"[\s\S]*?From ≈ \$140/);
  assert.doesNotMatch(page("2026-12-31"), /kennedy-drone-show/);
  assert.match(page("2027-01-03"), /id="leu-by-day"/);
  assert.doesNotMatch(page("2027-01-04"), /id="leu-by-day"/);
  assert.doesNotMatch(page("2027-01-04"), /id="snowcat-ridge"/); // no price read for Jan 4
});

test("San Diego, Dec 26 to 30 (read Dec 18): four new outings add up, the plan's links and total hold, each leaves on time", () => {
  const ev = Object.fromEntries(data.cities["san-diego"].events.map((x) => [x.id, x]));
  const page = (day) => holidayCityPage("san-diego", data, day).replaceAll("\u00a0", " ").replaceAll("&nbsp;", " ");
  const village = Math.round(2 * 16.9 + 2 * 12.9);
  assert.equal(ev["swiss-winter-village"].cost_low, village);
  assert.equal(ev["old-globe-grinch"].cost_low, 2 * 44 + 2 * 34);
  assert.ok(ev["ice-gaylord-pacific"].outside_price.includes(`$${4 * 34} to $${4 * 44} for 4, per KPBS`));
  const plan = (day) => page(day).match(/<h3 id="dec-26-to-30">[^\n]*?<\/ul>/)[0].replace(/<strong class="holiday-nowrap">([^<]*)<\/strong>/g, "$1");
  for (const day of ["2026-12-18", "2026-12-26"]) for (const want of [/#swiss-winter-village[^|]*?≈ \$60 for 4/, /#jungle-bells[^|]*?≈ \$272 to \$292 for 4/, /#christmas-card-lane/, /#old-globe-grinch[^|]*?≈ \$156/]) assert.match(plan(day).replaceAll("</li>", "|"), want, day);
  // From the 27th the total is the zoo alone, and the last day is free: past days leave the figure too (Dec 19).
  for (const day of ["2026-12-27", "2026-12-28", "2026-12-29"]) assert.match(plan(day), /≈ \$272 to \$292 for 4 in tickets/, day);
  assert.doesNotMatch(plan("2026-12-30"), /in tickets|jungle-bells/);
  for (const day of ["2026-12-19", "2026-12-25"]) assert.doesNotMatch(page(day), /zoo on Tuesday or Wednesday|zoo for Dec 29 or 30/, day); // the plan has the zoo on Tuesday only
  assert.ok(page("2026-12-26").includes(`≈ $${village + ev["jungle-bells"].cost_low} to $${village + ev["jungle-bells"].cost_high} for 4`));
  assert.match(plan("2026-12-28"), /#holiday-bowl-parade/);
  // Dated rows (Dec 18 rewrite): a row and the parade leave after their day.
  for (let d = 18; d <= 30; d += 1) {
    const day = `2026-12-${d}`, p = plan(day);
    for (const [label, last] of [["Sat, Dec 26", 26], ["Sun, Dec 27", 27], ["Mon, Dec 28", 28], ["Tue, Dec 29", 29], ["Wed, Dec 30", 30]]) assert.equal(p.includes(`>${label}</strong>`), d <= last, `${day} ${label}`);
    for (const [, id] of p.matchAll(/href="#([^"]+)"/g)) assert.ok(page(day).includes(`<article id="${id}"`), `${day}: ${id}`);
  }
  assert.match(validateHolidayCity({ ...data.cities["san-diego"], picks: [{ label: "x", ids: [], why: [{ text: "y", from: "2026-12-28" }] }] }).join(), /pick x: each dated part needs an until date/);
  for (const day of ["2026-12-29", "2026-12-30"]) assert.doesNotMatch(plan(day), /parade/i, day);
  for (const id of ["old-globe-grinch", "christmas-card-lane"]) {
    assert.match(page("2026-12-31"), new RegExp(`<article id="${id}"`));
    assert.doesNotMatch(page("2027-01-01"), new RegExp(`<article id="${id}"`));
  }
  for (const id of ["swiss-winter-village", "ice-gaylord-pacific"]) {
    assert.match(page("2027-01-03"), new RegExp(`<article id="${id}"`));
    assert.doesNotMatch(page("2027-01-04"), new RegExp(`id="${id}"`));
  }
});

test("Boston, Dec 26 to 30 (read Dec 18): six new outings add up, the kids-free price starts Dec 28, plan links hold, each leaves on time", () => {
  const ev = Object.fromEntries(data.cities.boston.events.map((x) => [x.id, x]));
  const page = (day) => holidayCityPage("boston", data, day).replaceAll("\u00a0", " ").replaceAll("&nbsp;", " ");
  const card = (id, day) => page(day).match(new RegExp(`<article id="${id}"[\\s\\S]*?</article>`))?.[0] ?? "";
  const w = ev["winterlights-bradley"];
  assert.equal(w.cost_low, 2 * 32 + 2 * 15);
  assert.deepEqual(w.cost_steps.map((s) => [s.from, s.cost_low]), [["2026-12-28", 2 * 25], ["2026-12-31", 2 * 32]]);
  assert.equal(ev["greenway-ferris-wheel"].cost_low, 4 * 4);
  assert.ok(ev["disney-on-ice"].outside_price[0].text.includes(`$${4 * 39} to $${Math.round(4 * 59.06)} for 4, cheapest resale`));
  assert.ok(ev["sturbridge-candlelight"].outside_price.includes(`$${2 * 40 + 2 * 20} to $${2 * 45 + 2 * 20} for 4 at the door`));
  for (const [day, fig] of [["2026-12-18", 94], ["2026-12-27", 94], ["2026-12-28", 50], ["2026-12-30", 50], ["2026-12-31", 64], ["2027-01-02", 64]]) assert.match(card("winterlights-bradley", day), new RegExp(`holiday-figure">≈ \\$${fig}<`), day);
  assert.match(card("winterlights-bradley", "2026-12-18"), /≈ \$50 Dec 28 to 30: kids free/);
  const plan = (day) => page(day).match(/<h3 id="dec-26-to-30">[^\n]*?<\/ul>/)[0].replace(/<strong class="holiday-nowrap">([^<]*)<\/strong>/g, "$1");
  for (let d = 18; d <= 30; d += 1) {
    const day = `2026-12-${d}`, html = page(day), p = plan(day);
    for (const [, id] of p.matchAll(/href="#([^"]+)"/g)) assert.ok(html.includes(`<article id="${id}"`), `${day}: ${id}`);
    assert.doesNotMatch(p, /<\/strong> <\/li>|undefined|\{/, day);
    // Dec 19: the wheel is Saturday only, so from the 27th the total is Monday's Winterlights alone; after it, Winterlights is an extra.
    assert.match(p, new RegExp(`${d <= 28 ? "One plan a day," : "(?:Two easy days|A free day), or"} ≈ \\$${d <= 26 ? ev["greenway-ferris-wheel"].cost_low + w.cost_steps[0].cost_low : w.cost_steps[0].cost_low} for 4 in tickets`, "i"), day);
    for (const [label, last] of [["Mon, Dec 28", 28], ["Tue, Dec 29", 29], ["Wed, Dec 30", 30]]) assert.equal(p.includes(`>${label}</strong>`), d <= last, `${day} ${label}`);
    assert.match(p, /#winterlights-bradley/, day);
    assert.match(p, /timed tickets online[^|]*?none are sold at the gate\. No strollers/, day); // holds on every day the plan sends people there
  }
  assert.doesNotMatch(plan("2026-12-27"), /\bSat(urday)?\b/);
  assert.match(card("disney-on-ice", "2026-12-29"), /\$156 to \$236/);
  assert.doesNotMatch(card("disney-on-ice", "2026-12-30"), /\$|Dec 29/); // a price sample leaves with its show date
  assert.match(page("2026-12-18"), /Not on:<\/strong>[^\n]*#winterlights-bradley/);
  for (const [id, last, gone] of [["winterlights-bradley", "2027-01-02", "2027-01-03"], ["sturbridge-candlelight", "2026-12-27", "2026-12-28"], ["disney-on-ice", "2027-01-03", "2027-01-04"], ["aquarium-break", "2027-01-03", "2027-01-04"], ["greenway-ferris-wheel", "2027-01-03", "2027-01-04"], ["quincy-rink", "2027-01-03", "2027-01-04"]]) {
    assert.notEqual(card(id, last), "", `${id} ${last}`);
    assert.equal(card(id, gone), "", `${id} ${gone}`);
  }
  // No "Left" date that has passed.
  for (const [day, past] of [["2026-12-19", /Dec 18/], ["2026-12-21", /Dec (18|19|20)\b/], ["2026-12-27", /Dec (23|26)\b/]]) assert.doesNotMatch(card("sturbridge-candlelight", day).match(/holiday-dates">[^\n]*/)[0], past, day);
});

// The answer box's day-by-day line as plain text.
// Pages with answer_dates (12-20) show the plans as rows, label then price; read them back as the same sentence.
const answerBox = (slug, day, from = data) => holidayCityPage(slug, from, day).match(/<section id="holiday-answer"[\s\S]*?<\/section>/)[0];
const plain = (html) => html.replace(/<[^>]+>/g, "").replaceAll("&nbsp;", " ").replaceAll("\u00a0", " ");
const dateRows = (slug, day, from = data) => [...answerBox(slug, day, from).matchAll(/<dt><a href="#([a-z0-9-]+)">(.*?)<\/a><\/dt><dd>(.*?)<\/dd>/g)].map(([, id, label, text]) => ({ id, label: plain(label), text: plain(text.replace(/<\/strong>/g, " for 4")) }));
const planLine = (slug, day, from = data) => {
  if (!from.cities[slug].answer_dates) return plain(answerBox(slug, day, from).match(/<li>(<strong>Day-by-day plan[\s\S]*?)<\/li>/)?.[1] ?? "");
  const plans = dateRows(slug, day, from).filter((x) => !["christmas-dinner", "new-years-eve"].includes(x.id));
  return plans.length ? `Day-by-day plan${plans.length > 1 ? "s" : ""}: ${plans.map((x) => `${x.label}, ${x.text}`).join("; ")}` : "";
};

test("answer_dates (all 8 cities; Dec 20): rows in date order, each linked to a section on the page and gone when it is; the old bullets never repeat them", () => {
  const cities = Object.keys(data.cities).filter((slug) => data.cities[slug].answer_dates);
  assert.deepEqual(cities.sort(), ["boston", "chicago", "las-vegas", "new-york-city", "orlando", "san-antonio", "san-diego", "washington-dc"]);
  for (const slug of cities) {
    const ids = (day) => dateRows(slug, day).map((x) => x.id).join(" ");
    const early = PRE_PLANS.includes(slug) ? "dec-21-to-23 " : "";
    for (const day of ["2026-12-20", "2026-12-23"]) assert.equal(ids(day), `${early}dec-24-and-25 christmas-dinner dec-26-to-30 new-years-eve jan-1-to-3`, `${slug} ${day}`);
    assert.equal(ids("2026-12-24"), "dec-24-and-25 christmas-dinner dec-26-to-30 new-years-eve jan-1-to-3", slug);
    assert.equal(ids("2026-12-25"), "christmas-day christmas-dinner dec-26-to-30 new-years-eve jan-1-to-3", slug);
    assert.equal(ids("2026-12-26"), "dec-26-to-30 new-years-eve jan-1-to-3", slug);
    assert.equal(ids("2026-12-31"), "new-years-eve jan-1-to-3", slug);
    assert.equal(ids("2027-01-03"), "jan-1-to-3", slug);
    assert.doesNotMatch(holidayCityPage(slug, data, "2027-01-04"), /holiday-dates"><p/, slug);
    // The New Year's Eve row's figures are its section's own, and it names no unpriced paid option.
    const nye = data.cities[slug].new_years, costs = nye.items.map((x) => (x.cost ?? "").replace(/ for 2 kids$/, "")).concat(nye.items.filter((x) => x.card_cost).map((x) => `≈ $${data.cities[slug].events.find((ev) => ev.id === x.id).cost_low}`));
    // A kids-only price says so in the answer box too.
    assert.equal(/for 2 kids/.test(nye.answer_short), nye.items.some((x) => / for 2 kids$/.test(x.cost ?? "") && nye.answer_short.includes(x.cost)), slug);
    for (const [figure] of nye.answer_short.matchAll(/≈ \$\d+/g)) assert.ok(costs.includes(figure), `${slug} ${figure}`);
    assert.doesNotMatch(nye.answer_short, /SeaWorld|LEGOLAND/, slug);
    // Fireworks only when the section lists them free at that hour (Boston, 7 p.m.).
    if (/fireworks/.test(nye.answer_short)) assert.ok(nye.items.some((x) => x.cost === "Free" && /Fireworks 7 p\.m\./.test(x.when)) && /free 7 p\.m\. fireworks/.test(nye.answer_short), slug);
    // The basis line: Orlando's plans leave out ticket tax, Boston's skate rental after Dec 25; Chicago's count on booking ahead, with rental skates while a skating day is left (to Dec 28).
    const basis = { "las-vegas": "Estimated ticket totals for 4; food, parking extra. Plan on a car.", "san-antonio": "Estimated ticket totals for 4; any tax, food, transport extra.", orlando: "Estimated ticket totals for 4; any tax, food, transport extra.", boston: "Estimated ticket totals for 4; food, transport, skate rental extra. Plan on a car most days.", chicago: "Estimated ticket totals for 4, booked ahead, skate rental included; food, transport extra." };
    assert.ok(answerBox(slug, "2026-12-27").includes(`${(basis[slug] ?? "Estimated ticket totals for 4; food, transport extra.").replace("for 4", "for 4 (kids 4 and 8)")}</small>`), slug);
    for (const day of ["2026-12-20", "2026-12-25", "2026-12-26", "2026-12-31", "2027-01-02"]) {
      const html = holidayCityPage(slug, data, day), box = answerBox(slug, day);
      for (const x of dateRows(slug, day)) {
        assert.match(html, new RegExp(`<h[23] id="${x.id}"`), `${slug} ${day} ${x.id}`);
        assert.ok(x.text && !/undefined|in tickets|\{/.test(x.text), `${slug} ${day} ${x.id}: ${x.text}`);
      }
      assert.doesNotMatch(box, /Day-by-day plan|places to eat|New Year&#39;s Eve:|&amp;#/, `${slug} ${day}`);
      assert.equal(/The Dec 25 meal includes tax and tip/.test(box), day <= "2026-12-25", `${slug} ${day}`);
      assert.ok((box.match(/<li>/g) ?? []).length <= 4, `${slug} ${day}: at most 4 bullets`);
    }
  }
  // Jan 3 in Chicago is the one price bought on the day, so the booked-ahead basis is gone by then.
  assert.doesNotMatch(answerBox("chicago", "2027-01-03"), /booked ahead/);
  assert.match(answerBox("chicago", "2027-01-03"), /\$80<\/strong>, zoo lights, bought today/);
  assert.match(answerBox("chicago", "2026-12-28"), /skate rental included/);
  assert.doesNotMatch(answerBox("chicago", "2026-12-29"), /skate rental/);
  // Conditions a short row must keep: Gatorland hasn't confirmed Christmas Day; Boston's free days still charge for skates.
  for (const day of ["2026-12-20", "2026-12-25"]) assert.match(answerBox("orlando", day), /Gatorland \(call first\)/, day);
  assert.match(answerBox("boston", "2026-12-20"), /3&nbsp;days free to enter/);
  assert.match(answerBox("boston", "2026-12-20"), /After Dec 25, skate rental is extra/);
  // "From" stays outside the no-break price, which would overflow a 320 px phone.
  assert.match(answerBox("chicago", "2026-12-20"), /<dd>From <strong class="holiday-nowrap">≈(?:\s|&nbsp;)\$226/);
  // Outing cards use the same class for their When line, so the box's rules stay scoped to it.
  for (const line of readFileSync(new URL("../site/styles.css", import.meta.url), "utf8").split("\n")) if (/\.holiday-dates/.test(line) && /\{/.test(line)) assert.match(line, /#holiday-answer/, line);
  const bad = structuredClone(data);
  delete bad.cities["san-diego"].new_years.answer_short;
  assert.throws(() => holidayCityPage("san-diego", bad, "2026-12-20"), /answer_dates needs/);
});

// Cities with a Dec 21 to 23 plan (persona P2, 12-20): all 8.
const PRE_PLANS = ["new-york-city", "washington-dc", "san-diego", "orlando", "boston", "san-antonio", "chicago", "las-vegas"];
const JAN_PLANS = ["new-york-city", "washington-dc", "san-diego", "orlando", "boston", "chicago", "las-vegas", "san-antonio"];

test("All 8 cities: one answer-box line links each day plan with its price; every figure is the plan's own that day, and it leaves with the plan (Dec 19)", () => {
  const money = (text) => text.match(/≈ \$[\d,]+(?: to \$[\d,]+)? for 4/)?.[0];
  for (const slug of Object.keys(data.cities)) for (let d = 19; d <= 31; d += 1) {
    const day = `2026-12-${d}`, html = holidayCityPage(slug, data, day).replaceAll("\u00a0", " ").replaceAll("&nbsp;", " "), line = planLine(slug, day);
    const on = [["Dec 21 to 23", "dec-21-to-23", d <= 23 && PRE_PLANS.includes(slug)], ["Dec 24 and 25", "dec-24-and-25", d <= 24], ["Christmas Day", "christmas-day", d === 25], ["Dec 26 to 30", "dec-26-to-30", d <= 30], ["Jan 1 to 3", "jan-1-to-3", JAN_PLANS.includes(slug)]].filter((x) => x[2]);
    assert.equal(line !== "", on.length > 0, `${slug} ${day}`);
    if (!on.length) continue;
    const bits = line.replace(/^Day-by-day plans?: /, "").split("; ");
    assert.equal(bits.length, on.length, `${slug} ${day}: ${line}`);
    assert.doesNotMatch(line, /undefined|\{|check live|, $/, `${slug} ${day}`);
    on.forEach(([label, id], i) => {
      assert.ok(bits[i].startsWith(`${label}, `), `${slug} ${day}: ${bits[i]}`);
      assert.match(html, new RegExp(`<section id="holiday-answer"[\\s\\S]*?<a href="#${id}">${label}</a>`), `${slug} ${day}`);
      const why = html.match(new RegExp(`<h3 id="${id}">[^\\n]*?</h3><p>(.*?)</p>`))[1].replace(/<[^>]+>/g, "");
      // Boston's Christmas Day figure is a lunch, not tickets, so its line names no price.
      if (!(slug === "boston" && id === "christmas-day")) assert.equal(money(bits[i]), money(why), `${slug} ${day} ${id}`);
    });
  }
  const bad = structuredClone(data);
  bad.cities.boston.picks.find((p) => p.label === "Dec 26 to 30").bullet.pop();
  assert.throws(() => holidayCityPage("boston", bad, "2026-12-20"), /bullet needs lines/);
});

test("All 8 cities, Dec 26 to 30: timed stops per day (Dec 19), wide rows follow the days left, a step line needs an ISO until", () => {
  const sizes = (slug, day) => [...holidayCityPage(slug, data, day).match(/<h3 id="dec-26-to-30">[^\n]*?<\/ul>/)[0].matchAll(/<li(?: class="holiday-plan-(full|half)")?><strong class="holiday-plan-label">(Sat|Sun|Mon|Tue|Wed), Dec/g)].map((m) => m[1] ?? "third").join(" ");
  for (const slug of Object.keys(data.cities)) {
    const days = data.cities[slug].picks.find((p) => p.label === "Dec 26 to 30").lines.filter((x) => x.until);
    assert.deepEqual(days.map((x) => [x.label.slice(-2), x.until.slice(-2)]), [26, 27, 28, 29, 30].map((d) => [String(d), String(d)]), slug);
    for (const x of days) assert.ok(x.steps.length >= 2, `${slug} ${x.label}`);
    assert.equal(sizes(slug, "2026-12-26"), "third third third half half", slug);
    assert.equal(sizes(slug, "2026-12-27"), "half half half half", slug);
    assert.equal(sizes(slug, "2026-12-28"), "third third third", slug);
    assert.equal(sizes(slug, "2026-12-29"), "half half", slug);
    assert.equal(sizes(slug, "2026-12-30"), "full", slug);
  }
  // Closed days: Wonderplace shuts Mondays and Tuesdays, the Met on Wednesdays, the Building Museum on Tuesdays and Wednesdays.
  const dc = data.cities["washington-dc"].picks.find((p) => p.label === "Dec 26 to 30").lines;
  for (const x of dc.filter((l) => /^(Mon|Tue)/.test(l.label))) assert.doesNotMatch(JSON.stringify(x), /Wonderplace/);
  const ny = data.cities["new-york-city"].picks.find((p) => p.label === "Dec 26 to 30").lines;
  assert.doesNotMatch(JSON.stringify(ny.find((l) => /^Wed/.test(l.label))), /met-christmas-tree/);
  // Boston: the penguin carving is Tuesday only, La Salette's rides run Friday to Sunday, and the kids-free Winterlights price never sits on a day before Dec 28.
  const bos = data.cities.boston.picks.find((p) => p.label === "Dec 26 to 30").lines.filter((x) => x.until);
  for (const x of bos) {
    assert.equal(/ice carving/.test(JSON.stringify(x)), /^Tue/.test(x.label), x.label);
    assert.equal(/carousel and hayride/.test(JSON.stringify(x)), /^Sun/.test(x.label), x.label);
    if (x.until < "2026-12-28") assert.doesNotMatch(JSON.stringify(x), /winterlights/i, x.label);
  }
  // Chicago: the conservatory shuts on Tuesdays and its nature play is back on Wednesday. Orlando: the sing-along is Sunday, and the swan boats skip Mondays.
  const chi = data.cities.chicago.picks.find((p) => p.label === "Dec 26 to 30").lines.filter((x) => x.until);
  for (const x of chi) assert.equal(/garfield/.test(JSON.stringify(x)), /^Wed/.test(x.label), x.label);
  const orl = data.cities.orlando.picks.find((p) => p.label === "Dec 26 to 30").lines.filter((x) => x.until);
  for (const x of orl) {
    assert.equal(/sing-along/.test(JSON.stringify(x)), /^Sun/.test(x.label), x.label);
    assert.equal(/Swan boats/.test(JSON.stringify(x)), /^Wed/.test(x.label), x.label);
  }
  // Las Vegas: Springs Preserve shuts Tuesday and Wednesday. San Antonio: The DoSeum shuts Tuesday.
  for (const x of data.cities["las-vegas"].picks.find((p) => p.label === "Dec 26 to 30").lines.filter((l) => l.until)) assert.equal(/springs-preserve/.test(JSON.stringify(x)), /^Sun/.test(x.label), x.label);
  for (const x of data.cities["san-antonio"].picks.find((p) => p.label === "Dec 26 to 30").lines.filter((l) => l.until)) assert.equal(/doseum/.test(JSON.stringify(x)), /^Mon/.test(x.label), x.label);
  const bad = structuredClone(data);
  bad.cities["san-diego"].picks.find((p) => p.label === "Dec 26 to 30").lines[0].until = "Dec 26";
  assert.throws(() => holidayCityPage("san-diego", bad, "2026-12-20"), /until goes on a line with steps/);
});

test("All 8 cities, Jan 1 to 3 (Dec 20): the total follows the cards, closed places never sit on Jan 1, each day leaves on time", () => {
  const plan = (slug, day) => (holidayCityPage(slug, data, day).match(/<h3 id="jan-1-to-3">[^\n]*/)?.[0] ?? "").replaceAll("\u00a0", " ").replaceAll("&nbsp;", " ");
  const text = (slug, day) => plan(slug, day).replace(/<[^>]+>/g, " ").replace(/\s+/g, " ");
  const lead = (slug, day) => plan(slug, day).match(/<p>(.*?)<\/p>/)[1];
  // A card's price on Jan 2: a later price step counts (Winterlights: kids free, adults $32).
  const cost = (slug, id) => stepped(data.cities[slug].events.find((ev) => ev.id === id), "2027-01-02").cost_low;
  const ccm = data.cities.chicago.events.find((ev) => ev.id === "ccm-winter-weeks"); // visitors pay the higher price; the plan names the Illinois saving
  assert.match(lead("chicago", "2027-01-01"), new RegExp(`or \\$${ccm.cost_high - ccm.cost_low} less with Illinois ID`));
  const extra = { chicago: [ccm.cost_high - ccm.cost_low, 0, 0] };
  const totals = { "las-vegas": [["natural-history-museum", "ethel-m-cactus-garden", "springs-preserve-kids-free"], ["springs-preserve-kids-free"], ["springs-preserve-kids-free"]], "san-antonio": [["river-boat", "zoo-lights"], ["zoo-lights"], []], orlando: [["leu-by-day", "crayola-christmas"], ["crayola-christmas"], []], boston: [["greenway-ferris-wheel", "winterlights-bradley"], ["greenway-ferris-wheel", "winterlights-bradley"], []], chicago: [["ccm-winter-weeks", "garfield-winter-show", "zoolights"], ["garfield-winter-show", "zoolights"], ["zoolights"]], "new-york-city": [["amnh-origami-tree", "met-christmas-tree"], ["met-christmas-tree"], ["met-christmas-tree"]], "washington-dc": [["zoolights"], ["zoolights"], ["zoolights"]], "san-diego": [["swiss-winter-village", "jungle-bells"], ["swiss-winter-village", "jungle-bells"], ["swiss-winter-village"]] };
  for (const slug of JAN_PLANS) {
    ["2027-01-01", "2027-01-02", "2027-01-03"].forEach((day, i) => {
      // Chicago on Jan 3: a family reading that day pays ZooLights' same-day price, $20 each, not the bought-ahead one.
      const sum = slug === "chicago" && i === 2 ? 4 * 20 : totals[slug][i].reduce((n, id) => n + cost(slug, id), extra[slug]?.[i] ?? 0);
      assert.match(lead(slug, day), sum ? new RegExp(`≈ \\$${sum}\\b`) : /^A free last day\. (?!.*\$)/, `${slug} ${day}`);
      assert.match(planLine(slug, day), sum ? new RegExp(`^Day-by-day plan: Jan 1 to 3, (?:[Ff]rom )?≈ \\$${sum}\\b`) : /^Day-by-day plan: Jan 1 to 3, [Ff]ree today(?:\. |$)/, `${slug} ${day}`);
      const left = [...plan(slug, day).matchAll(/holiday-plan-label">(Fri|Sat|Sun), Jan (\d)/g)].map((m) => Number(m[2]));
      assert.deepEqual(left, [1, 2, 3].slice(i), `${slug} ${day}`);
      assert.doesNotMatch(text(slug, day), /check live|undefined|\{/, `${slug} ${day}`);
      for (const [, id] of plan(slug, day).matchAll(/href="#([a-z0-9-]+)"/g)) assert.match(holidayCityPage(slug, data, day), new RegExp(`id="${id}"`), `${slug} ${day} ${id}`);
    });
    assert.equal(plan(slug, "2027-01-04"), "", slug);
    assert.doesNotMatch(text(slug, "2027-01-02"), /New Year(?:'|&#39;)s Day|Friday is free/, slug);
    // A place whose card says it closes on Jan 1 is never one of Friday's stops.
    const friday = JSON.stringify(data.cities[slug].picks.find((p) => p.label === "Jan 1 to 3").lines[0]);
    for (const ev of data.cities[slug].events) if (/closed[^.]*(?:Jan 1\b|New Year's Day)/i.test(JSON.stringify(ev.dates).replaceAll("\u00a0", " "))) assert.doesNotMatch(friday, new RegExp(`link:${ev.id}\\|`), ev.id);
  }
  for (const id of ["met-christmas-tree", "mcny-gingerbread", "grand-central-train-show"]) assert.match(JSON.stringify(data.cities["new-york-city"].events.find((ev) => ev.id === id).dates).replaceAll("\u00a0", " "), /Jan 1\b|New Year's Day/, id);
  assert.match(text("new-york-city", "2026-12-20"), /Closed New Year(?:'|&#39;)s Day the Met|Closed New Year(?:'|&#39;)s Day The Met/);
  // Read for this plan: Boston's closed museums, Chicago's 21+ night, and the upper end of Chicago's range.
  assert.match(text("boston", "2026-12-20"), /Closed New Year(?:'|&#39;)s Day The Museum of Fine Arts , the Gardner Museum/);
  assert.match(text("chicago", "2026-12-20"), /Art Institute is closed, and Lightscape is for ages 21 and up/);
  // Las Vegas: the museum's late opening and the garden's early close on Friday. San Antonio: the Witte, missions and garden shut; the zoo's price is a range.
  assert.match(text("las-vegas", "2027-01-01"), /opens late that day, at 11 a\.m\.[\s\S]*closes early, at 8/);
  assert.match(text("las-vegas", "2026-12-20"), /Closed New Year(?:'|&#39;)s Day DISCOVERY/);
  assert.match(text("san-antonio", "2026-12-20"), /Closed New Year(?:'|&#39;)s Day The Witte Museum , the missions, the Botanical Garden/i);
  assert.match(lead("san-antonio", "2027-01-01"), /to \$219 for 4/);
  assert.match(lead("san-antonio", "2027-01-02"), /to \$142 for 4/);
  const zoo = data.cities.chicago.events.find((ev) => ev.id === "zoolights");
  assert.match(lead("chicago", "2027-01-01"), new RegExp(`to \\$${ccm.cost_high + cost("chicago", "garfield-winter-show") + zoo.cost_high} for 4`));
  assert.match(lead("chicago", "2027-01-02"), new RegExp(`to \\$${cost("chicago", "garfield-winter-show") + zoo.cost_high} for 4`));
});

test("DC, Dec 26 to 30 (read Dec 18): one line per day, seven new outings add up, plan links hold, each leaves on time", () => {
  const ev = Object.fromEntries(data.cities["washington-dc"].events.map((x) => [x.id, x]));
  const page = (day) => holidayCityPage("washington-dc", data, day).replaceAll("\u00a0", " ").replaceAll("&nbsp;", " ");
  const card = (id, day) => page(day).match(new RegExp(`<article id="${id}"[\\s\\S]*?</article>`))?.[0] ?? "";
  // The 4-year-old is free at Garden of Lights, so three tickets.
  assert.deepEqual([ev["garden-of-lights"].cost_low, ev["garden-of-lights"].cost_high], [3 * 13.99, 3 * 16.99].map(Math.round));
  assert.equal(ev["puppet-nutcracker"].cost_low, 4 * 18);
  assert.equal(ev["grinch-imagination"].cost_low, 4 * 16);
  assert.equal(ev["grinch-imagination"].cost_from, true);
  const mix = Math.round(3 * 13.99) + ev.zoolights.cost_low; // Mon lights + Wed ZooLights; the other days are free
  const plan = (day) => page(day).match(/<h3 id="dec-26-to-30">[^\n]*?<\/ul>/)[0].replace(/<strong class="holiday-nowrap">([^<]*)<\/strong>/g, "$1");
  const days = { Sat: 26, Sun: 27, Mon: 28, Tue: 29, Wed: 30 };
  for (let d = 18; d <= 30; d += 1) {
    const day = `2026-12-${d}`, html = page(day), p = plan(day);
    for (const [, id] of p.matchAll(/href="#([^"]+)"/g)) assert.ok(html.includes(`<article id="${id}"`), `${day}: ${id}`);
    for (const [label, last] of Object.entries(days)) assert.equal(p.includes(`>${label}, Dec ${last}</strong>`), d <= last, `${day} ${label}`);
    assert.ok(p.includes(`≈ $${d <= 28 ? mix : ev.zoolights.cost_low} for 4 in tickets`), day);
    assert.doesNotMatch(p, /<\/strong> <\/li>|undefined|\{/, day);
  }
  for (const [id, last, gone] of [["loc-family-day", "2026-12-26", "2026-12-27"], ["open-studio", "2027-01-03", "2027-01-04"], ["dc-temple-lights", "2027-01-01", "2027-01-02"], ["light-yards", "2027-01-01", "2027-01-02"], ["garden-of-lights", "2027-01-03", "2027-01-04"], ["puppet-nutcracker", "2026-12-31", "2027-01-01"], ["grinch-imagination", "2027-01-03", "2027-01-04"]]) {
    assert.notEqual(card(id, last), "", `${id} ${last}`);
    assert.equal(card(id, gone), "", `${id} ${gone}`);
  }
  assert.doesNotMatch(card("open-studio", "2026-12-27"), /Dec 2[56]/);
  assert.doesNotMatch(card("dc-temple-lights", "2026-12-28"), /Dec 27/);
  assert.match(plan("2026-12-18"), /10:30 a\.m\.:<\/strong>[^\n]*?until 3:30 p\.m\., per two local guides/); // the official page did not open
  assert.match(card("loc-family-day", "2026-12-18"), /3:30 p\.m\., per two local guides/);
  assert.ok(ev.zoolights.extra.includes("Parking $30 ahead or $40 that day")); // the plan repeats it
  assert.doesNotMatch(page("2026-12-31"), /(?:<strong>|Plans for )Dec 26 to 30/);
  assert.match(page("2027-01-01"), /the art tables are closed Jan 1/);
  const xmas = page("2026-12-19").match(/<section[^>]*holiday-xmas-title[\s\S]*?<\/section>/)[0].split("<h3>");
  assert.match(xmas[1], /#open-studio">[^\n]*?10 a\.m\. to 5 p\.m\.[\s\S]*Not on:[^\n]*#garden-of-lights/);
  assert.match(xmas[2], /Not on:[^\n]*#open-studio[^\n]*#garden-of-lights[\s\S]*No holiday hours posted:[^\n]*#puppet-nutcracker/);
  assert.match(page("2026-12-18"), /Federal offices close Dec 24 this year by presidential order/);
});

test("A day plan is its own full-width block: never inside a list item, linked from the answer box, first once no dated pick precedes it, prices bold", () => {
  for (const slug of ["washington-dc", "boston", "san-diego", "orlando", "san-antonio", "las-vegas", "new-york-city"]) {
    const page = (d) => holidayCityPage(slug, data, d);
    for (const d of ["2026-12-19", "2026-12-22", "2026-12-26", "2026-12-30"]) {
      const html = page(d), section = html.match(/<h2 id="holiday-pick-title">[\s\S]*?<\/section>/)[0];
      assert.equal(section.split('<div class="holiday-plan">').length, (JAN_PLANS.includes(slug) ? 3 : 2) + (PRE_PLANS.includes(slug) && d <= "2026-12-23" ? 1 : 0), `${slug} ${d}`);
      assert.doesNotMatch(section, /<li>(?:(?!<\/li>)[\s\S])*<ul/, `${slug} ${d}: no nested list`);
      assert.match(html, /id="holiday-answer"[\s\S]*?<a href="#dec-26-to-30">[\s\S]*?<\/section>/, `${slug} ${d}`);
      const first = d >= "2026-12-26" || (d === "2026-12-22" && ["washington-dc", "boston", "san-diego", "orlando", "san-antonio", "las-vegas", "new-york-city"].includes(slug));
      assert.equal(section.indexOf('class="holiday-plan"') < section.indexOf('class="holiday-picks"'), first, `${slug} ${d}: order`);
      const block = section.match(/<div class="holiday-plan">[^\n]*/)[0];
      assert.match(block, /<strong class="holiday-nowrap">(?:from\s)?≈/i);
      assert.doesNotMatch(block, /href="[^"]*</, `${slug} ${d}: no markup inside a link address`);
      assert.doesNotMatch(block.replace(/<strong[^>]*>[^<]*<\/strong>/g, ""), /≈\s\$[\d,]+(?: to \$[\d,]+)? for 4/, `${slug} ${d}: every price for 4 is bold`);
    }
    assert.doesNotMatch(page("2026-12-31"), /#dec-26-to-30/, slug);
    assert.equal(page("2026-12-31").includes('class="holiday-plan"'), JAN_PLANS.includes(slug), slug);
    assert.doesNotMatch(page("2027-01-04"), /holiday-plan"|#jan-1-to-3/, slug);
  }
});

test("Chicago, Dec 26 to 30 (read Dec 19): one line per day, the total follows the cards, rink prices by day, each leaves on time", () => {
  const ev = Object.fromEntries(data.cities.chicago.events.map((x) => [x.id, x]));
  const page = (day) => holidayCityPage("chicago", data, day).replaceAll("\u00a0", " ").replaceAll("&nbsp;", " ");
  const card = (id, day) => page(day).match(new RegExp(`<article id="${id}"[\\s\\S]*?</article>`))?.[0] ?? "";
  // Rental skates for 4 plus the $1 order fee: $18 Mon to Thu, $22 Fri to Sun and holidays.
  assert.deepEqual([ev["mccormick-rink"].cost_low, ev["mccormick-rink"].cost_high], [4 * 18 + 1, 4 * 22 + 1]);
  assert.equal(ev["garfield-winter-show"].cost_low, ev["garfield-winter-show"].cost_high);
  // Visitors pay the museum's higher price (the lower one needs Illinois ID, said beside the total), and Monday may count as a holiday.
  // Sat museum, Sun ZooLights, Mon rentals, Wed conservatory; Tuesday is free. Each day's figure leaves the total with its day.
  const total = (d, k) => (d <= 26 ? ev["ccm-winter-weeks"].cost_high : 0) + (d <= 27 ? ev.zoolights[k] : 0) + (d <= 28 ? ev["mccormick-rink"][k] : 0) + ev["garfield-winter-show"][k];
  const plan = (day) => page(day).match(/<h3 id="dec-26-to-30">[^\n]*?<\/ul>/)[0].replace(/<strong class="holiday-nowrap">([^<]*)<\/strong>/g, "$1");
  for (let d = 19; d <= 30; d += 1) {
    const day = `2026-12-${d}`, html = page(day), p = plan(day), [lo, hi] = [total(d, "cost_low"), total(d, "cost_high")];
    for (const [, id] of p.matchAll(/href="#([^"]+)"/g)) assert.ok(html.includes(`<article id="${id}"`), `${day}: ${id}`);
    for (const [label, last] of Object.entries({ Sat: 26, Sun: 27, Mon: 28, Tue: 29, Wed: 30 })) assert.equal(p.includes(`>${label}, Dec ${last}</strong>`), d <= last, `${day} ${label}`);
    assert.ok(p.includes(`from ≈ $${lo}${hi > lo ? ` to $${hi}` : ""} for 4 in tickets`), `${day}: ${lo} to ${hi}`);
    assert.doesNotMatch(p, /<\/strong> <\/li>|undefined|\{/, day);
  }
  const [museum, rink, fest] = [ev["ccm-winter-weeks"], ev["mccormick-rink"], ev["winter-wonderfest"]];
  for (const text of [`$${museum.cost_high - museum.cost_low} less with Illinois ID`, `≈ $${museum.cost_high} for 4, or ≈ $${museum.cost_low} for 4 with Illinois ID`, `≈ $${rink.cost_low} for 4 with rental skates, or ≈ $${rink.cost_high} for 4 if holiday prices apply`, `≈ $${fest.cost_high} for 4 on the day or ≈ $${fest.cost_low} for 4 booked 48 hours ahead`]) assert.ok(plan("2026-12-19").includes(text), text);
  assert.match(card("zoolights", "2026-12-27"), /first half hour free, then \$35 to \$45 a day/); // the Sunday plan repeats it
  assert.match(card("mccormick-rink", "2026-12-19"), /Free Mon to Thu, own skates[\s\S]*\$5 each Fri to Sun and holidays[\s\S]*at the 11 a\.m\. session on any day/);
  for (const [id, last, gone] of [["art-on-the-mart", "2026-12-27", "2026-12-28"], ["dusable-kwanzaa", "2026-12-29", "2026-12-30"], ["obama-holidays", "2026-12-31", "2027-01-01"], ["mccormick-rink", "2027-01-31", "2027-02-01"]]) {
    assert.notEqual(card(id, last), "", `${id} ${last}`);
    assert.equal(card(id, gone), "", `${id} ${gone}`);
  }
  assert.doesNotMatch(page("2026-12-28"), /last night tonight|today, per the Sun-Times/);
});

test("San Antonio, Dec 26 to 30 (read Dec 19): one line per day, the total follows the cards, no children's museum on its closed Tuesday, each card leaves on time", () => {
  const ev = Object.fromEntries(data.cities["san-antonio"].events.map((x) => [x.id, x]));
  const page = (day) => holidayCityPage("san-antonio", data, day).replaceAll("\u00a0", " ").replaceAll("&nbsp;", " ");
  const card = (id, day) => page(day).match(new RegExp(`<article id="${id}"[\\s\\S]*?</article>`))?.[0] ?? "";
  assert.equal(ev["doseum-break"].cost_low, 4 * 18);
  // Sat zoo, Sun rink, Mon museum, Wed boat; Tuesday is free. Each day's figure leaves the total with its day.
  const total = (d, k) => (d <= 26 ? ev["zoo-lights"][k] : 0) + (d <= 27 ? ev["pearl-ice-rink"][k] : 0) + (d <= 28 ? ev["doseum-break"][k] : 0) + ev["river-boat"][k];
  const plan = (day) => page(day).match(/<h3 id="dec-26-to-30">[^\n]*?<\/ul>/)[0].replace(/<strong class="holiday-nowrap">([^<]*)<\/strong>/g, "$1");
  for (let d = 19; d <= 30; d += 1) {
    const day = `2026-12-${d}`, html = page(day), p = plan(day), [lo, hi] = [total(d, "cost_low"), total(d, "cost_high")];
    for (const [, id] of p.matchAll(/href="#([^"]+)"/g)) assert.ok(html.includes(`<article id="${id}"`), `${day}: ${id}`);
    for (const [label, last] of Object.entries({ Sat: 26, Sun: 27, Mon: 28, Tue: 29, Wed: 30 })) assert.equal(p.includes(`>${label}, Dec ${last}</strong>`), d <= last, `${day} ${label}`);
    assert.ok(p.includes(`≈ $${lo}${hi > lo ? ` to $${hi}` : ""} for 4 in tickets`), `${day}: ${lo} to ${hi}`);
    assert.doesNotMatch(p, /<\/strong> <\/li>|undefined|\{|check live for prices/, day);
    assert.equal(/Frozen/.test(p), d <= 26, `${day}: the Dec 26 film`);
    assert.equal(/Witte/.test(p), d <= 29, `${day}: the Tuesday museum`);
  }
  assert.match(plan("2026-12-19"), /any day but Tuesday \(Sunday from noon\)\. On Tuesday, pick the Witte/);
  assert.match(plan("2026-12-19"), /<a href="https:\/\/www\.wittemuseum\.org\/plan-your-visit\/">The Witte Museum<\/a>[^\n]*<a href="https:\/\/www\.thealamo\.org\/faqs">The Alamo<\/a>/);
  assert.match(plan("2026-12-19"), /Tue, Dec 29<\/strong>[^\n]*?<a href="#missions-break">[^\n]*?, free, about 45 minutes\.[^\n]*?not in our total/); // the optional museum's price is not the day's
  for (const bad of ["{url:http://a.com|x}", "{url:https://a.com}", "{url:https://a.com/\"|x}"]) {
    const copy = structuredClone(data.cities["san-antonio"]);
    copy.picks[0].why = bad;
    assert.ok(validateHolidayCity(copy).some((x) => /token is misspelled/.test(x)), bad);
  }
  assert.doesNotMatch(card("alamo-bowl-fans", "2026-12-28"), /Rally|Arneson|Dec 27/);
  for (const [id, last, gone] of [["alamo-bowl-fans", "2026-12-29", "2026-12-30"], ["doseum-break", "2026-12-30", "2026-12-31"], ["missions-break", "2027-01-03", "2027-01-04"]]) {
    assert.notEqual(card(id, last), "", `${id} ${last}`);
    assert.equal(card(id, gone), "", `${id} ${gone}`);
  }
});

test("Las Vegas, Dec 26 to 30 (read Dec 19): one line per day, the total follows the cards, kids free at Springs Preserve, each leaves on time", () => {
  const ev = Object.fromEntries(data.cities["las-vegas"].events.map((x) => [x.id, x]));
  const page = (day) => holidayCityPage("las-vegas", data, day).replaceAll("\u00a0", " ").replaceAll("&nbsp;", " ");
  const card = (id, day) => page(day).match(new RegExp(`<article id="${id}"[\\s\\S]*?</article>`))?.[0] ?? "";
  const sp = ev["springs-preserve-kids-free"];
  assert.equal(sp.cost_low, Math.round(2 * 18.95)); // both kids free with two paying adults
  assert.ok(sp.cost_priced.replaceAll("\u00a0", " ").includes(`≈ $${Math.round(2 * 18.95 + 2 * 10.95)}`));
  assert.match(sp.cost_priced, /only at the ticket window/);
  const paid = { 26: "natural-history-museum", 27: "springs-preserve-kids-free", 29: "discovery-holidays", 30: "ethel-m-cactus-garden" };
  const plan = (day) => page(day).match(/<h3 id="dec-26-to-30">[^\n]*?<\/ul>/)[0].replace(/<strong class="holiday-nowrap">([^<]*)<\/strong>/g, "$1");
  const days = { Sat: 26, Sun: 27, Mon: 28, Tue: 29, Wed: 30 };
  for (let d = 19; d <= 30; d += 1) {
    const day = `2026-12-${d}`, html = page(day), p = plan(day);
    const left = Object.entries(paid).filter(([on]) => d <= Number(on)).reduce((n, [, id]) => n + ev[id].cost_low, 0);
    assert.ok(p.includes(`≈ $${left} for 4 in tickets`), `${day}: ${left}`);
    for (const [, id] of p.matchAll(/href="#([^"]+)"/g)) assert.ok(html.includes(`<article id="${id}"`), `${day}: ${id}`);
    for (const [label, last] of Object.entries(days)) assert.equal(p.includes(`>${label}, Dec ${last}</strong>`), d <= last, `${day} ${label}`);
    assert.doesNotMatch(p, /<\/strong> <\/li>|undefined|\{/, day);
  }
  for (const [id, last, gone] of [["kwanzaa-theatre", "2026-12-26", "2026-12-27"], ["springs-preserve-kids-free", "2027-01-03", "2027-01-04"]]) {
    assert.notEqual(card(id, last), "", id);
    assert.equal(card(id, gone), "", id);
  }
  assert.doesNotMatch(card("springs-preserve-kids-free", "2026-12-28"), /Wildlife Warriors|Christmas Day/);
  // The news line carries the opening days every day it shows (integrity P2: it read as open on closed days).
  for (const day of ["2026-12-19", "2026-12-25", "2026-12-29"]) assert.match(page(day), /Kids free at Springs Preserve<\/a>: open Thu to Mon/, day);
  assert.match(page("2026-12-25"), /open Thu to Mon, closed Dec 25/);
  const xmas = page("2026-12-19").match(/<section[^>]*holiday-xmas-title[\s\S]*?<\/section>/)[0].split("<h3>Christmas Day");
  assert.match(xmas[0], /#springs-preserve-kids-free">[^<]*<\/a><\/span> <strong class="holiday-day-cost">≈ \$38<\/strong> <span class="holiday-day-when">9 a\.m\. to 4 p\.m\./);
  assert.match(xmas[1], /Not on:[^\n]*#springs-preserve-kids-free/);
  assert.doesNotMatch(page("2026-12-19").match(/<section[^>]*holiday-xmas-title[\s\S]*?<\/section>/)[0], /kwanzaa/i);
});

test("New York's long holiday lists split free from paid, keep every outing and lose no fact; the table uses short names and places (Dec 19)", async () => {
  const { validateChristmasDays } = await import("./page-generation/holiday-city-page.mjs");
  const data = holidayCitiesData();
  const city = data.cities["new-york-city"], ev = Object.fromEntries(city.events.map((x) => [x.id, x]));
  const plain = (d) => holidayCityPage("new-york-city", data, d).replaceAll("\u00a0", " ").replaceAll("&nbsp;", " ").replaceAll("&#39;", "'");
  const section = (d) => plain(d).match(/<section[^>]*holiday-xmas-title[\s\S]*?<\/section>/)[0];
  for (const d of ["2026-12-19", "2026-12-21", "2026-12-24", "2026-12-25"]) {
    const cards = section(d).split("<h3>").slice(1);
    assert.equal(cards.length, d === "2026-12-25" ? 1 : 2, d);
    assert.equal(section(d).match(/<div\b/g).length, section(d).match(/<\/div>/g).length);
    for (const card of cards) {
      const eve = card.startsWith("Christmas Eve");
      const [free, paid] = card.split("Not on:")[0].split("<h4>Tickets for 4, lowest first</h4>");
      const ids = (html) => [...html.matchAll(/<li><span><a href="#([^"]+)"/g)].map((m) => m[1]);
      const want = city.christmas_days.items.filter((it) => (eve ? it.dec24 && it.dec24 !== "closed" : it.dec25 === "open") && ev[it.id].end_on >= d).map((it) => it.id);
      assert.deepEqual([...ids(free), ...ids(paid)].sort(), want.sort(), `${d}: every open outing once`);
      for (const id of ids(free)) assert.ok(ev[id].free || ev[id].free_with || /^Free|^No ticket listed$/.test(ev[id].cost_label ?? ""), `${id} is not free`);
      assert.match(free, /<h4>Free or no ticket listed<\/h4>[\s\S]*#rockefeller-tree">[^\n]*?No ticket listed\./);
      // A confirmed free outing says "Free" in its own row; "no ticket listed" never does (integrity P2).
      for (const id of ids(free)) assert.equal(new RegExp(`#${id}">[^<]*</a></span> <strong class="holiday-day-cost">Free</strong>`).test(free), Boolean(ev[id].free), `${d} ${id}`);
      // The star is explained on the card that uses it.
      assert.ok(card.indexOf("* Regular hours:") > 0 && card.indexOf("* Regular hours:") < card.indexOf("<h4>"), d);
      const lows = [...paid.matchAll(/holiday-day-cost">(?:From )?≈ \$([\d,]+)/g)].map((m) => Number(m[1].replace(",", "")));
      assert.equal(lows.length, ids(paid).length, `${d}: each paid outing shows a price`);
      assert.deepEqual(lows, [...lows].sort((a, b) => a - b));
      // The hours in the record are on the page word for word (first letter and the closing star aside).
      for (const it of city.christmas_days.items.filter((x) => want.includes(x.id))) {
        const words = (eve ? it.dec24 : it.dec25_note).replaceAll("\u00a0", " ").replace(/[.*\s]+$/, "").slice(1);
        assert.ok(card.includes(words), `${d} ${it.id}: ${words}`);
      }
      assert.doesNotMatch(card, /for 4\.?<\/strong>|undefined|\.\.|Price \(/);
    }
  }
  // Once a price read is older than 30 days the outing stays, without a figure.
  const old = structuredClone(data);
  old.cities["new-york-city"].events.find((x) => x.id === "met-christmas-tree").price_observed_on = "2026-11-01";
  assert.match(holidayCityPage("new-york-city", old, "2026-12-19"), /#met-christmas-tree">The Met tree<\/a><\/span> <span class="holiday-day-when">[^<]*Check the price live\./);
  const oldPaid = holidayCityPage("new-york-city", old, "2026-12-19").match(/Tickets for 4, lowest first[\s\S]*?<\/ul>/)[0];
  assert.match(oldPaid, /#met-christmas-tree">(?:(?!<li>)[\s\S])*<\/li><\/ul>/, "no price sorts last");
  const radio = old.cities["new-york-city"].events.find((x) => x.id === "radio-city");
  radio.sold_out = { from: radio.observed_on, note: "x" };
  assert.match(holidayCityPage("new-york-city", old, "2026-12-19"), /#radio-city">Radio City Christmas Spectacular<\/a><\/span> <strong class="holiday-day-cost">Sold out<\/strong>/);
  assert.match(section("2026-12-19"), /Free, but no holiday hours posted:<\/strong> <a href="#dyker-heights-lights">/);
  // Table rows: the short name links to the card, which keeps the full name.
  const html = plain("2026-12-19"), rows = html.split('id="holiday-table-title"')[1].split("</table>")[0];
  for (const x of city.events.filter((y) => y.table_name)) {
    assert.ok(x.table_name.length <= 38, x.id);
    if (rows.includes(`href="#${x.id}"`)) assert.ok(rows.includes(`href="#${x.id}">${x.table_name}</a>`), x.id);
  }
  assert.match(html, /<article id="mcny-gingerbread"[\s\S]*?Gingerbread NYC at the Museum of the City of New York/);
  const cd = city.christmas_days;
  assert.match(validateChristmasDays({ ...city, christmas_days: { ...cd, by_day: false } }).join(), /cost_groups is true/);
  // Opt-in: a city without cost_groups keeps its plain lists.
  for (const slug of Object.keys(data.cities)) {
    const copy = structuredClone(data);
    delete copy.cities[slug].christmas_days.cost_groups;
    delete copy.cities[slug].christmas_days.paid_fold;
    for (const it of copy.cities[slug].christmas_days.items) { delete it.dec24_pick; delete it.dec25_pick; }
    assert.match(holidayCityPage(slug, data, "2026-12-19"), /holiday-day-rows/, slug);
    assert.doesNotMatch(holidayCityPage(slug, copy, "2026-12-19"), /holiday-day-rows|holiday-days-wide/, slug);
  }
});

test("New York, Dec 24 and 25 (Dec 19): one order per day on top of the holiday lists, totals follow the cards and the dinner table, gone on time", () => {
  const slug = "new-york-city", city = data.cities[slug];
  const page = (d, from = data) => holidayCityPage(slug, from, d).replaceAll("&nbsp;", " ").replaceAll("\u00a0", " ");
  const days = (html) => html.match(/<h2 id="holiday-xmas-title">[\s\S]*?<\/section>/)?.[0] ?? "";
  const plan = (html) => days(html).match(/<div class="holiday-plan">[^\n]*/)?.[0] ?? "";
  const eve = plan(page("2026-12-24"));
  assert.match(eve, /id="dec-24-and-25">Plans for Dec 24 and 25</);
  // ≈ $40 carousel + ≈ $86 lunch with tax and tip = ≈ $126.
  assert.match(eve, /≈ \$40 for 4<\/strong> in tickets, or <strong[^>]*>≈ \$126 for 4<\/strong> with lunch/);
  for (const id of ["grand-central-train-show", "hudson-yards-lights", "st-john-divine", "rockefeller-tree", "herald-christmas-carousel", "mcny-gingerbread", "radio-city"]) assert.match(eve, new RegExp(`href="#${id}"`), id);
  // The puppets start uptown as the carousel closes, so the plan says when to leave (integrity and persona P2).
  assert.match(eve, /By 2:45 p\.m\.:<\/strong> Leave for the cathedral[^\n]*4 p\.m\.:<\/strong> Giant puppets/);
  assert.match(eve, /Regular hours are 10 a\.m\. to 5 p\.m\.; no Dec 24 hours are posted/);
  // Nothing closed on Christmas Day is in that day's plan.
  const day = plan(page("2026-12-25"));
  assert.match(day, /id="christmas-day">Plans for Christmas Day</);
  for (const it of city.christmas_days.items.filter((x) => x.dec25 !== "open")) assert.doesNotMatch(day, new RegExp(`#${it.id}"`), it.id);
  assert.doesNotMatch(day, /Thu|carousel rides|puppets|gingerbread/);
  assert.match(page("2026-12-25"), /id="holiday-answer"[\s\S]*?<a href="#christmas-day">[\s\S]*?<\/section>/);
  assert.doesNotMatch(page("2026-12-26"), /#dec-24-and-25|#christmas-day"|Plans for Christmas Day/);
  // The lunch figure follows the dinner table; a stale ticket price leaves the total.
  const dearer = structuredClone(data);
  dearer.cities[slug].christmas_dinner.tip_rate = 0.25;
  assert.doesNotMatch(plan(page("2026-12-24", dearer)), /\$126 for 4/);
  const bad = structuredClone(data);
  bad.cities[slug].picks.find((p) => p.in_days).why = "{meal:Nowhere}";
  assert.throws(() => holidayCityPage(slug, bad, "2026-12-20"), /meal token/);
  const untimed = structuredClone(data);
  untimed.cities[slug].picks.find((p) => p.in_days).lines[0].steps[0].at = "";
  assert.throws(() => holidayCityPage(slug, untimed, "2026-12-20"), /each step a time/);
  const late = structuredClone(data);
  late.cities[slug].picks.find((p) => p.in_days).until = "2026-12-27";
  assert.throws(() => holidayCityPage(slug, late, "2026-12-20"), /in_days/);
});

test("DC, Dec 24 and 25 (read Dec 19): one order per day, totals follow the cards and the dinner table, three new outings add up, gone on time", () => {
  const slug = "washington-dc", city = data.cities[slug], ev = Object.fromEntries(city.events.map((x) => [x.id, x]));
  const page = (d) => holidayCityPage(slug, data, d).replaceAll("&nbsp;", " ").replaceAll("\u00a0", " ");
  const plan = (d) => page(d).match(/<h2 id="holiday-xmas-title">[\s\S]*?<\/section>/)?.[0].match(/<div class="holiday-plan">[^\n]*/)?.[0] ?? "";
  assert.equal(ev["cjm-dec-25"].cost_low, 2 * 10 + 2 * 5);
  assert.equal(ev["mv-daytime"].cost_low, 2 * 30 + 16); // the 4-year-old is free
  assert.equal(ev["museum-of-illusions"].cost_low, Math.round(2 * 28.95 + 23.95));
  const meal = Math.round(4 * 17.99 * (1.05 * 1.1 + 0.2)), rink = ev["washington-harbour-rink"].cost_low;
  const closed25 = city.christmas_days.items.filter((x) => x.dec25 === "closed").map((x) => x.id);
  for (const d of ["2026-12-19", "2026-12-24", "2026-12-25"]) {
    const p = plan(d);
    assert.match(p, d < "2026-12-25" ? /id="dec-24-and-25">Plans for Dec 24 and 25</ : /id="christmas-day">Plans for Christmas Day</, d);
    for (const x of [rink, rink + meal, meal]) assert.ok(p.includes(`≈ $${x} for 4`), `${d} ${x}`);
    assert.doesNotMatch(p, /\{|check live for prices|undefined/, d);
    for (const [, id] of p.matchAll(/href="#([^"]+)"/g)) assert.ok(page(d).includes(`<article id="${id}"`), `${d}: ${id}`);
  }
  for (const id of closed25) assert.doesNotMatch(plan("2026-12-25"), new RegExp(`#${id}"`), id);
  assert.doesNotMatch(plan("2026-12-25"), /Thu|storytime/);
  const after = page("2026-12-26");
  assert.doesNotMatch(after, /cjm-dec-25|Plans for Christmas Day|#dec-24-and-25|open on Christmas Day, /);
  assert.match(after, /id="mv-daytime"/);
  // The ice! price was seen for Christmas Day only (integrity P2): it leaves with that day, and the answer box says so.
  assert.match(page("2026-12-25"), /\$172/);
  assert.doesNotMatch(after, /\$172|\$43 each/);
  assert.match(after, /Leaves out ice! \(no price\)/);
  // Only a guide lists the Museum of Illusions open on Christmas Day, so the plan says so.
  for (const d of ["2026-12-19", "2026-12-25"]) assert.match(plan(d), /#museum-of-illusions">[^<]*<\/a> is open per Mommy Poppins, so check first/, d);
  assert.equal(page("2027-01-01").includes('id="mv-daytime"'), false); // its hours were read for November and December
  assert.doesNotMatch(page("2027-01-04"), /id="(mv-daytime|museum-of-illusions)"/);
});

test("San Diego, Dec 24 and 25 (read Dec 19): one order per day, totals follow the cards and the dinner table, nothing closed is in the plan, gone on time", () => {
  const slug = "san-diego", city = data.cities[slug], ev = Object.fromEntries(city.events.map((x) => [x.id, x]));
  const page = (d) => holidayCityPage(slug, data, d).replaceAll("&nbsp;", " ").replaceAll("\u00a0", " ");
  const plan = (d) => page(d).match(/<h2 id="holiday-xmas-title">[\s\S]*?<\/section>/)?.[0].match(/<div class="holiday-plan">[^\n]*/)?.[0] ?? "";
  const { cost_low: low, cost_high: high } = ev["jungle-bells"];
  const burgers = Math.round((2 * 18 + 16) * 1.2775), prado = Math.round((2 * 89.95 + 2 * 19.95) * 1.2775);
  for (const d of ["2026-12-19", "2026-12-24", "2026-12-25"]) {
    const p = plan(d);
    assert.match(p, d < "2026-12-25" ? /id="dec-24-and-25">Plans for Dec 24 and 25</ : /id="christmas-day">Plans for Christmas Day</, d);
    for (const x of [`$${low} to $${high}`, `$${low + burgers} to $${high + burgers}`, `$${burgers}`, `$${prado}`, "$100", `$${2 * 28 + 15}`]) assert.ok(p.includes(`≈ ${x} for 4`), `${d} ${x}`);
    assert.doesNotMatch(p, /\{|check live for prices|undefined/, d);
    for (const [, id] of p.matchAll(/href="#([^"]+)"/g)) assert.ok(page(d).includes(`<article id="${id}"`), `${d}: ${id}`);
    assert.match(p, /The zoo posts no Christmas Day hours; KPBS radio lists 9 a\.m\. to 8 p\.m\./, d);
    assert.match(p, /opened on Christmas Day in 2024, but no holiday hours are posted this year/, d);
  }
  assert.ok(plan("2026-12-24").includes(`≈ $${Math.round(2 * 29.95 + 2 * 24.95)} for 4`)); // Fleet Science Center, read Dec 17
  // Closed or unposted on Christmas Day, so not in that day's plan.
  assert.doesNotMatch(plan("2026-12-25"), /Thu|Fleet|#old-town-lights|#swiss-winter-village|#wild-holidays|#jingle-jets/);
  const open25 = city.christmas_days.items.filter((x) => x.dec25 === "open").length;
  assert.match(page("2026-12-24"), new RegExp(`light shows; ${open25 - 1} more places`));
  assert.match(page("2026-12-24"), /\$556 at the gate\.</);
  assert.doesNotMatch(page("2026-12-24"), /Price \(/);
  const after = page("2026-12-26");
  assert.doesNotMatch(after, /Plans for (?:Dec 24 and 25|Christmas Day)|#dec-24-and-25|museums close on Christmas Day/);
  assert.match(after, /id="old-town-lights"/);
  assert.doesNotMatch(page("2027-01-04"), /id="old-town-lights"/);
});

test("Boston, Dec 24 and 25 (read Dec 19): one order per day, totals follow the guides' prices and the dinner table, nothing closed is in the plan, gone on time", () => {
  const slug = "boston", city = data.cities[slug], ev = Object.fromEntries(city.events.map((x) => [x.id, x]));
  const page = (d) => holidayCityPage(slug, data, d).replaceAll("&nbsp;", " ").replaceAll("\u00a0", " ");
  const plan = (d) => page(d).match(/<h2 id="holiday-xmas-title">[\s\S]*?<\/section>/)?.[0].match(/<div class="holiday-plan[^"]*">[^\n]*/)?.[0] ?? "";
  const skate = [2 * 10 + 2 * 15 + 2 * 10, 2 * 12 + 2 * 18 + 2 * 12], puppets = [4 * 18.5 + 3, 4 * 21.5], illusions = [2 * 24 + 19, 2 * 38 + 33], r = ([a, b]) => `≈ $${a} to $${b} for 4`; // kids under 58 inches skate free; the 4-year-old is free at the museum
  const lunch = Math.round(76 * (1.04 * 1.07 + 0.2)), fogo = Math.round(187.5 * 1.27);
  for (const [id, x] of [["frog-pond", skate], ["holiday-sing-along", puppets], ["museum-of-illusions", illusions]]) assert.ok(ev[id].outside_price.startsWith(r(x)), id);
  for (const [id, x] of [["frog-pond", skate], ["museum-of-illusions", illusions]]) for (const n of x) assert.ok(ev[id].cost_priced.replaceAll("\u00a0", " ").includes(`≈ $${n}`), id);
  for (const d of ["2026-12-19", "2026-12-24", "2026-12-25"]) {
    const p = plan(d);
    assert.match(p, d < "2026-12-25" ? /id="dec-24-and-25">Plans for Dec 24 and 25</ : /id="christmas-day">Plans for Christmas Day</, d);
    for (const x of [`≈ $${lunch} for 4`, `≈ $${fogo} for 4`, r(illusions)]) assert.ok(p.includes(x), `${d} ${x}`);
    assert.doesNotMatch(p, /\{|check live for prices|undefined|≈ \d/, d);
    for (const [, id] of p.matchAll(/href="#([^"]+)"/g)) assert.ok(page(d).includes(`<article id="${id}"`), `${d}: ${id}`);
  }
  for (const x of [skate, puppets]) assert.ok(plan("2026-12-24").includes(r(x)), String(x));
  // Dec 21: rain is forecast for Dec 24, so the rain-day museum leads while the forecast shows (Dec 23 re-read: through Dec 24 itself).
  assert.ok(planLine("boston", "2026-12-23").includes(`Dec 24 and 25, ${r(illusions)}, a museum if it rains (≈ $${skate[0]} to $${skate[1]} for skating if dry)`), planLine("boston", "2026-12-23"));
  for (const d of ["2026-12-23", "2026-12-24"]) assert.ok(planLine("boston", d).includes(`Dec 24 and 25, ${r(illusions)}, a museum if it rains`), d);
  assert.match(page("2026-12-24"), /id="holiday-answer"[\s\S]*?<dl [^>]*><div><dt><a href="#dec-24-and-25">/);
  // Closed on Christmas Day, so not in that day's plan.
  assert.doesNotMatch(plan("2026-12-25"), /Thu|#frog-pond|#enchanted-village|#snowport|#holiday-sing-along|Pageant|Kids Activity Hour/);
  // Nothing closed on Christmas Day is named in the answer box that day, in any city.
  for (const c of Object.keys(data.cities)) {
    const html = holidayCityPage(c, data, "2026-12-25"), parts = html.match(/id="holiday-answer"[\s\S]*?<\/section>/)[0].replace(/<li><strong>New Year[^\n]*/, "");
    for (const it of data.cities[c].christmas_days.items.filter((x) => x.dec25 === "closed")) assert.equal(parts.includes(`"#${it.id}"`), false, `${c} ${it.id}`);
  }
  const after = page("2026-12-26");
  assert.doesNotMatch(after, /Plans for (?:Dec 24 and 25|Christmas Day)|#dec-24-and-25|id="holiday-sing-along"/);
  assert.match(after, /id="museum-of-illusions"/);
  assert.match(after, /id="frog-pond"/);
  assert.doesNotMatch(page("2027-01-01"), /id="quincy-market-tree"/);
  assert.doesNotMatch(page("2027-01-04"), /id="(?:frog-pond|museum-of-illusions)"/);
});

test("Chicago, Dec 24 and 25 (read Dec 19): totals follow the cards and the dinner table, nothing closed is in the plan, gone on time", () => {
  const slug = "chicago", city = data.cities[slug], ev = Object.fromEntries(city.events.map((x) => [x.id, x]));
  const page = (d) => holidayCityPage(slug, data, d).replaceAll("&nbsp;", " ").replaceAll("\u00a0", " ");
  const plan = (d) => page(d).match(/<h2 id="holiday-xmas-title">[\s\S]*?<\/section>/)?.[0].match(/<div class="holiday-plan[^"]*">[^\n]*/)?.[0] ?? "";
  const museum = [4 * 25, 4 * 21], sky = 2 * 32 + 2 * 24, fogo = Math.round(182.5 * 1.3175), fireside = Math.round(45.9 * 1.3075);
  assert.deepEqual([ev["ccm-winter-weeks"].cost_high, ev["ccm-winter-weeks"].cost_low, ev["skydeck-holidays"].cost_low], [...museum, sky]);
  for (const d of ["2026-12-19", "2026-12-24", "2026-12-25"]) {
    const p = plan(d);
    assert.match(p, d < "2026-12-25" ? /id="dec-24-and-25">Plans for Dec 24 and 25</ : /id="christmas-day">Plans for Christmas Day</, d);
    for (const x of [sky, fogo, fireside, ...(d < "2026-12-25" ? museum : [])]) assert.ok(p.includes(`≈ $${x} for 4`), `${d} ${x}`);
    assert.doesNotMatch(p, /\{|check live for prices|undefined|≈ \d/, d);
    for (const [, id] of p.matchAll(/href="#([^"]+)"/g)) assert.ok(page(d).includes(`<article id="${id}"`), `${d}: ${id}`);
  }
  for (const x of [museum[0] + sky, museum[0] + sky + fogo]) assert.ok(plan("2026-12-24").includes(`from ≈ $${x} for 4`), String(x));
  assert.ok(plan("2026-12-24").includes(`($${museum[0] - museum[1]} less with Illinois ID)`));
  for (const x of [sky, sky + fogo]) assert.match(plan("2026-12-25"), new RegExp(`from ≈ \\$${x} for 4`, "i"), String(x));
  assert.ok(planLine("chicago", "2026-12-19").includes(`; Dec 24 and 25, ${`From ≈ $${museum[0] + sky} for 4`}`));
  // Closed on Christmas Day, so not in that day's plan.
  for (const it of city.christmas_days.items.filter((x) => x.dec25 === "closed" || !x.dec25)) assert.equal(plan("2026-12-25").includes(`"#${it.id}"`), false, it.id);
  assert.doesNotMatch(plan("2026-12-25"), /Thu|pageant/);
  const after = page("2026-12-26");
  assert.doesNotMatch(after, /Plans for (?:Dec 24 and 25|Christmas Day)|#dec-24-and-25|Open Christmas Day/);
  assert.match(after, /id="lincoln-park-zoo-day"/);
  assert.doesNotMatch(page("2027-01-04"), /id="lincoln-park-zoo-day"/);
  assert.doesNotMatch(page("2027-01-11"), /id="chicago-christmas-tree"/);
});

test("Orlando, Dec 24 and 25 (read Dec 19): totals follow the cards and the dinner table, nothing closed is in the plan, gone on time", () => {
  const slug = "orlando", city = data.cities[slug], ev = Object.fromEntries(city.events.map((x) => [x.id, x]));
  const page = (d) => holidayCityPage(slug, data, d).replaceAll("&nbsp;", " ").replaceAll("\u00a0", " ");
  const plan = (d) => page(d).match(/<h2 id="holiday-xmas-title">[\s\S]*?<\/section>/)?.[0].match(/<div class="holiday-plan[^"]*">[^\n]*/)?.[0] ?? "";
  const crayola = Math.round(4 * 30.99), gator = Math.round(2 * 36.99 + 2 * 26.99), plaza = Math.round(201.8 * 1.335), harry = Math.round(126 * 1.265);
  assert.deepEqual([ev["crayola-christmas"].cost_low, ev["gatorland-ho-down"].cost_low], [crayola, gator]);
  for (const d of ["2026-12-19", "2026-12-24", "2026-12-25"]) {
    const p = plan(d);
    assert.match(p, d < "2026-12-25" ? /id="dec-24-and-25">Plans for Dec 24 and 25</ : /id="christmas-day">Plans for Christmas Day</, d);
    for (const x of [gator, plaza, harry, ...(d < "2026-12-25" ? [crayola] : [])]) assert.ok(p.includes(`≈ $${x} for 4`), `${d} ${x}`);
    assert.doesNotMatch(p, /\{|check live for prices|undefined|≈ \d/, d);
    for (const [, id] of p.matchAll(/href="#([^"]+)"/g)) assert.ok(page(d).includes(`<article id="${id}"`), `${d}: ${id}`);
  }
  for (const x of [crayola + gator, crayola + gator + plaza]) assert.ok(plan("2026-12-24").includes(`≈ $${x} for 4`), String(x));
  assert.ok(plan("2026-12-25").includes(`≈ $${gator + plaza} for 4`));
  assert.ok(planLine("orlando", "2026-12-19").includes(`; Dec 24 and 25, ${`≈ $${crayola + gator} for 4`}`));
  // Closed on Christmas Day, so not in that day's plan.
  for (const it of city.christmas_days.items.filter((x) => x.dec25 === "closed" || !x.dec25)) assert.equal(plan("2026-12-25").includes(`"#${it.id}"`), false, it.id);
  assert.doesNotMatch(plan("2026-12-25"), /Thursday|Santa/);
  assert.match(page("2026-12-24"), /id="morse-christmas-eve"/);
  assert.doesNotMatch(page("2026-12-25"), /morse-christmas-eve/);
  // Two news sites give the tree stroll to Jan 3; Santa leaves the card after Dec 24.
  const springs = (d) => page(d).match(/<article id="disney-springs"[\s\S]*?<\/article>/)?.[0] ?? "";
  assert.match(springs("2026-12-24"), /Santa to Dec 24/);
  assert.match(springs("2026-12-25"), /Trees to Jan 3/);
  assert.doesNotMatch(springs("2026-12-25"), /Meet Santa|Queue requests/);
  assert.equal(springs("2027-01-04"), "");
  assert.doesNotMatch(page("2026-12-26"), /Plans for (?:Dec 24 and 25|Christmas Day)|#dec-24-and-25|Christmas Day/);
});

test("Las Vegas, Dec 24 and 25 (read Dec 19): totals follow the cards and the dinner table, nothing closed is in the plan, gone on time", () => {
  const slug = "las-vegas", city = data.cities[slug], ev = Object.fromEntries(city.events.map((x) => [x.id, x]));
  const page = (d) => holidayCityPage(slug, data, d).replaceAll("&nbsp;", " ").replaceAll("\u00a0", " ");
  const plan = (d) => page(d).match(/<h2 id="holiday-xmas-title">[\s\S]*?<\/section>/)?.[0].match(/<div class="holiday-plan[^"]*">[^\n]*/)?.[0] ?? "";
  const springs = Math.round(2 * 18.95), garden = 4 * 3, lights = [39, 44], buffet = Math.round((2 * 44 + 2 * 22) * 1.28375), rainforest = Math.round((2 * 29.99 + 2 * 19.99) * 1.28375);
  assert.deepEqual([ev["springs-preserve-kids-free"].cost_low, ev["ethel-m-cactus-garden"].cost_low, ev["glittering-lights"].cost_low, ev["glittering-lights"].cost_high], [springs, garden, ...lights]);
  const both = (x) => `≈ $${lights[0] + x} to $${lights[1] + x} for 4`;
  for (const d of ["2026-12-19", "2026-12-24", "2026-12-25"]) {
    const p = plan(d);
    assert.match(p, d < "2026-12-25" ? /id="dec-24-and-25">Plans for Dec 24 and 25</ : /id="christmas-day">Plans for Christmas Day</, d);
    for (const x of [`≈ $${buffet} for 4`, `≈ $${rainforest} for 4`, both(0)]) assert.ok(p.includes(x), `${d} ${x}`);
    assert.doesNotMatch(p, /\{|check live for prices|undefined|≈ \d/, d);
    for (const [, id] of p.matchAll(/href="#([^"]+)"/g)) assert.ok(page(d).includes(`<article id="${id}"`), `${d}: ${id}`);
  }
  for (const x of [springs + garden, springs + garden + buffet]) assert.ok(plan("2026-12-24").includes(both(x)), String(x));
  assert.ok(plan("2026-12-25").includes(both(buffet)));
  assert.ok(planLine("las-vegas", "2026-12-19").includes(`; Dec 24 and 25, ${both(springs + garden)}`));
  // Closed on Christmas Day, so not in that day's plan.
  for (const it of city.christmas_days.items.filter((x) => x.dec25 === "closed" || !x.dec25)) assert.equal(plan("2026-12-25").includes(`"#${it.id}"`), false, it.id);
  assert.doesNotMatch(plan("2026-12-25"), /Thursday|Santa/);
  // Its own pages give two opening times, so the answer box says "open by 5 p.m.", true of both, and the list names both.
  assert.doesNotMatch(page("2026-12-25"), /4:30 to 10 p\.m\. on its calendar/);
  assert.doesNotMatch(page("2026-12-25").match(/<h3 id="dec-26-to-30">[^\n]*/)[0], /from 4:30 p\.m\./);
  assert.match(page("2026-12-25"), /Glittering Lights drive-through<\/a>, open by 5 p\.m\./);
  assert.doesNotMatch(page("2026-12-26"), /Plans for (?:Dec 24 and 25|Christmas Day)|#dec-24-and-25|closes at 8:30 p\.m\./);
});

test("San Antonio, Dec 24 and 25 (read Dec 19): totals follow the cards and the dinner table, the zoo at its Christmas Day price, nothing closed is in the plan, gone on time", () => {
  const slug = "san-antonio", city = data.cities[slug], ev = Object.fromEntries(city.events.map((x) => [x.id, x]));
  const page = (d) => holidayCityPage(slug, data, d).replaceAll("&nbsp;", " ").replaceAll("\u00a0", " ");
  const plan = (d) => page(d).match(/<h2 id="holiday-xmas-title">[\s\S]*?<\/section>/)?.[0].match(/<div class="holiday-plan[^"]*">[^\n]*/)?.[0] ?? "";
  const boat = Math.round(3 * 22.19 + 10.28), zoo = 4 * 8, tower = 2 * 19.5 + 2 * 15, dean = Math.round((2 * 55 + 2 * 17) * 1.2825), rainforest = Math.round(100 * 1.2825);
  assert.deepEqual([ev["river-boat"].cost_low, ev["tower-christmas"].cost_low, ev["zoo-lights"].cost_steps[0].cost_low], [boat, tower, zoo]);
  for (const d of ["2026-12-19", "2026-12-24", "2026-12-25"]) {
    const p = plan(d);
    assert.match(p, d < "2026-12-25" ? /id="dec-24-and-25">Plans for Dec 24 and 25</ : /id="christmas-day">Plans for Christmas Day</, d);
    for (const x of [boat, zoo, tower, dean, rainforest]) assert.ok(p.includes(`≈ $${x} for 4`), `${d} ${x}`);
    assert.doesNotMatch(p, /\{|check live for prices|undefined|≈ \d/, d);
    for (const [, id] of p.matchAll(/href="#([^"]+)"/g)) assert.ok(page(d).includes(`<article id="${id}"`), `${d}: ${id}`);
  }
  for (const x of [boat + zoo, boat + zoo + dean]) assert.ok(plan("2026-12-24").includes(`≈ $${x} for 4`), String(x));
  assert.ok(plan("2026-12-24").includes(`at the zoo&#39;s price for Bexar County residents. For other visitors, tickets come to <strong class="holiday-nowrap">≈ $${boat + ev["zoo-lights"].cost_low} to $${boat + ev["zoo-lights"].cost_high} for 4`));
  // Lesser options fold under one line; the days, the rain plan and the free version stay open.
  const [openPart, folded] = plan("2026-12-24").split("<details");
  assert.match(folded, /More options[\s\S]*Cheaper meal[\s\S]*Rather skate\?[\s\S]*Staying to Dec 30\?[\s\S]*<\/details>/);
  assert.match(openPart, /Thu, Dec 24[\s\S]*Fri, Dec 25[\s\S]*Confirm first[\s\S]*Cold or wet\?[\s\S]*Want both days free\?[\s\S]*No car\?/);
  assert.doesNotMatch(folded, /No car\?/);
  assert.ok(validateHolidayCity({ ...city, picks: city.picks.map((p) => ({ ...p, fold_label: undefined })) }).some((x) => /fold_label go together/.test(x)));
  assert.match(page("2026-12-24"), /The Alamo church is free too \(reserve\)/);
  assert.match(page("2026-12-25"), /The Alamo and the Missions are closed today\./);
  assert.ok(plan("2026-12-25").includes(`≈ $${zoo + dean} for 4`));
  assert.ok(planLine("san-antonio", "2026-12-19").includes(`; Dec 24 and 25, ${`≈ $${boat + zoo} for 4`}`));
  // Closed on Christmas Day, so not in that day's plan.
  for (const it of city.christmas_days.items.filter((x) => x.dec25 === "closed" || !x.dec25)) assert.equal(plan("2026-12-25").includes(`"#${it.id}"`), false, it.id);
  assert.doesNotMatch(plan("2026-12-25"), /Thursday|Alamo St\.[^<]*open to|ranger/);
  assert.match(page("2026-12-24"), /Two local guides list it as closed on Christmas Eve/);
  assert.match(page("2026-12-26"), /id="missions-break"/);
  assert.doesNotMatch(page("2026-12-26"), /Plans for (?:Dec 24 and 25|Christmas Day)|#dec-24-and-25|id="tower-christmas"|Christmas Day|Christmas Eve/);
});

test("Day cards: columns follow the list lengths, every outing stays, and Not on closes the card (design P2, 12-19)", () => {
  const rows = (html) => (html.match(/<li>/g) ?? []).length;
  let split = 0;
  for (const slug of Object.keys(data.cities)) for (const d of ["2026-12-19", "2026-12-24", "2026-12-25"]) {
    const page = holidayCityPage(slug, data, d);
    const groups = [...page.matchAll(/<div class="holiday-day-groups([^"]*)">(?:<div><h4>(Free[^<]*)<\/h4>(.*?)<\/ul><\/div>)?(?:<div><h4>Tickets[^<]*<\/h4>(.*?)<\/ul>(?:<details class="holiday-news-more holiday-day-fold">.*?<\/details>)?<\/div>)?(\s*<p class="holiday-day-off">[^\n]*?<\/p>)?<\/div>/g)];
    assert.equal(groups.length, (page.match(/class="holiday-day-groups/g) ?? []).length, `${slug} ${d}: a group did not parse`);
    if (data.cities[slug].christmas_days?.cost_groups) assert.ok(groups.length, `${slug} ${d}`);
    for (const [, layout, , freeHtml = "", paidHtml = ""] of groups) {
      // Lines in a half-width column: each name, then its hours and notes.
      const lines = (html) => rows(html) + [...html.matchAll(/holiday-day-when">(.*?)<\/span><\/li>/g)].reduce((n, [, t]) => n + Math.ceil(t.replace(/<[^>]+>/g, "").replace(/&[a-z#0-9]+;/g, " ").length / 58), 0);
      const [free, paid] = [lines(freeHtml), lines(paidHtml)];
      const note = `${slug} ${d}: ${free}|${paid}`;
      if (!free || !paid) assert.equal(layout, "", note);
      else if (rows(paidHtml) >= 3 && paid >= free * 1.6) assert.equal(layout, " holiday-day-split", note);
      else assert.equal(layout, paid - free >= 4 ? " holiday-day-short-free" : free - paid >= 4 ? " holiday-day-short-paid" : "", note);
      split += layout.includes("holiday-day-split") ? 1 : 0;
    }
    // "Not on" comes after both lists, so it is last on a phone, and only once per card.
    for (const card of page.split('<div class="holiday-card"><h3>').slice(1)) {
      const [own] = card.split("</section>");
      assert.ok((own.match(/class="holiday-day-off"/g) ?? []).length <= 1);
      if (own.includes("holiday-day-off")) assert.ok(own.indexOf("holiday-day-off") > own.lastIndexOf("<h4>"), `${slug} ${d}`);
    }
  }
  assert.ok(split >= 10);
});

test("All 8 cities, Dec 21 to 23 (Dec 20): timed stops per day, the total follows the cards, nothing closed that day, gone after Dec 23", () => {
  const page = (slug, d, from = data) => holidayCityPage(slug, from, d).replaceAll("&nbsp;", " ").replaceAll("\u00a0", " ");
  const plan = (slug, d, from = data) => page(slug, d, from).match(/<h3 id="dec-21-to-23">[^\n]*/)?.[0] ?? "";
  const of = (slug, day) => JSON.stringify(data.cities[slug].picks.find((p) => p.label === "Dec 21 to 23").lines.find((x) => x.label.startsWith(day)));
  const totals = { "new-york-city": ["≈ $118 for 4", null, null], "washington-dc": ["≈ $114 for 4", "≈ $40 for 4", "≈ $40 for 4"], "san-diego": ["≈ $156 to $196 for 4", "≈ $156 to $196 for 4", "≈ $60 for 4"], orlando: ["≈ $50 for 4", null, null], boston: ["≈ $157 to $166 for 4", "≈ $157 to $166 for 4", "≈ $80 for 4"], "san-antonio": ["≈ $92 for 4", null, null], chicago: ["from ≈ $178 to $194 for 4", "from ≈ $98 to $114 for 4", "from ≈ $25 for 4"], "las-vegas": ["≈ $142 to $162 for 4", "≈ $100 to $120 for 4", "≈ $100 to $120 for 4"] };
  for (const slug of PRE_PLANS) {
    const lines = data.cities[slug].picks.find((p) => p.label === "Dec 21 to 23").lines.filter((x) => x.until);
    assert.deepEqual(lines.map((x) => [x.label, x.until]), [["Mon, Dec 21", "2026-12-21"], ["Tue, Dec 22", "2026-12-22"], ["Wed, Dec 23", "2026-12-23"]], slug);
    for (const x of lines) assert.ok(x.steps.length >= 2, `${slug} ${x.label}`);
    totals[slug].forEach((total, i) => {
      const html = plan(slug, `2026-12-${21 + i}`), why = html.match(/<\/h3><p>(.*?)<\/p>/)[1].replace(/<[^>]+>/g, "");
      if (total) assert.ok(why.includes(total), `${slug} ${21 + i}: ${why}`);
      else assert.match(why, /no paid tickets/, `${slug} ${21 + i}`);
      assert.doesNotMatch(html, /check live for prices|undefined|\{/, `${slug} ${21 + i}`);
      // A day that is over leaves, in its card and in the swaps.
      if (i > 0) assert.doesNotMatch(html, /Mon, Dec 21|\bMonday\b/, `${slug} ${21 + i}`);
      if (i > 1) assert.doesNotMatch(html, /Tue, Dec 22|\bTuesday\b/, `${slug} ${21 + i}`);
      // Every outing named still has its card that day.
      for (const [, id] of html.matchAll(/href="#([a-z0-9-]+)"/g)) assert.match(page(slug, `2026-12-${21 + i}`), new RegExp(`id="${id}"`), `${slug} ${21 + i} ${id}`);
    });
    assert.equal(plan(slug, "2026-12-24"), "", slug);
    assert.doesNotMatch(page(slug, "2026-12-24"), /#dec-21-to-23/, slug);
  }
  // Closed days: Brookfield's Santa and the Botanical Garden's train show on Mondays, the Met on Wednesdays, Washington's roller rink on Tuesdays and Wednesdays, the Folger on Mondays.
  assert.doesNotMatch(of("new-york-city", "Mon"), /bfpl-santa|nybg/);
  assert.doesNotMatch(of("new-york-city", "Wed"), /met-christmas-tree/);
  // The free Wednesday tickets are only at the counter; the last-night claim is Hudson Yards' Santa only.
  assert.match(of("new-york-city", "Wed"), /mcny-gingerbread[^"]*at the counter, not online/);
  assert.doesNotMatch(of("new-york-city", "Wed"), /last free photos/);
  assert.doesNotMatch(of("washington-dc", "Mon"), /frost-fair/);
  for (const [slug, total] of [["new-york-city", "≈ $158 for 4"], ["washington-dc", "≈ $190 for 4"], ["san-diego", "≈ $428 to $488 for 4"], ["orlando", "≈ $302 for 4"], ["boston", "≈ $227 to $250 for 4"], ["san-antonio", "≈ $201 for 4"], ["chicago", "≈ $390 to $406 for 4"], ["las-vegas", "≈ $231 to $256 for 4"]]) {
    assert.ok(plan(slug, "2026-12-21").includes(total), slug);
    assert.ok(!plan(slug, "2026-12-22").includes(total), slug);
  }
  for (const day of ["Tue", "Wed"]) assert.doesNotMatch(of("washington-dc", day), /building-museum-rink/, day);
  assert.match(of("washington-dc", "Tue"), /5 to 8 p\.m\.[^}]*seasons-greenings/);
  // San Diego: under-12s get in free in Del Mar on Monday only, and the Dec 23 golf cart parade closes Christmas Card Lane to cars, so the walk is Monday's.
  assert.match(plan("san-diego", "2026-12-21"), /Kids free on Monday/);
  assert.doesNotMatch(plan("san-diego", "2026-12-22"), /Kids free on Monday|under 12/);
  assert.match(of("san-diego", "Mon"), /christmas-card-lane/);
  // Orlando: Frontyard is closed Dec 24 and 25, and Winter Garden's light show is off Dec 21 to 25. San Antonio: The DoSeum is closed Tuesdays, and the Witte closed Dec 22 to 25, so it is never named.
  assert.match(of("orlando", "Wed"), /light show is off until Saturday/);
  assert.match(plan("san-antonio", "2026-12-21"), /closed Tuesday/);
  // On Dec 23 a day-ahead ticket is no longer possible, so the WBUR price is not today's.
  // The zoo's $8 day is Dec 25 only, so the New Year plan never uses it; The DoSeum's holiday closures are known, not "couldn't confirm".
  for (const day of ["2026-12-24", "2026-12-25", "2026-12-26"]) {
    const jan = page("san-antonio", day).match(/<h3 id="jan-1-to-3">[^\n]*/)[0];
    assert.match(jan, /≈ \$185 to \$219 for 4/, day);
    assert.doesNotMatch(jan, /≈ \$(109|32) for 4/, day);
  }
  assert.match(dateRows("san-antonio", "2026-12-25").find((x) => x.id === "jan-1-to-3").text, /\$185 to \$219/);
  for (const day of ["2026-12-21", "2026-12-24", "2026-12-25"]) assert.doesNotMatch(page("san-antonio", day), /couldn(?:'|&#39;)t confirm holiday hours[^\n]*?DoSeum[^\n]*?<\/p>/i, day);
  assert.doesNotMatch(plan("boston", "2026-12-22"), /may cost more/);
  assert.match(plan("boston", "2026-12-23"), /<p>Today[^<]*<strong[^>]*>≈ \$80 for 4<\/strong>[^<]*Tickets bought today may cost more/);
  assert.match(plan("san-antonio", "2026-12-22"), /DoSeum[^.]*museum<\/a> is open 9 a\.m\. to 4 p\.m\./);
  for (const day of ["2026-12-21", "2026-12-22", "2026-12-23"]) assert.doesNotMatch(plan("san-antonio", day), /Witte/);
  // Boston's prices come from guides and news, so the lead says so; its totals are the cards' own figures added up.
  const outside = (id) => JSON.stringify(data.cities.boston.events.find((ev) => ev.id === id).outside_price);
  assert.match(outside("holiday-sing-along"), /\$77 to \$86/);
  assert.match(outside("zoolights"), /\$80 for 4, per WBUR/);
  assert.match(plan("boston", "2026-12-21"), /prices local news and guides list/);
  // Chicago and Las Vegas: the written totals are the cards' own prices added up, so a new price fails here.
  const card = (slug, id) => data.cities[slug].events.find((ev) => ev.id === id), chi = (id) => card("chicago", id), lv = (id) => card("las-vegas", id);
  const [rink, flowers, lights] = [chi("mccormick-rink"), chi("garfield-winter-show"), chi("zoolights")];
  assert.deepEqual([rink.cost_low + flowers.cost_low + lights.cost_low, rink.cost_high + flowers.cost_high + lights.cost_high], [126, 162]);
  // Rain on Wednesday (Dec 20): zoo lights move to Monday at the $80 same-day price; without them the plan is the rink and the flowers.
  assert.deepEqual([rink.cost_low + flowers.cost_low, rink.cost_high + flowers.cost_high], [98, 114]);
  assert.deepEqual([rink.cost_low, rink.cost_high].flatMap((x) => [x + flowers.cost_low + 80, x + flowers.cost_low + 80 + 212]), [178, 390, 194, 406]);
  assert.match(JSON.stringify(lights.table_cost_note), /\$80 on the day/);
  assert.deepEqual([flowers.cost_low + 80, flowers.cost_low + lights.cost_low, flowers.cost_high + lights.cost_high], [105, 53, 73]);
  const eve = (slug) => JSON.stringify(data.cities[slug].picks.find((p) => p.label === "Dec 24 and 25").why);
  assert.match(eve("chicago"), /from ≈ \$212 for 4 in tickets/); // 178 to 194 + 212 = 390 to 406
  assert.match(lv("magical-forest").outside_price, /≈ \$100 to \$120 for 4, per local guides/);
  const museum = lv("natural-history-museum").cost_low, eves = lv("springs-preserve-kids-free").cost_low + lv("ethel-m-cactus-garden").cost_low;
  assert.deepEqual([museum + 100, museum + 120], [142, 162]);
  assert.deepEqual([142 + eves + lv("glittering-lights").cost_low, 162 + eves + lv("glittering-lights").cost_high], [231, 256]);
  // The flower show is closed Tuesdays; Springs Preserve is closed Tuesday and Wednesday; the holiday bus ends Dec 21 and the train Dec 22.
  assert.doesNotMatch(of("chicago", "Tue"), /garfield/);
  assert.doesNotMatch(JSON.stringify(data.cities["las-vegas"].picks.find((p) => p.label === "Dec 21 to 23")), /springs-preserve/);
  for (const day of ["2026-12-22", "2026-12-23"]) assert.doesNotMatch(plan("chicago", day), /Holiday Bus/, day);
  // Tuesday's indoor skating can be booked 48 hours ahead only on Dec 20.
  for (const day of ["2026-12-21", "2026-12-22", "2026-12-23"]) assert.doesNotMatch(plan("chicago", day), /48 hours/, day);
  assert.doesNotMatch(plan("chicago", "2026-12-23"), /Holiday Train/);
  assert.match(plan("chicago", "2026-12-21"), /indoors too, but closed Tuesday/);
  assert.match(plan("chicago", "2026-12-22"), /indoors too, but closed today/);
  assert.match(answerBox("chicago", "2026-12-23"), /booked ahead unless noted/);
  // The skating price is the holiday rate, even before it starts.
  assert.match(plan("san-diego", "2026-12-20"), /≈ \$100 for 4<\/strong> with skates/);
  const dearer = structuredClone(data);
  Object.assign(dearer.cities["washington-dc"].events.find((ev) => ev.id === "zoolights"), { cost_low: 48, cost_high: 48 });
  assert.match(plan("washington-dc", "2026-12-21", dearer), /≈ \$122 for 4/);
});

test("DC, Kwanzaa week (read Dec 17 to 20): three free outings, each day's craft in step, sign-up stays with the two that ask, gone on time", () => {
  const dc = data.cities["washington-dc"], ev = Object.fromEntries(dc.events.map((x) => [x.id, x]));
  const page = (day) => holidayCityPage("washington-dc", data, day).replaceAll("\u00a0", " ").replaceAll("&nbsp;", " ");
  const card = (id, day) => page(day).match(new RegExp(`<article id="${id}"[\\s\\S]*?</article>`))?.[0] ?? "";
  for (const [id, last, gone] of [["african-art-kwanzaa", "2026-12-31", "2027-01-01"], ["anacostia-kwanzaa", "2027-01-01", "2027-01-02"], ["dar-kwanzaa", "2026-12-26", "2026-12-27"]]) {
    assert.equal(ev[id].free, true, id);
    assert.notEqual(card(id, last), "", id);
    assert.equal(card(id, gone), "", id);
    assert.doesNotMatch(page(gone), new RegExp(`href="#${id}"`), id); // no plan, tip, news or pick link outlives the card
  }
  for (const id of ["anacostia-kwanzaa", "dar-kwanzaa"]) assert.equal(ev[id].free_note, "register first", id);
  assert.equal(ev["african-art-kwanzaa"].free_note, undefined);
  // Crafts by day, and the plan's craft is that day's craft.
  const crafts = { 26: "a unity cup", 27: "cards and weaving", 28: "a vision board", 29: "a fan", 30: "a bowl", 31: "a doll or a West African mask" };
  for (const on of Object.keys(crafts)) for (const [d, craft] of Object.entries(crafts)) assert.equal(card("african-art-kwanzaa", `2026-12-${on}`).includes(craft), Number(d) >= Number(on), `${on} ${craft}`);
  const lines = dc.picks.find((p) => p.label === "Dec 26 to 30").lines;
  assert.match(JSON.stringify(lines.find((l) => /^Sat/.test(l.label))), /African Art Museum[^"]*unity cup/);
  assert.match(JSON.stringify(lines.find((l) => /^Tue/.test(l.label))), /African Art Museum[^"]*make a fan/);
  // Drumming and dance are Saturday only.
  for (const day of ["2026-12-27", "2026-12-30", "2027-01-01"]) assert.doesNotMatch(page(day), /drumming/i, day);
  assert.doesNotMatch(page("2026-12-29"), /stories and workshops/);
  assert.match(page("2027-01-01"), /Last day of Kwanzaa<\/a>: paint a canvas/);
  for (let d = 20; d <= 31; d += 1) assert.equal(/Kwanzaa week, free/.test(page(`2026-12-${d}`)), d >= 23, String(d)); // from Dec 23: the rain line has its answer-box slot first (Dec 20); the news line runs throughout
  assert.match(page("2026-12-21"), /Kwanzaa week<\/a>/);
  assert.doesNotMatch(page("2027-01-02"), /kwanzaa/i);
});

test("New York, zoos and museums on Christmas Day (read Dec 20): costs add up for 4, lowest first, the plan's price follows the table, leaves after Dec 25", () => {
  const slug = "new-york-city", city = data.cities[slug], b = city.christmas_open;
  const page = (d) => holidayCityPage(slug, data, d).replaceAll("&nbsp;", " ");
  assert.deepEqual(validateChristmasOpen(city), []);
  const section = page("2026-12-21").match(/<h2 id="christmas-open">[\s\S]*?<\/section>/)[0];
  const four = (a, c) => Math.round(2 * a + 2 * c);
  const want = [four(10.95, 7.95), four(10.95, 7.95), four(24, 0), four(22.95, 16.95), four(33, 22), four(29.95, 25.95)];
  assert.deepEqual([...section.matchAll(/holiday-cost"><span class="holiday-nowrap">≈ \$(\d+)/g)].map((m) => Number(m[1])), want);
  assert.match(section, /≈ \$112 to \$122/);
  const museum = b.items.find((it) => it.name === "Jewish Museum");
  for (const d of ["2026-12-24", "2026-12-25"]) assert.match(page(d).match(/>Rain plan<[\s\S]*?<\/ul>/)[0], new RegExp(`family concert</a>[\\s\\S]*?≈ \\$${four(museum.adult, museum.child)} for 4`), d);
  assert.match(b.tips[0].text, new RegExp(`≈ \\$${four(museum.adult, museum.child)} for 4`));
  assert.match(b.tips[1].text, new RegExp(`≈ \\$${want[4]} for 4`));
  assert.match(b.tips[2].text, new RegExp(`≈ \\$${want[0]} for 4`));
  // Wet plan total: museum plus the Sinigual lunch with tax and tip.
  assert.equal(Math.round(48 + 67 * 1.28875), 134);
  for (const d of ["2026-12-24", "2026-12-25"]) assert.match(page(d), /Museum and lunch together: <strong[^>]*>≈ \$134 for 4/, d);
  assert.doesNotMatch(page("2026-12-26"), /christmas-open|ShirLaLa/);
  const bad = { ...b, until: "2026-12-26", items: [b.items[3], { ...b.items[0], url: "https://example.com/", high: [1, 1] }] };
  assert.match(validateChristmasOpen({ ...city, christmas_open: bad }).join("\n"), /until must be[\s\S]*lowest cost first[\s\S]*high is the peak[\s\S]*url must be one/);
});

test("Orlando, indoor places on Christmas Day (read Dec 20): costs for kids 4 and 8, the rain plan and answer box use the table's price, leaves after Dec 25", () => {
  const city = data.cities.orlando, b = city.christmas_open;
  const page = (d) => holidayCityPage("orlando", data, d).replaceAll("&nbsp;", " ");
  assert.deepEqual(validateChristmasOpen(city), []);
  const section = page("2026-12-21").match(/<h2 id="christmas-open">[\s\S]*?<\/section>/)[0];
  const want = [3 * 28.57, 2 * (29.99 + 18.99), 2 * (38.46 + 28.87), 4 * 35].map(Math.round);
  assert.deepEqual([...section.matchAll(/holiday-cost"><span class="holiday-nowrap">≈ \$(\d+)/g)].map((m) => Number(m[1])), want);
  assert.match(section, /\$28\.57 each; 4 and under free/);
  assert.match(page("2026-12-21"), new RegExp(`If it rains: <a href="#christmas-open">4 indoor places open</a>, from ≈ \\$${want[0]} for 4`));
  for (const t of b.tips.filter((x) => x.url)) assert.ok(section.includes(`href="${t.url}"`), `${t.label}: its link renders`);
  assert.match(b.tips[0].text, new RegExp(`≈ \\$${want[0]} for 4`));
  assert.match(b.tips[1].text, new RegExp(`≈ \\$${want[3]} for 4`));
  assert.match(b.tips[2].text, new RegExp(`≈ \\$${Math.round(2 * (20.5 + 16.5))} for 4`));
  assert.equal(city.events.find((ev) => ev.id === "icon-park").cost_low, want[3]);
  for (const d of ["2026-12-24", "2026-12-25"]) {
    assert.match(page(d), new RegExp(`Museum of Illusions</a>, noon to 6 p\\.m\\., [^.]*≈ \\$${want[0]}`), d);
    assert.match(page(d).split('id="holiday-answer"')[1].split("</section>")[0], new RegExp(`indoor places</a>; if it rains, the Museum of Illusions, ≈ \\$${want[0]}`), d);
  }
  assert.doesNotMatch(page("2026-12-26"), /christmas-open|Museum of Illusions/);
  for (const kids of [[0], [0, 12]]) assert.match(validateChristmasOpen({ ...city, christmas_open: { ...b, items: [{ ...b.items[0], kids }] } }).join(), /adult and child prices/);
});

test("Chicago, indoor places on Christmas Day (read Dec 20): a free place first, costs for kids 4 and 8, the rain plan uses the table, leaves after Dec 25", () => {
  const city = data.cities.chicago, b = city.christmas_open;
  const page = (d) => holidayCityPage("chicago", data, d).replaceAll("&nbsp;", " ");
  assert.deepEqual(validateChristmasOpen(city), []);
  const section = page("2026-12-21").match(/<h2 id="christmas-open">[\s\S]*?<\/section>/)[0];
  const low = Math.round(3 * 34.43), high = 3 * 43;
  assert.deepEqual([...section.matchAll(/holiday-cost"><span class="holiday-nowrap">([^<]*)/g)].map((m) => m[1]), ["Free", `From ≈ $${2 * 10 + 5}`, `≈ $${low} to $${high}`, `From ≈ $${2 * (32 + 24)}`]);
  assert.match(section, /\$34\.43 to \$43 each; 4 and under free, but still need a ticket/);
  assert.match(section, /≈ \$352 with the zoo, Skydeck and lunch at Fogo, or ≈ \$60 /);
  assert.match(page("2026-12-25"), /from ≈ \$352 for 4/);
  assert.match(section, /\$10 adult; \$5 ages 7 to 17; no price listed under 7/);
  assert.match(section, new RegExp(`≈ \\$${2 * (27 + 19)} for 4 with tax`));
  for (const t of b.tips.filter((x) => x.url)) assert.ok(section.includes(`href="${t.url}"`), `${t.label}: its link renders`);
  assert.match(page("2026-12-21"), /If it rains: <a href="#christmas-open">4 indoor places open<\/a>, one of them free\./);
  for (const d of ["2026-12-21", "2026-12-24", "2026-12-25"]) {
    assert.match(page(d).split('id="holiday-answer"')[1].split("</section>")[0], /indoor places<\/a>; if it rains, the Lincoln Park Conservatory, free with a timed ticket/, d);
    assert.doesNotMatch(page(d), /≈ \$0\b/, d);
  }
  for (const d of ["2026-12-24", "2026-12-25"]) assert.match(page(d), new RegExp(`Museum of Illusions</a> nearby, noon to 6 p\\.m\\., <?[^.]*≈ \\$${low} to \\$${high}`), d);
  assert.doesNotMatch(page("2026-12-26"), /christmas-open|Museum of Illusions|Lincoln Park Conservatory/);
  const bad = (x) => validateChristmasOpen({ ...city, christmas_open: { ...b, rain_pick: undefined, items: [{ ...b.items[2], ...x }] } }).join();
  assert.equal(bad({}), "");
  assert.match(bad({ kids: [0, 12] }), /adult and child prices/);
  assert.match(bad({ high: [43, 40] }), /high is the peak/);
  assert.match(bad({ free: true }), /adult and child prices/);
});

test("Washington, DC, indoor places on Christmas Day (read Dec 20): the cheapest is the rain pick, guide prices are named, leaves after Dec 25", () => {
  const city = data.cities["washington-dc"], b = city.christmas_open;
  const page = (d) => holidayCityPage("washington-dc", data, d).replaceAll("&nbsp;", " ");
  assert.deepEqual(validateChristmasOpen(city), []);
  const section = page("2026-12-21").match(/<h2 id="christmas-open">[\s\S]*?<\/section>/)[0];
  assert.deepEqual([...section.matchAll(/holiday-cost"><span class="holiday-nowrap">([^<]*)/g)].map((m) => m[1]), [`≈ $${2 * 10 + 2 * 5}`, `≈ $${Math.round(2 * 28.95 + 23.95)}`, `From ≈ $${2 * 28 + 2 * 21}`, `≈ $${Math.round(2 * 31.9 + 2 * 23.9)}`]);
  assert.match(section, /Mommy Poppins \(Dec 20\), a family guide, not the venue/);
  assert.match(section, /Spy Museum, whose hours for this week show Friday closed/);
  for (const t of b.tips.filter((x) => x.url)) assert.ok(section.includes(`href="${t.url}"`), `${t.label}: its link renders`);
  for (const d of ["2026-12-21", "2026-12-25"]) {
    assert.match(page(d).split('id="holiday-answer"')[1].split("</section>")[0], /indoor places<\/a>; if it rains, the Capital Jewish Museum, ≈ \$30/, d);
    assert.equal((page(d).split('id="holiday-answer"')[1].split("</section>")[0].match(/Capital Jewish Museum/g) ?? []).length, 1, d);
  }
  assert.match(page("2026-12-21"), /If it rains: <a href="#christmas-open">4 indoor places open<\/a>, from ≈ \$30 for 4\./);
  assert.doesNotMatch(page("2026-12-26"), /christmas-open|Bubble Planet|ARTECHOUSE/);
});

test("the Christmas Day bullet's label links the two-day list; New York's rain pick is a place in its table and leaves after Dec 25 (Dec 20)", () => {
  const box = (slug, day, src = data) => holidayCityPage(slug, src, day).split('id="holiday-answer"')[1].split("</section>")[0];
  for (const slug of Object.keys(data.cities)) for (const day of ["2026-12-20", "2026-12-25", "2026-12-26"]) {
    const links = (box(slug, day).match(/<a href="#holiday-xmas-title">Open (?:on )?Christmas Day<\/a>:<\/strong>/g) ?? []).length;
    assert.equal(links, day === "2026-12-26" ? 0 : 1, `${slug} ${day}`);
    assert.doesNotMatch(box(slug, day), /see both days|see the list/, `${slug} ${day}`);
  }
  assert.match(box("new-york-city", "2026-12-25"), /if it rains, the Jewish Museum, ≈&nbsp;\$48/);
  assert.doesNotMatch(box("new-york-city", "2026-12-26"), /Jewish Museum/);
  const bad = structuredClone(data);
  bad.cities["new-york-city"].christmas_open.rain_pick = "Nowhere Museum";
  assert.throws(() => holidayCityPage("new-york-city", bad, "2026-12-20"), /rain_pick/);
});

test("forecast (Dec 20): six cities open the answer box with a dated weather line that links the rain plan, and it leaves by itself", () => {
  const data = holidayCitiesData();
  const page = (slug, day) => holidayCityPage(slug, data, day);
  for (const slug of ["new-york-city", "boston", "washington-dc", "orlando", "chicago", "san-antonio"]) {
    const f = data.cities[slug].forecast, html = page(slug, f.until);
    assert.equal((html.match(/id="rain-plan"/g) ?? []).length, 1, `${slug}: one rain plan to link to`);
    assert.match(html.slice(html.indexOf('id="holiday-answer"')), new RegExp(`<ul>\\s*<li><strong>${f.label}:</strong>[^<]*<a href="#rain-plan">${f.link ?? "See the Dec 24 and 25 rain plan"}</a> \\(forecast read Dec&nbsp;\\d+\\)</li>`));
    assert.match(html, new RegExp(`<strong>Forecast:</strong>[^]*?${f.source_name ?? "National Weather Service"}</a>, read `));
    const after = new Date(Date.parse(f.until) + 864e5).toISOString().slice(0, 10);
    assert.doesNotMatch(page(slug, after), /National Weather Service<\/a>, read Dec&nbsp;|<strong>Forecast:|id="rain-plan"|forecast read/, `${slug}: a forecast older than its limit never shows`);
  }
  assert.doesNotMatch(page("san-diego", "2026-12-21"), /id="rain-plan"|National Weather Service/);
  const answer = (day) => page("chicago", day).match(/Rain Dec 23, freezing Dec 24:<\/strong>[^<]*/)[0];
  assert.match(answer("2026-12-22"), /rain tonight/);
  assert.doesNotMatch(answer("2026-12-22"), /Monday/);
  assert.match(page("chicago", "2026-12-21"), /Rain on Wednesday<\/strong>/);
  assert.doesNotMatch(page("chicago", "2026-12-23"), /Rain on Wednesday|moved from Wednesday|rain tonight/);
  assert.match(answer("2026-12-23"), /showers and storms likely today \(90%\)/);
  assert.match(answer("2026-12-24"), /30% chance of snow showers today/);
  assert.match(page("chicago", "2026-12-23"), /rain turns to snow showers tonight \(60%\) \(forecast read Dec 22\)/);
  assert.match(page("orlando", "2026-12-22"), /Wednesday has a 40% chance and Thursday 90% \(forecast read Dec 21\)/);
  const crayola = page("orlando", "2026-12-23");
  assert.match(crayola, /Plan on Crayola, indoors \(≈\u00a0\$124 for 4 plus tax\)/);
  assert.match(page("orlando", "2026-12-21"), /≈\s\$174\sfor\s4<\/strong> plus tax if rain/);
  assert.doesNotMatch(page("orlando", "2026-12-23"), /Wednesday has a 40% chance/i);
  assert.match(page("orlando", "2026-12-23"), /30% chance, mainly after 4&nbsp;p\.m\., and 50% at night, as of Dec 23/);
  assert.match(page("orlando", "2026-12-24"), /80% chance of showers and storms, as of Dec 23, with a small risk of severe storms/);
  // Dec 23 re-read (NWS copies issued Dec 22): Orlando and Chicago carry the forecast through Christmas Eve, then it leaves.
  // Dec 23 13Z: Orlando re-read (NWS issued 7:55 a.m. Dec 23; Melbourne discussion 6:50 a.m.): 80%, small severe risk, Christmas Day high 52.
  assert.match(page("orlando", "2026-12-24"), /forecast read Dec&nbsp;23/);
  assert.match(page("orlando", "2026-12-24"), /Storms likely on Dec 24/);
  assert.match(page("orlando", "2026-12-24"), /high near 52/);
  for (const slug of ["orlando", "chicago"]) {
    assert.match(page(slug, "2026-12-24"), /forecast read Dec&nbsp;2[23]/, `${slug}: Christmas Eve keeps a current read`);
    assert.doesNotMatch(page(slug, "2026-12-25"), /as of Dec 2[12]|\d% chance|rain chance is|forecast read/, `${slug}: no old chance on Dec 25`);
  }
  // Dec 23 15Z: San Antonio re-read (NWS point forecast updated 13:42Z Dec 23, no alerts): dry, mornings 32 and 31, through Christmas Eve.
  assert.match(page("san-antonio", "2026-12-24"), /forecast read Dec&nbsp;23/);
  assert.match(page("san-antonio", "2026-12-24"), /No storm here, sunny through Christmas Day/);
  assert.doesNotMatch(page("san-antonio", "2026-12-25"), /forecast read|No storm here/);
  // Dec 22 read: Washington carries the forecast through Christmas Eve, then it leaves.
  assert.match(page("washington-dc", "2026-12-24"), /forecast read Dec&nbsp;22/);
  assert.doesNotMatch(page("washington-dc", "2026-12-25"), /as of Dec 2[123]|\d% chance|rain chance is|forecast read/, "washington-dc: no old chance on Dec 25");
  // Dec 24 re-read (NWS New York issued 6:16 p.m. Dec 23, Boston 1:09 a.m. Dec 24): both carry into Christmas Day, each day with its own box and plan line.
  for (const slug of ["new-york-city", "boston"]) {
    for (const day of ["2026-12-24", "2026-12-25"]) assert.match(page(slug, day), /forecast read Dec&nbsp;24/, `${slug} ${day}: the Dec 24 read shows`);
    assert.doesNotMatch(page(slug, "2026-12-25"), /<strong>Forecast:<\/strong> Thursday|Check again the day before/, `${slug}: Thursday's plan line leaves on Christmas Day`);
    assert.doesNotMatch(page(slug, "2026-12-24"), /as of Dec 23|forecast read Dec 23/, `${slug}: no Dec 23 read beside the Dec 24 one`);
    assert.doesNotMatch(page(slug, "2026-12-26"), /forecast read|<strong>Forecast:/, `${slug}: gone after Christmas`);
  }
  assert.match(page("new-york-city", "2026-12-24"), /rain all day today \(100%\)/);
  assert.match(page("new-york-city", "2026-12-25"), /30% chance of rain today, mixing with snow after 10\u00a0a\.m\./);
  assert.match(page("new-york-city", "2026-12-25"), /<strong>Forecast:<\/strong> Christmas Day, a 30% chance of rain/);
  assert.match(page("boston", "2026-12-25"), /rain mainly before noon today \(100%\)/);
  assert.match(page("washington-dc", "2026-12-23"), /likely Wed, Dec 23, mainly after 3 p\.m\./);
  // Boston: the rain-day cost sits beside the skating cost, and follows the two pages' own figures (museum $67 to $109, five days $157 to $166 more).
  assert.match(page("boston", "2026-12-23"), /Thursday looks wet, so tickets come to <strong[^>]*>≈\s\$67\sto\s\$109\sfor\s4<\/strong> with a museum/);
  assert.match(page("boston", "2026-12-21"), /\$224 to \$275/);
  // Dec 21 read: Washington's line follows the day, and never sends a family to a ZooLights night that has passed.
  const dc = (day) => page("washington-dc", day).match(/Rain Dec 23 and 24:<\/strong>[^<]*/)[0];
  // Dec 23 update: the Dec 22 read starts that day, so it never names a ZooLights night that has passed.
  for (const day of ["2026-12-22", "2026-12-23", "2026-12-24"]) assert.doesNotMatch(dc(day), /ZooLights/);
  assert.doesNotMatch(dc("2026-12-23"), /Wed /);
  assert.match(dc("2026-12-24"), /all day today/);
  const bad = (patch) => validateForecast({ ...data.cities.boston, forecast: { ...data.cities.boston.forecast, ...patch } });
  assert.deepEqual(bad({}), []);
  assert.match(bad({ plan: [{ text: "x", from: "2026-12-24", until: "2026-12-24" }] }).join(), /plan needs a line on every day/);
  assert.match(bad({ until: "2026-12-24", read: "2026-12-20" }).join(), /at most 2 days apart/);
  assert.match(bad({ box: [{ text: "x", until: "2026-12-21" }] }).join(), /every day it shows/);
  assert.match(bad({ source_url: "https://example.com/" }).join(), /National Weather Service page/);
  assert.match(bad({ source_name: "National Weather Service", source_url: "https://www.ksat.com/x" }).join(), /page of the named source/);
  assert.match(page("san-antonio", "2026-12-22"), /strong to severe storms are possible today/);
});

test("New York, transit on Dec 24, 25, 31 and Jan 1 (Dec 20): labelled as a news report of the MTA notice, right day only", () => {
  const data = holidayCitiesData();
  const eve = holidayCityPage("new-york-city", data, "2026-12-21"), day = holidayCityPage("new-york-city", data, "2026-12-25"), nye = holidayCityPage("new-york-city", data, "2026-12-30");
  assert.match(eve, /subways run a regular weekday schedule/i);
  assert.match(day, /Subways and buses run a Sunday schedule today, per <a [^>]*>a local news report<\/a> of the MTA&#39;s 2026 notice/);
  assert.match(nye, /On Jan 1, both run a Sunday schedule/);
});

test("holiday transit (Dec 20): Chicago and San Antonio show the 2026 notices, sourced", () => {
  const data = holidayCitiesData();
  const chi = holidayCityPage("chicago", data, "2026-12-30"), sa = holidayCityPage("san-antonio", data, "2026-12-21");
  assert.match(chi, /six river bridges/i);
  assert.match(chi, /fox32chicago\.com/);
  assert.doesNotMatch(chi, /secretchicago/i);
  assert.match(sa, /Saturday schedule Thursday and a Sunday schedule Friday/);
  assert.match(sa, /viainfo\.net\/updates\/holiday-travel/);
  assert.doesNotMatch(sa, /found no Christmas bus schedule/);
});

test("Chicago and Orlando, Dec 24 and 25 (Dec 21): lesser options fold, the days and the weather plan stay open; Chicago's indoor stop is priced for the day it is bought", () => {
  const data = holidayCitiesData();
  const plan = (slug, day) => holidayCityPage(slug, data, day).replaceAll("&nbsp;", " ").replaceAll("\u00a0", " ").match(/<h2 id="holiday-xmas-title">[\s\S]*?<\/section>/)[0].match(/<div class="holiday-plan[^"]*">[^\n]*/)[0];
  for (const [slug, day, open, folded] of [
    ["chicago", "2026-12-21", ["Too cold or wet?", "Getting around"], ["Rather skate on Friday?", "Still awake? Free", "Staying to Dec 30?"]],
    ["chicago", "2026-12-25", ["Too cold or wet?", "Getting around"], ["Rather skate?", "Still awake? Free", "With a car"]],
    ["orlando", "2026-12-21", ["Rain?", "Want both days free?"], ["Cheaper Friday", "One big outing", "Staying to Dec 30?"]],
    ["orlando", "2026-12-25", ["Want it free?", "Rain?"], ["Cheaper lunch", "One big outing"]]]) {
    const [shown, fold] = plan(slug, day).split("<details");
    for (const x of open) assert.ok(shown.includes(`>${x}</strong>`) && !fold.includes(`>${x}</strong>`), `${slug} ${day} ${x} stays open`);
    for (const x of folded) assert.ok(fold.includes(`>${x}</strong>`) && !shown.includes(`>${x}</strong>`), `${slug} ${day} ${x} folds`);
  }
  const ev = data.cities.chicago.events.find((x) => x.id === "winter-wonderfest");
  assert.ok(plan("chicago", "2026-12-22").replace(/<[^>]+>/g, "").includes(`≈ $${ev.cost_low} for 4 online 48 hours ahead (by Tuesday noon), ≈ $${ev.cost_high} for 4 after that.`));
  assert.doesNotMatch(plan("chicago", "2026-12-23"), /48 hours|≈ \$108/);
  for (const day of ["2026-12-23", "2026-12-24"]) assert.ok(plan("chicago", day).includes(`≈ $${ev.cost_high} for 4`), day);
});

// Until Dec 21 the city pages said SeaWorld's and Universal's Christmas hours weren't posted while the theme-park page listed them.
test("park hours for Dec 24 and 25 agree between the city Christmas pages and the theme-park page", () => {
  const { parks } = JSON.parse(readFileSync(new URL("./page-generation/holiday-parks.json", import.meta.url), "utf8"));
  const all = JSON.parse(readFileSync(new URL("./page-generation/holiday-cities.json", import.meta.url), "utf8")).cities;
  const spans = (v) => [...v.replaceAll("\u00a0", " ").matchAll(/\d+(?: [ap]\.m\.)? to \d+ [ap]\.m\./g)].map((m) => m[0]);
  for (const [park, slug, id] of [["seaworld-orlando", "orlando", "seaworld-christmas"], ["universal-orlando", "orlando", "universal-holidays"], ["legoland-florida", "orlando", "legoland-bricktacular"],
    ["seaworld-san-diego", "san-diego", "seaworld-christmas"], ["legoland-california", "san-diego", "legoland-bricktacular"], ["seaworld-san-antonio", "san-antonio", "seaworld"]]) {
    const { xmas } = parks.find((p) => (p.id ?? p.slug) === park);
    const line = all[slug].christmas_days.items.find((it) => it.id === id);
    for (const [mine, theirs] of [[line.dec24, xmas.dec24], [line.dec25_note, xmas.dec25]]) {
      assert.ok(spans(theirs.hours).length, `${park}: the theme-park record has hours`);
      assert.deepEqual(spans(mine), spans(theirs.hours), `${park} vs ${slug}`);
      // The theme-park page calls these "likely open"; a city page may not sound surer than that.
      if (xmas.confirm) assert.match(`${mine} ${all[slug].christmas_days.by_day_note ?? ""}`, /confirm/, `${park}: says to confirm`);
    }
  }
});

test("paid_fold: Orlando's long Christmas lists fold the dearer rows under one named line (design P2, 12-21)", async () => {
  const { validateChristmasDays } = await import("./page-generation/holiday-city-page.mjs");
  const data = holidayCitiesData();
  const html = holidayCityPage("orlando", data, "2026-12-21");
  const eve = html.split("Christmas Eve, Thu Dec 24")[1].split("Christmas Day, Fri Dec 25")[0];
  const fold = eve.match(/<details class="holiday-news-more holiday-day-fold"><summary>(\d+) more, from ≈&nbsp;\$([\d,]+) for&nbsp;4: ([^<]*)<\/summary>([\s\S]*?)<\/details>/);
  assert.ok(fold, "Christmas Eve fold");
  const paidVisible = eve.split("Tickets for 4, lowest first")[1].split("<details")[0].match(/<li>/g).length;
  assert.equal(paidVisible, 7);
  assert.equal(Number(fold[1]), fold[4].match(/<li>/g).length);
  // Nothing is lost: every folded row is named in the summary, and the pick never folds.
  assert.equal(fold[3].split(", ").length, Number(fold[1]));
  assert.doesNotMatch(fold[4], /Our pick/);
  // Without paid_fold the list is whole; a bad value is caught.
  const copy = structuredClone(data);
  delete copy.cities.orlando.christmas_days.paid_fold;
  assert.doesNotMatch(holidayCityPage("orlando", copy, "2026-12-21"), /holiday-day-fold/);
  const city = data.cities.orlando;
  for (const bad of [3, 7.5, "7"]) assert.match(validateChristmasDays({ ...city, christmas_days: { ...city.christmas_days, paid_fold: bad } }).join(), /paid_fold/);
});

test("NYC Dec 26 to 30 plan (12-26): dated NWS lines for Sunday and Monday leave after their day", () => {
  const data = holidayCitiesData();
  const plan = (day) => holidayCityPage("new-york-city", data, day).split('id="dec-26-to-30"')[1].split("</div>")[0];
  assert.match(plan("2026-12-26"), /dry by day, high near 49, with rain from about 10&nbsp;p\.m\. \(<a href="https:\/\/forecast\.weather\.gov\/MapClick\.php\?lat=40\.7146&amp;lon=-74\.0071[^"]*">National Weather Service<\/a>, read Dec 26\)/);
  assert.match(plan("2026-12-27"), /Monday&#39;s forecast is rain all day \(100%\), 1 to 2 inches, gusts to 49 mph, with a flood watch/);
  assert.doesNotMatch(plan("2026-12-28"), /dry by day/);
  assert.match(plan("2026-12-28"), /Take the subway, not the mile walk\./);
  assert.doesNotMatch(plan("2026-12-29"), /National Weather Service|mile walk/);
});
