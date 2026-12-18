# STATE (operator working state; keep ≤8 KB; overwrite, don't append)

authority: owner-directed cloud scheduled task; hourly (owner 2026-12-09: keep hourly); ends 2027-01-15 17:00 America/New_York (extended by owner 2026-10-28)
caps: 1 transaction per run; daily_cap=none (owner 2026-10-27: no daily limit; the run cadence and the 90-minute lock are the only throttle)
today: 2026-12-17 transactions=20
run: {id: 2026-12-18T03:04Z, started_at: 2026-12-18T03:04Z}
last_public_release: e4eed015 12-17 Chicago, San Diego, San Antonio hotel prices re-read; before: e1630d79 Orlando, DC, Boston
active: none

## Holds (what, unblock)
- D67 study (e4eed015): if its receipts are re-priced before Dec 25 (New Year), run `node tools/holiday-hotel-study-snapshot.mjs` in the same commit (test fails otherwise). Before Dec 25: top of the page still says "Past results only"/"Past prices" while Jan 1-3 is ahead; apply `stayOver` to the hero, pastAnswer, description, button, CSV status.
- Dated holds and re-reads: ops/HOLDS.md. Each run: `node tools/holds-due.mjs` (prints only what is due today ET).
- Each run, at claim (step 3): if https://familytripwise.com/release.json sha is newer than last_public_release (owner-session releases skip STATE), record it in the claim commit.
- Each run, before any ops commit: `node --test tools/ops-state.test.mjs` (QUEUE ≤12 KB; trim finished history, don't append).
- ROLLOVER: deploys still go red from Dec 28 (Black Friday page: no photo, no $ once no deal is live). The fix is built but OFF: `past_season.recap_approved` in tools/page-generation/black-friday.json (persona 3.40 after 4 cycles, bar 3.5; integrity + design pass). Unblock: owner ask A5 (reviews/responses/2026-12-15; owner push sent 12-16 10Z, do not repeat before 12-23) = yes -> set true, fix the 'saved' tense, release; or a pass re-read by Dec 27 keeps a priced deal open. Mount Snow Jan 1 fixed (308c3c5e). Jan 2 rehearsal: only the Black Friday page still blocks. Jan 4 (rehearsed 12-17): only a URL under 3 inbound links and a lost quality check block. Mondays: `node tools/rollover-rehearsal.mjs 3 7 14` (commit first; about 1.5 min a day).
- Muse 12-11..12-17 answered (reviews/responses/; A3/A4/A5/A6/O55/O56 open). Unindexed 36 = 31 ski, 3 SF Gold-at-Silver, Atlantis, SD rooms. Size rule: holds-due prints headroom; a file under 10% left is trimmed in that run's ops commit (OWNER exempt until O55). Until O55: no new OWNER lines; owner asks go in that day's response "Asks".
- P3 fixes (one per run): Christmas single dates done (30ea48e8); Crayola Thanksgiving already self-drops (until Nov 27); Six Flags GA Good to know merged (c299b84d; P3s: no test for the no-watch branch, 'so check Santa photos' wording); SD jungle-bells/wild-holidays observed_on Nov 1 older than any source (separate item: shifts clocks); BF soonest label "Earliest posted deadline" vs earlier unpriced line (persona P3: "Earliest priced deadline"). Ended deal pages: <title>/og:title ended marker; 4 v1 cruise ended pages onto the O54 template; one h1 label.
- /this-week/ + G05 sweep (done Dec 17; Dec 18 posts queued): first run each ET day `node tools/this-week.mjs`, commit (deploy refreshes live). SD teens ticket $ (11-01): re-observe (kids page + itinerary done Dec 4).
- Zernio: FB only. Skips: Epic Universe pass post (3.87; skip daily to Dec 22 or the public pass sale); LEGOLAND NY unit_short "by Jan 2"; reword Air and Space, Bronx birds; Gaylord ice! (no $). SeaWorld SA queueable (11-22).
- resort-facts.yml: Dec 12 artifact (ran Dec 13 06:00Z) processed 12-13 (58129b49); next cron Sat Dec 19 (dispatch from Dec 20 17:31Z if missing).
- G13 audit: Mondays `node tools/page-audit.mjs --write`; Dec 7 list (ranks 1-40) done (SHAs + P3s: ops/runs). Dec 14 audit written (ops/page-quality/2026-12-14-audit.md); rank 1 (Chicago hotels) done 38dbb4bc; rank 2 (NYC) e303c00a; rank 3 (San Diego) 9e2a8dea; rank 4 (Las Vegas) 4e9e0972; rank 5 (San Antonio) e294e268; LV teens (rank 6) 586d1446; NYC teens (7) ed262801; LV stay (9) 856cf9d7; LV itinerary (10) f7efc1ed; LV kids (12) 422db3e8; NYC rooms (8) d8d5db68; NYC Christmas (11) 4ab03ff5; Orlando kids (13) dfb0ec12; Chicago teens (19) 48892e92; next Busch Gardens passes (14). Open re-reads: hotel pages' July facts from Dec 15; Coronado beach, SeaWorld SD offers, Springs Preserve, FL pass page from Dec 16. SA July 2026 review themes still to re-sample (QUEUE G18). Shared q18-basis long line on 5 city stay pages: batch needs approval. Rhea picks 12-07 rows 1-4 done (ops/runs; row 4 P2 follow-up in G19).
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
- 12-18 01Z run (Dec 17 ET) G18 (live e4eed015): Chicago, San Diego and San Antonio hotel, rooms and area pages, holiday study and home on Dec 17 prices (spend $1.02, ledger about $11.5 of 20). San Diego's first pick is now Homewood Downtown. Area pages name a first area in plain words. Integrity PASS_WITH_P3 (c3), persona 3.50-4.08, design 4.0-4.29. Dec 18 and 24 rehearsals clean. NEXT: first run Dec 18: this-week sweep; trend flag DC Metro free rides on New Year's Eve (and 3 others); Windham/RC from Dec 19; Boston Santa post for Dec 19.
- 12-18 00Z run (Dec 17 ET) G18 (live e1630d79): Orlando, DC and Boston hotel + rooms pages, holiday hotel study and home cards on Dec 17 prices (spend $0.35, ledger about $10.5 of 20). DC low fell to $159 a night (was $179); Embassy is now cheapest there. Integrity PASS_WITH_P3 (c2), persona 3.58-4.0, design 4.0-4.14 (c3). Dec 18 rehearsal clean. NEXT: first run Dec 18: this-week sweep; G18 for Chicago, SD, SA (New Year before Dec 25); Windham/RC from Dec 19; Boston Santa post for Dec 19.
- 12-17 23Z run (Dec 17 ET) G16 + G13 (live 48892e92): Chicago with teens rebuilt on the shared teen layout: 9 priced picks, a boat tour that runs in winter (the page led with a cruise that stops Dec 20), curfew rules, holiday hours. Integrity PASS_WITH_P3 (c2), persona 4.1, design 4.0. Trend flag closed (Smithsonian job news). Rehearsals Dec 18-21 clean, Las Vegas ski page included. NEXT: Dec 18: this-week sweep, Grand Geneva/Windham/RC re-reads from Dec 19, Boston Santa post for Dec 19, G18 re-price.
