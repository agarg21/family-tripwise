import { test } from "node:test";
import assert from "node:assert/strict";
import { namedDates, shownFacts, numbersBacked, familyCost, validateResearch, researchOnlySlugs, researchFor, usableFacts, kidsFacts, researchSlugs, agesIn } from "./page-generation/resort-research.mjs";
import { resortData, resortPage } from "./page-generation/resort-conditions-page.mjs";

const visible = (html) => html.replace(/<head>[\s\S]*?<\/head>/, "").replace(/<[^>]+>/g, " ");
const fact = (field, text, quote = text, extra = {}) => ({ field, text, quote, url: "https://example.com/p", observed_on: "2026-11-29", ...extra });
const rec = (facts) => ({ slug: "x", name: "X", town: "Town, Vermont", observed_on: "2026-11-29", facts });

test("D64 integrity: dated facts drop once their last named date passes, ranges keep their end day", () => {
  assert.deepEqual(namedDates("Kids under 12 ski free from December 12 to 18", "2026-11-29"), ["2026-12-12", "2026-12-18"]);
  assert.deepEqual(namedDates("valid through Monday, 11/30", "2026-11-29"), ["2026-11-30"]);
  assert.deepEqual(namedDates("spring break March 22 – 28", "2026-11-29"), ["2027-03-22", "2027-03-28"]);
  const canaan = fact("deal", "Book ski and snowboard lessons by December 1 to save 15%.");
  const massanutten = fact("kids_ski_free", "Book a winter stay by December 1 and kids ski free.");
  const crystal = fact("kids_ski_free", "Kids under 12 ski free from December 12 to 18.");
  const tubing = fact("tubing", "The tubing park is scheduled to open December 18, 2026.");
  const r = rec([canaan, massanutten, crystal, tubing]);
  assert.equal(shownFacts(r, "2026-12-01").length, 4);
  assert.deepEqual(shownFacts(r, "2026-12-08").map((f) => f.field), ["kids_ski_free", "tubing"]);
  assert.equal(shownFacts(r, "2026-12-18").length, 2);
  assert.equal(shownFacts(r, "2026-12-19").length, 0);
});

test("D64 integrity: undated sales never show, undated temporary prices show a week, undated deals say so", () => {
  const r = rec([
    fact("deal", "Cyber Sale on lift tickets.", "Cyber Sale on lift tickets"),
    fact("adult_day_ticket", "$69 until additional terrain opens.", "$69 until additional terrain opens", { price_basis: "adult, one day" }),
    fact("deal", "15% off KidsRule group lessons.", "15% off KidsRule group lessons"),
  ]);
  assert.deepEqual(shownFacts(r, "2026-11-30").map((f) => f.text), ["$69 until additional terrain opens.", "15% off KidsRule group lessons (no end date posted)."]);
  assert.equal(shownFacts(r, "2026-12-07").length, 1);
});

test("D64 integrity: every number in the text must be in the quote; facts read after the page date never show", () => {
  assert.equal(numbersBacked(fact("kids_ski_free", "Toddlers (age 5 and under) are $50.", "Toddler tickets remain $50.")), false);
  assert.equal(numbersBacked(fact("lesson_ages", "Lessons for ages 3 to 12.", "Group lessons, ages 3-12")), true);
  assert.equal(shownFacts(rec([fact("lesson_ages", "Lessons for ages 3 to 12.", "Group lessons, ages 3-12")]), "2026-11-28").length, 0);
});

test("D64: the family-of-4 sum needs an adult and a child day price read the same day", () => {
  const a = fact("adult_day_ticket", "Adults from $78.", "Adult (13-69) starting at $78", { value: "$78", price_basis: "from" });
  const c = fact("child_day_ticket", "Juniors from $58.", "Junior (6-12) starting at $58", { value: "$58", price_basis: "from" });
  const fc = familyCost({ name: "X" }, [a, c]);
  assert.equal(fc.ok, true);
  assert.equal(fc.total, 272);
  assert.equal(fc.from, true);
  assert.equal(familyCost({ name: "X" }, [a]).ok, false);
});

test("D64: every published research page clears the data bar and validates", () => {
  for (const slug of researchOnlySlugs()) {
    const r = researchFor(slug);
    assert.deepEqual(validateResearch(r), [], slug);
    assert.ok(usableFacts(r).length >= 5, slug);
  }
});

test("Is-it-open reads a Vail Resorts site's lift status page, not its cams or snow report (owner 11-30, Beaver Creek)", async () => {
  const { statusPageFor } = await import("./page-generation/resort-research.mjs");
  assert.equal(statusPageFor({ links: { cams: "https://www.beavercreek.com/the-mountain/mountain-conditions/mountain-cams.aspx" } }), "https://www.beavercreek.com/the-mountain/mountain-conditions/terrain-and-lift-status.aspx");
  assert.equal(statusPageFor({ links: { report: "https://www.attitash.com/the-mountain/mountain-conditions/snow-and-weather-report.aspx" } }), "https://www.attitash.com/the-mountain/mountain-conditions/lift-and-terrain-status.aspx");
  assert.equal(statusPageFor({ links: { report: "https://example.com/report" } }), "https://example.com/report");
  assert.equal(statusPageFor({ links: { cams: "https://example.com/cams" } }), null);
});

test("persona P2 12-03 (Stratton): a kids-ski-free week on now or within 14 days leads the Kid ticket tile; conditional offers never do", async () => {
  const { freeWeekFor, resortPage } = await import("./page-generation/resort-conditions-page.mjs");
  const week = fact("kids_ski_free", "Kids 17 and under ski free Dec 5 through Dec 11, 2026.");
  assert.equal(freeWeekFor([week], null, "2026-11-20"), null, "more than 14 days out");
  assert.deepEqual({ ...freeWeekFor([week], null, "2026-12-03"), fact: undefined }, { fact: undefined, range: "Dec 5–11", who: "Kids 17 and under", on: false });
  assert.equal(freeWeekFor([week], null, "2026-12-11").on, true);
  assert.equal(freeWeekFor([week], null, "2026-12-12"), null, "gone the day after");
  for (const t of ["Book a 3-night stay and kids ski free Dec 5 to 11.", "Kids ski free Dec 5 to 11 with each adult ticket purchase.", "Kids ski free Dec 5 to 11 with a season pass.", "Kids 12 and under ski free Dec 5 to 11 when accompanied by a paying adult.", "Kids 12 and under ski free Dec 5 to 11 for Vermont residents.", "A second Kids Ski Free week runs Dec 5 to 11."]) assert.equal(freeWeekFor([fact("kids_ski_free", t)], null, "2026-12-03"), null, t);
  assert.equal(freeWeekFor([fact("kids_ski_free", "Kids ski free all of January 2 to 31.")], null, "2026-12-30"), null, "a month-long range is not a week");
  assert.equal(freeWeekFor([week], { plan: [{ replaces: "kids_ski_free" }] }, "2026-12-03"), null, "a hand line that speaks for the offer wins");
  const tile = (day) => visible(resortPage("stratton", undefined, day)).match(/Kid ticket\s+([\s\S]{0,240})/)?.[1] ?? "";
  // The tile reads the live record (re-read Dec 26 by the weekly fact reader; the Dec 5-11 week has passed, the March week is posted).
  assert.match(tile("2027-03-20"), /^Free Mar 22–28\s+Kids 17 and under ski free Mar 22–28, per Stratton&#39;s own page\. Other days: price not listed\. Read Dec 26\.\s+Offer\u00a0page/);
  assert.match(tile("2027-03-22"), /\(on now\)/);
  // R4 (D84): no price and no every-day free age: no Kid ticket tile at all (the ticket link stays below).
  assert.equal(tile("2027-03-29"), "");
  // Integrity P1 12-13: the hand plan line for the passed Dec 5-11 week leaves the page after Dec 11.
  assert.doesNotMatch(visible(resortPage("stratton", undefined, "2026-12-13")), /Dec 5 to 11/);
  assert.match(visible(resortPage("stratton", undefined, "2026-12-11")), /Dec 5 to 11/);
});

// G19 P2: consecutive facts from the same page and read date carry one source link, after the last of them.
test("kids facts show a repeated source once per run of same-source facts", () => {
  const f = (text, url, observed_on = "2026-11-29") => ({ field: "lesson_ages", text, url, observed_on });
  const html = kidsFacts([f("Ages 3 and up.", "https://a.example/lessons"), f("Cub Club ages 6 to 12.", "https://a.example/lessons"), f("Half days for 4 to 5.", "https://a.example/kids")]);
  assert.equal((html.match(/href="https:\/\/a\.example\/lessons"/g) ?? []).length, 1);
  assert.equal((html.match(/href="https:\/\/a\.example\/kids"/g) ?? []).length, 1);
  assert.match(html, /Ages 3 and up\.<\/span><span class="ski-fact">Cub Club ages 6 to 12\. <small><a href="https:\/\/a\.example\/lessons">/);
  // A different read date is a different observation: both keep their source.
  const dated = kidsFacts([f("Ages 3 and up.", "https://a.example/lessons", "2026-11-20"), f("Cub Club ages 6 to 12.", "https://a.example/lessons")]);
  assert.equal((dated.match(/href="https:\/\/a\.example\/lessons"/g) ?? []).length, 2);
  // Same source, not side by side (A, B, A): each keeps its link.
  const split = kidsFacts([f("Ages 3 and up.", "https://a.example/lessons"), f("Half days for 4 to 5.", "https://a.example/kids"), f("Cub Club ages 6 to 12.", "https://a.example/lessons")]);
  assert.equal((split.match(/href="https:\/\/a\.example\/lessons"/g) ?? []).length, 2);
});

// Persona P2 12-06 (Bear Creek): a weekday-only "from" price is labelled weekdays in the tile and the ticket card.
test("weekday-only starting prices say weekdays", async () => {
  const { resortPage } = await import("./page-generation/resort-conditions-page.mjs");
  const html = visible(resortPage("bear-creek", undefined, "2026-12-26"));
  assert.match(html, /Kid ticket\s+weekdays from \$49/);
  assert.match(html, /adult weekdays from \$55/);
});

test("a resort's own sold-out notice leads the ticket tile and section until its last date (Deer Valley, Dec 27 to Jan 2; re-read Dec 26)", async () => {
  const { resortPage } = await import("./page-generation/resort-conditions-page.mjs");
  const page = (day) => visible(resortPage("deer-valley", undefined, day, null, new Date(`${day}T18:00:00Z`), { resorts: {} }));
  for (const day of ["2026-12-26", "2027-01-02"]) {
    assert.match(page(day), /Lift tickets\s+Sold out Dec 27–Jan 2\s+Single-day lift tickets and Ikon Pass reservations are sold out; multi-day tickets were still on sale\. Read Dec 26\./);
    assert.match(page(day), /Lift ticket prices\s+Sold out Dec 27–Jan 2:/);
  }
  assert.doesNotMatch(page("2027-01-03"), /Sold out/);
  assert.doesNotMatch(page("2026-12-25"), /Sold out/, "never shown before it was read");
  const rec = researchFor("deer-valley");
  assert.deepEqual(validateResearch(rec), []);
  for (const bad of [{ quote: "" }, { until: "Jan 1" }, { big: "" }]) assert.ok(validateResearch({ ...rec, ticket_alert: { ...rec.ticket_alert, ...bad } }).some((x) => /ticket_alert/.test(x)));
});

test("a research-only resort's own 'not open yet' words give a dated chip for 7 days (Snow Trails); a posted date leads (Caberfae)", async () => {
  const { resortPage } = await import("./page-generation/resort-conditions-page.mjs");
  const tile = (slug, day) => visible(resortPage(slug, undefined, day, null, new Date(`${day}T18:00:00Z`), { resorts: {} }).split('<section id="ski-answer"')[1]).match(/^[\s\S]*?New snow coming/)[0];
  // Dec 26 re-read: Snow Trails set opening day for Dec 27, so its Dec 19 "not open" note was dropped (never carried past its page).
  assert.doesNotMatch(tile("snow-trails", "2026-12-26"), /Not open when|until after Christmas/);
  assert.match(tile("caberfae-peaks", "2026-12-20"), /Not open yet\s+Opens Sat, Dec 26/);
  assert.doesNotMatch(tile("caberfae-peaks", "2026-12-27"), /Not open yet/);
});

test("SC8 stalled cams: Grand Targhee says its cam pictures stopped changing, dated, and drops 14 days after the check", async () => {
  const { resortPage } = await import("./page-generation/resort-conditions-page.mjs");
  const now = new Date("2026-12-30T18:00:00Z");
  const feed = { resorts: { "grand-targhee": { publish: true, status: "No read", read_at: "2026-12-30T17:30:00Z", cams_used: 0, cams_total: 3, cams: [], fields: {} } } };
  const page = visible(resortPage("grand-targhee", undefined, "2026-12-30", feed, now));
  assert.match(page, /Grand Targhee's public cam pictures haven't changed since Dec 9 \(our check, Dec 30\)/);
  assert.match(visible(resortPage("grand-targhee", undefined, "2027-01-13", feed, new Date("2027-01-13T18:00:00Z"))), /our check, Dec 30/, "day 14 still shows");
  assert.doesNotMatch(page, /Once our reads start|No cam read from us yet/);
  const later = visible(resortPage("grand-targhee", undefined, "2027-01-14", null, now));
  assert.doesNotMatch(later, /haven't changed since/, "the check is not renewed by a date passing");
  const noRead = feed.resorts["grand-targhee"];
  assert.doesNotMatch(visible(resortPage("grand-targhee", undefined, "2027-01-14", feed, new Date("2027-01-14T18:00:00Z"))), /haven't changed since/, "past day 14 with a No read feed");
  // A real read at deploy time: the no-JS page shows the JavaScript placeholder, never "we can't read them".
  const real = { resorts: { "grand-targhee": { ...noRead, status: "Looks good", cams_used: 2, fields: { snow_cover: { value: "good", conf: 0.9 } } } } };
  const live = visible(resortPage("grand-targhee", undefined, "2026-12-30", real, now));
  assert.doesNotMatch(live, /haven't changed since/);
  assert.match(live, /Our latest cam read shows here with JavaScript on/);
  // A last clear look: neither the card nor the table says the pictures are stuck.
  const last = { resorts: { "grand-targhee": { ...noRead, last_read: { fields: { snow_cover: { value: "good", conf: 0.9, read_at: "2026-12-30T16:00:00Z" } } } } } };
  assert.doesNotMatch(visible(resortPage("grand-targhee", undefined, "2026-12-30", last, now)), /haven't changed since/);
  // Other resorts never get the line.
  assert.doesNotMatch(visible(resortPage("okemo", undefined, "2026-12-30", feed, now)), /haven't changed since/);
});

test("Kids' tickets never shows only an adult age band (Mount Snow, Wilmot, Dec 27)", () => {
  // A text with numbers its quote lacks is dropped by numbersBacked, so a kid band written with the adult and senior
  // bands vanished and the adult-only line was left under "Kids' tickets".
  for (const slug of researchSlugs()) {
    const ages = usableFacts(researchFor(slug)).filter((f) => f.field === "child_ticket_ages");
    if (!ages.length) continue;
    assert.ok(agesIn(ages[0].text) || /\bfree\b|under|kids?\b|child|junior|youth/i.test(ages[0].text) && !/^adult/i.test(ages[0].text), `${slug}: first kids' ticket line has no kid age: ${ages[0].text}`);
  }
  for (const slug of ["mount-snow", "wilmot", "keystone"]) {
    const ages = usableFacts(researchFor(slug)).filter((f) => f.field === "child_ticket_ages").map((f) => f.text);
    assert.match(ages[0], /^Child lift tickets are ages \d+ to \d+; the page we read lists no ticket for kids under \d+, so check its ticket page\.$/, slug);
  }
});

test("Bear Creek, Boston Mills Brandywine, Jack Frost: kid band first, adult band its own line, under-band step stated (Dec 27 second batch)", () => {
  const ages = usableFacts(researchFor("bear-creek")).filter((f) => f.field === "child_ticket_ages").map((f) => f.text);
  assert.equal(ages[0], "Youth tickets cover ages 6 to 18.");
  for (const slug of ["boston-mills-brandywine", "jack-frost-big-boulder"]) {
    const t = usableFacts(researchFor(slug)).filter((f) => f.field === "child_ticket_ages").map((f) => f.text);
    assert.equal(t[0], "Child lift tickets are ages 5 to 12. Under 5: no ticket listed on the page we read; ask the resort.", slug);
    assert.equal(t[1], "Adult lift tickets are ages 13 to 64.", slug);
  }
  assert.ok(ages.includes("Adult tickets are ages 19 to 60."));
});

test("Mad River Mountain, Northstar, Powderhorn: kid band first, other bands their own lines (Dec 27 third batch)", () => {
  const t = (slug) => usableFacts(researchFor(slug)).filter((f) => f.field === "child_ticket_ages").map((f) => f.text);
  for (const slug of ["mad-river-mountain", "northstar"]) {
    assert.equal(t(slug)[0], "Child lift tickets are ages 5 to 12. Under 5: no ticket listed on the page we read; ask the resort.", slug);
  }
  assert.deepEqual(t("mad-river-mountain").slice(1), ["Adult lift tickets are ages 13 to 64."]);
  assert.deepEqual(t("northstar").slice(1), ["Teen lift tickets are ages 13 to 18.", "Adult lift tickets are ages 19 to 64."]);
  assert.deepEqual(t("powderhorn"), ["Junior day tickets are ages 6 to 12. Under 6: no day ticket listed on the page we read; ask the resort.", "Adult & Teen day tickets are ages 13 to 74."]);
});

test("a Vail-style second age picker is not a lift ticket age band (Dec 26 read)", () => {
  const rec = { slug: "x", name: "X", town: "T", observed_on: "2026-12-26", facts: [{ field: "child_ticket_ages", text: "X lists children ages 0 to 12 as one group.", quote: "Children (Ages 0-12)", url: "https://x.com/", observed_on: "2026-12-26" }] };
  assert.ok(validateResearch(rec).some((e) => /not the lift ticket age picker/.test(e)));
  rec.facts[0] = { ...rec.facts[0], text: "X lists a child ticket age group of ages 5 to 12.", quote: "Child (Ages 5 - 12)" };
  assert.ok(!validateResearch(rec).some((e) => /age picker/.test(e)));
});

test("one Kids' tickets row in the details list when a hand-kept line already covers kids' tickets (Timberline, Dec 27)", async () => {
  const { resortPage } = await import("./page-generation/resort-conditions-page.mjs");
  for (const slug of researchSlugs()) {
    let html;
    try { html = resortPage(slug, undefined, "2026-12-28"); } catch { continue; }
    if (!html) continue;
    assert.ok((html.match(/<dt>Kids&#39; tickets<\/dt>/g) ?? []).length <= 1, `${slug}: two Kids' tickets rows`);
  }
});

test("S0: the lift count the page script draws equals the one in the HTML, for every resort page (research-only included)", async () => {
  const vm = await import("node:vm");
  const { resortPage, clientScript, allResortSlugs, resortData } = await import("./page-generation/resort-conditions-page.mjs");
  const unescape = (v) => v.replaceAll("&quot;", '"').replaceAll("&#39;", "'").replaceAll("&lt;", "<").replaceAll("&gt;", ">").replaceAll("&amp;", "&");
  const now = new Date("2026-12-28T19:00:00Z"), day = "2026-12-28";
  const chip = (html) => visible(html).match(/\b(\d+ of \d+ (?:lifts|trails) open|No (?:lifts|trails) open \(0 of \d+\))/)?.[1] ?? null;
  const data = resortData();
  let compared = 0;
  for (const slug of allResortSlugs(data)) {
    const hand = data.resorts[slug];
    const lifts = typeof hand?.lifts_total === "number" ? [Math.max(1, hand.lifts_total - 1), hand.lifts_total] : [4, 5];
    const status = { resorts: { [slug]: { read_at: "2026-12-28T18:33:15Z", read_et: { date: day, time: "13:33" }, lifts } } };
    const key = hand?.feed_key ?? researchFor(slug)?.feed_key ?? slug;
    const feed = { generated_at: "2026-12-28T18:50:00Z", resorts: { [key]: { publish: true, name: slug, status: "Looks good", line: "Cams read", read_at: "2026-12-28T18:45:00Z", cams_used: 1, cams_total: 1, fields: {}, cams: [{ name: "Cam", read_at: "2026-12-28T18:45:00Z", no_read: null }] } } };
    const html = resortPage(slug, data, day, feed, now, status);
    const want = chip(html);
    if (!want) continue;
    const config = unescape(html.match(/data-cam-read="([^"]+)"/)[1]);
    const card = { outerHTML: "unchanged" }, table = { innerHTML: "" };
    vm.runInNewContext(clientScript(), { document: { hidden: true, querySelector: () => ({ dataset: { camRead: config } }), getElementById: (id) => (id === "ski-answer" ? card : id === "cam-table" ? table : null) },
      fetch: async () => { throw new Error("offline"); }, setInterval: () => 0, addEventListener: () => {},
      Date: class extends Date { constructor(...a) { super(...(a.length ? a : [now.getTime()])); } static now() { return now.getTime(); } }, JSON, Set, Map, Number, String, Object, Error });
    assert.notEqual(card.outerHTML, "unchanged", `${slug}: the script redrew the card`);
    assert.equal(chip(card.outerHTML), want, `${slug}: browser tile matches the HTML`);
    compared++;
  }
  assert.ok(compared >= 60, `compared ${compared} pages`);
});

test("S1a R3: a resort that says it has not opened this season leads with that, quoted and dated; a turning lift wins", () => {
  const data = resortData();
  const quote = "Currently CLOSED for snow sports. Stay tuned for our Opening Day Announcement!";
  const read = { read_at: "2026-12-28T18:32:28.627Z", read_et: { date: "2026-12-28", time: "13:32" }, lifts: [0, 7], trails: [0, 20], season_not_open: quote };
  const now = new Date("2026-12-28T19:00:00Z");
  const html = resortPage("liberty", data, "2026-12-28", null, now, { resorts: { liberty: read } });
  const v = visible(html);
  assert.match(html, /deal-verdict-skip">Not open yet this season/);
  assert.match(v, /Liberty(?: Mountain)?(?:'|&#39;)s page said \u201cCurrently CLOSED for snow sports\. Stay tuned for our Opening Day Announcement!\u201d \(1:32pm ET Dec\s28\)\. Its\s+status page\s+lists 0 of 7 lifts open\./);
  assert.doesNotMatch(v, /No lifts open \(0 of 7\)/);
  const turning = visible(resortPage("liberty", data, "2026-12-28", null, now, { resorts: { liberty: { ...read, lifts: [2, 7], trails: [3, 20] } } }));
  assert.match(turning, /2 of 7 lifts open/);
  assert.doesNotMatch(turning, /Not open yet this season/);
  assert.doesNotMatch(visible(resortPage("liberty", data, "2026-12-28", null, now, { resorts: { liberty: { ...read, season_not_open: undefined } } })), /Not open yet this season/);
  const y = visible(resortPage("liberty", data, "2026-12-29", null, new Date("2026-12-29T14:00:00Z"), { resorts: { liberty: read } }));
  assert.match(y, /Not open yet as of yesterday\s+Liberty(?:'|&#39;)s page said \u201c[^\u201d]+\u201d \(yesterday, 1:32pm ET Dec\s28\)/, "a day-old read says so");
  assert.doesNotMatch(y, /Not open yet this season/);
  const noCount = visible(resortPage("liberty", data, "2026-12-28", null, now, { resorts: { liberty: { ...read, lifts: undefined, trails: undefined } } }));
  assert.doesNotMatch(noCount, /Not open yet/, "no count read: the usual tile, never a season claim from words alone");
  const spring = { ...read, read_at: "2027-03-20T17:32:28.627Z", read_et: { date: "2027-03-20", time: "13:32" } };
  assert.doesNotMatch(visible(resortPage("liberty", data, "2027-03-20", null, new Date("2027-03-20T18:00:00Z"), { resorts: { liberty: spring } })), /Not open yet/, "after January the words may be left over from a season that happened");
});

test("S1c: with no count, the resort's own 'open today' or 'closed today' words lead, quoted and dated; a count wins", () => {
  const data = resortData();
  const read = { read_at: "2026-12-28T18:30:49.556Z", read_et: { date: "2026-12-28", time: "13:30" }, today_words: { state: "open", quote: "Lifts open today at 8 AM." } };
  const now = new Date("2026-12-28T19:00:00Z");
  const html = resortPage("okemo", data, "2026-12-28", null, now, { resorts: { okemo: read } });
  assert.match(html, /deal-verdict-neutral">Open today/);
  assert.match(visible(html), /Okemo(?: Mountain(?: Resort)?)?(?:'|&#39;)s page said \u201cLifts open today at 8 AM\.\u201d \(1:30pm ET Dec\s28\)/);
  assert.doesNotMatch(visible(html), /Check the resort/);
  const y = visible(resortPage("okemo", data, "2026-12-29", null, new Date("2026-12-29T14:00:00Z"), { resorts: { okemo: read } }));
  assert.match(y, /Open yesterday\s+Yesterday \(1:30pm ET Dec\s28\), Okemo(?:'|&#39;)s page said \u201cLifts open today at 8 AM\.\u201d/, "a day-old read says so, date first");
  const closed = resortPage("okemo", data, "2026-12-28", null, now, { resorts: { okemo: { ...read, today_words: { state: "closed", quote: "Okemo Will be Closed to all Guests Today" } } } });
  assert.match(closed, /deal-verdict-skip">Closed today/);
  const w = Object.entries(data.resorts).find(([, x]) => typeof x.lifts_total === "number");
  const counted = visible(resortPage(w[0], data, "2026-12-28", null, now, { resorts: { [w[0]]: { ...read, lifts: [2, w[1].lifts_total] } } }));
  assert.match(counted, new RegExp(`2 of ${w[1].lifts_total} lifts open`));
  assert.doesNotMatch(counted, /Open today/, "a lift count wins over words");
  const old = visible(resortPage("okemo", data, "2026-12-30", null, new Date("2026-12-30T14:00:00Z"), { resorts: { okemo: read } }));
  assert.doesNotMatch(old, /Open (today|yesterday)/, "a read older than yesterday never shows");
  const night = { ...read, read_at: "2026-12-29T01:00:00.000Z", read_et: { date: "2026-12-28", time: "20:00" } };
  assert.doesNotMatch(visible(resortPage("okemo", data, "2026-12-28", null, new Date("2026-12-29T02:00:00Z"), { resorts: { okemo: night } })), /Open (today|yesterday)/, "a read outside lift hours never shows");
});

test("S1c slice 2: posted lift hours answer a no-count tile for the named day only, for 7 days after the read", async () => {
  const { postedHoursToday } = await import("./page-generation/resort-conditions-page.mjs");
  const ph = { url: "https://example.com/hours", quote: "Tue–Sat: 8:30a-9p | Sun: 8:30a-5p", operating_quote: "SKI SEASON IS OPEN", observed_on: "2026-12-29",
    days: [{ from: "2026-12-29", to: "2027-01-02", dow: [2, 3, 4, 5, 6], hours: "8:30am to 9pm" }, { from: "2027-01-03", to: "2027-01-03", dow: [0], hours: "8:30am to 5pm" }] };
  assert.equal(postedHoursToday({ posted_hours: ph }, "2026-12-29").hours, "8:30am to 9pm");
  assert.equal(postedHoursToday({ posted_hours: ph }, "2027-01-03").hours, "8:30am to 5pm");
  assert.equal(postedHoursToday({ posted_hours: ph }, "2027-01-04"), null, "no row for the day");
  assert.equal(postedHoursToday({ posted_hours: ph }, "2026-12-28"), null, "before the read");
  assert.equal(postedHoursToday({ posted_hours: { ...ph, days: [{ from: "2026-12-29", to: "2027-01-30", hours: "9am to 4pm" }] } }, "2027-01-06"), null, "older than 7 days");
  assert.equal(postedHoursToday({ posted_hours: { ...ph, days: [{ from: "2026-12-29", to: "2027-01-02", dow: [6], hours: "9am to 4pm" }] } }, "2026-12-30"), null, "weekday must match");
  assert.deepEqual(validateResearch({ ...rec([]), posted_hours: ph }), []);
  assert.ok(validateResearch({ ...rec([]), posted_hours: { ...ph, quote: "" } }).some((x) => /posted_hours/.test(x)));
  assert.ok(validateResearch({ ...rec([]), posted_hours: { ...ph, operating_quote: "" } }).some((x) => /posted_hours/.test(x)), "needs the resort's own words that it is running");
  assert.ok(validateResearch({ ...rec([]), posted_hours: { ...ph, days: [{ from: "2026-12-29", to: "2026-12-30", hours: "open daily" }] } }).some((x) => /bad day row/.test(x)));
  // Every research file with posted hours: on its read day with no count, the tile leads with that day's schedule,
  // labelled as a schedule; with no row for the day it still says "Check the resort".
  for (const slug of researchSlugs().filter((s) => researchFor(s).posted_hours && researchOnlySlugs().includes(s))) {
    const h = researchFor(slug).posted_hours;
    const day = h.days.map((d) => d.from).find((d) => d >= h.observed_on) ?? h.observed_on;
    const want = postedHoursToday({ posted_hours: h }, day);
    const tile = visible(resortPage(slug, undefined, day, null, new Date(`${day}T17:00:00Z`), { resorts: {} })).match(/Is it open today\?\s+([\s\S]{0,300})/)?.[1] ?? "";
    assert.ok(want, `${slug}: no posted row for ${day}`);
    assert.match(tile, new RegExp(`^Lift hours posted for today: ${want.hours}\\s+From [\\s\\S]*a schedule, not a live check\\.`), slug);
    const late = visible(resortPage(slug, undefined, "2027-12-01", null, new Date("2027-12-01T17:00:00Z"), { resorts: {} }));
    assert.doesNotMatch(late, /Lift hours posted for today/, slug);
  }
});

test("R4 (D84): with no kid price, an every-day free age headlines the Kid ticket tile; dated, stay, pass and grade offers never do", async () => {
  const { everydayFreeAge, resortPage } = await import("./page-generation/resort-conditions-page.mjs");
  assert.equal(everydayFreeAge("Children 5 and under ski free with a ticketed adult, one child per ticketed adult."), "5 and under");
  assert.equal(everydayFreeAge("Bromley says kids ages five and under ski free."), "5 and under");
  assert.equal(everydayFreeAge("Kids 6 and younger always ski free, but they need a lift ticket."), "6 and under");
  assert.equal(everydayFreeAge("Kids under 4 (and seniors over 80) ski free."), "kids under 4");
  for (const t of ["Kids Ski Free Week: skiers and riders 17 and under ski free March 22 to 28, 2027.", "Kids ski free with ages 12 and under: one free kid's season pass with each adult season pass.",
    "Book 2 to 5 nights: one free child ticket per adult ticket for kids 12 and under.", "Every 4th grader can ski free with the 4th Grade Passport.", "Summit's ticket picker lists a Child category for ages 0-6.",
    "Child lift tickets are ages 5 to 12.", "Kids 6 and under ski free with a kids lesson."]) assert.equal(everydayFreeAge(t), null, t);
  const tileOf = (slug) => visible(resortPage(slug, undefined, "2026-12-30")).match(/Kid ticket\s+([\s\S]{0,200})/)?.[1] ?? "";
  assert.match(tileOf("wisp"), /^Free for 5 and under\s+Children 5 and under ski free with a ticketed adult/);
  assert.equal(tileOf("afton-alps"), "", "ages only, no price: no tile");
});
