#!/usr/bin/env node
// Ski sprint (owner D64): check each research record against the fact-page reader's output (a workflow artifact
// kept outside the repo). Every quote must appear, whitespace aside, in a line read from the very page its URL
// names, and the record must pass the page validator. Usage: node tools/resort-research-check.mjs <pages.json> [slug...]
import fs from "node:fs";
import { researchSlugs, researchFor, validateResearch } from "./page-generation/resort-research.mjs";

const norm = (s) => String(s ?? "").replace(/[‘’]/g, "'").replace(/[“”]/g, '"').replace(/\s+/g, " ").trim().toLowerCase();
const strip = (u) => String(u ?? "").replace(/^https?:\/\/(www\.)?/, "").replace(/[?#].*$/, "").replace(/\/$/, "");

export function checkRecord(rec, pages) {
  const errors = validateResearch(rec);
  const byUrl = new Map();
  for (const p of pages ?? []) if (p.lines) byUrl.set(strip(p.url), p.lines.map(norm));
  for (const f of [...(rec.facts ?? []), ...["ticket_alert", "not_open"].flatMap((k) => (rec[k] ? [{ field: k, ...rec[k] }] : []))]) {
    const lines = byUrl.get(strip(f.url));
    if (!lines) { errors.push(`${f.field}: ${f.url} was not read by the fact-page reader`); continue; }
    const q = norm(f.quote);
    if (!lines.some((l) => l.includes(q))) errors.push(`${f.field}: quote not found on ${f.url}: "${String(f.quote).slice(0, 80)}"`);
  }
  return errors;
}

if (process.argv[1]?.endsWith("resort-research-check.mjs")) {
  const [file, ...only] = process.argv.slice(2);
  const all = JSON.parse(fs.readFileSync(file, "utf8"));
  const bySlug = new Map(all.map((r) => [r.slug, r]));
  let bad = 0;
  for (const slug of only.length ? only : researchSlugs()) {
    const rec = researchFor(slug);
    if (!rec) { console.log(`${slug}: no research file`); bad++; continue; }
    const errors = checkRecord(rec, bySlug.get(slug)?.pages);
    if (errors.length) { bad++; console.log(`${slug}: ${errors.length} problem(s)\n  ${errors.join("\n  ")}`); } else console.log(`${slug}: ok (${rec.facts?.length ?? 0} facts)`);
  }
  process.exit(bad ? 1 : 0);
}
