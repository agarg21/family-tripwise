import test from "node:test";
import { stripSiteChrome } from "./page-generation/site-chrome.mjs";
import assert from "node:assert/strict";
import {readFileSync} from "node:fs";
import {bostonPath,bostonPack,bostonPrices,bostonWithdrawnPrices,bostonBaseCsv,bostonCsvFor,bostonWeekend,bostonRooms,bostonCsv,bostonExcluded,bostonFamilyHotelPage,bostonBreakfastUpgrade,bostonBreakfastBudgetBasis} from "./page-generation/boston-family-hotels-page.mjs";

// Q17b (OWNER D9/O2, 2026-10-31): the October 1 and 3 samples were for a November 8-13, 2026 stay that cannot be
// re-observed, so they are withdrawn; Park Plaza shows a labelled January 2027 Google Hotels listing instead.
test("overview shows dated family-of-4 listings for all four hotels and no withdrawn plan samples",()=>{
 const html=bostonFamilyHotelPage("2026-12-17");
 for(const room of bostonRooms){
  const row=html.match(new RegExp(`<tr data-room="${room.id}"[^>]*>(.*?)</tr>`))[1];
  assert.doesNotMatch(row,/USD \d/);
  assert.match(row,/Fri–Sun, Jan 22–24, 2027/,room.id);
  assert.match(row,/Family of 5: /,room.id);
 }
 assert.match(html,/Family of 4 is 2 adults|family of 4 is 2 adults and kids 5 and 8/);
 assert.doesNotMatch(html,/<strong><p>/);
});

test("rate-plan task stays dated proxy evidence; its samples are no longer rendered",()=>{
 const task=JSON.parse(read("docs/research/boston-public-rate-plan-task-2026-10-09.json"));
 assert.equal(task.action,"FT-IMP-080");assert.equal(task.evidence_class,"PAGE_ONLY_PROXY_TASK_WITH_REUSED_BOOKING_CHECK");
 assert.deepEqual(task.source_observed_on,bostonWithdrawnPrices.map(record=>record.checked_on));
 const html=bostonFamilyHotelPage("2026-10-31");
 assert.doesNotMatch(html,/372\.10|444\.84|528\.68|781\.00|1,860\.50|2,224\.20|2,643\.40|November 8-13, five nights|Older observation 2026-10-0/);
 // The site footer's "Cheapest time to go" guide links (G26) are navigation, not a price claim on this page.
 assert.doesNotMatch(html.replace(/<footer[\s\S]*<\/footer>/,""),/cheapest|live quote|all-in|fits.*budget/i);
});
import {validateRoomPack} from "./family-room-task.mjs";
import {readableComparisonCsv,labelOlderStaySamples,roomComparisonCsv} from "./family-room-comparison.mjs";
import { readableText } from "./page-generation/readable-text.mjs";
const read=p=>readFileSync(new URL(`../${p}`,import.meta.url),"utf8");
test("Boston exact category and CSV generation share maintained records",()=>{
 assert.deepEqual(validateRoomPack(bostonPack),[]);assert.equal(bostonRooms.length,4);assert.equal(bostonExcluded.length,3);
 assert.equal(read(`site/${bostonPath}`),bostonFamilyHotelPage());assert.equal(read("site/downloads/boston-family-hotels.csv"),bostonCsv);
 assert.equal(bostonBaseCsv,readableComparisonCsv(labelOlderStaySamples(roomComparisonCsv(bostonPack,bostonPack.scenario,"2026-10-09",bostonPrices))));assert.equal(bostonCsv.trim().split("\n").length,5);
 assert.match(bostonCsvFor("2026-12-17"),/"231","2027-01-22 to 2027-01-24","2026-12-17","Estimate from Google Hotels listings/);
 assert.doesNotMatch(bostonCsvFor("2027-01-15"),/"239"/);assert.match(bostonCsvFor("2027-01-15"),/sample dropped 7 days before its stay/);
 assert.deepEqual(bostonExcluded.map(r=>r.configurations[0].maximum),[4,3,4]);
});
test("Boston normalization preserves original amounts in the withdrawn record, which the page no longer renders",()=>{
 const old=JSON.parse(read("docs/research/boston-park-plaza-price-observation-2026-10-01.json"))[0];const normalized=bostonWithdrawnPrices[1];
 for(const key of ["rates","party","category","arrival","departure","checked_on","fee_basis","deposit_basis"])assert.deepEqual(normalized[key],old[key]);
 assert.equal(normalized.schema_version,5);assert.equal(normalized.engine_party.child_age_from,null);assert.equal(normalized.engine_party.child_age_to,null);assert.equal(normalized.engine_party.child_ages,null);assert.equal(normalized.requested_individual_ages_confirmed,false);
 assert.deepEqual(bostonPrices,[]);assert.ok(bostonRooms.every(r=>r.price.observed_on===null&&!r.price.rates));
 const html=bostonFamilyHotelPage("2026-10-31");
 for(const record of bostonWithdrawnPrices)for(const rate of record.rates)assert.ok(!html.includes(`USD ${rate.stay_amount.toFixed(2)}`),rate.plan);
});
test("Boston page retains all price, kitchen, bedding, exclusions and trust limits",()=>{
 const html=bostonFamilyHotelPage("2026-12-17");assert.match(bostonFamilyHotelPage("2027-01-15"),/No current price/);for(const text of ["not a best-hotel ranking", "Budget gap", "Not a quote", "not One Dalton", "table seats four", "Family Suite", "not exported as candidates", "King Studio", "not a reservation", "were removed October 31", "1-night search under the hotel", "CC BY 2.0", "2019", "no more than 2 adults and 4 children"])assert.ok(html.includes(text),text);
 assert.match(html,/id="kitchen-only"/);assert.match(html,/role="status" aria-live="polite"/);assert.match(html,/tabindex="0" role="region" aria-label="Room comparison"/);assert.match(html,/washington-dc-comparison.js/);assert.doesNotMatch(html,/AggregateRating|"@type":"Offer"|noindex/);
});
test("Boston has one canonical job and maintained discovery without removing previous URLs",()=>{
 const url=`https://familytripwise.com/${bostonPath}`,html=bostonFamilyHotelPage();assert.equal((html.match(/<h1>/g)||[]).length,1);assert.ok(html.includes(`<link rel="canonical" href="${url}">`));assert.equal(read("site/sitemap.xml").split(`<loc>${url}</loc>`).length-1,1);assert.ok(stripSiteChrome(read("site/index.html")).includes(bostonPath));assert.ok(read("site/about.html").includes("Boston"));
 const schema=JSON.parse(html.match(/<script type="application\/ld\+json">(.*?)<\/script>/)[1]);assert.equal(schema["@type"],"WebPage");assert.equal(schema.url,url);
});
test("Boston refresh registry uses maintained exact sources and original dates",()=>{
 const watch=JSON.parse(read("ops/evidence-watch.json")).records.filter(r=>r.page_url.endsWith(bostonPath)&&!["boston-museum-admission-return","boston-park-plaza-gym-fee"].includes(r.id));
 assert.equal(watch.length,4);assert.deepEqual(watch.map(r=>r.verified_on),["2026-10-01","2026-10-03","2026-10-01","2026-10-09"]);
 const sources=Object.values(bostonPack.sources).map(s=>s.url);
 for(const record of watch)for(const url of record.source_urls)assert.ok(sources.includes(url),url);
 assert.ok(JSON.parse(read("ops/gsc-monitor.json")).urls?.includes(`https://familytripwise.com/${bostonPath}`) || read("ops/gsc-monitor.json").includes(`https://familytripwise.com/${bostonPath}`));
});

test("Park Plaza gym benefit retains18plus age boundary and separate source clock without renewing prices",()=>{
 const html=bostonFamilyHotelPage(),note=html.match(/<p id="park-plaza-gym-policy"[^>]*>(.*?)<\/p>/)[1];
 for(const text of ["USD 35", "18 and over", "first-visit waiver", "Ages 4, 8, 12", "outside that access band", "fee exemption or deduction", "Google listing prices may not include it", "inspected October 10, 2026", "check current terms before booking", "Actual service"]){assert.ok(note.includes(text),text);}
 assert.doesNotMatch(note,/free for|fee waived|rollaway.*USD|guaranteed/i);
 assert.match(html,/id="park-plaza-gym-policy"[^>]*scroll-margin-top:128px/);
 const watch=JSON.parse(read("ops/evidence-watch.json")).records.find(r=>r.id==="boston-park-plaza-gym-fee");
 assert.equal(watch.verified_on,"2026-10-10");assert.equal(watch.interval_days,30);
 assert.equal(watch.evidence_path,"docs/research/boston-park-plaza-fifth-bed-2026-10-10.json");
 assert.ok(watch.source_urls.every(url=>note.includes(url)));
});

test("museum admission component is source-dated, keyboard-readable and never a checkout or reentry promise",()=>{
 const html=bostonFamilyHotelPage(),section=html.match(/<div id="museum-budget" class="dc-room">([\s\S]*?)<\/div>\n<p>Two selected/)[1];
 for(const text of ["USD 24.00","USD 120.00 admission component","USD 4.00 per transaction","Not a final checkout total","do not add it again","Tax inclusion is unknown","TJX $1 Sunday Afternoon","does not establish exit and re-entry","cannot be applied after purchase","inspected October 9","check current admission before buying","not checked again"]){assert.ok(section.includes(text),text);}
 assert.match(section,/tabindex="0" role="region" aria-label="Museum admission budget"/);
 assert.match(section,/cg=TT&amp;c=TT/);assert.doesNotMatch(section,/USD 124|"@type":"Offer"|guaranteed|per night/);
 const watch=JSON.parse(read("ops/evidence-watch.json")).records.find(r=>r.id==="boston-museum-admission-return");
 assert.equal(watch.verified_on,"2026-10-09");assert.equal(watch.interval_days,14);
 assert.equal(watch.evidence_path,"docs/research/boston-museum-return-policy-2026-10-09.json");
 assert.ok(watch.source_urls.every(url=>section.includes(url.replaceAll('&','&amp;'))));
});

test("Boston breakfast premium uses stay-total cents, not rounded nightly subtraction",()=>{
 const b=bostonBreakfastUpgrade();assert.equal(b.stay_increment,419.22);assert.equal(b.nightly_equivalent,83.84);
 assert.equal(bostonBreakfastBudgetBasis().upgrade_cents,41922);
 assert.notEqual(b.stay_increment,(528.68-444.84)*5);
 assert.equal(b.observation.checked_on,"2026-10-01");assert.equal(b.observation.requested_individual_ages_confirmed,false);
 assert.equal(b.included_adults,2);assert.deepEqual(b.included_child_ages,[4]);assert.deepEqual(b.uncovered_child_ages,[8,12]);
 assert.deepEqual(b.plans.map(p=>p.plan),["Flexible Rate","Breakfast Included"]);
 assert.equal(b.plans[0].cancellation,b.plans[1].cancellation);
});
test("breakfast join rejects wrong source, party, dates, member, duplicate and cancellation basis without mutation",()=>{
 const saved=structuredClone(bostonWithdrawnPrices);
 for(const mutate of [p=>p[1].checked_on="2026-10-09",p=>p[1].party.child_ages=[4,8,13],p=>p[1].arrival="2026-11-09",p=>p[1].currency="GBP",p=>p[1].rates[2].eligibility="member",p=>p[1].rates.push({...p[1].rates[2]}),p=>p[1].rates[2].cancellation="Different",p=>p.push({...p[1]}),p=>p[1].rates[2].meals="Breakfast for registered adults only",p=>p[1].rates[1].meals="Breakfast included for everyone",p=>{p[1].rates[1].cancellation=p[1].rates[2].cancellation="Free cancellation November1";},p=>p[1].fee_basis="Taxes and destination fee excluded",p=>p[1].deposit_basis="Nonrefundable payment in advance",p=>p[1].engine_party.individual_ages_entered=true]){
  const invalid=structuredClone(bostonWithdrawnPrices);mutate(invalid);assert.throws(()=>bostonBreakfastUpgrade(invalid));
 }
 bostonBreakfastUpgrade();assert.deepEqual(bostonWithdrawnPrices,saved);
});
test("withdrawn breakfast upgrade is not rendered; the menu block keeps its kitchen-filter owner",()=>{
 const html=bostonFamilyHotelPage("2026-10-31");
 assert.doesNotMatch(html,/USD 419\.22|USD 83\.84|id="breakfast-upgrade"|aria-label="Park Plaza breakfast upgrade"/);
 assert.match(html,/<div id="park-plaza-breakfast" data-room="boston-park-plaza-deluxe-double" data-kitchen="not-established" class="dc-room">/);
 assert.match(html,/children 5 and under, so not ages 8 and 12/);
});

test("Q09c Boston readability: dated amounts shown once; provenance sits in collapsed How we checked blocks", () => {
  const html = bostonFamilyHotelPage();
  const visible = html.replace(/<script[\s\S]*?<\/script>/g, "").replace(/<details[\s\S]*?<\/details>/g, "").replace(/<[^>]+>/g, " ");
  const counts = {};
  for (const amount of visible.match(/USD \d[\d,]*\.\d\d/g)) counts[amount] = (counts[amount] || 0) + 1;
  for (const [amount, count] of Object.entries(counts)) assert.equal(count, 1, amount);
  const articles = html.match(/<article id="[^"]+" class="dc-room"[\s\S]*?<\/article>/g);
  assert.equal(articles.length, 4);
  for (const article of articles) {
    assert.equal((article.match(/<details class="how-checked"><summary>How we checked<\/summary>/g) || []).length, 1);
    assert.match(article.match(/<details class="how-checked">[\s\S]*?<\/details>/)[0], /Official category source<\/a> &middot; facts checked \d{4}-\d\d-\d\d\./);
    assert.doesNotMatch(article.replace(/<details[\s\S]*?<\/details>/g, ""), /Official category source|Dated booking-check source|Approx\. nightly/);
  }
  assert.match(html, /<section id="methodology"><h2>How we checked this page<\/h2><details class="how-checked"><summary>Evidence types, sources and download basis<\/summary>/);
});
