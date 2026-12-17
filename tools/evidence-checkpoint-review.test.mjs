import test from 'node:test';
import assert from 'node:assert/strict';
import {readFile,writeFile,mkdtemp,rm,realpath,mkdir,symlink,readdir} from 'node:fs/promises';
import {spawnSync} from 'node:child_process';
import {fileURLToPath} from 'node:url';
import {join} from 'node:path';
import {tmpdir} from 'node:os';
import {planSources,initializeCheckpoint,runCheckpointBatch as runBatch,checkpointEvidence,validateCheckpointEvidence,currentPlan,priorAttemptAt,collectionSelection} from './evidence-batch-pilot.mjs';
const emptyHolds={schema_version:1,kind:'documented-source-access-holds',holds:[]};
const runCheckpointBatch=(p,index,dir,options)=>runBatch(p,index,dir,{selection:collectionSelection(p,emptyHolds,p.sources.filter(s=>![401,403].includes(s.prior?.http_status)&&!['challenge-or-empty-review','access-denied-carried-forward'].includes(s.prior?.state)).map(s=>s.url)),accessHolds:emptyHolds,...options});
import {aggregateCheckpoint,reviewCheckpoint} from './evidence-checkpoint-review.mjs';
import {modelRecords} from './evidence-audit.mjs';
import { expectedSitemapCount } from "./sitemap-inventory.mjs";
const page='https://familytripwise.com/where-to-stay/test.html',when='2026-01-01T12:00:00.000Z',now='2026-10-14T03:01:00.000Z';
const clone=x=>JSON.parse(JSON.stringify(x));
function fixture(count=3) {
  const sources=Array.from({length:count},(_,i)=>({url:`https://example.com/${i}`,pages:[page],state:i===0?'unavailable-review':'retrieved-baseline',...(i===0?{http_status:403}:{http_status:200,text_sha256:'a'.repeat(64),price_sha256:'b'.repeat(64),text_length:150,fields:[],price_candidates:[]}),last_attempt_at:when}));
  const records=[{id:'room-fee',page_url:page,field:'room_fee',source_urls:[sources[0].url],verified_on:'2025-12-01',freshness:{state:'review-due',due_on:'2025-12-08'}}];
  const pages=[{url:page,sources:sources.map(s=>s.url),records,claim_registry:'partial-field-coverage'}];
  const previous={schema_version:1,mode:'public-source-diff',collected_at:when,factual_dates_renewed:false,pages,sources,summary:{canonical_pages:1,sources:count}};
  const plan=planSources({sources:sources.map(s=>({url:s.url,pages:s.pages,prior:s,checks:[]})),allowedHosts:['example.com'],observedOn:'2026-01-01',notBefore:'2026-01-01'});
  const evidence={schema_version:1,kind:'checkpoint-evidence',plan_sha256:plan.plan_sha256,entries:sources.map((s,index)=>({index,state:index===0?'held-prior-denial':'deferred-no-attempt',last_attempt_at:when,source:s}))};
  return {plan,evidence,inv:{pages,sources:sources.map(s=>({url:s.url,pages:s.pages}))},previous,generatedAt:now,expectedRecords:records.map(({freshness,...r})=>r),expectedUrls:[page]};
}
const result=s=>({...s,state:'text-changed-review',text_sha256:'c'.repeat(64),last_attempt_at:now});
test('pure: partial review retains all source states, dates, priorities and original field clocks',()=>{
  const f=fixture();f.evidence.entries[1]={index:1,state:'held-outcome-unknown',last_attempt_at:now,source:null};
  const before=JSON.stringify(f),r=aggregateCheckpoint(f);assert.equal(JSON.stringify(f),before);
  assert.equal(r.summary.sources,3);assert.equal(r.standard_audit_ready,false);assert.equal(r.audit,null);assert.equal(r.review,null);
  assert.deepEqual(r.summary.checkpoint_states,{'held-prior-denial':1,'held-outcome-unknown':1,'deferred-no-attempt':1});
  assert.equal(r.source_review_queue[0].priority,1);assert.equal(r.source_review_queue[0].last_attempt_at,when);assert.equal(r.source_review_queue[1].classification,'unknown-outcome-owner-reconciliation-no-retry');assert.equal(r.field_review_queue[0].verified_on,'2025-12-01');assert.equal(r.factual_dates_renewed,false);
});
test('pure: complete compatible audit preserves denials and queues unreconciled changes',()=>{
  const f=fixture();for(const row of f.evidence.entries.slice(1)){row.state='attempt-completed';row.last_attempt_at=now;row.source=result(row.source);}
  const r=aggregateCheckpoint(f);assert.equal(r.standard_audit_ready,true);assert.equal(r.audit.sources[0].state,'access-denied-carried-forward');assert.equal(r.audit.sources[0].last_attempt_at,when);assert.equal(r.review.summary.changed_sources,2);assert.equal(r.review.summary.carried_denials,1);assert.equal(r.review.automatic_fact_renewal,false);assert.equal(r.review.summary.model_records_checked,1);assert.equal(r.audit.pages[0].records[0].verified_on,'2025-12-01');
});
test('pure: missing, mismatched, private or renewed checkpoint outcomes fail closed',()=>{
  for(const mutate of [f=>f.evidence.entries.pop(),f=>f.evidence.entries[1].index=0,f=>f.evidence.entries[0].last_attempt_at=now,f=>f.evidence.entries[1].source.reason={raw_body:'private'},f=>f.evidence.entries[1].state='unavailable-review',f=>f.evidence.extra='private',f=>f.inv.sources.pop(),f=>f.inv.pages[0].records[0].verified_on='2026-10-13',f=>f.previous.sources[1].text_sha256='d'.repeat(64),f=>f.generatedAt=when]) {
    const f=fixture();if(mutate.toString().includes('generatedAt')){f.evidence.entries[1]={index:1,state:'held-outcome-unknown',last_attempt_at:now,source:null};}mutate(f);assert.throws(()=>aggregateCheckpoint(f));
  }
  const f=fixture();f.evidence.entries[1]={index:1,state:'attempt-completed',last_attempt_at:now,source:{...result(f.evidence.entries[1].source),reason:{private:'probe'}}};assert.throws(()=>validateCheckpointEvidence(f.plan,f.evidence));
});
test('pure: null and absent dates on never-attempted priors remain null',()=>{
  for(const state of ['not-fetched','deferred-limit'])for(const absent of [false,true]) {
    const f=fixture();const original={url:f.previous.sources[1].url,pages:[page],state};if(!absent)original.last_attempt_at=null;f.previous.sources[1]=original;
    const sources=f.plan.sources.map(s=>({url:s.url,pages:s.pages,checks:s.checks,prior:{...f.previous.sources.find(p=>p.url===s.url),last_attempt_at:priorAttemptAt(f.previous.sources.find(p=>p.url===s.url),when)}}));
    f.plan=planSources({sources,allowedHosts:['example.com'],observedOn:'2026-01-01',notBefore:'2026-01-01'});
    f.evidence={schema_version:1,kind:'checkpoint-evidence',plan_sha256:f.plan.plan_sha256,entries:f.plan.sources.map((s,index)=>({index,state:index===0?'held-prior-denial':'deferred-no-attempt',last_attempt_at:s.prior.last_attempt_at,source:s.prior}))};
    const r=aggregateCheckpoint(f);assert.equal(r.source_review_queue.find(s=>s.index===1).last_attempt_at,null);assert.equal(r.standard_audit_ready,false);assert.equal(Object.hasOwn(original,'last_attempt_at'),!absent);
  }
  assert.equal(priorAttemptAt({state:'retrieved-baseline',text_sha256:'a'.repeat(64)},when),when);assert.equal(priorAttemptAt({state:'unavailable-review',http_status:403},when),when);assert.equal(priorAttemptAt({state:'unavailable-review'},when),null);
});
test('pure: atomic predicate queue preserves cohort basis and source clocks without hash-delta inference',()=>{
  const f=fixture(),check={id:'adult',pattern:'adult'},record={id:'adult',page_url:page,field:'admission-price-adult',verified_on:'2025-12-01',interval_days:14,basis:'USD10/person ages18-64; checkout unknown',evidence_path:'docs/research/fixture.json',source_urls:[f.plan.sources[1].url]};
  f.inv.pages[0].records.push({...record,freshness:{state:'review-due'}});f.expectedRecords.push(record);
  const ss=clone(f.plan.sources);ss[1].checks=[check];f.plan=planSources({sources:ss,allowedHosts:['example.com'],observedOn:'2026-01-01',notBefore:'2026-01-01'});f.evidence.plan_sha256=f.plan.plan_sha256;
  f.evidence.entries[1]={index:1,state:'attempt-completed',last_attempt_at:now,source:{...result(f.evidence.entries[1].source),state:'text-unchanged',fields:[{id:'adult',state:'expected-text-missing-review',evidence_class:'EXTRACTION_CANDIDATE'}]}};
  const r=aggregateCheckpoint(f);assert.equal(r.summary.extraction_predicates,1);assert.equal(r.summary.missing_extraction_predicates,1);assert.equal(r.extraction_review_queue[0].claim_verified,false);assert.equal(r.extraction_review_queue[0].original_verified_on,'2025-12-01');assert.equal(r.extraction_review_queue[0].source_attempted_at,now);assert.equal(r.extraction_review_queue[0].classification,'predicate-missing-reconcile-source-or-parser');assert.equal(r.extraction_review_queue[0].basis,record.basis);assert.equal(r.standard_audit_ready,false);
  f.evidence.entries[1].source.fields[0].state='expected-text-present';assert.equal(aggregateCheckpoint(f).extraction_review_queue[0].classification,'predicate-present-not-verified');
});
const withDir=async fn=>{const dir=await mkdtemp(join(await realpath(tmpdir()),'ft-checkpoint-review-'));try{await fn(dir);}finally{await rm(dir,{recursive:true,force:true});}};
test('journal: read-only partial export, interrupted hold and complete native review handoff',()=>withDir(async dir=>{
  const f=fixture();await initializeCheckpoint(f.plan,dir);
  const first=await checkpointEvidence(f.plan,dir);assert.equal(aggregateCheckpoint({...f,evidence:first}).standard_audit_ready,false);
  let calls=0;await assert.rejects(()=>runCheckpointBatch(f.plan,0,dir,{collect:true,executeSource:async()=>{calls++;throw Error('interrupted');}}));
  const held=await checkpointEvidence(f.plan,dir);assert.equal(held.entries[1].state,'held-outcome-unknown');
  await runCheckpointBatch(f.plan,0,dir,{collect:true,executeSource:async s=>{calls++;return {...s.prior,url:s.url,state:'text-unchanged'};}});
  const r=aggregateCheckpoint({...f,evidence:await checkpointEvidence(f.plan,dir),generatedAt:new Date().toISOString()});assert.equal(calls,2);assert.equal(r.standard_audit_ready,false);assert.equal(r.summary.owner_reconciliation_holds,1);
}));
test('journal: completed outcomes integrate without source replay or denied date renewal',()=>withDir(async dir=>{
  const f=fixture();await initializeCheckpoint(f.plan,dir);let calls=0;
  await runCheckpointBatch(f.plan,0,dir,{collect:true,executeSource:async s=>{calls++;return {...s.prior,url:s.url,state:'text-changed-review',text_sha256:'c'.repeat(64)};}});
  const r=aggregateCheckpoint({...f,evidence:await checkpointEvidence(f.plan,dir),generatedAt:new Date().toISOString()});assert.equal(calls,2);assert.equal(r.standard_audit_ready,true);assert.equal(r.review.summary.changed_sources,2);assert.equal(r.audit.sources[0].last_attempt_at,when);
  const again=await checkpointEvidence(f.plan,dir);assert.equal(again.entries.length,3);assert.equal(calls,2);
}));
test('journal: active writer and corrupt result export fail closed',()=>withDir(async dir=>{
  const f=fixture();await initializeCheckpoint(f.plan,dir);await writeFile(join(dir,'writer.lock'),'test');await assert.rejects(()=>checkpointEvidence(f.plan,dir),/writer/);
  await rm(join(dir,'writer.lock'));await runCheckpointBatch(f.plan,0,dir,{collect:true,executeSource:async s=>({...s.prior,url:s.url,state:'text-unchanged'})});
  const path=join(dir,'00000001.result.json'),r=JSON.parse(await readFile(path));r.source.reason={raw_body:'private'};await writeFile(path,JSON.stringify(r));await assert.rejects(()=>checkpointEvidence(f.plan,dir));
}));
test('journal: current674 source adapter (New York City itinerary Dec 17: CMOM visitor guidelines page added, net +1 counted source; DC itinerary Dec 17: Recreation.gov Monument ticket page added, net +1 counted source; Orlando kids Dec 16: Wekiwa, boat tour, airboat, Fun Spot, Kennedy, swan boat and park ticket pages added, Eye hours and unread pages dropped; NYC hotel rooms Dec 16: SpringHill Park Avenue rooms page and Hotel Beacon FAQ added, net +2 counted source; Las Vegas hotel rooms Dec 16: Cancun Resort family article added, net +1 counted source; Las Vegas itinerary Dec 16: Flamingo, ticket-seller, parking and Springs visit pages added, unused pages dropped, net +3 counted sources; Las Vegas stay areas Dec 16: Monorail fares, FAQ and stations, two tram listings, Golden Nugget, Circus Circus and its two attraction pages added, unreadable Mandalay Bay Beach page dropped, net +7 counted sources; NYC teens Dec 16: unreadable and unused pages dropped, Edge, stores, Broadway and ticket-seller pages added, net -1 counted sources; Las Vegas teens Dec 16: STRAT, SlotZilla, Neon 2027, ticket-seller, fountain and curfew pages added, net +4 counted sources; San Antonio hotels Dec 16: net +1 counted source (JW winter, Omni details, La Cantera pools, ResortPass pages added; Hyatt room pages dropped); Las Vegas hotels Dec 15: Four Seasons amenities and Tahiti Village pool pages added, net +2 counted sources; San Diego hotels Dec 15: two LEGOLAND Castle support pages added (net +2 counted sources); NYC hotels Dec 15: Four Seasons Liberty Suite page added (net +1 counted source); Chicago hotels Dec 15: Accor room page added (net +1 counted source); SA zoo price fix Dec 15: zoo FAQ and locals-day sources added on 2 pages (net +2 URLs); Chicago teens Dec 13: 360 CHICAGO tickets source added (net +1 URL); NYC room-setups page Dec 13: 7 hotel FAQ sources added (net +2 counted sources); Washington DC room-setups page Dec 12: 21 hotel room-page sources added (net +21 URLs); Boston room-setups page Dec 12: 16 hotel room-page sources added (net +16 URLs); Chicago kids Dec 11 re-read: Shedd policies source added, Park District beaches link moved to /facilities/beaches (net +1 URL); SD teens Dec 9 re-read: San Diego Zoo Guided Bus Tour source added, La Jolla Cove city page already cited (net +1 URL); SD toddlers Dec 9 re-read: Balboa Park plan-your-visit link replaced by the FAQs page the SD kids and itinerary pages already cite (net -1 URL); LV where-to-stay Dec 9 re-read: RTC fares page and Fremont light-show schedule replace the general transit and home links (net 0 URLs), one prior access hold gone; Chicago itinerary Dec 9 re-read: Field Museum /visit link folded into the home page the facts already cite (net -1 URL), Art Institute family link moved to its planning page, one prior access hold gone; NYC kids Dec 9 re-read: Rockefeller tickets, Hall of Science visit, AMNH accessibility, Brooklyn Bridge Park FAQs and Central Park visit sources added (net +1 URL); SA where-to-stay Dec 8 re-read: two link-only VIA trip-planning/how-to-ride URLs removed, DoSeum link moved to plan-your-visit (net -2 URLs); Chicago teens Dec 8 re-read: 360 CHICAGO home, Second City show finder and current Choose Chicago URL replace three older links (net 0 URLs); NYC itinerary park FAQ sources added 2026-12-08 (Central Park visit, The Battery FAQ, Brooklyn Bridge Park FAQs: net +3 URLs); SD family hotels room sources added 2026-12-08 (LJS beachfront + coastal-view, Hotel del Shore House: net +3 URLs); Chicago hotel rooms/home sources added 2026-12-08 (net +1 URL); 18 sources counted on the San Diego room-setups page added 2026-11-29; 9 sources counted on the Las Vegas room-setups page added 2026-11-29; 10 sources counted on the Orlando room-setups page added 2026-11-29; 9 sources counted on the Chicago room-setups page added 2026-11-29; 9 sources counted on the NYC room-setups page added 2026-11-28; 1 DC itinerary NPS Monument hours source added 2026-11-20; 3 San Antonio teens sources (Missions fees, Andretti race, Six Flags Holiday in the Park) added 2026-11-15; 1 Balboa Park FAQs source added for the SD kids venue re-read 2026-11-15; 4 San Antonio kids sources (Missions hours, Morgans calendar, caverns tours and hours) added 2026-11-15; SD stay MTS maps source removed and Mission Valley plan link moved to its planning-studies page 2026-11-14; 1 NYC Ferry winter schedule source added 2026-11-09; 1 Yankee Stadium pregame tours source added 2026-11-09; 2 Orlando Tripadvisor review-sample sources removed with the retired sample 2026-11-09; 2 Visit San Diego neighborhood and 2 MTS trolley/youth-fare sources added 2026-11-09; 3 Chicago itinerary hours sources added 2026-11-08; 1 Field Museum SUE location source added 2026-11-07; 2 San Antonio VIA fare sources added 2026-11-07; Red Rock resort-fee source added 2026-11-05; 7 Chicago hotel sources added 2026-11-05; LV teens 4 sources added 2026-11-06; Royalton grandparents rate-search link removed with its withdrawn Nov 9-12 price 2026-11-06; 1 Hotel Brooklyn Bridge policies source added 2026-11-05; moved Flyover FAQ URL replaced 2026-11-03, one prior access hold gone; moved Art Institute teen audio guide and 360 CHICAGO TILT URLs replaced 2026-11-08, one prior access hold gone; 2 SD zoo and Balboa parking sources added 2026-11-03; 3 NYC itinerary hours, ferry and fare sources added 2026-11-03; 1 San Antonio DoSeum admission, 1 GO RIO and 2 theme-park ticket sources added 2026-11-03; 1 Chicago zoo hours source added 2026-11-02; 6 Chicago and 2 NYC kids ticket-price sources added 2026-11-02; 5 SD ticket-price sources added 2026-11-01; Cabana Bay booking-engine URL removed with the withdrawn Q17b samples 2026-10-31; dead Coronado ferry-info URL removed, DC itinerary NPS, DISCOVERY tickets and Boston itinerary MBTA sources added 2026-10-27; /this-week/ and /deals/ links excluded, they expire daily) covers all canonical/model records without collection',()=>withDir(async dir=>{
  const config=JSON.parse(await readFile(new URL('../ops/evidence-watch.json',import.meta.url))),previous=JSON.parse(await readFile(new URL('../ops/evidence-audits/2026-10-07.json',import.meta.url)));
  const plan=await currentPlan({today:'2026-10-13',notBefore:'2026-10-14',config,previous});await initializeCheckpoint(plan,dir);
  const r=await reviewCheckpoint({directory:dir,previous,config});assert.equal(r.summary.sources,690);assert.equal(r.summary.canonical_pages,expectedSitemapCount());assert.equal(r.summary.prior_access_holds,145);assert.equal(r.summary.deferred_sources,545);assert.equal(r.standard_audit_ready,false);assert.equal(r.summary.model_records_checked,modelRecords().length);
  const prior=clone(previous),source=prior.sources.find(s=>s.state==='text-unchanged'),url=source.url;prior.sources[prior.sources.indexOf(source)]={url,pages:source.pages,state:'deferred-limit',last_attempt_at:null};
  const nullable=await currentPlan({today:'2026-10-13',notBefore:'2026-10-14',config,previous:prior});assert.equal(nullable.sources.find(s=>s.url===url).prior.last_attempt_at,null);
  delete prior.sources.find(s=>s.url===url).last_attempt_at;
  const absent=await currentPlan({today:'2026-10-13',notBefore:'2026-10-14',config,previous:prior});assert.equal(absent.sources.find(s=>s.url===url).prior.last_attempt_at,null);
  config.records[0].pattern='changed-probe';await assert.rejects(()=>reviewCheckpoint({directory:dir,previous,config}),/changed/);
}));
test('journal: CLI refuses journal outputs, aliases, duplicates and existing files without writes',()=>withDir(async dir=>{
  const checkpoint=join(dir,'checkpoint');await mkdir(checkpoint);const link=join(dir,'alias');await symlink(checkpoint,link);
  const config=JSON.parse(await readFile(new URL('../ops/evidence-watch.json',import.meta.url))),previous=JSON.parse(await readFile(new URL('../ops/evidence-audits/2026-10-07.json',import.meta.url)));
  const plan=await currentPlan({today:'2026-10-13',notBefore:'2026-10-14',config,previous});await initializeCheckpoint(plan,checkpoint);
  const cli=fileURLToPath(new URL('./evidence-checkpoint-review.mjs',import.meta.url)),prior=fileURLToPath(new URL('../ops/evidence-audits/2026-10-07.json',import.meta.url)),output=join(dir,'review.json');
  const invoke=out=>spawnSync(process.execPath,[cli,'--checkpoint',checkpoint,'--previous',prior,'--output',out],{encoding:'utf8'});
  for(const bad of [join(checkpoint,'review.json'),join(link,'review.json')]){const r=invoke(bad);assert.equal(r.status,1);assert.match(r.stderr,/outside|Unsafe/);}
  assert.deepEqual(await readdir(checkpoint),['manifest.json']);
  const success=invoke(output);assert.equal(success.status,0,success.stderr);assert.equal(JSON.parse(success.stdout).network_calls,0);
  const bytes=await readFile(output);assert.equal(invoke(output).status,1);assert.deepEqual(await readFile(output),bytes);assert.deepEqual(await readdir(checkpoint),['manifest.json']);
  const duplicate=spawnSync(process.execPath,[cli,'--checkpoint',checkpoint,'--checkpoint',checkpoint,'--previous',prior,'--output',join(dir,'other.json')],{encoding:'utf8'});assert.equal(duplicate.status,1);assert.deepEqual((await readdir(dir)).sort(),['alias','checkpoint','review.json']);
}));
