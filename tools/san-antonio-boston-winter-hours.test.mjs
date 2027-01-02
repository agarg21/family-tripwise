import assert from "node:assert/strict";
import { readFileSync } from "node:fs";
import test from "node:test";
import { buildDay } from "./page-generation/holiday-hours-box.mjs";
import { renderSanAntonioHolidayHours, sanAntonioHolidayVenues, sanAntonioHolidayWording } from "./page-generation/san-antonio-winter-hours.mjs";
import { bostonHolidayVenues, bostonMlkVenues, renderBostonHolidayHours } from "./page-generation/boston-winter-hours.mjs";

const pages = {
  "things-to-do/san-antonio-with-kids.html": renderSanAntonioHolidayHours,
  "family-itinerary/san-antonio-with-kids.html": renderSanAntonioHolidayHours,
  "family-itinerary/boston-with-kids.html": renderBostonHolidayHours
};
const read = (path) => readFileSync(new URL(`../site/${path}`, import.meta.url), "utf8");
const antonio = (today, name) => sanAntonioHolidayVenues(today).find((item) => item.venue === name);
const boston = (today, name) => bostonHolidayVenues(today).find((item) => item.venue === name);

test("San Antonio and Boston guides show today's holiday hours once", () => {
  for (const [path, render] of Object.entries(pages)) {
    const html = read(path);
    const box = render(buildDay());
    assert.equal((html.match(/id="holiday-hours"/g) || []).length, box ? 1 : 0, path);
    if (box) assert.ok(html.includes(box), path);
  }
  assert.ok(read("family-itinerary/san-antonio-with-kids.html").includes(sanAntonioHolidayWording(buildDay()).backup));
  assert.ok(read("things-to-do/san-antonio-with-kids.html").includes(sanAntonioHolidayWording(buildDay()).doseumTable));
});

test("San Antonio closures drop by day and the undated Witte notice is never stated as fact", () => {
  assert.equal(antonio("2026-12-17", "The DoSeum").closed, "Closed Tue Dec 22, Dec 24, Dec 25, Tue Dec 29 and Dec 31.");
  assert.equal(antonio("2026-12-26", "The DoSeum").closed, "Closed Tue Dec 29 and Dec 31.");
  assert.match(antonio("2026-12-23", "The DoSeum").note, /Closes at 4 on Dec 23/);
  assert.doesNotMatch(antonio("2026-12-24", "The DoSeum").note, /Dec 23/);
  assert.equal(antonio("2026-12-17", "Witte Museum").closed, "Closed Dec 24, Dec 25 and Jan 1. May also close Dec 22 and 23: its notice shows no year, so call first.");
  assert.doesNotMatch(antonio("2026-12-24", "Witte Museum").closed, /May also|Dec 2[23]/);
  assert.match(renderSanAntonioHolidayHours("2026-12-22"), /Tue Dec 22:[\s\S]*Thu Dec 24:/);
  assert.doesNotMatch(renderSanAntonioHolidayHours("2026-12-25"), /Thu Dec 24:/);
  assert.match(renderBostonHolidayHours("2026-12-23"), /<strong>Tue Dec 29:/);
  assert.doesNotMatch(renderBostonHolidayHours("2026-12-30"), /Dec 29/);
  assert.doesNotMatch(renderSanAntonioHolidayHours("2026-12-23"), /Tue Dec 22/);
});

test("San Antonio page wording follows the closures and returns to normal", () => {
  assert.equal(sanAntonioHolidayWording("2026-12-17").doseumAlso, " It's also closed Dec 24, 25 and 31.");
  assert.equal(sanAntonioHolidayWording("2026-12-26").doseumTable, "closed Tuesdays; also closed Dec 31");
  assert.match(sanAntonioHolidayWording("2026-12-25").backup, /may close Dec 22 and 23/);
  assert.equal(sanAntonioHolidayWording("2026-12-26").backup, "If that doesn't work, use the zoo or Witte (check their hours).");
  assert.doesNotMatch(Object.values(sanAntonioHolidayWording("2027-01-04")).join(" "), /Dec /);
});

test("Boston hours follow each official page and drop by day", () => {
  assert.equal(boston("2026-12-17", "New England Aquarium").hours, "9 to 5");
  assert.equal(boston("2026-12-26", "New England Aquarium").hours, "9 to 6");
  assert.equal(boston("2026-12-26", "New England Aquarium").note, "");
  assert.equal(boston("2026-12-26", "New England Aquarium").closed, "");
  assert.equal(boston("2026-12-22", "USS Constitution ship").closed, "Closed Dec 22, Dec 25, Dec 28, Dec 29 and Jan 1.");
  assert.equal(boston("2026-12-30", "Boston Children's Museum").note, "Opens at 10 on Jan 2.");
  assert.match(renderBostonHolidayHours("2026-12-25"), /Christmas Day:/);
  assert.doesNotMatch(renderBostonHolidayHours("2026-12-26"), /Christmas Day:|Dec 2[45]/);
  // Every dated closed day is the weekday the rule names: Tuesdays for the museum, Monday or Tuesday for the ship.
  for (const day of ["2026-12-22", "2026-12-29"]) assert.equal(new Date(`${day}T12:00Z`).getUTCDay(), 2);
  for (const day of ["2026-12-21", "2026-12-28"]) assert.equal(new Date(`${day}T12:00Z`).getUTCDay(), 1);
});

test("both boxes leave after January 3", () => {
  assert.notEqual(renderBostonHolidayHours("2027-01-03"), "");
  assert.notEqual(renderSanAntonioHolidayHours("2027-01-03"), "");
  assert.doesNotMatch(renderBostonHolidayHours("2027-01-04"), /holiday hours|Jan\u00a03/);
  assert.equal(renderSanAntonioHolidayHours("2027-01-04"), "");
});

test("Boston MLK weekend box shows Jan 4 to Jan 18 from its dated record, then leaves", () => {
  assert.equal(renderBostonHolidayHours("2027-01-03").includes("MLK"), false);
  const box = renderBostonHolidayHours("2027-01-04");
  assert.match(box, /Boston MLK weekend hours, Jan\u00a016 to 18/);
  assert.match(box, /Official pages read Jan 2, 2027/);
  const lead = box.slice(0, box.indexOf("<ul>"));
  assert.match(lead, /Aquarium and the Children&#39;s Museum haven&#39;t posted|Aquarium and the Children's Museum haven't posted/);
  const mlk = (day, name) => bostonMlkVenues(day).find((item) => item.venue === name);
  assert.equal(mlk("2027-01-04", "USS Constitution ship").closed, "Closed Mon Jan 18 (MLK Day).");
  assert.equal(mlk("2027-01-04", "USS Constitution Museum").closed, "");
  assert.equal(mlk("2027-01-18", "Museum of Science").closed, "");
  assert.equal(new Date("2027-01-18T12:00Z").getUTCDay(), 1);
  assert.equal(renderBostonHolidayHours("2027-01-19"), "");
  for (let time = Date.parse("2027-01-04"); time <= Date.parse("2027-01-18"); time += 864e5) {
    const html = renderBostonHolidayHours(new Date(time).toISOString().slice(0, 10));
    assert.doesNotMatch(html, /undefined|NaN|, ,| on :|Closed \./);
  }
});
