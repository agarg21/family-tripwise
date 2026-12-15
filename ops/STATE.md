# STATE (operator working state; keep ≤8 KB; overwrite, don't append)

authority: owner-directed cloud scheduled task; hourly (owner 2026-12-09: keep hourly); ends 2027-01-15 17:00 America/New_York (extended by owner 2026-10-28)
caps: 1 transaction per run; daily_cap=none (owner 2026-10-27: no daily limit; the run cadence and the 90-minute lock are the only throttle)
today: 2026-12-15 transactions=16
run: {id: 2026-12-15T17:04:12-05:00, started_at: 2026-12-15T17:04:12-05:00}
last_public_release: 62a3d563 12-15 Boston Christmas: 14 outings, costs, Dec 24-25 hours (live); before: 9cfe093a Orlando zoo flood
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
- G13 audit: Mondays `node tools/page-audit.mjs --write`; Dec 7 list (ranks 1-40) done (SHAs + P3s: ops/runs). Dec 14 audit written (ops/page-quality/2026-12-14-audit.md); take its list top-down after picks 12-14. Open re-reads: hotel pages' July facts from Dec 15; Coronado beach, SeaWorld SD offers, Springs Preserve, FL pass page from Dec 16; Chicago CAF cruise Dec 21; NYC teens Dec 15. Shared q18-basis long line on 5 city stay pages: batch needs approval. Rhea picks 12-07 rows 1-4 done (ops/runs; row 4 P2 follow-up in G19).
- GSC: newest snapshot 12-15 (data to Dec 13); scoreboard refreshed 12-15 09Z. Every run whose claim sees a newer ops/gsc-snapshots/*.md updates this pointer AND the scoreboard numbers in its ops commit.
- DEPLOY BLOCKER from Dec 19: seo-qa fails once "planned opening" lines pass: site/ski/skiing-near-las-vegas-with-kids.html (Dec 18), ski/windham-conditions.html (Dec 19, 2 lines). Re-read those openings Dec 18 and reword before any other release.

## Scoreboard (Mondays: newest ops/gsc-snapshots/*.md + live checks)
| Metric | Baseline 2026-10-27 | Target 2026-11-13 |
|---|---|---|
| 28-day clicks / impr. | 8 / 3,202 | ≥15; 48 / 10,630 to Dec 13 (12-15 snapshot) |
| Sitemap URLs indexed | 31/36; 12-15: 149/189 priority (same as 12-14) | all or a reason |
| Past-due dates/samples | 7; 0 since Oct 27 | 0 |
| URLs <3 inbound links | 0 since Oct 27 | 0 |
| Pages avg pos ≤20, ≥20 impr. | 5; 49 of 116 in 12-14 snapshot (29 with ≥20 impr.) | ≥7 |

## Last run (keep newest 3; older in ops/runs)
- 12-15 (21:03Z run) G16 step 4 (live 62a3d563): Boston Christmas page 6 -> 14 outings, 5 priced for a family of 4 (≈ $20-$153), Christmas Eve/Day cards (La Salette lights free on Dec 25). Integrity PASS_WITH_P3 (c3), persona 4.2, design 3.86. Milk Mart flag closed (2025 page only). NEXT: flag t-c46ebb78e2 (NYC stores open Dec 25); Orlando design P2s by Dec 17 (HOLDS); the Dec 18-19 ski openings above; A5 answer; hotel July facts; Chicago hotels (audit 1); picks row 1 from Dec 17.
- 12-15 (20:03Z run) Live defect (live 9cfe093a): Orlando Christmas page listed the Asian Lantern Festival as on every night, but the zoo has been shut by flooding since Nov 23 with no reopening date. Outing removed (new `paused` field), dated notice on top, range now ≈ $106-$360; Dazzling Nights late-entry price and Wekiva Santa wording fixed. Integrity PASS_WITH_P3, persona 3.75, design 3.57 -> 3.71. SA restaurants + Mommy Poppins flags closed. NEXT: flag t-fd629ffaeb (Milk Mart, normal); the Orlando design P2s by Dec 17 (HOLDS); A5 answer; Boston Christmas re-read; hotel July facts; Chicago hotels (audit 1); picks row 1 from Dec 17.
- 12-15 (19:03Z run) Live defect (live 07f388fb): San Antonio zoo for 4 is ≈ $108-$142, was "from ≈ $32" ($8 is only select locals days), on things-to-do + itinerary (3 days with the zoo ≈ $232-$266, was from ≈ $156). Integrity PASS_WITH_P3, persona 3.75 (D28), design c1 3.71 FAIL -> c2 4.0. NEXT: trend flags (Orlando lanterns to Feb 14: fix the page end date; SA restaurants; newer ones); A5 answer; Boston Christmas re-read; hotel July facts; Chicago hotels (audit 1); picks row 1 from Dec 17.
