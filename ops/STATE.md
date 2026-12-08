# STATE (operator working state; keep ≤8 KB; overwrite, don't append)

authority: owner-directed cloud scheduled task; hourly from 2026-10-27 10:00 until 2026-12-08 10:00 ET (owner 2026-10-29: hourly through the Black Friday deal window), then every 4 hours; ends 2027-01-15 17:00 America/New_York (extended by owner 2026-10-28)
caps: 1 transaction per run; daily_cap=none (owner 2026-10-27: no daily limit; the run cadence and the 90-minute lock are the only throttle)
today: 2026-12-07 transactions=17
run: {id: 2026-12-08T04:04Z, started_at: 2026-12-08T04:04Z}
last_public_release: 56827781 12-08 04:5xZ: G19 no-count tile on ~46 resort pages: 'No lift count today', action first, dated season-opening line (live)
active: none

## Holds (what, unblock)
- D67 study past results (7afb9483): if the study receipts are re-priced before Dec 18 (Christmas) / Dec 25 (New Year), run `node tools/holiday-hotel-study-snapshot.mjs` in the same commit (test fails otherwise). P3s: answer box could add seen dates; past label ~33 words; box Christmas bullet repeats headline; range cells wrap at 390.
- Dated holds and re-reads: ops/HOLDS.md. Each run: `node tools/holds-due.mjs` (prints only what is due today ET).
- Each run, at claim (step 3): if https://familytripwise.com/release.json sha is newer than last_public_release (owner-session releases skip STATE), record it in the claim commit.
- Each run, before any ops commit: `node --test tools/ops-state.test.mjs` (QUEUE ≤12 KB; trim finished history, don't append).
- Muse 2026-12-07 answered (reviews/responses/2026-12-07-response.md; asks A1/O55/O56 open). HOLDS trim (a) done 12-07 (15,720). Dec 8: first run after 05:00Z dispatches deploy-pages (Dec 7 lapses: 13 ski Epic/Cyber deal lines, RC + Carnival BF lines) and checks /deals/, BF page, NCL OBC line and Vail live. Until O55: no new OWNER lines; owner asks go in that day's response "Asks".
- P3 fixes (one per run): Christmas single dates done (30ea48e8); Crayola Thanksgiving already self-drops (until Nov 27); Six Flags GA Good to know merged (c299b84d; P3s: no test for the no-watch branch, 'so check Santa photos' wording); SD jungle-bells/wild-holidays observed_on Nov 1 older than any source (separate item: shifts clocks); BF soonest label "Earliest posted deadline" vs earlier unpriced line (persona P3: "Earliest priced deadline"). Ended deal pages: <title>/og:title ended marker; 4 v1 cruise ended pages onto the O54 template; one h1 label.
- /this-week/: first run each ET day `node tools/this-week.mjs`, commit (deploy refreshes live). SD teens ticket $ (11-01): re-observe (kids page + itinerary done Dec 4).
- Zernio: FB only. Skips: Six Flags GA P2s; LEGOLAND NY unit_short "by Jan 2"; reword Air and Space, Bronx birds; Gaylord ice! (no $). SeaWorld SA queueable (11-22).
- resort-facts.yml: Dec 5 artifact processed 12-06 (7abd1e4c); next cron Sat Dec 12 (dispatch from Dec 13 17:31Z if missing).
- G13 audit: Mondays `node tools/page-audit.mjs --write` (12-07 done), work the ranked list top-down. Rhea picks (ops/seo-lead/picks-2026-12-07.md) rank right after G16: row 1 done 161323a5; row 2 done 610087e6; row 3 done d0964841; row 4 done 2b01cf57 (P2 disputed: ~46 pages lack a recent lift count, title promise; follow-up in G19). Row 3 P3s: pass guides could lead with a family-of-4 $; Beaches/Atlantis metas lost the company line; Six Flags "Listed until" wording. P3 (row 1): lone 5th card at 1280 on Chicago/NYC grids (auto-fit grid later); LV links could give drive time if the ski page records it.
- GSC: newest snapshot 12-04 (data to Dec 2); scoreboard refreshed 12-06 (Muse 12-06 #3). Pointer follows each new snapshot.

## Scoreboard (Mondays: newest ops/gsc-snapshots/*.md + live checks)
| Metric | Baseline 2026-10-27 | Target 2026-11-13 |
|---|---|---|
| 28-day clicks / impr. | 8 / 3,202 | ≥15; 42 / 7,817 to Dec 2 (12-04 snapshot) |
| Sitemap URLs indexed | 31/36; 12-04: 121/184 priority | all or a reason |
| Past-due dates/samples | 7; 0 since Oct 27 | 0 |
| URLs <3 inbound links | 0 since Oct 27 | 0 |
| Pages avg pos ≤20, ≥20 impr. | 5; 53 in 12-04 snapshot (205 page rows) | ≥7 |

## Last run
- 12-08 03:04Z G19 row-4 P2: no-count 'Is it open today?' tile now one label 'No lift count today', resort link first, honest reader line ('gave no count we could read', +'yesterday' client-side), dated 'Season opening was set for <date> per <source> (read <date>)' (season-opening wording only; later read wins; quotes hide 14 days after read). Live 56827781 (okemo, telluride checked). Integrity FAIL→PASS_WITH_P3, persona 3.83→4.0 (clarity 4/4/4), design FAIL→4.14. NEXT: new trend flag (8dccc014); Dec 8 deploy dispatch after 05:00Z.
- 12-08 02:04Z G16 trend flags t-50da1ed371 (SA Report holiday list: fetch not granted, no retry; SA events covered by SA Christmas page re-reads) and t-96a1324059 (LI gift card giveaway: nothing to plan) closed; no release. NEXT: no trend/deal flags; Dec 8 deploy dispatch after 05:00Z, then /this-week/ refresh and holds due.
- 12-08 01:04Z G16 trend flag t-f847e8b080 (Palmhouse Evanston holiday market): only a third-party listing readable (Dec 12, cocktails/vendors, no kids programming, organiser unnamed); not built, flag closed, no release. NEXT: trend flag t-50da1ed371 (SA Report holiday list); Dec 8 deploy dispatch after 05:00Z.
- 12-08 00:03Z G16 trend flag t-cb631c640a (SAUCED Night Market, Chicago Athletic Association): organiser page read: Fri-Sat Dec 11-12, 5-10 p.m., free, all ages, 21+ to drink, no kids/holiday programming; not built (same bar as Wicker Park market), flag closed, no release. NEXT: trend flag t-f847e8b080 (Evanston Palmhouse market); Dec 8 deploy dispatch after 05:00Z.
- 12-07 23:04Z G09w 5 flags (SeaWorld Orlando, LEGOLAND CA package, Six Flags GAd/FT/GAm offers): GAd Special Offers read Dec 7: Gold $95 lists Free General Parking, "Visits All 2027 Season" (vs Dec 4 "all 2026 & 2027"); card now "Parking included", leads with the 2027 season (conflict shown), listed to Dec 14; other 4 flags closed, no change. Deploy failed once (post 429>420 chars), fixed a9ace697, live (page checked). Integrity FAIL→PASS_WITH_P3, persona 4.3 (clarity 5/5/5), design 4.29. NEXT: 2 new trend flags.
- 12-07 22:04Z G16 trend flag t-7f7e0edf96 (Mommy Poppins NYC unusual Christmas events list): fetch not granted (no retry); list roundup, its NYC events are covered by the NYC Christmas page re-reads; closed, no release. NEXT: no trend flags; G16 holds (Dec 8 deploy dispatch after 05:00Z).
- 12-07 21:03Z G16 trend t-019bbb21dd (10News SD bowl matchups): games not carded; free Port of San Diego Holiday Bowl Parade (Mon Dec 28, 8 a.m., roads close 6:30) card + news line on SD Christmas page, read on holidaybowl.com + Visit SD Dec 7; live 230f018c (page checked). Integrity PASS_WITH_P3, persona 3.92 guide (clarity 4/4/4), design 4.0. P3s: free bullet in answer box long (3 free events). NEXT: trend flag t-7f7e0edf96 (NYC unusual events list).
