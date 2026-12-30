// Daily totals-only Google Analytics snapshot (QUEUE G21 step 4; owner D69; docs/plan/analytics-2026-12.md).
// Reads GA4 property 571523088 with the read-only service account in GSC_SERVICE_ACCOUNT_JSON (Viewer on the property)
// and writes ops/ga-snapshots/YYYY-MM-DD.md. The repository is public, so the file holds totals only:
// no user, client or session ids, no locations, no devices, no query strings; page paths that are not published
// pages are summed as "other". Section names are the page script's own fixed names (site/analytics.js).
// GA numbers orient; they do not replace Search Console for search decisions (doctrine §6a).
import { createSign } from "node:crypto";
import { mkdir, readFile, writeFile } from "node:fs/promises";
import { fileURLToPath } from "node:url";
import { join, resolve } from "node:path";

const rootDir = fileURLToPath(new URL("../", import.meta.url));
const outputDir = join(rootDir, "ops", "ga-snapshots");
export const PROPERTY = "properties/571523088";
export const GA_START = "2026-12-25"; // first full live day of the tag (27bf4389)
export const WINDOW_DAYS = 28;
export const SHORT_SECONDS = 2;
export const TOP_PAGES = 25;

function base64url(value) {
  return Buffer.from(value).toString("base64").replace(/=/g, "").replace(/\+/g, "-").replace(/\//g, "_");
}

function assertion(credentials, nowSeconds = Math.floor(Date.now() / 1000)) {
  const header = base64url(JSON.stringify({ alg: "RS256", typ: "JWT" }));
  const claims = base64url(JSON.stringify({
    iss: credentials.client_email,
    scope: "https://www.googleapis.com/auth/analytics.readonly",
    aud: "https://oauth2.googleapis.com/token",
    iat: nowSeconds,
    exp: nowSeconds + 3600,
  }));
  const signer = createSign("RSA-SHA256");
  signer.update(`${header}.${claims}`);
  signer.end();
  return `${header}.${claims}.${base64url(signer.sign(credentials.private_key))}`;
}

async function accessToken(credentials) {
  const response = await fetch("https://oauth2.googleapis.com/token", {
    method: "POST",
    headers: { "Content-Type": "application/x-www-form-urlencoded" },
    body: new URLSearchParams({ grant_type: "urn:ietf:params:oauth:grant-type:jwt-bearer", assertion: assertion(credentials) }),
    signal: AbortSignal.timeout(30_000),
  });
  const payload = await response.json();
  if (!response.ok || !payload.access_token) throw new Error(`OAuth token exchange failed (${response.status}).`);
  return payload.access_token;
}

// Eastern calendar date (the property's time zone is New York).
export function easternDate(now = new Date()) {
  return new Intl.DateTimeFormat("en-CA", { timeZone: "America/New_York", year: "numeric", month: "2-digit", day: "2-digit" }).format(now);
}

function addDays(iso, days) {
  const d = new Date(`${iso}T00:00:00Z`);
  d.setUTCDate(d.getUTCDate() + days);
  return d.toISOString().slice(0, 10);
}

// Window: the last 28 finished Eastern days, never before the tag's first live day. Null before one full day exists.
export function snapshotWindow(now = new Date(), start = GA_START) {
  const endDate = addDays(easternDate(now), -1);
  if (endDate < start) return null;
  const earliest = addDays(endDate, -(WINDOW_DAYS - 1));
  return { startDate: earliest > start ? earliest : start, endDate };
}

const num = (v) => Number(v ?? 0) || 0;

export function rowsOf(report, dims, mets) {
  return (report?.rows ?? []).map((row) => {
    const out = {};
    dims.forEach((name, i) => { out[name] = row.dimensionValues?.[i]?.value ?? ""; });
    mets.forEach((name, i) => { out[name] = num(row.metricValues?.[i]?.value); });
    return out;
  });
}

// Sessions whose engaged time averages under 2 s ("likely automated"), by channel. GA4 has no per-session duration
// dimension, so rows are grouped as finely as the API allows without ids (channel × day × landing page × device
// class × browser × OS; a day, not a minute, so engagement reported later in a visit stays in its group); at this
// site's traffic most such groups are one session. Approximate, and labelled so.
export function shortSessionsByChannel(rows) {
  const byChannel = new Map();
  for (const row of rows) {
    const channel = row.sessionDefaultChannelGroup || "Unassigned";
    const entry = byChannel.get(channel) ?? { sessions: 0, short: 0 };
    entry.sessions += row.sessions;
    if (row.sessions > 0 && row.userEngagementDuration / row.sessions < SHORT_SECONDS) entry.short += row.sessions;
    byChannel.set(channel, entry);
  }
  return byChannel;
}

export function normalizePath(path) {
  const p = String(path || "").split(/[?#]/)[0];
  if (p === "/index.html") return "/";
  return p.replace(/\/index\.html$/, "/");
}

// Page rows: sitemap paths only (spec step 4), everything else summed as "other".
export function foldPages(rows, allowedPaths, limit = TOP_PAGES) {
  const kept = new Map();
  let other = { views: 0, seconds: 0 };
  for (const row of rows) {
    const path = normalizePath(row.pagePath);
    const target = allowedPaths.has(path) ? (kept.get(path) ?? { path, views: 0, seconds: 0 }) : null;
    if (target) {
      target.views += row.screenPageViews;
      target.seconds += row.userEngagementDuration;
      kept.set(path, target);
    } else {
      other.views += row.screenPageViews;
      other.seconds += row.userEngagementDuration;
    }
  }
  const sorted = [...kept.values()].sort((a, b) => b.views - a.views || a.path.localeCompare(b.path));
  for (const row of sorted.slice(limit)) {
    other.views += row.views;
    other.seconds += row.seconds;
  }
  return { top: sorted.slice(0, limit), rest: sorted.length > limit ? sorted.length - limit : 0, other };
}

const SAFE_NAME = /^[a-z0-9][a-z0-9-]{0,39}$/;
// The page kinds site/analytics.js sets; anything else (for example a spoofed hit) is "other".
export const PAGE_TYPES = new Set(["home", "this-week", "deal", "resort", "ski", "rooms", "christmas", "holiday", "hotel", "guide", "other"]);
export function foldSections(rows) {
  const map = new Map();
  for (const row of rows) {
    const section = SAFE_NAME.test(row["customEvent:section"]) ? row["customEvent:section"] : "other";
    const pageType = PAGE_TYPES.has(row["customEvent:page_type"]) ? row["customEvent:page_type"] : "other";
    const key = `${pageType}\u0000${section}`;
    const entry = map.get(key) ?? { page_type: pageType, section, events: 0, seconds: 0 };
    entry.events += row.eventCount;
    entry.seconds += row["customEvent:seconds"];
    map.set(key, entry);
  }
  return [...map.values()].sort((a, b) => b.seconds - a.seconds || a.section.localeCompare(b.section));
}

// The app names site/analytics.js sends as in_app (owner D70); "(not set)" (hits from before the tag, Dec 27) is
// "not set", anything else (a spoofed hit) "other".
// The tag's config parameters never reached page_view (live defect 12-29), so in_app rides on one visit_app event
// from IN_APP_FROM (its first full ET day live). The split counts only those events: without the event filter every
// session also counts once as "not set" (from its page_view and other events).
export const IN_APP_FROM = "2026-12-30";
export function directInAppRequest(range) {
  // The window starts no earlier than IN_APP_FROM, so the table matches its "valid from" line.
  return { dateRanges: range.map((r) => ({ ...r, startDate: r.startDate > IN_APP_FROM ? r.startDate : IN_APP_FROM })), dimensionFilter: { andGroup: { expressions: [
    { filter: { fieldName: "sessionDefaultChannelGroup", stringFilter: { value: "Direct" } } },
    { filter: { fieldName: "eventName", stringFilter: { value: "visit_app" } } },
  ] } } };
}
export const IN_APP = new Set(["instagram", "facebook", "reddit", "line", "snapchat", "google_app", "whatsapp", "none"]);
export function foldInApp(rows) {
  const map = new Map();
  for (const row of rows) {
    const raw = row["customEvent:in_app"];
    const app = IN_APP.has(raw) ? raw : raw === "(not set)" || raw === "" ? "not set" : "other";
    map.set(app, (map.get(app) ?? 0) + row.sessions);
  }
  return [...map].map(([app, sessions]) => ({ app, sessions })).sort((a, b) => b.sessions - a.sessions || a.app.localeCompare(b.app));
}

export async function publishedPaths() {
  const sitemap = await readFile(join(rootDir, "site", "sitemap.xml"), "utf8");
  const paths = new Set([...sitemap.matchAll(/<loc>https:\/\/familytripwise\.com([^<]*)<\/loc>/g)].map((m) => normalizePath(m[1].trim() || "/")));
  paths.add("/");
  return paths;
}

const fmt = (n) => Math.round(n).toLocaleString("en-US");
const pct = (a, b) => (b > 0 ? `${Math.round((a / b) * 100)}%` : "–");

export function renderMarkdown(s) {
  const lines = [
    `# GA snapshot ${s.date}`,
    "",
    `Totals only (QUEUE G21, owner D69). Property ${PROPERTY.split("/")[1]}, New York days ${s.window.startDate} to ${s.window.endDate}; collected ${s.collected_at}. GA numbers orient; Search Console stays the source for search decisions.`,
    "",
    "## Totals",
    "| Window | Sessions | Engaged sessions | Users | Page views | Engaged seconds |",
    "|---|---:|---:|---:|---:|---:|",
    ...s.totals.map((t) => `| ${t.label} | ${fmt(t.sessions)} | ${fmt(t.engagedSessions)} | ${fmt(t.activeUsers)} | ${fmt(t.screenPageViews)} | ${fmt(t.userEngagementDuration)} |`),
    "",
    "## Channels",
    `Under ${SHORT_SECONDS} s = sessions whose engaged time averaged under ${SHORT_SECONDS} seconds, likely automated (approximate: grouped by channel, day, landing page, device class, browser and OS; no ids).`,
    "",
    "| Channel | Sessions | Engaged | Under 2 s |",
    "|---|---:|---:|---:|",
    ...s.channels.map((c) => `| ${c.channel} | ${fmt(c.sessions)} | ${fmt(c.engaged)} | ${fmt(c.short)} (${pct(c.short, c.sessions)}) |`),
    "",
    "## Direct sessions by in-app browser (in_app, owner D70)",
    ...(s.direct_in_app === null || s.direct_in_app === undefined
      ? ["Not available from the API this run."]
      : !s.direct_in_app.length
        ? ["No Direct sessions."]
        : [`Sessions GA counts as Direct, split by the app whose own browser opened the page (none = a normal browser), from the visit_app event; valid from ${IN_APP_FROM} only (earlier sessions are not counted; a session can count under two values).`, "", "| In-app browser | Sessions |", "|---|---:|", ...s.direct_in_app.map((r) => `| ${r.app} | ${fmt(r.sessions)} |`)]),
    "",
    `## Top pages (${TOP_PAGES} by views)`,
    "| Page | Views | Engaged seconds |",
    "|---|---:|---:|",
    ...s.pages.top.map((p) => `| ${p.path} | ${fmt(p.views)} | ${fmt(p.seconds)} |`),
    `| other${s.pages.rest ? ` (incl. ${s.pages.rest} smaller pages)` : ""} | ${fmt(s.pages.other.views)} | ${fmt(s.pages.other.seconds)} |`,
    "",
    "## Section time (section_time events)",
  ];
  if (s.sections === null) lines.push("Not available from the API this run.");
  else if (!s.sections.length) lines.push("No section_time events yet.");
  else {
    lines.push("| Page type | Section | Events | Seconds on screen |", "|---|---|---:|---:|");
    lines.push(...s.sections.slice(0, 40).map((r) => `| ${r.page_type} | ${r.section} | ${fmt(r.events)} | ${fmt(r.seconds)} |`));
  }
  lines.push("", "## Link taps and downloads (enhanced measurement)", "| Event | Count |", "|---|---:|");
  lines.push(...s.events.map((e) => `| ${e.name} | ${fmt(e.count)} |`));
  return `${lines.join("\n")}\n`;
}

// Public-boundary check for a rendered snapshot: no ids, emails, query strings or location/device words.
export function validateMarkdown(text, allowedPaths) {
  if (/\b(client_?id|session_?id|user_?id|pseudo|access_token|private_key|client_email)\b/i.test(text)) throw new Error("GA snapshot holds an id or credential field.");
  if (/@[a-z0-9-]+\./i.test(text)) throw new Error("GA snapshot holds an email address.");
  const pageSection = text.split("## Top pages")[1]?.split("## Section time")[0] ?? "";
  for (const m of pageSection.matchAll(/^\| (\/[^ |]*) \|/gm)) {
    if (!allowedPaths.has(m[1])) throw new Error(`GA snapshot lists an unpublished path: ${m[1]}`);
  }
  return true;
}

async function runReport(token, body) {
  const response = await fetch(`https://analyticsdata.googleapis.com/v1beta/${PROPERTY}:runReport`, {
    method: "POST",
    headers: { Authorization: `Bearer ${token}`, "Content-Type": "application/json" },
    body: JSON.stringify(body),
    signal: AbortSignal.timeout(60_000),
  });
  const text = await response.text();
  if (!response.ok) throw new Error(`runReport returned ${response.status}: ${text.slice(0, 300)}`);
  return JSON.parse(text);
}

async function allRows(token, body, dims, mets) {
  const out = [];
  for (let offset = 0; ; offset += 10000) {
    const report = await runReport(token, {
      ...body,
      dimensions: dims.map((name) => ({ name })),
      metrics: mets.map((name) => ({ name })),
      limit: 10000,
      offset,
    });
    out.push(...rowsOf(report, dims, mets));
    if (out.length >= num(report.rowCount) || !(report.rows ?? []).length) return out;
  }
}

export async function collect({ credentials, now = new Date(), allowedPaths }) {
  const window = snapshotWindow(now);
  if (!window) return null;
  const token = await accessToken(credentials);
  const range = [{ startDate: window.startDate, endDate: window.endDate }];
  const totalMets = ["sessions", "engagedSessions", "activeUsers", "screenPageViews", "userEngagementDuration"];
  const totals = [];
  for (const [label, dateRanges] of [[`${window.startDate} to ${window.endDate}`, range], [`${window.endDate} only (may be partial: GA processing lag)`, [{ startDate: window.endDate, endDate: window.endDate }]]]) {
    const [row] = await allRows(token, { dateRanges }, [], totalMets);
    totals.push({ label, ...Object.fromEntries(totalMets.map((m) => [m, row?.[m] ?? 0])) });
  }
  const channelRows = await allRows(token, { dateRanges: range }, ["sessionDefaultChannelGroup"], ["sessions", "engagedSessions"]);
  const fineDims = ["sessionDefaultChannelGroup", "date", "landingPage", "deviceCategory", "browser", "operatingSystem"];
  const short = shortSessionsByChannel(await allRows(token, { dateRanges: range }, fineDims, ["sessions", "userEngagementDuration"]));
  const channels = channelRows
    .map((r) => ({ channel: r.sessionDefaultChannelGroup || "Unassigned", sessions: r.sessions, engaged: r.engagedSessions, short: Math.min(short.get(r.sessionDefaultChannelGroup || "Unassigned")?.short ?? 0, r.sessions) }))
    .sort((a, b) => b.sessions - a.sessions || a.channel.localeCompare(b.channel));
  let directInApp = null;
  try {
    directInApp = foldInApp(await allRows(token, directInAppRequest(range), ["customEvent:in_app"], ["sessions"]));
  } catch (error) {
    console.warn(`In-app report unavailable: ${error.message.slice(0, 200)}`);
  }
  const pages = foldPages(await allRows(token, { dateRanges: range }, ["pagePath"], ["screenPageViews", "userEngagementDuration"]), allowedPaths);
  let sections = null;
  try {
    sections = foldSections(await allRows(token, {
      dateRanges: range,
      dimensionFilter: { filter: { fieldName: "eventName", stringFilter: { value: "section_time" } } },
    }, ["customEvent:section", "customEvent:page_type"], ["eventCount", "customEvent:seconds"]));
  } catch (error) {
    console.warn(`Section report unavailable: ${error.message.slice(0, 200)}`);
  }
  const eventRows = await allRows(token, {
    dateRanges: range,
    dimensionFilter: { filter: { fieldName: "eventName", inListFilter: { values: ["click", "file_download", "scroll"] } } },
  }, ["eventName"], ["eventCount"]);
  const events = ["click", "file_download", "scroll"].map((name) => ({ name, count: eventRows.find((r) => r.eventName === name)?.eventCount ?? 0 }));
  return { date: easternDate(now), collected_at: now.toISOString().slice(0, 16) + "Z", window, totals, channels, direct_in_app: directInApp, pages, sections, events };
}

async function main() {
  const raw = process.env.GSC_SERVICE_ACCOUNT_JSON;
  if (!raw) throw new Error("GSC_SERVICE_ACCOUNT_JSON is required.");
  const credentials = JSON.parse(raw);
  if (!credentials.client_email || !credentials.private_key) throw new Error("GSC_SERVICE_ACCOUNT_JSON must contain client_email and private_key.");
  const allowedPaths = await publishedPaths();
  const snapshot = await collect({ credentials, allowedPaths });
  if (!snapshot) {
    console.log("No finished GA day yet; nothing written.");
    return;
  }
  const text = renderMarkdown(snapshot);
  validateMarkdown(text, allowedPaths);
  await mkdir(outputDir, { recursive: true });
  await writeFile(join(outputDir, `${snapshot.date}.md`), text);
  console.log(`Wrote ops/ga-snapshots/${snapshot.date}.md (${snapshot.window.startDate} to ${snapshot.window.endDate}).`);
}

if (process.argv[1] && fileURLToPath(import.meta.url) === resolve(process.argv[1])) {
  await main();
}
