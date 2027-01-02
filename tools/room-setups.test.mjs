import test from "node:test";
import assert from "node:assert/strict";
import { readFileSync, existsSync } from "node:fs";
import { loadRoomSetups, allRoomSetups, roomSetupsPage, roomSetupPrice, validateRoomSetups, roomSetupsUrls, datedText, ROOM_SETUP_FILES } from "./page-generation/room-setups-page.mjs";
import { holidayNudgeOn } from "./page-generation/site-chrome.mjs";

const data = loadRoomSetups("nyc-room-setups.json");
const roomSetupsPath = data.path;

test("room-setups records are complete, sourced and use known setups", () => {
  validateRoomSetups(data);
  for (const key of Object.keys(data.setups)) assert.ok(data.hotels.filter((h) => h.setups.includes(key)).length >= 2, `${key} lists at least two hotels`);
  for (const h of data.hotels) assert.match(h.source.url, /^https:\/\//, h.id);
  const broken = structuredClone(data);
  delete broken.hotels[0].catch;
  assert.throws(() => validateRoomSetups(broken), /missing catch/);
});

test("prices are Google family-of-4 nights for the stated weekend and leave a week before it", () => {
  const before = Object.fromEntries(data.hotels.map((h) => [h.id, roomSetupPrice(data, h, "2026-11-28")]));
  assert.ok(Object.values(before).filter(Boolean).length >= 10, "most hotels priced");
  for (const p of Object.values(before).filter(Boolean)) {
    assert.ok(p.average > 0);
    if (p.both) assert.equal(p.total, p.fri.price + p.sat.price);
  }
  assert.equal(before["nu-hotel"], null, "Google showed no price for NU Hotel");
  for (const h of data.hotels) assert.equal(roomSetupPrice(data, h, "2027-01-15"), null, `${h.id} drops on Jan 15`);
});

test("page: one section per setup, one card per hotel, plain labels and no stale price", () => {
  const html = roomSetupsPage(data, "2026-11-28");
  const title = html.match(/<title>([^<]+)<\/title>/)[1].replaceAll("&amp;", "&");
  assert.ok(title.length <= 60, title);
  for (const key of Object.keys(data.setups)) assert.match(html, new RegExp(`<section id="${key}">`));
  for (const h of data.hotels) assert.match(html, new RegExp(`<section id="${h.id}" class="london-room">`));
  assert.match(html, /Cheapest 4-person room at \d+ hotels Google priced both nights/);
  // G13 audit 12-21: the basis line sits on the first screen, so it keeps to 30 words.
  for (const day of ["2026-11-28", "2026-12-24"]) {
    const basis = roomSetupsPage(data, day).match(/<p class="price-basis">([^<]*)<\/p>/)[1];
    assert.ok(basis.split(/\s+/).filter(Boolean).length <= 30, `price basis line within 30 words on ${day}: ${basis}`);
  }
  assert.match(html, /A family reported:/);
  assert.match(html, /<section id="booked">/);
  const later = roomSetupsPage(data, "2027-01-15");
  assert.doesNotMatch(later, /≈[\s\u00a0]\$/);
  assert.match(later, /Check live rates/);
});

test("committed page matches the generator", () => {
  const committed = readFileSync(`site/${roomSetupsPath}`, "utf8");
  assert.match(committed, /<h1>NYC hotel rooms that fit a family<\/h1>/);
  if (holidayNudgeOn()) assert.match(committed, /class="holiday-nudge"/);
  else assert.doesNotMatch(committed, /class="holiday-nudge"/);
});

test("every city file validates, has its own URL and is listed once", () => {
  const all = allRoomSetups();
  assert.equal(all.length, ROOM_SETUP_FILES.length);
  for (const d of all) validateRoomSetups(d);
  const urls = roomSetupsUrls();
  assert.equal(new Set(urls).size, urls.length);
  for (const url of urls) assert.match(url, /^https:\/\/familytripwise\.com\/where-to-stay\/[a-z0-9-]+-family-hotel-rooms\.html$/);
  const broken = structuredClone(data);
  delete broken.page.hero.alt;
  assert.throws(() => validateRoomSetups(broken), /page\.hero\.alt missing/);
  const five = structuredClone(data);
  five.party.child_ages = [3, 6, 9];
  assert.throws(() => validateRoomSetups(five), /family of 4/);
  const hero = structuredClone(data);
  hero.page.hero.src = "../images/missing-photo.webp";
  assert.throws(() => validateRoomSetups(hero), /not found/);
  for (const d of all) for (const file of d.page.price_receipts ?? []) assert.ok(existsSync(new URL(`../docs/research/${file}`, import.meta.url)), `${d.path}: receipt ${file} exists`);
  const long = structuredClone(data);
  long.page.title = "x".repeat(61);
  assert.throws(() => validateRoomSetups(long), /over 60/);
});

test("a second city renders from its own JSON with no NYC wording", () => {
  // Hotel and forum records are the city's own data; rename them so only template wording could leak NYC.
  const city = JSON.parse(JSON.stringify(data).replace(/New York City|New York|NYC|Manhattan/g, "Testville"));
  city.path = "where-to-stay/testville-family-hotel-rooms.html";
  city.page = { ...city.page, city: "Testville", short: "Testville", title: "Testville Family Hotel Rooms", description: "{n} Testville hotels by room type.", schema_name: "Testville family hotel rooms", eyebrow: "Testville · family hotel rooms", h1: "Testville hotel rooms that fit a family", lead: "{n} Testville hotels sorted by room.", catch: "Testville suites may have no door.", related: [["./testville.html", "Testville hotels"]], price_receipts: [] };
  city.page.hero = { ...city.page.hero, alt: "A Testville street.", caption: "Testville. Photo via", source_url: "https://commons.wikimedia.org/wiki/File:Testville.jpg" };
  city.party = { adults: 2, child_ages: [3, 6] };
  const html = roomSetupsPage(city, "2026-11-28");
  const body = html.slice(html.indexOf("<main"), html.indexOf("</main>"));
  assert.doesNotMatch(body, /NYC|New York|Manhattan/);
  assert.match(html, /<h1>Testville hotel rooms that fit a family<\/h1>/);
  assert.match(html, /href="https:\/\/familytripwise\.com\/where-to-stay\/testville-family-hotel-rooms\.html"/);
  assert.match(html, /2 adults \+ kids 3, 6/);
  assert.match(html, /What \d+ Testville families actually booked/);
  assert.match(html, /Check live rates/, "no receipts: no prices");
  assert.doesNotMatch(html, /≈ \$/);
});

test("Las Vegas: newest search wins, fees and parking sit by the price, winter pool lines retire by date", () => {
  const lv = loadRoomSetups("las-vegas-room-setups.json"), hotel = (id) => lv.hotels.find((h) => h.id === id);
  assert.equal(roomSetupPrice(lv, hotel("marriott-grand-chateau"), "2026-12-16"), null, "the Dec 2 search showed no price, so the Nov 22 figure is not carried forward");
  assert.equal(lv.hotels.filter((h) => /^Fee \$/.test(h.extras)).length, 5, "the catch line says 5 hotels list a fee");
  assert.equal(lv.hotels.filter((h) => /parking \$|valet \$/.test(h.extras)).length, 8, "the catch line says 8 charge for parking");
  const text = (day) => roomSetupsPage(lv, day).replace(/<[^>]+>/g, " ");
  assert.match(text("2026-12-16"), /Hotel fee \+ parking/);
  assert.match(text("2026-12-16"), /Winter pools:/);
  assert.match(text("2026-12-16"), /≈\u00a0\$67 extra/, "fee plus parking is added up");
  assert.match(text("2026-12-16"), /Cheapest 4-person room at 3 hotels Google priced both nights, seen Nov 29, 2026\. Estimate, maybe not the family room; taxes, hotel fees may be extra/);
  assert.doesNotMatch(text("2026-12-16"), /Bunk beds\s+1 hotel\s*, from/, "no hotel price posing as the bunk suite's price");
  assert.match(text("2026-12-30"), /main pool closed for repairs, expected back January 4, 2027/);
  assert.match(text("2027-01-03"), /expected back January 4/);
  assert.doesNotMatch(text("2027-01-04"), /expected back January 4/);
  assert.doesNotMatch(text("2027-03-01"), /Winter pools:|until March 1|closed for winter/);
  assert.match(text("2027-03-01"), /until March 20, 2027/);
  assert.doesNotMatch(text("2027-03-20"), /until March 20, 2027/);
  assert.equal(datedText("plain", "2026-12-16"), "plain");
  const broken = structuredClone(lv);
  delete broken.hotels[0].extras;
  assert.throws(() => validateRoomSetups(broken), /every hotel/);
  assert.doesNotMatch(roomSetupsPage(loadRoomSetups("chicago-room-setups.json"), "2026-12-16"), /Hotel fee \+ parking/, "cities without the data keep their table");
});

test("New York City: newest search wins, every hotel has a fee line and the catch counts them", () => {
  const price = (id) => roomSetupPrice(data, data.hotels.find((h) => h.id === id), "2026-12-16");
  assert.equal(price("beacon"), null, "the Dec 2 searches showed no price, so the Nov 21 figure is not carried forward");
  assert.equal(price("lotte-palace").average, 669, "Dec 2 replaces Nov 21");
  const fees = data.hotels.filter((h) => /^Fee \$/.test(h.extras)).map((h) => Number(h.extras.match(/\$(\d+)/)[1]));
  assert.equal(`${fees.length} ${Math.min(...fees)} ${Math.max(...fees)}`, "13 23 52");
  assert.match(data.page.catch, /^13 of these \{n\} hotels add a nightly fee \(\$23 to \$52\)/);
  const text = (day) => roomSetupsPage(data, day).replace(/<[^>]+>/g, " ");
  assert.match(text("2026-12-16"), /13 of these 21 hotels/);
  assert.match(text("2026-12-16"), /Short on time\? Start with these/);
  assert.doesNotMatch(text("2026-12-16"), /\d extra/, "no fee plus parking total: most families come without a car");
  assert.doesNotMatch(text("2027-05-01"), /Pools:/);
  assert.doesNotMatch(text("2027-01-15"), /≈[\s\u00a0]\$/);
  for (const h of data.hotels.filter((x) => /^Fee \$/.test(x.extras))) { const shown = Number(h.extras.match(/\$(\d+)/)[1]); assert.ok([...h.fee.matchAll(/\$([\d.]+)/g)].some((m) => Math.round(Number(m[1])) === shown), `${h.id}: table fee matches the card`); }
  for (const h of data.hotels) assert.equal(h.setups.includes("crib"), /^Free/.test(h.crib), `${h.id}: the free-crib list matches the card`);
  for (const t of data.page.top_picks) { const fee = t.why.match(/\$(\d+) nightly fee/)?.[1]; if (fee) assert.match(data.hotels.find((h) => h.id === t.id).extras, new RegExp(`^Fee \\$${fee} `)); }
  const broken = structuredClone(data);
  broken.page.top_picks[0].id = "nowhere";
  assert.throws(() => validateRoomSetups(broken), /top_picks/);
});

test("a room page uses a hotel's own search before another hotel's search that happens to list it", () => {
  const boston = allRoomSetups().find((d) => d.page.city === "Boston");
  const title = "Residence Inn by Marriott Boston Downtown/South End", hotel = { price_title: title };
  const search = (label, day, price, others = []) => ["2027-01-22", "2027-01-23"].map((check_in) => ({ label, nights: 1, check_in, party: { adults: 2, child_ages: [5, 8] }, checked_at: `${day} 15:00:00 +00:00`, matched: [{ title, price, currency: "USD", is_paid: false }, ...others] }));
  const own = search("own", "2026-12-12", 146), shared = search("sister", "2026-12-17", 199, [{ title: "Residence Inn by Marriott Boston Back Bay/Fenway", price: 319, currency: "USD", is_paid: false }]);
  assert.equal(roomSetupPrice(boston, hotel, "2026-12-17", [...shared, ...own]).average, 146);
  assert.equal(roomSetupPrice(boston, hotel, "2026-12-17", shared).average, 199, "the shared search counts when it is the only one");
  // Two keywords on one day: the first counts; the second only fills a gap. A newer day without a price stays blank.
  const second = search("own2", "2026-12-12", 180).map((s) => ({ ...s, checked_at: "2026-12-12 15:05:00 +00:00" }));
  assert.equal(roomSetupPrice(boston, hotel, "2026-12-17", [...second, ...own]).average, 146);
  assert.equal(roomSetupPrice(boston, hotel, "2026-12-17", [...own, ...search("own3", "2026-12-16", null)]), null);
});

test("San Diego: the rooms page and the hotel page show the same price for a hotel on both (persona P1 12-18)", async () => {
  const { createFamilyHotelPages } = await import("./page-generation/family-hotel-pages.mjs");
  const { csvRowsOf } = { csvRowsOf: (csv) => csv.trim().split("\n").slice(1).map((l) => [...l.matchAll(/"((?:[^"]|"")*)"(?:,|$)/g)].map((m) => m[1])) };
  const sd = loadRoomSetups("san-diego-room-setups.json"), pages = createFamilyHotelPages({ esc: String, pageShell: (v) => v });
  const rows = csvRowsOf(pages.sanDiegoHotelComparisonCsv("2026-12-18"));
  let shared = 0;
  for (const hotel of pages.hotelCatalog["san-diego"]) {
    const room = sd.hotels.find((h) => h.price_title === hotel.google.title);
    if (!room) continue;
    const p = roomSetupPrice(sd, room, "2026-12-18"), cell = rows.find((r) => r[0] === hotel.name).find((c) => / per night|No price shown/.test(c));
    assert.ok(p ? cell.includes(`$${p.average.toLocaleString("en-US")} per night`) : cell.startsWith("No price shown"), `${hotel.name}: ${JSON.stringify(p)} vs ${cell}`);
    shared += 1;
  }
  assert.ok(shared >= 5, `${shared} shared hotels`);
  const villa = sd.hotels.find((h) => h.id === "hotel-del-beach-village");
  assert.equal(roomSetupPrice(sd, villa, "2026-12-18"), null, "a property-wide price is never shown for a villa");
});

test("San Diego: Homewood Bayside's room types are not copied to other hotels, and the method says shared searches fill gaps", () => {
  const sd = loadRoomSetups("san-diego-room-setups.json");
  assert.deepEqual(sd.hotels.filter((h) => /1-bedroom suite with 2 queens, or a studio/.test(h.room)).map((h) => h.id), ["homewood-bayside"]);
  const html = roomSetupsPage(sd, "2026-12-18");
  assert.match(html, /we used its price from another search for the same night and family/);
  assert.match(html, /no Google price for 4 at the LEGOLAND Hotel\. Castle Hotel prices are in our San Diego hotel list/);
  assert.doesNotMatch(html, /left blank rather than filled/);
});

// G24 (2027-01-01): Chicago answers "which hotels have one room for 5" near the top; prices stay the cheapest room for 4.
test("Chicago rooms page answers rooms for 5 before the full table, with the price basis", () => {
  const chicago = allRoomSetups().find((d) => d.path.includes("chicago"));
  for (const day of ["2027-01-02", "2027-01-20"]) {
    const html = roomSetupsPage(chicago, day);
    const at = html.indexOf('id="rooms-for-5"');
    assert.ok(at > 0 && at < html.indexOf('id="compare"'), "rooms-for-5 section sits before the comparison table");
    const sec = html.slice(at, html.indexOf("</section>", at));
    assert.match(sec, /Which Chicago hotels have one room for 5\?/);
    if (day === "2027-01-02") assert.match(sec, /not this room or 5 people/);
    assert.match(sec, /Room facts read [A-Z][a-z]+ \d+, \d{4}/);
    assert.doesNotMatch(sec, /Four Seasons|Langham/, "hotels without a 5+ room stay out");
    if (day === "2027-01-20") assert.doesNotMatch(sec, /\$\d/, "no price once the sample leaves the page");
  }
  const nyc = allRoomSetups().find((d) => d.path.includes("new-york") || d.path.includes("nyc"));
  assert.doesNotMatch(roomSetupsPage(nyc, "2027-01-02"), /id="rooms-for-5"/, "only cities with page.rooms_for_5 get the section");
});
test("Chicago: the Sleeps 5+ chip points at the rooms-for-5 answer and the list is not repeated", () => {
  const html = roomSetupsPage(allRoomSetups().find((d) => d.path.includes("chicago")), "2027-01-02");
  assert.match(html, /href="#rooms-for-5">5 hotels/);
  assert.doesNotMatch(html, /id="sleeps5"/);
});
test("Orlando rooms page also answers rooms for 5 (G24, 2027-01-01)", () => {
  const html = roomSetupsPage(allRoomSetups().find((d) => d.path.includes("orlando")), "2027-01-02");
  const at = html.indexOf('id="rooms-for-5"');
  assert.ok(at > 0 && at < html.indexOf('id="compare"'));
  assert.match(html, /href="#rooms-for-5">5 hotels/);
  assert.doesNotMatch(html, /id="sleeps5"/);
});
test("Las Vegas rooms page answers rooms for 5 with the hotel fee beside each price (G24, 2027-01-02)", () => {
  const html = roomSetupsPage(allRoomSetups().find((d) => d.path.includes("las-vegas")), "2027-01-02");
  const at = html.indexOf('id="rooms-for-5"'), end = html.indexOf("</section>", at);
  assert.ok(at > 0 && at < html.indexOf('id="compare"'));
  const sec = html.slice(at, end);
  assert.match(sec, /<th scope="col">Hotel fee \+ parking<\/th>/);
  assert.match(sec, /hotel fee and parking in the table may be extra/);
  assert.match(html, /href="#rooms-for-5">10 hotels/);
  assert.doesNotMatch(html, /id="sleeps5"/);
});
test("Chicago and Orlando rooms-for-5 tables have no fee column (no fee data)", () => {
  for (const c of ["chicago", "orlando"]) {
    const html = roomSetupsPage(allRoomSetups().find((d) => d.path.includes(c)), "2027-01-02");
    const at = html.indexOf('id="rooms-for-5"');
    assert.doesNotMatch(html.slice(at, html.indexOf("</section>", at)), /Hotel fee/);
  }
});
test("Las Vegas rooms-for-5: 4 cheapest shown, the other 6 folded (list over 5)", () => {
  const html = roomSetupsPage(allRoomSetups().find((d) => d.path.includes("las-vegas")), "2027-01-02");
  const at = html.indexOf('id="rooms-for-5"'), sec = html.slice(at, html.indexOf("</section>", at));
  assert.match(sec, /<summary>6 more Las Vegas hotels with a room for 5<\/summary>/);
  assert.equal((sec.match(/<tr><th scope="row">/g) ?? []).length, 10);
});
test("Las Vegas: all-hotels table says how it differs from the rooms-for-5 table; Chicago does not change", () => {
  const lv = roomSetupsPage(allRoomSetups().find((d) => d.path.includes("las-vegas")), "2027-01-02");
  assert.match(lv, /Every hotel, with its family room, including the 2 that don't list a room for 5\./);
  assert.match(lv, /One-night prices come last\.<\/caption>/);
  const chi = roomSetupsPage(allRoomSetups().find((d) => d.path.includes("chicago")), "2027-01-02");
  assert.doesNotMatch(chi, /Every hotel, with its family room|One-night prices come last\.<\/caption>/);
});
test("San Diego rooms page answers rooms for 5 (G24, 2027-01-02): 7 hotels, 4 shown, 3 folded, no fee column", () => {
  const html = roomSetupsPage(allRoomSetups().find((d) => d.path.includes("san-diego")), "2027-01-02");
  const at = html.indexOf('id="rooms-for-5"'), sec = html.slice(at, html.indexOf("</section>", at));
  assert.ok(at > 0 && at < html.indexOf('id="compare"'));
  assert.match(html, /href="#rooms-for-5">7 hotels/);
  assert.match(sec, /<summary>3 more San Diego hotels with a room for 5<\/summary>/);
  assert.doesNotMatch(sec, /Hotel fee/);
  assert.doesNotMatch(html, /id="sleeps5"/);
});
test("San Diego all-hotels intro says 8 don't list a room for 5 (not that they have none)", () => {
  const html = roomSetupsPage(allRoomSetups().find((d) => d.path.includes("san-diego")), "2027-01-02");
  assert.match(html, /including the 8 that don't list a room for 5\./);
  assert.doesNotMatch(html, /without a room for 5/);
});
test("Boston rooms page answers rooms for 5 (G24, 2027-01-02): 2 hotels, no fold, no fee column", () => {
  const html = roomSetupsPage(allRoomSetups().find((d) => d.path.includes("boston")), "2027-01-02");
  const at = html.indexOf('id="rooms-for-5"'), sec = html.slice(at, html.indexOf("</section>", at));
  assert.ok(at > 0 && at < html.indexOf('id="compare"'));
  assert.match(sec, /2 of these 14 hotels list one room or suite for 5/);
  assert.doesNotMatch(sec, /<details|Hotel fee/);
  assert.doesNotMatch(html, /id="sleeps5"|that don't list a room for 5/);
  assert.match(sec, /3 more \(.*Residence Inn Boston Back Bay\/Fenway.*\) give only a hotel-wide limit \(up to 8 a room\), not by room type\. Ask which room fits 5\./);
  assert.match(sec, /<td data-label="Room">Two Bedroom Suite<\/td><td data-label="Most guests">6 \(Two Bedroom Suite, hotel\)<\/td>/);
  assert.match(html, /href="#rooms-for-5"/);
  assert.ok(html.indexOf('>Sleeps 5+<') < html.indexOf('>Kitchen<'), "Sleeps 5+ chip sits second, on the first phone screen");
});
test("Washington DC rooms page answers rooms for 5 (G24, 2027-01-02): 3 hotels, no fold, no fee column", () => {
  const html = roomSetupsPage(allRoomSetups().find((d) => d.path.includes("washington-dc")), "2027-01-02");
  const at = html.indexOf('id="rooms-for-5"'), sec = html.slice(at, html.indexOf("</section>", at));
  assert.ok(at > 0 && at < html.indexOf('id="compare"'));
  assert.match(sec, /Which DC hotels have one room for 5\?/);
  assert.match(sec, /3 of these 14 hotels list one room or suite for 5/);
  assert.doesNotMatch(sec, /<details|Hotel fee|AKA White House|Watergate/);
  assert.match(sec, /<td data-label="Most guests">5, no more than 4 adults \(hotel\)<\/td>/);
  assert.match(html, /href="#rooms-for-5">3 hotels/);
  assert.doesNotMatch(html, /id="sleeps5"/);
  assert.ok(html.indexOf('>Sleeps 5+<') < html.indexOf('>Kitchen<'), "Sleeps 5+ chip sits second");
});
