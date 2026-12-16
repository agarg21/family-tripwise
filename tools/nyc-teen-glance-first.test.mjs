import test from "node:test";
import assert from "node:assert/strict";
import { readFileSync } from "node:fs";

const html = readFileSync(new URL("../site/things-to-do/new-york-city-with-teens.html", import.meta.url), "utf8");

test("NYC teen page: cost box, then photo, then table, then quick picks", () => {
  const box = html.indexOf('class="container answer-box activity-glance"');
  const banner = html.indexOf('<figure class="licensed-photo hero-photo">');
  const table = html.indexOf('id="nyct-activity-comparison"');
  assert.ok(html.indexOf("<h1>") < box && box < banner && banner < table && table < html.indexOf("Pick by what your teen likes"));
  assert.ok(box < html.indexOf("Two days, from ≈ $224") && html.indexOf("Adult needed:") < banner);
  assert.equal((html.match(/<figure /g) || []).length, 1);
  assert.match(html, /grand-central-concourse-2024\.webp.*loading="eager"/);
  assert.match(html, /Photo: D\. Benjamin Miller via <a href="https:\/\/commons\.wikimedia\.org\/wiki\/File:Main_Concourse/);
});

test("NYC teen section links resolve once and the table is keyboard-accessible", () => {
  for (const id of ["nyct-activity-comparison", "nyct-activity-quick-picks", "nyct-activity-notes"]) {
    assert.equal((html.match(new RegExp(`id="${id}"`, "g")) || []).length, 1);
    assert.equal((html.match(new RegExp(`href="#${id}"`, "g")) || []).length, 1);
  }
  assert.match(html, /tabindex="0" role="region" aria-label="New York City teen activity comparison"/);
});
