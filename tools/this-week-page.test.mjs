import { test } from "node:test";
import assert from "node:assert/strict";
import { readFileSync } from "node:fs";
import { upcomingItems, currentItems, readFreshItems, thisWeekPage, holidayHeading, validateFreshItems, citySlug, resolveFreshItem } from "./page-generation/this-week-page.mjs";
import { destinations } from "./page-generation/site-chrome.mjs";
import { blackFridayPromoted, blackFridaySeason } from "./page-generation/deals-pages.mjs";
import { easternDate } from "./page-generation/sitemap.mjs";

const site = new URL("../site/", import.meta.url);
const items = readFreshItems();
const today = easternDate();
const committed = readFileSync(new URL("this-week/index.html", site), "utf8");

const base = {
  id: "x-item", type: "event", city: "Boston", title: "A title", when: "Monday, November 30, 2026", cost: "Free.",
  booking: "No tickets.", family: "Family note.", official_url: "https://example.org/x", source_label: "Official page",
  observed_on: "2026-10-28", starts_on: "2026-11-30", sort_on: "2026-11-30", expires_on: "2026-11-30", third_party: false
};

test("every fresh item validates: sourced, dated, a site city, no earlier-year dates", () => {
  assert.deepEqual(validateFreshItems(items, { today }), []);
  assert.ok(items.length >= 10, "G01 acceptance: at least 10 items");
  assert.ok(new Set(items.map((i) => i.city)).size >= 5, "G01 acceptance: at least 5 cities");
  for (const item of items) assert.match(item.official_url, /^https:\/\//);
});

test("the validator rejects carried-forward years, unknown cities, bad dates and unlabelled third-party items", () => {
  const check = (patch) => validateFreshItems([{ ...base, ...patch }], { today: "2026-10-28" });
  assert.deepEqual(check({}), []);
  assert.ok(check({ when: "Monday, December 1, 2025" }).some((p) => /mentions 2025/.test(p)));
  assert.ok(check({ city: "Paris" }).some((p) => /city/.test(p)));
  assert.ok(check({ expires_on: "2026-02-30" }).some((p) => /expires_on must be a real/.test(p)));
  assert.ok(check({ expires_on: "2026-10-01" }).some((p) => /before observed_on/.test(p)));
  assert.ok(check({ observed_on: "2026-10-29" }).some((p) => /future/.test(p)));
  assert.ok(check({ third_party: true }).some((p) => /third_party_note/.test(p)));
  assert.ok(check({ official_url: "http://example.org" }).some((p) => /https/.test(p)));
  assert.deepEqual(check({ credit: { label: "Local news", url: "https://example.org/story" } }), []);
  assert.ok(check({ credit: { label: "Local news", url: "http://example.org" } }).some((p) => /credit/.test(p)));
  assert.ok(validateFreshItems([base, base], { today: "2026-10-28" }).some((p) => /duplicate/.test(p)));
});

test("expired items are never rendered; an item shows through its last day", () => {
  const list = [base, { ...base, id: "y-item", expires_on: "2026-12-05", sort_on: "2026-12-04", starts_on: "2026-12-04" }];
  assert.deepEqual(currentItems(list, "2026-11-30").map((i) => i.id), ["x-item", "y-item"]);
  assert.deepEqual(currentItems(list, "2026-12-01").map((i) => i.id), ["y-item"]);
  const html = thisWeekPage(list, "2026-12-01");
  assert.ok(!html.includes('id="x-item"'));
  assert.ok(html.includes('id="y-item"'));
  assert.ok(thisWeekPage(list, "2026-12-06").includes("No verified dated items right now."));
});

test("dated wording changes swap text on their day and are validated as the item they become", () => {
  const item = { ...base, expires_on: "2026-12-10", post: { when: "Nov 30 (Dec 1 unclear).", cost: "Free.", catch: "Reserve." },
    changes: [{ from_on: "2026-12-02", when: "Monday, November 30, 2026 to December 10.", post: { when: "Nov 30 to Dec 10." } }] };
  assert.equal(resolveFreshItem(item, "2026-12-01").when, base.when);
  assert.equal(resolveFreshItem(item, "2026-12-02").post.when, "Nov 30 to Dec 10.");
  assert.equal(resolveFreshItem(item, "2026-12-02").post.catch, "Reserve.", "post fields merge");
  assert.ok(!("changes" in resolveFreshItem(item, "2026-12-02")));
  assert.ok(!thisWeekPage([item], "2026-12-02").includes("Dec 1 unclear"));
  assert.ok(thisWeekPage([item], "2026-12-01").includes("Dec 1 unclear"));
  const check = (changes) => validateFreshItems([{ ...item, changes }], { today: "2026-10-28" });
  assert.deepEqual(check(item.changes), []);
  assert.ok(check([{ from_on: "2026-12-02", observed_on: "2026-12-02" }]).some((p) => /may not set observed_on/.test(p)), "a change never renews a fact");
  assert.ok(check([{ from_on: "2026-12-11", when: "Later." }]).some((p) => /expires_on/.test(p)));
  assert.ok(check([{ from_on: "2026-12-02", post: { cost: "$99 each." } }]).some((p) => /\$99 is not in the cost record/.test(p)));
  assert.ok(check([{ from_on: "2026-12-02", when: "December 1, 2025." }]).some((p) => /mentions 2025/.test(p)));
});

test("Chicago ZooLights drops passed dates on their own day", () => {
  const z = items.find((i) => i.id === "chicago-zoolights-2026");
  assert.ok(z?.changes, "ZooLights has dated changes");
  const on = (d) => JSON.stringify(resolveFreshItem(z, d));
  assert.match(on("2026-12-01"), /Dec 1: check calendar/);
  for (const d of ["2026-12-02", "2026-12-20"]) assert.doesNotMatch(on(d), /December 1\b|Dec 1\b/, d);
  assert.doesNotMatch(on("2026-11-24"), /November 23|Nov 23/);
  assert.doesNotMatch(on("2026-12-15"), /free Monday|Free Monday|Free on Monday/);
});

test("the committed page matches today's render (refreshed daily by tools/this-week.mjs)", () => {
  assert.equal(committed, thisWeekPage(items, today), "run node tools/generate-pages.mjs or node tools/this-week.mjs");
  for (const item of currentItems(items, today)) {
    assert.ok(committed.includes(`id="${item.id}"`), item.id);
    assert.ok(committed.includes(item.official_url.replaceAll("&", "&amp;")), `${item.id} official link`);
  }
  for (const item of items.filter((i) => i.expires_on < today)) assert.ok(!committed.includes(`id="${item.id}"`), `${item.id} expired`);
});

// Render as of the newest observation: an item observed later would be "in the future" for an older date.
const latestObservation = items.map((i) => i.observed_on).sort().at(-1);

test("every card shows its check date and official link; family notes are labelled as ours", () => {
  const html = thisWeekPage(items, latestObservation);
  const cards = html.match(/<article class="detail-card fresh-item"[\s\S]*?<\/article>/g) || [];
  assert.equal(cards.length, items.filter((i) => i.expires_on >= latestObservation).length);
  for (const card of cards) {
    const isThirdParty = items.find((i) => card.includes(`id="${i.id}"`))?.third_party;
    assert.match(card, isThirdParty ? /Not yet confirmed officially:[\s\S]*Third-party report, read [A-Z][a-z]+ \d{1,2}, 20\d\d: <a href="https:\/\// : /(?:Official pages?|Tourism board listing), checked [A-Z][a-z]+ \d{1,2}, 20\d\d: <a href="https:\/\//);
    assert.match(card, /<dt>Family note<\/dt>/);
    const credit = items.find((i) => card.includes(`id="${i.id}"`))?.credit;
    if (credit) assert.ok(card.includes(`First reported by <a href="${credit.url}">`), "credited outlet is linked outside the official label");
  }
  assert.match(html, /Family notes are our planning suggestions, not firsthand experience/);
  assert.match(html, /<link rel="canonical" href="https:\/\/familytripwise.com\/this-week\/">/);
  assert.doesNotMatch(html, /Updated|updated on/i, "no build date: content changes only when items change");
});

test("every destination has a section anchor, and every guide's related block links to it", () => {
  const html = thisWeekPage(items, latestObservation);
  // The D64 ski resorts set has no city events; its pages link the resort hub instead.
  for (const d of destinations.filter((x) => !x.skiHub)) {
    assert.ok(html.includes(`id="${citySlug(d.name)}"`), d.name);
    const guide = readFileSync(new URL(d.guides[0][0], site), "utf8");
    assert.ok(guide.includes(`href="../this-week/#${citySlug(d.name)}"`), `${d.guides[0][0]} links its this-week section`);
    assert.ok(guide.includes('<a class="header-this-week" href="../this-week/">This week</a>'), `${d.guides[0][0]} header link`);
  }
});

test("the Pages deploy workflow refreshes the page daily before validating", () => {
  const workflow = readFileSync(new URL("../.github/workflows/deploy-pages.yml", import.meta.url), "utf8");
  assert.match(workflow, /schedule:\s*\n(?:\s*#.*\n)?\s*- cron: "17 5 \* \* \*"/);
  const refresh = workflow.indexOf("node tools/this-week.mjs");
  assert.ok(refresh > 0 && refresh < workflow.indexOf("node tools/seo-qa.mjs"), "refresh runs before the tests");
  // The city hotel pages' holiday prices only drop in the full build, so the deploy runs it too (2026-12-16).
  const build = workflow.indexOf("\n          node tools/generate-pages.mjs\n");
  assert.ok(build > 0 && build < refresh, "the full build runs before the daily refresh");
  // Only the operator-notes checks leave the deploy, and they still run on every ops push.
  const excluded = [...workflow.matchAll(/grep -v '([^']+)'/g)].map((m) => m[1]);
  assert.deepEqual(excluded, ["^tools/ops-state\\.test\\.mjs$"]);
  assert.equal(workflow.split("grep -v").length - 1, 1, "one exclusion only");
  const hygiene = readFileSync(new URL("../.github/workflows/ops-hygiene.yml", import.meta.url), "utf8");
  assert.match(hygiene, /- "ops\/\*\*"/);
  assert.match(hygiene, /node --test --test-reporter=dot tools\/ops-state\.test\.mjs/);
});

test("optional post lines are checked: known fields, 3-110 characters, $ not USD", () => {
  const ok = { ...base, post: { when: "Monday, Nov 30.", cost: "Free.", catch: "No tickets needed." } };
  assert.deepEqual(validateFreshItems([ok], { today: "2026-10-31" }).filter((p) => /post/.test(p)), []);
  const bad = (post) => validateFreshItems([{ ...base, post }], { today: "2026-10-31" }).some((p) => /post/.test(p));
  assert.ok(bad({ when: "Monday.", cost: "USD 10 a person.", catch: "Book ahead." }));
  assert.ok(bad({ when: "Monday.", cost: "Free." }));
  assert.ok(bad({ when: "Monday.", cost: "Free.", catch: "x".repeat(111) }));
  assert.ok(bad({ when: "Monday.", cost: "Free.", catch: "Book.", extra: "nope" }));
  assert.ok(bad("short"));
  assert.ok(bad({ when: "Monday.", cost: "Tickets $15.", catch: "Book." }), "amount not in the cost record");
  const priced = { ...base, cost: "USD 10 per person.", post: { when: "Monday.", cost: "$10 each (family of 4 about $40, est.).", catch: "Book.", chip: "Kids love it." } };
  assert.deepEqual(validateFreshItems([priced], { today: "2026-10-31" }).filter((p) => /post/.test(p)), []);
});

test("card tops stay short (≤30 words per line, no USD); the full verified record sits in a details block", () => {
  const html = thisWeekPage(items, latestObservation);
  const cards = html.match(/<article class="detail-card fresh-item"[\s\S]*?<\/article>/g) || [];
  assert.ok(cards.length > 0);
  for (const card of cards) {
    const [top, rest] = card.split('<details class="fresh-more">');
    assert.ok(rest, "each card has a details block");
    for (const m of top.matchAll(/<dd>([\s\S]*?)<\/dd>/g)) assert.ok(m[1].split(/\s+/).length <= 30, `long card line: ${m[1]}`);
    for (const dt of ["When", "Cost", "Booking", "Family note"]) assert.match(rest, new RegExp(`<dt>${dt}</dt>`));
    assert.doesNotMatch(card, /\bUSD\b/);
  }
});

test("Coming up first never leads with a past date: running items say Through and come after dated ones", () => {
  const a = { ...base, id: "a-past", sort_on: "2026-11-01", starts_on: "2026-11-01", expires_on: "2026-12-20" };
  const b = { ...base, id: "b-next", sort_on: "2026-11-21", starts_on: "2026-11-21", expires_on: "2026-11-21" };
  assert.deepEqual(upcomingItems([a, b], "2026-11-12").map((i) => i.id), ["b-next", "a-past"]);
  const answer = thisWeekPage([a, b], "2026-11-12").match(/id="this-week-answer"[\s\S]*?<\/ul>/)[0];
  assert.match(answer, /Through December 20/);
  assert.doesNotMatch(answer, /November 1 ·/);
});

test("an event ending this weekend comes before one that starts next month", () => {
  const ending = { ...base, id: "a-ending", starts_on: "2026-11-27", sort_on: "2026-11-27", expires_on: "2026-12-20" };
  const later = { ...base, id: "b-later", starts_on: "2027-01-08", sort_on: "2027-01-08", expires_on: "2027-01-24" };
  assert.deepEqual(upcomingItems([later, ending], "2026-12-16").map((i) => i.id), ["a-ending", "b-later"]);
  // Our own refresh date is never shown as a deadline.
  const news = { ...ending, id: "c-news", type: "news" };
  const open = { ...ending, id: "d-open", end_not_published: true };
  assert.deepEqual(upcomingItems([later, news, open, ending], "2026-12-16").map((i) => i.id), ["a-ending", "b-later"]);
  assert.doesNotMatch(thisWeekPage([news, open], "2026-12-16").match(/id="this-week-answer"[\s\S]*?<\/ul>/)[0], /Through December 20/);
});

test("'left' and 'last' wording never names a day that has passed", () => {
  const at = (id, on) => resolveFreshItem(items.find((i) => i.id === id), on);
  const zoo = (on) => at("dc-smithsonian-zoolights-2026", on).when;
  assert.match(zoo("2026-12-17"), /December 18-23/);
  assert.doesNotMatch(zoo("2026-12-24"), /18-23/);
  assert.doesNotMatch(zoo("2026-12-31"), /26-30/);
  const walk = at("dc-meadowlark-winter-walk-2026", "2027-01-01");
  for (const t of [walk.when, walk.cost, walk.booking, walk.post.cost, walk.post.top_cost]) assert.doesNotMatch(t, /Dec/);
  assert.doesNotMatch(at("nyc-nybg-holiday-train-show-2026", "2026-12-21").when, /18–20/);
  assert.doesNotMatch(at("nyc-nybg-holiday-train-show-2026", "2027-01-10").family, /morning/);
});

test("a source read on an earlier day than the item shows its own checked date", () => {
  const more = [{ label: "Older help page", url: "https://example.org/help", checked_on: "2026-10-20" }];
  const check = (m) => validateFreshItems([{ ...base, more_sources: m }], { today: "2026-10-28" });
  assert.deepEqual(check(more), []);
  assert.ok(check([{ ...more[0], checked_on: "2026-10-29" }]).some((p) => /checked_on/.test(p)));
  const html = thisWeekPage([{ ...base, more_sources: more }], "2026-10-28");
  assert.match(html, /Official pages, checked October 28, 2026: <a href="https:\/\/example.org\/x">Official page<\/a>, <a href="https:\/\/example.org\/help">Older help page<\/a> \(checked October 20, 2026\)\./);
});

test("Bronx Zoo Holiday Lights (re-read Dec 6): Deal Day wording steps down, no $90 after the last Deal Day", () => {
  const item = readFreshItems().find((x) => x.id === "nyc-bronx-zoo-holiday-lights-2026");
  assert.match(resolveFreshItem(item, "2026-12-08").cost, /Dec 10 and 17/);
  assert.match(resolveFreshItem(item, "2026-12-12").cost, /last Deal Day \(Thursday Dec 17\)/);
  const late = resolveFreshItem(item, "2026-12-18");
  for (const t of [late.title, late.cost, late.family, late.post.cost]) assert.doesNotMatch(t, /\$90|\$29\.95|Deal Day/);
  assert.match(late.title, /up to about \$122/);
});

test("news and tourism sources (outside: true) are never listed under Official pages", () => {
  const item = { ...base, more_sources: [{ label: "Venue page", url: "https://example.org/y" }, { label: "City paper", url: "https://example.com/z", outside: true }] };
  const line = thisWeekPage([item], "2026-11-29").match(/Official pages, checked[\s\S]*?<\/p>/)[0];
  const [official, outside] = line.split("Not the venue:");
  assert.match(official, /Venue page/);
  assert.doesNotMatch(official, /City paper/);
  assert.match(outside, /City paper/);
});

test("the Black Friday page is promoted only during the sales", () => {
  const season = blackFridaySeason();
  assert.ok(season.promote_until > season.cyber_monday);
  assert.equal(/Shopping the sales\?/.test(thisWeekPage([base], "2026-11-29")), blackFridayPromoted("2026-11-29"));
  const after = thisWeekPage([base], "2026-12-08");
  assert.doesNotMatch(after, /Black Friday/);
  assert.match(after, /Theme park passes:/);
});

test("San Diego's free weekend: Las Posadas shows both start times, the boat parade its last night (read Dec 15-17)", () => {
  // The page as it stood on that day: items read later are not in it yet.
  const card = (id, day) => thisWeekPage(items.filter((i) => i.observed_on <= day), day).match(new RegExp(`id="${id}"[\\s\\S]*?</article>`))?.[0] ?? "";
  const walk = card("san-diego-las-posadas-2026", "2026-12-18");
  assert.match(walk, /5 to 7 p\.m\. in local news; the tourism board says 4\./);
  assert.match(walk, /Tourism board listing, checked December 17, 2026/);
  assert.match(walk, /Not the venue:[\s\S]*Times of San Diego/);
  assert.equal(card("san-diego-las-posadas-2026", "2026-12-20"), "");
  const boats = card("san-diego-bay-parade-of-lights-2026", "2026-12-20");
  assert.match(boats, /leave Shelter Island at 5:30 p\.m\. and reach downtown later/);
  // The downtown passing time is the Symphony's, never shown without its name.
  assert.equal((boats.match(/6:10/g) ?? []).length, (boats.match(/Symphony[^<]*6:10/g) ?? []).length);
  for (const id of ["san-diego-las-posadas-2026", "san-diego-bay-parade-of-lights-2026"]) assert.doesNotMatch(JSON.stringify(items.find((i) => i.id === id).post), /official page|6:10/);
  assert.equal(card("san-diego-bay-parade-of-lights-2026", "2026-12-21"), "");
});

test("free New York carousel and San Antonio River Rally leave the page after their last day (read Dec 19)", () => {
  const has = (id, day) => thisWeekPage(items.filter((i) => i.observed_on <= day), day).includes(`id="${id}"`);
  assert.ok(has("nyc-hudson-yards-carousel-lights-2026", "2026-12-30"));
  assert.ok(!has("nyc-hudson-yards-carousel-lights-2026", "2026-12-31"));
  assert.ok(has("san-antonio-alamo-bowl-river-rally-2026", "2026-12-27"));
  assert.ok(!has("san-antonio-alamo-bowl-river-rally-2026", "2026-12-28"));
});

test("Dec 20 sweep: Kwanzaa week drops past days, and the noon countdowns leave after Dec 31", () => {
  const on = (id, day) => {
    const html = thisWeekPage(items.filter((i) => i.observed_on <= day), day);
    const at = html.indexOf(`id="${id}"`);
    return at < 0 ? "" : html.slice(at, html.indexOf("</article>", at));
  };
  const kwanzaa = "dc-anacostia-kwanzaa-2026";
  assert.match(on(kwanzaa, "2026-12-23"), /drumming and dance at 1 p\.m\./); // record observed Dec 23 (copy re-read Dec 24)
  assert.doesNotMatch(on(kwanzaa, "2026-12-27"), /Sat: opening/);
  // Each day leads with that day's program; the title stops promising drumming and stories after Dec 28.
  for (const [day, first, gone] of [["2026-12-28", "Mon Dec 28: storytelling", /short plays/], ["2026-12-29", "Tue Dec 29: make a drum", /storytelling|stories/], ["2026-12-30", "Wed Dec 30: decorate", /make a drum|stories/], ["2026-12-31", "Thu Dec 31: make a harvest", /fruit bowl|drum/], ["2027-01-01", "Fri Jan 1: paint", /basket|drum|bowl|stories/]]) {
    assert.ok(on(kwanzaa, day).includes(first), day);
    assert.doesNotMatch(on(kwanzaa, day), gone, day);
  }
  assert.equal(on(kwanzaa, "2027-01-02"), "");
  for (const id of ["boston-library-noon-countdowns-2026", "orlando-sunset-walk-noon-year-2026"]) {
    assert.match(on(id, "2026-12-31"), /at noon/);
    assert.equal(on(id, "2027-01-01"), "");
  }
});

test("the holiday heading shows only in November and December; January on uses the plain weekly heading", () => {
  assert.equal(holidayHeading("2026-11-01"), true);
  assert.equal(holidayHeading("2026-12-31"), true);
  assert.equal(holidayHeading("2027-01-01"), false);
  assert.equal(holidayHeading("2027-10-31"), false);
  const h1 = committed.match(/<h1>([^<]*)<\/h1>/)[1];
  assert.equal(h1, holidayHeading(today) ? "Family Holiday Events and Deadlines, by City" : "Family Events and Deadlines This Week, by City");
  if (!holidayHeading(today)) assert.doesNotMatch(committed, /November to February/);
});

test("the Christmas guides line leaves after CHRISTMAS_UNTIL; the hotel-price study stays linked", () => {
  const during = thisWeekPage([], "2027-01-03");
  const after = thisWeekPage([], "2027-01-04");
  assert.match(during, /<strong>Christmas guides:<\/strong>/);
  assert.doesNotMatch(after, /Christmas guides/);
  for (const html of [during, after]) assert.match(html, /href="\.\.\/holidays\/holiday-hotel-prices-family-of-4\.html"/);
});
