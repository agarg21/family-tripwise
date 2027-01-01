import test from "node:test";
import assert from "node:assert/strict";
import {readFileSync} from "node:fs";
import {orlandoActivityPage,writeOrlandoActivityPage,familyAdmission,legoGlance} from "./page-generation/orlando-activity-page.mjs";
import {outingRows} from "./page-generation/orlando-activity-page.mjs";
import {moreOutings,parkDays,parkDaysOn,activityPath,activities,sources,checkedOn,sourceCheckedOn,orlandoActivityMaintenance,seaLifeTicket,admissionTariffs} from "./page-generation/orlando-activity-data.mjs";
import { COMPETITOR_GUIDES } from "./page-generation/competitor-guides.mjs";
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
const text=html=>html.replace(/<(script|style)[\s\S]*?<\/\1>/g,"");
test("twelve outings: each row opens a detail with dated sources",()=>{
  const html=orlandoActivityPage();assert.equal(activities.length,7);assert.equal(moreOutings.length,5);assert.equal(outingRows.length,12);
  assert.deepEqual(outingRows.map(r=>r.id).sort(),[...activities,...moreOutings].map(r=>r.id).sort());
  for(const r of outingRows){assert.equal(html.split(`id="${r.id}"`).length,2,r.id);assert.ok(html.includes(`href="#${r.id}"`));}
  for(const r of activities)for(const s of r.sourceIds)assert.ok(sources[s]&&html.includes(sources[s]),s);
  for(const r of moreOutings){assert.ok(r.sources.length);for(const [label,url,on] of r.sources){assert.match(url,/^https:/);assert.match(on,/^2026-\d\d-\d\d$/);assert.ok(html.includes(`<a href="${url}">${label}</a>`));}}
  assert.equal((html.match(/role="region"/g)||[]).length,4);assert.equal((html.match(/tabindex="0"/g)||[]).length,4);
  const external=[...html.matchAll(/<script(?![^>]*data-site-analytics)[^>]*\ssrc="([^"]+)"/g)].map(m=>m[1]);assert.deepEqual(external,["../shared/orlando-admission-form.mjs"]);
});
test("rows run cheapest first and their sums match the posted unit prices",()=>{
  const low=c=>{const m=c.match(/\$([\d,.]+)/);return m?Number(m[1].replace(",","")):0;};
  const costs=outingRows.map(r=>low(r.cost));assert.deepEqual(costs,[...costs].sort((a,b)=>a-b));
  const cost=id=>outingRows.find(r=>r.id===id).cost.replaceAll(" "," "),ticket=id=>moreOutings.find(r=>r.id===id).tickets;
  assert.equal(2*20+2*10,60);assert.match(ticket("boat-tour"),/\$20 adult, \$10 ages 2-11, tax included/);assert.equal(cost("boat-tour"),"≈ $60");
  assert.equal(2*77+2*67+15,303);assert.match(ticket("kennedy"),/\$77 ages 12 and up, \$67 ages 3-11\. Example \$288, plus \$15/);assert.equal(cost("kennedy"),"≈ $303 with parking");
  assert.deepEqual([4*34,4*41],[136,164]);assert.equal(cost("airboat"),"≈ $136-$164");
  assert.deepEqual([Math.round(2*59.95+19.95),Math.round(4*59.95)],[140,240]);assert.match(cost("fun-spot"),/\$140-\$240 plus tax/);
  assert.equal((familyAdmission("leu").cents+familyAdmission("science-center").cents)/100+60,202);assert.match(orlandoActivityPage(),/Three easy days, ≈ \$202 in tickets/);
});
test("priced venues come from the tariff record for the stated party",()=>{
  const html=orlandoActivityPage();
  const want={"science-center":[10200,"2 × $29 + 2 × $22"],crayola:[12396,"4 × $30.99"],mennello:[1900,"2 × $8 + $3"],leu:[4000,"2 × $15 + $10"],gatorland:[12796,"2 × $36.99 + 2 × $26.99"]};
  for(const [id,[cents,sum]] of Object.entries(want)){const f=familyAdmission(id),r=activities.find(a=>a.id===id);assert.equal(f.cents,cents,id);assert.equal(f.sum,sum,id);assert.equal(Math.round(r.budget*100),cents,id);
    assert.ok(html.includes(f.about),id);assert.ok(html.includes(sum),id);assert.ok(r.tickets.includes(`Example $${cents%100?(cents/100).toFixed(2):cents/100}`),id);}
  assert.equal(activities.find(a=>a.id==="sea-life").budget,null);assert.equal(activities.find(a=>a.id==="lake-eola").budget,null);
  assert.doesNotMatch(html,/href="\.\.\/deals\/[a-z]/);
});
test("tax and fee unknowns stay on every priced venue",()=>{
  for(const id of ["science-center","mennello","leu"])assert.match(activities.find(a=>a.id===id).tickets,/[Tt]ax or fees not stated/,id);
  for(const id of ["crayola","gatorland"])assert.match(activities.find(a=>a.id===id).tickets,/plus tax/,id);
  for(const id of ["airboat","kennedy"])assert.match(moreOutings.find(a=>a.id===id).tickets,/tax/,id);
});
test("theme park floors are dated, sourced and name the third party for Disney",()=>{
  const html=orlandoActivityPage();
  assert.deepEqual([4*69,Math.round(4*69.99),3*129+114,3*229+224,4*297,Math.round(4*139.99),Math.round(4*124.99),4*478,Math.round(4*599.99)],[276,280,501,911,1188,560,500,1912,2400]);
  for(const p of parkDays){const host=new URL(p.url).hostname.replace(/^www\./,"");if(COMPETITOR_GUIDES[host])assert.match(html,new RegExp(`source-named">[^<]*\\(${COMPETITOR_GUIDES[host]}\\)|source-named">[^<]*${COMPETITOR_GUIDES[host]}`),host);else assert.ok(html.includes(p.url),p.url);assert.match(p.read,/^(2026-12|2027-01)-/);}
  assert.match(html,/Reported by GoParkDay on Nov 17, not read from Disney/);assert.match(html,/one day: 4 × \$124\.99/);assert.match(html,/Epic Universe starts at ≈ \$560 for 4 \(4 × \$139\.99\)/);assert.match(html,/≈ \$1,912 for 4 over Christmas 2026, per Thrill Data/);assert.doesNotMatch(html,/not yet on public sale/);assert.match(html,/\$501 at Disney \(GoParkDay, Nov 17\)/);assert.match(html,/Your date may cost more/);
});
test("leave-and-return answers never become guarantees",()=>{
  const [osc,c,sea]=activities;assert.equal(osc.returnRule,null);assert.equal(sea.returnRule,null);assert.match(c.returnRule,/hand stamp before you leave/);
  const html=orlandoActivityPage();assert.equal(html.split("Not stated on the pages we read. Ask first.").length,3);assert.match(html,/Not really: it suggests 3-4 hours/);
  assert.match(html,/Its own pages differ on time/);
});
test("closures, reservations and safety notes stay visible",()=>{
  const html=orlandoActivityPage().replaceAll(" "," ");
  for(const s of ["historic house is temporarily closed","Closed Thanksgiving and Christmas Day","Closed most Wednesdays, Dec 24 and Dec 25","You must reserve your day online first. No lifeguards","no entry without a reservation","We research online and have not visited"])assert.ok(html.includes(s),s);
  assert.doesNotMatch(text(html),/USD|tripadvisor|Family Tripwise review/);
});
test("SEA LIFE total is labelled as the adult-style price for everyone",()=>{
  assert.equal(seaLifeTicket.child_price,null);assert.equal(seaLifeTicket.tax_fee_inclusion,null);assert.equal(4*seaLifeTicket.each,140);
  const html=orlandoActivityPage();assert.match(html,/4 × \$35 sale price; no child price posted/);assert.match(html,/We found no child price and no tax line/);assert.ok(html.includes(seaLifeTicket.url));
});
test("maintenance keeps each page's own read date and fails closed",()=>{
  const r=orlandoActivityMaintenance('2026-12-16');assert.equal(r.automatic_fact_renewal,false);assert.equal(r.official.length,17);assert.deepEqual(r.unknowns.map(u=>u.id),["sea-life","lake-eola"]);
  for(const s of r.official)assert.equal(s.checked_on,sourceCheckedOn[s.id]??checkedOn,s.id);
  assert.equal(checkedOn,'2026-12-15');assert.equal(sourceCheckedOn.kids,'2026-12-04');assert.equal(sourceCheckedOn.leu,'2026-12-30');
  assert.equal(admissionTariffs.find(t=>t.id==="leu").checkedOn,'2026-12-11');assert.equal(admissionTariffs.find(t=>t.id==="leu").olderFrom,'2026-12-25');assert.equal(admissionTariffs.find(t=>t.id==="crayola").olderFrom,'2026-12-29');
  assert.ok(orlandoActivityMaintenance('2027-01-20').official.every(s=>s.freshness.state==='review-due'));
  assert.ok(orlandoActivityMaintenance('2026-10-01').official.every(s=>s.freshness.state==='future-date-review'));
  assert.deepEqual(r.reviews,[]);assert.equal(r.retired_reviews.retired_on,'2026-11-09');assert.throws(()=>orlandoActivityMaintenance('bad'));
});
test("rendering is deterministic and the calculator has a no-JS pointer",()=>{
  const before=JSON.stringify({activities,sources});assert.equal(orlandoActivityPage(),orlandoActivityPage());assert.equal(JSON.stringify({activities,sources}),before);
  assert.match(orlandoActivityPage(),/<noscript><p>This calculator needs JavaScript\. Without it, use the <a href="#compare">comparison table above<\/a>/);
});

test("LEGOLAND's $69 online offer row switches to the observed gate price after Jan 3 (fixed dates)", () => {
  const lego = (iso) => parkDaysOn(iso).find((p) => p.name === "LEGOLAND Florida");
  assert.equal(lego("2027-01-03").cost, "From ≈ $276");
  assert.match(lego("2027-01-03").note, /Offer ends Jan 3, 2027/);
  assert.equal(4 * 129, 516);
  assert.equal(lego("2027-01-04").cost, "≈ $516 at the gate");
  assert.match(lego("2027-01-04").note, /offer was set to end Jan 3, 2027/);
  assert.doesNotMatch(lego("2027-01-04").note, /Offer ends/);
  assert.equal(lego("2027-01-04").read, "2027-01-01");
});

test("Glance line gives LEGOLAND's gate price as a price, not a floor, after Jan 3 (fixed dates; P3 01-01)", () => {
  const before = `4 tickets ${legoGlance(parkDaysOn("2027-01-03"))} at Disney`;
  const after = `4 tickets ${legoGlance(parkDaysOn("2027-01-04"))} at Disney`;
  assert.match(before, /^4 tickets start at about \$276 at LEGOLAND \(read Jan.1\) and \$501 at Disney$/);
  assert.match(after, /^4 tickets are \$516 at LEGOLAND's gate \(read Jan.1; [^)]*\) and start at about \$501 at Disney$/);
  assert.doesNotMatch(after, /start at about \$516/);
});
