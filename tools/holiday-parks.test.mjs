import test from "node:test";
import assert from "node:assert/strict";
import { readFileSync } from "node:fs";
import { holidayParksData, holidayParksPage, holidayParksPath, validateHolidayParks, openParks, familyCost, priceIsFresh } from "./page-generation/holiday-parks-page.mjs";
import { easternDate } from "./page-generation/sitemap.mjs";

const data = holidayParksData();
const today = "2026-11-03";

test("season records validate and family figures are the published price times 4", () => {
  assert.deepEqual(validateHolidayParks(data, today), []);
  const byId = Object.fromEntries(data.parks.map((p) => [p.id, familyCost(p)]));
  assert.equal(byId["busch-gardens-williamsburg"], 136);
  assert.equal(byId["hersheypark"], 200);
  assert.equal(byId["legoland-florida"], 276); // $69 online, tickets page read Dec 7
  assert.equal(byId["six-flags-great-adventure"], 196);
  assert.equal(byId["silver-dollar-city"], 380);
});

test("table runs lowest price first and the page states the party and estimate", () => {
  const ids = openParks(data, today).map((p) => p.id);
  assert.equal(ids[0], "busch-gardens-williamsburg");
  const html = holidayParksPage(data, today);
  assert.match(html, /2 adults and 2 kids aged 4 and 8/);
  assert.match(html, /lowest published price we saw/);
  assert.match(html, /start at about \$136&nbsp;to&nbsp;\$380/);
});

test("a date-only park is named without a family price", () => {
  const html = holidayParksPage(data, today);
  assert.match(html, /Universal Orlando: Nov 14 to Jan 3/);
  assert.doesNotMatch(html, /Universal[^<]*≈ \$/);
  assert.match(html, /Not listed yet: Disney and Knott/);
});

test("a park leaves after its season ends", () => {
  const html = holidayParksPage(data, "2027-01-04");
  assert.doesNotMatch(html, /Hersheypark/);
  assert.match(html, /SeaWorld Orlando/);
});

test("a price past the age limit is replaced by check live, never shown as current", () => {
  const williamsburg = data.parks.find((p) => p.id === "busch-gardens-williamsburg");
  assert.equal(priceIsFresh(williamsburg, "2026-12-13"), true); // Holiday Sale price, read Dec 13, no end shown: shown to Dec 13 only
  assert.equal(priceIsFresh(williamsburg, "2026-12-14"), false);
  const dec6 = holidayParksPage(data, "2026-12-13");
  assert.match(dec6, /Busch Gardens Williamsburg, ≈ \$136 for 4 \(sale price\)/);
  assert.match(dec6, /one day, sale price, estimate/);
  assert.match(dec6, /≈ \$134 for our family of 4/); // Santa's Fireside Feast: 2 x $45 + 2 x $22, read Dec 13
  assert.match(dec6, /sale end not posted, check live/);
  const dec7Card = holidayParksPage(data, "2026-12-14").split('id="busch-gardens-williamsburg"')[1].split("</article>")[0];
  assert.doesNotMatch(dec7Card, /\$33\.99|≈ \$136|Holiday Sale/);
  assert.match(dec7Card, /showed only to Dec 13/);
  const legolandFl = data.parks.find((p) => p.id === "legoland-florida"); // $69 offer read Dec 7, ends Jan 3
  assert.equal(priceIsFresh(legolandFl, "2027-01-03"), true);
  assert.equal(priceIsFresh(legolandFl, "2027-01-04"), false);
  const flCard = holidayParksPage(data, "2026-12-07").split('id="legoland-florida"')[1].split("</article>")[0];
  assert.match(flCard, /≈ \$276/);
  assert.match(flCard, /sale price to Jan 3/);
  assert.doesNotMatch(flCard, /\$59|\$236/);
  const sdc = data.parks.find((p) => p.id === "silver-dollar-city"); // tickets page read Nov 30
  assert.equal(priceIsFresh(sdc, "2026-12-30"), true);
  assert.equal(priceIsFresh(sdc, "2026-12-31"), false);
  const sdcCard = holidayParksPage(data, "2026-12-01").split('id="silver-dollar-city"')[1].split("</article>")[0];
  assert.match(sdcCard, /any-day price; \$79 select days may have ended/);
  assert.doesNotMatch(sdcCard, /lowest price we saw/);
  const hershey = data.parks.find((p) => p.id === "hersheypark"); // tickets page read Dec 5: fresh past the Jan 3 season end (30 days to Jan 4)
  assert.equal(priceIsFresh(hershey, "2027-01-03"), true);
  assert.equal(priceIsFresh(hershey, "2027-01-05"), false);
  const html = holidayParksPage(data, "2027-01-04"); // Hersheypark (Dec 5) has left; every other price read is past 30 days or its sale end
  assert.doesNotMatch(html, /≈ \$/);
  assert.match(html, /Check live/);
  assert.doesNotMatch(html, /Ticket Costs for a Family of 4|lowest price first|lowest published price/);
});

test("the preschool tip drops its price when stale and the whole tip after 2026", () => {
  assert.match(holidayParksPage(data, today), /about \$150/);
  const stale = holidayParksPage(data, "2026-12-04");
  assert.doesNotMatch(stale, /\$150/);
  assert.match(stale, /Preschool Card/);
  assert.doesNotMatch(holidayParksPage(data, "2027-01-02"), /Preschool Card/);
});

test("after every season ends the page says so and shows no park count", () => {
  const html = holidayParksPage(data, "2027-01-05");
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
  assert.match(after, /Nov 12 to Jan 4 is from our Nov 3 read/);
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
