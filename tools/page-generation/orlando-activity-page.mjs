import { unlinkCompetitorGuides } from "./competitor-guides.mjs";
import { readFileSync } from "node:fs";
import { activityPath, checkedOn, sourceCheckedOn, activities, moreOutings, leuCheck, buildDate, parkDays, sources, seaLifeTicket, admissionTariffs } from "./orlando-activity-data.mjs";
const shortDate = iso => new Date(`${iso}T12:00:00Z`).toLocaleDateString("en-US",{timeZone:"UTC",month:"short",day:"numeric"}).replace(" ","\u00a0");
// Glance line follows the LEGOLAND row: the $69 online offer until Jan 3 (read Jan 1), then the observed gate price.
export const legoGlance = (days = parkDays) => { const l = days.find((p) => p.name === "LEGOLAND Florida"); return l.cost.startsWith("From") ? `start at about $276 at LEGOLAND (read ${shortDate(l.read)}) and $501` : `are $516 at LEGOLAND's gate (read ${shortDate(l.read)}; its $69 online offer was set to end Jan 3, so check online) and start at about $501`; };
import { orlandoHolidayGlance, renderOrlandoHolidayHours } from "./orlando-winter-hours.mjs";
import { contributorCredit } from "./contributors.mjs";
import { siteHeader, siteEnd, addHolidayLink } from "./site-chrome.mjs";
import { withLinkPreview } from "./link-previews.mjs";
const e = value => String(value).replaceAll("&","&amp;").replaceAll("<","&lt;").replaceAll(">","&gt;").replaceAll('"',"&quot;").replace(/(\d) (am|pm)\b/g,"$1\u00a0$2");
const NB = " ";
const money = cents => `$${cents % 100 ? (cents / 100).toFixed(2) : cents / 100}`;
const PARTY = [18,18,3,10];
// Family figures come from the one tariff record, so a re-observed rate moves the top, picks and table together; a test ties the details text to the same record.
export function familyAdmission(id, ages = PARTY) {
  const t = admissionTariffs.find(x=>x.id===id), groups = new Map();
  let cents = 0;
  for (const age of ages) {
    const b = t.bands.find(x=>age>=x.minimumAge&&(x.maximumAge===null||age<=x.maximumAge));
    if (!b) throw new Error(`no ${id} band for age ${age}`);
    cents += b.cents;
    if (b.cents) groups.set(b.cents,(groups.get(b.cents)||0)+1);
  }
  const sum = [...groups].map(([c,n])=>n>1?`${n} × ${money(c)}`:money(c)).join(" + ");
  return {cents, sum, about:`≈${NB}$${Math.round(cents/100)}`};
}
const fam = id => familyAdmission(id).about, sum = id => familyAdmission(id).sum;
const seaFour = `≈${NB}$${4*seaLifeTicket.each}`;
// Cheapest first. `id` opens the detail card; figures for priced venues come from the tariff record.
const rows = [
  {id:"lake-eola",name:"Lake Eola Park",cost:"No entry price listed",note:"Swan boats $15 per 30 minutes, up to 5 people",why:"Swans and a playground downtown. All ages",where:"1 hr, outdoors, downtown",check:"Swan boats are closed Mondays"},
  {id:"wekiwa",name:"Wekiwa Springs State Park",cost:"$6 a car",note:"Up to 8 people",why:"Clear natural spring, about 4 feet deep on average. Best for kids who can swim",where:"Half day, outdoors, Apopka",check:"You must reserve your day online first. No lifeguards; the water is 72 degrees"},
  {id:"mennello",name:"Mennello Museum",cost:fam("mennello"),note:`${sum("mennello")}; under 6 free`,why:"A short, calm art stop. Ages 6 and up",where:"1 hr, indoors plus a garden, Loch Haven",check:"Closed Mondays. Call before a holiday visit"},
  {id:"leu",name:"Harry P. Leu Gardens",cost:fam("leu"),note:`${sum("leu")}; under 4 free`,why:"Room to run on garden paths. All ages",where:"1-2 hrs, outdoors, north of downtown",check:leuCheck(buildDate)},
  {id:"boat-tour",name:"Winter Park Scenic Boat Tour",cost:`≈${NB}$60`,note:"2 × $20 + 2 × $10, tax in; under 2 free",why:"Guided boat ride on the lakes. Ages 3 and up",where:"1 hr, outdoors, Winter Park",check:"No reservations. Hourly 10 am-4 pm, closed Christmas Day"},
  {id:"science-center",name:"Orlando Science Center",cost:`${fam("science-center")} online`,note:`${sum("science-center")}. Parking is $7`,why:"Hands-on science, with a play area for 7 and under",where:"2-3 hrs, indoors, Loch Haven",check:"Closed most Wednesdays, Dec 24 and Dec 25"},
  {id:"crayola",name:"Crayola Experience",cost:`${fam("crayola")} plus tax`,note:`${sum("crayola")}; 2 and under free. $3 off each online`,why:"Crafts and color rooms. Best for ages 3-10",where:"3-4 hrs (its estimate), indoors, Florida Mall",check:"Get a hand stamp to leave for lunch or a nap and come back"},
  {id:"gatorland",name:"Gatorland",cost:`${fam("gatorland")} plus tax`,note:`${sum("gatorland")}; under 3 free`,why:"Alligators and animal shows. Ages 3 and up",where:"Half day, mostly outdoors, south Orlando",check:"Open every day 10 am-5 pm, rain or shine. Ziplines cost extra"},
  {id:"airboat",name:"Boggy Creek airboat tour",cost:`≈${NB}$136-$164`,note:"4 × $34-$41; it does not say who pays which price. Under 3 free",why:"Fast ride through tall grass to look for gators. Ages 5 and up",where:"30-minute tour, outdoors, Kissimmee",check:"Ear protection is there if you ask. Life vests under age 6"},
  {id:"sea-life",name:"SEA LIFE Orlando",cost:`${seaFour} with the Orlando Eye`,note:`4 × $${seaLifeTicket.each} sale price; no child price posted. Aquarium alone from $${seaLifeTicket.sea_life_from} each`,why:"Aquarium next to the big wheel. All ages",where:"1-3 hrs, indoors, International Drive",check:"Buy ahead: door prices are higher. Hours change by date"},
  {id:"fun-spot",name:"Fun Spot America",cost:`≈${NB}$140-$240 plus tax`,note:"Free to walk in. Low end: 2 kids' passes and 1 adult pass that needs a child under 54 inches; high end: 4 full passes",why:"Go-karts, coasters and kiddie rides. Ages 3 and up",where:"3-4 hrs, outdoors, International Drive area",check:"Ride heights vary. Check the park calendar for hours"},
  {id:"kennedy",name:"Kennedy Space Center",cost:`≈${NB}$303 with parking`,note:"2 × $77 + 2 × $67, plus $15 to park",why:"A real space shuttle and rockets. Ages 5 and up",where:"Full day, mostly indoors, about 50 miles east",check:"Open 9 am-5 pm, later in peak weeks; closed Christmas Day. The Spaceport rides need 44 inches"}
];
export const outingRows = rows;
const labels = {oscRates:"Prices (official page in Spanish)",osc:"Visit information",kids:"KidsTown ages",crayola:"Visit FAQ",crayolaHours:"Hours",sea:"Plan your day",seaFaq:"FAQ",seaHours:"Hours by date",seaGuide:"Visitor guide",mennello:"Visitor information",leu:"Admission and hours",gatorTickets:"Tickets",gator:"Hours and prices",gatorRules:"Visit rules",lake:"City park page",lakeBoat:"Swan boat rental"};
const sourceLine = record => {
  const list = record.sources ?? record.sourceIds.map(id=>[labels[id],sources[id],sourceCheckedOn[id] ?? checkedOn]);
  const all = record.id === "sea-life" ? [["Ticket prices",seaLifeTicket.url,seaLifeTicket.checked_on],...list] : list;
  return all.map(([label,url,on])=>`<a href="${url}">${e(label)}</a> (${shortDate(on)})`).join(" · ");
};
const details = rows.map(r=>({...(activities.find(a=>a.id===r.id) ?? moreOutings.find(a=>a.id===r.id)),cost:r.cost}));
const stay = r => !r.duration ? "No official visit length posted." : r.duration[0]<120 ? "Probably: it says 1 to 1.5 hours in one place, 2-3 in another." : "Not really: it suggests 3-4 hours.";
export function orlandoAdmissionSection() {
  const basis=JSON.stringify(admissionTariffs).replaceAll("<","\\u003c");
  return `<section class="container page-section admission-budget" id="party-admission" aria-labelledby="admission-title"><h2 id="admission-title">Price It for Your Kids' Ages</h2>
<p>Covers the five venues that post prices by age: Mennello, Leu Gardens, the Science Center, Crayola and Gatorland. Parking, food and discounts are left out, and tax may be added.</p>
<form id="admission-budget-form" class="admission-controls" hidden>
<label>Travelers<input type="number" name="traveler_count" min="1" max="14" step="1" value="4" required></label>
<label>Visit date<input type="date" name="visit_date" required></label>
<fieldset><legend>Every Traveler's Age</legend><div id="admission-age-fields" class="admission-ages"></div></fieldset>
<div class="admission-actions"><button type="submit">Calculate admission</button><button type="reset" title="Reset party" aria-label="Reset party">&#8634;</button></div>
</form><noscript><p>This calculator needs JavaScript. Without it, use the <a href="#compare">comparison table above</a>: it has the cost for two adults and kids 3 and 10.</p></noscript><p id="admission-budget-status" role="status" aria-live="polite" aria-atomic="true">Enter your ages and date to see totals.</p>
<div id="admission-results" class="table-wrap admission-results" role="region" tabindex="0" aria-label="Your party admission comparison" hidden></div>
<script id="admission-budget-basis" type="application/json">${basis}</script><script type="module" src="../shared/orlando-admission-form.mjs"></script></section>`;
}
export function orlandoActivityPage() {
  return unlinkCompetitorGuides(addHolidayLink(orlandoActivityPageBody(), activityPath));
}

function orlandoActivityPageBody() {
  const title="Things to Do in Orlando With Kids: 12 Picks Beyond the Parks";
  const description="Twelve Orlando outings beyond the theme parks, cheapest first, with the cost for a family of 4, kids' ages, rain options and what to check.";
  const schema={"@context":"https://schema.org","@type":"WebPage",name:title,url:`https://familytripwise.com/${activityPath}`,dateModified:"2026-12-16",publisher:{"@type":"Organization",name:"Family Tripwise"}};
  return withLinkPreview(`<!doctype html>
<html lang="en"><head><meta charset="utf-8"><meta name="viewport" content="width=device-width, initial-scale=1">
<title>${e(title)}</title><meta name="description" content="${e(description)}">
<link rel="canonical" href="https://familytripwise.com/${activityPath}"><link rel="stylesheet" href="../styles.css">
<script type="application/ld+json">${JSON.stringify(schema)}</script>
<style>
body.orlando-activities .ds-compare{border:1px solid var(--c-line);border-radius:var(--r-md);box-shadow:var(--shadow-card);background:var(--c-surface)}
body.orlando-activities .ds-compare table{min-width:980px;font-size:var(--t-base)}
body.orlando-activities .ds-compare thead th{background:var(--c-mint-100);color:var(--c-teal-900);font-size:var(--t-sm);font-weight:800;border-bottom:2px solid var(--c-teal-700);vertical-align:bottom;text-align:left}
body.orlando-activities .ds-compare tbody tr:nth-child(even) :is(th,td){background:var(--c-paper)}
body.orlando-activities .ds-compare tbody tr:last-child :is(th,td){border-bottom:0}
body.orlando-activities .ds-compare td.ds-cost{min-width:150px;width:190px}
body.orlando-activities .ds-compare td.ds-cost strong{display:block;font-size:var(--t-lg);font-weight:800}
body.orlando-activities .ds-compare-narrow table{min-width:680px}
body.orlando-activities .admission-controls fieldset{display:block}
body.orlando-activities .admission-controls legend{padding:0}
body.orlando-activities .admission-controls label{min-height:0;padding:0;border:0;background:none;align-items:flex-start;text-align:left}
body.orlando-activities .ds-compare td.ds-cost span{display:block;font-size:var(--t-sm);color:var(--c-ink-muted)}
@media(max-width:600px){body.orlando-activities .ds-compare th[scope=row]{min-width:120px;width:120px}body.orlando-activities .ds-compare td:nth-child(3){min-width:88px}}
body.orlando-activities .ds-compare th[scope=row]{text-align:left}
body.orlando-activities .ds-compare th[scope=row] p{margin:var(--s-1) 0 0;font-size:var(--t-sm);font-weight:400;color:var(--c-ink-muted)}

body.orlando-activities figure.hero-photo img{object-position:50% 78%}
body.orlando-activities .ds-swipe{display:none}
@media(max-width:1000px){body.orlando-activities .ds-swipe{display:block;font-weight:600}}
body.orlando-activities .activity-detail summary{cursor:pointer;min-height:44px}
body.orlando-activities .activity-detail summary h3{display:inline;margin:0;font-size:var(--t-lg)}
body.orlando-activities .page-section{padding-top:var(--s-7);padding-bottom:var(--s-4)}
body.orlando-activities h3{font-size:var(--t-lg);letter-spacing:0}
body.orlando-activities .routes{display:grid;grid-template-columns:repeat(3,minmax(0,1fr));gap:var(--s-3) var(--s-5)}
body.orlando-activities .routes p{margin:0}
body.orlando-activities .table-wrap{overflow:auto;max-width:100%;border:1px solid var(--c-line)}
body.orlando-activities table{border-collapse:collapse;min-width:1040px;width:100%;font-size:var(--t-sm)}
body.orlando-activities th,body.orlando-activities td{padding:var(--s-3);vertical-align:top;border-bottom:1px solid var(--c-line);line-height:1.4}
body.orlando-activities th[scope=row]{position:sticky;left:0;background:var(--c-surface);color:var(--c-ink);min-width:150px;width:150px;z-index:1}
body.orlando-activities th[scope=row] a{color:var(--c-teal-700)}
body.orlando-activities .page-section > article{scroll-margin-top:80px;border-top:1px solid var(--c-line);padding:var(--s-4) 0}
body.orlando-activities section[id]{scroll-margin-top:80px}
body.orlando-activities .source-note{font-size:var(--t-sm)}
body.orlando-activities figure{margin:var(--s-5) 0;max-width:760px}body.orlando-activities figure.hero-photo{margin:var(--s-4) 0 0;max-width:none}
body.orlando-activities figure:not(.hero-photo) img{width:100%;height:auto;display:block}
body.orlando-activities figcaption{font-size:var(--t-xs)}
body.orlando-activities :focus-visible{outline:3px solid var(--c-teal-700);outline-offset:3px}
body.orlando-activities .admission-budget [hidden]{display:none!important}
body.orlando-activities .admission-controls{display:grid;grid-template-columns:repeat(2,minmax(0,1fr));gap:var(--s-4);max-width:640px}
body.orlando-activities .admission-controls label{display:flex;flex-direction:column;gap:var(--s-2);min-width:0;font-size:var(--t-sm)}
body.orlando-activities .admission-controls input{box-sizing:border-box;width:100%;min-width:0;min-height:44px;padding:var(--s-2);border:1px solid var(--c-ink-muted);border-radius:var(--r-sm);font:inherit;background:var(--c-surface);color:var(--c-ink)}
body.orlando-activities .admission-controls fieldset{grid-column:1/-1;min-width:0;margin:0;padding:0;border:0}
body.orlando-activities .admission-controls legend{font-size:var(--t-base);margin-bottom:var(--s-2)}
body.orlando-activities .admission-ages{display:grid;grid-template-columns:repeat(4,minmax(0,1fr));gap:var(--s-3)}
body.orlando-activities .admission-actions{grid-column:1/-1;display:flex;gap:var(--s-3);flex-wrap:wrap}
body.orlando-activities .admission-actions button{min-height:44px;padding:var(--s-2) var(--s-4);border:1px solid var(--c-teal-700);border-radius:var(--r-pill);background:var(--c-surface);color:var(--c-teal-700);font:inherit;cursor:pointer}
body.orlando-activities .admission-actions button[type=submit]{background:var(--c-teal-700);color:var(--c-surface)}
body.orlando-activities .admission-actions button[type=reset]{width:44px;padding:var(--s-2);font-size:var(--t-xl);line-height:1}
body.orlando-activities .admission-results table{min-width:760px}
@media(max-width:500px){body.orlando-activities .admission-controls{grid-template-columns:minmax(0,1fr) minmax(0,1fr)}body.orlando-activities .admission-ages{grid-template-columns:repeat(2,minmax(0,1fr))}}
@media(max-width:700px){body.orlando-activities .routes{grid-template-columns:1fr}body.orlando-activities article,body.orlando-activities section[id]{scroll-margin-top:130px}}
body.orlando-activities .review-label{font-weight:400}
@media(min-width:601px){body.orlando-activities .park-prices td.ds-cost{width:280px}}
@media(max-width:600px){body.orlando-activities .park-prices table{min-width:0}body.orlando-activities .park-prices thead{position:absolute;width:1px;height:1px;overflow:hidden;clip-path:inset(50%)}body.orlando-activities .park-prices :is(tbody,tr,th,td,td.ds-cost){display:block;width:auto;min-width:0;position:static}body.orlando-activities .park-prices tbody :is(th,td){border:0;padding:var(--s-1) var(--s-3)}body.orlando-activities .park-prices th[scope=row]{width:auto;padding-top:var(--s-3)}body.orlando-activities .park-prices tbody td:last-child{padding-bottom:var(--s-3)}body.orlando-activities .park-prices tbody tr+tr{border-top:1px solid var(--c-line)}}
@media(max-width:600px){body.orlando-activities .nap-table td:nth-child(2)::before{content:"Come back? ";font-weight:600}body.orlando-activities .nap-table td:nth-child(3)::before{content:"2 hours enough? ";font-weight:600}body.orlando-activities .nap-table td:nth-child(4)::before{content:"Food: ";font-weight:600}}
body.orlando-activities .activity-glance .glance-figures{max-width:var(--w-read)}
body.orlando-activities .activity-detail summary{display:list-item;padding:var(--s-2) 0;min-height:0}
body.orlando-activities .page-section>article{padding:var(--s-2) 0}
body.orlando-activities .activity-detail p[id]{scroll-margin-top:190px}
</style></head>
<body class="orlando-activities lv-teen-glance">${siteHeader("../", "things-to-do/orlando-with-kids.html")}
<main id="main"><section class="page-hero"><div class="container"><p class="eyebrow">Orlando, Florida</p><h1>${title}</h1>
${contributorCredit()}<p>Twelve outings beyond the big theme parks, cheapest first, with the cost for a family of 4.</p>
<nav aria-label="Orlando activity sections"><a href="#compare">Compare outings</a><a href="#pick">Pick by day</a><a href="#park-day">Park prices</a></nav></div></section>
<section class="container answer-box activity-glance" aria-label="At a glance">
<p><strong>Family of 4 (2 adults, kids 3 and 10), estimate</strong></p>
<ul class="glance-figures">
<li><b>${fam("leu")}</b> <span>Leu Gardens</span></li>
<li><b>≈ $60</b> <span>Winter Park boat tour</span></li>
<li><b>${fam("science-center")}</b> <span>Orlando Science Center, online</span></li>
</ul>
<p class="glance-basis">These three prices: read Dec 11-16, 2026, on the venues' own pages.</p>
<p><strong>Free or close to it:</strong> Lake Eola Park lists no entry price and Fun Spot is free to walk into. Kids who swim? Wekiwa Springs is $6 a car, by reservation.</p>
<p><strong>Three easy days, ≈ $202 in tickets:</strong> Leu Gardens, the boat tour, then the Science Center. Parking, food and hotel extra.</p>
<p><strong>A theme park day instead:</strong> 4 tickets ${legoGlance()} at Disney (GoParkDay, Nov 17). <a href="#park-day">Compare park prices</a>. Disney World with little ones? <a href="../theme-parks/walt-disney-world-with-small-kids.html">See which rides fit their height</a>.</p>
${orlandoHolidayGlance()}</section>
<section class="container media-section hero-photo-section"><figure class="licensed-photo hero-photo"><img src="../images/orlando-lake-eola.webp" width="1440" height="1080" loading="eager" fetchpriority="high" decoding="async" alt="Lake Eola fountain and downtown Orlando buildings."><figcaption>Lake Eola, downtown Orlando. Photo by David Akers via <a href="https://commons.wikimedia.org/wiki/File:Lake_eola_in_Orlando_Florida_with_fountain.jpg">Wikimedia Commons</a>, public domain; cropped.</figcaption></figure></section>
${renderOrlandoHolidayHours()}<section class="container trust-panel" aria-label="Review status"><p><strong>Outing prices checked:</strong> December 11-16, 2026</p><p>Outing prices are the venues' own. Ages, "why go" and visit times are our estimates unless marked. We research online and have not visited.</p></section>
<section class="container page-section" id="orl-activity-comparison" aria-labelledby="compare"><div class="section-heading"><p class="eyebrow">Compare outings</p><h2 id="compare">12 Outings, Cheapest First</h2></div>
<p class="review-label">Totals are our estimates for 2 adults and kids 3 and 10, tickets only unless noted. Open a name for rules and sources.</p>
<p><strong>Where things are:</strong> Disney and International Drive are southwest of downtown. Leu Gardens, Loch Haven and Winter Park are north of it, and the spring is farther northwest. Check your drive first.</p>
<div class="comparison-scroll ds-table teen-ds" tabindex="0" role="region" aria-label="Orlando activity comparison"><table class="comparison-table"><thead><tr><th scope="col">Outing</th><th scope="col">Cost for 4</th><th scope="col">Why go</th><th scope="col">Time and area</th><th scope="col">Check first</th></tr></thead><tbody>
${rows.map(r=>`<tr><td role="rowheader"><a href="#${r.id}">${e(r.name)}</a></td><td><strong class="ds-fig">${e(r.cost)}</strong><br><small>${e(r.note)}</small></td><td>${e(r.why)}</td><td>${e(r.where)}</td><td>${e(r.check)}</td></tr>`).join("\n")}
</tbody></table></div></section>
<section class="container page-section" aria-labelledby="pick"><div class="section-heading"><p class="eyebrow">Quick picks</p><h2 id="pick">Pick by the Day You're Having</h2></div>
<div class="quick-pick-grid">
<article class="quick-pick"><span>Rainy day</span><strong><a href="#science-center">Science Center</a>, <a href="#crayola">Crayola</a> or <a href="#sea-life">SEA LIFE</a></strong><p>All indoors. The Science Center is closed most Wednesdays.</p></article>
<article class="quick-pick"><span>Needs a nap</span><strong><a href="#crayola">Crayola</a></strong><p>The only one we found that says you can leave and come back the same day.</p></article>
<article class="quick-pick"><span>Cheap day</span><strong><a href="#wekiwa">Wekiwa Springs</a> or <a href="#lake-eola">Lake Eola</a></strong><p>$6 a car for the spring. Lake Eola lists no entry price. <a href="${sources.springs}">Disney Springs parking</a> is free (read Dec 15, 2026).</p></article>
<article class="quick-pick"><span>Toddler and big kid</span><strong><a href="#science-center">Science Center</a></strong><p>It has a play area for 7 and under, plus exhibits for older kids.</p></article>
<article class="quick-pick"><span>One big day out</span><strong><a href="#kennedy">Kennedy Space Center</a></strong><p>About 50 miles each way, so leave early.</p></article>
</div></section>
<section class="container page-section" id="park-day" aria-labelledby="park-title"><div class="section-heading"><p class="eyebrow">Theme parks</p><h2 id="park-title">What 4 Theme Park Tickets Cost</h2></div>
<p class="review-label">Starting prices at our latest read, for 2 adults and kids 3 and 10. Your date may cost more.</p>
<div class="table-wrap ds-compare ds-compare-narrow park-prices" tabindex="0" role="region" aria-label="Orlando theme park ticket prices"><table><thead><tr><th scope="col">Park</th><th scope="col">4 tickets</th><th scope="col">Good to know</th></tr></thead><tbody>
${parkDays.map(p=>`<tr><th scope="row"><a href="${p.url}">${e(p.name)}</a></th><td class="ds-cost"><strong>${e(p.cost)}</strong><span>${e(p.basis)}</span></td><td>${e(p.note)} Read ${shortDate(p.read)}.</td></tr>`).join("\n")}
</tbody></table></div>
<figure class="licensed-photo"><img src="../images/legoland-florida-entrance.webp" width="1400" height="934" loading="lazy" decoding="async" alt="The LEGOLAND Florida entrance arch with a giant LEGO figure and a LEGO birthday cake in front of it."><figcaption>LEGOLAND Florida, an older photo. Photo: VisitCentralFL via <a href="https://commons.wikimedia.org/wiki/File:LEGOLAND%C2%AE_Florida_(8132540205).jpg">Wikimedia Commons</a>, <a href="https://creativecommons.org/licenses/by/2.0">CC BY 2.0</a>; resized.</figcaption></figure>
<h3>Epic Universe pass or tickets?</h3><p>For one trip, buy tickets. Prices are before tax, for ages 3 and up. Tickets were read on Universal's page and passes on news sites, December 21, 2026:</p><ul><li>Epic Universe only, one day: from $139.99 each, <strong>from ≈ $560 for 4</strong>.</li><li><a href="https://www.universalorlando.com/web/en/us/tickets-packages/park-tickets">3-day ticket</a>, one day at each of Universal's three theme parks: from $297 each, <strong>from $1,188 for 4</strong>. Busy dates cost more.</li><li>Bronze annual pass, the cheapest for the same parks: $599.99 each, <strong>about $2,400 for 4</strong> (Florida residents $449.99 each). In 2027 it is blocked March 15 to April 3, all of July, Thanksgiving week and December 18 to 31, among others.</li><li><a href="https://www.universalorlando.com/web/en/us/tickets-packages/annual-passes/uoap-types">Gold annual pass</a>, not blocked at these parks: $919.99 each, <strong>about $3,680 for 4</strong> (Florida residents $799.99 each), with free self-parking.</li><li>At the lowest 3-day price, Bronze costs less from a third such trip in 12 months and Gold from a fourth; sooner on pricier dates or for Florida residents.</li><li>Every Epic Universe visit on a pass needs a reservation. Pass visits to Epic begin January 4, 2027.</li></ul><p class="source-note">Passes went on sale to everyone on December 21, per <a href="https://blogmickey.com/2026/12/breaking-epic-universe-annual-passes-now-on-sale-to-everyone/">BlogMickey</a> and <a href="https://www.fantasylandnews.com/2026/12/21/universal-orlando-annual-pass-epic-universe-on-sale-general-public/">Fantasy Land News</a>, the source of these pass prices. Universal's own pass page says they are on sale to the general public and shows Gold at $919.99 ($799.99 for Florida residents), read December 27. Blocked dates: <a href="https://touringplans.com/blog/universal-orlando-annual-passes-with-epic-universe-now-available/">TouringPlans</a>.</p>
<p>Passes and sales we have priced are on our <a href="../deals/">family deal checks</a>.</p></section>
<section class="container page-section" id="split-day" aria-labelledby="split-title"><h2 id="split-title">Can You Leave for Lunch or a Nap?</h2><p>Rules for the three indoor picks. If coming back matters, ask before you leave.</p><div class="table-wrap ds-compare ds-compare-narrow park-prices nap-table" tabindex="0" role="region" aria-label="Leaving and coming back"><table><thead><tr><th scope="col">Indoor pick</th><th scope="col">Leave and come back?</th><th scope="col">Enough in 2 hours?</th><th scope="col">Food</th></tr></thead><tbody>
${activities.slice(0,3).map(r=>`<tr><th scope="row"><a href="#${r.id}">${e(r.name)}</a></th><td>${e(r.returnRule ?? "Not stated on the pages we read. Ask first.")}</td><td>${e(stay(r))}</td><td>${e(r.meal)}</td></tr>`).join("\n")}
</tbody></table></div></section>
<section class="container page-section" aria-labelledby="details-title"><h2 id="details-title">Prices, Rules and Sources</h2><p>Open a name for tickets by age, hours and the pages we read.</p>${details.map(r=>`<article><details class="activity-detail"><summary><h3>${e(r.name)}</h3></summary><p id="${r.id}"><strong>Tickets:</strong> ${e(r.tickets)}</p><p><strong>Plan:</strong> ${e(r.plan)}</p><p class="source-note">Sources, with the date we read each: ${sourceLine(r)}.</p></details></article>`).join("\n")}</section>
${orlandoAdmissionSection()}
<section class="container page-section" aria-labelledby="stay-title"><h2 id="stay-title">Where to Stay</h2><p><a href="../where-to-stay/orlando-family-hotels.html">Compare Orlando family hotels</a> by room size, kitchen, dated price and pool rules, or <a href="../where-to-stay/orlando-family-hotel-rooms.html">find a room by bed setup</a>.</p></section>
</main>${siteEnd("../", "things-to-do/orlando-with-kids.html")}</body></html>\n`);
}
export function writeOrlandoActivityPage(writeSite) {
  writeSite(activityPath,orlandoActivityPage());
  for (const name of ["admission-budget.mjs","orlando-admission-form.mjs"])
    writeSite(`shared/${name}`,readFileSync(new URL(`../../src/shared/${name}`,import.meta.url),"utf8"));
}
