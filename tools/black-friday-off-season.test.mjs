import test from "node:test";
import assert from "node:assert/strict";
import { readFileSync } from "node:fs";
import { blackFridayPast, blackFridayOpen, blackFridayPage, blackFridaySeason, isRealDeal, readDealChecks, spendSave } from "./page-generation/deals-pages.mjs";
import { currentHand } from "./page-generation/resort-conditions-page.mjs";

const checks = readDealChecks();
const committedSeason = blackFridaySeason();
// The off-season version is tested switched on; the committed switch decides whether parents see it.
const season = { ...committedSeason, past_season: { ...committedSeason.past_season, recap_approved: true } };
const addDays = (iso, n) => new Date(Date.parse(`${iso}T00:00:00Z`) + n * 864e5).toISOString().slice(0, 10);
const today = new Intl.DateTimeFormat("en-CA", { timeZone: "America/New_York" }).format(new Date());
// Every check kept, none still listed on `day`, so a routine re-read or relisting cannot break these tests.
const closedBy = (day) => checks.map((c) => {
  if (c.expires_on < day) return c;
  // The "May end <date>" flag and deadline text must match expires_on, so a moved copy drops both.
  const { hub_deadline, v2, ...rest } = c;
  const { saver_flag, ...v2Rest } = v2 ?? {};
  return { ...rest, ...(v2 ? { v2: v2Rest } : {}), expires_on: addDays(day, -1) };
});
const later = (a, b) => (a > b ? a : b);
// A day when nothing is listed any more: the deploy was blocked from Dec 28 because this page had no figure and no photo.
const off = later("2027-01-20", addDays(today, 14));

test("Black Friday page off season: past savings, a photo and no open-offer wording, this season and next", () => {
  // The second case is next autumn with new sale dates and nothing priced yet after the sale: the last season still answers.
  for (const [day, s] of [[off, season], ["2027-12-20", { ...season, black_friday: "2027-11-26", cyber_monday: "2027-11-29" }]]) {
    const past = blackFridayPast(closedBy(day), day, s);
    assert.equal(past.length, season.past_season.offers.length);
    const html = blackFridayPage(closedBy(day), day, s);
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
  const day = later("2026-12-28", addDays(today, 1));
  const html = blackFridayPage(closedBy(day), day, season);
  const shown = /May still be on sale:<\/strong> (.*?)<\/p>/.exec(html)?.[1] ?? "";
  for (const o of season.past_season.offers) {
    const c = checks.find((x) => x.id === o.id);
    const listed = c.observed_on > o.read && c.v2.spend_save.with.parts[0].unit_amount <= o.each && c.observed_on >= addDays(day, -30);
    assert.equal(shown.includes(`>${c.operator}</a>`), listed, o.id);
  }
  const late = addDays(later("2026-12-28", today), 60);
  assert.doesNotMatch(blackFridayPage(closedBy(late), late, season), /May still be on sale/);
  assert.match(html, new RegExp(`Show ${season.past_season.offers.length - 6} smaller savings`));
});

test("The off-season version stays off until it is approved", () => {
  const html = blackFridayPage(closedBy(off), off, { ...season, past_season: { ...season.past_season, recap_approved: false } });
  assert.doesNotMatch(html, /What a Family of 4 Saved|bf-ended-title/);
  assert.match(html, /No open offer we checked saves a family of 4/);
});

test("A single open offer gets a singular lead with its saving and visits", () => {
  const c = checks.find((x) => x.id === "six-flags-great-adventure-gold-pass-silver-price");
  const day = c.expires_on;
  const html = blackFridayPage([...closedBy(day).filter((x) => x.id !== c.id && x.observed_on < day), c], day, { ...season, unconfirmed: [], past_season: { ...season.past_season, offers: [] } });
  const r = spendSave(c, day);
  assert.ok(html.includes(`One offer we priced is still open: ${c.operator}, about $${r.save} saved for a family of 4 over ${c.v2.spend_save.unit_short}`));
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
  const day = today;
  if (!blackFridayOpen(day, checks)) return;
  const html = blackFridayPage(checks, day, season);
  assert.match(html, /open now \(/);
  assert.match(html, /<details class="deals-other">\s*<summary>Show \d+ past sales<\/summary>/);
  assert.equal(blackFridayOpen(day, checks), true);
  assert.equal(blackFridayOpen(off, closedBy(off)), false);
});

test("Mount Snow childcare: the passed holiday dates leave the line, the line stays", () => {
  const data = JSON.parse(readFileSync(new URL("./page-generation/resort-conditions.json", import.meta.url), "utf8"));
  const line = (day) => currentHand(data.resorts["mount-snow"], day).plan.find((p) => p.label === "Childcare")?.text ?? "";
  assert.match(line("2026-12-31"), /Dec 26-31, 2026/);
  assert.match(line("2027-01-01"), /Friday to Sunday plus Feb 15-18, 2027/);
  assert.doesNotMatch(line("2027-01-01"), /Dec 26/);
});

test("An offer that went on sale after Black Friday shows only when nothing else is open, with its sale date", () => {
  const day = later("2026-12-28", addDays(today, 1));
  const { hub_deadline, ...base } = checks.find((c) => isRealDeal(c, c.observed_on) && !c.v2.price_sample);
  const open = (id) => ({ ...base, id, operator: `Operator ${id}`, expires_on: addDays(day, 5), v2: { ...base.v2, saver_flag: undefined, eligibility: undefined, og_image: `images/og/deals/${id}.png` } });
  const s = { ...season, unconfirmed: [], later_offers: { "late-offer": { on_sale: "2026-12-01" } } };
  const rest = closedBy(day);
  const alone = blackFridayPage([...rest, open("late-offer")], day, s);
  assert.match(alone, /One offer we priced is open \(on sale since December 1\): Operator late-offer/);
  const both = blackFridayPage([...rest, open("late-offer"), open("sale-offer")], day, s);
  assert.match(both, /Operator sale-offer/);
  assert.doesNotMatch(both, /Operator late-offer/);
  for (const id of Object.keys(committedSeason.later_offers ?? {})) assert.ok(checks.some((c) => c.id === id), `later_offers names unknown check ${id}`);
});
