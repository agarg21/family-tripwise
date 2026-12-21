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
  const html = skiPage("new-york-city", data, city.observed_on);
  const title = html.match(/<title>([^<]*)<\/title>/)[1];
  assert.ok(title.length <= 60, title);
  assert.match(title, /^Snow Tubing Near NYC With Kids: 8 Parks, Heights, Prices$/);
  assert.match(html, /<h1>Snow Tubing Near New York City With Kids: 8&nbsp;Parks, Height Rules and Prices<\/h1>/);
  assert.match(html, /Height rule for kids/);
  assert.doesNotMatch(visible(html), /lift ticket|Hill by hill|3rd to 5th graders|We haven't skied/i);
  for (const x of ["$196", "$49 each, 90 minutes", "48 inches or taller", "33 to 43 inches", "Little Tikes", "Estimate, read Dec 21"]) assert.ok(html.includes(x), x);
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

test("G16 (12-21): Christmas week says which parks run, and dated lines leave", () => {
  const flat = (day) => visible(skiPage("new-york-city", data, day)).replace(/\s+/g, " ");
  const now = flat("2026-12-21");
  assert.match(now, /Mount Peter, family of 4, Dec 26 to Jan 3 \$196/);
  assert.match(now, /Already running this winter, checked Dec 21: Mount Peter \(next sessions Dec 26\), Big SNOW American Dream and Shawnee Mountain \(next listed day Dec 24\)/);
  assert.match(now, /Not open yet, checked Dec 21: Blue Mountain \(about Dec 23, says the Pocono tourism board\) and 4 others with no date/);
  assert.doesNotMatch(now, /OnTheSnow/);
  assert.match(now, /Christmas Eve: .*Christmas Day: /);
  assert.match(flat("2026-12-23"), /The Pocono tourism board expected it around Dec 23/);
  assert.doesNotMatch(flat("2026-12-26"), /Christmas (Eve|Day): |next sessions Dec 26|next listed day|66°F/);
  assert.match(flat("2027-01-04"), /Weekend tubing for 4 at Mount Peter \$196/);
  assert.doesNotMatch(flat("2027-01-04"), /family of 4, Dec 26|Dec 26 to Jan 1:|checked Dec 21|Not listed for Dec 24|not open (yet )?on Dec 21/);
  // Nothing says "now" once the statuses age out (Dec 29 on).
  for (const day of ["2026-12-29", "2027-01-04", "2027-01-19"]) assert.doesNotMatch(flat(day), /open now|once it opens|already running|Tubing has started|come first/i, day);
  assert.match(now, /Not listed for Dec 24 to Jan 1/);
  // Totals match the posted per-person prices.
  const hill = (id) => city.hills.find((h) => h.id === id);
  for (const [id, sum] of Object.entries({ "mount-peter": 4 * 49, "big-snow": 4 * 29.99, shawnee: 4 * 54, "holiday-mountain": 4 * 30, campgaw: 4 * 39 })) assert.equal(hill(id).card_figure.figure, `$${sum}`, id);
});
