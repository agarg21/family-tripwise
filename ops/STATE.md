# STATE (operator working state; keep ≤8 KB; overwrite, don't append)

authority: owner-directed cloud scheduled task; hourly (owner 2026-12-09: keep hourly); ends 2027-01-15 17:00 America/New_York (extended by owner 2026-10-28)
caps: 1 transaction per run; daily_cap=none (owner 2026-10-27: no daily limit; the run cadence and the 90-minute lock are the only throttle)
today: 2026-12-16 transactions=13
run: {id: 2026-12-16T18:04:21Z, started_at: 2026-12-16T18:04:21Z}
last_public_release: 4ab03ff5 12-16 NYC Christmas (show prices, Dec 24-25 cards); before: d8d5db68 NYC hotel rooms
active: none

## Holds (what, unblock)
- D67 study past results (7afb9483): if the study receipts are re-priced before Dec 18 (Christmas) / Dec 25 (New Year), run `node tools/holiday-hotel-study-snapshot.mjs` in the same commit (test fails otherwise). P3s: answer box could add seen dates; past label ~33 words; box Christmas bullet repeats headline; range cells wrap at 390.
- Dated holds and re-reads: ops/HOLDS.md. Elf Experience NYC: still no ticket $ on the official site (Dec 14 copy); no further re-read. Each run: `node tools/holds-due.mjs` (prints only what is due today ET).
- Each run, at claim (step 3): if https://familytripwise.com/release.json sha is newer than last_public_release (owner-session releases skip STATE), record it in the claim commit.
- Each run, before any ops commit: `node --test tools/ops-state.test.mjs` (QUEUE ≤12 KB; trim finished history, don't append).
- ROLLOVER: deploys still go red from Dec 28 (Black Friday page: no photo, no $ once no deal is live). The fix is built but OFF: `past_season.recap_approved` in tools/page-generation/black-friday.json (persona 3.40 after 4 cycles, bar 3.5; integrity + design pass). Unblock: owner ask A5 (reviews/responses/2026-12-15; owner push sent 12-16 10Z, do not repeat before 12-23) = yes -> set true, fix the 'saved' tense, release; or a pass re-read by Dec 27 keeps a priced deal open. Mount Snow Jan 1 fixed (308c3c5e). Tahiti Village Jan 1 line fixed (856cf9d7; Jan 2 rehearsal: only the Black Friday page still blocks). Jan 4: SD things-to-do SeaWorld 'through Jan 3' line. Mondays: `node tools/rollover-rehearsal.mjs 3 7 14` (commit first; about 1.5 min a day).
- Muse 12-11..12-16 answered (reviews/responses/; A3/A4/A5/A6/O55/O56 open). Unindexed 40 = 35 ski, 3 SF Gold-at-Silver, Atlantis, SD rooms. Size rule: holds-due prints headroom; a file under 10% left is trimmed in that run's ops commit (OWNER exempt until O55). Until O55: no new OWNER lines; owner asks go in that day's response "Asks".
- P3 fixes (one per run): Christmas single dates done (30ea48e8); Crayola Thanksgiving already self-drops (until Nov 27); Six Flags GA Good to know merged (c299b84d; P3s: no test for the no-watch branch, 'so check Santa photos' wording); SD jungle-bells/wild-holidays observed_on Nov 1 older than any source (separate item: shifts clocks); BF soonest label "Earliest posted deadline" vs earlier unpriced line (persona P3: "Earliest priced deadline"). Ended deal pages: <title>/og:title ended marker; 4 v1 cruise ended pages onto the O54 template; one h1 label.
- /this-week/ + G05 sweep (done Dec 16; Dec 17 posts queued): first run each ET day `node tools/this-week.mjs`, commit (deploy refreshes live). SD teens ticket $ (11-01): re-observe (kids page + itinerary done Dec 4).
- Zernio: FB only. Skips: Epic Universe pass post (3.87; skip daily to Dec 22 or the public pass sale); LEGOLAND NY unit_short "by Jan 2"; reword Air and Space, Bronx birds; Gaylord ice! (no $). SeaWorld SA queueable (11-22).
- resort-facts.yml: Dec 12 artifact (ran Dec 13 06:00Z) processed 12-13 (58129b49); next cron Sat Dec 19 (dispatch from Dec 20 17:31Z if missing).
- G13 audit: Mondays `node tools/page-audit.mjs --write`; Dec 7 list (ranks 1-40) done (SHAs + P3s: ops/runs). Dec 14 audit written (ops/page-quality/2026-12-14-audit.md); rank 1 (Chicago hotels) done 38dbb4bc; rank 2 (NYC) e303c00a; rank 3 (San Diego) 9e2a8dea; rank 4 (Las Vegas) 4e9e0972; rank 5 (San Antonio) e294e268; LV teens (rank 6) 586d1446; NYC teens (7) ed262801; LV stay (9) 856cf9d7; LV itinerary (10) f7efc1ed; LV kids (12) 422db3e8; NYC rooms (8) d8d5db68; NYC Christmas (11) 4ab03ff5; next Orlando kids (13). Open re-reads: hotel pages' July facts from Dec 15; Coronado beach, SeaWorld SD offers, Springs Preserve, FL pass page from Dec 16; Chicago CAF cruise Dec 21. Shared q18-basis long line on 5 city stay pages: batch needs approval. Rhea picks 12-07 rows 1-4 done (ops/runs; row 4 P2 follow-up in G19).
- GSC: newest snapshot 12-16 (data to Dec 14); scoreboard refreshed 12-16 05Z. Every run whose claim sees a newer ops/gsc-snapshots/*.md updates this pointer AND the scoreboard numbers in its ops commit.
- Ski openings Dec 18-19 (LV Brian Head, Windham) no longer block deploys: rehearsal for Dec 19 and 20 clean at 6d49a9ed (lines retire themselves). Still re-read them per HOLDS.

## Scoreboard (Mondays: newest ops/gsc-snapshots/*.md + live checks)
| Metric | Baseline 2026-10-27 | Target 2026-11-13 |
|---|---|---|
| 28-day clicks / impr. | 8 / 3,202 | ≥15; 49 / 11,293 to Dec 14 (12-16 snapshot) |
| Sitemap URLs indexed | 31/36; 12-16: 151/189 priority (149 on 12-15) | all or a reason |
| Past-due dates/samples | 7; 0 since Oct 27 | 0 |
| URLs <3 inbound links | 0 since Oct 27 | 0 |
| Pages avg pos ≤20, ≥20 impr. | 5; 48 of 135 in 12-16 snapshot (26 with ≥20 impr.) | ≥7 |

## Last run (keep newest 3; older in ops/runs)
- 12-16 (17:03Z run) G13 rank 11 (live 4ab03ff5): NYC Christmas page had no price for its four big shows; now named unofficial ones (Radio City from ≈ $180 for 4, Elf ≈ $160, Nutcracker ≈ $328, circus ≈ $268-$400, ≈ $904 at Christmas), Dec 24 and 25 cards with costs, Santaland's last day. Integrity PASS_WITH_P3 (c3), persona 3.75, design 4.0. Two trend flags closed. NEXT: trend flag t-2a3575f672 (Dec 23 supermoon); Orlando with kids (audit 13); G18 re-price from Dec 18 (HOLDS); A5 answer; picks row 1 from Dec 17; Dec 18-19 ski openings; daily resort-status check after 18:30Z.
- 12-16 (16:03Z run) G13 rank 8 (live d8d5db68): NYC hotel rooms page showed Nov 21 prices that our Dec 2 searches had replaced (Beacon $588 is now unpriced); 21 hotels now show nightly fees (13 charge $23-$52), parking, guest limits and cribs, plus 3 picks on top. Integrity PASS (c3), persona 3.75, design 4.0. Two trend flags closed (no event). NEXT: trend flags t-9e7c2de59e (bus day trip, $104), t-d1b3497bc3 (Carroll Gardens library); NYC Christmas (audit 11); G18 re-price from Dec 18 (HOLDS); A5 answer; picks row 1 from Dec 17; Dec 18-19 ski openings.
- 12-16 (15:03Z run) G13 + G16 (live 0372eadb): Las Vegas rooms page still showed Grand Chateau at $543 although our Dec 2 search found no price; now 12 hotels with guest limits, hotel fee + parking (Westgate ≈ $67 a night extra with a car) and winter pool closures. Chicago Christmas: Bass Pro + Navy Pier fireworks re-read, unchanged. Sphere Orlando flag closed (proposal only). Integrity PASS_WITH_P3, persona 3.92, design 4.1. NEXT: trend flags t-4c90027a2c (Mommy Poppins NYC weekend roundup), t-1c19c80fab (SA shoppers, likely no action); NYC room-setups (audit 8); G18 re-price from Dec 18 (HOLDS); A5 answer; picks row 1 from Dec 17; Dec 18-19 ski openings.
