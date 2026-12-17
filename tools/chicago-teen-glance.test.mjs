import assert from "node:assert/strict";
import { readFileSync } from "node:fs";
import test from "node:test";
import { buildDay, chicagoTeenHolidayVenues, renderChicagoTeenHolidayHours } from "./page-generation/chicago-winter-hours.mjs";

const html = readFileSync(new URL("../site/things-to-do/chicago-with-teens.html", import.meta.url), "utf8");

test("Chicago teen page: cost box, then photo, then table, then quick picks", () => {
  const box = html.indexOf('class="container answer-box activity-glance"');
  const banner = html.indexOf('<figure class="licensed-photo hero-photo">');
  const table = html.indexOf('id="chit-activity-comparison"');
  assert.ok(html.indexOf("<h1>") < box && box < banner && banner < table && table < html.indexOf("Pick by what your teen likes"));
  assert.ok(html.indexOf("Teen curfew:") > box && html.indexOf("Teen curfew:") < banner);
  assert.equal((html.match(/<figure /g) || []).length, 1);
  assert.match(html, /images\/chicago-shedd-lakefront-2012\.webp/);
  assert.match(html, /creativecommons\.org\/licenses\/by\/2\.0\//);
});

test("Chicago teen section links resolve once and the table is keyboard-accessible", () => {
  for (const id of ["chit-activity-comparison", "chit-activity-quick-picks", "chit-activity-notes"]) {
    assert.equal((html.match(new RegExp(`id="${id}"`, "g")) || []).length, 1);
    assert.equal((html.match(new RegExp(`href="#${id}"`, "g")) || []).length, 1);
  }
  assert.match(html, /tabindex="0" role="region" aria-label="Chicago teen activity comparison"/);
});

test("teen holiday hours: shown today, passed days drop, gone after January 3", () => {
  const box = renderChicagoTeenHolidayHours(buildDay());
  assert.equal((html.match(/id="holiday-hours"/g) || []).length, box ? 1 : 0);
  if (box) assert.ok(html.includes(box));
  const venue = (day, name) => chicagoTeenHolidayVenues(day).find((v) => v.venue.startsWith(name));
  assert.equal(venue("2026-12-18", "Art Institute").closed, "Closed Dec 22, Dec 25, Dec 29 and Jan 1.");
  assert.equal(venue("2026-12-26", "Griffin").closed, "");
  assert.match(venue("2026-12-18", "Skating").note, /Dec 24 and 25: last session 2 pm\. Dec 31: last session 5 pm/);
  assert.doesNotMatch(venue("2026-12-26", "Skating").note, /Dec 2/);
  assert.match(renderChicagoTeenHolidayHours("2026-12-25"), /Christmas Day:/);
  assert.doesNotMatch(renderChicagoTeenHolidayHours("2026-12-26"), /Dec 24|Christmas/);
  assert.doesNotMatch(renderChicagoTeenHolidayHours("2027-01-02"), /Dec 31|Jan 1|undefined/);
  assert.match(renderChicagoTeenHolidayHours("2027-01-01"), /Not confirmed:<\/strong> skating sessions on Jan 1/);
  assert.doesNotMatch(renderChicagoTeenHolidayHours("2026-12-30"), /Dec 29/);
  assert.equal(renderChicagoTeenHolidayHours("2027-01-04"), "");
});
