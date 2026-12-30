// D73 finding: figures come only from black-friday-pass-prices.json (dated official-page reads).
import test from "node:test";
import assert from "node:assert/strict";
import { existsSync } from "node:fs";
import { readPassPrices, passPriceRows, passPriceSummary, passPriceFinding, passPricesPage, passPricesCsv } from "./page-generation/pass-prices-finding-page.mjs";

const reads = readPassPrices();

test("every read cites an existing dated note and an official page", () => {
  for (const r of reads) {
    assert.ok(existsSync(new URL(`../docs/research/${r.note}`, import.meta.url)), r.note);
    assert.match(r.url, /^https:\/\/(www\.)?(buschgardens|seaworld|sesameplace|legoland)\.com\//);
    assert.match(r.date, /^2026-1[12]-\d\d$/);
  }
});

test("the finding counts only parks read on Black Friday weekend: 0 of 4 cheaper, Tampa cost more (correction 12-29)", () => {
  const s = passPriceSummary(reads);
  assert.equal(s.rows.length, 6);
  assert.equal(s.counted.length, 4);
  assert.deepEqual(s.notWeekend.map((r) => r.park).sort(), ["Busch Gardens Williamsburg", "Sesame Place Philadelphia"]);
  assert.equal(s.less.length, 0);
  assert.deepEqual(s.more.map((r) => r.park), ["Busch Gardens Tampa"]);
  assert.equal(s.same.length, 3);
  const philly = passPriceRows(reads).find((r) => r.park === "Sesame Place Philadelphia");
  assert.equal(philly.presale, 103.5); assert.equal(philly.blackFriday, 119.25);
  assert.equal(passPriceFinding(reads).figure, "0 of 4");
  assert.equal(passPriceFinding(reads).headline, "At 4 parks, Black Friday weekend wasn't the cheapest time to buy a pass");
});

test("excluded Williamsburg Nov 27 read never feeds the table", () => {
  const w = passPriceRows(reads).find((r) => r.park === "Busch Gardens Williamsburg");
  assert.equal(w.blackFriday, 113.99);
});

test("a cheaper Black Friday read removes the card and blocks the page", () => {
  const flipped = reads.map((r) => (r.park === "SeaWorld Orlando" && r.date === "2026-11-20" ? { ...r, price: 99.99 } : r));
  assert.equal(passPriceFinding(flipped), null);
  assert.throws(() => passPricesPage(flipped), /cheaper on Black Friday/);
});

test("page and CSV", () => {
  const html = passPricesPage(reads);
  assert.match(html, /<link rel="canonical" href="https:\/\/familytripwise.com\/findings\/theme-park-passes-black-friday-prices.html">/);
  assert.match(html, /\$99 → \$79/);
  assert.doesNotMatch(html, /Not at 6|At 6 parks|six parks|0 of 6/);
  assert.match(html, /We didn't get a usable price at Busch Gardens Williamsburg or Sesame Place Philadelphia on Black Friday weekend\. A lower price could have appeared then\./);
  assert.match(html, /Corrected Dec 29, 2026/);
  assert.match(html, /2027 Season Pass with Aquatica/);
  assert.match(passPricesCsv(reads), /"Sesame Place Philadelphia","Bronze season pass","2026-11-20","Black Friday","119.25","175.5","no: no read on Black Friday weekend"/);
  assert.equal(passPricesCsv(reads).trim().split("\n").length, reads.length + 1);
});
