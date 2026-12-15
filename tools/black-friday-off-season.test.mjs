import test from "node:test";
import assert from "node:assert/strict";
import { readFileSync } from "node:fs";
import { blackFridayEnded, blackFridayOpen, blackFridayPage, blackFridaySeason, readDealChecks, spendSave } from "./page-generation/deals-pages.mjs";
import { currentHand } from "./page-generation/resort-conditions-page.mjs";

const checks = readDealChecks();
const season = blackFridaySeason();
// A day when nothing is listed any more: the deploy was blocked from Dec 28 because this page had no figure and no photo.
const off = "2027-01-20";

test("Black Friday page off season: past savings, a photo and no open-offer wording", () => {
  const ended = blackFridayEnded(checks, off, season);
  assert.ok(ended.length >= 3, "the week's priced offers stay on record");
  const html = blackFridayPage(checks.filter((c) => c.expires_on < off), off, season);
  const lead = /<h1>[^<]*<\/h1>\s*<p>([^<]*)<\/p>/.exec(html)[1];
  assert.ok(lead.split(/\s+/).length <= 30, lead);
  assert.ok(lead.includes(`$${ended.at(-1).r.save} to $${ended[0].r.save}`), lead);
  assert.match(html, /<figcaption>[^<]+\. Photo: /);
  assert.doesNotMatch(html, /still open|open now \(|today<\/strong>|>Save ≈|all ended|Not observed|\bUSD\b/);
  assert.equal((html.match(/<td class="bf-save">/g) ?? []).length, ended.length);
  for (const { c, r } of ended) {
    assert.ok(c.observed_on >= "2026-11-20" && c.observed_on <= season.cyber_monday, c.id);
    assert.deepEqual([r.without, r.with], [spendSave(c, c.expires_on).without, spendSave(c, c.expires_on).with]);
    // "Ended <date>" only when the offer posted its own end date.
    const row = html.split('id="bf-ended-title"')[1].split(`href="./${c.id}.html"`)[1].split("</tr>")[0];
    assert.match(row, c.deadline_stated === false ? /No end date posted; off our list after / : /Ended /, c.id);
  }
});

test("Ended Black Friday sales appear only after they end, never before the sale", () => {
  assert.deepEqual(blackFridayEnded(checks, season.black_friday, season), []);
  const day = "2026-11-30";
  for (const { c } of blackFridayEnded(checks, day, season)) assert.ok(c.expires_on < day, c.id);
  assert.equal(blackFridayOpen(off, checks.filter((c) => c.expires_on < off)), false);
});

test("Mount Snow childcare: the passed holiday dates leave the line, the line stays", () => {
  const data = JSON.parse(readFileSync(new URL("./page-generation/resort-conditions.json", import.meta.url), "utf8"));
  const line = (day) => currentHand(data.resorts["mount-snow"], day).plan.find((p) => p.label === "Childcare")?.text ?? "";
  assert.match(line("2026-12-31"), /Dec 26-31, 2026/);
  assert.match(line("2027-01-01"), /Friday to Sunday plus Feb 15-18, 2027/);
  assert.doesNotMatch(line("2027-01-01"), /Dec 26/);
});
