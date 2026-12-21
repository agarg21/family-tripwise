# STATE (operator working state; keep ≤8 KB; overwrite, don't append)

authority: owner-directed cloud scheduled task; hourly (owner 2026-12-09: keep hourly); ends 2027-01-15 17:00 America/New_York (extended by owner 2026-10-28)
caps: 1 transaction per run; daily_cap=none (owner 2026-10-27: no daily limit; the run cadence and the 90-minute lock are the only throttle)
today: 2026-12-21 transactions=3
run: {id: 2026-12-21T04:04-05:00, started_at: 2026-12-21T04:04-05:00}
last_public_release: 31dc0ff9 12-21 Boston + Chicago Christmas forecast; before: 6cdffa5e forecast re-read (NYC, DC, Orlando)
active: none

## Holds (what, unblock)
- D67 study: if its receipts are re-priced before Dec 25 (New Year), run `node tools/holiday-hotel-study-snapshot.mjs` in the same commit (test fails otherwise).
- Dated holds and re-reads: ops/HOLDS.md. Each run: `node tools/holds-due.mjs` (prints only what is due today ET).
- Each run, at claim (step 3): if https://familytripwise.com/release.json sha is newer than last_public_release (owner-session releases skip STATE), record it in the claim commit.
- Each run: read the Open list in ops/data-requests.md for lines the pages side must act on (SC1 to SC4 done).
- Each run, before any ops commit: `node --test tools/ops-state.test.mjs` (QUEUE ≤12 KB; trim finished history, don't append).
- ROLLOVER: Dec 28 block cleared 12-18 (b2415cbe, rehearsed clean): once the Six Flags offers end Dec 27 the Black Friday page shows the Disneyland resident ticket, marked "on sale since December 1" (`later_offers` in black-friday.json), until Jan 15. From Jan 16 the page has no $ again: needs A5 (`past_season.recap_approved`, persona 3.40 vs 3.5; reviews/responses/2026-12-15) or another priced deal. If Disney ends the ticket sooner, the block returns that day. Dec 21, 25-28, 31 and Jan 4 rehearsed clean 12-20 (71995bac). Jan 15 red: HOLDS Jan 4 G18 line. Mondays: `node tools/rollover-rehearsal.mjs 3 7 14` (commit first; about 1.5 min a day).
- Muse 12-11..12-18 answered (reviews/responses/; A3/A4/A5/A6/O55 open; O56 left only for Club Med). Unindexed 29 (12-17) = 25 ski, 3 SF Gold-at-Silver, Atlantis; recompute with each snapshot. Size rule: holds-due prints headroom; a file under 10% left is trimmed in that run's ops commit (OWNER exempt until O55). Until O55: no new OWNER lines; owner asks go in that day's response "Asks".
- P3 fixes (one per run): Christmas single dates done (30ea48e8); Crayola Thanksgiving already self-drops (until Nov 27); Six Flags GA Good to know merged (c299b84d; P3s: no test for the no-watch branch, 'so check Santa photos' wording); SD jungle-bells/wild-holidays observed_on Nov 1 older than any source (separate item: shifts clocks); BF soonest label "Earliest posted deadline" vs earlier unpriced line (persona P3: "Earliest priced deadline"). Ended deal pages: <title>/og:title ended marker; 4 v1 cruise ended pages onto the O54 template; one h1 label.
- G05 sweep done Dec 20 (bb729386), Dec 21 posts queued; next sweep Dec 21 after 06:00 ET (Dec 22 posts; a deal fits, e.g. Great Adventure from Dec 23; Orlando noon party is ready): first run each ET day `node tools/this-week.mjs`, commit (deploy refreshes live). SD teens ticket $ (11-01): re-observe (kids page + itinerary done Dec 4).
- Zernio: FB only. Skips: Epic Universe pass post (3.87; skip daily to Dec 22 or the public pass sale); LEGOLAND NY unit_short "by Jan 2"; reword Air and Space, Bronx birds; Gaylord ice! (no $). SeaWorld SA queueable (11-22).
- resort-facts.yml: Dec 19 artifact processed 12-19 (8928763e); next cron Sat Dec 26. 21 resorts' hand prices were re-read Dec 19 and hide Jan 19.
- G13 audit: Mondays `node tools/page-audit.mjs --write`; Dec 7 list (ranks 1-40) done (SHAs + P3s: ops/runs). Dec 14 audit written (ops/page-quality/2026-12-14-audit.md); rank 1 (Chicago hotels) done 38dbb4bc; rank 2 (NYC) e303c00a; rank 3 (San Diego) 9e2a8dea; rank 4 (Las Vegas) 4e9e0972; rank 5 (San Antonio) e294e268; LV teens (rank 6) 586d1446; NYC teens (7) ed262801; LV stay (9) 856cf9d7; LV itinerary (10) f7efc1ed; LV kids (12) 422db3e8; NYC rooms (8) d8d5db68; NYC Christmas (11) 4ab03ff5; Orlando kids (13) dfb0ec12; Chicago teens (19) 48892e92; Busch Gardens passes (14) done 8f4be64c; Chicago Christmas (17) drive-thru unit 511d6870. Open re-reads: hotel pages' July facts from Dec 15; Coronado beach, SeaWorld SD offers, Springs Preserve, FL pass page from Dec 16. SA July 2026 review themes still to re-sample (QUEUE G18). Shared q18-basis long line on 5 city stay pages: batch needs approval. Rhea picks 12-07 rows 1-4 done (ops/runs; row 4 P2 follow-up in G19).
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
- 12-21 08Z run (Dec 21 ET) G16 (live 31dc0ff9): Boston and Chicago Christmas forecast. Boston leads with the rain-day museum (≈ $67 to $109 for 4) to Dec 23, skating if dry; Chicago says ZooLights tonight, not Wednesday (rain 100%). Integrity PASS_WITH_P3 (c2), persona 3.67 and 3.83, design 3.57 and 3.71 (D34). Heart-attack trend flag closed (not an outing). NEXT: after 06:00 ET G05 sweep (commit the daily refresh); then Monday page audit and rollover rehearsal.
- 12-21 07Z run (Dec 21 ET) G16 (live 6cdffa5e): NYC, DC, Orlando Christmas forecast re-read from the public weather pages: Orlando Dec 24 90%, DC rain Wed afternoon to Thu, NYC Christmas Day no rain listed; DC's Wednesday card now warns before ZooLights; no old chance shows on Dec 24. Integrity PASS_WITH_P3 (c2), persona 3.81, design 3.86, 3.86, 3.57 (D34). NEXT: Boston + Chicago forecast by Dec 22; after 06:00 ET G05 sweep.
- 12-21 06Z run (Dec 21 ET) G16 calendar row 12 (live 62b35f47): NYC ski page says which of 7 hills are open this week (Camelback opened Dec 20) and leads with an open, priced one (Big SNOW, $324.96 + tax for 4). Renderer: an expected date that has passed reads 'was expected'; aged reads are named; DC's line gains its date range. Integrity PASS_WITH_P3 (c2), persona 3.67, design 3.7 (D34). NEXT: after 06:00 ET: G05 sweep; Dec 22: `forecast` on 6 cities and Harry Potter forest prices (HOLDS); Chicago ski open lines; two normal trend flags (Orlando Cosmic Concerts, Chicago market).
