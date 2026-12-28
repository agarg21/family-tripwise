// Parent interview box (owner D75, QUEUE G25): on the 10 listed hotel pages only, after the first list, linking to the
// prefilled form, and gone once the form closes or the end date passes. The privacy page must describe it.
import test from "node:test";
import assert from "node:assert/strict";
import { readFileSync, readdirSync } from "node:fs";
import { interviewBox, interviewPages, interviewBoxOn, interviewFormUrl, withInterviewBox, formClosedAtBuild } from "./page-generation/interview-box.mjs";
import { formSaysClosed } from "./interview-form-check.mjs";

const site = (p) => readFileSync(new URL(`../site/${p}`, import.meta.url), "utf8");

test("interview box: switches off on the end date's next day, when closed or disabled", () => {
  assert.equal(interviewBoxOn("2027-01-31"), true);
  assert.equal(interviewBoxOn("2027-02-01"), false);
  assert.equal(interviewBoxOn("2026-12-28", { ...interviewBox, form_closed: true }), false);
  assert.equal(interviewBoxOn("2026-12-28", { ...interviewBox, enabled: false }), false);
  const html = `<main><section id="by-room"></section></main>`;
  assert.equal(withInterviewBox("where-to-stay/orlando-family-hotel-rooms.html", html, "2027-02-01"), html);
  assert.equal(withInterviewBox("where-to-stay/boston-family-hotel-rooms.html", html, "2026-12-28"), html);
  if (!formClosedAtBuild()) assert.match(withInterviewBox("where-to-stay/orlando-family-hotel-rooms.html", html, "2026-12-28"), /id="parent-interviews"[\s\S]*<section id="by-room">/);
  assert.equal(formSaysClosed("<div>This form is no longer accepting responses.</div>"), true);
  assert.equal(formSaysClosed("<form>Tell us about your trip</form>"), false);
});

test("interview box: form link prefills the city and tags the campaign", () => {
  assert.equal(interviewFormUrl("washington-dc"), `${interviewBox.form}?usp=pp_url&entry.149408955=Washington%2C%20DC&utm_source=site&utm_medium=interview_box&utm_campaign=parent-interviews-2026-12`);
  assert.match(interviewFormUrl("new-york-city"), /entry\.149408955=New%20York%20City&/);
});

test("interview box: built pages carry it once, below the page top, and no other page does", () => {
  const today = process.env.FT_BUILD_DATE || new Intl.DateTimeFormat("en-CA", { timeZone: "America/New_York" }).format(new Date());
  const on = interviewBoxOn(today) && !formClosedAtBuild();
  for (const path of Object.keys(interviewPages)) {
    const html = site(path);
    const count = (html.match(/id="parent-interviews"/g) || []).length;
    assert.equal(count, on ? 1 : 0, `${path} interview box count`);
    if (!on) continue;
    assert.ok(html.indexOf('id="parent-interviews"') > html.indexOf("<h2"), `${path}: box comes after the first section heading`);
    assert.match(html, /target="_blank" rel="noopener">Tell us about your trip<span class="visually-hidden"> \(opens a Google Form in a new tab\)<\/span><\/a>/);
    assert.match(html, /href="\.\.\/privacy\.html#parent-interviews"/);
  }
  for (const file of readdirSync(new URL("../site/where-to-stay/", import.meta.url))) {
    if (!file.endsWith(".html") || interviewPages[`where-to-stay/${file}`]) continue;
    assert.doesNotMatch(site(`where-to-stay/${file}`), /id="parent-interviews"/, file);
  }
});

test("privacy page explains the interview form, its retention and deletion", () => {
  const privacy = site("privacy.html");
  assert.match(privacy, /id="parent-interviews"/);
  assert.match(privacy, /Google Privacy Policy/);
  assert.match(privacy, /March 31, 2027/);
  assert.doesNotMatch(privacy, /no accounts, sign-ups/);
});
