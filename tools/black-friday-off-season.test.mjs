import test from "node:test";
import assert from "node:assert/strict";
import { readFileSync } from "node:fs";
import { blackFridayPast, blackFridayOpen, blackFridayPage, blackFridaySeason, readDealChecks, spendSave } from "./page-generation/deals-pages.mjs";
import { currentHand } from "./page-generation/resort-conditions-page.mjs";

const checks = readDealChecks();
const season = blackFridaySeason();
// A day when nothing is listed any more: the deploy was blocked from Dec 28 because this page had no figure and no photo.
const off = "2027-01-20";

test("Black Friday page off season: past savings, a photo and no open-offer wording, this season and next", () => {
  // The second case is next autumn with new sale dates and nothing priced yet after the sale: the last season still answers.
  for (const [day, s] of [[off, season], ["2027-12-20", { ...season, black_friday: "2027-11-26", cyber_monday: "2027-11-29" }]]) {
    const past = blackFridayPast(checks, day, s);
    assert.equal(past.length, season.past_season.offers.length);
    const html = blackFridayPage(checks.filter((c) => c.expires_on < day), day, s);
    const lead = /<h1>[^<]*<\/h1>\s*<p>([^<]*)<\/p>/.exec(html)[1];
    assert.ok(lead.split(/\s+/).length <= 30, lead);
    assert.ok(lead.includes(`$${past.at(-1).save} to $${past[0].save}`), lead);
    assert.match(html, /<figcaption>[^<]+\. Photo: /);
    assert.doesNotMatch(html, /still open|open now \(|>Save ≈|all ended|Not observed|\bUSD\b/);
    assert.equal((html.match(/<td class="bf-save">/g) ?? []).length, past.length);
    const body = html.split('id="bf-ended-title"')[1];
    for (const o of past) {
      const row = body.split("<tr>").find((x) => x.includes(`$${o.without}</td><td>$${o.with}</td>`) && x.includes(o.c.operator));
      assert.ok(row, o.id);
      assert.match(row, o.end_posted === false ? /No end date posted; listed here to / : /Ended /, o.id);
    }
  }
});

test("Off season the page leads with passes that cost no more after the sale, only while that read is recent", () => {
  const html = blackFridayPage(checks.filter((c) => c.expires_on < "2026-12-28"), "2026-12-28", season);
  const shown = /Worth checking now:<\/strong> (.*?)<\/p>/.exec(html)?.[1] ?? "";
  for (const o of season.past_season.offers) {
    const c = checks.find((x) => x.id === o.id);
    const now = c.v2.spend_save.with.parts[0].unit_amount;
    const listed = c.observed_on > o.read && now <= o.each && c.observed_on >= "2026-11-28";
    assert.equal(shown.includes(`>${c.operator}</a>`), listed, o.id);
  }
  assert.doesNotMatch(blackFridayPage(checks.filter((c) => c.expires_on < "2027-03-01"), "2027-03-01", season), /Worth checking now/);
  assert.match(html, /Show 6 smaller savings/);
});

test("Dec 26-27: a single open offer gets a singular lead with its saving and visits", () => {
  const html = blackFridayPage(checks.filter((c) => c.id === "six-flags-great-adventure-gold-pass-silver-price" || c.expires_on < "2026-12-26"), "2026-12-26", season);
  assert.match(html, /One offer we priced is still open: Six Flags Great Adventure, about \$88 saved for a family of 4 over 3 visits/);
});

test("Past season rows equal the deal record they came from while it still holds that week's read", () => {
  assert.equal(season.past_season.offers[0].id, "seaworld-orlando-2027-fun-card", "the season's biggest saving stays first after its December re-read");
  for (const o of season.past_season.offers) {
    const c = checks.find((x) => x.id === o.id);
    assert.ok(c, o.id);
    assert.ok(o.read >= "2026-11-20" && o.read <= "2026-11-30" && o.ended >= o.read, o.id);
    assert.ok((o.without - o.with) / o.without >= 0.05, o.id);
    if (o.each) assert.ok(Math.abs(o.each * 4 - o.with) <= 1, `${o.id}: per-person price`);
    if (c.observed_on === o.read) {
      const r = spendSave(c, c.expires_on);
      assert.deepEqual([o.without, o.with, o.over], [r.without, r.with, c.v2.spend_save.unit_short], o.id);
      assert.equal(o.end_posted === false, c.deadline_stated === false, o.id);
    }
  }
});

test("Past rows wait until the day after they ended; with real deals open they stay in a closed section", () => {
  for (const o of blackFridayPast(checks, "2026-11-30", season)) assert.ok(o.ended < "2026-11-30", o.id);
  const day = "2026-12-15";
  const html = blackFridayPage(checks, day, season);
  assert.match(html, /open now \(/);
  assert.match(html, /<details class="deals-other">\s*<summary>Show \d+ past sales<\/summary>/);
  assert.equal(blackFridayOpen(day, checks), true);
  assert.equal(blackFridayOpen(off, checks.filter((c) => c.expires_on < off)), false);
});

test("Mount Snow childcare: the passed holiday dates leave the line, the line stays", () => {
  const data = JSON.parse(readFileSync(new URL("./page-generation/resort-conditions.json", import.meta.url), "utf8"));
  const line = (day) => currentHand(data.resorts["mount-snow"], day).plan.find((p) => p.label === "Childcare")?.text ?? "";
  assert.match(line("2026-12-31"), /Dec 26-31, 2026/);
  assert.match(line("2027-01-01"), /Friday to Sunday plus Feb 15-18, 2027/);
  assert.doesNotMatch(line("2027-01-01"), /Dec 26/);
});
