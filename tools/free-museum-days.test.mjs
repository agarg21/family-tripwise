// Page lane (OWNER D88), template 1: every number on a page comes from its record, every fact has a source, a short quote and a
// read date, and passed dates drop off on their own.
import test from "node:test";
import assert from "node:assert/strict";
import { existsSync, readFileSync } from "node:fs";
import { FREE_MUSEUM_CITIES, compactDates, familyCost, firstFullWeekend, freeMuseumData, freeMuseumLinkPages, freeMuseumPage, freeMuseumPath, freeMuseumRecord, offerDates } from "./page-generation/free-museum-days-page.mjs";
import { FREE_MUSEUM_GUIDES, stripSiteChrome } from "./page-generation/site-chrome.mjs";

const BUILD = "2026-12-29";
const facts = (r) => [...r.venues.flatMap((v) => v.facts), ...r.visitors.facts, ...(r.boa ? [r.boa.fact] : []), ...r.unconfirmed.flatMap((x) => [x.fact, ...(x.more_facts ?? [])])];
const visible = (html) => stripSiteChrome(html).replace(/<head[\s\S]*?<\/head>/, "").replace(/<[^>]+>/g, " ").replaceAll("&#39;", "'").replaceAll("&quot;", '"').replaceAll("&amp;", "&");
const words = (s) => s.trim().split(/\s+/).length;

test("every fact has a value, an https source, a quote under 15 words and a read date", () => {
  for (const c of FREE_MUSEUM_CITIES) {
    const r = freeMuseumRecord(c);
    assert.ok(r.adds.length > 40, `${c}: names what the page adds`);
    const ids = new Set(facts(r).map((f) => f.id));
    for (const f of facts(r)) {
      assert.ok(f.value && f.quote, `${c} ${f.id}`);
      assert.ok(words(f.quote) < 15, `${c} ${f.id}: quote has ${words(f.quote)} words`);
      assert.match(f.url, /^https:\/\//, `${c} ${f.id}`);
      assert.match(f.read, /^202\d-\d\d-\d\d$/, `${c} ${f.id}`);
    }
    for (const v of r.venues) {
      if (v.price) assert.ok(ids.has(v.price.fact), `${c} ${v.id}: price fact`); else assert.ok(v.price_note, `${c} ${v.id}: says why there is no price`);
    }
    for (const x of r.visitors.rows) for (const id of x.facts) assert.ok(ids.has(id), `${c} ${x.name}: ${id}`);
  }
});

test("every dollar amount on a page is in the record's facts or a family-of-4 sum of them", () => {
  for (const c of FREE_MUSEUM_CITIES) {
    const r = freeMuseumRecord(c);
    const known = new Set(facts(r).flatMap((f) => [...`${f.value} ${f.quote}`.matchAll(/\$?(\d+(?:\.\d+)?)/g)].map((m) => String(Number(m[1])))));
    for (const v of r.venues) if (v.price) {
      for (const n of [v.price.adult, v.price.child, ...(v.price.kids ?? [])]) if (n) assert.ok(known.has(String(Number(n))), `${c} ${v.id}: $${n} is not in a fact`);
      known.add(String(Math.round(familyCost(v.price).n)));
      if (v.price.city) known.add(String(Math.round(familyCost(v.price).cityN)));
    }
    for (const x of r.visitors.rows) if (x.adult) known.add(String(2 * x.adult + 2 * (x.child ?? 0)));
    if (c === "new-york-city") known.add(String(2 * 37 + 2 * 22)); // Natural History, visitors from outside the state
    for (const [, n] of visible(freeMuseumPage(c, BUILD)).matchAll(/\$(\d+(?:\.\d+)?)/g)) assert.ok(known.has(String(Number(n))), `${c}: $${n} has no source`);
  }
});

test("Chicago: next days, savings and the resident-only label", () => {
  const { days } = freeMuseumData("chicago", BUILD);
  assert.deepEqual(days.slice(0, 4).map((d) => [d.date, d.items.map((i) => i.v.id)]), [
    ["2026-12-30", ["field-museum"]], ["2027-01-04", ["shedd-aquarium"]], ["2027-01-05", ["shedd-aquarium"]], ["2027-01-06", ["field-museum", "shedd-aquarium", "adler-planetarium"]]]);
  const html = freeMuseumPage("chicago", BUILD);
  assert.match(html, /Next free day for Illinois residents<\/span><strong>Wed, Dec 30/);
  assert.equal(familyCost(freeMuseumRecord("chicago").venues.find((v) => v.id === "adler-planetarium").price).text, "$76+");
});

test("San Francisco and Los Angeles: who gets in is on every row, and the de Young's free days skip its flower-show week", () => {
  const sf = freeMuseumData("san-francisco", BUILD), la = freeMuseumData("los-angeles", BUILD);
  assert.deepEqual(sf.days.slice(0, 5).map((d) => [d.date, d.items.map((i) => `${i.v.id}:${i.who}`)]), [
    ["2027-01-01", ["botanical:everyone"]], ["2027-01-03", ["asian-art:everyone"]], ["2027-01-05", ["de-young:everyone", "conservatory:everyone"]],
    ["2027-01-06", ["zoo:city"]], ["2027-01-12", ["botanical:everyone"]]]);
  assert.ok(!sf.venues.find((v) => v.id === "de-young").days.some((d) => d.date === "2027-03-02"));
  assert.match(freeMuseumPage("san-francisco", BUILD), /San Francisco Zoo<\/a> <span class="holiday-nowrap">9:30am-3:30pm<\/span> · San Francisco residents/);
  assert.deepEqual(la.days.slice(0, 4).map((d) => [d.date, d.items.map((i) => i.v.id)]), [
    ["2026-12-31", ["skirball"]], ["2027-01-06", ["autry"]], ["2027-01-07", ["skirball", "huntington"]], ["2027-01-08", ["kidspace"]]]);
  assert.match(freeMuseumPage("los-angeles", BUILD), /<strong>Who:<\/strong> LA County residents\.<\/li>/);
  assert.match(freeMuseumPage("los-angeles", "2027-01-09"), /Best for ages 2 to 9/);
  // The savings table never shows a residents-only date as everyone's.
  assert.match(freeMuseumPage("san-francisco", BUILD), /Next free: Jan 5 \(everyone\); Saturdays \(Bay Area residents\)/);
  assert.match(freeMuseumPage("san-francisco", BUILD), /Next free: Feb 14 \(Bay Area residents\); Mar 28 \(everyone\)/);
  assert.match(freeMuseumPage("los-angeles", BUILD), /Next free: Weekdays, 3pm-5pm \(LA County residents\)/);
  assert.equal(la.venues.find((v) => v.id === "lacma").cost.text, "$90");
  assert.equal(freeMuseumData("los-angeles", "2027-03-10").venues.find((v) => v.id === "lacma").cost.text, "$50");
  assert.doesNotMatch(freeMuseumPage("los-angeles", "2027-01-01"), /Set an alarm/);
});

test("Denver: dates in order, no residency rule, one child price, and the zoo's impossible date is left out", () => {
  const { days, venues } = freeMuseumData("denver", BUILD), html = freeMuseumPage("denver", BUILD);
  assert.deepEqual(days.slice(0, 5).map((d) => [d.date, d.items.map((i) => i.v.id)]), [
    ["2027-01-06", ["buffalo-bill"]], ["2027-01-08", ["zoo"]], ["2027-01-10", ["nature-science"]], ["2027-01-12", ["art-museum"]], ["2027-01-18", ["zoo", "botanic-gardens"]]]);
  assert.ok(!days.some((d) => d.date === "2027-11-21")); // printed as a Saturday; it is a Sunday
  for (const v of venues) assert.deepEqual([...new Set(v.free.map((o) => o.who))], ["everyone"], v.id);
  assert.equal(venues.find((v) => v.id === "buffalo-bill").cost.text, "$14"); // 5-year-old free, 8-year-old $2
  assert.equal(venues.find((v) => v.id === "nature-science").cost.text, "$98");
  assert.match(html, /\$44 for Colorado residents/);
  // Chatfield Farms is free for the winter only, so its row ends with the offer.
  assert.match(html, /Chatfield Farms<\/a><small>/);
  assert.doesNotMatch(freeMuseumPage("denver", "2027-03-01"), /Chatfield Farms<\/a><small>/);
  // The small-kids pick never points at an evening-only night, and each zoo date carries its own ticket release day.
  assert.match(freeMuseumPage("denver", "2027-02-08"), /Best with small kids<\/span><strong>Nature &amp; Science<\/strong><small>Mon, Apr 5/);
  assert.match(html, /Denver Zoo<\/a> <span class="holiday-nowrap">at your ticket time<\/span> · online tickets from Feb 11/);
});

test("passed dates drop off, unposted weekly dates are marked, and a page still builds when every offer has ended", () => {
  assert.equal(freeMuseumData("chicago", "2027-01-05").days[0].date, "2027-01-05");
  assert.match(freeMuseumPage("chicago", "2027-01-21"), /Field Museum<\/a> <span class="holiday-nowrap">9am-5pm<\/span> · date not posted yet/);
  assert.match(freeMuseumPage("houston", BUILD), /opens Wednesday, December 30 at 7pm/);
  assert.doesNotMatch(freeMuseumPage("houston", "2027-01-05"), /opens Wednesday, December 30 at 7pm/);
  for (const c of FREE_MUSEUM_CITIES) for (const day of ["2027-01-01", "2027-02-01", "2027-03-27", "2027-04-02", "2027-06-30", "2028-01-02"]) {
    const html = freeMuseumPage(c, day);
    assert.doesNotMatch(html, /undefined|NaN|null/, `${c} ${day}`);
    const { days, venues } = freeMuseumData(c, day);
    for (const d of days) assert.ok(d.date >= day);
    // Fixed text never outlives its offer: a venue named in the lead or bullets still has a card.
    const top = html.slice(html.indexOf("<h1"), html.indexOf("</ul>", html.indexOf('id="holiday-answer"'))).replace(/<figure[\s\S]*?<\/figure>/g, "");
    for (const v of freeMuseumRecord(c).venues) if (!venues.some((x) => x.id === v.id)) assert.ok(!top.includes(v.short) && !top.includes(v.name), `${c} ${day}: top still names ${v.name}`);
  }
});

test("one-off holiday hours show wherever the date does, never the usual hours alone", () => {
  const ny = freeMuseumPage("new-york-city", BUILD), h = freeMuseumPage("houston", BUILD);
  assert.match(ny, /<small>Thu, Dec 31, 10am\u20113pm, holiday hours\. /);
  assert.match(ny, /<strong>When:<\/strong> Thu, Dec 31: <span class="holiday-nowrap">10am-3pm<\/span> \(holiday hours\)/);
  assert.match(h, /<strong>When:<\/strong> Thu, Dec 31: <span class="holiday-nowrap">2pm-5pm<\/span> \(holiday hours\)/);
  assert.match(freeMuseumPage("new-york-city", "2027-01-02"), /<small>Thu, Jan 7, 2pm\u20115pm\. /);
});

test("every posted date is on the page, in the card or its details", () => {
  const html = freeMuseumPage("chicago", BUILD);
  assert.match(html.replace(/<[^>]+>/g, ""), /Every date posted: *Jan 11-13, 24-27, 31; Feb 1-4, 8-11, 16-18, 22-25; Apr 18; Jun 11, 18/);
});

test("dates helpers: ranges, weekly offers, compact lists and the first full weekend", () => {
  assert.deepEqual(offerDates({ dates: ["2027-01-30..2027-02-01", "2027-02-04"] }), ["2027-01-30", "2027-01-31", "2027-02-01", "2027-02-04"]);
  assert.deepEqual(offerDates({ weekly: 2, from: "2027-01-05", until: "2027-01-20" }), ["2027-01-05", "2027-01-12", "2027-01-19"]);
  assert.equal(compactDates(["2027-01-04", "2027-01-05", "2027-01-08", "2027-02-02"]), "Jan 4-5, 8; Feb 2");
  assert.deepEqual(firstFullWeekend("2026-12-29"), ["2027-01-02", "2027-01-03"]);
  assert.deepEqual(firstFullWeekend("2027-01-04"), ["2027-02-06", "2027-02-07"]);
});

test("each page is written, linked from the footer and, where we have a city guide, from its things-to-do page", () => {
  assert.deepEqual(FREE_MUSEUM_GUIDES.map(([p]) => p), FREE_MUSEUM_CITIES.map(freeMuseumPath));
  for (const c of FREE_MUSEUM_CITIES) assert.ok(existsSync(new URL(`../site/${freeMuseumPath(c)}`, import.meta.url)), c);
  for (const p of freeMuseumLinkPages) assert.match(readFileSync(new URL(`../site/${p}`, import.meta.url), "utf8"), /class="free-museum-link"/, p);
});

test("a newer side fact (more_facts) doesn't renew the page's read date", () => {
  const r = freeMuseumRecord("chicago"), side = new Set(r.unconfirmed.flatMap((x) => x.more_facts ?? []));
  const [y, m, d] = facts(r).filter((f) => !side.has(f)).map((f) => f.read).sort().at(-1).split("-").map(Number);
  const month = ["Jan", "Feb", "Mar", "Apr", "May", "Jun", "Jul", "Aug", "Sep", "Oct", "Nov", "Dec"][m - 1];
  assert.ok(freeMuseumPage("chicago", "2027-01-02").includes(`last read ${month} ${d}, ${y}`));
});
