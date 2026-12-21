import assert from "node:assert/strict";
import { cpSync, mkdtempSync, readFileSync, readdirSync, rmSync, statSync } from "node:fs";
import { tmpdir } from "node:os";
import { dirname, join, relative } from "node:path";
import test from "node:test";
import { fileURLToPath } from "node:url";

import { teenPages } from "./page-generation/upgrade-page-data.mjs";
import { upgradePriorityPages } from "./upgrade-priority-pages.mjs";

const root = join(dirname(fileURLToPath(import.meta.url)), "..");
const target = "things-to-do/chicago-with-teens.html";

function schemas(html) {
  return [...html.matchAll(/<script type="application\/ld\+json">([\s\S]*?)<\/script>/g)].map((match) => JSON.parse(match[1]));
}

function filesUnder(directory, base = directory) {
  return readdirSync(directory).flatMap((name) => {
    const path = join(directory, name);
    return statSync(path).isDirectory() ? filesUnder(path, base) : [relative(base, path)];
  });
}

test("keeps one canonical, indexable nine-choice Chicago teen page", () => {
  const html = readFileSync(join(root, "site", target), "utf8");
  const sitemap = readFileSync(join(root, "site", "sitemap.xml"), "utf8");
  assert.match(html, /<title>Things to Do in Chicago With Teens: 9 Picks With Costs<\/title>/);
  assert.match(html, /<h1>Things to Do in Chicago With Teens: 9 Picks With Costs<\/h1>/);
  assert.match(html, /<link rel="canonical" href="https:\/\/familytripwise\.com\/things-to-do\/chicago-with-teens\.html">/);
  assert.doesNotMatch(html, /<meta[^>]+name="robots"[^>]+noindex/i);
  assert.equal((sitemap.match(/https:\/\/familytripwise\.com\/things-to-do\/chicago-with-teens\.html/g) || []).length, 1);
  assert.match(html, /Prices checked:<\/strong> December 13-17, 2026 \(Art Institute: November 1; Second City fee: December 8\)/);
  for (const [name] of teenPages[target].rows) assert.ok(html.includes(name), `missing ${name}`);
  assert.equal((html.match(/<tbody>[\s\S]*?<\/tbody>/)?.[0].match(/<tr>/g) || []).length, 9);
});

test("family-of-4 totals add up from the prices shown", () => {
  const { rows, plans, faqs } = teenPages[target], cost = (name) => rows.find((r) => r[0].startsWith(name))[1];
  const total = (name) => Number(cost(name).split("\n")[0].match(/\$(\d+)(?! *-)/)[1]);
  assert.match(cost("Skating"), new RegExp(`\\$${4 * 17}-\\$${4 * 21} for 4`));
  assert.equal(total("Griffin"), Math.round(4 * 25.95));
  assert.equal(total("360 CHICAGO"), 4 * 27);
  assert.equal(total("Architecture boat"), 4 * 28);
  assert.equal(total("Flyover"), Math.round(4 * 27.95));
  assert.equal(total("Art Institute"), 2 * 32 + 2 * 26);
  assert.equal(total("Wrigley"), 4 * 30);
  assert.equal(total("Second City"), 4 * 45);
  assert.ok(cost("360 CHICAGO").includes(`$${4 * 45} for 4`) && cost("Architecture boat").includes(`$${4 * 45} for 4`));
  const order = rows.slice(2).map((r) => total(r[0]));
  assert.deepEqual(order, [...order].sort((a, b) => a - b), "rows run cheapest first");
  const text = JSON.stringify(plans), two = total("Art Institute") + 84 + total("Griffin"), third = total("Architecture boat") + total("360 CHICAGO");
  for (const sum of [two, third, two + third, total("Griffin") + total("Art Institute") + total("Flyover")]) assert.ok(text.includes(`≈\u00a0$${sum}`), String(sum));
  for (const sum of [2 * 32 + 26, Math.round(3 * 25.95 + 14.95), 3 * 27 + 19]) assert.ok(plans["Mixed ages"].includes(`$${sum}`), String(sum));
  assert.ok(JSON.stringify(faqs).includes(`$${two} in tickets`) && JSON.stringify(faqs).includes(`$${third}`));
  assert.ok(readFileSync(join(root, "site", target), "utf8").includes(`Two winter days, ≈\u00a0$${two}:`));
});

test("the winter page never sends families to the cruise that stops for the season", () => {
  const html = readFileSync(join(root, "site", target), "utf8");
  assert.match(html, /last 2026 sailing Dec 20/);
  assert.match(html, /tourism board says Wendella sails year-round/);
  assert.match(html, /Both shows we checked are rated R for language and innuendo/);
  assert.match(html, /The Griffin museum's own page showed us no price, so that one is from two travel guides/);
  assert.doesNotMatch(html, /River cruise from ≈|Best overall|personally visited|personally verified|undefined/i);
});

test("aligns visible FAQ, schema, sources, and cluster routes", () => {
  const html = readFileSync(join(root, "site", target), "utf8");
  const blocks = schemas(html);
  const faq = blocks.find((block) => block["@type"] === "FAQPage");
  assert.equal(blocks.find((block) => block["@type"] === "ItemList").itemListElement.length, 9);
  assert.equal(faq.mainEntity.length, 4);
  assert.equal((html.match(/<article class="quick-pick">/g) || []).length, 5);
  assert.equal((html.match(/<article class="plan-card">/g) || []).length, 4);
  const visible = html.slice(0, html.indexOf('<script type="application/ld+json">'));
  for (const { name } of faq.mainEntity) assert.ok(visible.includes(`<h3 class="hotel-card-title">${name}</h3>`), `FAQ is not visible: ${name}`);
  for (const required of ["at least 42 inches", "At least 40 inches", "Ages 13 and up", "chicago-family-hotels.html", "chicago-with-kids.html", "Madeleine_H"]) assert.ok(html.includes(required), required);
});

test("five-column comparison turns into phone cards", () => {
  const html = readFileSync(join(root, "site", target), "utf8");
  const css = readFileSync(join(root, "site", "styles.css"), "utf8");
  const table = html.match(/id="chit-activity-comparison"[\s\S]*?<\/table>/)[0];
  assert.equal((table.match(/<th scope="col">/g) || []).length, 5);
  assert.equal((table.match(/role="rowheader"/g) || []).length, 9);
  assert.match(css, /#chit-activity-comparison[^{]*\) \.comparison-table \{ min-width: 0; width: 100%/);
});

test("priority regeneration is idempotent and changes no unrelated site file", () => {
  const temp = mkdtempSync(join(tmpdir(), "family-tripwise-chicago-teen-"));
  const copy = join(temp, "site");
  cpSync(join(root, "site"), copy, { recursive: true });

  try {
    const before = new Map(filesUnder(copy).map((path) => [path, readFileSync(join(copy, path))]));
    upgradePriorityPages(copy);
    const after = new Map(filesUnder(copy).map((path) => [path, readFileSync(join(copy, path))]));
    assert.deepEqual(after, before);
  } finally {
    rmSync(temp, { recursive: true, force: true });
  }
});

test("first-screen paragraphs stay at 30 words or fewer (G13 audit, 12-14)", async () => {
  const { aboveFold, stripTags } = await import("./site-quality.mjs");
  const html = readFileSync(join(root, "site", target), "utf8");
  const fold = aboveFold(html).replace(/<details\b(?![^>]*\bopen\b)[^>]*>[\s\S]*?<\/details>/gi, "");
  const long = (fold.match(/<p\b[\s\S]*?<\/p>/gi) || []).map(p => stripTags(p).trim()).filter(t => t.split(/\s+/).filter(Boolean).length > 30);
  assert.deepEqual(long, []);
});
