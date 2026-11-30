import { test } from "node:test";
import assert from "node:assert/strict";
import { namedDates, shownFacts, numbersBacked, familyCost, validateResearch, researchOnlySlugs, researchFor, usableFacts } from "./page-generation/resort-research.mjs";

const fact = (field, text, quote = text, extra = {}) => ({ field, text, quote, url: "https://example.com/p", observed_on: "2026-11-29", ...extra });
const rec = (facts) => ({ slug: "x", name: "X", town: "Town, Vermont", observed_on: "2026-11-29", facts });

test("D64 integrity: dated facts drop once their last named date passes, ranges keep their end day", () => {
  assert.deepEqual(namedDates("Kids under 12 ski free from December 12 to 18", "2026-11-29"), ["2026-12-12", "2026-12-18"]);
  assert.deepEqual(namedDates("valid through Monday, 11/30", "2026-11-29"), ["2026-11-30"]);
  assert.deepEqual(namedDates("spring break March 22 – 28", "2026-11-29"), ["2027-03-22", "2027-03-28"]);
  const canaan = fact("deal", "Book ski and snowboard lessons by December 1 to save 15%.");
  const massanutten = fact("kids_ski_free", "Book a winter stay by December 1 and kids ski free.");
  const crystal = fact("kids_ski_free", "Kids under 12 ski free from December 12 to 18.");
  const tubing = fact("tubing", "The tubing park is scheduled to open December 18, 2026.");
  const r = rec([canaan, massanutten, crystal, tubing]);
  assert.equal(shownFacts(r, "2026-12-01").length, 4);
  assert.deepEqual(shownFacts(r, "2026-12-08").map((f) => f.field), ["kids_ski_free", "tubing"]);
  assert.equal(shownFacts(r, "2026-12-18").length, 2);
  assert.equal(shownFacts(r, "2026-12-19").length, 0);
});

test("D64 integrity: undated sales never show, undated temporary prices show a week, undated deals say so", () => {
  const r = rec([
    fact("deal", "Cyber Sale on lift tickets.", "Cyber Sale on lift tickets"),
    fact("adult_day_ticket", "$69 until additional terrain opens.", "$69 until additional terrain opens", { price_basis: "adult, one day" }),
    fact("deal", "15% off KidsRule group lessons.", "15% off KidsRule group lessons"),
  ]);
  assert.deepEqual(shownFacts(r, "2026-11-30").map((f) => f.text), ["$69 until additional terrain opens.", "15% off KidsRule group lessons (no end date posted)."]);
  assert.equal(shownFacts(r, "2026-12-07").length, 1);
});

test("D64 integrity: every number in the text must be in the quote; facts read after the page date never show", () => {
  assert.equal(numbersBacked(fact("kids_ski_free", "Toddlers (age 5 and under) are $50.", "Toddler tickets remain $50.")), false);
  assert.equal(numbersBacked(fact("lesson_ages", "Lessons for ages 3 to 12.", "Group lessons, ages 3-12")), true);
  assert.equal(shownFacts(rec([fact("lesson_ages", "Lessons for ages 3 to 12.", "Group lessons, ages 3-12")]), "2026-11-28").length, 0);
});

test("D64: the family-of-4 sum needs an adult and a child day price read the same day", () => {
  const a = fact("adult_day_ticket", "Adults from $78.", "Adult (13-69) starting at $78", { value: "$78", price_basis: "from" });
  const c = fact("child_day_ticket", "Juniors from $58.", "Junior (6-12) starting at $58", { value: "$58", price_basis: "from" });
  const fc = familyCost({ name: "X" }, [a, c]);
  assert.equal(fc.ok, true);
  assert.equal(fc.total, 272);
  assert.equal(fc.from, true);
  assert.equal(familyCost({ name: "X" }, [a]).ok, false);
});

test("D64: every published research page clears the data bar and validates", () => {
  for (const slug of researchOnlySlugs()) {
    const r = researchFor(slug);
    assert.deepEqual(validateResearch(r), [], slug);
    assert.ok(usableFacts(r).length >= 5, slug);
  }
});

test("Is-it-open reads a Vail Resorts site's lift status page, not its cams or snow report (owner 11-30, Beaver Creek)", async () => {
  const { statusPageFor } = await import("./page-generation/resort-research.mjs");
  assert.equal(statusPageFor({ links: { cams: "https://www.beavercreek.com/the-mountain/mountain-conditions/mountain-cams.aspx" } }), "https://www.beavercreek.com/the-mountain/mountain-conditions/terrain-and-lift-status.aspx");
  assert.equal(statusPageFor({ links: { report: "https://www.attitash.com/the-mountain/mountain-conditions/snow-and-weather-report.aspx" } }), "https://www.attitash.com/the-mountain/mountain-conditions/lift-and-terrain-status.aspx");
  assert.equal(statusPageFor({ links: { report: "https://example.com/report" } }), "https://example.com/report");
  assert.equal(statusPageFor({ links: { cams: "https://example.com/cams" } }), null);
});
