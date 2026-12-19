# STATE (operator working state; keep ≤8 KB; overwrite, don't append)

authority: owner-directed cloud scheduled task; hourly (owner 2026-12-09: keep hourly); ends 2027-01-15 17:00 America/New_York (extended by owner 2026-10-28)
caps: 1 transaction per run; daily_cap=none (owner 2026-10-27: no daily limit; the run cadence and the 90-minute lock are the only throttle)
today: 2026-12-19 transactions=5
run: {id: 2026-12-19T10:04Z, started_at: 2026-12-19T10:04Z}
last_public_release: 5b75053a 12-19 New York Christmas page: holiday-day lists and shorter phone table; before: ac8a5296 New York Dec 26 to 30 day plan
active: none

## Holds (what, unblock)
- D67 study: if its receipts are re-priced before Dec 25 (New Year), run `node tools/holiday-hotel-study-snapshot.mjs` in the same commit (test fails otherwise).
- Dated holds and re-reads: ops/HOLDS.md. Each run: `node tools/holds-due.mjs` (prints only what is due today ET).
- Each run, at claim (step 3): if https://familytripwise.com/release.json sha is newer than last_public_release (owner-session releases skip STATE), record it in the claim commit.
- Each run, before any ops commit: `node --test tools/ops-state.test.mjs` (QUEUE ≤12 KB; trim finished history, don't append).
- ROLLOVER: Dec 28 block cleared 12-18 (b2415cbe, rehearsed clean): once the Six Flags offers end Dec 27 the Black Friday page shows the Disneyland resident ticket, marked "on sale since December 1" (`later_offers` in black-friday.json), until Jan 15. From Jan 16 the page has no $ again: needs A5 (`past_season.recap_approved`, persona 3.40 vs 3.5; reviews/responses/2026-12-15) or another priced deal. If Disney ends the ticket sooner, the block returns that day. Jan 4 rehearsal (12-18) red: a first-screen paragraph over 30 words and a URL under 3 inbound links: find both by Jan 2. Mondays: `node tools/rollover-rehearsal.mjs 3 7 14` (commit first; about 1.5 min a day).
- Muse 12-11..12-18 answered (reviews/responses/; A3/A4/A5/A6/O55 open; O56 left only for Club Med). Unindexed 29 (12-17) = 25 ski, 3 SF Gold-at-Silver, Atlantis; recompute with each snapshot. Size rule: holds-due prints headroom; a file under 10% left is trimmed in that run's ops commit (OWNER exempt until O55). Until O55: no new OWNER lines; owner asks go in that day's response "Asks".
- P3 fixes (one per run): Christmas single dates done (30ea48e8); Crayola Thanksgiving already self-drops (until Nov 27); Six Flags GA Good to know merged (c299b84d; P3s: no test for the no-watch branch, 'so check Santa photos' wording); SD jungle-bells/wild-holidays observed_on Nov 1 older than any source (separate item: shifts clocks); BF soonest label "Earliest posted deadline" vs earlier unpriced line (persona P3: "Earliest priced deadline"). Ended deal pages: <title>/og:title ended marker; 4 v1 cruise ended pages onto the O54 template; one h1 label.
- /this-week/ refresh done Dec 19 (91aa7c1c); G05 sweep + Dec 20 posts still due Dec 19 after 06:00 ET (last sweep Dec 18; Dec 18-19 posts queued): first run each ET day `node tools/this-week.mjs`, commit (deploy refreshes live). SD teens ticket $ (11-01): re-observe (kids page + itinerary done Dec 4).
- Zernio: FB only. Skips: Epic Universe pass post (3.87; skip daily to Dec 22 or the public pass sale); LEGOLAND NY unit_short "by Jan 2"; reword Air and Space, Bronx birds; Gaylord ice! (no $). SeaWorld SA queueable (11-22).
- resort-facts.yml: Dec 12 artifact (ran Dec 13 06:00Z) processed 12-13 (58129b49); next cron Sat Dec 19 (dispatch from Dec 20 17:31Z if missing).
- G13 audit: Mondays `node tools/page-audit.mjs --write`; Dec 7 list (ranks 1-40) done (SHAs + P3s: ops/runs). Dec 14 audit written (ops/page-quality/2026-12-14-audit.md); rank 1 (Chicago hotels) done 38dbb4bc; rank 2 (NYC) e303c00a; rank 3 (San Diego) 9e2a8dea; rank 4 (Las Vegas) 4e9e0972; rank 5 (San Antonio) e294e268; LV teens (rank 6) 586d1446; NYC teens (7) ed262801; LV stay (9) 856cf9d7; LV itinerary (10) f7efc1ed; LV kids (12) 422db3e8; NYC rooms (8) d8d5db68; NYC Christmas (11) 4ab03ff5; Orlando kids (13) dfb0ec12; Chicago teens (19) 48892e92; Busch Gardens passes (14) done 8f4be64c. Open re-reads: hotel pages' July facts from Dec 15; Coronado beach, SeaWorld SD offers, Springs Preserve, FL pass page from Dec 16. SA July 2026 review themes still to re-sample (QUEUE G18). Shared q18-basis long line on 5 city stay pages: batch needs approval. Rhea picks 12-07 rows 1-4 done (ops/runs; row 4 P2 follow-up in G19).
- GSC: newest snapshot 12-18, collected 16:18Z (data to Dec 16); scoreboard refreshed 12-18 18Z. Compare collected_at too: a file can be re-collected under the same name. Every run whose claim sees a newer ops/gsc-snapshots/*.md updates this pointer AND the scoreboard numbers in its ops commit.
- Dated QA checks use the Eastern day (85451aba). Rehearsed clean: Dec 18, 20, 21, 26 (4f721197). Jan 14 rehearsal is red: PV January example stay (HOLDS Jan 8), a sitemap URL under 3 inbound links, and a page losing a quality check; find the last two by Jan 8.

## Scoreboard (Mondays: newest ops/gsc-snapshots/*.md + live checks)
| Metric | Baseline 2026-10-27 | Target 2026-11-13 |
|---|---|---|
| 28-day clicks / impr. | 8 / 3,202 | ≥15; 52 / 11,688 to Dec 16 (12-18 snapshot) |
| Sitemap URLs indexed | 31/36; 12-18: 163/190 priority | all or a reason |
| Past-due dates/samples | 7; 0 since Oct 27 | 0 |
| URLs <3 inbound links | 0 since Oct 27 | 0 |
| Pages avg pos ≤20, ≥20 impr. | 5; 48 of 139 in 12-18 snapshot (26 with ≥20 impr.) | ≥7 |

## Last run (keep newest 3; older in ops/runs)
- 12-19 09Z run (Dec 19 ET) G16 (live 5b75053a): on the New York Christmas page, the Dec 24 and 25 lists now show free outings first, then paid ones from the lowest price, price at the right; the phone table is about 2,200 px shorter. Integrity PASS_WITH_P3 (c2), persona 3.92, design 3.86. NEXT: before Dec 20: Windham tubing line 'set to open Dec 19' turns deploys red from Dec 20 (re-read its page today); New York Dec 24 and 25 plan (persona P2); after 06:00 ET G05 sweep + Dec 20 posts with the Springs Preserve deal check; RC terms; resort-facts artifact; plan link to the top from Dec 21.
- 12-19 08Z run (Dec 19 ET) G16 (live ac8a5296): New York Christmas page has one plan a day for Dec 26 to 30 (≈ $178 for 4, or ≈ $120 with the Met on Monday), with 2 new cards: Museum of the City of New York (kids free, ≈ $46; free for all on Wednesdays) and the free Hudson Yards light show and carousel. Integrity PASS (c2), persona 3.75, design 3.86. All 8 cities now have day plans. Great Wolf flag closed (sale ended, never listed). NEXT: G05 sweep + Dec 20 posts after 06:00 ET, with a Springs Preserve deal check and post; resort-facts artifact Dec 19; RC terms; plan link to the top from Dec 21 (Chicago first).
- 12-19 07Z run (Dec 19 ET) G16 (live 78be4c28): Las Vegas Christmas page has one plan a day for Dec 26 to 30 (≈ $172 for 4, Monday free), with 2 new cards: Springs Preserve (kids free with a paying adult to Jan 31, ticket window only, ≈ $38 instead of ≈ $60; also on both Las Vegas guides) and the city's free Kwanzaa celebration. Integrity PASS_WITH_P3 (c2), persona 3.92, design 4.0. NEXT: G05 sweep + Dec 20 posts after 06:00 ET, with a Springs Preserve deal check and post; resort-facts artifact Dec 19; RC terms; plan link to the top from Dec 21 (Chicago first); New York day-plan check.
