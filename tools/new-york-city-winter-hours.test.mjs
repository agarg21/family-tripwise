import assert from "node:assert/strict";
import { readFileSync } from "node:fs";
import test from "node:test";
import { buildDay } from "./page-generation/holiday-hours-box.mjs";
import { newYorkHolidayVenues, newYorkHolidayWording, newYorkMlkVenues, renderNewYorkHolidayHours } from "./page-generation/new-york-city-winter-hours.mjs";

const pages = ["things-to-do/new-york-city-with-kids.html", "family-itinerary/new-york-city-with-kids.html"];
const read = (path) => readFileSync(new URL(`../site/${path}`, import.meta.url), "utf8");
const row = (day, name) => newYorkHolidayVenues(day).find((item) => item.venue.includes(name));

test("both New York guides show today's holiday hours once, above the review note", () => {
  const box = renderNewYorkHolidayHours(buildDay());
  for (const path of pages) {
    const html = read(path);
    assert.equal((html.match(/id="holiday-hours"/g) || []).length, box ? 1 : 0, path);
    if (!box) continue;
    assert.ok(html.includes(box), path);
    assert.ok(html.indexOf('id="holiday-hours"') < html.indexOf('aria-label="Review status"'), path);
  }
});

test("closed days match the dated record", () => {
  const closed = (name) => row("2026-12-17", name).closed;
  assert.equal(closed("Children's Museum"), "Closed Dec 21, Dec 25, Dec 28 and Jan 1.");
  assert.equal(closed("Natural History"), "Closed Dec 25.");
  assert.equal(closed("Intrepid"), "Closed Dec 25.");
  assert.equal(closed("Transit"), "Closed Dec 21, Dec 22, Dec 25, Dec 28, Dec 29 and Jan 1.");
  assert.equal(closed("Hall of Science"), "Closed Dec 21 and Dec 22.");
  assert.equal(closed("Bronx Zoo"), "Closed Dec 25 and Jan 1.");
  assert.equal(closed("Statue"), "Closed Dec 25.");
  // No page lists the Hall of Science as open or closed on Dec 25, so the box says so.
  assert.match(renderNewYorkHolidayHours("2026-12-17"), /Not confirmed:<\/strong> the Hall of Science on Dec 25/);
});

test("the zoo's noon cut-off covers only its Holiday Lights dates", () => {
  assert.match(row("2026-12-17", "Bronx").note, /Dec 18-23, Dec 26-31 and Jan 2-3/);
  assert.match(row("2026-12-24", "Bronx").note, /by noon on Dec 26-31 and Jan 2-3/);
  assert.match(row("2027-01-01", "Bronx").note, /by noon on Jan 2-3:/);
});

test("every day's box reads as whole sentences", () => {
  for (let time = Date.parse("2026-12-17"); time <= Date.parse("2027-01-03"); time += 864e5) {
    const box = renderNewYorkHolidayHours(new Date(time).toISOString().slice(0, 10));
    assert.match(box, /Not confirmed:<\/strong> (the Hall of Science|any early closing|Top of the Rock)/);
    assert.doesNotMatch(box, /undefined|NaN|, ,| on :|Closed \./);
  }
});

test("passed days drop and the box leaves after January 3", () => {
  assert.equal(row("2026-12-29", "Children's Museum").closed, "Closed Jan 1.");
  assert.doesNotMatch(renderNewYorkHolidayHours("2026-12-26"), /Christmas Day|Dec 2[0-5]\b/);
  assert.doesNotMatch(renderNewYorkHolidayHours("2027-01-02"), /New Year's Day|Dec 2\d|Dec 3\d/);
  assert.equal(row("2027-01-03", "Natural History").note, "");
  assert.doesNotMatch(renderNewYorkHolidayHours("2027-01-04"), /holiday hours, |Jan\u00a03/);
  assert.match(newYorkHolidayWording("2026-12-17").museum, /including Dec 21 and 28/);
  assert.match(newYorkHolidayWording("2026-12-22").museum, /including Dec 28/);
  assert.doesNotMatch(newYorkHolidayWording("2026-12-29").museum, /Dec/);
  assert.equal(newYorkHolidayWording("2027-01-19").zoo, "");
  assert.equal(newYorkHolidayWording("2027-01-19").glance, "");
});

test("MLK weekend box shows Jan 4 to Jan 18 from its dated record, then leaves", () => {
  assert.equal(renderNewYorkHolidayHours("2027-01-03").includes("MLK"), false);
  const box = renderNewYorkHolidayHours("2027-01-04");
  assert.match(box, /MLK weekend hours, Jan\u00a016 to 18/);
  assert.match(box, /Venue pages read Jan 2, 2027\./);
  const mlk = (day, name) => newYorkMlkVenues(day).find((item) => item.venue.includes(name));
  assert.equal(mlk("2027-01-04", "Bronx Zoo").closed, "Closed Mon Jan 18 (MLK Day).");
  assert.equal(mlk("2027-01-04", "Transit").closed, "Closed Mon Jan 18.");
  assert.equal(mlk("2027-01-04", "Children's Museum").closed, "");
  assert.equal(mlk("2027-01-04", "Hall of Science").closed, "");
  assert.match(mlk("2027-01-16", "Natural History").note, /till 8 on Sat Jan 16/);
  assert.equal(mlk("2027-01-17", "Natural History").note, "");
  assert.match(newYorkHolidayWording("2027-01-10").zoo, /closed Mon Jan 18/);
  assert.match(newYorkHolidayWording("2027-01-18").glance, /MLK weekend hours/);
  assert.match(newYorkHolidayWording("2027-01-10").museum, /open Mon Jan 18/);
  assert.doesNotMatch(newYorkHolidayWording("2027-01-19").museum, /Jan 18/);
  assert.equal(renderNewYorkHolidayHours("2027-01-19"), "");
  for (let time = Date.parse("2027-01-04"); time <= Date.parse("2027-01-18"); time += 864e5) {
    const html = renderNewYorkHolidayHours(new Date(time).toISOString().slice(0, 10));
    assert.doesNotMatch(html, /undefined|NaN|, ,| on :|Closed \./);
  }
});
