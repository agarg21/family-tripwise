#!/usr/bin/env node
// Ski sprint fact pages (owner D64, 2026-11-29). Plain code, no model: for each resort, read its home page,
// find its own links to tickets, lessons, childcare, deals, getting-here, trail map and snow report, read
// those pages once (the deal watcher's robots.txt, Crawl-delay and block-page rules), and keep only the
// lines that can hold a family fact (prices, ages, passes, travel). Output goes to a workflow artifact,
// not the repo: a later step quotes facts from it, and code checks every quote is in these lines.
import fs from "node:fs";
import path from "node:path";
import { fileURLToPath } from "node:url";
import { fetchSource, pageText } from "./deal-watch.mjs";

const ROOT = path.resolve(path.dirname(fileURLToPath(import.meta.url)), "..");
export const UA_TOKEN = "FamilyTripwiseFacts";
export const UA = `${UA_TOKEN}/1.0 (+https://familytripwise.com/)`;
const KINDS = [
  ["tickets", /lift[- ]?tickets?|\btickets?\b|day[- ]passes?/i],
  ["lessons", /lessons?|ski[- ]?school|snowsports? school|ski (and|&) ride|ride school|kids? (camps?|programs?)|learn to/i],
  ["childcare", /child ?care|daycare|nursery|kids'? club/i],
  ["deals", /deals?|offers?|specials?|kids ski free|discounts?/i],
  ["passes", /season pass|passes\b|epic|ikon|indy/i],
  ["getting_here", /getting here|directions|getting there|how to get|travel|location|parking|shuttle/i],
  ["trail_map", /trail ?maps?|mountain map/i],
  ["report", /snow report|conditions|mountain report|lift status|terrain status/i],
];
const FACT_LINE = /\$\s?\d|\b(age[sd]?|years?|yrs?|kids?|child(ren)?|youth|junior|toddler|teen|lessons?|tickets?|free|airport|miles|hours?|drive|minutes|shuttle|parking|epic|ikon|indy|mountain collective|season pass|opening|open(s|ed)?|closed|magic carpet|beginner|tubing|(mon|tues|wednes|thurs|fri|satur|sun)day|mon|tue|wed|thu|fri|sat|sun|weekends?|weekdays?|holidays?|childcare|daycare|nursery|potty)\b/i;

export function linksOf(html, base) {
  const out = [];
  const host = new URL(base).hostname.replace(/^www\./, "");
  for (const m of html.matchAll(/<a\b[^>]*href=["']([^"'#]+)["'][^>]*>([\s\S]*?)<\/a>/gi)) {
    let url;
    try { url = new URL(m[1], base); } catch { continue; }
    if (!/^https?:$/.test(url.protocol) || url.hostname.replace(/^www\./, "") !== host) continue;
    const text = m[2].replace(/<[^>]+>/g, " ").replace(/\s+/g, " ").trim().slice(0, 80);
    out.push({ url: url.href.replace(/#.*$/, ""), text });
  }
  return out;
}
export function pickLinks(links, max = 9) {
  const chosen = new Map();
  for (const [kind, re] of KINDS) {
    const pathText = (u) => { try { return decodeURIComponent(new URL(u).pathname); } catch { return new URL(u).pathname; } };
    const hits = links.filter((l) => re.test(l.text) || re.test(pathText(l.url).replace(/[-_/]/g, " ")));
    for (const h of hits.slice(0, kind === "lessons" || kind === "tickets" ? 2 : 1)) if (!chosen.has(h.url)) chosen.set(h.url, { ...h, kind });
  }
  return [...chosen.values()].slice(0, max);
}
// A bare price line ("$89") is useless without its label on the line above ("Adult (13-64)"), so such pairs are
// also kept as "label | price" (" | " marks the page's line break; owner D64: family-of-4 ticket totals).
// Bare age bands ("6-12", "5+", "0-4") are too short or too plain to pass FACT_LINE, which hid ages that pages
// put on their own line (Winter Park, Dec 2026); they are kept with the label above ("Child | 6-12"), and a
// price under a short label keeps the line above that too ("Child | 6-12 | $89"). " | " only means "the next line
// on the page": in grid layouts a pair can join the wrong label ("Teen | 6-12"), so read what an age or price
// belongs to on the page itself before quoting it. Two age bands in a row are never joined.
const PRICE = /\$\s?\d/;
export const AGE_BAND = /^(ages?\s*)?(\d{1,2}\s?(-|–|—|to)\s?\d{1,2}\+?|\d{1,2}\s?\+|(under|up to)\s\d{1,2})(\s?(yrs?|years?))?$/i;
export function factLines(text) {
  const seen = new Set();
  const all = text.split("\n").map((l) => l.replace(/\s+/g, " ").trim()).filter(Boolean);
  const label = (l) => l && l.length <= 80 && !PRICE.test(l);
  const out = [];
  all.forEach((l, i) => {
    if (l.length >= 4 && l.length <= 400 && FACT_LINE.test(l)) out.push(l);
    if (AGE_BAND.test(l) && i > 0 && label(all[i - 1]) && !AGE_BAND.test(all[i - 1])) out.push(`${all[i - 1]} | ${l}`);
    if (PRICE.test(l) && l.length <= 40 && i > 0) {
      const prev = all[i - 1];
      if (label(prev)) {
        out.push(`${prev} | ${l}`);
        if (prev.length <= 12 && i > 1 && label(all[i - 2]) && !AGE_BAND.test(all[i - 2])) out.push(`${all[i - 2]} | ${prev} | ${l}`);
      }
    }
  });
  return out.filter((l) => !seen.has(l) && seen.add(l)).slice(0, 180);
}

async function readResort(r, ctx, log) {
  const home = r.home ?? new URL(r.cam_page).origin + "/";
  const out = { slug: r.slug, name: r.name, home, read_at: new Date().toISOString(), pages: [] };
  const h = await fetchSource(home, ctx);
  if (h.kind !== "ok") { out.pages.push({ url: home, kind: h.kind, reason: h.reason }); log(`${r.slug}: home ${h.kind}`); }
  const links = h.kind === "ok" ? pickLinks(linksOf(h.html, h.finalUrl ?? home)) : [];
  const extra = (r.known ?? []).map((u) => ({ url: u, kind: "known", text: "" }));
  const targets = [...new Map([...extra, ...links].map((l) => [l.url, l])).values()].slice(0, 12);
  if (h.kind === "ok") { const t = pageText(h.html); out.pages.push({ url: home, kind: "home", title: t.title, lines: factLines([t.title, t.h1, ...t.lines].join("\n")) }); }
  for (const l of targets) {
    if (l.url === home) continue;
    const res = await fetchSource(l.url, ctx);
    if (res.kind !== "ok") { out.pages.push({ url: l.url, kind: l.kind, fetch: res.kind, reason: res.reason }); continue; }
    const t = pageText(res.html);
    out.pages.push({ url: l.url, kind: l.kind, title: t.title, lines: factLines([t.title, t.h1, ...t.lines].join("\n")) });
  }
  log(`${r.slug}: ${out.pages.filter((p) => p.lines).length}/${out.pages.length} pages read`);
  return out;
}

async function main() {
  const resorts = JSON.parse(fs.readFileSync(path.join(ROOT, "docs/plan/ski-sprint-resorts.json"), "utf8"));
  const only = process.env.ONLY ? new Set(process.env.ONLY.split(",")) : null;
  const list = resorts.filter((r) => !only || only.has(r.slug));
  const ctxFor = () => ({ fetchImpl: fetch, robotsCache: new Map(), lastFetchAt: new Map(), sleep: (ms) => new Promise((res) => setTimeout(res, ms)), now: () => Date.now(), userAgent: UA, token: UA_TOKEN, minDelayS: 1 });
  const results = [];
  const queue = [...list];
  // Different resorts are different hosts, so several run at once; each host is read one page at a time.
  await Promise.all(Array.from({ length: 8 }, async () => {
    const ctx = ctxFor();
    while (queue.length) {
      const r = queue.shift();
      try { results.push(await readResort(r, ctx, console.log)); } catch (err) { results.push({ slug: r.slug, error: String(err).slice(0, 200) }); console.log(`${r.slug}: error ${err}`); }
    }
  }));
  const dir = path.join(ROOT, "out");
  fs.mkdirSync(dir, { recursive: true });
  fs.writeFileSync(path.join(dir, "resort-fact-pages.json"), JSON.stringify(results.sort((a, b) => a.slug.localeCompare(b.slug)), null, 1));
  console.log(`wrote ${results.length} resorts`);
}
if (process.argv[1] === fileURLToPath(import.meta.url)) main();
