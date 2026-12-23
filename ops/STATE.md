# STATE (operator working state; keep ≤8 KB; overwrite, don't append)

authority: owner-directed cloud scheduled task; hourly (owner 2026-12-09: keep hourly); ends 2027-01-15 17:00 America/New_York (extended by owner 2026-10-28)
caps: 1 transaction per run; daily_cap=none (owner 2026-10-27: no daily limit; the run cadence and the 90-minute lock are the only throttle)
today: 2026-12-23 transactions=3
run: {id: 2026-12-23T08:03Z, started_at: 2026-12-23T08:03Z}
last_public_release: 40bfbc59 12-23 Six Flags Great America Gold re-read (valid all 2027; renewal special 1/4); before: 25cff76c
active: none

## Holds (what, unblock)
- D67 study: if its receipts are re-priced before Dec 25 (New Year), run `node tools/holiday-hotel-study-snapshot.mjs` in the same commit (test fails otherwise).
- Dated holds and re-reads: ops/HOLDS.md. Each run: `node tools/holds-due.mjs` (prints only what is due today ET).
- Each run, at claim (step 3): if https://familytripwise.com/release.json sha is newer than last_public_release (owner-session releases skip STATE), record it in the claim commit.
- Each run: read the Open list in ops/data-requests.md for lines the pages side must act on (SC1 to SC6 done).
- Each run, before any ops commit: `node --test tools/ops-state.test.mjs` (QUEUE ≤12 KB; trim finished history, don't append).
- ROLLOVER: Dec 28 block cleared 12-18 (b2415cbe, rehearsed clean): once the Six Flags offers end Dec 27 the Black Friday page shows the Disneyland resident ticket, marked "on sale since December 1" (`later_offers` in black-friday.json), until Jan 15. From Jan 16 the page has no $ again: needs A5 (`past_season.recap_approved`, persona 3.40 vs 3.5; reviews/responses/2026-12-15) or another priced deal. If Disney ends the ticket sooner, the block returns that day. Dec 24, 28 and Jan 4 rehearsed clean 12-21. Jan 15 red: HOLDS Jan 4 G18 line. Mondays: `node tools/rollover-rehearsal.mjs 3 7 14` (commit first; about 1.5 min a day).
- Muse 12-11..12-22 answered (reviews/responses/; A3-A7/O55 open; O56 only Club Med, to about Jan 3). Unindexed 26 (12-22) = 21 resorts, /ski/, 3 SF Gold-at-Silver, Atlantis, Disneyland ticket; recompute with each snapshot from its .json (`gsc.priority_inspection.urls`, `indexed`). Size rule: holds-due prints headroom; a file under 10% left is trimmed in that run's ops commit (OWNER exempt until O55). Until O55: no new OWNER lines; owner asks go in that day's response "Asks".
- P3 fixes (one per run): Six Flags GA Good to know merged (c299b84d; P3s: no test for the no-watch branch, 'so check Santa photos' wording); SD jungle-bells/wild-holidays observed_on Nov 1 older than any source (separate item: shifts clocks); BF soonest label "Earliest posted deadline" vs earlier unpriced line (persona P3: "Earliest priced deadline"). Ended deal pages: <title>/og:title ended marker; 4 v1 cruise ended pages onto the O54 template; one h1 label.
- G05 sweep done Dec 22 (51969686), Dec 23 posts queued (3: SA Chicken N Pickle noon NYE, DC dinosaur skull, Epic passes). Next sweep Dec 23 after 06:00 ET (Dec 24 posts): Six Flags Great Adventure deal (re-read Dec 22, book by Dec 27) is eligible from Dec 24; SA Government Canyon hike and NYC Gantry (held) wait; SA noon balloon drop for Dec 28-30; Winter Park band parade (Dec 28, no price listed: not 'free') for Dec 27-28. First run each ET day `node tools/this-week.mjs`, commit (deploy refreshes live). SD teens ticket $ (11-01): re-observe (kids page + itinerary done Dec 4).
- Zernio: FB only. Skips: LEGOLAND NY unit_short "by Jan 2"; reword Air and Space, Bronx birds; Gaylord ice! (no $). SeaWorld SA queueable (11-22).
- resort-facts.yml: Dec 19 artifact processed 12-19 (8928763e); next cron Sat Dec 26. 21 resorts' hand prices were re-read Dec 19 and hide Jan 19.
- G13 audit: Mondays `node tools/page-audit.mjs --write`; Dec 21 audit written (ops/page-quality/2026-12-21-audit.md; upcoming event dates no longer read as last year's checks): rank 1 Chicago hotels long lines done 3e7e0be6 (its July 23 review themes need a re-sample run; P3s: Example "≈ $661" could be bold, "two-room" wraps); next rank 2 LV hotels (1 long line). Open re-reads: hotel pages' July facts from Dec 15; Coronado beach, SeaWorld SD offers, Springs Preserve, FL pass page from Dec 16. SA July 2026 review themes still to re-sample (QUEUE G18). Shared q18-basis long line on 5 city stay pages: batch needs approval. Rhea picks 12-07 rows 1-4 done (ops/runs; row 4 P2 follow-up in G19).
- GSC: newest snapshot 12-22, collected 17:35Z (data to Dec 20); scoreboard refreshed 12-22 22Z. Compare collected_at too: a file can be re-collected under the same name. Every run whose claim sees a newer ops/gsc-snapshots/*.md updates this pointer AND the scoreboard numbers in its ops commit.
- Dated QA checks use the Eastern day (85451aba). Rehearsed clean: Dec 18, 20, 21, 26 (4f721197). Jan 14-15 red: January hotel samples and the PV example stay expire (HOLDS Jan 4/Jan 8), and one page loses a quality check.

- PICKS 12-21 row 1 HELD: q/PICKS-1221-1 (827d7126, LEGOLAND NY ended page) waits for owner A7 (reviews/responses/2026-12-18): persona 4.00 without shareability, 3.60 with; integrity and design pass. If yes: merge main, regenerate, test, release, set the row's Status. Do not re-review or rebuild; picks are done until then. No answer by Jan 4: don't merge; row Status 'skip: no answer to A7' (Muse 12-22 Q6).

## Scoreboard (Mondays: newest ops/gsc-snapshots/*.md + live checks)
| Metric | Baseline 2026-10-27 | Target 2026-11-13 |
|---|---|---|
| 28-day clicks / impr. | 8 / 3,202 | ≥15; 49 / 12,010 to Dec 20 (12-22 snapshot) |
| Sitemap URLs indexed | 31/36; 12-22: 164/190 priority | all or a reason |
| Past-due dates/samples | 7; 0 since Oct 27 | 0 |
| URLs <3 inbound links | 0 since Oct 27 | 0 |
| Pages avg pos ≤20, ≥20 impr. | 5; 58 of 154 in 12-22 snapshot (28 with ≥20 impr.) | ≥7 |

## Last run (keep newest 3; older in ops/runs)
- 12-23 07Z run (Dec 23 ET) HOLD re-read live 40bfbc59: Six Flags Great America Season Passes (Dec 23): Gold now "Valid all 2027" (was 2026 & 2027), renewal special to 1/4 (Gold) and 1/3 (Prestige) (the watcher's 1/4), upgrade still ends 12/27 at $89; day ticket still "On Sale Soon". Persona 4.0 (clarity 4/5/4), design 4.14, integrity PASS_WITH_P3 (P3: parking row could say Dec 23; ended Silver page says 2026 and 2027 on its Nov 28 read). NEXT: G05 sweep after 06:00 ET.
- 12-23 06Z run (Dec 23 ET) G16 FORECAST live 25cff76c: NWS copies issued Dec 22 for Orlando (Thu 70%, high 79; Fri high 53) and Chicago (Wed 90% storms, rain to snow showers; Thu 30% snow showers, high 27; Fri 38); lines run to Dec 24. SA: no current NWS copy, its line left after Dec 23. Persona 4.08/4.08, design 4.0, integrity PASS_WITH_P3 (P3: Chicago box 'today' wording, Orlando 'dry' vs showers to 1 a.m.). NEXT: G05 after 06:00 ET; forecast re-read Dec 24.
- 12-23 05Z run (Dec 23 ET) G16 FORECAST live 9c5684f3: NWS re-read for NYC, DC, Boston (NYC 1-2 in. Thu, gusts 46 mph, flood watch; Boston 100% possibly heavy, gusts 47, Christmas Day 80% before noon; DC copy issued Dec 22: Fri sunny, high 42); lines run to Dec 24; NYC and Boston plans lead with the wet-day swap through Dec 24. Persona 4.03 (clarity ≥4), design 3.86 (D34), integrity PASS_WITH_P3 after 3 cycles. SD zoo re-read moved to Dec 28 (weekly limit). NEXT: Orlando, Chicago, SA forecast today; G05 after 06:00 ET.
