import assert from "node:assert/strict";
import { readFileSync } from "node:fs";
import test from "node:test";
import { buildDay } from "./page-generation/holiday-hours-box.mjs";
import { renderSanDiegoHolidayHours, sanDiegoHolidayVenues, sanDiegoHolidayWording } from "./page-generation/san-diego-winter-hours.mjs";

const pages = ["things-to-do/san-diego-with-kids.html", "things-to-do/san-diego-with-toddlers.html", "family-itinerary/san-diego-with-kids.html"];
const read = (path) => readFileSync(new URL(`../site/${path}`, import.meta.url), "utf8");
const row = (today, name) => sanDiegoHolidayVenues(today).find((item) => item.venue === name);
const MUSEUM = "New Children's Museum";

test("three San Diego guides show today's holiday hours once and the museum's dated closures", () => {
  const box = renderSanDiegoHolidayHours(buildDay());
  for (const path of pages) {
    const html = read(path);
    assert.equal((html.match(/id="holiday-hours"/g) || []).length, box ? 1 : 0, path);
    if (box) assert.ok(html.includes(box), path);
    assert.ok(html.includes(sanDiegoHolidayWording(buildDay()).museum), path);
  }
});

test("museum wording follows its calendar and returns to normal after Christmas", () => {
  const museum = (today) => sanDiegoHolidayWording(today).museum;
  assert.equal(museum("2026-12-17"), "closed Tuesdays except Dec 22; also closed Dec 24 and 25");
  assert.equal(museum("2026-12-23"), "closed Tuesdays; also closed Dec 24 and 25");
  assert.equal(museum("2026-12-25"), "closed Tuesdays; also closed Dec 25");
  assert.equal(museum("2026-12-26"), "closed Tuesdays");
});

test("each venue shows only its closed days still ahead", () => {
  assert.deepEqual([row("2026-12-17", MUSEUM).closed, row("2026-12-17", MUSEUM).note], ["Closed Dec 24, Dec 25 and Tue Dec 29.", "Usually closed Tuesdays, but open Dec 22."]);
  assert.deepEqual([row("2026-12-26", MUSEUM).closed, row("2026-12-26", MUSEUM).note], ["Closed Tue Dec 29.", ""]);
  assert.equal(row("2026-12-30", MUSEUM).closed, "");
  assert.equal(row("2026-12-17", "Birch Aquarium").closed, "Closed Dec 25 and Jan 1.");
  assert.equal(row("2026-12-17", "Fleet Science Center and Natural History Museum").closed, "Closed Dec 25.");
  for (const name of ["San Diego Zoo", "LEGOLAND"]) assert.equal(row("2026-12-17", name).closed, "");
  assert.match(row("2026-12-24", "San Diego Zoo").note, /On Dec 24: no lights/);
  assert.equal(row("2026-12-25", "San Diego Zoo").note, "Holiday lights 5 to 8 p.m.");
});

test("the zoo's posted 9 to 8 shows only through Dec 23, the last day its page lists", () => {
  assert.equal(row("2026-12-21", "San Diego Zoo").hours, "9 to 8, to Dec\u00a023");
  assert.match(row("2026-12-23", "San Diego Zoo").note, /^No later hours posted when we read it Dec 21/);
  assert.equal(row("2026-12-24", "San Diego Zoo").hours, "check hours");
  assert.equal(row("2026-12-25", "San Diego Zoo").hours, "9 to 8");
  assert.match(renderSanDiegoHolidayHours("2026-12-21"), /the zoo's hours after Dec 23|the zoo&#39;s hours after Dec 23/);
  assert.match(renderSanDiegoHolidayHours("2026-12-24"), /the zoo's hours, |the zoo&#39;s hours, /);
  assert.doesNotMatch(renderSanDiegoHolidayHours("2026-12-25"), /opening time|zoo's hours|zoo&#39;s hours/);
  assert.match(renderSanDiegoHolidayHours("2026-12-28"), /Not confirmed:<\/strong> SeaWorld(&#39;|')s daily hours, and any early closing at the museums or aquarium on Dec 31\. Check their pages first\./);
  assert.match(renderSanDiegoHolidayHours("2027-01-02"), /Not confirmed:<\/strong> SeaWorld(&#39;|')s daily hours\. Check its page first\./);
  assert.match(sanDiegoHolidayWording("2026-12-28").zoo, /^Open 9 a\.m\. to 8 p\.m\. through January 3, 2027, per the zoo's page when we read it on December 27/);
  assert.match(sanDiegoHolidayWording("2026-12-23").zoo, /^Open 9 a\.m\. to 8 p\.m\. through December 23/);
  assert.doesNotMatch(sanDiegoHolidayWording("2026-12-24").zoo, /Open 9 a\.m\./);
});

test("the box and dated lines leave after January 3", () => {
  assert.match(renderSanDiegoHolidayHours("2026-12-25"), /Open Christmas Day/);
  assert.doesNotMatch(renderSanDiegoHolidayHours("2026-12-26"), /Christmas Day:|Dec 2[45]/);
  assert.equal(renderSanDiegoHolidayHours("2027-01-04"), "");
  assert.doesNotMatch(Object.values(sanDiegoHolidayWording("2027-01-04")).join(" "), /Dec|January|Christmas/);
});
