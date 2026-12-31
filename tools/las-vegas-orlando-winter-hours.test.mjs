import assert from "node:assert/strict";
import { readFileSync } from "node:fs";
import test from "node:test";
import { buildDay } from "./page-generation/holiday-hours-box.mjs";
import { lasVegasHolidayVenues, lasVegasHolidayWording, renderLasVegasHolidayHours, springsPreserveOffer } from "./page-generation/las-vegas-winter-hours.mjs";
import { orlandoHolidayVenues, renderOrlandoHolidayHours } from "./page-generation/orlando-winter-hours.mjs";

const pages = {
  "things-to-do/las-vegas-with-kids.html": renderLasVegasHolidayHours,
  "family-itinerary/las-vegas-with-kids.html": renderLasVegasHolidayHours,
  "things-to-do/orlando-with-kids.html": renderOrlandoHolidayHours
};
const read = (path) => readFileSync(new URL(`../site/${path}`, import.meta.url), "utf8");
const vegas = (day, name) => lasVegasHolidayVenues(day).find((item) => item.venue.includes(name));
const orlando = (day, name) => orlandoHolidayVenues(day).find((item) => item.venue.includes(name));

test("Las Vegas and Orlando guides show today's holiday hours once, above the review note", () => {
  for (const [path, render] of Object.entries(pages)) {
    const html = read(path);
    const box = render(buildDay());
    assert.equal((html.match(/id="holiday-hours"/g) || []).length, box ? 1 : 0, path);
    if (!box) continue;
    assert.ok(html.includes(box), path);
    assert.ok(html.indexOf('id="holiday-hours"') < html.indexOf('aria-label="Review status"'), path);
  }
});

test("closed days match the dated record", () => {
  assert.equal(vegas("2026-12-17", "DISCOVERY").closed, "Closed Dec 24, Dec 25 and Jan 1.");
  assert.equal(vegas("2026-12-17", "Springs").closed, "Closed Dec 22, Dec 23, Dec 25, Dec 29 and Dec 30.");
  assert.equal(orlando("2026-12-17", "Science").closed, "Closed Dec 24 and Dec 25.");
  for (const name of ["Crayola", "Kennedy", "Leu", "boat tour"]) assert.equal(orlando("2026-12-17", name).closed, "Closed Dec 25.", name);
  assert.equal(orlando("2026-12-17", "Gatorland").closed, "");
});

test("New Year's Eve never sends families to Fremont Street or a regular museum visit", () => {
  for (const day of ["2026-12-17", "2026-12-26", "2026-12-31"]) {
    assert.match(renderLasVegasHolidayHours(day), /Skip Fremont Street: its party is 21 and over, its own page says/);
    assert.match(vegas(day, "DISCOVERY").note, /Dec 31: ticketed party/);
    assert.match(lasVegasHolidayWording(day).dayTwo, /Dec 31/);
  }
  // Source read dates ("(read Dec 30)") are not event dates; strip them before checking for passed days.
  assert.doesNotMatch(renderLasVegasHolidayHours("2027-01-01").replace(/\(read [^)]*\)/g, ""), /21 and over|21-and-over|Dec 3\d|Dec 2\d/);
});

test("Kennedy Space Center and Crayola hours follow their dated lists", () => {
  assert.equal(orlando("2026-12-17", "Crayola").note, "To 8 on Dec 19, Dec 21-23, Dec 26-30 and Jan 2. To 6 on Dec 20, Dec 31, Jan 1 and Jan 3. To 4 on Dec 24.");
  assert.equal(orlando("2026-12-17", "Kennedy").note, "To 7 on Dec 20-24 and Dec 26-30. To 6 on Dec 31-Jan 3. To 5 on Dec 19. Last entry an hour before closing.");
  assert.equal(orlando("2026-12-25", "Kennedy").note, "To 7 on Dec 26-30. To 6 on Dec 31-Jan 3. Last entry an hour before closing.");
  assert.equal(orlando("2027-01-02", "Kennedy").note, "To 6 on Dec 31-Jan 3. Last entry an hour before closing.");
});

test("every day's box reads as whole sentences, and all of it leaves after January 3", () => {
  for (let time = Date.parse("2026-12-17"); time <= Date.parse("2027-01-03"); time += 864e5) {
    const day = new Date(time).toISOString().slice(0, 10);
    for (const render of [renderLasVegasHolidayHours, renderOrlandoHolidayHours]) assert.doesNotMatch(render(day), /undefined|NaN|, ,|Closed \.|\(\)/, day);
  }
  assert.equal(orlando("2027-01-03", "Crayola").note, "To 6 on Jan 3.");
  assert.equal(vegas("2027-01-03", "garden").hours, "Check hours");
  assert.equal(lasVegasHolidayWording("2027-01-01").dayTwo, "not a Monday or Jan 1");
  assert.equal(renderLasVegasHolidayHours("2027-01-04"), "");
  assert.equal(renderOrlandoHolidayHours("2027-01-04"), "");
  assert.deepEqual(lasVegasHolidayWording("2027-01-04"), { glance: "", dayTwo: "not a Monday", dayTwoTip: "Not a Monday.", party: "" });
});

test("claims the pages cannot confirm stay hedged, and links land", () => {
  assert.match(vegas("2026-12-25", "Red Rock").note, /closes at noon, another says last entry is noon/);
  assert.doesNotMatch(vegas("2026-12-26", "Red Rock").note, /Dec 25/);
  assert.match(orlando("2026-12-17", "swan").note, /doesn't mention holidays/);
  assert.match(renderOrlandoHolidayHours("2026-12-17"), /call to confirm/);
  for (const city of ["las-vegas", "orlando"]) for (const id of ["holiday-xmas-title", "new-years-eve"]) {
    if (buildDay() <= "2026-12-24") assert.ok(read(`holidays/${city}-christmas-with-kids.html`).includes(`id="${id}"`), `${city} ${id}`);
  }
});

test("Springs Preserve's free-child offer leaves the Las Vegas guides after Jan 31, 2027", () => {
  assert.equal(springsPreserveOffer("x", "2027-01-31"), "x");
  assert.equal(springsPreserveOffer("x", "2027-02-01"), "");
});
