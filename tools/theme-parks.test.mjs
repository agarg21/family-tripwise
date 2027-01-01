// Page lane (OWNER D88), template 2: every height, price and age on a page comes from its record, every fact has a source, a short
// quote and a read date, and the picker's counts match the ride list.
import test from "node:test";
import assert from "node:assert/strict";
import { existsSync, readFileSync } from "node:fs";
import { THEME_PARKS, bandLabel, conditionAt, needsOlder, openDays, openRecord, parkCount, ridesAt, themeParkPage, themeParkPath, themeParkRecord, ticketTotal } from "./page-generation/theme-parks-page.mjs";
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
    for (const [, n, price] of r.tickets.rows ?? []) { known.add(String(ticketTotal(r.tickets, n, price))); assert.ok(!price || known.has(String(price)), `${s}: ${price}`); }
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

test("Walt Disney World: heights as posted, and the park counts and the prose around them agree with the ride list", () => {
  const r = themeParkRecord("walt-disney-world"), at = (h) => ridesAt(r, h);
  const posted = { "Tomorrowland Speedway": 32, "Alien Swirling Saucers": 32, "The Barnstormer": 35, "Big Thunder Mountain Railroad": 38, "Seven Dwarfs Mine Train": 38, "Millennium Falcon: Smugglers Run": 38, "Slinky Dog Dash": 38, "Kali River Rapids": 38, "Tiana's Bayou Adventure": 40, "Mission: SPACE": 40, "Soarin' Across America": 40, "Test Track": 40, "Star Tours": 40, "Star Wars: Rise of the Resistance": 40, "The Twilight Zone Tower of Terror": 40, "Guardians of the Galaxy: Cosmic Rewind": 42, "Space Mountain": 44, "Avatar Flight of Passage": 44, "Expedition Everest": 44, "TRON Lightcycle / Run": 48, "Rock 'n' Roller Coaster Starring The Muppets": 48 };
  assert.deepEqual(Object.fromEntries(r.rides.map((x) => [x.name, x.min])), posted);
  assert.deepEqual([31, 38, 40, 44, 48].map((h) => at(h).count), [28, 36, 43, 47, 49]);
  const row = (p) => r.park_table.bands.map((b) => parkCount(r, p, b).can);
  assert.deepEqual(r.parks.map(row), [[16, 20, 21, 22, 23], [7, 7, 10, 11, 11], [2, 5, 8, 8, 9], [3, 4, 4, 6, 6]]);
  // "Magic Kingdom, at every height" and the Hollywood Studios numbers in the verdict.
  for (const b of r.bands) for (const p of r.parks.slice(1)) assert.ok(parkCount(r, r.parks[0], b).can > parkCount(r, p, b).can, `${p} at ${b}`);
  assert.deepEqual([31, 40].map((b) => parkCount(r, "Hollywood Studios", b).can), [2, 8]);
  assert.match(r.park_table.verdict, /by 40 inches: 2 rides under 32, then 8/);
  for (const [p, id] of [["Magic Kingdom", "list-mk"], ["EPCOT", "list-ep"], ["Hollywood Studios", "list-hs"], ["Animal Kingdom", "list-ak"]]) for (const name of r.any_height[p]) assert.ok(r.facts.find((f) => f.id === id).value.includes(name), name);
  // "with EPCOT second": never behind the other two parks.
  for (const b of r.bands) for (const p of r.parks.slice(2)) assert.ok(parkCount(r, "EPCOT", b).can > parkCount(r, p, b).can, `${p} at ${b}`);
  const html = themeParkPage("walt-disney-world", BUILD);
  assert.match(html, /id="rides-h42">[\s\S]*?<li>Magic Kingdom <strong>21<\/strong><\/li><li>EPCOT <strong>11<\/strong><\/li><li>Hollywood Studios <strong>8<\/strong><\/li><li>Animal Kingdom <strong>4<\/strong>/);
  assert.match(html, /Carousel of Progress:<\/strong>/);
  assert.match(html, /Current offer:<\/strong>/);
  assert.doesNotMatch(themeParkPage("walt-disney-world", "2027-06-01"), /Carousel of Progress:|Current offer:/);
});

test("Universal Orlando: heights as posted, park counts match the prose, and closures leave on their own", () => {
  const r = themeParkRecord("universal-orlando"), at = (h) => ridesAt(r, h), list = r.facts.find((f) => f.id === "heights").value;
  // Every height rule stands next to its ride in the official list.
  for (const x of r.rides) assert.match(list, new RegExp(`${x.name.replace(/[.*+?^${}()|[\]\\]/g, "\\$&")} ${x.min}\\b`), x.name);
  assert.deepEqual([33, 34, 36, 40, 42, 44, 48, 51, 52, 54].map((h) => at(h).count), [9, 11, 17, 27, 31, 32, 38, 39, 40, 41]);
  assert.deepEqual(r.parks.map((p) => r.park_table.bands.map((b) => parkCount(r, p, b).can)), [[3, 5, 9, 11, 12], [4, 9, 10, 12, 15], [2, 3, 8, 8, 11]]);
  // "Islands of Adventure at almost every height": first or tied everywhere.
  for (const b of r.bands) for (const p of r.parks) assert.ok(parkCount(r, "Islands of Adventure", b).can >= parkCount(r, p, b).can, `${p} at ${b}`);
  assert.equal(r.stroller.facts.length && 40 * 3, 120);
  const day = (d) => themeParkPage("universal-orlando", d);
  assert.match(day("2026-12-30"), /Jurassic Park River Adventure <small>closed; set to reopen January 27, 2027<\/small>/);
  assert.match(day("2026-12-30"), /id="closed-title">Rides with posted closing dates<[\s\S]*?Jurassic Park River Adventure<small>Islands of Adventure<\/small><\/th><td>Closed; set to reopen January 27, 2027/);
  assert.doesNotMatch(day("2027-01-27"), /set to reopen/);
  assert.doesNotMatch(day("2027-01-30"), /3-day ticket from/);
  assert.doesNotMatch(day("2027-02-22"), /closed-title|closed (January|February)/);
  assert.match(day("2026-12-30"), /Constellation Carousel <small>not for babies in arms<\/small>/);
});

test("Dollywood: heights as posted, someone-14-or-older rules by height, and free kids cost nothing", () => {
  const r = themeParkRecord("dollywood"), min = Object.fromEntries(r.rides.map((x) => [x.name, x.min])), at = (h) => ridesAt(r, h);
  assert.deepEqual([min["Busy Bees"], min["FireChaser Express"], min["Lumberjack Lifts"], min["Sky Rider"], min.Thunderhead, min["Wild Eagle"], min["Drop Line"]], [36, 39, 40, 42, 48, 50, 55]);
  assert.deepEqual([35, 36, 39, 55].map((h) => at(h).count), [7, 17, 21, 34]);
  const shooting = r.rides.find((x) => x.name === "Shooting Star"), fire = r.rides.find((x) => x.name === "FireChaser Express");
  assert.deepEqual([needsOlder(shooting, 40), needsOlder(shooting, 42), needsOlder(fire, 42), needsOlder(fire, 48)], [true, false, true, false]);
  const html = themeParkPage("dollywood", BUILD), panel = html.match(/id="rides-h42">[\s\S]*?id="rides-h48"/)[0];
  assert.match(panel, /With a driver 48 in or taller<\/p><ul><li>Demolition Derby<\/li><\/ul>/);
  assert.match(html, /<li>Smoky Mountain River Rampage <small>closed through the end of the 2026 season<\/small>/);
  assert.doesNotMatch(themeParkPage("dollywood", "2027-03-11"), /end of the 2026 season|2026 season:/);
  assert.deepEqual(r.tickets.rows.map(([, n, price]) => ticketTotal(r.tickets, n, price)), [339.98, 189.98]);
});

test("Cedar Point: 66 rides, heights as posted, top limits, companions and babies agree with the ride facts", () => {
  const r = themeParkRecord("cedar-point"), at = (h) => ridesAt(r, h), any = r.any_height["Cedar Point"], fact = (x) => r.facts.find((f) => f.id.startsWith("h-") && f.label === x.name);
  for (const x of [...r.rides, ...any]) {
    const v = fact(x).value;
    assert.equal(x.max ?? null, Number(v.match(/max (\d+) inches/)?.[1] ?? 0) || null, `${x.name}: top limit`);
    assert.equal(x.with14 ?? null, Number(v.match(/under (\d+) in with someone/)?.[1] ?? 0) || null, `${x.name}: companion`);
  }
  for (const x of any) assert.equal(x.babies === "no", /babies in arms not permitted/.test(fact(x).value), `${x.name}: babies`);
  for (const x of r.rides) assert.equal(Boolean(x.ask), /page doesn't say if a smaller child/.test(fact(x).value), `${x.name}: ask`);
  assert.deepEqual([any.length, r.rides.length, any.filter((x) => x.babies === "no").length, at(54).outgrown], [23, 43, 19, 15]);
  assert.deepEqual(r.bands.map((b) => at(b).count), [23, 24, 31, 33, 39, 40, 43, 57, 64, 51]);
  assert.equal(r.any_groups.reduce((n, [id]) => n + any.filter((x) => x.group === id).length, 0), 23);
  assert.deepEqual(r.tickets.rows.map(([, n, price]) => ticketTotal(r.tickets, n, price)), [156, 267, 156]);
  const html = themeParkPage("cedar-point", BUILD);
  assert.match(html, /<strong>51 of 66 rides<\/strong><small>14 with no minimum height, plus 37 [^<]*Not counted: 15 small kids' rides/);
  assert.doesNotMatch(html, /14 or older/);
  // The words about saved copies match the record: how many ride pages, and the oldest and newest.
  const copies = r.facts.filter((f) => f.id.startsWith("h-")).map((f) => f.value.match(/Page copy of (\S+)/)?.[1]).filter(Boolean).sort();
  assert.deepEqual([copies[0], copies.at(-1)], ["2026-10-08", "2026-12-30"]);
  for (const t of [r.also, r.check_note]) assert.match(t, new RegExp(`^(Each number is from that ride's own page\\. )?${copies.length} of the 66 .*October 8 to December 30, 2026`));
  assert.equal(any.filter((x) => x.with14).length, 14);
  assert.match(html.match(/id="rides-h36">[\s\S]*?id="rides-h39"/)[0], /With a companion<\/p><ul><li>Atomic Scrambler<\/li><li>Lake Erie Eagles<\/li><li>Woodstock Express<\/li>/);
  assert.match(html, /opens again/);
  assert.doesNotMatch(themeParkPage("cedar-point", "2027-05-01"), /opens again/);
});

test("Universal Kids Resort: heights as posted, open days follow the posted closures, and the sums in the words add up", () => {
  const r = themeParkRecord("universal-kids-resort"), list = r.facts.find((f) => f.id === "heights").value, c = r.park_closed;
  for (const x of r.rides) assert.ok(list.includes(`${x.name} ${x.min}`), x.name);
  assert.deepEqual(r.bands.map((b) => ridesAt(r, b).count), [2, 4, 10, 11, 12, 13, 13]);
  assert.deepEqual(r.rides.map((x) => x.with14), r.rides.map(() => 48));
  // Every posted range is in the closures fact, and the page's open days are the rest of the month.
  const posted = r.facts.find((f) => f.id === "closures").value.match(/Closed in 2027: ([^.]*)\./)[1].split("; ").flatMap((m) => { const [name, ...days] = m.split(/ |, /); return days.map((d) => `${name} ${d}`); });
  const names = { "01": "January", "02": "February", "03": "March", "04": "April" };
  assert.deepEqual(c.ranges.map(([a, b]) => `${names[a.slice(5, 7)]} ${Number(a.slice(8))}-${Number(b.slice(8))}`), posted);
  const m = openDays(c, BUILD);
  assert.deepEqual(m.map((x) => [x.month, x.open]), [["January", [[1, 5], [9, 10], [15, 18]]], ["February", [[12, 16], [20, 21], [27, 28]]], ["March", [[1, 1], [4, 31]]], ["April", [[1, 5], [8, 12], [15, 19]]]]);
  assert.equal(c.through, c.ranges.at(-1)[1], "nothing after the last posted date is called open");
  // "Three weekends and two longer stretches", and "closed every day from January 19 to February 11".
  const runs = m.slice(0, 2).flatMap((x) => x.open.map(([a, b]) => [`${x.key}-${String(a).padStart(2, "0")}`, b - a + 1])).filter(([d]) => d >= "2027-01-09");
  assert.deepEqual(runs.filter(([d, n]) => n === 2 && new Date(`${d}T12:00:00Z`).getUTCDay() === 6).length, 3);
  assert.deepEqual(runs.filter(([, n]) => n > 2), [["2027-01-15", 4], ["2027-02-12", 5]]);
  assert.deepEqual([m[0].closed.at(-1), m[1].closed[0]], [[19, 31], [1, 11]]);
  const day = (d) => themeParkPage(r.slug, d);
  assert.match(day(BUILD), /park-days-top">[\s\S]*?<strong>January:<\/strong> <span class="holiday-nowrap">1-5<\/span>[\s\S]*?<strong>February:<\/strong>/);
  assert.match(day("2027-01-20"), /January<small>from today<\/small><\/th><td><strong>None<\/strong><\/td>/);
  assert.match(day("2027-02-10"), /February<small>from today<\/small><\/th><td><strong><span class="holiday-nowrap">12-16/);
  assert.doesNotMatch(day("2027-02-10"), /<th scope="row">January/);
  assert.match(day("2027-03-05"), /March<small>from today<\/small>[\s\S]*?5-31[\s\S]*?None left/);
  assert.doesNotMatch(day("2027-02-12"), /From January 9/);
  // The last posted month says where the list stops, in the box and in the table, on every day it shows.
  assert.match(day("2027-03-05"), /April \(to the 21st\):<\/strong>[\s\S]*?April<small>to the 21st<\/small>/);
  assert.match(day("2027-04-21"), /April \(to the 21st\):<\/strong> none left; the list ends there[\s\S]*?April<small>from today, to the 21st<\/small>/);
  assert.match(day(BUILD), /With someone 14 or older if under 54 in<\/p><ul><li>Mr\. DNA/);
  assert.match(day("2027-04-22"), /park-closed-title">[\s\S]*?ended on April 21, 2027/);
  assert.doesNotMatch(day("2027-04-22"), /park-days/);
  for (const d of ["2027-01-31", "2027-04-21"]) assert.doesNotMatch(day(d), /\b1 days|\b0 days/);
  assert.deepEqual(r.tickets.rows.map(([, n]) => ticketTotal(r.tickets, n)), [199.96, 149.97]);
});

test("LEGOLAND Florida: heights as posted, and a ride on the closed list leaves the count on its dates and comes back after", () => {
  const r = themeParkRecord("legoland-florida"), list = r.facts.find((f) => f.id === "heights").value, park = r.parks[0];
  const esc = (v) => v.replace(/[.*+?^${}()|[\]\\]/g, "\\$&");
  for (const x of r.rides) {
    const line = x.name === "AQUAZONE Wave Racers" ? /AQUAZONE Wave Racers 52 alone, 40 to 52 with someone 14\+/ : new RegExp(`${esc(x.name)} ${x.min}\\b`);
    assert.match(list, line, x.name);
    const said = list.match(new RegExp(`${esc(x.name)} \\d+ ?([^;.]*)`))[1];
    if (!x.with14) assert.doesNotMatch(said, /14\+|13\+/, `${x.name}: companion`); else assert.match(said, new RegExp(`\\b${x.with14}\\b`), `${x.name}: companion height`);
  }
  assert.equal(r.rides.length + r.any_height[park].length, 23);
  const at = (day) => r.bands.map((b) => ridesAt(openRecord(r, day), b).count), shut = (day) => openRecord(r, day).shut.map((x) => x.name);
  assert.deepEqual(at("2026-12-31"), [3, 5, 8, 13, 17, 19, 19, 20, 20]);
  assert.deepEqual(shut("2026-12-31"), ["DUPLO Tractor", "Battle of Bricksburg", "Pirate River Quest"]);
  assert.deepEqual(shut("2027-01-04").slice(3), ["Royal Joust", "AQUAZONE Wave Racers"]);
  assert.deepEqual(shut("2027-01-16").slice(3), ["AQUAZONE Wave Racers"]);
  assert.deepEqual(shut("2027-01-19").slice(3), ["Safari Trek", "AQUAZONE Wave Racers"]);
  assert.deepEqual(shut("2027-02-01"), shut("2026-12-31"));
  const day = (d) => themeParkPage(r.slug, d);
  assert.match(day("2026-12-31"), /id="rides-h36">[\s\S]*?13 of 20 open rides[\s\S]*?Royal Joust <small>ages 4 to 12 only<\/small> <small class="height-closing">closes January 4–15, 2027<\/small>[\s\S]*?On LEGOLAND's closed list, so not counted:<\/strong> DUPLO Tractor, Battle of Bricksburg, Pirate River Quest\. <a href="#closed-title">See all 6 closures<\/a>\./);
  assert.match(day("2026-12-31"), /3 are on the closed list: <a href="#closed-title">/);
  assert.match(day("2027-01-05"), /5 are on the closed list: <a/);
  // Where LEGOLAND sets a height for the companion, the page says it with the rule.
  const tall = [...r.any_height[park], ...r.rides].filter((x) => x.tall);
  assert.deepEqual(tall.map((x) => x.name), ["The Grand Carousel", "NINJAGO The Ride", "DUPLO Train", "Galacticoaster", "Unikitty's Disco Drop", "Masters of Flight"]);
  for (const x of tall) assert.match(x.rule ?? x.note, new RegExp(`\\b${x.tall} in\\b`), x.name);
  assert.match(day("2027-01-05"), /id="rides-h36">[\s\S]*?12 of 18 open rides/);
  assert.doesNotMatch(day("2027-02-01"), /January 4–|Cheaper online/);
  assert.match(day("2027-01-03"), /Cheaper online/);
  assert.deepEqual(r.tickets.rows.map(([, n]) => ticketTotal(r.tickets, n)), [516, 387]);
});

test("Busch Gardens Williamsburg: 37 rides, heights and companions as posted, and the baby count matches the guide", () => {
  const r = themeParkRecord("busch-gardens-williamsburg"), park = r.parks[0], any = r.any_height[park], fact = (id) => r.facts.find((f) => f.id === id).value, at = (h) => ridesAt(r, h);
  const esc = (v) => v.replace(/[.*+?^${}()|[\]\\]/g, "\\$&"), alone = Object.fromEntries([...r.rides, ...any].map((x) => [x.name, fact("list").match(new RegExp(`${esc(x.name)} (\\d\\d)`))?.[1]]).filter(([, h]) => h).map(([n, h]) => [n, Number(h)]));
  // A posted minimum is the height to ride, or (with a companion rule) the height to ride alone.
  for (const x of r.rides) { const posted = alone[x.name] ?? { "Elephant Run": 38, "Grover's Alpine Express": 41 }[x.name]; assert.ok(posted === (x.with14 ?? x.min), `${x.name}: ${posted}`); }
  for (const x of any) if (x.name in alone) assert.equal(x.with14, alone[x.name], x.name);
  assert.deepEqual([any.length, r.rides.length], [19, 18]);
  assert.deepEqual(r.bands.map((b) => at(b).count), [19, 19, 21, 22, 26, 27, 31, 33, 36, 28]);
  assert.deepEqual([at(48).outgrown, at(56).outgrown], [1, 9]);
  const no = fact("guide").match(/not permitted on ([^:]*): 15 rides/)[1].split(", ").map((n) => n.replace("The Little Balloons", "Little Balloons"));
  assert.deepEqual(any.filter((x) => x.babies === "no").map((x) => x.name).sort(), no.sort());
  const day = (d) => themeParkPage(r.slug, d), html = day(BUILD), wolf = "The Big Bad Wolf: The Wolf&#39;s Revenge";
  assert.match(html.replaceAll("'", "&#39;"), new RegExp(`With a companion \\(no height to ride alone is posted\\):</strong> ${wolf}`));
  assert.match(html, /Not counted: 1 small kids' ride with a top limit of 48 inches/);
  for (const [d, said] of [["2027-01-03", /Christmas Town runs/], ["2027-01-04", /Not open yet/], ["2027-02-11", /Not open yet/], ["2027-02-12", /Friday to Sunday only/], ["2027-03-07", /Friday to Sunday only/], ["2027-03-08", /Open days vary/]]) assert.match(day(d), said, d);
  // The free pass can't be promised to a new family after its May 31 deadline.
  assert.match(day("2027-05-31"), /with a Preschool Pass/);
  assert.doesNotMatch(day("2027-06-01"), /May 31|free with|with the pass|143\.98|Corkscrew/);
  const shut = [...any, ...r.rides].filter((x) => x.closed).map((x) => x.name);
  assert.equal(shut.length, 11);
  for (const n of shut) assert.ok(fact("closed").includes(n), n);
  // The marks end when the next season starts; the big table marks its eight as well.
  assert.equal((html.match(/id="heights-title"[\s\S]*?id="any-title"/)[0].match(/shut for maintenance\)/g) ?? []).length, 8);
  assert.match(day("2027-02-11"), /shut for maintenance/);
  assert.doesNotMatch(day("2027-02-12"), /shut for maintenance|marked in our lists|maintenance:/i);
  assert.match(html, /id="rides-h42">[\s\S]*?Le Catapult <small>rules conflict, ask first<\/small>[\s\S]*?id="rides-h46"/);
  assert.doesNotMatch(day("2027-11-01"), /Preschool Pass if/);
  assert.deepEqual(r.tickets.rows.map(([, n, price]) => ticketTotal(r.tickets, n, price)), [143.98, 215.97, 287.96]);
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
  // Between seasons the first bullet says so: the festival ends January 3 and nothing is posted before March.
  assert.match(themeParkPage("dollywood", "2027-01-03"), /runs to January 3<\/a>/);
  assert.match(themeParkPage("dollywood", "2027-01-04"), /festival ended January 3, and the 2027 season opens to everyone/);
  assert.doesNotMatch(themeParkPage("dollywood", "2027-01-04"), /This season is ending/);
  const reads = themeParkRecord("dollywood").facts.map((f) => f.read).sort(), [y, m, d] = reads[0].split("-").map(Number);
  const oldest = `last read ${["Jan", "Feb", "Mar", "Apr", "May", "Jun", "Jul", "Aug", "Sep", "Oct", "Nov", "Dec"][m - 1]} ${d}, ${y}`;
  assert.ok(themeParkPage("dollywood", "2027-01-04").includes(oldest), "one newer fact doesn't renew the older ones");
  assert.doesNotMatch(themeParkPage("dollywood", "2027-03-11"), /Planning a winter trip/);
  assert.deepEqual(THEME_PARK_GUIDES.map(([p]) => p), THEME_PARKS.map(themeParkPath));
  for (const s of THEME_PARKS) assert.ok(existsSync(new URL(`../site/${themeParkPath(s)}`, import.meta.url)), s);
});
