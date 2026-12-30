import test from "node:test";
import assert from "node:assert/strict";
import { leuCheck, leuPlan, leuSchedule } from "./page-generation/orlando-activity-data.mjs";

// Leu Gardens' own Admission & Hours page, read 2026-12-30 (docs/research/orlando-leu-reread-2026-12-30.md).
test("Leu schedule matches the Dec 30 read", () => {
  assert.deepEqual(leuSchedule.freeDays, ["2027-01-04","2027-02-01","2027-03-01","2027-03-13","2027-03-14","2027-04-05","2027-05-03","2027-06-07"]);
  assert.deepEqual(leuSchedule.hours.map(h=>[h.from,h.to,h.open,h.lastEntry]), [["2026-11-18","2027-01-03","9 am-4 pm","3 pm"],["2027-01-04","2027-03-14","9 am-5 pm","4 pm"]]);
});

test("Leu line follows the build date and never shows a past free day", () => {
  assert.equal(leuCheck("2027-01-03"), "Closes at 4 pm through Jan 3. Free on Jan 4");
  assert.equal(leuCheck("2027-01-04"), "Open 9 am-5 pm through Mar 14 (4 pm on Feb 13). Free today");
  assert.equal(leuCheck("2027-01-05"), "Open 9 am-5 pm through Mar 14 (4 pm on Feb 13). Free on Feb 1");
  assert.equal(leuCheck("2027-02-14"), "Open 9 am-5 pm through Mar 14. Free on Mar 1");
  assert.equal(leuCheck("2027-03-15"), "Check its hours before you go. Free on Apr 5");
  assert.equal(leuCheck("2027-06-08"), "Check its hours before you go");
  assert.match(leuPlan("2027-01-05"), /Next listed free day: February 1, 2027\./);
  assert.doesNotMatch(leuPlan("2027-01-05"), /January 4/);
  assert.match(leuPlan("2027-06-08"), /No more free days are listed yet\./);
});
