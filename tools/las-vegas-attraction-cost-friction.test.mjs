import assert from "node:assert/strict";
import { readFileSync } from "node:fs";
import { join } from "node:path";
import { test } from "node:test";
import { fileURLToPath } from "node:url";

import { activityPages } from "./page-generation/upgrade-page-data.mjs";
import { attractionCostFrictionCsv } from "./page-generation/upgrade-engine.mjs";

const root = fileURLToPath(new URL("../", import.meta.url));
const relativePagePath = "things-to-do/las-vegas-with-kids.html";
const html = readFileSync(join(root, "site", relativePagePath), "utf8");
const evidence = readFileSync(join(root, "docs", "research", "las-vegas-kids-activities-2026-12-16.md"), "utf8");
const page = activityPages[relativePagePath];
const records = page.costFrictionIndex;
const requiredFields = ["name", "why", "zone", "setting", "timeEstimate", "familyAdmissionEstimate", "costBasis", "inclusions", "exclusions", "currentCheck", "evidenceClass", "confidence", "unknowns", "checked", "officialUrl"];
const esc = (v) => String(v).replaceAll("&", "&amp;").replaceAll("<", "&lt;").replaceAll(">", "&gt;").replaceAll('"', "&quot;");

test("keeps one complete, source-dated record for each Las Vegas choice", () => {
  assert.equal(records.length, 12);
  assert.equal(new Set(records.map(({ name }) => name)).size, 12);
  for (const record of records) {
    for (const field of requiredFields) assert.ok(record[field], `${record.name} is missing ${field}`);
    const expectedChecked = {
      "Bellagio garden and fountains": "2026-12-15",
      "Pinball Hall of Fame": "2026-12-09",
      "DISCOVERY Children's Museum": "2026-12-09",
      "Adventuredome and free circus acts": "2026-12-09",
      "Tournament of Kings": "2026-12-15"
    }[record.name] ?? "2026-12-16";
    assert.equal(record.checked, expectedChecked, record.name);
    assert.ok(evidence.includes(record.officialUrl), `${record.name} source is not in the research record`);
  }
});

test("table rows are built from the records", () => {
  const table = html.match(/<!-- activity-front:start -->[\s\S]*?<!-- activity-front:end -->/)[0];
  for (const r of records) for (const value of [r.name, r.familyAdmissionEstimate, r.costBasis, r.why, r.zone, r.timeEstimate, r.currentCheck]) {
    assert.ok(table.includes(esc(value)) || table.includes(value), `${r.name}: ${value}`);
  }
  assert.equal((table.match(/<tr>/g) || []).length, 13);
});

test("family totals match their stated unit prices, and seller prices are named", () => {
  const byName = Object.fromEntries(records.map((r) => [r.name, r]));
  const shows = (name, total) => assert.match(byName[name].familyAdmissionEstimate, new RegExp(`\\$${Math.round(total)}\\b`), name);
  shows("DISCOVERY Children's Museum", 4 * 20);
  shows("Springs Preserve", 2 * 18.95 + 2 * 10.95);
  shows("Shark Reef Aquarium", 2 * 29.99 + 2 * 24.99);
  shows("High Roller observation wheel", 2 * 24.49 + 2 * 13.14);
  shows("High Roller observation wheel", 2 * 34.75 + 2 * 17.5);
  shows("Omega Mart at AREA15", 2 * 45 + 2 * 40);
  shows("Omega Mart at AREA15", 4 * 45);
  shows("Adventuredome and free circus acts", 3 * 60 + 30);
  shows("Tournament of Kings", 4 * 90);
  shows("Tournament of Kings", 4 * 100);
  shows("Neon Museum", 2 * 21 + 10.5);
  shows("Neon Museum", 2 * 21 + 2 * 10.5);
  for (const name of ["Shark Reef Aquarium", "High Roller observation wheel", "Tournament of Kings"]) {
    assert.match(byName[name].costBasis, /Vegas\.com/);
    assert.match(byName[name].evidenceClass, /not the official page/);
  }
  assert.match(byName["Adventuredome and free circus acts"].costBasis, /travel guides/);
  assert.match(page.comparisonNote, /tickets only/i);
});

test("serializes all durable fields and safely escapes CSV values", () => {
  const csv = attractionCostFrictionCsv(records);
  const lines = csv.split("\r\n");
  assert.equal(lines.length, 13);
  assert.equal(lines[0], '"name","zone","setting","timeEstimate","familyAdmissionEstimate","costBasis","inclusions","exclusions","currentCheck","evidenceClass","confidence","unknowns","checked","officialUrl"');
  const quoted = attractionCostFrictionCsv([{ ...records[0], name: 'A "quoted", choice' }]);
  assert.match(quoted, /"A ""quoted"", choice"/);
});
