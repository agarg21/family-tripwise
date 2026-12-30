import { test } from "node:test";
import assert from "node:assert/strict";
import { tubingData, skiPage, skiPath, validateSkiCity, pricesFresh, skiUrls } from "./page-generation/ski-page.mjs";

const visible = (html) => html.replace(/<head>[\s\S]*?<\/head>/, "").replace(/<[^>]+>/g, " ");
const data = tubingData();
const city = data.cities["new-york-city"];

test("tubing data validates and gets its own path and URL", () => {
  assert.equal(data.kind, "tubing");
  assert.deepEqual(validateSkiCity(city), []);
  assert.equal(skiPath("new-york-city", "tubing"), "ski/snow-tubing-near-new-york-city-with-kids.html");
  assert.ok(skiUrls().includes("https://familytripwise.com/ski/snow-tubing-near-new-york-city-with-kids.html"));
});

test("NYC tubing page uses tubing words, height rules and a dated family estimate", () => {
  const html = skiPage("new-york-city", data, "2026-12-28");
  const title = html.match(/<title>([^<]*)<\/title>/)[1];
  assert.ok(title.length <= 60, title);
  assert.match(title, /^Snow Tubing Near NYC With Kids: 8 Parks, Heights, Prices$/);
  assert.match(html, /<h1>Snow Tubing Near New York City With Kids: 8&nbsp;Parks, Height Rules and Prices<\/h1>/);
  assert.match(html, /Height rule for kids/);
  assert.doesNotMatch(visible(html), /lift ticket|Hill by hill|3rd to 5th graders|We haven't skied/i);
  for (const x of ["$196", "$49 each", "48 inches or taller", "33 to 43 inches", "Little Tikes", "Estimate, price read Dec 21"]) assert.ok(html.includes(x), x);
  assert.match(html, /href="\.\/skiing-near-new-york-city-with-kids\.html"/);
});

test("tubing prices hide once the read is over 30 days old", () => {
  const stale = new Date(Date.parse(`${city.observed_on}T00:00:00Z`) + 31 * 864e5).toISOString().slice(0, 10);
  assert.equal(pricesFresh(city, stale), false);
  const html = skiPage("new-york-city", data, stale);
  assert.doesNotMatch(visible(html), /\$\d/);
  assert.match(html.match(/<title>([^<]*)<\/title>/)[1], /Height Rules$/);
});

test("a future read date is refused", () => {
  const day = new Date(Date.parse(`${city.observed_on}T00:00:00Z`) - 864e5).toISOString().slice(0, 10);
  assert.throws(() => skiPage("new-york-city", data, day), /after today/);
});

test("G16 (12-28): holiday week says which parks run, and dated lines leave", () => {
  const flat = (day) => visible(skiPage("new-york-city", data, day)).replace(/\s+/g, " ");
  const now = flat("2026-12-28");
  assert.match(now, /Mount Peter, family of 4, Dec 30 to Jan 3 \$196 .*Most Dec 30–31 sessions sold out by Dec 28/);
  assert.match(now, /Already running this winter, checked Dec 27–28: Mount Peter \(closed Dec 28 and 29, back Dec 30\) and Big SNOW American Dream/);
  assert.match(now, /Closed, checked Dec 27: Shawnee Mountain \(its Dec 24 report aimed to reopen Dec 31\)/);
  assert.match(now, /Not open yet, checked Dec 27–28: 5 parks with no date/);
  assert.doesNotMatch(now, /OnTheSnow|Pocono tourism board expected/);
  assert.match(now, /Dec 28 and 29: .*Dec 30 and 31: /);
  assert.doesNotMatch(flat("2026-12-30"), /Dec 28 and 29: |back Dec 30\)/);
  assert.doesNotMatch(flat("2027-01-01"), /Dec 30 and 31: |New Year's Eve tubing party/);
  assert.match(flat("2027-01-02"), /its Dec 24 report aimed to reopen Dec 31/);
  assert.match(flat("2027-01-04"), /Weekend tubing for 4 at Mount Peter \$196/);
  assert.doesNotMatch(flat("2027-01-05"), /family of 4, Dec 30|Dec 26 to Jan 1:|checked Dec 2[78]|Not listed for Dec 24|not open (yet )?on Dec 2[78]/);
  // Nothing says "now" once the statuses age out (Jan 5 on).
  for (const day of ["2027-01-05", "2027-01-19"]) assert.doesNotMatch(flat(day), /open now|once it opens|already running|Tubing has started|come first/i, day);
  assert.match(now, /Not listed for Dec 24 to Jan 1/);
  // Totals match the posted per-person prices.
  const hill = (id) => city.hills.find((h) => h.id === id);
  for (const [id, sum] of Object.entries({ "mount-peter": 4 * 49, "big-snow": 4 * 29.99, shawnee: 4 * 54, "holiday-mountain": 4 * 30, campgaw: 4 * 39 })) assert.equal(hill(id).card_figure.figure, `$${sum}`, id);
});
