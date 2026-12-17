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
  const tuesdayLines = ({ row, ...rest }) => Object.values(rest);
  for (const [day, dates] of [["2026-12-17", "Dec 22 and 29"], ["2026-12-22", "Dec 22 and 29"], ["2026-12-23", "Dec 29"], ["2026-12-29", "Dec 29"]]) {
    for (const value of tuesdayLines(chicagoHolidayWording(day))) assert.ok(value.includes(`open ${dates}`), `${day}: ${value}`);
  }
  for (const day of ["2026-12-30", "2027-01-04"]) for (const value of tuesdayLines(chicagoHolidayWording(day))) assert.doesNotMatch(value, /Dec 2[29]|but open/);
});

test("passed days drop and the box leaves after January 3", () => {
  assert.match(labels("2026-12-17"), /Dec 21 to 23.*Christmas Eve.*Christmas Day.*New Year's Eve.*New Year's Day/);
  assert.doesNotMatch(labels("2026-12-25"), /Dec 21|Christmas Eve/);
  assert.equal(labels("2026-12-31"), "New Year's Eve, Thu Dec 31 | New Year's Day, Fri Jan 1 | Jan 2 and 3");
  assert.equal(labels("2027-01-03"), "Jan 2 and 3");
  assert.doesNotMatch(renderChicagoHolidayHours("2026-12-26"), /Dec 24|Christmas Eve/);
  assert.equal(renderChicagoHolidayHours("2027-01-04"), "");
  assert.doesNotMatch(chicagoHolidayWording("2027-01-04").catch, /Zoo gates/);
});

test("hours match the dated record, and the Navy Pier conflict shows on both short days", () => {
  const open = (day, label) => holidayDays(day).find((row) => row.label.startsWith(label)).open;
  assert.deepEqual(open("2026-12-17", "Dec 21").map(([name, hours]) => `${name} ${hours}`), ["Children's Museum 10 to 5", "Griffin science museum 9:30 to 5:30", "Field Museum 9 to 5", "Lincoln Park Zoo 10 to 3:30"]);
  for (const label of ["Christmas Eve", "New Year's Eve"]) {
    const [museum, griffin] = open("2026-12-17", label);
    assert.equal(museum[1], "10 to 2");
    assert.match(museum[2], /Navy Pier.*lists 11/);
    assert.equal(griffin[1], "9:30 to 4");
  }
  assert.deepEqual(open("2026-12-17", "Christmas Day").map(([name]) => name), ["Lincoln Park Zoo"]);
  assert.equal(open("2026-12-17", "New Year's Day")[0][1], "noon to 5");
});
