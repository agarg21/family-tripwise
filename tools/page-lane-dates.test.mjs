// Page lane (OWNER D88): a closure notice that passes QA today must not turn the deploy red on a later day (closures only; seo-qa's
// price-sample and review-date checks are not repeated here). Every deploy re-runs seo-qa, so a
// closure written "closed January 15, 2027 to February 15, 2027" read as over on January 16 and would have blocked every lane
// (found 2026-12-30). The range is fixed, so this test only fails when a record or a generator changes.
import test from "node:test";
import assert from "node:assert/strict";
import { findExpiredOperationalNotices } from "./content-freshness.mjs";
import { FREE_MUSEUM_CITIES, freeMuseumPage } from "./page-generation/free-museum-days-page.mjs";
import { THEME_PARKS, themeParkPage } from "./page-generation/theme-parks-page.mjs";
import { BABY_AIRLINES, babyAirlinePage, carSeatPage } from "./page-generation/flying-with-a-baby-page.mjs";

const days = [];
for (let t = Date.UTC(2026, 11, 30); t <= Date.UTC(2027, 11, 31); t += 864e5) days.push(new Date(t).toISOString().slice(0, 10));

for (const [name, slugs, page] of [
  ["free museum days", FREE_MUSEUM_CITIES, freeMuseumPage],
  ["theme parks", THEME_PARKS, themeParkPage],
  ["flying with a baby", BABY_AIRLINES, babyAirlinePage],
  ["car seats on planes", ["guide"], carSeatPage]
]) {
  test(`${name}: built on any day of 2027, no page shows a closure QA reads as over`, () => {
    for (const slug of slugs) {
      for (const day of days) {
        const old = findExpiredOperationalNotices(page(slug, day), { now: new Date(`${day}T17:00:00Z`) });
        assert.deepEqual(old.map((x) => x.excerpt), [], `${slug} on ${day}`);
      }
    }
  });
}

test("the check catches the wording that caused it", () => {
  const now = new Date("2027-01-16T17:00:00Z");
  assert.equal(findExpiredOperationalNotices("<p>Closed January 15, 2027 to February 15, 2027</p>", { now }).length, 1);
  assert.equal(findExpiredOperationalNotices("<p>Closed January 15 – February 15, 2027</p>", { now }).length, 0);
});
