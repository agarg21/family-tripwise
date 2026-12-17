import assert from "node:assert/strict";
import { readFileSync } from "node:fs";
import test from "node:test";
import { buildDay, chicagoHolidayWording, holidayDays, renderChicagoHolidayHours } from "./page-generation/chicago-winter-hours.mjs";

const pages = ["things-to-do/chicago-with-kids.html", "family-itinerary/chicago-with-kids.html"];
const read = (path) => readFileSync(new URL(`../site/${path}`, import.meta.url), "utf8");
const labels = (day) => holidayDays(day).map((row) => row.label).join(" | ");

test("both Chicago guides show today's holiday hours once, above the review note", () => {
  const box = renderChicagoHolidayHours(buildDay());
  for (const path of pages) {
    const html = read(path);
    assert.equal((html.match(/id="holiday-hours"/g) || []).length, box ? 1 : 0, path);
    if (box) assert.ok(html.includes(box), path);
    if (box) assert.ok(html.indexOf('id="holiday-hours"') < html.indexOf('aria-label="Review status"'), path);
  }
});

test("the Children's Museum Tuesday exception shows only while an open Tuesday is ahead", () => {
  for (const [day, dates] of [["2026-12-17", "Dec 22 and 29"], ["2026-12-22", "Dec 22 and 29"], ["2026-12-23", "Dec 29"], ["2026-12-29", "Dec 29"]]) {
    for (const value of Object.values(chicagoHolidayWording(day))) assert.ok(value.includes(`open ${dates}`), `${day}: ${value}`);
  }
  for (const day of ["2026-12-30", "2027-01-04"]) for (const value of Object.values(chicagoHolidayWording(day))) assert.doesNotMatch(value, /Dec 2[29]|but open/);
});

test("passed days drop and the box leaves after January 3", () => {
  assert.match(labels("2026-12-17"), /Dec 21 to 23.*Christmas Eve.*Christmas Day.*New Year's Eve.*New Year's Day/);
  assert.doesNotMatch(labels("2026-12-25"), /Dec 21|Christmas Eve/);
  assert.equal(labels("2026-12-31"), "Jan 2 and 3 | New Year's Eve, Thu Dec 31 | New Year's Day, Fri Jan 1");
  assert.equal(labels("2027-01-03"), "Jan 2 and 3");
  assert.doesNotMatch(renderChicagoHolidayHours("2026-12-26"), /Dec 24|Santa/);
  assert.equal(renderChicagoHolidayHours("2027-01-04"), "");
  assert.doesNotMatch(chicagoHolidayWording("2027-01-04").catch, /Zoo gates/);
});
