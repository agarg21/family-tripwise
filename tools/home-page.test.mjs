// G16 (2026-12-17): the home page is short, every city card links all its guides, and no figure can disagree with its source page.
import test from "node:test";
import assert from "node:assert/strict";
import { readFileSync } from "node:fs";
import { homePage, lowestWeekends, topDeal, citySlug } from "./page-generation/home-page.mjs";
import { studyToday } from "./page-generation/holiday-hotel-study.mjs";
import { CHRISTMAS_UNTIL, destinations, holidayGuides, stripSiteChrome } from "./page-generation/site-chrome.mjs";
import { dealsHubPage, isRealDeal, readDealChecks, spendSave } from "./page-generation/deals-pages.mjs";

const text = (html) => html.replace(/<[^>]+>/g, " ").replaceAll("&nbsp;", " ").replace(/\s+/g, " ");
const card = (html, name) => html.split(`id="${citySlug(name)}"`)[1].split("</article>")[0];

test("every city card links every non-ski guide of that city", () => {
  const html = stripSiteChrome(homePage("2026-12-17"));
  for (const d of destinations.filter((x) => !x.skiHub)) {
    const body = card(html, d.name);
    assert.ok(html.includes(`class="home-chip" href="#${citySlug(d.name)}"`), `${d.name}: chip`);
    for (const [path] of d.guides.filter(([p]) => !p.startsWith("ski/"))) assert.ok(body.includes(`href="./${path}"`), `${d.name}: ${path}`);
  }
});

test("hotel figures: on the page they link, never above a lower both-nights total on any linked page, gone 7 days before the stay", () => {
  // Today's date: the committed hotel pages drop a weekend's figures on the same day.
  const html = homePage(studyToday());
  for (const c of lowestWeekends(studyToday()).filter((x) => x.lowest)) {
    const total = `$${c.lowest.total.toLocaleString("en-US")}`;
    assert.ok(text(card(html, c.name)).includes(`≈ ${total} `), `${c.name}: home`);
    const linked = [...c.pages].filter((p) => /family-hotel|family-resorts/.test(p)).map((p) => [p, text(readFileSync(new URL(`../site/${p}`, import.meta.url), "utf8"))]);
    assert.ok(linked.find(([p]) => p === c.lowest.page)[1].includes(total), `${c.name}: ${total} is on ${c.lowest.page}`);
    // "About $138-$635 a night" is each rooms page's own low for the same party and weekend.
    for (const [p, t] of linked.filter(([path]) => /hotel-rooms/.test(path))) {
      const low = t.match(/About \$([\d,]+)[–-]/)?.[1];
      assert.ok(low, `${p}: its own low`);
      assert.ok(c.lowest.total <= 2 * Number(low.replace(",", "")) + 1, `${p}: shows a lower price than home`);
    }
  }
  assert.doesNotMatch(homePage("2028-01-15"), /home-price"|Lowest 2-night total|Not sure where yet/);
});

test("the lead's counts hold: most cities have things to do and a day plan", () => {
  const all = destinations.filter((d) => !d.skiHub);
  for (const kind of ["things-to-do/", "family-itinerary/"]) assert.ok(all.filter((d) => d.guides.some(([p]) => p.startsWith(kind))).length > all.length / 2, kind);
});

test("the deal line is the biggest open real deal and disappears with it", () => {
  const today = studyToday();
  const deal = topDeal(today);
  if (deal) assert.ok(text(homePage(today)).includes(`Save ≈ $${spendSave(deal, today).save.toLocaleString("en-US")}`));
  assert.equal(topDeal("2028-01-01"), null);
  assert.doesNotMatch(homePage("2028-01-01"), /home-save/);
});

test("Christmas guides show through the holiday weekend, Black Friday is gone", () => {
  const during = stripSiteChrome(homePage(CHRISTMAS_UNTIL));
  for (const [path] of holidayGuides) assert.ok(during.includes(`./${path}`), path);
  const after = stripSiteChrome(homePage("2027-01-04"));
  assert.doesNotMatch(after, /hristmas/);
  // The hotel-price study stays linked once the Christmas card goes, on this page and the deals hub, or it falls
  // under 3 inbound links and blocks the Jan 4 deploy (rehearsal 12-20).
  const study = /href="\.{1,2}\/holidays\/holiday-hotel-prices-family-of-4\.html"/g;
  for (const html of [during, after, stripSiteChrome(dealsHubPage(readDealChecks(), CHRISTMAS_UNTIL)), stripSiteChrome(dealsHubPage(readDealChecks(), "2027-01-04"))]) assert.equal(html.match(study)?.length, 1);
  for (const html of [during, after]) assert.doesNotMatch(html, /Black Friday/);
});

test("The home page leads with a deal anyone can buy; a residents-only offer is the fallback", () => {
  const checks = readDealChecks();
  const base = checks.find((c) => isRealDeal(c, c.observed_on) && !c.v2.price_sample);
  const day = base.observed_on;
  const make = (id, extra) => ({ ...base, id, expires_on: day, v2: { ...base.v2, saver_flag: undefined, eligibility: undefined, og_image: `images/og/deals/${id}.png`, ...extra } });
  const everyone = make("open-offer", {});
  const locals = make("a-locals-offer", { eligibility: "Local residents only" });
  assert.equal(topDeal(day, [locals, everyone]).id, "open-offer");
  assert.equal(topDeal(day, [locals]).id, "a-locals-offer");
});
