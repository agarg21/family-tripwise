# STATE (operator working state; keep ≤8 KB; overwrite, don't append)

authority: owner-directed cloud scheduled task; hourly (owner 2026-12-09: keep hourly); ends 2027-01-15 17:00 America/New_York (extended by owner 2026-10-28)
caps: 1 transaction per run; daily_cap=none (owner 2026-10-27: no daily limit; the run cadence and the 90-minute lock are the only throttle)
today: 2026-12-15 transactions=13
run: {id: 2026-12-15T19:04Z, started_at: 2026-12-15T19:04Z}
last_public_release: 17f7ed00 (resort-status rebuild); before: 6e602343 12-15 San Antonio Christmas page: Dec 24/25 cards with costs, real zoo prices, Pearl rink, River Walk boat, Light Park (live); before: b027b228 Orlando Christmas page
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

## Scoreboard (Mondays: newest ops/gsc-snapshots/*.md + live checks)
| Metric | Baseline 2026-10-27 | Target 2026-11-13 |
|---|---|---|
| 28-day clicks / impr. | 8 / 3,202 | ≥15; 48 / 10,630 to Dec 13 (12-15 snapshot) |
| Sitemap URLs indexed | 31/36; 12-15: 149/189 priority (same as 12-14) | all or a reason |
| Past-due dates/samples | 7; 0 since Oct 27 | 0 |
| URLs <3 inbound links | 0 since Oct 27 | 0 |
| Pages avg pos ≤20, ≥20 impr. | 5; 49 of 116 in 12-14 snapshot (29 with ≥20 impr.) | ≥7 |

## Last run (keep newest 3; older in ops/runs)
- 12-15 (18:04Z run) G16 step 4 (live 6e602343): San Antonio Christmas page has a card each for Dec 24/25 with costs (zoo ≈ $32 on Dec 25, ≈ $108-$142 other days; was shown as ≈ $32), plus Pearl rink (≈ $80), River Walk boat (≈ $65, reseller), The Light Park. Integrity PASS_WITH_P3 (c3), persona 3.92, design 3.71. Resort-status dispatched 18:33Z, success. NEXT: 2 normal trend flags (Orlando lanterns to Feb 14: fix the page end date; SA restaurants); zoo "from ≈ $32" on SA itinerary + things-to-do (HOLDS SA); A5 answer; same re-read for Boston Christmas; hotel July facts; Chicago hotels (audit 1); picks row 1 from Dec 17.
- 12-15 (17:03Z run) G16 step 4 (live b027b228): Orlando Christmas page has a card each for Dec 24/25 with costs, the free nightly Lake Eola tree show to Jan 6, SEA LIFE + Orlando Eye (from ≈ $140), first lantern price (≈ $90), SeaWorld corrected $240 -> $280. Integrity PASS_WITH_P3, persona 3.75, design 4.0. 3 AMC popcorn flags closed. NEXT: any new trend flag; resort-status dispatch after 18:30Z if today unread; A5 answer; same re-read for SA/Boston Christmas; hotel July facts; Chicago hotels (audit 1); picks row 1 from Dec 17.
- 12-15 (16:04Z run) G16 step 4 (live c4d34376): DC Christmas page adds Washington Harbour rink (≈ $76 for 4, open Dec 24 and 25) and Sculpture Garden rink (≈ $82), a card per day for Dec 24/25 with costs, Folger holiday hours; Winter Walk now ≈ $92-$96 to Dec 31. Integrity PASS_WITH_P3, persona 3.75, design 3.86 (D34). Ski dates for Dec 18/19 need no fix: rehearsal clean Dec 19, 20, 26 (seo-qa still warns). NEXT: 3 AMC popcorn trend flags (national snack offer: first check); A5 answer; same re-read for Orlando/SA/Boston Christmas; hotel July facts; Chicago hotels (audit 1); picks row 1 from Dec 17.
