import test from "node:test";
import assert from "node:assert/strict";
import { readdirSync, readFileSync, statSync } from "node:fs";
import { join } from "node:path";
import { capMeta, fitMeta, META_MAX } from "./page-generation/meta-description.mjs";
import { conditionsMeta } from "./page-generation/resort-conditions-page.mjs";
import { dealMeta } from "./page-generation/deals-pages.mjs";

const len = (s) => [...s].length;

test("capMeta keeps short text and cuts long text at a clause or word with an ellipsis", () => {
  assert.equal(capMeta("Short and sweet."), "Short and sweet.");
  const long = `${"word ".repeat(30)}tail, and then a long clause that keeps going past the limit for sure`;
  const out = capMeta(long);
  assert.ok(len(out) <= META_MAX);
  assert.match(out, /…$/);
  assert.doesNotMatch(out, /[ ,]…$/);
});

test("fitMeta keeps the first sentence and adds later ones only when they fit", () => {
  assert.equal(fitMeta(["A first point", "A second point"]), "A first point. A second point.");
  const first = "x".repeat(150);
  assert.equal(fitMeta([first, "Never fits here"]), `${first}.`);
});

test("conditions meta answers 'is it open' first and stays within the cap for long names", () => {
  for (const name of ["Alta", "Boston Mills Brandywine", "Jack Frost Big Boulder", "Whitefish Mountain"]) {
    const m = conditionsMeta(name, "kids' lesson ages, ");
    assert.match(m, new RegExp(`^Is ${name} open today\\?`));
    assert.ok(len(m) <= META_MAX, m);
  }
});

test("deal meta always keeps the deadline or ended line", () => {
  const m = dealMeta("Cruise line: family cruises from Florida", "y ".repeat(90), "This offer ended October 31, 2026.");
  assert.ok(len(m) <= META_MAX);
  assert.match(m, /This offer ended October 31, 2026\.$/);
  assert.equal(dealMeta("Co", "Up to 30% off", "Book by May 1, 2027."), "Co. Up to 30% off. Book by May 1, 2027.");
  // An ended deal's longer tail drops the headline's trailing aside instead of cutting mid-thought (12-26 rehearsal).
  assert.equal(dealMeta("Park", "Busch Gardens Williamsburg: Feb–Sept 2027 visits for $104.99 a person ($124.99 with Water Country USA)", "We stopped listing this check after December 25, 2026."), "Busch Gardens Williamsburg: Feb–Sept 2027 visits for $104.99 a person. We stopped listing this check after December 25, 2026.");
});

function htmlFiles(dir) {
  return readdirSync(dir).flatMap((n) => {
    const p = join(dir, n);
    return statSync(p).isDirectory() ? htmlFiles(p) : n.endsWith(".html") ? [p] : [];
  });
}

test("every indexable generated page has a meta description of at most 155 characters, never cut mid-thought", () => {
  const over = [];
  for (const file of htmlFiles(new URL("../site/", import.meta.url).pathname)) {
    const html = readFileSync(file, "utf8");
    if (/http-equiv="refresh"/i.test(html) || /<meta\s+name="robots"[^>]*noindex/i.test(html)) continue;
    const raw = html.match(/<meta name="description" content="([^"]*)"/)?.[1];
    assert.ok(raw, `${file} has no meta description`);
    const text = raw.replace(/&quot;/g, '"').replace(/&#39;/g, "'").replace(/&lt;/g, "<").replace(/&gt;/g, ">").replace(/&amp;/g, "&");
    if (len(text) > META_MAX) over.push(`${len(text)} ${file}`);
    if (text.includes("…")) over.push(`cut mid-thought: ${file}`);
    if (/\bUSD \d/.test(text)) over.push(`USD instead of $: ${file}`);
  }
  assert.deepEqual(over, []);
});
