# STATE (operator working state; keep ≤8 KB; overwrite, don't append)

authority: owner-directed cloud scheduled task; hourly from 2026-10-27 10:00 until 2026-12-08 10:00 ET (owner 2026-10-29: hourly through the Black Friday deal window), then every 4 hours; ends 2027-01-15 17:00 America/New_York (extended by owner 2026-10-28)
caps: 1 transaction per run; daily_cap=none (owner 2026-10-27: no daily limit; the run cadence and the 90-minute lock are the only throttle)
today: 2026-12-05 transactions=6
run: {id: 2026-12-05T14:04Z, started_at: 2026-12-05T14:04Z}
last_public_release: 498193ce Six Flags Great America Gold Pass at Silver price check ($89 vs $69 tickets) + brand page (live)
active: none

## Holds (what, unblock)
- Dated holds and re-reads: ops/HOLDS.md. Each run: `node tools/holds-due.mjs` (prints only what is due today ET).
- Each run, at claim (step 3): if https://familytripwise.com/release.json sha is newer than last_public_release (owner-session releases skip STATE), record it in the claim commit.
- Each run, before any ops commit: `node --test tools/ops-state.test.mjs` (QUEUE ≤12 KB; trim finished history, don't append).
- Muse 2026-12-05 answered (reviews/responses/2026-12-05-response.md; asks A1/O55/O56 open). Dec 7 ET first run: check /deals/ + BF page live for lapsed Dec 6 cards (build vs data bug). Until O55: no new OWNER lines; new owner asks go in that day's response "Asks".
- P3 fixes (one per run): Christmas single dates done (30ea48e8); Crayola Thanksgiving already self-drops (until Nov 27); Six Flags GA Good to know merged (c299b84d; P3s: no test for the no-watch branch, 'so check Santa photos' wording); SD jungle-bells/wild-holidays observed_on Nov 1 older than any source (separate item: shifts clocks); SD kids page zoo $ still "checked November 1" (same $); Grand Central train show expiry (runs to Feb 21: re-verify); BF soonest label "Earliest posted deadline" vs earlier unpriced line (persona P3: "Earliest priced deadline"). Ended deal pages: <title>/og:title ended marker; 4 v1 cruise ended pages onto the O54 template; one h1 label.
- /this-week/: first run each ET day `node tools/this-week.mjs`, commit (deploy refreshes live). SD teens ticket $ (11-01): re-observe (kids page + itinerary done Dec 4). SD where-to-stay Coronado ferry 'read Nov 1' (upgrade-page-data ~1528): re-date to Dec 4 read (P3).
- Zernio: FB only. Skips: Six Flags GA P2s; LEGOLAND NY unit_short "by Jan 2"; reword Air and Space, Bronx birds; Gaylord ice! (no $). SeaWorld SA queueable (11-22).
- G13 audit: Mondays `node tools/page-audit.mjs --write`, work the ranked list top-down (first: 11-30).
- GSC: newest snapshot 11-30 (data to Nov 28); scoreboard refreshed 12-02 (Muse 12-02 #4).

## Scoreboard (Mondays: newest ops/gsc-snapshots/*.md + live checks)
| Metric | Baseline 2026-10-27 | Target 2026-11-13 |
|---|---|---|
| 28-day clicks / impr. | 8 / 3,202 | ≥15; 39 / 7,129 to Nov 28 (11-30 snapshot) |
| Sitemap URLs indexed | 31/36; 11-30: 117/184 priority (60 new ski, 5 room pages unindexed) | all or a reason |
| Past-due dates/samples | 7; 0 since Oct 27 | 0 |
| URLs <3 inbound links | 0 since Oct 27 | 0 |
| Pages avg pos ≤20, ≥20 impr. | 5; 33 in 11-30 snapshot (109 page rows; 11-29 had 195) | ≥7 |

## Last run
- 12-05 13:04Z G09w Six Flags Great America: Daily Tickets read Dec 5 (Good Any Day $69, same as Nov 28). New check Gold at Silver $89 (Dec 4, was $99): 2 visits ≈ $552 vs ≈ $356, ≈ $196 (36%), est.; listed to Dec 11; top saver on /deals/ + BF. Live 498193ce. Integrity c2 PASS_WITH_P3, persona c2 4.0 (clarity 4/5/4), design 4.14. Trend flags tennis + Krampus repeat closed. NEXT: flag t-47bf908e0e (Kensico Dam lights), holds due.
- 12-05 12:04Z G09w Six Flags Fiesta Texas: Daily Tickets read Dec 5 ($35, same as Dec 3 read: weekly fetch limit missed, noted). New check Gold at Silver $90 (Dec 4): 3 visits ≈ $420 vs ≈ $360, ≈ $60 (14%), est.; listed to Dec 11. Brand page 'Earlier offers no longer listed' when a park has open + ended offers. Live 0e8d2f56. Integrity PASS_WITH_P3, persona 4.0 (clarity 5/5/4), design 4.29. NEXT: trend flag t-0b76e5e467, GAm Gold check, holds due.
- 12-05 11:04Z Muse 12-05 answered (reviews/responses/2026-12-05-response.md). P1 HOLDS 16,358 -> 15,901 (Stowe/Breck/Park City opening waits now read by code; LEGOLAND CA extension left to the watch; Meow Wolf self-drops). /this-week/ unchanged at 06:04 ET. LV Dec 2 samples verified live; NYC July room facts = next G13 step 2. NEXT: holds due, NYC G13 step 2.
- 12-05 10:04Z G09w Six Flags re-price (HOLDS Dec 5): GA Daily Tickets read Dec 5 (lowest $39, was $49); new check Gold at Silver price $95 (Dec 4 read): 3 visits ≈ $468 vs ≈ $380, ≈ $88 (19%), est.; no end date, listed to Dec 11; brand page lead/tips re-worded. Live 127476be. Integrity c2 PASS_WITH_P3, persona 4.0 (clarity 4/5/4), design 4.14. NEXT: FT/GAm Gold checks, /this-week/ after 06:00 ET, holds due.
- 12-05 09:04Z G13 Boston itinerary 14-day re-read (8 official pages Dec 5): Swan Boats now posts Apr 17, 2027 reopening + hours (fares no year); ship Christmas/New Year closures added; stale Aquarium 'did not load' line removed. Live 3d911673. Integrity c2 PASS_WITH_P3, persona 4.0 (clarity 4/4/4), design 4.0. Christkindl daleyplaza page client_error (no retry). NEXT: /this-week/ first run after 06:00 ET, holds due.
