// R3 L1 (OWNER D72): the holiday deals finding is computed from deal-checks.json, never typed in.
import test from "node:test";
import assert from "node:assert/strict";
import { readDealChecks, spendSave } from "./page-generation/deals-pages.mjs";
import { SEASON_2026, dealRealityRows, dealRealitySummary, dealRealityPage, dealRealityCsv } from "./page-generation/deal-reality-check-page.mjs";

const checks = readDealChecks();
const today = "2026-12-28";
const rows = dealRealityRows(checks, today);
const s = dealRealitySummary(rows);

test("the season list is 32 distinct checks, all in deal-checks.json", () => {
  assert.equal(new Set(SEASON_2026).size, SEASON_2026.length);
  assert.equal(rows.length, 32);
});

test("each priced row equals its check's own card on its observation date", () => {
  for (const r of rows.filter((x) => x.priced)) {
    const c = spendSave(r.check, r.check.observed_on);
    assert.deepEqual([r.without, r.with, r.save], [c.without, c.with, c.save], r.check.id);
  }
});

test("headline counts match the plan's finding (13 unpriced, 18 of 19 saved 5%+, one cost more, every cruise unpriced)", () => {
  assert.equal(s.unpriced, 13);
  assert.equal(s.priced, 19);
  assert.equal(s.real, 18);
  assert.equal(s.costMore.length, 1);
  assert.equal(s.costMore[0].check.id, "legoland-california-hotel-kids-tickets-39");
  assert.equal(s.unpricedCruises, s.cruises);
  assert.deepEqual(s.kinds.sort(), ["all-inclusive", "cruise", "resort stay", "ski"]);
  // The answer box names these families of unpriced offers: every unpriced row must be one of them.
  for (const r of rows.filter((x) => !x.priced)) assert.match(r.check.category + r.check.operator, /Cruise|All-inclusive|Great Wolf|Atlantis|Deer Valley/, r.check.id);
});

test("page shows the computed figures and every row; CSV has one line per offer", () => {
  const html = dealRealityPage(checks, today);
  assert.match(html, new RegExp(`Of ${s.total} holiday offers we checked:</span><strong>For ${s.unpriced}, the offer page didn't show what a family of 4 pays`));
  // Owner session 12-28: we read offer pages, not booking pages; never claim no family price exists at all.
  assert.doesNotMatch(html, /no family price|no family could price|had no family price at all/i);
  assert.match(html, new RegExp(`Median saving ${s.medianPct}%`));
  for (const r of rows) assert.ok(html.includes(`./${r.check.id}.html`), r.check.id);
  assert.equal(dealRealityCsv(checks, today).trim().split("\n").length, 33);
  assert.match(dealRealityCsv(checks, today).split("\n")[0], /"Priced for a family of 4 from the pages we read"/);
});

test("status follows each check's end date: Club Med, SeaWorld Orlando (re-read Dec 28), SeaWorld San Diego (re-read Dec 31) and Disneyland open on Dec 28, all ended after Jan 15", () => {
  assert.deepEqual(s.open.map((r) => r.check.id), ["club-med-all-inclusive-kids-under-4", "seaworld-orlando-2027-fun-card", "seaworld-san-diego-2027-fun-card", "disneyland-southern-california-resident-tickets"]);
  assert.equal(dealRealitySummary(dealRealityRows(checks, "2027-01-16")).open.length, 0);
  assert.match(dealRealityPage(checks, "2027-01-16"), /All of these offers have ended/);
});
