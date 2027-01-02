import assert from "node:assert/strict";
import { readFileSync } from "node:fs";
import test from "node:test";
import { buildDay } from "./page-generation/holiday-hours-box.mjs";
import { dcHolidayVenues, dcMlkVenues, renderDcHolidayHours } from "./page-generation/washington-dc-winter-hours.mjs";
import { holidayCityPage } from "./page-generation/holiday-city-page.mjs";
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
  assert.doesNotMatch(renderDcHolidayHours("2027-01-04"), /holiday hours|Jan\u00a03/);
  assert.match(washingtonDcItineraryPage("2026-12-24"), /Wonderplace is closed December 24 too/);
  assert.doesNotMatch(washingtonDcItineraryPage("2026-12-26"), /December 24/);
});

test("Metro track work shows to Dec 30, New Year's Eve hours on Dec 31 only, then nothing", () => {
  const on = (day) => renderDcHolidayHours(day);
  assert.match(on("2026-12-18"), /from the night of Dec\u00a018\. From Dec\u00a020, take Orange or Silver[\s\S]*every 20 minutes/);
  assert.match(on("2026-12-30"), /track work slows most lines\. Take Orange/);
  assert.doesNotMatch(on("2026-12-31"), /track work|Foggy Bottom/i);
  assert.match(on("2026-12-31"), /New Year&#39;s Eve:|New Year's Eve:/);
  assert.match(on("2026-12-31"), /rides are free from 8 p\.m\. to 2 a\.m\./);
  assert.match(on("2026-12-31"), /holiday-service-information-for-christmas-and-new-year-s-eve--fa\.html/);
  assert.doesNotMatch(on("2026-12-30"), /rides are free/);
  assert.doesNotMatch(on("2027-01-01"), /Metro/);
  assert.match(washingtonDcItineraryPage("2026-12-28"), /Some trains are slower/);
  assert.doesNotMatch(washingtonDcItineraryPage("2027-01-01"), /Metro holiday note/);
});

test("DC Christmas page: Metro news lines step down and leave on time", () => {
  const on = (day) => holidayCityPage("washington-dc", undefined, day);
  assert.match(on("2026-12-18"), /from Fri night, Dec 18[\s\S]*Metro at Christmas/);
  assert.doesNotMatch(on("2026-12-20"), /Fri night, Dec 18/);
  assert.match(on("2026-12-25"), /Metro on Christmas Day/);
  assert.doesNotMatch(on("2026-12-25"), /Metro at Christmas</);
  assert.doesNotMatch(on("2026-12-26"), /Metro on Christmas Day/);
  assert.doesNotMatch(on("2026-12-31"), /Slower Metro/);
  assert.match(on("2026-12-31"), /Metro home:[\s\S]*free from 8 p\.m\.[\s\S]*5 a\.m\. to 2 a\.m\./);
  assert.doesNotMatch(on("2027-01-01"), /Metro home|WUSA9/);
});

test("MLK weekend box shows Jan 4 to Jan 18 from its dated record, then leaves", () => {
  assert.equal(renderDcHolidayHours("2027-01-03").includes("MLK"), false);
  const box = renderDcHolidayHours("2027-01-04");
  assert.match(box, /MLK weekend hours, Jan\u00a016 to 18/);
  assert.match(box, /read on the official pages Jan 2, 2027/);
  assert.match(box, /maintenance closing day for January 2027/);
  const mlk = (day, name) => dcMlkVenues(day).find((item) => item.venue.startsWith(name));
  assert.equal(mlk("2027-01-04", "Wonderplace").closed, "Closed Mon Jan 18.");
  assert.equal(mlk("2027-01-18", "Natural History").closed, "");
  assert.equal(new Date("2027-01-18T12:00Z").getUTCDay(), 1);
  assert.equal(renderDcHolidayHours("2027-01-19"), "");
  for (let time = Date.parse("2027-01-04"); time <= Date.parse("2027-01-18"); time += 864e5) {
    const html = renderDcHolidayHours(new Date(time).toISOString().slice(0, 10));
    assert.doesNotMatch(html, /undefined|NaN|, ,| on :|Closed \./);
  }
  assert.match(washingtonDcItineraryPage("2027-01-10"), /MLK weekend hours/);
});
