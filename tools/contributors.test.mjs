import assert from "node:assert/strict";
import { readFileSync, existsSync } from "node:fs";
import { resolve, dirname } from "node:path";
import test from "node:test";
import { contributorCredit, milesProfilePage, milesContributor } from "./page-generation/contributors.mjs";
import { expectedSitemapCount } from "./sitemap-inventory.mjs";
import { allDealUrls } from "./page-generation/deals-pages.mjs";

const sitemap = readFileSync("site/sitemap.xml", "utf8");
const urls = [...sitemap.matchAll(/<loc>(.*?)<\/loc>/g)].map(match => match[1]);
const guides = urls.filter(url => /\/(where-to-stay|things-to-do|family-itinerary)\//.test(url));

test("all 42 guides have one disclosed AI credit immediately after their title", () => {
  assert.equal(guides.length, 42);
  for (const url of guides) {
    const path = `site${new URL(url).pathname}`;
    const html = readFileSync(path, "utf8");
    assert.equal(html.split(contributorCredit()).length - 1, 1, path);
    assert.ok(html.includes(`</h1>\n`), path);
    assert.match(html, /<\/h1>\s*<p class="contributor-credit">By <a href="\.\.\/contributors\/miles-rowan\.html">Miles Rowan<\/a> \(AI\) · reviewed&nbsp;by&nbsp;<a href="\.\.\/contributors\/apoorva-garg\.html">Apoorva&nbsp;Garg<\/a>/, path);
    assert.ok(existsSync(resolve(dirname(path), `../${milesContributor.path}`)), path);
  }
});

test("Miles profile is generated, linked and honest about AI and historical attribution", () => {
  const html = readFileSync(`site/${milesContributor.path}`, "utf8");
  assert.equal(html, milesProfilePage());
  assert.match(html, /rel="canonical" href="https:\/\/familytripwise.com\/contributors\/miles-rowan.html"/);
  assert.match(html, /<h1 id="profile-name">Miles Rowan<\/h1>/);
  assert.equal(html.split("AI researcher &middot; Family travel research").length - 1, 1);
  assert.match(html, /specializes in family hotel research, activity comparisons, and practical itineraries/);
  assert.match(html, /credit reflects ongoing research and guide maintenance/);
  assert.doesNotMatch(html, /Curious about|Meticulous about|Always leaving room/i);
  assert.match(html, /href="..\/about.html">our research and review process/);
  assert.doesNotMatch(html, /not a human|not a person|human memories|no personal hotel stays/);
  assert.match(html, /href="[^"]*contributors\/apoorva-garg\.html"/);
  assert.doesNotMatch(html, /"@type"\s*:\s*"Person"|noindex/);
});

test("supporting profile inventory is complete without attributing non-guide pages", () => {
  const inventory = JSON.parse(readFileSync("ops/gsc-monitor.json", "utf8"));
  assert.equal(urls.length, expectedSitemapCount());
  // The GSC monitor may keep ended deal pages after they leave the sitemap (OWNER D46 #5).
  assert.deepEqual(urls.filter(url => !inventory.urls.includes(url)), []);
  assert.deepEqual(inventory.urls.filter(url => !urls.includes(url) && !allDealUrls().includes(url)), []);
  assert.equal(urls.filter(url => url.endsWith(`/${milesContributor.path}`)).length, 1);
  for (const path of ["index.html", "about.html", milesContributor.path, "contributors/apoorva-garg.html"]) {
    assert.ok(!readFileSync(`site/${path}`, "utf8").includes(contributorCredit()), path);
  }
});

test("Miles profile keeps every first-screen paragraph at 30 words or fewer (G13 audit)", () => {
  const html = readFileSync(`site/${milesContributor.path}`, "utf8");
  const lead = html.slice(html.indexOf("<main"), html.indexOf("<h2"));
  const counts = [...lead.matchAll(/<p\b[\s\S]*?<\/p>/g)].map(m => m[0].replace(/<[^>]+>/g, " ").split(/\s+/).filter(Boolean).length);
  assert.ok(counts.length >= 3);
  for (const n of counts) assert.ok(n <= 30, `paragraph of ${n} words`);
});
