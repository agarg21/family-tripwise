# STATE (operator working state; keep ≤8 KB; overwrite, don't append)

authority: owner-directed cloud scheduled task; hourly (owner 2026-12-09: keep hourly); ends 2027-01-15 17:00 America/New_York (extended by owner 2026-10-28)
caps: 1 transaction per run; daily_cap=none (owner 2026-10-27: no daily limit; the run cadence and the 90-minute lock are the only throttle)
today: 2026-12-19 transactions=18
run: {id: 2026-12-19T23:04Z, started_at: 2026-12-19T23:04Z}
last_public_release: 68d6f2b7 12-19 Las Vegas + San Antonio Dec 26 to 30 steps, day-by-day line on all 8 Christmas pages; before: 6b065428 same steps for Boston, Chicago, Orlando
active: none

## Holds (what, unblock)
- D67 study: if its receipts are re-priced before Dec 25 (New Year), run `node tools/holiday-hotel-study-snapshot.mjs` in the same commit (test fails otherwise).
- Dated holds and re-reads: ops/HOLDS.md. Each run: `node tools/holds-due.mjs` (prints only what is due today ET).
- Each run, at claim (step 3): if https://familytripwise.com/release.json sha is newer than last_public_release (owner-session releases skip STATE), record it in the claim commit.
- Each run, before any ops commit: `node --test tools/ops-state.test.mjs` (QUEUE ≤12 KB; trim finished history, don't append).
- ROLLOVER: Dec 28 block cleared 12-18 (b2415cbe, rehearsed clean): once the Six Flags offers end Dec 27 the Black Friday page shows the Disneyland resident ticket, marked "on sale since December 1" (`later_offers` in black-friday.json), until Jan 15. From Jan 16 the page has no $ again: needs A5 (`past_season.recap_approved`, persona 3.40 vs 3.5; reviews/responses/2026-12-15) or another priced deal. If Disney ends the ticket sooner, the block returns that day. Jan 4 rehearsal (12-18) red: a first-screen paragraph over 30 words and a URL under 3 inbound links: find both by Jan 2. Mondays: `node tools/rollover-rehearsal.mjs 3 7 14` (commit first; about 1.5 min a day).
- Muse 12-11..12-18 answered (reviews/responses/; A3/A4/A5/A6/O55 open; O56 left only for Club Med). Unindexed 29 (12-17) = 25 ski, 3 SF Gold-at-Silver, Atlantis; recompute with each snapshot. Size rule: holds-due prints headroom; a file under 10% left is trimmed in that run's ops commit (OWNER exempt until O55). Until O55: no new OWNER lines; owner asks go in that day's response "Asks".
- P3 fixes (one per run): Christmas single dates done (30ea48e8); Crayola Thanksgiving already self-drops (until Nov 27); Six Flags GA Good to know merged (c299b84d; P3s: no test for the no-watch branch, 'so check Santa photos' wording); SD jungle-bells/wild-holidays observed_on Nov 1 older than any source (separate item: shifts clocks); BF soonest label "Earliest posted deadline" vs earlier unpriced line (persona P3: "Earliest priced deadline"). Ended deal pages: <title>/og:title ended marker; 4 v1 cruise ended pages onto the O54 template; one h1 label.
- G05 sweep done Dec 19 (408f1b13), Dec 20 posts queued; next sweep Dec 20 after 06:00 ET (Dec 21 posts): first run each ET day `node tools/this-week.mjs`, commit (deploy refreshes live). SD teens ticket $ (11-01): re-observe (kids page + itinerary done Dec 4).
- Zernio: FB only. Skips: Epic Universe pass post (3.87; skip daily to Dec 22 or the public pass sale); LEGOLAND NY unit_short "by Jan 2"; reword Air and Space, Bronx birds; Gaylord ice! (no $). SeaWorld SA queueable (11-22).
- resort-facts.yml: Dec 12 artifact (ran Dec 13 06:00Z) processed 12-13 (58129b49); next artifact ran Dec 19 19:11Z, not yet processed.
- G13 audit: Mondays `node tools/page-audit.mjs --write`; Dec 7 list (ranks 1-40) done (SHAs + P3s: ops/runs). Dec 14 audit written (ops/page-quality/2026-12-14-audit.md); rank 1 (Chicago hotels) done 38dbb4bc; rank 2 (NYC) e303c00a; rank 3 (San Diego) 9e2a8dea; rank 4 (Las Vegas) 4e9e0972; rank 5 (San Antonio) e294e268; LV teens (rank 6) 586d1446; NYC teens (7) ed262801; LV stay (9) 856cf9d7; LV itinerary (10) f7efc1ed; LV kids (12) 422db3e8; NYC rooms (8) d8d5db68; NYC Christmas (11) 4ab03ff5; Orlando kids (13) dfb0ec12; Chicago teens (19) 48892e92; Busch Gardens passes (14) done 8f4be64c. Open re-reads: hotel pages' July facts from Dec 15; Coronado beach, SeaWorld SD offers, Springs Preserve, FL pass page from Dec 16. SA July 2026 review themes still to re-sample (QUEUE G18). Shared q18-basis long line on 5 city stay pages: batch needs approval. Rhea picks 12-07 rows 1-4 done (ops/runs; row 4 P2 follow-up in G19).
- GSC: newest snapshot 12-19, collected 15:29Z (data to Dec 17); scoreboard refreshed 12-19 16Z. Compare collected_at too: a file can be re-collected under the same name. Every run whose claim sees a newer ops/gsc-snapshots/*.md updates this pointer AND the scoreboard numbers in its ops commit.
- Dated QA checks use the Eastern day (85451aba). Rehearsed clean: Dec 18, 20, 21, 26 (4f721197). Jan 14 rehearsal is red: PV January example stay (HOLDS Jan 8), a sitemap URL under 3 inbound links, and a page losing a quality check; find the last two by Jan 8.

## Scoreboard (Mondays: newest ops/gsc-snapshots/*.md + live checks)
| Metric | Baseline 2026-10-27 | Target 2026-11-13 |
|---|---|---|
| 28-day clicks / impr. | 8 / 3,202 | ≥15; 52 / 11,774 to Dec 17 (12-19 snapshot) |
| Sitemap URLs indexed | 31/36; 12-19: 164/190 priority | all or a reason |
| Past-due dates/samples | 7; 0 since Oct 27 | 0 |
| URLs <3 inbound links | 0 since Oct 27 | 0 |
| Pages avg pos ≤20, ≥20 impr. | 5; 53 of 144 in 12-19 snapshot (26 with ≥20 impr.) | ≥7 |

## Last run (keep newest 3; older in ops/runs)
- 12-19 22Z run (Dec 19 ET) G16 (live 68d6f2b7): Las Vegas and San Antonio have timed stops for each day, Dec 26 to 30 (all 8 cities done). On all 8 Christmas pages the answer box opens with one line linking each day plan with its ticket total. Integrity PASS_WITH_P3, persona 4.1, design 4.0. NEXT: first run Dec 20 after 06:00 ET: Windham re-read FIRST (its planned Dec 19 opening fails seo-qa from Dec 20), G05 sweep, resort-facts artifact (ran Dec 19 19:11Z); then the G16 calendar.
- 12-19 21Z run (Dec 19 ET) G16 (live 6b065428): Boston, Chicago and Orlando Christmas pages have timed stops for each day, Dec 26 to 30, plus how to get around. Boston's wheel is Saturday only, so its total is ≈ $66, then ≈ $50. Integrity PASS_WITH_P3 (c3), persona 3.69, design 3.86 (D34). NEXT: first run Dec 20 after 06:00 ET: G05 sweep, Windham re-read, resort-facts artifact (ran Dec 19 19:11Z); then `steps` for Las Vegas and San Antonio with a priced Dec 26 to 30 bullet in the answer box (persona P2, before Dec 26); from Dec 21 ET `plan_bullet` first.
- 12-19 20Z run (Dec 19 ET) G16 (live c970b405): New York, DC and San Diego Christmas pages have timed stops for each day, Dec 26 to 30; past days drop out and the rest refill the rows. DC gains daytime ideas Mon and Wed; San Diego has one plan a day. Integrity PASS_WITH_P3, persona 3.83, design 4.1. NEXT: first run Dec 20 after 06:00 ET: G05 sweep, Windham re-read, resort-facts artifact (ran Dec 19 19:11Z); then `steps` for Dec 26 to 30 on the other 5 cities; from Dec 21 ET `plan_bullet` first.
