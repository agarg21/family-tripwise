import assert from "node:assert/strict";
import { readFile } from "node:fs/promises";
import test from "node:test";
import { GA_START, PAGE_TYPES, PROPERTY, IN_APP, IN_APP_FROM, directInAppRequest, foldInApp, foldPages, foldSections, normalizePath, publishedPaths, renderMarkdown, rowsOf, shortSessionsByChannel, snapshotWindow, validateMarkdown } from "./ga-snapshot.mjs";

test("reads the familytripwise.com property from the tag's first live day", () => {
  assert.equal(PROPERTY, "properties/571523088");
  assert.equal(GA_START, "2026-12-25");
});

test("window covers finished New York days, never before GA_START, at most 28 days", () => {
  assert.equal(snapshotWindow(new Date("2026-12-26T03:00:00Z")), null, "Dec 25 ET not finished yet");
  assert.deepEqual(snapshotWindow(new Date("2026-12-26T12:00:00Z")), { startDate: "2026-12-25", endDate: "2026-12-25" });
  assert.deepEqual(snapshotWindow(new Date("2027-03-01T12:00:00Z")), { startDate: "2027-02-01", endDate: "2027-02-28" });
});

test("short sessions are counted per channel from fine rows", () => {
  const rows = rowsOf({ rows: [
    { dimensionValues: [{ value: "Direct" }], metricValues: [{ value: "1" }, { value: "0.4" }] },
    { dimensionValues: [{ value: "Direct" }], metricValues: [{ value: "1" }, { value: "40" }] },
    { dimensionValues: [{ value: "Organic Search" }], metricValues: [{ value: "2" }, { value: "3" }] },
  ] }, ["sessionDefaultChannelGroup"], ["sessions", "userEngagementDuration"]);
  const map = shortSessionsByChannel(rows);
  assert.deepEqual(map.get("Direct"), { sessions: 2, short: 1 });
  assert.deepEqual(map.get("Organic Search"), { sessions: 2, short: 2 });
});

test("a reader's later engagement stays in their day group, so they are not counted short", async () => {
  const src = await readFile(new URL("./ga-snapshot.mjs", import.meta.url), "utf8");
  assert.match(src, /fineDims = \["sessionDefaultChannelGroup", "date",/);
  assert.doesNotMatch(src, /"dateHourMinute"/);
  // One session read for 3 minutes: GA reports its seconds in the same day row.
  const map = shortSessionsByChannel([{ sessionDefaultChannelGroup: "Direct", sessions: 1, userEngagementDuration: 180 }]);
  assert.deepEqual(map.get("Direct"), { sessions: 1, short: 0 });
});

test("unpublished paths and query strings fold into other", () => {
  assert.equal(normalizePath("/index.html"), "/");
  assert.equal(normalizePath("/deals/index.html?utm=x"), "/deals/");
  const allowed = new Set(["/", "/deals/"]);
  const folded = foldPages([
    { pagePath: "/", screenPageViews: 5, userEngagementDuration: 50 },
    { pagePath: "/deals/?fbclid=abc", screenPageViews: 2, userEngagementDuration: 4 },
    { pagePath: "/secret-test.html", screenPageViews: 3, userEngagementDuration: 1 },
  ], allowed, 1);
  assert.deepEqual(folded.top, [{ path: "/", views: 5, seconds: 50 }]);
  assert.deepEqual(folded.other, { views: 5, seconds: 5 });
  assert.equal(folded.rest, 1);
});

test("section names outside the script's fixed pattern become other", () => {
  const out = foldSections([
    { "customEvent:section": "answer", "customEvent:page_type": "hotel", eventCount: 2, "customEvent:seconds": 30 },
    { "customEvent:section": "Some Name <x>", "customEvent:page_type": "spam-kind", eventCount: 1, "customEvent:seconds": 5 },
  ]);
  assert.deepEqual(out.map((r) => r.section), ["answer", "other"]);
  assert.deepEqual(out.map((r) => r.page_type), ["hotel", "other"]);
});

test("rendered snapshot passes the public boundary; ids and unpublished paths fail it", async () => {
  const allowed = await publishedPaths();
  assert.ok(allowed.has("/") && allowed.has("/about.html"));
  const tag = await readFile(new URL("../site/analytics.js", import.meta.url), "utf8");
  const fn = tag.slice(tag.indexOf("function pageType"), tag.indexOf("var pt = pageType"));
  for (const kind of fn.matchAll(/return "([a-z-]+)";/g)) assert.ok(PAGE_TYPES.has(kind[1]), `page_type ${kind[1]} known`);
  const snap = {
    date: "2026-12-26", collected_at: "2026-12-26T11:40Z", window: { startDate: "2026-12-25", endDate: "2026-12-25" },
    totals: [{ label: "x", sessions: 3, engagedSessions: 1, activeUsers: 3, screenPageViews: 4, userEngagementDuration: 20 }],
    channels: [{ channel: "Direct", sessions: 3, engaged: 1, short: 2 }],
    pages: { top: [{ path: "/", views: 4, seconds: 20 }], rest: 0, other: { views: 0, seconds: 0 } },
    sections: [], events: [{ name: "click", count: 1 }],
  };
  const text = renderMarkdown(snap);
  assert.ok(validateMarkdown(text, allowed));
  assert.match(text, /\| Direct \| 3 \| 1 \| 2 \(67%\) \|/);
  assert.match(text, /Not available from the API this run\./);
  // Owner D70: Direct split by in_app, app names only; the app list matches the tag's.
  const apps = new Set([...tag.slice(tag.indexOf("function inApp"), tag.indexOf("var app = inApp")).matchAll(/return "([a-z_]+)";/g)].map((m) => m[1]));
  assert.deepEqual([...apps].sort(), [...IN_APP].sort());
  const folded = foldInApp([{ "customEvent:in_app": "facebook", sessions: 2 }, { "customEvent:in_app": "(not set)", sessions: 5 }, { "customEvent:in_app": "Mozilla/5.0 x", sessions: 1 }, { "customEvent:in_app": "none", sessions: 2 }]);
  assert.deepEqual(folded, [{ app: "not set", sessions: 5 }, { app: "facebook", sessions: 2 }, { app: "none", sessions: 2 }, { app: "other", sessions: 1 }]);
  const withApps = renderMarkdown({ ...snap, direct_in_app: folded });
  assert.ok(validateMarkdown(withApps, allowed));
  assert.match(withApps, /\| facebook \| 2 \|/);
  // Live defect 12-29: the split counts only visit_app events (the carrier of in_app) and says from when it is valid.
  assert.match(withApps, /from the visit_app event; valid from 2026-12-30 only/);
  const req = directInAppRequest([{ startDate: "2026-12-01", endDate: "2026-12-30" }]);
  assert.deepEqual(req.dimensionFilter.andGroup.expressions.map((x) => [x.filter.fieldName, x.filter.stringFilter.value]), [["sessionDefaultChannelGroup", "Direct"], ["eventName", "visit_app"]]);
  assert.equal(IN_APP_FROM, "2026-12-30");
  assert.deepEqual(req.dateRanges, [{ startDate: "2026-12-30", endDate: "2026-12-30" }]);
  assert.equal(directInAppRequest([{ startDate: "2027-01-02", endDate: "2027-01-29" }]).dateRanges[0].startDate, "2027-01-02");
  assert.doesNotMatch(withApps, /Mozilla/);
  assert.throws(() => validateMarkdown(text.replace("| / |", "| /not-a-page.html |"), allowed), /unpublished/);
  assert.throws(() => validateMarkdown(`${text}\nclient_id 123`, allowed), /id or credential/);
});

test("daily workflow runs the tests, uses the read-only secret and commits only ops/ga-snapshots", async () => {
  const yml = await readFile(new URL("../.github/workflows/ga-snapshot.yml", import.meta.url), "utf8");
  assert.match(yml, /node --test tools\/ga-snapshot\.test\.mjs/);
  assert.match(yml, /secrets\.GSC_SERVICE_ACCOUNT_JSON/);
  assert.match(yml, /git add -- ops\/ga-snapshots/);
  assert.doesNotMatch(yml, /--force|git rebase|--rebase\b/);
});
