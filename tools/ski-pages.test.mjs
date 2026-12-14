import { test } from "node:test";
import assert from "node:assert/strict";
import { skiData, skiPage, skiPath, validateSkiCity, pricesFresh } from "./page-generation/ski-page.mjs";

const visible = (html) => html.replace(/<head>[\s\S]*?<\/head>/, "").replace(/<[^>]+>/g, " ");

test("ski data validates for every city", () => {
  const data = skiData();
  for (const [slug, city] of Object.entries(data.cities)) assert.deepEqual(validateSkiCity(city), [], slug);
});

test("NYC ski page shows dated prices while fresh and none once the read is over 30 days old", () => {
  const data = skiData();
  const city = data.cities["new-york-city"];
  const freshDay = city.observed_on;
  const html = skiPage("new-york-city", data, freshDay);
  assert.ok(pricesFresh(city, freshDay));
  for (const x of ["$348", "$89", "$99.99", "$45 processing fee", "Family of 4: 2 adults + 2 kids, ages 5 and 8"]) assert.ok(html.includes(x), x);
  const stale = new Date(Date.parse(`${freshDay}T00:00:00Z`) + 31 * 864e5).toISOString().slice(0, 10);
  const old = visible(skiPage("new-york-city", data, stale));
  assert.equal(pricesFresh(city, stale), false);
  assert.doesNotMatch(old, /\$\d/, "no dollar figure once stale");
  assert.match(old, /Check live/);
});

test("a hill without posted prices never shows last season's", () => {
  const html = visible(skiPage("new-york-city", skiData(), skiData().cities["new-york-city"].observed_on));
  assert.match(html, /Thunder Ridge[\s\S]*2026–27 prices not posted yet/);
  assert.doesNotMatch(html, /\$82|\$72\b/, "Thunder Ridge's 2025-26 rates stay off the page");
});

test("validation rejects a price outside the fields that hide", () => {
  const city = structuredClone(skiData().cities["new-york-city"]);
  city.hills[0].kids.push("Lessons $50");
  city.hills[1].getting_there = "Bus $10";
  const errors = validateSkiCity(city);
  assert.ok(errors.some((x) => /kid line holds a price/.test(x)));
  assert.ok(errors.some((x) => /getting_there holds a price/.test(x)));
});

test("ski path", () => assert.equal(skiPath("new-york-city"), "ski/skiing-near-new-york-city-with-kids.html"));

test("G13 (12-13): the top answer figure stays at 30 words or fewer (DC 45, Chicago 50, NYC tubing 41 before)", async () => {
  const { tubingData } = await import("./page-generation/ski-page.mjs");
  const words = (html) => {
    const fig = html.match(/<p class="holiday-answer-figure">[\s\S]*?<\/p>/);
    return fig ? fig[0].replace(/<[^>]+>/g, " ").replace(/&[a-z#0-9]+;/g, "x").trim().split(/\s+/).length : 0;
  };
  const day = "2026-12-13";
  // Boston (40 before) and Las Vegas (54 before) joined on 12-13 (second release).
  for (const slug of ["chicago", "washington-dc", "boston", "las-vegas"]) {
    const n = words(skiPage(slug, skiData(), day));
    assert.ok(n > 0 && n <= 30, `${slug}: ${n} words`);
  }
  const t = words(skiPage("new-york-city", tubingData(), day));
  assert.ok(t > 0 && t <= 30, `NYC tubing: ${t} words`);
  // Grand Geneva's $306 includes the 5.5% tax: (2 × $100 + $75 + $15) × 1.055 = $305.95.
  assert.match(visible(skiPage("chicago", skiData(), day)), /\$306[\s\S]*with 5\.5% tax/);
});

test("Rhea picks 12-14 row 2: NYC kids' lessons table shows dated lesson prices for 30 days, then none", () => {
  const data = skiData();
  const city = data.cities["new-york-city"];
  assert.equal(city.lessons.rows.length, city.hills.length, "one lesson row per hill");
  const on = visible(skiPage("new-york-city", data, "2026-12-14"));
  assert.match(on, /Kids' ski lessons by hill/);
  assert.match(on, /Belleayre[\s\S]*Lesson page\s*, read Dec 14[\s\S]*Ages 4–6[\s\S]*\$139 online/);
  assert.match(on, /Thunder Ridge[\s\S]*\$75 weekends, \$55 midweek/);
  assert.doesNotMatch(on, /2026–27 not posted/, "Belleayre's lesson line is current");
  const lessons = (html) => html.match(/<section id="lessons"[\s\S]*?<\/section>/)[0];
  const late = lessons(skiPage("new-york-city", data, "2027-01-14"));
  assert.doesNotMatch(visible(late), /\$\d/, "no lesson price 31 days after the read");
  assert.match(late, /Ages 4–6/, "ages stay");
  const bad = structuredClone(city);
  bad.lessons.rows[0].youngest = "Ages 4, $10";
  assert.ok(validateSkiCity(bad).some((x) => /youngest holds a price/.test(x)));
});
