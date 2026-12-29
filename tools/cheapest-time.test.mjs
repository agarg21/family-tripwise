// G26 (OWNER D87): cheapest-time pages are computed from the dated receipt and drop weekends 7 days before they start.
import test from "node:test";
import assert from "node:assert/strict";
import { cheapestTimeData, cheapestTimePage, cheapestTimeCsvText, MIN_HOTELS } from "./page-generation/cheapest-time-page.mjs";

test("New York page: 14 weekends from the receipt, thin and left-out rows never shown", () => {
  const d = cheapestTimeData("new-york-city", "2026-12-29");
  assert.equal(d.rows.length, 14);
  assert.ok(d.rows.every((r) => r.hotels_compared >= MIN_HOTELS));
  assert.ok(!d.rows.some((r) => r.check_in === "2027-08-20"));
  assert.equal(d.base.check_in, "2027-02-05");
  assert.equal(d.topDollar.check_in, "2027-10-15");
  assert.equal(d.dearest.check_in, "2027-09-17");
  assert.equal(d.kids.check_in, "2027-08-13");
  const html = cheapestTimePage("new-york-city", "2026-12-29");
  assert.match(html, /<title>Cheapest Time to Visit New York City: 14 Weekends Priced<\/title>/);
  assert.match(html, /Late January and February 2027: about \$319 a night for a family of 4, one room\. Mid-October: \$742 a night\./);
  assert.match(html, /typically \$309 to \$324/);
  assert.match(html, /about 1\.8 to 2\.3 times as much/);
  assert.match(html, /2 adults and 2 kids \(5 and 8\), one room, per night, before taxes and fees/);
  assert.match(html, /"@type":"Dataset"/);
  // Marriott Marquis, straight from the receipt (Feb 5, Aug 13, Oct 15).
  assert.match(html, /New York Marriott Marquis<\/th><td class="holiday-cost">\$493<\/td><td class="holiday-cost">\$472<\/td><td class="holiday-cost">\$976<\/td>/);
  assert.equal(cheapestTimeCsvText("new-york-city", "2026-12-29").trim().split("\n").length, 15);
});

test("a weekend leaves 7 days before check-in; the page refuses to build once the comparison weekend would", () => {
  assert.equal(cheapestTimeData("new-york-city", "2027-01-14").rows.length, 14);
  const d = cheapestTimeData("new-york-city", "2027-01-15");
  assert.equal(d.rows.length, 13);
  assert.ok(!d.rows.some((r) => r.check_in === "2027-01-22"));
  assert.match(cheapestTimePage("new-york-city", "2027-01-15"), /13 Weekends Priced/);
  assert.throws(() => cheapestTimeData("new-york-city", "2027-01-29"), /refresh the receipt/);
});

test("Las Vegas page: Sunday-to-Wednesday pairs, 13 dates, 4x-spread hotels left out, resort fees on the first screen", () => {
  const d = cheapestTimeData("las-vegas", "2026-12-29");
  assert.equal(d.rows.length, 13);
  assert.equal(d.base.check_in, "2027-02-05");
  assert.deepEqual(d.pairs.map((x) => [x.span, x.hotels, x.cheaper, x.change]), [["Jul 18-21", 21, 21, -45], ["Apr 11-14", 27, 23, -36]]);
  assert.deepEqual(d.excluded, ["Circus Circus Hotel and Casino", "Ellis Island Casino & Hotel", "MGM Grand", "W Las Vegas"]);
  const html = cheapestTimePage("las-vegas", "2026-12-29");
  assert.match(html, /<title>Cheapest Time to Go to Las Vegas With Kids: Dates Priced<\/title>/);
  assert.match(html, /Go Sunday to Wednesday\. In July, all 21 hotels we compared cost less Jul 18-21 \(Sun-Wed\) than on the weekend just before \(Jul 16-18\), typically 45% less\. Resort fees and taxes are extra\./);
  assert.match(html, /Jul 18-21<small>Sun-Wed; Summer break<\/small>/);
  assert.match(html, /Excalibur Hotel &amp; Casino<\/th><td class="holiday-cost">\$137<\/td><td class="holiday-cost">\$238<\/td><td class="holiday-cost">\$121<\/td>/);
  assert.ok(!/Manhattan|Hotel Week/.test(html));
  assert.equal(cheapestTimeCsvText("las-vegas", "2026-12-29").trim().split("\n").length, 14);
  // Both pairs are months away, so they stay until the page itself stops building (Feb 5 baseline, Jan 29); the Jan 22 row leaves Jan 15.
  assert.equal(cheapestTimeData("las-vegas", "2027-01-28").pairs.length, 2);
  assert.match(cheapestTimePage("las-vegas", "2027-01-15"), /One weekend, not all of February\./);
  assert.match(cheapestTimePage("las-vegas", "2026-12-29"), /Resort fees and taxes are extra<\/strong>/);
});
