// G16 (2026-12-17): the home page is short, every city card links all its guides, and no figure can disagree with its source page.
import test from "node:test";
import assert from "node:assert/strict";
import { readFileSync } from "node:fs";
import { homePage, topDeal, CHRISTMAS_UNTIL, citySlug } from "./page-generation/home-page.mjs";
import { lowestWeekends, studyToday } from "./page-generation/holiday-hotel-study.mjs";
import { destinations, holidayGuides, stripSiteChrome } from "./page-generation/site-chrome.mjs";
import { spendSave } from "./page-generation/deals-pages.mjs";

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

test("hotel figures match the city's own hotel page and leave 7 days before the stay", () => {
  // Today's date: the committed hotel pages drop a weekend's figures on the same day.
  const html = homePage(studyToday());
  const priced = lowestWeekends(studyToday()).filter((c) => c.lowest);
  for (const c of priced) {
    const total = `$${c.lowest.total.toLocaleString("en-US")}`;
    const name = destinations.find((d) => d.guides.some(([p]) => p === c.page)).name;
    assert.ok(text(card(html, name)).includes(`≈ ${total} hotel, 2 nights`), `${c.name}: home`);
    assert.ok(text(readFileSync(new URL(`../site/${c.page}`, import.meta.url), "utf8")).includes(total), `${c.name}: ${total} is on its hotel page`);
  }
  const late = homePage("2028-01-15");
  assert.doesNotMatch(late, /home-price"|Prices are the lowest|Not sure where yet/);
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
  for (const html of [during, after]) assert.doesNotMatch(html, /Black Friday/);
});
