# STATE (operator working state; keep ≤8 KB; overwrite, don't append)

authority: owner-directed cloud scheduled task; hourly (owner 2026-12-09: keep hourly); ends 2027-01-15 17:00 America/New_York (extended by owner 2026-10-28)
caps: 1 transaction per run; daily_cap=none (owner 2026-10-27: no daily limit; the run cadence and the 90-minute lock are the only throttle)
today: 2026-12-16 transactions=0
run: {id: 2026-12-16T05:05Z, started_at: 2026-12-16T05:05Z}
last_public_release: 4e9e0972 12-15 Las Vegas family hotels: room for 4, fees, parking, which pools are open this winter (live); before: 9e2a8dea San Diego family hotels
active: none

## Holds (what, unblock)
- D67 study past results (7afb9483): if the study receipts are re-priced before Dec 18 (Christmas) / Dec 25 (New Year), run `node tools/holiday-hotel-study-snapshot.mjs` in the same commit (test fails otherwise). P3s: answer box could add seen dates; past label ~33 words; box Christmas bullet repeats headline; range cells wrap at 390.
- Dated holds and re-reads: ops/HOLDS.md. Elf Experience NYC: still no ticket $ on the official site (Dec 14 copy); no further re-read. Each run: `node tools/holds-due.mjs` (prints only what is due today ET).
- Each run, at claim (step 3): if https://familytripwise.com/release.json sha is newer than last_public_release (owner-session releases skip STATE), record it in the claim commit.
- Each run, before any ops commit: `node --test tools/ops-state.test.mjs` (QUEUE ≤12 KB; trim finished history, don't append).
- ROLLOVER: deploys still go red from Dec 28 (Black Friday page: no photo, no $ once no deal is live). The fix is built but OFF: `past_season.recap_approved` in tools/page-generation/black-friday.json (persona 3.40 after 4 cycles, bar 3.5; integrity + design pass). Unblock: owner ask A5 (reviews/responses/2026-12-15) = yes -> set true, fix the 'saved' tense, release; or a pass re-read by Dec 27 keeps a priced deal open. Mount Snow Jan 1 fixed (308c3c5e). Jan 4: SD things-to-do SeaWorld 'through Jan 3' line. Mondays: `node tools/rollover-rehearsal.mjs 3 7 14` (commit first; about 1.5 min a day).
- Muse 12-11..12-15 answered (reviews/responses/; A2 closed as superseded 12-14; O55/O56/A1 open). Unindexed 40 = 35 ski, 3 SF Gold-at-Silver, Atlantis, SD rooms. Size rule: holds-due prints headroom; a file under 10% left is trimmed in that run's ops commit (OWNER exempt until O55). Until O55: no new OWNER lines; owner asks go in that day's response "Asks".
- P3 fixes (one per run): Christmas single dates done (30ea48e8); Crayola Thanksgiving already self-drops (until Nov 27); Six Flags GA Good to know merged (c299b84d; P3s: no test for the no-watch branch, 'so check Santa photos' wording); SD jungle-bells/wild-holidays observed_on Nov 1 older than any source (separate item: shifts clocks); BF soonest label "Earliest posted deadline" vs earlier unpriced line (persona P3: "Earliest priced deadline"). Ended deal pages: <title>/og:title ended marker; 4 v1 cruise ended pages onto the O54 template; one h1 label.
- /this-week/ (done Dec 15): first run each ET day `node tools/this-week.mjs`, commit (deploy refreshes live). SD teens ticket $ (11-01): re-observe (kids page + itinerary done Dec 4).
- Zernio: FB only. Skips: Six Flags GA P2s; LEGOLAND NY unit_short "by Jan 2"; reword Air and Space, Bronx birds; Gaylord ice! (no $). SeaWorld SA queueable (11-22).
- resort-facts.yml: Dec 12 artifact (ran Dec 13 06:00Z) processed 12-13 (58129b49); next cron Sat Dec 19 (dispatch from Dec 20 17:31Z if missing).
- G13 audit: Mondays `node tools/page-audit.mjs --write`; Dec 7 list (ranks 1-40) done (SHAs + P3s: ops/runs). Dec 14 audit written (ops/page-quality/2026-12-14-audit.md); rank 1 (Chicago hotels) done 38dbb4bc; rank 2 (NYC) e303c00a; rank 3 (San Diego) 9e2a8dea; rank 4 (Las Vegas) 4e9e0972; next San Antonio hotels (rank 5), same model: `lasVegasBasics` + `.chi-compare` table. Open re-reads: hotel pages' July facts from Dec 15; Coronado beach, SeaWorld SD offers, Springs Preserve, FL pass page from Dec 16; Chicago CAF cruise Dec 21; NYC teens Dec 15. Shared q18-basis long line on 5 city stay pages: batch needs approval. Rhea picks 12-07 rows 1-4 done (ops/runs; row 4 P2 follow-up in G19).
- GSC: newest snapshot 12-15 (data to Dec 13); scoreboard refreshed 12-15 09Z. Every run whose claim sees a newer ops/gsc-snapshots/*.md updates this pointer AND the scoreboard numbers in its ops commit.
- Ski openings Dec 18-19 (LV Brian Head, Windham) no longer block deploys: rehearsal for Dec 19 and 20 clean at 6d49a9ed (lines retire themselves). Still re-read them per HOLDS.

## Scoreboard (Mondays: newest ops/gsc-snapshots/*.md + live checks)
| Metric | Baseline 2026-10-27 | Target 2026-11-13 |
|---|---|---|
| 28-day clicks / impr. | 8 / 3,202 | ≥15; 48 / 10,630 to Dec 13 (12-15 snapshot) |
| Sitemap URLs indexed | 31/36; 12-15: 149/189 priority (same as 12-14) | all or a reason |
| Past-due dates/samples | 7; 0 since Oct 27 | 0 |
| URLs <3 inbound links | 0 since Oct 27 | 0 |
| Pages avg pos ≤20, ≥20 impr. | 5; 49 of 116 in 12-14 snapshot (29 with ≥20 impr.) | ≥7 |

## Last run (keep newest 3; older in ops/runs)
- 12-16 (04:03Z run) G13 rank 4 (live 4e9e0972): Las Vegas hotels: room for 4, nightly fee (9 hotels about $40-$62), parking, breakfast, 2 nights with a car, and winter pools (5 list none open; Mandalay Bay lazy river and wave pool closed). Integrity PASS_WITH_P3 (c2), persona 3.83, design 4.1 (c2). 1 trend flag closed. NEXT: first ET-day run of Dec 16 (this-week, Muse, sweep); A5 answer; San Antonio hotels (audit 5); picks row 1 from Dec 17; Christmas prices regen by Dec 18.
- 12-16 (03:03Z run) G13 rank 3 (live 9e2a8dea): San Diego hotels: room for 4, nightly fee (10 hotels about $29-$63), parking, breakfast, pool, 2 nights with a car; August room facts gone; La Jolla Shores exterior work to Jun 5 (Travelocity) shown. Integrity PASS_WITH_P3 (c2), persona 3.92, design 4.1 (c2).
- 12-16 (02:03Z run) G13 rank 2 (live e303c00a): NYC hotels: which room fits 4, nightly fee (5 hotels about $27-$56), parking, breakfast, pool for all 12; a "Start here" pick with a worked total; July room facts gone. Integrity PASS_WITH_P3 (c2), persona 3.67 (D28 bar), design 4.0 (c2). Deal flags closed: NPS 2027 free days (no page uses them), NCL $500 credit (terms re-read from Dec 17, HOLDS).
