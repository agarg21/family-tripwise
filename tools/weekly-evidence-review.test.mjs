import test from "node:test";
import assert from "node:assert/strict";
import { readFile } from "node:fs/promises";
import { reviewAudit } from "./weekly-evidence-review.mjs";
import { modelRecords, requireNewOutput } from "./evidence-audit.mjs";
import { easternDate } from "./page-generation/sitemap.mjs";
import { cancunEvidence } from "../src/prototypes/cancun-resort-comparison/data.mjs";

const at = "2026-09-30T12:00:00Z";
const page = "https://familytripwise.com/example.html";
const url = "https://example.com/room";
const record = { id: "room", field: "room", page_url: page, verified_on: "2026-07-25", source_urls: [url], basis: "Historical room, unknown exact family", interval_days: 30 };
const current = (sources) => ({ collected_at: at, factual_dates_renewed: false, elapsed_seconds: 10, pages: [{ url: page, records: [{ ...record, freshness: { state: "review-due", due_on: "2026-08-24" } }] }], sources });
const previous = (sources) => ({ collected_at: "2026-09-29T12:00:00Z", sources });

test("review queue separates hash deltas, new baselines and unavailable evidence", () => {
  const sources = [{ url, pages: [page], state: "text-changed-review", text_sha256: "new", last_attempt_at: at }, { url: url + "/new", pages: [page], state: "retrieved-baseline", text_sha256: "baseline" }, { url: url + "/pdf", pages: [page], state: "unsupported-format-review" }];
  const report = reviewAudit(current(sources), previous([{ ...sources[0], text_sha256: "old" }]), { expectedRecords: [record], expectedUrls: [page] });
  assert.equal(report.summary.changed_sources, 1);
  assert.equal(report.summary.newly_inventoried_sources, 2);
  assert.equal(report.summary.collection_gaps, 1);
  assert.equal(report.summary.model_records_checked, 1);
  assert.equal(report.source_review_queue[0].priority, 1);
  assert.equal(report.field_review_queue[0].verified_on, "2026-07-25");
  assert.equal(report.automatic_fact_renewal, false);
  assert.equal(report.automatic_publication, false);
});

test("denials and deferred evidence preserve original attempts across repeats", () => {
  const old = { url, pages: [page], state: "unavailable-review", http_status: 403, last_attempt_at: "2026-09-29T12:00:00Z" };
  const carried = { ...old, state: "access-denied-carried-forward" };
  assert.equal(reviewAudit(current([carried]), previous([old])).summary.carried_denials, 1);
  assert.throws(() => reviewAudit(current([{ ...carried, last_attempt_at: at }]), previous([old])), /Denied source/);
  assert.throws(() => reviewAudit(current([]), previous([old])), /Required source missing|Prior denial absent/);
  const success = { ...old, http_status: 200, state: "text-changed-review", text_sha256: "retained" };
  const deferred = { ...success, collection_deferred: true };
  const report = reviewAudit(current([deferred]), previous([success]));
  assert.equal(report.summary.deferred_sources, 1);
  assert.equal(report.source_review_queue.length, 0);
  assert.equal(report.deferred_source_queue[0].classification, "deferred-no-new-evidence");
  assert.throws(() => reviewAudit(current([{ ...deferred, text_sha256: "new" }]), previous([success])), /Deferred evidence/);
});

test("newly deferred sources remain visible without becoming fresh evidence", () => {
  const report = reviewAudit(current([{ url, pages: [page], state: "deferred-limit" }]), previous([]));
  assert.equal(report.summary.deferred_sources, 1);
  assert.equal(report.summary.changed_sources, 0);
  assert.equal(report.summary.collection_gaps, 0);
  assert.equal(report.deferred_source_queue.length, 1);
  assert.equal(report.deferred_source_queue[0].last_attempt_at, null);
});

test("never-attempted sources can stay deferred across dated runs", () => {
  const old = { url, pages: [page], state: "deferred-limit" };
  const carried = { ...old, collection_deferred: true, last_attempt_at: null };
  const first = reviewAudit(current([carried]), previous([old]));
  assert.equal(first.summary.deferred_sources, 1);
  assert.equal(first.deferred_source_queue[0].last_attempt_at, null);
  const second = reviewAudit({ ...current([carried]), collected_at: "2026-10-07T12:00:00Z" }, { ...previous([carried]), collected_at: at });
  assert.equal(second.summary.deferred_sources, 1);
  assert.equal(second.summary.changed_sources, 0);
  assert.equal(second.deferred_source_queue[0].last_attempt_at, null);
});

test("missing page-linked and model-linked sources cannot pass coverage", () => {
  const input = current([{ url, pages: [page], state: "not-fetched" }]);
  input.pages[0].sources = [url, url + "/missing-page-source"];
  assert.throws(() => reviewAudit(input, previous([])), /Required source missing/);
  assert.throws(() => reviewAudit(current([]), previous([])), /Required source missing/);
});

test("missing pages, duplicate identities and model/date/basis drift fail closed", () => {
  assert.throws(() => reviewAudit(current([]), previous([]), { expectedUrls: [page, page + "/missing"] }), /coverage/);
  assert.throws(() => reviewAudit(current([{ url }, { url }]), previous([])), /Duplicate/);
  assert.throws(() => reviewAudit({ ...current([]), factual_dates_renewed: true }, previous([])), /renewal/);
  assert.throws(() => reviewAudit(current([]), previous([]), { expectedRecords: [{ ...record, verified_on: "2026-09-30" }] }), /drift/);
  assert.throws(() => reviewAudit(current([]), previous([]), { expectedRecords: [{ ...record, id: "missing" }] }), /Missing model/);
});

test("saved audit evidence cannot be overwritten", async () => {
  await assert.rejects(requireNewOutput(new URL("../ops/evidence-audits/2026-09-30.json", import.meta.url)), /already exists/);
});

test("saved all-page repeat reproduces its historical model and rejects later wording drift", async () => {
  const read = async (file) => JSON.parse(await readFile(new URL(`../ops/evidence-audits/${file}`, import.meta.url), "utf8"));
  const repeat = await read("2026-09-30-repeat.json"), baseline = await read("2026-09-30.json");
  const currentRecords = new Map(modelRecords().map((record) => [record.id, record]));
  const retainedRecords = repeat.pages.flatMap((p) => p.records).filter((record) => currentRecords.has(record.id)).map(({ freshness, ...record }) => record);
  const expectedUrls = baseline.pages.map((p) => p.url);
  const report = reviewAudit(repeat, baseline, { expectedRecords: retainedRecords, expectedUrls });
  const changed = [];
  const laterFeeChanges = [];
  const sanDiegoPriceChanges = [];
  const chicagoPriceChanges = [];
  const sanAntonioPriceChanges = [];
  const lasVegasPriceChanges = [];
  for (const record of retainedRecords) {
    const currentRecord = currentRecords.get(record.id);
    if (["room", "price", "activities"].some(name => record.id === `new-york-city-hotel-beacon-${name}`)) {
      assert.equal(currentRecord.verified_on, "2026-07-25");
      assert.equal(record.verified_on, currentRecord.verified_on);
      assert.ok(currentRecord.source_urls.includes("https://be.synxis.com/?Hotel=33053&Chain=1037"));
      assert.equal(currentRecord.source_refs.at(-1).checked_on, "2026-10-11");
      assert.match(currentRecord.source_refs.at(-1).id, /^NYC-BEACON-SUITE-2026-10-11-/);
      assert.equal(currentRecord.mapping_state, record.id.endsWith("-room") ? "disputed" : record.mapping_state);
      assert.match(currentRecord.basis, record.id.endsWith("-price") ? /date_specific_samples.*1271815/ : record.id.endsWith("-room") ? /compact_booking_beds.*4 Double beds/ : /renovation|published-notice/);
      assert.deepEqual({ ...record, basis: currentRecord.basis, source_urls: currentRecord.source_urls, source_refs: currentRecord.source_refs, mapping_state: currentRecord.mapping_state }, currentRecord);
      if (record.id.endsWith("-price")) changed.push(record.id);
    } else if (record.id === "new-york-city-radio-city-apartments-room" || record.id === "new-york-city-radio-city-apartments-price") {
      assert.equal(currentRecord.verified_on, "2026-07-25");
      assert.equal(record.verified_on, currentRecord.verified_on);
      assert.ok(currentRecord.source_urls.includes("https://radiocityapartments.book.pegsbe.com/"));
      assert.equal(currentRecord.source_refs.at(-1).checked_on, "2026-10-11");
      assert.equal(currentRecord.source_refs.at(-1).id, "NYC-RADIO-CITY-2026-10-11");
      const room = record.id.endsWith("-room");
      assert.equal(currentRecord.mapping_state, room ? "disputed" : record.mapping_state);
      assert.match(currentRecord.basis, room ? /room_page_beds.*two twins.*booking_beds.*two double beds/i : /date_specific_samples.*425114/);
      assert.deepEqual({ ...record, basis: currentRecord.basis, source_urls: currentRecord.source_urls, source_refs: currentRecord.source_refs, mapping_state: currentRecord.mapping_state }, currentRecord);
      if (!room) changed.push(record.id);
    } else if (["room", "price"].some(name => record.id === `new-york-city-tryp-by-wyndham-new-york-city-times-square-midtown-${name}`)) {
      assert.equal(currentRecord.verified_on, "2026-07-25");
      assert.equal(record.verified_on, currentRecord.verified_on);
      assert.equal(currentRecord.source_refs.at(-1).checked_on, "2026-10-11");
      assert.equal(currentRecord.source_refs.at(-1).id, "NYC-TRYP-FAMILY-2026-10-11");
      assert.match(currentRecord.basis, record.id.endsWith("-room") ? /TRYP FAMILY.*published_capacity.*8/ : /date_specific_samples.*315433/);
      assert.deepEqual({ ...record, basis: currentRecord.basis, source_urls: currentRecord.source_urls, source_refs: currentRecord.source_refs }, currentRecord);
      if (record.id.endsWith("-price")) changed.push(record.id);
    } else if (record.id === "cancun-grand-family-suite-fees") {
      // G18 Cancun (2026-11-06): the tax line described a withdrawn sample; only that wording may differ.
      assert.match(record.basis, /dated sample includes displayed taxes/); assert.doesNotMatch(currentRecord.basis, /dated sample includes/);
      assert.deepEqual({ ...record, basis: currentRecord.basis }, currentRecord);
    } else if (record.id.startsWith("new-york-city-") && record.field === "nightly-price") {
      assert.notEqual(record.basis, currentRecord.basis);
      assert.equal(record.verified_on, currentRecord.verified_on);
      assert.deepEqual({ ...record, basis: currentRecord.basis }, currentRecord);
      changed.push(record.id);
    } else if (record.id.startsWith("chicago-") && /-(room|activities|fees|pool|parking|breakfast)$/.test(record.id) && record.basis !== currentRecord.basis) {
      // G18 (2026-11-05): official re-read corrected room, fee and strength lines; only the wording may differ.
      assert.deepEqual({ ...record, basis: currentRecord.basis }, currentRecord);
    } else if (record.id.startsWith("new-york-city-") && /-(room|activities)$/.test(record.id) && record.basis !== currentRecord.basis) {
      // G18 (2026-11-05): official re-read corrected a few room and strength lines; only the wording may differ.
      assert.deepEqual({ ...record, basis: currentRecord.basis }, currentRecord);
    } else if (record.id.startsWith("san-diego-") && record.field === "nightly-price" && record.basis !== currentRecord.basis) {
      // Q07 (2026-10-27) replaced unobserved San Diego bands with Check live rate; observation dates are unchanged.
      assert.equal(record.verified_on, currentRecord.verified_on);
      assert.match(currentRecord.basis, /Check live rate/);
      assert.deepEqual({ ...record, basis: currentRecord.basis }, currentRecord);
      sanDiegoPriceChanges.push(record.id);
    } else if (record.id.startsWith("chicago-") && record.field === "nightly-price" && record.basis !== currentRecord.basis) {
      // Q08 (2026-10-27) replaced unobserved Chicago bands with Check live rate; observation dates are unchanged.
      assert.equal(record.verified_on, currentRecord.verified_on);
      assert.match(currentRecord.basis, /Check live rate/);
      assert.deepEqual({ ...record, basis: currentRecord.basis }, currentRecord);
      chicagoPriceChanges.push(record.id);
    } else if (record.id.startsWith("san-antonio-") && /-(room|activities)$/.test(record.id) && record.basis !== currentRecord.basis) {
      // G13 (2026-12-08): official re-read corrected San Antonio room and strength lines; only the wording may differ.
      if (record.id.endsWith("wild-oak-ranch-room")) assert.match(currentRecord.basis, /the July 26 sample is not a five-person quote/);
      assert.deepEqual({ ...record, basis: currentRecord.basis }, currentRecord);
    } else if (record.id === "san-antonio-hyatt-vacation-club-at-wild-oak-ranch-room") {
      // Q18 (2026-10-31): the five-guest check now says "sample" because the planning band was retired; nothing else changed.
      assert.equal(currentRecord.basis.replace("the July 26 sample is not", "the July 26 planning band is not"), record.basis);
      assert.deepEqual({ ...record, basis: currentRecord.basis }, currentRecord);
    } else if (record.id.startsWith("san-antonio-") && record.field === "nightly-price" && record.basis !== currentRecord.basis) {
      // Q18 (2026-10-31) replaced unobserved San Antonio bands with Check live rate; observation dates are unchanged.
      assert.equal(record.verified_on, currentRecord.verified_on);
      assert.match(currentRecord.basis, /Check live rate/);
      assert.deepEqual({ ...record, basis: currentRecord.basis }, currentRecord);
      sanAntonioPriceChanges.push(record.id);
    } else if (record.id.startsWith("las-vegas-") && record.field === "nightly-price" && record.basis !== currentRecord.basis) {
      // Q18 (2026-10-31) replaced unobserved Las Vegas bands with Check live rate; observation dates are unchanged.
      assert.equal(record.verified_on, currentRecord.verified_on);
      assert.match(currentRecord.basis, /Check live rate/);
      assert.deepEqual({ ...record, basis: currentRecord.basis }, currentRecord);
      lasVegasPriceChanges.push(record.id);
    } else if (["san-diego-la-jolla-shores-hotel-fees", "san-diego-loews-coronado-bay-resort-fees"].includes(record.id)) {
      assert.equal(record.verified_on, "2026-08-17");
      assert.equal(record.mapping_state, "disputed");
      const loews = record.id === "san-diego-loews-coronado-bay-resort-fees";
      assert.equal(currentRecord.verified_on, loews ? "2026-10-06" : "2026-10-05");
      assert.equal(currentRecord.mapping_state, "known");
      assert.equal(currentRecord.evidence_path, loews ? "docs/research/loews-coronado-fees-2026-10-06.json" : "docs/research/la-jolla-shores-fees-2026-10-05.json");
      assert.equal(currentRecord.interval_days, record.interval_days);
      assert.notEqual(currentRecord.basis, record.basis);
      laterFeeChanges.push(record.id);
    } else if (record.id === "san-diego-the-dana-on-mission-bay-fees") {
      assert.equal(record.verified_on, "2026-09-27");
      assert.equal(record.mapping_state, "known");
      assert.equal(currentRecord.verified_on, "2026-10-08");
      assert.equal(currentRecord.mapping_state, "known");
      assert.equal(currentRecord.evidence_path, "docs/research/dana-fee-hold-2026-10-08.json");
      assert.equal(currentRecord.interval_days, record.interval_days);
      assert.notEqual(currentRecord.basis, record.basis);
      laterFeeChanges.push(record.id);
    } else if (record.id === "cancun-finest-family-suite-price") {
      assert.equal(record.verified_on, "2026-09-27");
      assert.equal(currentRecord.verified_on, "2026-10-11");
      assert.match(record.basis, /amount_from\":843/);
      assert.match(currentRecord.basis, /amount_from\":1177/);
      assert.match(currentRecord.basis, /children aged 3, 7 and 12/);
      assert.equal(record.evidence_class, "OFFICIAL_PROPERTY_FACT");
      assert.equal(currentRecord.evidence_class, "BOOKING_CHECK");
      assert.deepEqual({ ...record, verified_on: currentRecord.verified_on, basis: currentRecord.basis, source_urls: currentRecord.source_urls, evidence_class: currentRecord.evidence_class }, currentRecord);
    } else if (record.id === "cancun-grand-family-suite-price") {
      assert.equal(record.verified_on, "2026-09-27");
      assert.equal(currentRecord.verified_on, "2026-10-11");
      assert.match(record.basis, /amount_from\":1638/);
      assert.match(currentRecord.basis, /amount_from\":1945/);
      assert.match(currentRecord.basis, /not a non-offer rate or proof of savings/);
      assert.notEqual(record.basis, currentRecord.basis);
      assert.deepEqual({ ...record, verified_on: currentRecord.verified_on, basis: currentRecord.basis, source_urls: currentRecord.source_urls }, currentRecord);
    } else if (record.id === "cancun-sunscape-family-junior-suite-price") {
      assert.equal(record.verified_on, "2026-09-27");
      assert.equal(currentRecord.verified_on, "2026-10-11");
      assert.match(record.basis, /amount_from\":330/);
      assert.match(currentRecord.basis, /amount_from\":311/);
      assert.match(currentRecord.basis, /Child-offer eligibility conflicts/);
      assert.notEqual(record.basis, currentRecord.basis);
      assert.deepEqual({ ...record, verified_on: currentRecord.verified_on, basis: currentRecord.basis }, currentRecord);
    } else if (record.id === "cancun-royalton-splash-two-bedroom-price") {
      assert.equal(record.verified_on, "2026-09-27");
      assert.equal(currentRecord.verified_on, "2026-10-11");
      assert.match(record.basis, /amount_from\":1035.73/);
      assert.match(currentRecord.basis, /amount_from\":997.7/);
      assert.match(currentRecord.basis, /category continuity and sleeping layout need confirmation/);
      assert.deepEqual({ ...record, verified_on: currentRecord.verified_on, basis: currentRecord.basis }, currentRecord);
    } else if (record.id === "cancun-royalton-splash-two-bedroom-room") {
      assert.equal(currentRecord.verified_on, record.verified_on);
      assert.match(currentRecord.basis, /On October 11 the same LXUU2 booking code/);
      assert.ok(currentRecord.source_urls.includes(cancunEvidence.sources.R4));
      assert.deepEqual({ ...record, basis: currentRecord.basis, source_urls: currentRecord.source_urls }, currentRecord);
    } else if (record.id === "orlando-holiday-inn-price" || record.id === "orlando-cabana-bay-price" || record.id === "orlando-art-of-animation-price") {
      // Q17b (2026-10-31): the October 11 Nov 2026 booking samples were withdrawn; the current record is the page's
      // Google Hotels listing (G18: Fri-Sun Jan 22-24 nights, until it drops 2027-01-15), with its own research file and no source URL.
      const listed = (process.env.FT_BUILD_DATE || easternDate()) < "2027-01-15";
      assert.equal(record.verified_on, record.id === "orlando-holiday-inn-price" ? "2026-09-27" : null);
      assert.equal(currentRecord.verified_on, listed ? "2026-11-22" : null);
      if (listed) {
        assert.match(currentRecord.basis, /google-hotels-one-night-listing/);
        assert.match(currentRecord.basis, { "orlando-holiday-inn-price": /amount_from\":179,\"amount_to\":202/, "orlando-cabana-bay-price": /amount_from\":279,\"amount_to\":326/, "orlando-art-of-animation-price": /amount_from\":540,\"amount_to\":540/ }[record.id]);
        assert.equal(currentRecord.evidence_path, "docs/research/g18-orlando-hotel-prices-2026-11-22.md");
      }
      assert.doesNotMatch(currentRecord.basis, /151\.88|202\.73|ages not entered/);
      assert.deepEqual({ ...record, verified_on: currentRecord.verified_on, basis: currentRecord.basis, mapping_state: currentRecord.mapping_state, source_urls: currentRecord.source_urls, evidence_path: currentRecord.evidence_path }, currentRecord);
    } else if (record.id === "orlando-cabana-bay-fees") {
      assert.equal(currentRecord.verified_on, record.verified_on);
      assert.equal(currentRecord.verified_on, "2026-09-24");
      assert.match(record.basis, /Published overnight parking/);
      assert.match(currentRecord.basis, /billing frequency/);
      assert.match(currentRecord.basis, /Parking wording observed October 11, 2026/);
      assert.deepEqual({ ...record, basis: currentRecord.basis }, currentRecord);
    } else if (record.id === "cancun-ziva-ocean-view-double-activities") {
      assert.equal(record.verified_on, "2026-09-23");
      assert.equal(record.mapping_state, "unknown");
      assert.equal(currentRecord.verified_on, "2026-10-11");
      assert.equal(currentRecord.interval_days, 7);
      assert.equal(currentRecord.date_basis, "field-observation");
      assert.deepEqual(currentRecord.source_urls, [cancunEvidence.sources.Z4]);
      assert.match(currentRecord.basis, /KidZ Club.*@Moods Lounge and Club/);
      assert.match(currentRecord.basis, /admission remains unconfirmed/);
    } else assert.deepEqual(record, currentRecord);
  }
  assert.equal(changed.length, 12);
  assert.equal(sanDiegoPriceChanges.length, 12);
  assert.equal(chicagoPriceChanges.length, 10);
  assert.equal(sanAntonioPriceChanges.length, 12);
  assert.equal(lasVegasPriceChanges.length, 10);
  assert.deepEqual(laterFeeChanges, ["san-diego-loews-coronado-bay-resort-fees", "san-diego-la-jolla-shores-hotel-fees", "san-diego-the-dana-on-mission-bay-fees"]);
  assert.throws(() => reviewAudit(repeat, baseline, { expectedRecords: modelRecords(), expectedUrls }), /Model\/date\/basis drift: san-diego-bahia-resort-hotel-price/);
  const sanDiegoPricesRestored = modelRecords().map(record => [...sanDiegoPriceChanges, ...chicagoPriceChanges, ...sanAntonioPriceChanges, ...lasVegasPriceChanges].includes(record.id) ? retainedRecords.find(prior => prior.id === record.id) : record);
  assert.throws(() => reviewAudit(repeat, baseline, { expectedRecords: sanDiegoPricesRestored, expectedUrls }), /Model\/date\/basis drift: san-diego-loews-coronado-bay-resort-fees/);
  const priorLoews = retainedRecords.find(record => record.id === "san-diego-loews-coronado-bay-resort-fees");
  const loewsRestored = sanDiegoPricesRestored.map(record => record.id === priorLoews.id ? priorLoews : record);
  assert.throws(() => reviewAudit(repeat, baseline, { expectedRecords: loewsRestored, expectedUrls }), /Model\/date\/basis drift: san-diego-la-jolla-shores-hotel-fees/);
  const priorFee = retainedRecords.find(record => record.id === "san-diego-la-jolla-shores-hotel-fees");
  const feeRestored = loewsRestored.map(record => record.id === priorFee.id ? priorFee : record);
  assert.throws(() => reviewAudit(repeat, baseline, { expectedRecords: feeRestored, expectedUrls }), /Model\/date\/basis drift: san-diego-the-dana-on-mission-bay-fees/);
  const priorDana = retainedRecords.find(record => record.id === "san-diego-the-dana-on-mission-bay-fees");
  const danaRestored = feeRestored.map(record => record.id === priorDana.id ? priorDana : record);
  assert.throws(() => reviewAudit(repeat, baseline, { expectedRecords: danaRestored, expectedUrls }), /Model\/date\/basis drift: (?:chicago|new-york-city)-/);
  assert.deepEqual(report, await read("2026-09-30-review.json"));
  assert.equal(report.summary.canonical_pages, 31);
  assert.equal(report.summary.sources, 455);
  assert.equal(report.summary.newly_inventoried_sources, 123);
  assert.equal(report.summary.deferred_sources, 0);
  assert.equal(report.summary.model_records_checked, 390);
});
