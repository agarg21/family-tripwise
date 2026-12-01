import test from "node:test";
import assert from "node:assert/strict";
import { readFileSync } from "node:fs";
import { easternDate } from "./page-generation/sitemap.mjs";

const raw = JSON.parse(readFileSync(new URL("./page-generation/deal-checks.json", import.meta.url), "utf8"));
const checks = Array.isArray(raw) ? raw : raw.checks;
const season = JSON.parse(readFileSync(new URL("./page-generation/black-friday.json", import.meta.url), "utf8"));
const page = (p) => readFileSync(new URL(`../site/deals/${p}`, import.meta.url), "utf8");

test("LEGOLAND California Black Friday sale (read Nov 19): annual pass page no longer says 'not a sale'", () => {
  const c = checks.find((x) => x.id === "legoland-california-annual-pass");
  const text = JSON.stringify(c.v2.catch) + JSON.stringify(c.v2.how) + JSON.stringify(c.v2.cons) + c.headline;
  assert.doesNotMatch(text, /not a sale|Not on sale/);
  assert.ok(c.v2.extra_sources.some((s) => /black-friday-sale/.test(s.url) && s.observed_on === "2026-11-27"));
  // Re-read Nov 21: the pass page and help article name the tier, Standard $139 (regularly $189), to Nov 29. Re-read Nov 27: unchanged.
  assert.equal(c.observed_on, "2026-11-27");
  assert.equal(c.expires_on, "2026-11-29");
  assert.equal(c.deadline_stated, true);
  assert.equal(c.v2.spend_save.with.parts[0].unit_amount, 139);
  // The comparison uses the sale's $64 day tickets, not the Nov 14 $69, so the pass is not flattered.
  assert.equal(c.v2.spend_save.without.parts[0].unit_amount, 64);
  assert.doesNotMatch(page("legoland-california-annual-pass.html"), /not a sale/);
});

test("LEGOLAND California Black Friday sale is listed unpriced on the Black Friday page until Nov 29", () => {
  const u = season.unconfirmed.find((x) => /^LEGOLAND California/.test(x.operator));
  assert.equal(u.observed_on, "2026-11-19");
  assert.equal(u.list_until, "2026-11-29");
  assert.match(u.text, /from \$64 a person online; they started at \$69 online on Nov 14/);
  assert.doesNotMatch(u.text, /tier not named/);
  // The sale ended Nov 29 (re-read Nov 29): listed through then, gone after.
  if (easternDate() <= "2026-11-29") assert.match(page("black-friday-family-travel-deals.html"), /deals\/black-friday-sale\//);
  else assert.doesNotMatch(page("black-friday-family-travel-deals.html"), /california\/deals\/black-friday-sale\//);
});

test("LEGOLAND California Cyber Week sale (read Nov 30) is listed unpriced to Dec 6, then drops", () => {
  const u = season.unconfirmed.find((x) => x.url.endsWith("/california/deals/cyber-week-sale/"));
  assert.equal(u.observed_on, "2026-11-30");
  assert.equal(u.list_until, "2026-12-06");
  // The sale's ticket "from" price equals the pre-sale online price (Nov 14), so it is never framed as a saving.
  assert.match(u.text, /Tickets from \$69 a person online, the same starting price we saw online on Nov 14/);
  assert.match(u.text, /doesn't say which pass/);
  const listed = /california\/deals\/cyber-week-sale\//.test(page("black-friday-family-travel-deals.html"));
  const today = easternDate();
  assert.equal(listed, today >= "2026-11-30" && today <= "2026-12-06");
});
