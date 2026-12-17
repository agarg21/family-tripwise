# STATE (operator working state; keep ≤8 KB; overwrite, don't append)

authority: owner-directed cloud scheduled task; hourly (owner 2026-12-09: keep hourly); ends 2027-01-15 17:00 America/New_York (extended by owner 2026-10-28)
caps: 1 transaction per run; daily_cap=none (owner 2026-10-27: no daily limit; the run cadence and the 90-minute lock are the only throttle)
today: 2026-12-17 transactions=17
run: {id: 2026-12-17T23:04Z, started_at: 2026-12-17T23:04Z}
last_public_release: 0e9fabee 12-17 Las Vegas kids guide + itinerary, Orlando kids guide holiday hours; before: c8936057 NYC guides holiday hours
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
- 12-17 22Z run (Dec 17 ET) G16 (live 0e9fabee): Las Vegas kids guide + itinerary and Orlando kids guide show holiday hours to Jan 3, with a pick for Dec 24, 25, 31 and Jan 1. The Las Vegas plan had sent families to Fremont Street on Dec 31 (21 and over, per local guides); Kennedy Space Center is closed Dec 25. Integrity PASS_WITH_P3 (c2), persona 4.0 each, design 3.86/4.0/3.86 (D34). All city guides now have the box. NEXT: Dec 18 ski openings (Las Vegas ski page blocks deploys from Dec 19), Windham + RC terms Dec 19; Boston Santa post for Dec 19; G18 re-price from Dec 18.
- 12-17 21Z run (Dec 17 ET) G16 (live c8936057): the NYC kids guide and itinerary show holiday hours to Jan 3. They had missed that the Children's Museum (Day 1 of the plan) is closed Mon Dec 21 and 28, and that the Bronx Zoo stops daytime entry at noon on lights dates. Integrity PASS_WITH_P3, persona 3.92/4.0, design 3.86/4.0. NEXT: trend flag free CTA rides on New Year's Eve (Chicago), then Wollman Rink lesson (NYC, January); ski openings re-read Dec 18 (Las Vegas) and Dec 19 (Windham), RC terms Dec 19; Boston Santa post for Dec 19; G18 re-price from Dec 18; Las Vegas + Orlando kids guides have no holiday-hours box (check need).
- 12-17 20Z run (Dec 17 ET) D23 (live f1d07c47): DC and Boston itineraries restyled: section titles below the h1, three day cards in a row, one row per stop with other rules folded. DC shows a family-of-4 cost; Boston adds a $218 museum total and picks Day 2 for kids 4 and 8; DC's rain swap now works. Integrity PASS_WITH_P3, persona 3.67 both, design 4.0 both. NEXT: trend flag Orlando Star Tree party (Dec 18); ski openings re-read Dec 18 (Las Vegas) and Dec 19 (Windham), RC terms Dec 19; Boston Santa post for Dec 19; G18 re-price from Dec 18.
