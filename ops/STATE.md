# STATE (operator working state; keep ≤8 KB; overwrite, don't append)

authority: owner-directed cloud scheduled task; hourly (owner 2026-12-09: keep hourly); ends 2027-01-15 17:00 America/New_York (extended by owner 2026-10-28)
caps: 1 transaction per run; daily_cap=none (owner 2026-10-27: no daily limit; the run cadence and the 90-minute lock are the only throttle)
today: 2026-12-18 transactions=11
run: {id: 2026-12-18T16:04Z, started_at: 2026-12-18T16:04Z}
last_public_release: 15b2321a 12-18 Las Vegas Christmas Day dining; before: 7422a65b San Diego Christmas Day dining
active: none

## Holds (what, unblock)
- D67 study: if its receipts are re-priced before Dec 25 (New Year), run `node tools/holiday-hotel-study-snapshot.mjs` in the same commit (test fails otherwise).
- Dated holds and re-reads: ops/HOLDS.md. Each run: `node tools/holds-due.mjs` (prints only what is due today ET).
- Each run, at claim (step 3): if https://familytripwise.com/release.json sha is newer than last_public_release (owner-session releases skip STATE), record it in the claim commit.
- Each run, before any ops commit: `node --test tools/ops-state.test.mjs` (QUEUE ≤12 KB; trim finished history, don't append).
- ROLLOVER: Dec 28 block cleared 12-18 (b2415cbe, rehearsed clean): once the Six Flags offers end Dec 27 the Black Friday page shows the Disneyland resident ticket, marked "on sale since December 1" (`later_offers` in black-friday.json), until Jan 15. From Jan 16 the page has no $ again: needs A5 (`past_season.recap_approved`, persona 3.40 vs 3.5; reviews/responses/2026-12-15) or another priced deal. If Disney ends the ticket sooner, the block returns that day. Jan 4 rehearsal (12-18) red: a first-screen paragraph over 30 words and a URL under 3 inbound links: find both by Jan 2. Mondays: `node tools/rollover-rehearsal.mjs 3 7 14` (commit first; about 1.5 min a day).
- Muse 12-11..12-18 answered (reviews/responses/; A3/A4/A5/A6/O55 open; O56 left only for Club Med). Unindexed 29 (12-17) = 25 ski, 3 SF Gold-at-Silver, Atlantis; recompute with each snapshot. Size rule: holds-due prints headroom; a file under 10% left is trimmed in that run's ops commit (OWNER exempt until O55). Until O55: no new OWNER lines; owner asks go in that day's response "Asks".
- P3 fixes (one per run): Christmas single dates done (30ea48e8); Crayola Thanksgiving already self-drops (until Nov 27); Six Flags GA Good to know merged (c299b84d; P3s: no test for the no-watch branch, 'so check Santa photos' wording); SD jungle-bells/wild-holidays observed_on Nov 1 older than any source (separate item: shifts clocks); BF soonest label "Earliest posted deadline" vs earlier unpriced line (persona P3: "Earliest priced deadline"). Ended deal pages: <title>/og:title ended marker; 4 v1 cruise ended pages onto the O54 template; one h1 label.
- /this-week/ + G05 sweep (done Dec 18; Dec 18-19 posts queued): first run each ET day `node tools/this-week.mjs`, commit (deploy refreshes live). SD teens ticket $ (11-01): re-observe (kids page + itinerary done Dec 4).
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
- 12-18 15Z run (Dec 18 ET) G16 (live 15b2321a): Las Vegas Christmas page now says where to eat on Christmas Day: 5 places, ≈ $80 to $280 for 4; pick = Rainforest Cafe if booked, ≈ $128 with tax and tip; Dec 24 to 26 ≈ $182. All 8 cities now have the section. Chicago Dec 26 to 31 flag closed (page already covers it). Integrity PASS_WITH_P3 (c2), persona 3.75, design 3.86. NEXT, FIRST: Las Vegas ski page still says a tubing hill is "planned to open Dec 18" (ski-near-cities.json): re-read and fix before midnight ET or every deploy fails from Dec 19; same for Windham before Dec 20. Then trend flag t-3bcf4f503e (San Antonio tamales essay, unread); Grand Geneva, Mountain Creek, RC terms from Dec 19.
- 12-18 14Z run (Dec 18 ET) G16 (live 7422a65b): San Diego Christmas page now says where to eat on Christmas Day: 5 places, ≈ $52 to $250 for 4; pick = The Prado in Balboa Park, ≈ $281 with tax and tip; Dec 24 to 26 ≈ $653 to $673; Balboa Park's paid city lots are free that day. Flags closed: Atlantis Holiday Savings ended, 2 ended Great Wolf pages now 404, Orlando airport crowds. Integrity PASS (c2), persona 4.0, design 3.86. NEXT: trend flag t-3d9502f507 (Chicago, Dec 26 to 31 list); Las Vegas dining section by Dec 22 (leads at the end of the San Diego evidence file); Windham, Grand Geneva, Mountain Creek, RC terms from Dec 19.
- 12-18 13Z run (Dec 18 ET) G16 (live 25d55b21): Boston Christmas page now says where to eat on Christmas Day: 5 places, ≈ $76 to $550 for 4; pick = Fogo de Chão, ≈ $238 with tax and tip; Dec 24 to 26 ≈ $391; says the Frog Pond rink is closed that day. Orlando New Year's Eve trend flag checked and cleared (adult parties only). Integrity PASS_WITH_P3 (c2), persona 3.92, design 4.0; Dec 19 and 26 rehearsals clean. NEXT: trend flag t-dc7efb981f (Orlando airport crowds); same dining section for San Diego and Las Vegas by Dec 22; Windham, Grand Geneva, Mountain Creek, RC terms from Dec 19.
