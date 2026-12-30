import test from "node:test";
import assert from "node:assert/strict";
import { readFileSync, readdirSync, statSync } from "node:fs";
import { join } from "node:path";

// Owner D90 (2026-12-29): never link a competing travel guide; link the official page instead.
// docs/plan/no-competitor-links-2026-12-29.md. Add a domain here once no page links it any more
// (QUEUE G27 clean-up), so the rule then holds for every writer. Naming a source in plain text is fine.
import { COMPETITOR_GUIDE_DOMAINS, matchesGuideEntry, unlinkCompetitorGuides } from "./page-generation/competitor-guides.mjs";
export const BLOCKED_DOMAINS = [...COMPETITOR_GUIDE_DOMAINS];

function htmlFiles(dir) {
  const out = [];
  for (const name of readdirSync(dir)) {
    const p = join(dir, name);
    if (statSync(p).isDirectory()) out.push(...htmlFiles(p));
    else if (p.endsWith(".html")) out.push(p);
  }
  return out;
}

export function blockedLinks(html, domains = BLOCKED_DOMAINS) {
  const hits = [];
  for (const m of html.matchAll(/href\s*=\s*["']([^"']+)["']/gi)) {
    if (domains.some((d) => matchesGuideEntry(m[1], d))) hits.push(m[1]);
  }
  return hits;
}

test("blockedLinks matches the domain and its subdomains, not plain-text names or look-alikes", () => {
  const html = '<a href="//deeparrival.com/z">z</a> <a href="/deals/">d</a> <a href="https://deeparrival.com/x">a</a> <a href="https://www.deeparrival.com/y">b</a> <a href="https://notdeeparrival.com/">c</a> per Deep Arrival (deeparrival.com)';
  assert.deepEqual(blockedLinks(html), ["//deeparrival.com/z", "https://deeparrival.com/x", "https://www.deeparrival.com/y"]);
});

test("a path entry blocks only that part of a site (ticket pages stay linkable)", () => {
  const html = '<a href="https://www.undercovertourist.com/blog/knotts-merry-farm/">g</a> <a href="https://www.undercovertourist.com/orlando/wonderworks-orlando-all-access-ticket/">t</a>';
  assert.deepEqual(blockedLinks(html), ["https://www.undercovertourist.com/blog/knotts-merry-farm/"]);
  assert.match(unlinkCompetitorGuides(html), /<span class="source-named">g \(Undercover Tourist\)<\/span> <a href="https:\/\/www\.undercovertourist\.com\/orlando\//);
});

test("no public page links a blocked competitor travel guide (owner D90)", () => {
  const bad = [];
  for (const file of htmlFiles("site")) {
    for (const url of blockedLinks(readFileSync(file, "utf8"))) bad.push(`${file}: ${url}`);
  }
  assert.deepEqual(bad, [], "link the official page instead (docs/plan/no-competitor-links-2026-12-29.md)");
});

test("unlinkCompetitorGuides keeps the source name in plain text and leaves other links alone", () => {
  const html = '<a href="https://www.thrill-data.com/x" rel="nofollow">Thrill Data hours</a> · <a href="https://attractionsmagazine.com/y">EPCOT fireworks</a> · <a href="https://disneyworld.disney.go.com/">Disney</a> · <a href="https://mommypoppins.com/z">Mommy Poppins&#39; list</a>';
  assert.equal(unlinkCompetitorGuides(html), '<span class="source-named">Thrill Data hours</span> · <span class="source-named">EPCOT fireworks (Attractions Magazine)</span> · <a href="https://disneyworld.disney.go.com/">Disney</a> · <span class="source-named">Mommy Poppins&#39; list</span>');
});
