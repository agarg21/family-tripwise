#!/usr/bin/env node
// S8 step 2 (owner D95, 2027-01-01; docs/plan/ski-small-mountains-2027-01.md "S8"): the stable list of ski pages whose
// last 7 daily reads gave no lift or trail count and none of the resort's own dated open/closed words. Those pages drop
// "Is <Resort> Open Today?" from the title and description. Read from the committed history of resort-status.json (one
// read per resort per day, the day's latest), so no extra fetch. A page joins after 7 reads in 7 days with no status and
// leaves after 5 with one; in between it keeps its place. Run on Mondays (and when the pilot widens); commit the list.
// Usage: node tools/ski-status-list.mjs [--write] (cloud clones are shallow: `git fetch --shallow-since=<3 weeks ago> origin main` first)
import { execFileSync } from "node:child_process";
import { readFileSync, writeFileSync } from "node:fs";
import { allResortSlugs, readHasStatus, resortData } from "./page-generation/resort-conditions-page.mjs";

const PATH = "tools/page-generation/resort-status.json";
const OUT = new URL("./page-generation/resort-no-status.json", import.meta.url);
const git = (...a) => execFileSync("git", a, { encoding: "utf8", maxBuffer: 64 << 20 });

/** Latest read per resort per ET day, from every committed version of the status file, newest days first. */
export function readsByDay(versions) {
  const byDay = new Map();
  for (const v of versions) for (const [slug, live] of Object.entries(v?.resorts ?? {})) {
    const d = live?.read_et?.date;
    if (!d) continue;
    const day = byDay.get(d) ?? byDay.set(d, {}).get(d);
    if (!day[slug] || day[slug].read_at < live.read_at) day[slug] = live;
  }
  return [...byDay.entries()].sort((a, b) => b[0].localeCompare(a[0]));
}

/** Join after 7 of 7 days without status, leave after 5 of 7 with it; otherwise keep the previous state. */
export function decide(slugs, days, hasStatus, previous = []) {
  const last = days.slice(0, 7);
  const out = [];
  for (const slug of slugs) {
    const seen = last.filter(([, reads]) => reads[slug]);
    const withStatus = seen.filter(([, reads]) => hasStatus(slug, reads[slug])).length;
    const was = previous.includes(slug);
    if (last.length === 7 && withStatus === 0) out.push(slug);
    else if (was && withStatus < 5) out.push(slug);
  }
  return out;
}

if (import.meta.url === `file://${process.argv[1]}`) {
  const shas = git("log", "--full-history", "--format=%H", "--since=21 days ago", "origin/main", "--", PATH).split("\n").filter(Boolean);
  const versions = shas.map((h) => { try { return JSON.parse(git("show", `${h}:${PATH}`)); } catch { return null; } });
  const days = readsByDay(versions);
  const data = resortData();
  let previous = [];
  try { previous = JSON.parse(readFileSync(OUT, "utf8")).slugs ?? []; } catch {}
  const slugs = decide(allResortSlugs(data), days, (s, live) => readHasStatus(s, live, data), previous);
  const out = { note: "S8 (owner D95): ski pages with no lift/trail count or dated open/closed words on any of their last 7 daily reads (tools/ski-status-list.mjs; join 7/7 without, leave 5/7 with). Reviewed Mondays.", days: days.slice(0, 7).map(([d]) => d), slugs };
  console.log(`${slugs.length} pages on the list; days ${out.days.join(", ")}`);
  if (process.argv.includes("--write")) writeFileSync(OUT, `${JSON.stringify(out, null, 2)}\n`);
  else console.log(slugs.join(" "));
}
