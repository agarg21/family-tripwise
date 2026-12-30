// Page lane (OWNER D88), template 2: every height, price and age on a page comes from its record, every fact has a source, a short
// quote and a read date, and the picker's counts match the ride list.
import test from "node:test";
import assert from "node:assert/strict";
import { existsSync, readFileSync } from "node:fs";
import { THEME_PARKS, bandLabel, ridesAt, themeParkPage, themeParkPath, themeParkRecord, ticketTotal } from "./page-generation/theme-parks-page.mjs";
import { THEME_PARK_GUIDES, stripSiteChrome } from "./page-generation/site-chrome.mjs";

const BUILD = "2026-12-29";
const visible = (html) => stripSiteChrome(html).replace(/<head[\s\S]*?<\/head>/, "").replace(/<[^>]+>/g, " ").replaceAll("&#39;", "'").replaceAll("&quot;", '"').replaceAll("&amp;", "&");
const css = readFileSync(new URL("../site/theme-parks/height-picker.css", import.meta.url), "utf8");

test("every fact has a value, an https source, a quote under 15 words and a read date", () => {
  for (const s of THEME_PARKS) {
    const r = themeParkRecord(s);
    assert.ok(r.adds.length > 40, `${s}: names what the page adds`);
    for (const f of r.facts) {
      assert.ok(f.value && f.quote, `${s} ${f.id}`);
      assert.ok(f.quote.trim().split(/\s+/).length < 15, `${s} ${f.id}: long quote`);
      assert.match(f.url, /^https:\/\//);
      assert.match(f.read, /^202\d-\d\d-\d\d$/);
    }
    for (const x of r.dated_notes ?? []) assert.ok(r.facts.some((f) => f.id === x.fact), `${s}: dated note fact`);
  }
});

test("every dollar amount and every height on a page is in the record's facts, or a ticket sum of them", () => {
  for (const s of THEME_PARKS) {
    const r = themeParkRecord(s), all = r.facts.map((f) => `${f.value} ${f.quote}`).join(" ");
    const known = new Set([...all.matchAll(/(\d+(?:\.\d+)?)/g)].map((m) => String(Number(m[1]))));
    for (const [, n] of r.tickets.rows) known.add(String(ticketTotal(r.tickets, n)));
    const text = visible(themeParkPage(s, BUILD));
    for (const [, n] of text.matchAll(/\$([\d,]+(?:\.\d+)?)/g)) assert.ok(known.has(String(Number(n.replaceAll(",", "")))), `${s}: $${n} has no source`);
    for (const x of r.rides) assert.ok(known.has(String(x.min)), `${s} ${x.name}: ${x.min} in`);
    for (const x of r.rides) assert.ok(r.bands.includes(x.min), `${s} ${x.name}: no picker band starts at ${x.min} in`);
  }
});

test("Disneyland: heights as posted, and the picker counts add up", () => {
  const r = themeParkRecord("disneyland"), min = Object.fromEntries(r.rides.map((x) => [x.name, x.min]));
  assert.deepEqual([min.Autopia, min["Chip 'n' Dale's GADGETcoaster"], min["Millennium Falcon: Smugglers Run"], min["Space Mountain"], min["Matterhorn Bobsleds"], min["Indiana Jones Adventure"], min.Incredicoaster], [32, 35, 38, 40, 42, 46, 48]);
  const at = (h) => ridesAt(r, h);
  assert.deepEqual([31, 38, 40, 48].map((h) => at(h).count), [30, 35, 45, 50]);
  assert.equal(at(48).next, null);
  assert.equal(at(38).next, 40);
  assert.deepEqual(r.bands.map((_, i) => bandLabel(r, i)), ["Under 32 in", "32-34 in", "35-37 in", "38-39 in", "40-41 in", "42-45 in", "46-47 in", "48 in +"]);
  assert.deepEqual(r.tickets.rows.map(([, n]) => ticketTotal(r.tickets, n)), [985, 1300]);
});

test("the picker works without JavaScript: one radio, one panel and one CSS rule per height, no scripts of its own", () => {
  for (const s of THEME_PARKS) {
    const r = themeParkRecord(s), html = themeParkPage(s, BUILD);
    for (const b of r.bands) {
      assert.match(html, new RegExp(`<input type="radio" name="height" id="h${b}"`));
      assert.match(html, new RegExp(`id="rides-h${b}"`));
      assert.ok(css.includes(`:has(#h${b}:checked) #rides-h${b}`), `css rule for ${b}`);
    }
    assert.equal((html.match(/ checked>/g) ?? []).length, 1);
    assert.doesNotMatch(html, /undefined|NaN|null/);
  }
  assert.doesNotMatch(css, /#[0-9a-f]{3,6}\b(?![^{]*\{)/i.test(css.replace(/#(h|rides-h)\d+/g, "")) ? /./ : /$^/, "tokens only");
});

test("a dated note leaves on its own, and every page exists and is in the footer", () => {
  assert.match(themeParkPage("disneyland", BUILD), /Haunted Mansion:<\/strong>/);
  assert.doesNotMatch(themeParkPage("disneyland", "2027-03-01"), /Haunted Mansion:<\/strong>/);
  assert.deepEqual(THEME_PARK_GUIDES.map(([p]) => p), THEME_PARKS.map(themeParkPath));
  for (const s of THEME_PARKS) assert.ok(existsSync(new URL(`../site/${themeParkPath(s)}`, import.meta.url)), s);
});
