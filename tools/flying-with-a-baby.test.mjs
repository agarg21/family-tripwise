// Page lane (OWNER D88), template 3: every rule on an airline page comes from its record, every fact has a source, a short quote and a
// read date, and no page promises what an airline will accept.
import test from "node:test";
import assert from "node:assert/strict";
import { existsSync } from "node:fs";
import { BABY_AIRLINES, CAR_SEAT_PATH, babyAirlinePage, babyAirlinePath, babyAirlineRecord, carSeatPage, carSeatRecord } from "./page-generation/flying-with-a-baby-page.mjs";
import { BABY_AIRLINE_GUIDES, stripSiteChrome } from "./page-generation/site-chrome.mjs";

const visible = (html) => stripSiteChrome(html).replace(/<head[\s\S]*?<\/head>/, "").replace(/<figcaption[\s\S]*?<\/figcaption>/g, "").replace(/<[^>]+>/g, " ").replaceAll("&#39;", "'").replaceAll("&quot;", '"').replaceAll("&amp;", "&").replaceAll("&nbsp;", " ");
const numbers = (text) => [...text.matchAll(/\d+(?:\.\d+)?/g)].map((m) => String(Number(m[0])));

test("every fact has a value, an https source, a quote under 15 words and a read date", () => {
  for (const s of BABY_AIRLINES) {
    const r = babyAirlineRecord(s);
    assert.ok(r.adds.length > 40, `${s}: names what the page adds`);
    assert.equal(new Set(r.facts.map((f) => f.id)).size, r.facts.length, `${s}: fact ids`);
    for (const f of r.facts) {
      assert.ok(f.value && f.quote && f.label, `${s} ${f.id}`);
      assert.ok(f.quote.trim().split(/\s+/).length < 15, `${s} ${f.id}: long quote`);
      assert.match(f.url, /^https:\/\//);
      assert.match(f.read, /^202\d-\d\d-\d\d$/);
      assert.ok(!(f.copy && f.copy_undated), `${s} ${f.id}: dated and undated`);
      if (f.copy) assert.ok(f.copy <= f.read, `${s} ${f.id}: copy newer than the read`);
    }
    // Words shown in quotation marks as the airline's are the saved sentence, never a stand-in from elsewhere on the page.
    for (const c of r.cards) if (c.words) assert.ok(!r.facts.find((f) => f.id === c.words).quote_is, `${s} ${c.id}: quoted words`);
    for (const id of [...r.costs_facts, ...r.cards.flatMap((c) => c.facts)]) assert.ok(r.facts.some((f) => f.id === id), `${s}: ${id}`);
  }
});

test("every number in a card, the cost table and the short answer stands in the record's facts", () => {
  for (const s of BABY_AIRLINES) {
    const r = babyAirlineRecord(s), value = (ids) => ids.map((id) => r.facts.find((f) => f.id === id)).map((f) => `${f.value} ${f.quote}`).join(" ");
    for (const c of r.cards) {
      const known = new Set(numbers(value(c.facts)));
      for (const n of numbers([c.title, c.answer, ...c.points.map((p) => p.text ?? [p].flat().join(" "))].join(" "))) assert.ok(known.has(n), `${s} ${c.id}: ${n} is not in the facts it cites`);
    }
    const all = new Set(numbers(r.facts.map((f) => `${f.value} ${f.quote}`).join(" ")));
    if (r.example) {
      assert.equal(r.example.fare * r.example.percent / 100, r.example.total);
      assert.ok(all.has(String(r.example.percent)));
      all.add(String(r.example.fare)); all.add(String(r.example.total));
    }
    const rest = [r.title, r.h1, r.lead, r.description, Object.values(r.headline), r.glance, r.bullets, r.costs, r.ask, r.steps, Object.values(r.compare)].flat(9).join(" ").replace("3 Pages, 3 Rules", "");
    for (const n of numbers(rest)) assert.ok(all.has(n), `${s}: ${n} has no source`);
  }
});

test("every fact a page rests on is cited or linked beside a rule, and old copies are said out loud", () => {
  for (const s of BABY_AIRLINES) {
    const r = babyAirlineRecord(s), html = babyAirlinePage(s), own = r.facts.filter((f) => !f.us && !f.linked_only);
    const cited = new Set([...r.costs_facts, ...r.cards.flatMap((c) => c.facts)]);
    for (const f of own) assert.ok(cited.has(f.id), `${s} ${f.id}: in the record but in no source line`);
    for (const f of r.facts.filter((x) => x.linked_only)) assert.ok(!cited.has(f.id) && html.includes(f.url), `${s} ${f.id}: linked, not cited as read`);
    const last = own.map((f) => f.read).sort().at(-1), age = (iso) => (Date.parse(last) - Date.parse(iso)) / 864e5;
    if (own.filter((f) => f.copy_undated).length > own.length / 3) assert.ok(r.byline_note && r.copies_note, `${s}: many undated copies, and the page says so`);
    if (own.every((f) => age(f.copy ?? f.read) > 30)) assert.ok(r.byline_note && r.copies_note, `${s}: every read is an old copy, and the page says so`);
  }
});

test("no page promises that an airline will accept something, or claims a visit", () => {
  for (const s of BABY_AIRLINES) {
    const text = visible(babyAirlinePage(s));
    assert.doesNotMatch(text, /guaranteed to|will be allowed|will accept|you're allowed|always allowed|undefined|NaN|\bnull\b/i, s);
    assert.match(text, /We have not flown for this page/);
    assert.match(text, /Gate staff make the final call/);
    assert.ok(babyAirlineRecord(s).ask.length >= 3, `${s}: what the pages don't say`);
  }
});

test("Frontier, Southwest, Delta, American and Alaska: the rules parents act on read as posted", () => {
  const page = Object.fromEntries(BABY_AIRLINES.map((s) => [s, visible(babyAirlinePage(s)).replace(/\s+/g, " ")]));
  assert.match(page.frontier, /From 7 days old until they turn 2/);
  assert.match(page.southwest, /Over 14 days old and under 2/);
  assert.match(page.southwest, /Photos, screenshots and immunization records don't count/);
  assert.match(page.delta, /with a \$600 adult fare, about \$60 plus taxes/);
  assert.match(page.american, /carry it on if it folds fully, is under 20 pounds and fits in the overhead bin/);
  assert.match(page.alaska, /one lap baby per row/i);
  assert.match(page.alaska, /10% of the adult fare \+ taxes/);
  assert.match(page.alaska, /rows right in front of and behind them/);
  assert.match(page.alaska, /10% of the adult fare on long flights abroad; an undated one says a full adult ticket/);
  assert.match(page.alaska, /board in Group A, after first class/);
  assert.match(page.american, /Every other stroller goes to the ticket counter/);
});

test("each page compares every airline, exists, and is in the footer", () => {
  for (const s of BABY_AIRLINES) {
    const html = babyAirlinePage(s);
    for (const o of BABY_AIRLINES) if (o !== s) assert.ok(html.includes(`href="./${o}.html"`), `${s} links ${o}`);
    assert.ok(existsSync(new URL(`../site/${babyAirlinePath(s)}`, import.meta.url)), s);
  }
  assert.deepEqual(BABY_AIRLINE_GUIDES.map(([p]) => p), BABY_AIRLINES.map(babyAirlinePath));
});

test("car seat guide: every fact is sourced, every number is in the record, and airline rows rest on the airlines' own records", () => {
  const r = carSeatRecord(), html = carSeatPage(), text = visible(html).replace(/\s+/g, " ");
  assert.equal(new Set(r.facts.map((f) => f.id)).size, r.facts.length);
  for (const f of r.facts) {
    assert.ok(f.value && f.quote.trim().split(/\s+/).length < 15 && f.label, f.id);
    assert.match(f.url, /^https:\/\/(www\.)?(faa\.gov|law\.cornell\.edu|usa\.gov)\//);
    assert.match(f.read, /^202\d-\d\d-\d\d$/);
  }
  const value = (facts) => new Set(numbers(facts.map((f) => `${f.value} ${f.quote}`).join(" ")));
  const cited = new Set(r.cards.flatMap((c) => c.facts));
  for (const f of r.facts) if (!f.us) assert.ok(cited.has(f.id), `${f.id}: in the record but on no card`);
  for (const c of r.cards) {
    const known = value(c.facts.map((id) => { const f = r.facts.find((x) => x.id === id); assert.ok(f, id); return f; }));
    for (const n of numbers([c.title, c.answer, ...c.points].join(" "))) assert.ok(known.has(n), `${c.id}: ${n}`);
  }
  const all = value(r.facts);
  for (const n of numbers([r.title, r.h1, r.lead, r.description, r.label_small, r.glance, r.bullets, r.steps].flat(9).join(" "))) assert.ok(all.has(n), n);
  assert.deepEqual(r.airlines.map((x) => x.slug), BABY_AIRLINES);
  for (const x of r.airlines) {
    const a = babyAirlineRecord(x.slug), facts = x.facts.map((id) => { const f = a.facts.find((y) => y.id === id); assert.ok(f && !f.linked_only, `${x.slug} ${id}`); return f; });
    const known = value(facts); known.add("175");
    for (const n of numbers([x.seat, x.where, x.booster, x.check, x.unread].join(" "))) assert.ok(known.has(n), `${x.slug}: ${n}`);
  }
  assert.ok(text.includes("This restraint is certified for use in motor vehicles and aircraft."));
  // Conditions a parent acts on, never dropped (integrity review 2026-12-31).
  for (const must of [/Read all of it: some labels say the seat is not certified/, /Use the harness, not booster mode/, /pictures of the seat and says it meets federal safety standard FMVSS No\. 213/, /only if it has its own harness, a solid back and the aircraft label/, /if the conditions are met: the right label, a parent or guardian along/, /buy CARES from its maker/]) assert.match(text, must);
  assert.match(text, /We don't test car seats, recommend products/);
  assert.doesNotMatch(text, /guaranteed to|will be allowed|will accept|undefined|NaN|\bnull\b/i);
  assert.ok(existsSync(new URL(`../site/${CAR_SEAT_PATH}`, import.meta.url)));
  for (const s of BABY_AIRLINES) assert.ok(babyAirlinePage(s).includes('href="./car-seats-on-planes.html"'), s);
});
