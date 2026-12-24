# STATE (operator working state; keep ≤8 KB; overwrite, don't append)

authority: owner-directed cloud scheduled task; hourly (owner 2026-12-09: keep hourly); ends 2027-01-15 17:00 America/New_York (extended by owner 2026-10-28)
caps: 1 transaction per run; daily_cap=none (owner 2026-10-27: no daily limit; the run cadence and the 90-minute lock are the only throttle)
today: 2026-12-24 transactions=12
run: {id: 2026-12-24T22:06Z, started_at: 2026-12-24T22:06Z}
last_public_release: 9fa5e0b9 12-24 G16 high trend flag: SA zoo Christmas Day $8 is Bexar County residents only (zoo offers page); SA Christmas page, itinerary, things-to-do show the visitor price; before: 1cee361e
active: {id: G21, branch: q/G21 (3c72dac5; steps 1-3: privacy page, analytics.js tag + section_time), next: release blocked 12-24 21Z by auto mode on the push to main (owner OK needed to release site-wide tag; then merge origin/main, tests, push, verify release.json + privacy page + tag live); step 4 ga-snapshot after first live day}

## Holds (what, unblock)
- D67 study: if its receipts are re-priced before Dec 25 (New Year), run `node tools/holiday-hotel-study-snapshot.mjs` in the same commit (test fails otherwise).
- Dated holds and re-reads: ops/HOLDS.md. Each run: `node tools/holds-due.mjs` (prints only what is due today ET).
- Each run, at claim (step 3): if https://familytripwise.com/release.json sha is newer than last_public_release (owner-session releases skip STATE), record it in the claim commit.
- Each run: read the Open list in ops/data-requests.md for lines the pages side must act on (SC1 to SC6 done; SC7 answered; SC8 Grand Targhee "No read" arrived 12-24 05Z, not yet answered).
- Each run, before any ops commit: `node --test tools/ops-state.test.mjs` (QUEUE ≤12 KB; trim finished history, don't append).
- ROLLOVER: Dec 28 block cleared 12-18 (b2415cbe, rehearsed clean): once the Six Flags offers end Dec 27 the Black Friday page shows the Disneyland resident ticket, marked "on sale since December 1" (`later_offers` in black-friday.json), until Jan 15. From Jan 16 the page has no $ again: needs A5 (`past_season.recap_approved`, persona 3.40 vs 3.5; reviews/responses/2026-12-15) or another priced deal. If Disney ends the ticket sooner, the block returns that day. Dec 24, 28 and Jan 4 rehearsed clean 12-21. Jan 15 red: HOLDS Jan 4 G18 line. Mondays: `node tools/rollover-rehearsal.mjs 3 7 14`.
- Muse 12-11..12-24 answered (reviews/responses/; A3-A7/O55 open; O56 only Club Med, to Jan 5 (yes by Jan 4)). Unindexed 25 (12-23) = 19 resorts, /ski/, 3 SF Gold-at-Silver, Atlantis, Disneyland ticket; build the split, don't hand-edit: `node -e 'for(const u of require("./ops/gsc-snapshots/<date>.json").gsc.priority_inspection.urls)if(!u.indexed)console.log(u.url)'`. Size rule: holds-due prints headroom; a file under 10% left is trimmed in that run's ops commit (OWNER exempt until O55). Until O55: no new OWNER lines; owner asks go in that day's response "Asks".
- P3 fixes (one per run): Six Flags GA Good to know merged (c299b84d; P3s: no test for the no-watch branch, 'so check Santa photos' wording); SD jungle-bells/wild-holidays observed_on Nov 1 older than any source (separate item: shifts clocks); Ended deal pages: <title>/og:title ended marker; 4 v1 cruise ended pages onto the O54 template; one h1 label.
- G05 sweep done Dec 24 (1cee361e), Dec 25 posts queued (3: DC Kwanzaa, Winter Park bands Dec 28, Hudson Yards; SF Great America skipped: $69 comparison from Dec 5). Next sweep Dec 25 after 06:00 ET (Dec 26 posts): SA noon balloon drop for Dec 28-30; SA Government Canyon hike and NYC Gantry (held) wait; River Rally read Dec 18 copy: re-read before Dec 26 if posted again. seo-qa: Windham tubing "open Dec 26" and Killington "Dec 28" (backup lines already switch). Post P3s: Kwanzaa 'register; first come' reads contradictory, 'noon to 2' (tours at 2); Winter Park Good-to-know 4 lines on the card. First run each ET day `node tools/this-week.mjs`, commit (deploy refreshes live). SD teens ticket $ (11-01): re-observe (kids page + itinerary done Dec 4).
- Zernio: FB only. Skips: LEGOLAND NY unit_short "by Jan 2"; reword Air and Space, Bronx birds; Gaylord ice! (no $). SeaWorld SA queueable (11-22).
- resort-facts.yml: Dec 19 artifact processed 12-19 (8928763e); next cron Sat Dec 26. 21 resorts' hand prices were re-read Dec 19 and hide Jan 19.
- G13 audit: Mondays `node tools/page-audit.mjs --write`; Dec 21 audit written (ops/page-quality/2026-12-21-audit.md; upcoming event dates no longer read as last year's checks): rank 1 Chicago hotels long lines done 3e7e0be6 (its July 23 review themes need a re-sample run); rank 2 LV hotels long line done 03825634; rank 3 DC rooms HELD q/G13-dc-rooms (4be99c91: catch 39->30 words; integrity PASS_WITH_P3 fixed, persona 4.08, design 3.86 FAIL: imagery 3, no first-screen photo on the shared rooms template, fix needs a 7-page batch approval; basis line also shared). Rank 4 SA hotels done 804cf6e4 (P3s ranks 1-4: ops/runs). Next rank 5 Chicago teens. Open re-reads: hotel pages' July facts from Dec 15; Coronado beach, SeaWorld SD offers, Springs Preserve, FL pass page from Dec 16. SA July 2026 review themes still to re-sample (QUEUE G18). Shared q18-basis long line on 5 city stay pages: batch needs approval.
- GSC: newest snapshot 12-24, collected 17:18Z (data to Dec 22); scoreboard refreshed 12-24 19Z. A run whose claim sees a newer snapshot updates this pointer and the scoreboard in its ops commit.
- Dated QA checks use the Eastern day. Rehearsed clean: Dec 18, 20, 21, 26 (4f721197). Jan 14-15 red: January hotel samples and the PV example stay expire (HOLDS Jan 4/Jan 8), and one page loses a quality check.

- PICKS 12-21 row 1 HELD: q/PICKS-1221-1 (827d7126, LEGOLAND NY ended page) waits for owner A7 (reviews/responses/2026-12-18): persona 4.00 without shareability, 3.60 with; integrity and design pass. If yes: merge main, regenerate, test, release, set the row's Status. Do not re-review or rebuild; picks are done until then. No answer by Jan 4: don't merge; row Status 'skip: no answer to A7' (Muse 12-22 Q6).

## Scoreboard (Mondays: newest ops/gsc-snapshots/*.md + live checks)
| Metric | Baseline 2026-10-27 | Target 2026-11-13 |
|---|---|---|
| 28-day clicks / impr. | 8 / 3,202 | ≥15; 49 / 12,275 to Dec 22 (12-24 snapshot) |
| Sitemap URLs indexed | 31/36; 12-24: 166/190 priority | all or a reason |
| Past-due dates/samples | 7; 0 since Oct 27 | 0 |
| URLs <3 inbound links | 0 since Oct 27 | 0 |
| Pages avg pos ≤20, ≥20 impr. | 5; 69 of 160 in 12-24 snapshot (30 with ≥20 impr.) | ≥7 |

## Last run (keep newest 3; older in ops/runs)
- 12-24 21Z run (Dec 24 ET) G21 analytics steps 1-3 built on q/G21: privacy page rewritten for GA4, site/analytics.js on every page (prod host only, never under webdriver), section_time tracker. Tests 0 fail, seo-qa 0 errors, browser-check --all 0; integrity FAIL (tall sections uncounted) -> PASS_WITH_P3. Push to main blocked by auto mode: NOT released. NEXT: owner OK, then release.
- 12-24 20Z run (Dec 24 ET) G16 normal trend flags dropped (2): Orlando Sanford Christmas Eve bicycle giveaway (charity for local kids, no visitor action); Brevard church weather shelter (not family travel). Resort-status read already done today (18:44Z). No page change. NEXT: G05 Dec 25 after 06:00 ET; HOLDS due re-reads.
- 12-24 19Z run (Dec 24 ET) G09w flags dropped (2): Club Med phone label only; SeaWorld Orlando "Buy 1 Day Get 2nd Day Free" flash sale unread (robots blocks parameter copies; offers page read Dec 22) -> HOLDS Dec 29. No page change. GSC 12-24 snapshot: 49 clicks / 12,275 impr. NEXT: Orlando bicycle giveaway trend flag (normal); G05 Dec 25 after 06:00 ET.
