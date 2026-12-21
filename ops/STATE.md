# STATE (operator working state; keep ≤8 KB; overwrite, don't append)

authority: owner-directed cloud scheduled task; hourly (owner 2026-12-09: keep hourly); ends 2027-01-15 17:00 America/New_York (extended by owner 2026-10-28)
caps: 1 transaction per run; daily_cap=none (owner 2026-10-27: no daily limit; the run cadence and the 90-minute lock are the only throttle)
today: 2026-12-21 transactions=14
run: {id: 2026-12-21T20:04:17Z, started_at: 2026-12-21T20:04:17Z}
last_public_release: 8d19ed5a 12-21 Orlando, San Diego, San Antonio Christmas pages: Dec 24 and 25 hours; before: 546c1cea
active: none

## Holds (what, unblock)
- D67 study: if its receipts are re-priced before Dec 25 (New Year), run `node tools/holiday-hotel-study-snapshot.mjs` in the same commit (test fails otherwise).
- Dated holds and re-reads: ops/HOLDS.md. Each run: `node tools/holds-due.mjs` (prints only what is due today ET).
- Each run, at claim (step 3): if https://familytripwise.com/release.json sha is newer than last_public_release (owner-session releases skip STATE), record it in the claim commit.
- Each run: read the Open list in ops/data-requests.md for lines the pages side must act on (SC1 to SC6 done).
- Each run, before any ops commit: `node --test tools/ops-state.test.mjs` (QUEUE ≤12 KB; trim finished history, don't append).
- ROLLOVER: Dec 28 block cleared 12-18 (b2415cbe, rehearsed clean): once the Six Flags offers end Dec 27 the Black Friday page shows the Disneyland resident ticket, marked "on sale since December 1" (`later_offers` in black-friday.json), until Jan 15. From Jan 16 the page has no $ again: needs A5 (`past_season.recap_approved`, persona 3.40 vs 3.5; reviews/responses/2026-12-15) or another priced deal. If Disney ends the ticket sooner, the block returns that day. Dec 24, 28 and Jan 4 rehearsed clean 12-21. Jan 15 red: HOLDS Jan 4 G18 line. Mondays: `node tools/rollover-rehearsal.mjs 3 7 14` (commit first; about 1.5 min a day).
- Muse 12-11..12-21 answered (reviews/responses/; A3-A7/O55 open; O56 only Club Med, to about Jan 3). Unindexed 26 (12-20) = 20 resorts, /ski/, 3 SF Gold-at-Silver, Atlantis, Disneyland ticket; recompute with each snapshot from its .json (`gsc.priority_inspection.urls`, `indexed`). Size rule: holds-due prints headroom; a file under 10% left is trimmed in that run's ops commit (OWNER exempt until O55). Until O55: no new OWNER lines; owner asks go in that day's response "Asks".
- P3 fixes (one per run): Christmas single dates done (30ea48e8); Crayola Thanksgiving already self-drops (until Nov 27); Six Flags GA Good to know merged (c299b84d; P3s: no test for the no-watch branch, 'so check Santa photos' wording); SD jungle-bells/wild-holidays observed_on Nov 1 older than any source (separate item: shifts clocks); BF soonest label "Earliest posted deadline" vs earlier unpriced line (persona P3: "Earliest priced deadline"). Ended deal pages: <title>/og:title ended marker; 4 v1 cruise ended pages onto the O54 template; one h1 label.
- G05 sweep done Dec 21 (95fd26a1), Dec 22 posts queued (2: DC rink, Orlando noon party); next sweep Dec 22 after 06:00 ET (Dec 23 posts; candidate Dec 28-30: SA noon balloon drop; a deal fits, e.g. Six Flags Great Adventure; NYC First Day walk post held until its sign-up opens, persona 3.73): first run each ET day `node tools/this-week.mjs`, commit (deploy refreshes live). SD teens ticket $ (11-01): re-observe (kids page + itinerary done Dec 4).
- Zernio: FB only. Skips: LEGOLAND NY unit_short "by Jan 2"; reword Air and Space, Bronx birds; Gaylord ice! (no $). SeaWorld SA queueable (11-22).
- resort-facts.yml: Dec 19 artifact processed 12-19 (8928763e); next cron Sat Dec 26. 21 resorts' hand prices were re-read Dec 19 and hide Jan 19.
- G13 audit: Mondays `node tools/page-audit.mjs --write`; Dec 21 audit written (ops/page-quality/2026-12-21-audit.md; upcoming event dates no longer read as last year's checks): work it from rank 1 (Chicago hotels: one July 23 fact, 2 long paragraphs). Open re-reads: hotel pages' July facts from Dec 15; Coronado beach, SeaWorld SD offers, Springs Preserve, FL pass page from Dec 16. SA July 2026 review themes still to re-sample (QUEUE G18). Shared q18-basis long line on 5 city stay pages: batch needs approval. Rhea picks 12-07 rows 1-4 done (ops/runs; row 4 P2 follow-up in G19).
- GSC: newest snapshot 12-20, collected 15:42Z (data to Dec 18); scoreboard refreshed 12-20 16Z. Compare collected_at too: a file can be re-collected under the same name. Every run whose claim sees a newer ops/gsc-snapshots/*.md updates this pointer AND the scoreboard numbers in its ops commit.
- Dated QA checks use the Eastern day (85451aba). Rehearsed clean: Dec 18, 20, 21, 26 (4f721197). Jan 14-15 red: January hotel samples and the PV example stay expire (HOLDS Jan 4/Jan 8), and one page loses a quality check.

- PICKS 12-21 row 1 HELD: q/PICKS-1221-1 (827d7126, LEGOLAND NY ended page) waits for owner A7 (reviews/responses/2026-12-18): persona 4.00 without shareability, 3.60 with; integrity and design pass. If yes: merge main, regenerate, test, release, set the row's Status. Do not re-review or rebuild; picks are done until then.

## Scoreboard (Mondays: newest ops/gsc-snapshots/*.md + live checks)
| Metric | Baseline 2026-10-27 | Target 2026-11-13 |
|---|---|---|
| 28-day clicks / impr. | 8 / 3,202 | ≥15; 54 / 11,867 to Dec 18 (12-20 snapshot) |
| Sitemap URLs indexed | 31/36; 12-20: 164/190 priority | all or a reason |
| Past-due dates/samples | 7; 0 since Oct 27 | 0 |
| URLs <3 inbound links | 0 since Oct 27 | 0 |
| Pages avg pos ≤20, ≥20 impr. | 5; 53 of 145 in 12-20 snapshot (27 with ≥20 impr.) | ≥7 |

## Last run (keep newest 3; older in ops/runs)
- 12-21 19Z run (Dec 21 ET) G16 (live 8d19ed5a): Orlando, San Diego and San Antonio Christmas pages now give Dec 24 and 25 hours for SeaWorld, Universal, Dazzling Nights, both Gaylord ice! shows and the Grinch musical (they said 'not posted' while our theme-park page had the park hours; a test now keeps them equal). Coastal Christmas: only Dec 22, 23, 26 left. Integrity PASS_WITH_P3 (c2), persona 4.0, design 3.71 to 4.0 (D34). NEXT: 3 deal flags (Royal Caribbean, Six Flags Great America renewal to Jan 4, Atlantis lost its breakfast), then trend flag DoSeum New Year's Eve (San Antonio); Dec 22 after 06:00 ET G05 sweep.
- 12-21 18Z run (Dec 21 ET) G16 trend flag + Muse 12-19/20/21 answered (live 546c1cea): San Antonio's New Year's Eve table now starts with two noon parties: LEGOLAND Discovery Center from ≈ $88 for 4, Chicken N Pickle $10 a child with a meal; /this-week/ card. Lift counts for Dec 21 read and live. Integrity PASS_WITH_P3 (c2), persona 4.08, design 3.86 (D34). No trend or deal flags left. NEXT: Dec 22 after 06:00 ET G05 sweep, then `node tools/holds-due.mjs` (Harry Potter forest prices hide Dec 23); G13 rank 1.
- 12-21 17Z run (Dec 21 ET) G16 trend flag (live eb7f5e46): NYC snow tubing page now leads with Mount Peter, $196 for 4, Dec 26 to Jan 3; 3 parks added (Big SNOW indoors, Shawnee, Holiday Mountain), what runs on Dec 24 and 25, prices re-read (would have hidden Dec 25). Integrity PASS_WITH_P3, persona 3.83, design 3.71 (D34, c2). NEXT: first run after 18:30Z starts resort-status.yml if no Dec 21 read; then trend flag San Antonio New Year's Eve (normal); Dec 22 after 06:00 ET G05 sweep: Epic pass post is ready but its persona review is not done (Facebook full Dec 22).
