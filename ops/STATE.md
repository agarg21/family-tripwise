# STATE (operator working state; keep ≤8 KB; overwrite, don't append)

authority: owner-directed cloud scheduled task; hourly (owner 2026-12-09: keep hourly); ends 2027-01-15 17:00 America/New_York (extended by owner 2026-10-28)
caps: 1 transaction per run; daily_cap=none (owner 2026-10-27: no daily limit; the run cadence and the 90-minute lock are the only throttle)
today: 2026-12-17 transactions=13
run: {id: 2026-12-17T19:04Z, started_at: 2026-12-17T19:04Z}
last_public_release: 111f6cbc 12-17 San Antonio + Boston guides holiday hours; before: bbe1b99e San Diego guides holiday hours
active: none

## Holds (what, unblock)
- D67 study past results (7afb9483): if the study receipts are re-priced before Dec 18 (Christmas) / Dec 25 (New Year), run `node tools/holiday-hotel-study-snapshot.mjs` in the same commit (test fails otherwise). P3s: answer box could add seen dates; past label ~33 words; box Christmas bullet repeats headline; range cells wrap at 390.
- Dated holds and re-reads: ops/HOLDS.md. Each run: `node tools/holds-due.mjs` (prints only what is due today ET).
- Each run, at claim (step 3): if https://familytripwise.com/release.json sha is newer than last_public_release (owner-session releases skip STATE), record it in the claim commit.
- Each run, before any ops commit: `node --test tools/ops-state.test.mjs` (QUEUE ≤12 KB; trim finished history, don't append).
- ROLLOVER: deploys still go red from Dec 28 (Black Friday page: no photo, no $ once no deal is live). The fix is built but OFF: `past_season.recap_approved` in tools/page-generation/black-friday.json (persona 3.40 after 4 cycles, bar 3.5; integrity + design pass). Unblock: owner ask A5 (reviews/responses/2026-12-15; owner push sent 12-16 10Z, do not repeat before 12-23) = yes -> set true, fix the 'saved' tense, release; or a pass re-read by Dec 27 keeps a priced deal open. Mount Snow Jan 1 fixed (308c3c5e). Jan 2 rehearsal: only the Black Friday page still blocks. Jan 4 (rehearsed 12-17): only a URL under 3 inbound links and a lost quality check block. Mondays: `node tools/rollover-rehearsal.mjs 3 7 14` (commit first; about 1.5 min a day).
- Muse 12-11..12-17 answered (reviews/responses/; A3/A4/A5/A6/O55/O56 open). Unindexed 36 = 31 ski, 3 SF Gold-at-Silver, Atlantis, SD rooms. Size rule: holds-due prints headroom; a file under 10% left is trimmed in that run's ops commit (OWNER exempt until O55). Until O55: no new OWNER lines; owner asks go in that day's response "Asks".
- P3 fixes (one per run): Christmas single dates done (30ea48e8); Crayola Thanksgiving already self-drops (until Nov 27); Six Flags GA Good to know merged (c299b84d; P3s: no test for the no-watch branch, 'so check Santa photos' wording); SD jungle-bells/wild-holidays observed_on Nov 1 older than any source (separate item: shifts clocks); BF soonest label "Earliest posted deadline" vs earlier unpriced line (persona P3: "Earliest priced deadline"). Ended deal pages: <title>/og:title ended marker; 4 v1 cruise ended pages onto the O54 template; one h1 label.
- /this-week/ + G05 sweep (done Dec 17; Dec 18 posts queued): first run each ET day `node tools/this-week.mjs`, commit (deploy refreshes live). SD teens ticket $ (11-01): re-observe (kids page + itinerary done Dec 4).
- Zernio: FB only. Skips: Epic Universe pass post (3.87; skip daily to Dec 22 or the public pass sale); LEGOLAND NY unit_short "by Jan 2"; reword Air and Space, Bronx birds; Gaylord ice! (no $). SeaWorld SA queueable (11-22).
- resort-facts.yml: Dec 12 artifact (ran Dec 13 06:00Z) processed 12-13 (58129b49); next cron Sat Dec 19 (dispatch from Dec 20 17:31Z if missing).
- G13 audit: Mondays `node tools/page-audit.mjs --write`; Dec 7 list (ranks 1-40) done (SHAs + P3s: ops/runs). Dec 14 audit written (ops/page-quality/2026-12-14-audit.md); rank 1 (Chicago hotels) done 38dbb4bc; rank 2 (NYC) e303c00a; rank 3 (San Diego) 9e2a8dea; rank 4 (Las Vegas) 4e9e0972; rank 5 (San Antonio) e294e268; LV teens (rank 6) 586d1446; NYC teens (7) ed262801; LV stay (9) 856cf9d7; LV itinerary (10) f7efc1ed; LV kids (12) 422db3e8; NYC rooms (8) d8d5db68; NYC Christmas (11) 4ab03ff5; Orlando kids (13) dfb0ec12; next Busch Gardens passes (14). Open re-reads: hotel pages' July facts from Dec 15; Coronado beach, SeaWorld SD offers, Springs Preserve, FL pass page from Dec 16; Chicago CAF cruise Dec 21. Shared q18-basis long line on 5 city stay pages: batch needs approval. Rhea picks 12-07 rows 1-4 done (ops/runs; row 4 P2 follow-up in G19).
- GSC: newest snapshot 12-17, collected 16:39Z (data to Dec 15); scoreboard refreshed 12-17 17Z. Compare collected_at too: a file can be re-collected under the same name. Every run whose claim sees a newer ops/gsc-snapshots/*.md updates this pointer AND the scoreboard numbers in its ops commit.
- Dated QA checks use the Eastern day (85451aba). Rehearsed clean: Dec 18, 20, 21, 26 (4f721197). Jan 14 rehearsal is red: PV January example stay (HOLDS Jan 8), a sitemap URL under 3 inbound links, and a page losing a quality check; find the last two by Jan 8.

## Scoreboard (Mondays: newest ops/gsc-snapshots/*.md + live checks)
| Metric | Baseline 2026-10-27 | Target 2026-11-13 |
|---|---|---|
| 28-day clicks / impr. | 8 / 3,202 | ≥15; 51 / 11,490 to Dec 15 (12-17 snapshot) |
| Sitemap URLs indexed | 31/36; 12-17: 160/189 priority | all or a reason |
| Past-due dates/samples | 7; 0 since Oct 27 | 0 |
| URLs <3 inbound links | 0 since Oct 27 | 0 |
| Pages avg pos ≤20, ≥20 impr. | 5; 47 of 138 in 12-17 snapshot (26 with ≥20 impr.) | ≥7 |

## Last run (keep newest 3; older in ops/runs)
- 12-17 18Z run (Dec 17 ET) G16 (live 111f6cbc): San Antonio kids + itinerary and the Boston itinerary show holiday hours Dec 19-Jan 3. San Antonio had sent families to the Witte when The DoSeum is closed; on Tue Dec 22 both may be closed (the Witte's Dec 22-25 notice has no year). Integrity PASS_WITH_P3, persona 4.17/3.75/4.00, design 3.86/3.71/3.86. Resort status dispatched 18:30Z. NEXT: DC guide holiday hours before Dec 22; ski openings re-read Dec 18 (Las Vegas) and Dec 19 (Windham); Boston Santa post for Dec 19; G18 re-price from Dec 18; RC terms Dec 19.
- 12-17 17Z run (Dec 17 ET) G16 (live bbe1b99e): San Diego kids, toddlers and itinerary pages show holiday hours Dec 19-Jan 3; they had missed that the children's museum opens Tue Dec 22 and closes Dec 24, 25, 29. Integrity PASS_WITH_P3, persona 3.83/3.75/3.92, design 4.29/4.0/4.29. NEXT: resort status dispatch after 18:30Z; same hours check for Boston, San Antonio (DoSeum) and DC guides before Dec 22; Boston Santa post for Dec 19; G18 re-price from Dec 18; RC terms Dec 19. Ski openings (Las Vegas, Windham) rehearsed clean to Dec 21: re-read, not a deploy block.
- 12-17 16Z run (Dec 17 ET) G16 (live 3df97bb8): both Chicago guides show what's open Dec 21-Jan 3; they had said the Children's Museum is closed on Tue Dec 22 and 29 (it is open). Price row on top of things-to-do. Integrity PASS_WITH_P3, persona 3.92/3.92, design 4.0/4.14. NEXT: resort status dispatch after 18:30Z; MUST FIX on Dec 18 (Las Vegas ski 'planned Dec 18') and Dec 19 (Windham) or the next deploy fails; Boston Santa post for Dec 19; G18 re-price from Dec 18; RC terms Dec 19; Jan 3: San Diego SeaWorld line, inbound links and a quality check block the Jan 4 deploy.
