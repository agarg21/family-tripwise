import assert from "node:assert/strict";
import { readFileSync } from "node:fs";
import test from "node:test";
import { buildDay } from "./page-generation/holiday-hours-box.mjs";
import { dcHolidayVenues, renderDcHolidayHours } from "./page-generation/washington-dc-winter-hours.mjs";
import { washingtonDcItineraryPage } from "./page-generation/washington-dc-itinerary-page.mjs";

const venue = (today, name) => dcHolidayVenues(today).find((item) => item.venue.startsWith(name));

test("DC itinerary shows today's holiday hours once", () => {
  const html = readFileSync(new URL("../site/family-itinerary/washington-dc-with-kids.html", import.meta.url), "utf8");
  const box = renderDcHolidayHours(buildDay());
  assert.equal((html.match(/id="holiday-hours"/g) || []).length, box ? 1 : 0);
  if (box) assert.ok(html.includes(box));
});

test("Wonderplace closures are its Mondays and Tuesdays plus Dec 24 and 25, and passed days drop", () => {
  assert.equal(venue("2026-12-17", "Wonderplace").closed, "Closed Dec 21, 22, 24, 25, 28 and 29.");
  assert.equal(venue("2026-12-26", "Wonderplace").closed, "Closed Dec 28 and 29.");
  assert.equal(venue("2026-12-30", "Wonderplace").closed, "");
  for (const [day, weekday] of [["2026-12-21", 1], ["2026-12-22", 2], ["2026-12-28", 1], ["2026-12-29", 2]]) assert.equal(new Date(`${day}T12:00Z`).getUTCDay(), weekday);
});

test("every stop is closed Dec 25 and nothing about Christmas is left on Dec 26", () => {
  assert.match(renderDcHolidayHours("2026-12-25"), /Christmas Day:<\/strong> every stop on this plan is closed/);
  assert.match(renderDcHolidayHours("2026-12-24"), /Thu Dec 24:[\s\S]*federalregister\.gov/);
  assert.doesNotMatch(renderDcHolidayHours("2026-12-25"), /Thu Dec 24:|federalregister\.gov/);
  assert.doesNotMatch(renderDcHolidayHours("2026-12-26"), /Christmas Day:|Dec 2[45]/);
});

test("the box and the dated Wonderplace wording leave on time", () => {
  assert.notEqual(renderDcHolidayHours("2027-01-03"), "");
  assert.equal(renderDcHolidayHours("2027-01-04"), "");
  assert.match(washingtonDcItineraryPage("2026-12-24"), /Wonderplace is closed December 24 too/);
  assert.doesNotMatch(washingtonDcItineraryPage("2026-12-26"), /December 24/);
});
