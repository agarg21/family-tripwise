import { test } from "node:test";
import assert from "node:assert/strict";
import { mkdtempSync, mkdirSync, writeFileSync } from "node:fs";
import { tmpdir } from "node:os";
import { join } from "node:path";
import { auditPages, factDates, newestGsc, pageKind, pageSignals, priority, scorePage } from "./page-audit.mjs";

test("factDates reads dates next to checked/read/observed words only", () => {
  const text = "Prices read November 27, 2026 for 2 adults. Opened in 1999. Facts checked 2026-07-25. Event on Dec 3, 2026. As of Aug. 4, 2026 the pool is open.";
  assert.deepEqual(factDates(text), ["2026-07-25", "2026-08-04", "2026-11-27"]);
  // Year-less dates take their latest occurrence on or before today; without today they are skipped.
  const short = "Checked 1:41pm ET Nov 30 on the status page. Lessons read Dec 16. Seen Nov 21. A peak seen in January 2013 is a photo, not a check.";
  assert.deepEqual(factDates(short, "2026-11-30"), ["2025-12-16", "2026-11-21", "2026-11-30"]);
  assert.deepEqual(factDates(short), []);
  // An upcoming event date after "read" is not last year's check (12-21: ranked the NYC Christmas page first).
  assert.deepEqual(factDates("No page we read says whether it opens Dec 24. Prices read Dec 19.", "2026-12-21"), ["2026-12-19"]);
  assert.deepEqual(factDates("We read nothing on whether it opens Jan 2.", "2026-12-21"), []);
});

test("scorePage subtracts for stale facts, long top paragraphs, missing photo and few inbound links", () => {
  const row = {
    kind: "content",
    failing_checks: ["hero"],
    links_in: 1,
    signals: { oldest_fact_age_days: 200, oldest_fact_date: "2026-05-14", facts_over_90_days: 2, long_paragraphs_above_fold: 5, not_stated: 20, photos: 0, raw_design_values: 0, fact_dates: 3 },
  };
  const { score, reasons } = scorePage(row);
  assert.equal(score, 100 - 8 - 12 - 6 - 12 - 10 - 10 - 8);
  assert.ok(reasons.some(r => r.includes("2026-05-14")));
  const clean = scorePage({ kind: "content", failing_checks: [], links_in: 5, signals: { oldest_fact_age_days: 10, long_paragraphs_above_fold: 0, not_stated: 0, photos: 3, raw_design_values: 0, fact_dates: 4 } });
  assert.deepEqual(clean, { score: 100, reasons: [] });
});

test("priority ranks a weak page with impressions above a weak page without, and a perfect page last", () => {
  assert.ok(priority(70, 600) > priority(70, 0));
  assert.ok(priority(70, 0) > priority(100, 600));
  assert.equal(priority(100, 600), 0);
  assert.equal(pageKind("about.html"), "site");
  assert.equal(pageKind("deals/index.html"), "hub");
  assert.equal(pageKind("where-to-stay/x.html"), "content");
});

test("auditPages joins GSC rows, counts inbound links and ranks by priority", () => {
  const dir = mkdtempSync(join(tmpdir(), "page-audit-"));
  mkdirSync(join(dir, "a"));
  const page = (body) => `<!doctype html><html><head><title>t</title></head><body><main><section class="page-hero"><h1>Title</h1><p>Short answer text for parents that is long enough to pass the glance check easily here.</p></section>${body}</main></body></html>`;
  writeFileSync(join(dir, "sitemap.xml"), "<urlset><url><loc>https://familytripwise.com/</loc></url><url><loc>https://familytripwise.com/a/one.html</loc></url><url><loc>https://familytripwise.com/a/two.html</loc></url></urlset>");
  writeFileSync(join(dir, "index.html"), page('<h2>x</h2><a href="/a/one.html">one</a> <a href="/a/two.html">two</a>'));
  writeFileSync(join(dir, "a", "one.html"), page("<h2>x</h2><p>Prices read July 1, 2026. Not stated. Not stated.</p>"));
  writeFileSync(join(dir, "a", "two.html"), page('<h2>x</h2><p>Facts checked November 20, 2026.</p><a href="one.html">one</a>'));
  const gsc = { file: "x.json", rows: [{ url: "https://familytripwise.com/a/one.html", impressions: 400, clicks: 1, average_position: 40 }] };
  const rows = auditPages({ siteDir: dir, today: "2026-11-30", gsc });
  assert.equal(rows.length, 3);
  assert.equal(rows[0].page, "a/one.html");
  const one = rows.find(r => r.page === "a/one.html");
  assert.equal(one.links_in, 2);
  assert.equal(one.gsc.impressions, 400);
  assert.equal(one.signals.not_stated, 2);
  assert.equal(one.signals.oldest_fact_date, "2026-07-01");
  assert.ok(one.reasons.some(r => r.includes("oldest dated fact")));
  const two = rows.find(r => r.page === "a/two.html");
  assert.equal(two.links_in, 1);
  assert.equal(two.signals.oldest_fact_age_days, 10);
  assert.deepEqual(rows.map(r => r.rank), [1, 2, 3]);
});

test("the repository has a GSC snapshot with page rows for the audit to join", () => {
  const gsc = newestGsc();
  assert.ok(gsc && gsc.rows.length > 0);
  assert.ok(gsc.rows.every(r => typeof r.url === "string" && typeof r.impressions === "number"));
});

test("long top paragraphs skip closed <details> but count open ones", () => {
  const p = "<p>word word word word word word word word word word word word word word word word word word word word word word word word word word word word word word word word word word word</p>";
  const html = (inner) => `<html><body><main><section class="page-hero"><h1>T</h1></section>${inner}<h2>First</h2>${p}</main></body></html>`;
  assert.equal(pageSignals(html(p)).long_paragraphs_above_fold, 1);
  assert.equal(pageSignals(html(`<details><summary>More</summary>${p}${p}</details>`)).long_paragraphs_above_fold, 0);
  assert.equal(pageSignals(html(`<details open><summary>More</summary>${p}</details>`)).long_paragraphs_above_fold, 1);
});
