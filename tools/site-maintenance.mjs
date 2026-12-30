import { readFile, writeFile, mkdir } from "node:fs/promises";
import { dirname, resolve } from "node:path";
import { fileURLToPath, pathToFileURL } from "node:url";
import { hotelEvidence, validDate } from "./hotel-evidence.mjs";
import { qualityReport, validateCatalogPaths } from "./page-quality.mjs";
import { activityEvidence, vegasActivityEvidence } from "./activity-evidence.mjs";
import { activityQualityReport, validateActivityPaths } from "./activity-quality.mjs";
import { activityCardEvidence, activityCardQualityReport, validateActivityCardPaths } from "./activity-card-quality.mjs";
import { planningPageEvidence, planningPageQualityReport } from "./planning-page-evidence.mjs";
import { audit, ageState, easternDate, modelRecords, permittedUrl, requireNewOutput } from "./evidence-audit.mjs";
import { reviewAudit } from "./weekly-evidence-review.mjs";
import { dcPath, dcPack, dcPrices } from "./page-generation/washington-dc-family-hotels-page.mjs";
import { bostonPath, bostonPackForDate, bostonPrices } from "./page-generation/boston-family-hotels-page.mjs";
import { pvPath, pvPack, pvPrices } from "./page-generation/puerto-vallarta-family-resorts-page.mjs";
import { londonPath, londonMaintenance } from "./page-generation/london-family-hotels-page.mjs";
import { screenRoomPack } from "./family-room-task.mjs";
import { bostonMuseumReviewClock } from "./boston-museum-admission.mjs";
import { parkPlazaPolicyClock } from "./boston-park-plaza-policy.mjs";
import { pvMealPolicyClock } from "./pv-meal-policy.mjs";
import { summitPolicyClock } from "./nyc-summit-policy.mjs";
import { momaReviewClock } from "./nyc-moma-budget.mjs";
import { ferryReviewClock } from "./nyc-ferry-budget.mjs";
import { omnyReviewClock } from "./nyc-omny-budget.mjs";
import { spygamesPolicyClock } from "./nyc-spygames-policy.mjs";
import { activityPath as orlandoActivityPath, orlandoActivityMaintenance } from "./page-generation/orlando-activity-data.mjs";
import { dcItineraryPath, dcItineraryMaintenance } from "./page-generation/washington-dc-itinerary-page.mjs";
import { bostonItineraryPath, bostonItineraryMaintenance } from "./page-generation/boston-itinerary-page.mjs";
import { thisWeekUrl } from "./page-generation/this-week-page.mjs";
import { allDealUrls } from "./page-generation/deals-pages.mjs";
import { legalSitemapUrls } from "./page-generation/legal-pages.mjs";
import { holidayParksUrl } from "./page-generation/holiday-parks-page.mjs";
import { holidayCityUrls } from "./page-generation/holiday-city-page.mjs";
import { skiUrls } from "./page-generation/ski-page.mjs";
import { resortUrls } from "./page-generation/resort-conditions-page.mjs";
import { holidayHotelStudyUrl } from "./page-generation/holiday-hotel-study-page.mjs";
import { dealRealityUrl } from "./page-generation/deal-reality-check-page.mjs";
import { findingsUrl } from "./page-generation/findings-hub-page.mjs";
import { passPricesUrl } from "./page-generation/pass-prices-finding-page.mjs";
import { cheapestTimeUrls } from "./page-generation/cheapest-time-page.mjs";
import { newsUrls } from "./page-generation/news-pages.mjs";
import { freeMuseumUrls } from "./page-generation/free-museum-days-page.mjs";
import { themeParkUrls } from "./page-generation/theme-parks-page.mjs";
import { babyAirlineUrls } from "./page-generation/flying-with-a-baby-page.mjs";
import { roomSetupsUrls } from "./page-generation/room-setups-page.mjs";

const ROOT = fileURLToPath(new URL("../", import.meta.url));
const UTILITY = ["https://familytripwise.com/", "https://familytripwise.com/about.html", "https://familytripwise.com/contributors/miles-rowan.html", "https://familytripwise.com/contributors/apoorva-garg.html", ...legalSitemapUrls];

export function validateCoverage(urls, groups) {
  if (!Array.isArray(urls) || new Set(urls).size !== urls.length) throw new Error("Invalid or duplicate canonical inventory");
  const owners = new Map();
  for (const [contract, pages] of Object.entries(groups)) for (const url of pages) {
    if (owners.has(url)) throw new Error(`Multiple maintenance owners: ${url}`);
    owners.set(url, contract);
  }
  if (owners.size !== urls.length || urls.some(url => !owners.has(url)) || [...owners.keys()].some(url => !urls.includes(url))) throw new Error("Unclassified or missing canonical page; add a reviewed maintenance contract");
  return urls.map(url => ({ url, contract: owners.get(url), applicability: owners.get(url) === "utility" ? "travel-decision-records-not-applicable" : "decision-records-covered-not-facts-verified" }));
}

export function policyReviewClocks({ today, teenAccess, transitEvidence }) {
  if (!validDate(today) || teenAccess?.evidence_class !== "OFFICIAL_VENUE_POLICY" ||
      !validDate(teenAccess.observed_on) || !validDate(teenAccess.next_review_due) ||
      !Array.isArray(teenAccess.sources) || !teenAccess.sources.length ||
      teenAccess.sources.some(source => source.observed_on !== teenAccess.observed_on))
    throw new Error("Invalid maintained venue policy clock");
  const interval = (Date.parse(teenAccess.next_review_due) - Date.parse(teenAccess.observed_on)) / 86400000;
  const policy = transitEvidence?.policy;
  if (!Number.isInteger(interval) || interval < 1 || interval > 365 ||
      !validDate(policy?.source?.inspected_on) || policy.source.evidence_class !== "OFFICIAL_TRANSIT_FARE_FACT" ||
      policy.source.status !== "body-inspected" || !Number.isInteger(policy.refresh_days) || policy.refresh_days < 1 || policy.refresh_days > 365)
    throw new Error("Invalid maintained transit or venue review interval");
  const records = [
    { id: "las-vegas-area15-under18", page_url: "https://familytripwise.com/things-to-do/las-vegas-with-teens.html", record_path: "docs/research/las-vegas-teen-access-2026-10-09.json", observed_on: teenAccess.observed_on, interval_days: interval, evidence_class: teenAccess.evidence_class, source_urls: teenAccess.sources.map(source => source.url) },
    { id: "dc-regular-rail-fare", page_url: `https://familytripwise.com/${dcPath}`, record_path: "docs/research/dc-family-transit-cost-2026-10-03.json", observed_on: policy.source.inspected_on, interval_days: policy.refresh_days, evidence_class: policy.source.evidence_class, source_urls: [policy.source.url] }
  ];
  return records.map(record => {
    for (const value of record.source_urls) {
      const url = new URL(value);
      if (typeof value !== "string" || url.protocol !== "https:" || url.username || url.password || url.port || url.search || url.hash)
        throw new Error("Unsafe policy clock source URL");
    }
    const freshness = ageState(record.observed_on, record.interval_days, today);
    return { ...record, evidence_state: today < record.observed_on ? "not-yet-observed-at-report-date" : "dated-records-available", freshness,
      next_step: freshness.state === "review-due" ? "review-current-official-policy-before-relying-on-it" : freshness.state === "future-date-review" ? "do-not-use-future-evidence-in-historical-report" : "preserve-dated-policy-until-named-change-or-review-due",
      limitation: "Review clock only, not a source reinspection, current admission/fare guarantee or automatic public fact renewal." };
  });
}

export async function maintenanceReport({ root = ROOT, today = easternDate() } = {}) {
  if (!validDate(today)) throw new Error("Invalid maintenance date");
  const hotels = hotelEvidence(), activities = [...activityEvidence(), ...vegasActivityEvidence()], cards = activityCardEvidence(), planning = planningPageEvidence();
  await validateCatalogPaths(hotels, root);
  await validateActivityPaths(activities, root);
  await validateActivityCardPaths(cards, root);
  const sitemap = await readFile(resolve(root, "site/sitemap.xml"), "utf8");
  const urls = [...sitemap.matchAll(/<loc>(.*?)<\/loc>/g)].map(match => match[1]);
  const groups = { hotel: [...new Set(hotels.map(record => record.page_url))], "activity-logistics": [...new Set(activities.map(record => record.page_url))], "activity-cards": cards.map(page => page.page_url), utility: UTILITY };
  groups["exact-room-comparison"] = [`https://familytripwise.com/${dcPath}`, `https://familytripwise.com/${bostonPath}`, `https://familytripwise.com/${pvPath}`, `https://familytripwise.com/${londonPath}`];
  groups["orlando-activity-constraints"] = [`https://familytripwise.com/${orlandoActivityPath}`];
  groups["dc-itinerary-official-facts"] = [`https://familytripwise.com/${dcItineraryPath}`];
  groups["boston-itinerary-official-facts"] = [`https://familytripwise.com/${bostonItineraryPath}`];
  // /this-week/ items carry their own observed_on and expires_on; expired items drop daily (tools/this-week.mjs).
  groups["fresh-items-daily-expiry"] = [thisWeekUrl];
  // /deals/ checks carry observed_on and expires_on; ended checks leave the hub daily (tools/this-week.mjs).
  // Ended checks leave the sitemap (OWNER D46 #5): the group is the deal URLs the sitemap lists.
  groups["deal-checks-daily-expiry"] = allDealUrls().filter(url => urls.includes(url));
  // R3 L1 (D72): the holiday deals finding is built from the same checks; each row's open/ended status follows its end date daily.
  groups["deal-checks-daily-expiry"].push(dealRealityUrl);
  // Theme park Christmas events: each park carries observed dates; ended parks drop and old prices show "check live" daily (tools/this-week.mjs).
  groups["holiday-parks-daily-expiry"] = [holidayParksUrl, ...holidayCityUrls(), ...skiUrls(), ...resortUrls()];
  // R1 step 6: holiday hotel study; each weekend leaves 7 days before it starts (tools/this-week.mjs re-renders daily).
  // Room-setups pages (owner D60): their family-of-4 weekend prices leave 7 days before the stay, re-rendered daily.
  groups["hotel-study-weekend-expiry"] = [holidayHotelStudyUrl, findingsUrl, ...roomSetupsUrls()];
  // G26 (D87): cheapest-time pages; each weekend leaves 7 days before it starts (tools/this-week.mjs re-renders daily).
  groups["hotel-study-weekend-expiry"].push(...cheapestTimeUrls());
  // Page lane (D88): free museum days; each date leaves the day after it passes, on every full build (daily deploy).
  groups["free-museum-days-daily-expiry"] = freeMuseumUrls();
  // Page lane (D88): theme parks with small kids; dated notes leave on their own, facts carry read dates (tools/theme-parks.test.mjs).
  groups["theme-parks-dated-records"] = themeParkUrls();
  // Page lane (D88): flying with a baby; airline rules carry read dates (tools/flying-with-a-baby.test.mjs).
  groups["flying-with-a-baby-dated-records"] = babyAirlineUrls();
  // R3 D73: Black Friday pass prices, frozen dated past reads (black-friday-pass-prices.json); refreshed in place each November.
  groups["frozen-dated-finding"] = [passPricesUrl];
  // D88: news stories: one dated record each (tools/page-generation/news-stories/), facts quoted with read dates.
  groups["news-dated-records"] = newsUrls();
  const dc = screenRoomPack(dcPack, dcPack.scenario, today, dcPrices);
  // A historical report cannot screen a pack that had not yet been observed.
  const bostonPack = bostonPackForDate(today);
  const boston = today < bostonPack.checked_on ? [] : screenRoomPack(bostonPack, bostonPack.scenario, today, bostonPrices.filter(price => price.checked_on <= today));
  const observedPvRecords = pvPack.records.filter(record => pvPack.sources[record.source_id].checked_on <= today);
  const observedPvSources = Object.fromEntries(observedPvRecords.map(record => [record.source_id, pvPack.sources[record.source_id]]));
  const observedPvPack = {...pvPack, records:observedPvRecords, sources:observedPvSources, checked_on:Object.values(observedPvSources).map(source=>source.checked_on).sort().at(-1)};
  const pv = !observedPvRecords.length ? [] : screenRoomPack(observedPvPack, pvPack.scenario, today, pvPrices.filter(price => price.checked_on <= today));
  for (const page of planning) (groups[page.type] ||= []).push(page.page_url);
  const pages = validateCoverage(urls, groups);
  for (const page of pages) {
    const url = new URL(page.url);
    if (url.origin !== "https://familytripwise.com" || url.search || url.hash) throw new Error("Unsafe canonical URL");
    await readFile(resolve(root, "site", url.pathname.endsWith("/") ? `${url.pathname.slice(1)}index.html` : url.pathname.slice(1)), "utf8");
  }
  const reports = { hotel: qualityReport(hotels, { today }), activity: activityQualityReport(activities, { today }), cards: activityCardQualityReport(cards, { today }), planning: planningPageQualityReport(planning, { today }) };
  const policies = policyReviewClocks({ today,
    teenAccess: JSON.parse(await readFile(resolve(root, "docs/research/las-vegas-teen-access-2026-10-09.json"), "utf8")),
    transitEvidence: JSON.parse(await readFile(resolve(root, "docs/research/dc-family-transit-cost-2026-10-03.json"), "utf8")) });
  policies.push(bostonMuseumReviewClock(today,JSON.parse(await readFile(resolve(root,"docs/research/boston-museum-return-policy-2026-10-09.json"),"utf8"))));
  policies.push(parkPlazaPolicyClock(today,JSON.parse(await readFile(resolve(root,"docs/research/boston-park-plaza-fifth-bed-2026-10-10.json"),"utf8"))));
  policies.push(pvMealPolicyClock(today,JSON.parse(await readFile(resolve(root,"docs/research/puerto-vallarta-child-meals-2026-10-10.json"),"utf8"))));
  policies.push(summitPolicyClock(today,JSON.parse(await readFile(resolve(root,"docs/research/new-york-city-summit-teen-access-2026-10-10.json"),"utf8"))));
  policies.push(momaReviewClock(today,JSON.parse(await readFile(resolve(root,"docs/research/nyc-moma-family-admission-2026-10-10.json"),"utf8"))));
  policies.push(ferryReviewClock(today,JSON.parse(await readFile(resolve(root,"docs/research/nyc-ferry-family-budget-2026-10-10.json"),"utf8"))));
  policies.push(omnyReviewClock(today,JSON.parse(await readFile(resolve(root,"docs/research/nyc-omny-family-budget-2026-10-10.json"),"utf8"))));
  policies.push(spygamesPolicyClock(today,JSON.parse(await readFile(resolve(root,"docs/research/nyc-spygames-minor-policy-2026-10-10.json"),"utf8"))));
  return { schema_version: 1, as_of: today, mode: "offline-maintenance-coverage", automatic_fact_renewal: false, automatic_publication: false,
    summary: { canonical_pages: pages.length, travel_pages: pages.filter(page => page.contract !== "utility").length, utility_pages: UTILITY.length, unclassified_pages: 0, contract_pages: Object.fromEntries(Object.entries(groups).map(([type, members]) => [type, members.length])),
      hotel_price_basis_gaps: reports.hotel.summary.unstructured_price_basis, hotel_due_price_records: reports.hotel.summary.due_price_records,
      activity_card_atomic_source_gaps: reports.cards.summary.atomic_source_gaps, planning_unmapped_decision_fields: reports.planning.summary.unmapped_decision_fields, planning_missing_page_source_notes: reports.planning.summary.missing_page_source_notes,
      policy_review_clocks: policies.length, policy_due_records: policies.filter(record => record.freshness.state === "review-due").length, policy_not_yet_observed: policies.filter(record => record.evidence_state === "not-yet-observed-at-report-date").length },
    policy_review_clocks: policies,
    orlando_activity_constraints: orlandoActivityMaintenance(today),
    dc_itinerary_facts: dcItineraryMaintenance(today),
    boston_itinerary_facts: bostonItineraryMaintenance(today),
    pages, contract_summaries: Object.fromEntries(Object.entries(reports).map(([type, report]) => [type, report.summary])), planning_pages: reports.planning.pages,
    exact_room_comparisons: [{ page_url: `https://familytripwise.com/${dcPath}`, model_path: "tools/page-generation/washington-dc-family-hotels-page.mjs", records: dc.map(room => ({ id: room.id, category: room.category, category_age: ageState(room.checked_on, dcPack.refresh_days, today), price_observed_on: room.price.observed_on, price_age: ageState(room.price.observed_on, 14, today), price_status: room.price.status, next_checks: room.next_checks })), limitation: "Scoped room and dated-price ownership, not all atomic facts verified; unknown child-age/fee/rest claims remain unresolved. No automatic source renewal or publication." },
      { page_url: `https://familytripwise.com/${bostonPath}`, model_path: "tools/page-generation/boston-family-hotels-page.mjs", evidence_state: today < bostonPack.checked_on ? "not-yet-observed-at-report-date" : "dated-records-available", records: boston.map(room => ({ id: room.id, category: room.category, category_age: ageState(room.checked_on, bostonPack.refresh_days, today), price_observed_on: room.price.observed_on, price_age: ageState(room.price.observed_on, 14, today), price_status: room.price.status, next_checks: room.next_checks })), limitation: "Four conditional categories, not all atomic facts verified. Park Plaza counts do not establish a child-age band; fees, bedding, rest and two category prices remain unresolved. Historical reports before the pack date cannot screen later evidence. No automatic renewal or publication." },
      { page_url: `https://familytripwise.com/${pvPath}`, model_path: "tools/page-generation/puerto-vallarta-family-resorts-page.mjs", evidence_state: pv.length ? "dated-records-available" : "not-yet-observed-at-report-date", records: pv.map(room => ({id:room.id,category:room.category,category_age:ageState(room.checked_on,pvPack.refresh_days,today),price_observed_on:room.price.observed_on,price_age:ageState(room.price.observed_on,14,today),price_status:room.price.status,next_checks:room.next_checks})), limitation:"Three conditional categories, two properties; Bahia Mita is a Nayarit regional control. The October 9 Sanctuary prices (November 8-13 stay) are withdrawn (Q17b); no category has a current price. Category-specific source clocks, unknown fees/bed allocation/rest/care and limited reviews retained; historical reports exclude future source records. No automatic renewal or publication." }],
    london_room_comparison: londonMaintenance(today),
    review_priorities: ["Reconcile current source conflicts and expired operational notices before aesthetic edits.", "Retain approximate nightly bands and their basis; research missing/stale room-party-date-fee observations first.", "Use source diffs only to queue named claim checks; never renew observations from hashes or retrieval success.", "Map age, access, weather and reset constraints without promoting them to safety or firsthand assurances."],
    limitations: ["Framework coverage is not atomic fact completeness or a fresh-publication certificate.", "Utility pages have an explicit non-travel classification, not invented destination records.", "The compact report references existing native adapters; run their detailed reports to inspect retained values and tasks.", "No public page, estimate, observation date or URL-specific measurement window is changed by this command.", "Weekly stability requires the next actual weekly run and claim reconciliation, not a same-day fixture or repeat."] };
}

export function validatePriorAudit(previous, allowedHosts) {
  const timestamp = value => typeof value === "string" && /^\d{4}-\d{2}-\d{2}T\d{2}:\d{2}:\d{2}\.\d{3}Z$/.test(value) && Number.isFinite(Date.parse(value)) && new Date(value).toISOString() === value;
  const dense = value => Array.isArray(value) && Array.from({ length: value.length }, (_, index) => Object.hasOwn(value, index)).every(Boolean);
  if (previous?.schema_version !== 1 || previous.mode !== "public-source-diff" || previous.factual_dates_renewed !== false || !timestamp(previous.collected_at) || !dense(previous.pages) || !previous.pages.length || !dense(previous.sources) || !previous.sources.length || previous.summary?.canonical_pages !== previous.pages.length || previous.summary?.sources !== previous.sources.length) throw new Error("Invalid or incomplete prior source audit");
  const pageUrls = previous.pages.map(page => page?.url);
  if (pageUrls.some(url => { try { const parsed = new URL(url); return parsed.origin !== "https://familytripwise.com" || parsed.search || parsed.hash; } catch { return true; } })) throw new Error("Invalid prior canonical identity");
  const states = new Set(["text-changed-review", "structured-price-changed-review", "text-unchanged", "retrieved-baseline", "unavailable-review", "challenge-or-empty-review", "unsupported-format-review", "size-limit-review", "access-denied-carried-forward", "deferred-limit", "not-fetched"]);
  const sourceKeys = new Set(["url", "pages", "final_url", "state", "http_status", "text_sha256", "price_sha256", "text_length", "fields", "price_candidates", "last_attempt_at", "reason", "content_type", "error_kind", "collection_deferred"]);
  for (const source of previous.sources) {
    if (!source || Object.keys(source).some(key => !sourceKeys.has(key)) || !states.has(source.state) || !dense(source.pages) || !source.pages.length || new Set(source.pages).size !== source.pages.length || source.pages.some(url => !pageUrls.includes(url))) throw new Error("Invalid prior source record");
    permittedUrl(source.url, allowedHosts);
    if (source.final_url) permittedUrl(source.final_url, allowedHosts);
    if (source.last_attempt_at !== undefined && source.last_attempt_at !== null && (!timestamp(source.last_attempt_at) || Date.parse(source.last_attempt_at) > Date.parse(previous.collected_at))) throw new Error("Invalid prior attempt timestamp");
    for (const key of ["text_sha256", "price_sha256"]) if (source[key] !== undefined && !/^[a-f0-9]{64}$/.test(source[key])) throw new Error("Invalid prior source hash");
    const exactKeys = (value, keys) => value && !Array.isArray(value) && typeof value === "object" && Object.keys(value).length === keys.length && keys.every(key => Object.hasOwn(value, key));
    if (Object.hasOwn(source, "fields") && (!dense(source.fields) || source.fields.some(field => !exactKeys(field, ["id", "state", "evidence_class"]) || typeof field.id !== "string" || !field.id.length || !["expected-text-present", "expected-text-missing-review"].includes(field.state) || field.evidence_class !== "EXTRACTION_CANDIDATE"))) throw new Error("Invalid prior extraction fields");
    if (Object.hasOwn(source, "price_candidates") && (!dense(source.price_candidates) || source.price_candidates.length > 10 || source.price_candidates.some(candidate => !exactKeys(candidate, ["price", "currency", "name", "room_party_dates_fees", "evidence_class"]) || typeof candidate.price !== "number" || !Number.isFinite(candidate.price) || candidate.price < 0 || typeof candidate.currency !== "string" || !candidate.currency.length || candidate.currency.length > 5 || !(candidate.name === null || (typeof candidate.name === "string" && candidate.name.length <= 100)) || candidate.room_party_dates_fees !== "UNVERIFIED" || candidate.evidence_class !== "STRUCTURED_PRICE_CANDIDATE"))) throw new Error("Invalid prior structured price candidates");
  }
  // Reuse identity and required-source checks before any collection can occur.
  reviewAudit(previous, { sources: [], collected_at: previous.collected_at }, { expectedUrls: pageUrls });
}

export async function maintenanceCycle({ root = ROOT, today = easternDate(), collect = false, previous = null, limit = 500, fetcher = fetch } = {}) {
  if (!Number.isInteger(limit) || limit < 1 || limit > 500) throw new Error("Source limit must be 1-500");
  let config;
  if (collect) {
    config = JSON.parse(await readFile(resolve(root, "ops/evidence-watch.json"), "utf8"));
    validatePriorAudit(previous, config.allowed_hosts);
  }
  const report = await maintenanceReport({ root, today });
  if (!collect) return { report, source_audit: null, source_review: null };
  const current = await audit(config, { root, today, collect, previous, limit, fetcher });
  const review = reviewAudit(current, previous, { expectedRecords: modelRecords(), expectedUrls: report.pages.map(page => page.url) });
  return { report, source_audit: current, source_review: review };
}

export function maintenanceOptions(args) {
  const options = { today: easternDate(), collect: false, limit: 500 };
  const names = { "--date": "today", "--output": "output", "--previous": "previousPath", "--audit-output": "auditOutput", "--review-output": "reviewOutput", "--limit": "limit" };
  const seen = new Set();
  for (let i = 0; i < args.length; i++) {
    const arg = args[i];
    if (seen.has(arg)) throw new Error(`Duplicate maintenance option: ${arg}`);
    seen.add(arg);
    if (arg === "--collect") options.collect = true;
    else if (names[arg] && args[i + 1] && !args[i + 1].startsWith("--")) options[names[arg]] = args[++i];
    else throw new Error(`Unknown or incomplete maintenance option: ${arg}`);
  }
  options.limit = Number(options.limit);
  if (!validDate(options.today) || !Number.isInteger(options.limit) || options.limit < 1 || options.limit > 500) throw new Error("Invalid maintenance date/limit");
  if (options.collect && (!options.output || !options.previousPath || !options.auditOutput || !options.reviewOutput)) throw new Error("Collection requires new report/audit/review outputs and --previous");
  if (!options.collect && (options.previousPath || options.auditOutput || options.reviewOutput || seen.has("--limit"))) throw new Error("Source options require explicit --collect");
  const outputs = [options.output, options.auditOutput, options.reviewOutput].filter(Boolean).map(path => resolve(path));
  if (new Set(outputs).size !== outputs.length || (options.previousPath && outputs.includes(resolve(options.previousPath)))) throw new Error("Output paths must be distinct and cannot replace the prior audit");
  return options;
}

async function main() {
  const options = maintenanceOptions(process.argv.slice(2));
  for (const path of [options.output, options.auditOutput, options.reviewOutput].filter(Boolean)) await requireNewOutput(resolve(path));
  const previous = options.previousPath ? JSON.parse(await readFile(options.previousPath, "utf8")) : null;
  const results = await maintenanceCycle({ ...options, previous });
  for (const [path, value] of [[options.output, results.report], [options.auditOutput, results.source_audit], [options.reviewOutput, results.source_review]]) if (path) {
    await mkdir(dirname(resolve(path)), { recursive: true });
    await writeFile(resolve(path), JSON.stringify(value, null, 2) + "\n", { flag: "wx" });
  }
  console.log(JSON.stringify({ ...results.report.summary, source_review: results.source_review?.summary || null, public_changes: false, output: options.output || null }, null, 2));
}
if (import.meta.url === pathToFileURL(process.argv[1] || "").href) main().catch(error => { console.error(error.message); process.exitCode = 1; });
