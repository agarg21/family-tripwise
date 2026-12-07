// OWNER D67 (12-07): freeze the holiday study's figures for each holiday weekend, for the dated "What we found" section.
// Run after any re-pricing of the study's receipts while a holiday set is still live; a set that has left is frozen
// and never rewritten (its receipts may be replaced by later re-pricing). Usage: node tools/holiday-hotel-study-snapshot.mjs
import fs from "node:fs";
import { HOLIDAY_SETS, PAST_FILE, readPastStudyFile, studyLeavesOn, studySnapshot, studyToday } from "./page-generation/holiday-hotel-study.mjs";

const today = studyToday();
const old = readPastStudyFile();
const sets = HOLIDAY_SETS.map((set) => {
  const kept = old.sets.find((p) => p.set === set && p.year === studySnapshot(set).year);
  if (today >= studyLeavesOn(set)) {
    if (!kept) console.warn(`${set}: left on ${studyLeavesOn(set)} with no snapshot; not rebuilt (the live figures are gone)`);
    return kept;
  }
  return studySnapshot(set);
}).filter(Boolean);
const others = old.sets.filter((p) => !sets.some((s) => s.set === p.set && s.year === p.year));
fs.writeFileSync(PAST_FILE, `${JSON.stringify({ note: "Frozen holiday-study figures (OWNER D67). Written by tools/holiday-hotel-study-snapshot.mjs; never edit by hand.", sets: [...others, ...sets] }, null, 1)}\n`);
console.log(`wrote ${sets.length + others.length} set(s) for ${today}`);
