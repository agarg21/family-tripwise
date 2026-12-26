import test from "node:test";
import assert from "node:assert/strict";
import { factLines, AGE_BAND } from "./resort-facts-fetch.mjs";

test("age bands on their own line keep the label above them", () => {
  const lines = factLines(["Lift tickets", "Child", "6-12", "$89", "Little ones", "5+", "Toddler", "0-4", "Free"].join("\n"));
  assert.ok(lines.includes("Child | 6-12"));
  assert.ok(lines.includes("Child | 6-12 | $89"));
  assert.ok(lines.includes("6-12 | $89"));
  assert.ok(lines.includes("Little ones | 5+"));
  assert.ok(lines.includes("Toddler | 0-4"));
});

test("age band pattern stays narrow", () => {
  for (const ok of ["6-12", "0–4", "13 to 64", "65+", "Ages 5-12", "under 6", "6-12 yrs"]) assert.ok(AGE_BAND.test(ok), ok);
  for (const no of ["2026", "Dec 26", "1-800-555", "12:30", "$89", "Lift 6"]) assert.ok(!AGE_BAND.test(no), no);
});

test("existing behaviour holds: fact lines, label | price pairs, no price-on-price pairs, dedupe", () => {
  const lines = factLines(["Adult (13-64)", "$129", "$129", "Kids ski free with a lesson", "abc"].join("\n"));
  assert.ok(lines.includes("Adult (13-64) | $129"));
  assert.ok(lines.includes("Kids ski free with a lesson"));
  assert.ok(!lines.some((l) => l.startsWith("$129 |")));
  assert.equal(lines.filter((l) => l === "Adult (13-64) | $129").length, 1);
  assert.ok(!lines.includes("abc"));
});

test("a long label above a price does not pull in a third line", () => {
  const lines = factLines(["Header", "Adult full-day lift ticket", "$129"].join("\n"));
  assert.ok(lines.includes("Adult full-day lift ticket | $129"));
  assert.ok(!lines.some((l) => l.startsWith("Header |")));
});

test("grid layouts: two age bands in a row are never joined", () => {
  const lines = factLines(["Child", "Teen", "6-12", "13-17", "$89"].join("\n"));
  assert.ok(!lines.includes("6-12 | 13-17"));
  assert.ok(!lines.some((l) => l.startsWith("6-12 | 13-17")));
  // A pair only means "next line on the page"; "Teen | 6-12" can be wrong in a grid, so operators check the page.
  assert.ok(lines.includes("13-17 | $89"));
});
