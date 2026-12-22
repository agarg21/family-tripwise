# STATE (operator working state; keep ≤8 KB; overwrite, don't append)

authority: owner-directed cloud scheduled task; hourly (owner 2026-12-09: keep hourly); ends 2027-01-15 17:00 America/New_York (extended by owner 2026-10-28)
caps: 1 transaction per run; daily_cap=none (owner 2026-10-27: no daily limit; the run cadence and the 90-minute lock are the only throttle)
today: 2026-12-22 transactions=0
run: {id: 2026-12-22T05:04Z, started_at: 2026-12-22T05:04Z}
last_public_release: 7dc5073e 12-22 Las Vegas ski page: both hills open in Christmas week, holiday hours; before: 30cf2692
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
- G05 sweep done Dec 21 (95fd26a1), Dec 22 posts queued (2: DC rink, Orlando noon party); next sweep Dec 22 after 06:00 ET (Dec 23 posts; candidate Dec 28-30: SA noon balloon drop; a deal fits, e.g. Six Flags Great Adventure; NYC First Day walk post held until its sign-up opens, persona 3.73): first run each ET day `node tools/this-week.mjs`, commit (deploy refreshes live). SD teens ticket $ (11-01): re-observe (kids page + itinerary done Dec 4).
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
- 12-22 04Z run (Dec 21 ET) G16 LV ski Christmas week live 7dc5073e: Lee Canyon open (Dec 21: 5/7 lifts, 22/34 trails; open daily incl. holidays 9-4), Brian Head open via daily code read (73/73; lifts 9:30-4, night skiing as of Dec 18, no holiday hours); 'Christmas week' bullet replaces stale 'last read Dec 14' line. Reviews: integrity PASS_WITH_P3, persona 4.17 (clarity 5/4/4), design 4.29 (first screen 5). Calendar row 12 now covers all 5 ski cities. NEXT: trend flag t-aafc70b386 (SA Zoo Ralston pricing), then Dec 22 after 06:00 ET G05 sweep.
- 12-22 03Z run (Dec 21 ET) G16 Boston ski Christmas week live 30cf2692: Wachusett (opened Dec 20; Eve 8-4, Day 4-9:30 p.m., NYE to midnight) and Pats Peak (9-4 to Dec 24, closed Dec 25) lead as open; Blue Hills and Nashoba not open (OnTheSnow: about Dec 26); answer box Pats Peak Mon-Thu $218 to Dec 24; Saturday prices Dec 26-Jan 1. Reviews: integrity PASS_WITH_P3, persona 3.75 (clarity 4/4/4), design 3.71 (first screen 4). docs/research/boston-ski-open-status-2026-12-22.md. NEXT: Dec 22 after 06:00 ET G05 sweep.
- 12-22 02Z run (Dec 21 ET) G16 trend flags, no page change: Secret NYC's "$19 Dyker Heights tour" is a DIY visit (subway + pastries), no operator or booking; the NYC page already has the free card and the dated $35/$75 tour line. Harlem toy store gift-card giveaway: one-off, not an outing. docs/research/nyc-dyker-diy-harlem-toys-trend-check-2026-12-22.md. NEXT: Dec 22 after 06:00 ET G05 sweep; then G16 calendar / P3s.
