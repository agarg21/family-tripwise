import test from "node:test";
import assert from "node:assert/strict";
import {readFileSync} from "node:fs";
import {orlandoActivityPage,writeOrlandoActivityPage,familyAdmission} from "./page-generation/orlando-activity-page.mjs";
import {activityPath,activities,sources,checkedOn,sourceCheckedOn,orlandoActivityMaintenance,seaLifeTicket,admissionTariffs} from "./page-generation/orlando-activity-data.mjs";
import { expectedSitemapCount } from "./sitemap-inventory.mjs";
const read=p=>readFileSync(new URL('../'+p,import.meta.url),'utf8');
test("generated Orlando hub is exact, one new canonical and reachable",()=>{
  const html=orlandoActivityPage();assert.equal(read('site/'+activityPath),html);
  assert.equal((html.match(/rel="canonical"/g)||[]).length,1);
  assert.match(html,new RegExp(`https://familytripwise.com/${activityPath}`));
  assert.equal((read('site/sitemap.xml').match(/<loc>/g)||[]).length,expectedSitemapCount());
  assert.equal(read('site/sitemap.xml').split(`https://familytripwise.com/${activityPath}`).length-1,1);
  assert.ok(read('site/index.html').includes(activityPath));
  const out=new Map();writeOrlandoActivityPage((p,s)=>out.set(p,s));assert.equal(out.size,3);assert.equal(out.get(activityPath),html);
});
test("all seven choices retain exact sources and native detail targets",()=>{
  const html=orlandoActivityPage();assert.equal(activities.length,7);assert.equal(new Set(activities.map(r=>r.id)).size,7);
  for(const r of activities){assert.ok(html.includes(`id="${r.id}"`));assert.ok(html.includes(`href="#${r.id}"`));assert.ok(r.sourceIds.every(s=>sources[s]));for(const s of r.sourceIds)assert.ok(html.includes(sources[s]));}
  assert.equal((html.match(/role="region"/g)||[]).length,3);assert.equal((html.match(/tabindex="0"/g)||[]).length,3);
  assert.doesNotMatch(html,/download|\.csv|<script src=/);
  const external=[...html.matchAll(/<script[^>]*\ssrc="([^"]+)"/g)].map(m=>m[1]);assert.deepEqual(external,["../shared/orlando-admission-form.mjs"]);
});
test("admission arithmetic retains ages, units, online versus onsite and tax unknowns",()=>{
  const [osc,c,sea,m,l,g]=activities;
  assert.equal(osc.budget,2*29+2*22);assert.match(osc.age,/13-17/);
  assert.equal(c.budget,4*30.99);assert.match(c.price,/plus tax/);
  assert.equal(m.budget,2*8+3);assert.equal(l.budget,2*15+10);assert.equal(Math.round(g.budget*100),2*3699+2*2699);
  assert.equal(sea.budget,null);assert.equal(activities[6].budget,null);
  assert.match(orlandoActivityPage(),/children 3\/10/);assert.match(orlandoActivityPage(),/Not dated availability or complete day costs/);
});
test("split-day suggestions never become completion or return guarantees",()=>{
  const [osc,c,sea]=activities;assert.equal(osc.returnRule,null);assert.equal(sea.returnRule,null);
  assert.match(c.returnRule,/before exit/);assert.deepEqual(c.duration,[180,240]);assert.deepEqual(sea.duration,[120,180]);
  const html=orlandoActivityPage();assert.match(html,/Shorter than its 3-4 hour suggestion/);assert.match(html,/At the lower end of its 2-3 hour suggestion/);
  assert.match(html,/not automatically practical/);assert.match(html,/normally closes except OCPS breaks/);
});
test("closures and source conflicts remain visible without importing stale holiday or parking facts",()=>{
  const html=orlandoActivityPage();assert.match(html,/temporarily closed/);assert.match(html,/November 18 through January 3 the gardens close at 4 pm/);
  assert.match(html,/holiday list still shows 2021-22 dates/);assert.doesNotMatch(html,/Dec(ember)? 7(, 2026)?\b(?! *[-–])/);assert.match(html,/hours differ/);
  assert.doesNotMatch(html,/November 25|January 1, 2022|garage for a \$5/);
});
test("table precedes six visible persona defaults and independent review signals stay limited",()=>{
  const html=orlandoActivityPage(),routes=html.split('<div class="routes">')[1].split('</div>')[0];assert.equal((routes.match(/<p>/g)||[]).length,6);
  assert.ok(html.indexOf('Compare Non-Park Choices')<html.indexOf('Start With Your Day'));
  for(const id of ['park-day','split-day','science-center','mennello','lake-eola','base-check'])assert.ok(html.includes(`href="#${id}"`));
  assert.match(html,/never Family Tripwise reviews/);assert.match(html,/We show no review sample/);assert.doesNotMatch(html,/tripadvisor\.com|Positive-selection bias|Review source/);
  const m=orlandoActivityMaintenance('2026-11-09');assert.deepEqual(m.reviews,[]);assert.equal(m.retired_reviews.retired_on,'2026-11-09');assert.equal(m.retired_reviews.retrieved_on,'2026-10-13');
});
test("maintenance is dated and fails closed on missing calendar input",()=>{
  const r=orlandoActivityMaintenance('2026-12-04');assert.equal(r.automatic_fact_renewal,false);assert.equal(r.official.length,15);assert.equal(r.unknowns.length,2);
  const rateIds=['oscRates','crayola','mennello','leu','gator'],general=r.official.filter(s=>!rateIds.includes(s.id));
  assert.equal(general.length,10);assert.ok(general.filter(s=>s.id!=='springs').every(s=>s.checked_on===checkedOn&&s.freshness.state==='within-review-interval'));
  assert.equal(checkedOn,'2026-12-04');assert.deepEqual(sourceCheckedOn,{springs:'2026-11-06',mennello:'2026-12-11',leu:'2026-12-11'});
  const springs=r.official.find(s=>s.id==='springs');assert.equal(springs.checked_on,'2026-11-06');assert.equal(orlandoActivityMaintenance('2026-11-21').official.find(s=>s.id==='springs').freshness.state,'review-due');
  assert.ok(r.official.filter(s=>rateIds.includes(s.id)).every(s=>s.checked_on===(['mennello','leu'].includes(s.id)?'2026-12-11':'2026-12-04')));
  assert.ok(orlandoActivityMaintenance('2026-12-17').official.filter(s=>s.id!=='springs').every(s=>s.freshness.state==='within-review-interval'));
  assert.ok(orlandoActivityMaintenance('2026-12-19').official.filter(s=>!['mennello','leu'].includes(s.id)).every(s=>s.freshness.state==='review-due'));
  assert.ok(orlandoActivityMaintenance('2026-12-26').official.every(s=>s.freshness.state==='review-due'));
  assert.ok(orlandoActivityMaintenance('2026-10-01').official.every(s=>s.freshness.state==='future-date-review'));
  assert.throws(()=>orlandoActivityMaintenance('bad'));
});
test("rendering is deterministic and does not mutate maintained data",()=>{
  const before=JSON.stringify({activities,sources});assert.equal(orlandoActivityPage(),orlandoActivityPage());assert.equal(JSON.stringify({activities,sources}),before);
});
test("SEA LIFE adult promotion never becomes standalone or dated family admission",()=>{
  const r=seaLifeTicket,html=orlandoActivityPage();
  assert.equal(r.currency,'USD');assert.equal(r.adult_from,29);assert.equal(r.checked_on,'2026-10-13');
  for(const key of ['child_price','selected_visit_date','exact_family_total','tax_fee_inclusion'])assert.equal(r[key],null);
  assert.equal(activities.find(a=>a.id==='sea-life').budget,null);
  assert.match(html,/Family total unknown\. Advertised SEA LIFE \+ Orlando Eye FREE from \$29\/adult, not standalone admission/);
  assert.match(html,/Child\/date\/tax\/fee basis unconfirmed/);assert.match(html,/do not multiply it into a family total/);
  assert.doesNotMatch(html.replace(/<script[\s\S]*?<\/script>/g,""),/USD|\$116|\$194|Eye is (?:open|closed)|guaranteed free/);
  assert.ok(html.includes(r.url));assert.ok(html.includes(r.hours_url));
});
test("Eye notices retain named product conflict and separate promotion freshness",()=>{
  const html=orlandoActivityPage(),r=orlandoActivityMaintenance('2026-12-08');
  assert.match(html,/separate Ultimate Florida Ticket/);assert.match(html,/maintenance notice/);assert.doesNotMatch(html,/October 12\/13/);
  assert.match(html,/inspected on October 13, 2026/);assert.match(html,/does not confirm operation on your chosen date/);assert.match(html,/not a selected-date quote/);
  assert.equal(r.ticket_promotion.freshness.state,'review-due');
  assert.equal(r.official.length,15);assert.ok(r.official.filter(s=>s.checked_on==='2026-12-04').every(s=>s.freshness.state==='within-review-interval'));
  assert.equal(r.unknowns.find(a=>a.id==='sea-life').exact_family_cost,null);
});

test("Q02b: per-fact dates, Spanish rate source and no-JS pointer",()=>{
  const html=orlandoActivityPage();
  assert.match(html,/Standard admission rates for the five priced outings observed December 4, 2026 on official pages\. Other rules, hours and visit details checked December 4, 2026/);
  assert.match(html,/standard rates observed December 4, 2026\./);assert.doesNotMatch(html,/October 13 published rates|Rules and published rates checked/);
  assert.match(html,/<a href="https:\/\/www\.osc\.org\/es\/visita\/">Science Center admission rates \(official Spanish-language visit page\)<\/a>/);
  // Other facts take the oldest non-rate source date (all re-read 2026-12-04); Mennello/Leu are one page each.
  for(const [id,other] of [["science-center","2026-12-04"],["crayola","2026-12-04"],["gatorland","2026-12-04"]])
    assert.match(html,new RegExp(`<article id="${id}">[\\s\\S]*?Admission rates observed 2026-12-04; other published facts inspected ${other}`),id);
  const section=id=>html.split(`<article id="${id}">`)[1].split("</article>")[0];
  assert.match(section("mennello"),/Admission rates observed 2026-12-11; other published facts inspected 2026-12-11/);
  assert.match(section("leu"),/Admission rates, seasonal hours and Leu House Museum status observed 2026-12-11; other published facts inspected 2026-12-11/);
  assert.match(html,/next free day Jan 4/);assert.doesNotMatch(html,/free day Dec(ember)? 7\b/);
  for(const id of ["sea-life","lake-eola"])
    assert.doesNotMatch(html.split(`<article id="${id}">`)[1].split("</article>")[0],/Admission rates observed/,id);
  assert.match(html,/<noscript><p>This calculator needs JavaScript\. Without it, use the <a href="#compare">comparison table above<\/a>/);
  const tariff=admissionTariffs.find(t=>t.id==="science-center");assert.equal(tariff.sourceUrl,"https://www.osc.org/es/visita/");assert.equal(tariff.checkedOn,"2026-12-04");
  const r=orlandoActivityMaintenance("2026-10-28");
  assert.equal(r.official.find(s=>s.id==="oscRates").checked_on,"2026-12-04");assert.equal(r.official.find(s=>s.id==="sea").checked_on,"2026-12-04");
});

test("family figures derive from the tariff record and stay priced for the stated party",()=>{
  const html=orlandoActivityPage();
  const want={"science-center":[10200,"2 × $29 + 2 × $22"],crayola:[12396,"4 × $30.99"],mennello:[1900,"2 × $8 + $3"],leu:[4000,"2 × $15 + $10"],gatorland:[12796,"2 × $36.99 + 2 × $26.99"]};
  for(const [id,[cents,sum]] of Object.entries(want)){const f=familyAdmission(id);assert.equal(f.cents,cents,id);assert.equal(f.sum,sum,id);assert.ok(html.includes(f.about),id);assert.ok(html.includes(sum),id);
    assert.equal(familyAdmission(id,[18,18,3,7]).cents,cents,`${id} older child 7`);assert.equal(familyAdmission(id,[18,18,3,12]).cents,cents,`${id} older child 12`);}
  assert.doesNotMatch(html,/href="\.\.\/deals\/[a-z]/);
});

test("details text and sort budget agree with the tariff record",()=>{
  for(const r of activities.filter(a=>a.budget!==null))assert.equal(Math.round(r.budget*100),familyAdmission(r.id).cents,r.id);
  const money=c=>"$"+(c%100?(c/100).toFixed(2):c/100),html=orlandoActivityPage();
  for(const r of activities.filter(a=>a.budget!==null))assert.ok(html.includes(`Example ${money(familyAdmission(r.id).cents)}`),r.id);
  assert.match(html,/Estimates for two adults and kids 3 and 10, one visit, from standard rates observed December 4, 2026/);
});
