// Page lane (OWNER D88), template 2: every height, price and age on a page comes from its record, every fact has a source, a short
// quote and a read date, and the picker's counts match the ride list.
import test from "node:test";
import assert from "node:assert/strict";
import { existsSync, readFileSync } from "node:fs";
import { THEME_PARKS, bandLabel, conditionAt, needsOlder, ridesAt, themeParkPage, themeParkPath, themeParkRecord, ticketTotal } from "./page-generation/theme-parks-page.mjs";
import { THEME_PARK_GUIDES, stripSiteChrome } from "./page-generation/site-chrome.mjs";

const BUILD = "2026-12-29";
const visible = (html) => stripSiteChrome(html).replace(/<head[\s\S]*?<\/head>/, "").replace(/<[^>]+>/g, " ").replaceAll("&#39;", "'").replaceAll("&quot;", '"').replaceAll("&amp;", "&");
const css = readFileSync(new URL("../site/theme-parks/height-picker.css", import.meta.url), "utf8");

test("every fact has a value, an https source, a quote under 15 words and a read date", () => {
  for (const s of THEME_PARKS) {
    const r = themeParkRecord(s);
    assert.ok(r.adds.length > 40, `${s}: names what the page adds`);
    for (const f of r.facts) {
      assert.ok(f.value && f.quote && f.label, `${s} ${f.id}`);
      assert.ok(f.quote.trim().split(/\s+/).length < 15, `${s} ${f.id}: long quote`);
      assert.match(f.url, /^https:\/\//);
      assert.match(f.read, /^202\d-\d\d-\d\d$/);
    }
    for (const x of r.dated_notes ?? []) assert.ok(r.facts.some((f) => f.id === x.fact), `${s}: dated note fact`), assert.match(x.text, /<a href="https:/, `${s}: a dated note links its page`);
  }
});

test("every dollar amount and every height on a page is in the record's facts, or a ticket sum of them", () => {
  for (const s of THEME_PARKS) {
    const r = themeParkRecord(s), all = r.facts.map((f) => `${f.value} ${f.quote}`).join(" ");
    const known = new Set([...all.matchAll(/(\d+(?:\.\d+)?)/g)].map((m) => String(Number(m[1]))));
    for (const [, n, price] of r.tickets.rows) { known.add(String(ticketTotal(r.tickets, n, price))); assert.ok(!price || known.has(String(price)), `${s}: ${price}`); }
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
  assert.deepEqual([31, 38, 40, 48].map((h) => at(h).count), [34, 39, 49, 54]);
  assert.equal(at(48).next, null);
  assert.equal(at(38).next, 40);
  assert.deepEqual(r.bands.map((_, i) => bandLabel(r, i)), ["Under 32", "32-34", "35-37", "38-39", "40-41", "42-45", "46-47", "48+"]);
  assert.deepEqual(r.tickets.rows.map(([, n]) => ticketTotal(r.tickets, n)), [985, 1300]);
  const swings = r.rides.find((x) => x.name === "Silly Symphony Swings");
  assert.deepEqual([conditionAt(swings, 40), conditionAt(swings, 48)], ["two-seat swings only", ""]);
});

test("Dollywood: heights as posted, someone-14-or-older rules by height, and free kids cost nothing", () => {
  const r = themeParkRecord("dollywood"), min = Object.fromEntries(r.rides.map((x) => [x.name, x.min])), at = (h) => ridesAt(r, h);
  assert.deepEqual([min["Busy Bees"], min["FireChaser Express"], min["Lumberjack Lifts"], min["Sky Rider"], min.Thunderhead, min["Wild Eagle"], min["Drop Line"]], [36, 39, 40, 42, 48, 50, 55]);
  assert.deepEqual([35, 36, 39, 55].map((h) => at(h).count), [7, 17, 21, 34]);
  const shooting = r.rides.find((x) => x.name === "Shooting Star"), fire = r.rides.find((x) => x.name === "FireChaser Express");
  assert.deepEqual([needsOlder(shooting, 40), needsOlder(shooting, 42), needsOlder(fire, 42), needsOlder(fire, 48)], [true, false, true, false]);
  const html = themeParkPage("dollywood", BUILD), panel = html.match(/id="rides-h42">[\s\S]*?id="rides-h48"/)[0];
  assert.match(panel, /With a driver 48 in or taller<\/p><ul><li>Demolition Derby<\/li><\/ul>/);
  assert.match(html, /<li>Smoky Mountain River Rampage <small>closed when checked \(Dec.29,.2026\)<\/small>/);
  assert.doesNotMatch(themeParkPage("dollywood", "2027-03-11"), /closed when checked|2026 season:/);
  assert.deepEqual(r.tickets.rows.map(([, n, price]) => ticketTotal(r.tickets, n, price)), [339.98, 189.98]);
});

test("every ride with its own fact in the record agrees with it", () => {
  for (const s of THEME_PARKS) {
    const r = themeParkRecord(s), all = [...r.rides, ...r.parks.flatMap((p) => r.any_height[p].map((x) => (typeof x === "string" ? { name: x } : x)))];
    for (const x of all) {
      const f = r.facts.find((y) => y.id.startsWith("h-") && y.label === x.name);
      if (!f) { assert.ok(r.facts.some((y) => y.value.includes(x.name) || y.value.includes(x.name.replace(/^(The|Disneyland) /, "")) || /disneyland/.test(s)), `${s} ${x.name}: no source`); continue; }
      const m = f.value.match(/^Min (\d+)/);
      assert.equal(x.min ?? null, m ? Number(m[1]) : null, `${s} ${x.name}: height`);
      const u = f.value.match(/under (\d+) in with someone/);
      if (u) assert.equal(x.with14, Number(u[1]), `${s} ${x.name}: companion height`);
      if (/no companion note/.test(f.value)) assert.equal(x.with14, undefined, `${s} ${x.name}: companion`);
    }
  }
});

test("the full attraction lists name every ride with no height rule at Disneyland", () => {
  const r = themeParkRecord("disneyland");
  for (const [p, id, n] of [["Disneyland Park", "list-dl", 26], ["California Adventure", "list-ca", 8]]) {
    assert.equal(r.any_height[p].length, n);
    for (const name of r.any_height[p]) assert.ok(r.facts.find((f) => f.id === id).value.includes(name), name);
  }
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
  assert.doesNotMatch(css, /:\s*#[0-9a-f]{3,8}\b/i, "colors come from the tokens");
  assert.match(css, /@supports not selector\(:has\(\*\)\)/, "browsers without :has() see every height");
});

test("a dated note leaves on its own, and every page exists and is in the footer", () => {
  assert.match(themeParkPage("disneyland", BUILD), /Haunted Mansion:<\/strong>/);
  assert.doesNotMatch(themeParkPage("disneyland", "2027-01-21"), /Haunted Mansion:<\/strong>/);
  assert.match(themeParkPage("dollywood", BUILD), /March 11, 2027/);
  assert.doesNotMatch(themeParkPage("dollywood", "2027-03-11"), /March 11, 2027/);
  assert.deepEqual(THEME_PARK_GUIDES.map(([p]) => p), THEME_PARKS.map(themeParkPath));
  for (const s of THEME_PARKS) assert.ok(existsSync(new URL(`../site/${themeParkPath(s)}`, import.meta.url)), s);
});
