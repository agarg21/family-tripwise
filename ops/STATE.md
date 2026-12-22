# STATE (operator working state; keep ≤8 KB; overwrite, don't append)

authority: owner-directed cloud scheduled task; hourly (owner 2026-12-09: keep hourly); ends 2027-01-15 17:00 America/New_York (extended by owner 2026-10-28)
caps: 1 transaction per run; daily_cap=none (owner 2026-10-27: no daily limit; the run cadence and the 90-minute lock are the only throttle)
today: 2026-12-22 transactions=8
run: {id: 2026-12-22T13:04Z, started_at: 2026-12-22T13:04Z}
last_public_release: 56cfdf21 12-22 G16: theme-park Christmas page, Six Flags Great Adventure Dec 24 likely 1-7 p.m., Dec 25 likely closed; before: 51969686
active: none

## Holds (what, unblock)
- D67 study: if its receipts are re-priced before Dec 25 (New Year), run `node tools/holiday-hotel-study-snapshot.mjs` in the same commit (test fails otherwise).
- Dated holds and re-reads: ops/HOLDS.md. Each run: `node tools/holds-due.mjs` (prints only what is due today ET).
- Each run, at claim (step 3): if https://familytripwise.com/release.json sha is newer than last_public_release (owner-session releases skip STATE), record it in the claim commit.
- Each run: read the Open list in ops/data-requests.md for lines the pages side must act on (SC1 to SC6 done).
- Each run, before any ops commit: `node --test tools/ops-state.test.mjs` (QUEUE ≤12 KB; trim finished history, don't append).
- ROLLOVER: Dec 28 block cleared 12-18 (b2415cbe, rehearsed clean): once the Six Flags offers end Dec 27 the Black Friday page shows the Disneyland resident ticket, marked "on sale since December 1" (`later_offers` in black-friday.json), until Jan 15. From Jan 16 the page has no $ again: needs A5 (`past_season.recap_approved`, persona 3.40 vs 3.5; reviews/responses/2026-12-15) or another priced deal. If Disney ends the ticket sooner, the block returns that day. Dec 24, 28 and Jan 4 rehearsed clean 12-21. Jan 15 red: HOLDS Jan 4 G18 line. Mondays: `node tools/rollover-rehearsal.mjs 3 7 14` (commit first; about 1.5 min a day).
- Muse 12-11..12-21 answered (reviews/responses/; A3-A7/O55 open; O56 only Club Med, to about Jan 3). Unindexed 27 (12-21) = 21 resorts, /ski/, 3 SF Gold-at-Silver, Atlantis, Disneyland ticket; recompute with each snapshot from its .json (`gsc.priority_inspection.urls`, `indexed`). Size rule: holds-due prints headroom; a file under 10% left is trimmed in that run's ops commit (OWNER exempt until O55). Until O55: no new OWNER lines; owner asks go in that day's response "Asks".
- P3 fixes (one per run): Six Flags GA Good to know merged (c299b84d; P3s: no test for the no-watch branch, 'so check Santa photos' wording); SD jungle-bells/wild-holidays observed_on Nov 1 older than any source (separate item: shifts clocks); BF soonest label "Earliest posted deadline" vs earlier unpriced line (persona P3: "Earliest priced deadline"). Ended deal pages: <title>/og:title ended marker; 4 v1 cruise ended pages onto the O54 template; one h1 label.
- G05 sweep done Dec 22 (51969686), Dec 23 posts queued (3: SA Chicken N Pickle noon NYE, DC dinosaur skull, Epic passes). Next sweep Dec 23 after 06:00 ET (Dec 24 posts): Six Flags Great Adventure deal (re-read Dec 22, book by Dec 27) is eligible from Dec 24; SA Government Canyon hike and NYC Gantry (held) wait; SA noon balloon drop for Dec 28-30. First run each ET day `node tools/this-week.mjs`, commit (deploy refreshes live). SD teens ticket $ (11-01): re-observe (kids page + itinerary done Dec 4).
- Zernio: FB only. Skips: LEGOLAND NY unit_short "by Jan 2"; reword Air and Space, Bronx birds; Gaylord ice! (no $). SeaWorld SA queueable (11-22).
- resort-facts.yml: Dec 19 artifact processed 12-19 (8928763e); next cron Sat Dec 26. 21 resorts' hand prices were re-read Dec 19 and hide Jan 19.
- G13 audit: Mondays `node tools/page-audit.mjs --write`; Dec 21 audit written (ops/page-quality/2026-12-21-audit.md; upcoming event dates no longer read as last year's checks): work it from rank 1 (Chicago hotels: one July 23 fact, 2 long paragraphs). Open re-reads: hotel pages' July facts from Dec 15; Coronado beach, SeaWorld SD offers, Springs Preserve, FL pass page from Dec 16. SA July 2026 review themes still to re-sample (QUEUE G18). Shared q18-basis long line on 5 city stay pages: batch needs approval. Rhea picks 12-07 rows 1-4 done (ops/runs; row 4 P2 follow-up in G19).
- GSC: newest snapshot 12-21, collected 19:50Z (data to Dec 19); scoreboard refreshed 12-21 20Z. Compare collected_at too: a file can be re-collected under the same name. Every run whose claim sees a newer ops/gsc-snapshots/*.md updates this pointer AND the scoreboard numbers in its ops commit.
- Dated QA checks use the Eastern day (85451aba). Rehearsed clean: Dec 18, 20, 21, 26 (4f721197). Jan 14-15 red: January hotel samples and the PV example stay expire (HOLDS Jan 4/Jan 8), and one page loses a quality check.

- PICKS 12-21 row 1 HELD: q/PICKS-1221-1 (827d7126, LEGOLAND NY ended page) waits for owner A7 (reviews/responses/2026-12-18): persona 4.00 without shareability, 3.60 with; integrity and design pass. If yes: merge main, regenerate, test, release, set the row's Status. Do not re-review or rebuild; picks are done until then.

## Scoreboard (Mondays: newest ops/gsc-snapshots/*.md + live checks)
| Metric | Baseline 2026-10-27 | Target 2026-11-13 |
|---|---|---|
| 28-day clicks / impr. | 8 / 3,202 | ≥15; 53 / 11,934 to Dec 19 (12-21 snapshot) |
| Sitemap URLs indexed | 31/36; 12-21: 163/190 priority | all or a reason |
| Past-due dates/samples | 7; 0 since Oct 27 | 0 |
| URLs <3 inbound links | 0 since Oct 27 | 0 |
| Pages avg pos ≤20, ≥20 impr. | 5; 54 of 151 in 12-21 snapshot (27 with ≥20 impr.) | ≥7 |

## Last run (keep newest 3; older in ops/runs)
- 12-22 12Z run (Dec 22 ET) G16 HOLDS re-read live 56cfdf21: SFGA official page (Dec 22) still no Christmas hours; park.fan + Haunted Attraction Network (Dec 16) give Dec 24 1-7 p.m., Dec 25 closed -> 'Likely'; Disney sell-outs no newer report. Reviews: integrity PASS_WITH_P3, persona 4.0 (clarity 4/5/4), design 4.0. P3s: 'Likely closed' bullet to say 'Christmas Day'; Dec 24 could read 'Open' (park says so). Windham/Killington tubing QA warnings are lookahead only: pages self-retire (checked Dec 27-Jan 3). NEXT: trend flag t-2dc1a0d8e4 (Cocoa Beach Surfing Santas may be cancelled; not on our pages); G05 Dec 23.
- 12-22 11Z run (Dec 22 ET) G05 sweep live 51969686: Dec 23 queue = SA noon NYE ($10 a child), DC Ankylosaurus skull (free, on view to Jan 3), Epic passes (price per news sites); 13 repeats/holds skipped with reasons. SF Great Adventure Gold-at-Silver re-read: $95, ends 12/27, $39 tickets unchanged; dates only (4 deal pages, D4 staleness). Reviews: integrity FAIL (P2 Epic price unlabelled) -> PASS_WITH_P3; persona 4.0-4.27, design 4.0-4.14. NEXT: G05 Dec 23 (SFGA deal post Dec 24); seo-qa: Windham/Killington tubing dates fail Dec 26/28.
- 12-22 10Z run (Dec 22 ET) G09w 2 flags closed, no page change: Royal Caribbean kicker renamed Europe & Alaska -> Caribbean (our card names only BOGO60 + Free 3rd & 4th, still listed); NCL new "Up to $1,000 off per stateroom" (terms read Dec 17: read from Dec 24, HOLDS); NCL 50% card already dropped Dec 21. docs/research/deal-watch-flags-2026-12-22-rc-ncl.md. NEXT: G05 sweep after 06:00 ET (Dec 23 posts); seo-qa: Windham/Killington tubing dates fail Dec 26/28.
