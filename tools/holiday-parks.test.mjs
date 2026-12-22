import test from "node:test";
import assert from "node:assert/strict";
import { readFileSync } from "node:fs";
import { holidayParksData, holidayParksPage as render, holidayParksPath, validateHolidayParks, openParks, familyCost, priceIsFresh } from "./page-generation/holiday-parks-page.mjs";
import { easternDate } from "./page-generation/sitemap.mjs";

// Times and "≈ $" carry no-break spaces on the page; the assertions read them as plain spaces.
const holidayParksPage = (...args) => render(...args).replaceAll("\u00a0", " ");
const data = holidayParksData();
const today = "2026-11-03";

test("season records validate and family figures are the published price times 4", () => {
  assert.deepEqual(validateHolidayParks(data, today), []);
  const byId = Object.fromEntries(data.parks.map((p) => [p.id, familyCost(p)]));
  assert.equal(byId["busch-gardens-williamsburg"], 280); // Any Day Ticket $69.99, read Dec 15
  assert.equal(byId["hersheypark"], 200);
  assert.equal(byId["legoland-florida"], 276); // $69 online, tickets page read Dec 21
  assert.equal(byId["six-flags-great-adventure"], 156); // $39, read Dec 19
  assert.equal(byId["busch-gardens-tampa"], 320);
  assert.equal(byId["seaworld-orlando"], 280);
  assert.equal(byId["knotts-berry-farm"], 276);
  assert.equal(byId["silver-dollar-city"], 380);
  assert.equal(byId["universal-orlando"], 500); // from $124.99, tickets page read Dec 19
  assert.equal(byId["walt-disney-world"], 746); // 2 x $189 + 2 x $184, Animal Kingdom, Dec 24 to 30
  assert.equal(byId["disneyland"], 876); // 2 x $224 + 2 x $214, Dec 22 to Jan 2
});

test("table runs lowest price first and the page states the party and estimate", () => {
  const ids = openParks(data, today).map((p) => p.id);
  assert.equal(ids[0], "six-flags-great-adventure");
  const html = holidayParksPage(data, today);
  assert.match(html, /2 adults and 2 kids aged 4 and 8/);
  assert.match(html, /lowest published price we could confirm/);
  assert.match(html, /holiday-answer-figure">[^\n]*≈ \$156 to \$500/);
});

test("Disney and Universal Christmas-week prices stay out of the park-published range, name their source and leave after their dates", () => {
  const html = holidayParksPage(data, "2026-12-21");
  assert.match(html, /<span>One day for 4 at most parks<\/span><strong>≈ \$156 to \$380/);
  assert.match(html, /holiday-answer-figure">[^\n]*≈ \$156 to \$380/);
  assert.match(html, /<span>One day for 4 at Disney or Universal<\/span><strong>≈ \$680 to \$920<\/strong><small>One park in Christmas week, before tax, per independent sites/);
  // Universal, Dec 21 to 31: 4 x $169.99 to 4 x $179.99, Epic Universe up to 4 x $230 (trackers, Dec 20). Then its own "from" price returns.
  const uni = (day) => holidayParksPage(data, day).split('id="universal-orlando"')[1].split("</article>")[0];
  assert.match(uni("2026-12-31"), /from ≈ \$680<small>[\s\S]*Epic Universe up to ≈ \$920[\s\S]*read Dec 20/);
  assert.doesNotMatch(uni("2026-12-31"), /holiday-figure">from ≈ \$500/);
  assert.match(uni("2027-01-01"), /holiday-figure">from ≈ \$500/);
  assert.doesNotMatch(uni("2027-01-01"), /\$680|\$920|Favorite Grampy/);
  assert.match(uni("2026-12-25"), /no one-day Epic Universe price for Dec 25/);
  assert.doesNotMatch(uni("2026-12-26"), /no one-day Epic Universe price/);
  const swo = (day) => holidayParksPage(data, day).split('id="seaworld-orlando"')[1].split("</article>")[0];
  assert.match(swo("2026-12-31"), /Priciest dates:<\/strong> up to ≈ \$480 for 4 \(\$120 an adult, before tax\), per Thrill Data/);
  assert.doesNotMatch(swo("2027-01-01"), /Priciest dates/);
  assert.match(uni("2027-01-01"), /\$230 an adult for Jan 1 and 2/);
  assert.match(html, /4-pack includes parking\. Add tax and fees/);
  assert.match(html, /6 more, including Disney and Universal \(Magic Kingdom one-day tickets sold out, news sites say\)/);
  const wdw = (day) => holidayParksPage(data, day).split('id="walt-disney-world"')[1].split("</article>")[0];
  assert.match(wdw("2026-12-30"), /≈ \$746/);
  assert.doesNotMatch(wdw("2026-12-31"), /≈ \$746|\$189|sale price/);
  assert.match(wdw("2026-12-31"), /the price we had was for Dec 24 to 30/);
  assert.doesNotMatch(wdw("2026-12-25"), /Santa in all four/);
  assert.doesNotMatch(holidayParksPage(data, "2027-01-03"), /One day for 4 at Disney|\$876/);
  assert.match(holidayParksPage(data, "2027-01-02"), /<span>One day for 4 at Disneyland Resort<\/span><strong>≈ \$876</);
  assert.doesNotMatch(holidayParksPage(data, "2027-01-05"), /holiday-answer/); // only Disney left, no price: no empty box
  const bad = structuredClone(data);
  delete bad.parks.find((p) => p.id === "walt-disney-world").more_sources;
  assert.match(validateHolidayParks(bad).join(), /walt-disney-world: likely hours need a note and more_sources/);
});

test("a park leaves after its season ends", () => {
  const html = holidayParksPage(data, "2027-01-04");
  assert.doesNotMatch(html, /Hersheypark/);
  assert.match(html, /SeaWorld Orlando/);
});

test("a price past the age limit is replaced by check live, never shown as current", () => {
  const williamsburg = data.parks.find((p) => p.id === "busch-gardens-williamsburg");
  assert.equal(priceIsFresh(williamsburg, "2026-12-29"), true); // Any Day Ticket read Dec 22, sale with no end shown: shown to Dec 29 only
  assert.equal(priceIsFresh(williamsburg, "2026-12-30"), false);
  const bgwCard = (day) => holidayParksPage(data, day).split('id="busch-gardens-williamsburg"')[1].split("</article>")[0];
  assert.match(bgwCard("2026-12-16"), /holiday-figure">≈ \$280<small>tickets for 4, one day, sale price, estimate/);
  assert.match(bgwCard("2026-12-16"), /sale end not posted/);
  assert.match(bgwCard("2026-12-16"), /≈ \$134 for our family of 4/); // Santa's Fireside Feast: 2 x $45 + 2 x $22, read Dec 13
  assert.doesNotMatch(bgwCard("2026-12-30"), /\$69\.99|≈ \$280|\$44\.99/);
  assert.match(bgwCard("2026-12-30"), /read a sale price on Dec 22 but saw no end date, so check it again/); // Dec 29 is our own cutoff, not a park date
  assert.doesNotMatch(bgwCard("2026-12-30"), /showed only to/);
  const legolandFl = data.parks.find((p) => p.id === "legoland-florida"); // $69 offer read Dec 21, ends Jan 3
  assert.equal(priceIsFresh(legolandFl, "2027-01-03"), true);
  assert.equal(priceIsFresh(legolandFl, "2027-01-04"), false);
  const flCard = holidayParksPage(data, "2026-12-07").split('id="legoland-florida"')[1].split("</article>")[0];
  assert.match(flCard, /≈ \$276/);
  assert.match(flCard, /sale price to Jan 3/);
  assert.doesNotMatch(flCard, /\$59|\$236/);
  const sdc = data.parks.find((p) => p.id === "silver-dollar-city"); // tickets page read Dec 15
  assert.equal(priceIsFresh(sdc, "2027-01-02"), true);
  const sdcCard = holidayParksPage(data, "2026-12-01").split('id="silver-dollar-city"')[1].split("</article>")[0];
  assert.match(sdcCard, /holiday-figure">≈ \$380<small>[^<]*any-day price, read/);
  const sdcOn = (day) => holidayParksPage(data, day).split('id="silver-dollar-city"')[1].split("</article>")[0];
  assert.match(sdcOn("2026-12-15"), /for Dec 17, Jan 1 or Jan 2/); // 24 hours ahead
  assert.match(sdcOn("2026-12-17"), /for Jan 1 or Jan 2/);
  assert.doesNotMatch(sdcOn("2026-12-17"), /Dec 17/);
  assert.doesNotMatch(sdcOn("2027-01-01"), /Deal days/);
  assert.doesNotMatch(sdcCard, /lowest price we saw/);
  const hershey = data.parks.find((p) => p.id === "hersheypark"); // tickets page read Dec 15: fresh past the Jan 3 season end
  assert.equal(priceIsFresh(hershey, "2027-01-03"), true);
  const old = structuredClone(data);
  for (const p of old.parks) p.price_observed_on = "2026-12-01";
  const html = holidayParksPage(old, "2027-01-04"); // every price read is past 30 days or its sale end
  assert.doesNotMatch(html, /holiday-figure">(from )?≈|holiday-cost">≈/);
  assert.match(html, /Check live/);
  assert.doesNotMatch(html, /Ticket Costs for a Family of 4|lowest price first|lowest published price/);
});

test("the preschool tip drops its price when stale and the whole tip after 2026", () => {
  assert.match(holidayParksPage(data, today), /about \$150/);
  const stale = holidayParksPage(data, "2026-12-04");
  assert.doesNotMatch(stale, /about \$150/);
  assert.match(stale, /Preschool Card/);
  assert.doesNotMatch(holidayParksPage(data, "2027-01-02"), /Preschool Card/);
});

test("after every season ends the page says so and shows no park count", () => {
  const html = holidayParksPage(data, "2027-01-07"); // Disney's season ends last, Jan 6
  assert.match(html, /This season&#39;s events have ended|This season's events have ended/);
  assert.doesNotMatch(html, /at 0 US|0 parks|Hersheypark/);
});

test("the committed page matches today's render", () => {
  const committed = readFileSync(new URL(`../site/${holidayParksPath}`, import.meta.url), "utf8");
  assert.ok(committed.includes("Theme Park Christmas Events With Kids"));
  assert.equal(committed.includes("Hersheypark"), easternDate() <= "2027-01-03");
});

test("SeaWorld San Antonio sale price (read Nov 29, Cyber Monday, no end stated) shows to Nov 30 and hides after", () => {
  const sa = data.parks.find((p) => p.id === "seaworld-san-antonio");
  assert.equal(priceIsFresh(sa, "2026-11-30"), true);
  assert.equal(priceIsFresh(sa, "2026-12-01"), false);
  assert.match(holidayParksPage(data, "2026-11-30"), /about \$150/);
  const after = holidayParksPage(data, "2026-12-01");
  assert.doesNotMatch(after, /about \$150|#seaworld-san-antonio[^\n]*≈ \$200/); // Hersheypark is also ≈ $200 (Nov 28)
});

test("a sale price hides after price_until with its own reason", () => {
  // LEGOLAND California's sale was re-read Dec 15: it runs to Jan 3. The hiding rule is checked on an aged copy.
  assert.equal(priceIsFresh(data.parks.find((p) => p.id === "legoland-california"), "2027-01-03"), true);
  const aged = structuredClone(data);
  const lego = aged.parks.find((p) => p.id === "legoland-california");
  Object.assign(lego, { price_observed_on: "2026-11-30", price_until: "2026-12-06", sale_ends: "2026-12-06" });
  assert.equal(priceIsFresh(lego, "2026-12-06"), true);
  assert.equal(priceIsFresh(lego, "2026-12-07"), false);
  const card = holidayParksPage(aged, "2026-12-07").match(/<article id="legoland-california"[\s\S]*?<\/article>/)[0];
  assert.doesNotMatch(card, /\$69|\$276|too old to show/);
  assert.match(card, /sale price we read on Nov 30 showed only to Dec 6; it may have ended/);
});

test("a stated sale end shows on the visible price line", () => {
  const card = holidayParksPage(data, "2026-12-16").match(/<article id="legoland-california"[\s\S]*?<\/article>/)[0];
  assert.match(card, /one day, sale price to Jan 3, estimate/);
});

test("an ended pass check links its brand's pass guide instead (G13 rank 36)", () => {
  const data = holidayParksData();
  const checks = [
    { id: "busch-gardens-tampa-2027-fun-card", expires_on: "2026-12-06", category: "Theme park pass", operator: "Busch Gardens Tampa Bay" },
    { id: "seaworld-orlando-2027-fun-card", expires_on: "2026-12-13", category: "Theme park pass", operator: "SeaWorld Orlando" }
  ];
  const section = holidayParksPage(data, "2026-12-10", checks).split('id="holiday-pass-title"')[1].split("</section>")[0];
  assert.match(section, /href="\.\.\/deals\/busch-gardens-passes\.html">Busch Gardens passes for a family of 4</);
  assert.match(section, /the last prices we saw for each park&#39;s pass, and when it beat day tickets/);
  assert.doesNotMatch(section, /busch-gardens-tampa-2027-fun-card/);
  const withOpen = holidayParksPage(data, "2026-12-10", [...checks, { id: "busch-gardens-williamsburg-2027-fun-card", expires_on: "2026-12-31", category: "Theme park pass", operator: "Busch Gardens Williamsburg" }]);
  assert.match(withOpen, /what each park&#39;s pass costs, and when it beats day tickets/);
  assert.match(section, /href="\.\.\/deals\/seaworld-orlando-2027-fun-card\.html">/);
});

test("Dec 31 tips leave the San Diego area park cards on Jan 1", () => {
  const card = (id, day) => holidayParksPage(data, day).match(new RegExp(`<article id="${id}"[\\s\\S]*?</article>`))[0];
  for (const id of ["seaworld-san-diego", "legoland-california"]) {
    assert.match(card(id, "2026-12-31"), /Thu Dec 31/, id);
    assert.doesNotMatch(card(id, "2027-01-01"), /Dec 31|fireworks night left/, id);
  }
});

test("Christmas Eve and Day: each park's own answer, gone after the day", () => {
  const rows = (day) => [...(holidayParksPage(data, day).match(/<tbody>([\s\S]*?)<\/tbody>/)[1]).matchAll(/<tr>.*?<\/tr>/g)].map((m) => m[0]);
  const row = (id, day) => rows(day).find((x) => x.includes(`#${id}"`));
  assert.match(row("busch-gardens-tampa", "2026-12-16"), /9 a\.m\. to 8 p\.m\..*9 a\.m\. to 10 p\.m\./);
  assert.match(row("hersheypark", "2026-12-16"), /<strong>Closed<\/strong>/);
  assert.match(row("knotts-berry-farm", "2026-12-16"), /Likely open<small>10 a\.m\. to 7 p\.m\..*Likely closed/);
  assert.match(row("six-flags-great-adventure", "2026-12-16"), /Likely open<small>1 to 7 p\.m\..*Likely closed/); // independent guides, re-read Dec 22
  const unread = structuredClone(data);
  unread.parks.find((p) => p.id === "six-flags-great-adventure").xmas.dec25 = { status: "unread" };
  const unreadRows = [...(holidayParksPage(unread, "2026-12-16").match(/<tbody>([\s\S]*?)<\/tbody>/)[1]).matchAll(/<tr>.*?<\/tr>/g)].map((m) => m[0]);
  assert.match(unreadRows.find((x) => x.includes("#six-flags-great-adventure\"")), />Check</);
  assert.match(holidayParksPage(unread, "2026-12-24"), /No answer found:<\/strong> New Jersey: <a href="#six-flags-great-adventure">/);
  assert.match(row("walt-disney-world", "2026-12-16"), /Magic Kingdom tickets sold out/);
  const eve = holidayParksPage(data, "2026-12-24");
  assert.match(eve, /<th scope="col">Dec 24<\/th><th scope="col">Dec 25<\/th>/);
  assert.match(eve, /Open Christmas Day:<\/strong> Florida: [^\n]*Virginia: <a href="#busch-gardens-williamsburg">/);
  assert.match(eve, /Closed Christmas Day:<\/strong> Pennsylvania: <a href="#hersheypark">/);
  assert.doesNotMatch(eve, /No answer found:/);
  assert.match(row("legoland-california", "2026-12-16"), /Likely open<small>/);
  const day = holidayParksPage(data, "2026-12-25");
  for (const html of [holidayParksPage(data, "2026-12-16"), eve, day]) assert.doesNotMatch(html, /p\.m\.\./);
  assert.match(eve, /All about Santa/);
  assert.doesNotMatch(day, /All about Santa|Santa on select nights|Breakfast with Santa, select/);
  assert.match(day, /Santa&#39;s photos ended Dec 24/);
  assert.doesNotMatch(day, /<th scope="col">Dec 24<|<strong>Christmas:<\/strong> Dec 24/);
  assert.doesNotMatch(eve.split("Open Christmas Day:")[1].split("<strong>Closed Christmas Day")[0].split("<strong>Likely open")[0], /LEGOLAND California|SeaWorld San Diego/); // their pages do not name the day
  assert.match(day, /<th scope="col">Dec 25</);
  const after = holidayParksPage(data, "2026-12-26");
  assert.doesNotMatch(after, /<th scope="col">Dec 2[45]|Open Christmas Day|<strong>Christmas:/);
  assert.match(after, /<th scope="col">Dec&nbsp;26 to&nbsp;30</);
  assert.match(row("disneyland", "2026-12-26"), /8 a\.m\. to midnight/);
  assert.match(holidayParksPage(data, "2026-12-31"), /<th scope="col">Season</);
  assert.match(eve, /Closed Christmas Day:<\/strong> Pennsylvania: <a href="#hersheypark">[^\n]*Likely closed:<\/strong> New Jersey: <a href="#six-flags-great-adventure">[^\n]*California: <a href="#knotts-berry-farm">/);
  const bad = structuredClone(data);
  delete bad.parks[0].xmas.dec25;
  bad.parks[1].xmas.dec24 = { status: "unread", hours: "x" };
  assert.equal(validateHolidayParks(bad).length, 2);
});

test("the lowest-ticket pick describes the park it names; parks without a price come last", () => {
  const html = holidayParksPage(data, "2026-12-16");
  assert.match(html, /Lowest price we confirmed:<\/strong> <a href="#six-flags-great-adventure">[^<]*<\/a>\. The event comes with the park ticket/);
  assert.doesNotMatch(html, /separate event ticket, so/);
  assert.equal(openParks(data, "2026-12-16").at(-1).id, "seaworld-san-antonio");
});

test("every park has Dec 26 to 30 hours and a ticket button to its own site (12-19)", () => {
  for (const day of ["2026-12-26", "2026-12-28", "2026-12-30"]) {
    const html = holidayParksPage(data, day);
    const rows = [...html.match(/<tbody>([\s\S]*?)<\/tbody>/)[1].matchAll(/<tr>.*?<\/tr>/g)].map((m) => m[0]);
    assert.equal(rows.length, 14);
    for (const row of rows) assert.match(row, /holiday-when"><small>[^<]*[ap]\.m\.|holiday-when"><small>[^<]*midnight/, row);
    assert.doesNotMatch(html, /"Check" means/);
  }
  const card = (id, day) => holidayParksPage(data, day).match(new RegExp(`<article id="${id}"[\\s\\S]*?</article>`))[0];
  assert.match(card("busch-gardens-williamsburg", "2026-12-27"), /Dec 26 to 30:<\/strong> noon to 10 p\.m\. Dec 26 and 27, then 2 to 10 p\.m\./);
  assert.match(card("busch-gardens-williamsburg", "2026-12-28"), /Dec 26 to 30:<\/strong> 2 to 10 p\.m\./);
  assert.match(card("busch-gardens-williamsburg", "2026-12-31"), /fireworks at 9:15 p\.m\./);
  assert.doesNotMatch(card("busch-gardens-williamsburg", "2027-01-01"), /fireworks at 9:15/);
  const html = holidayParksPage(data, "2026-12-19");
  assert.equal([...html.matchAll(/class="holiday-ticket"><a class="button secondary" href="https:/g)].length, 14);
  assert.match(card("walt-disney-world", "2026-12-19"), /class="button secondary" href="https:\/\/disneyworld\.disney\.go\.com\//);
  assert.match(card("seaworld-san-antonio", "2026-12-24"), /Dec 24 and 25: open, 1 to 9 p\.m\., per a tracker\./);
  const bad = structuredClone(data);
  bad.parks.find((p) => p.id === "walt-disney-world").ticket_url = "https://ropedropplanner.com/wdw/ticket-prices";
  assert.match(validateHolidayParks(bad).join(), /walt-disney-world: ticket_url must be the park's own/);
});
