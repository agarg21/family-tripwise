# STATE (operator working state; keep ≤8 KB; overwrite, don't append)

authority: owner-directed cloud scheduled task; hourly (owner 2026-12-09: keep hourly); ends 2027-01-15 17:00 America/New_York (extended by owner 2026-10-28)
caps: 1 transaction per run; daily_cap=none (owner 2026-10-27: no daily limit; the run cadence and the 90-minute lock are the only throttle)
today: 2026-12-12 transactions=16
run: {id: 2026-12-13T02:04Z, started_at: 2026-12-13T02:04Z}
last_public_release: 4e292c40 12-13 00:5xZ G13 ski forecast/kid-ticket tiles ≤30 words (86 ski pages; live); before: dfa8d867 ski lift tile
active: none

## Holds (what, unblock)
- D67 study past results (7afb9483): if the study receipts are re-priced before Dec 18 (Christmas) / Dec 25 (New Year), run `node tools/holiday-hotel-study-snapshot.mjs` in the same commit (test fails otherwise). P3s: answer box could add seen dates; past label ~33 words; box Christmas bullet repeats headline; range cells wrap at 390.
- Dated holds and re-reads: ops/HOLDS.md. Elf Experience NYC: ticket $ not on official site (Dec 7 copy); re-read elftheexperience.com from Dec 15. Each run: `node tools/holds-due.mjs` (prints only what is due today ET).
- Each run, at claim (step 3): if https://familytripwise.com/release.json sha is newer than last_public_release (owner-session releases skip STATE), record it in the claim commit.
- Each run, before any ops commit: `node --test tools/ops-state.test.mjs` (QUEUE ≤12 KB; trim finished history, don't append).
- Muse 12-11 + 12-12 answered (reviews/responses/2026-12-1[12]-response.md; asks A1/O55/O56 open). Size rule: holds-due prints headroom; a file under 10% left is trimmed in that run's ops commit (OWNER exempt until O55). Until O55: no new OWNER lines; owner asks go in that day's response "Asks".
- P3 fixes (one per run): Christmas single dates done (30ea48e8); Crayola Thanksgiving already self-drops (until Nov 27); Six Flags GA Good to know merged (c299b84d; P3s: no test for the no-watch branch, 'so check Santa photos' wording); SD jungle-bells/wild-holidays observed_on Nov 1 older than any source (separate item: shifts clocks); BF soonest label "Earliest posted deadline" vs earlier unpriced line (persona P3: "Earliest priced deadline"). Ended deal pages: <title>/og:title ended marker; 4 v1 cruise ended pages onto the O54 template; one h1 label.
- /this-week/: first run each ET day `node tools/this-week.mjs`, commit (deploy refreshes live). SD teens ticket $ (11-01): re-observe (kids page + itinerary done Dec 4).
- Zernio: FB only. Skips: Six Flags GA P2s; LEGOLAND NY unit_short "by Jan 2"; reword Air and Space, Bronx birds; Gaylord ice! (no $). SeaWorld SA queueable (11-22).
- resort-facts.yml: Dec 5 artifact processed 12-06 (7abd1e4c); next cron Sat Dec 12 (dispatch from Dec 13 17:31Z if missing).
- G13 audit: Mondays `node tools/page-audit.mjs --write`; Dec 7 list (ranks 1-40) done (SHAs + P3s: ops/runs). Until the Mon Dec 14 audit, take step 2 (live `node tools/page-audit.mjs` top). Open re-reads: hotel pages' July facts from Dec 15; Coronado beach, SeaWorld SD offers, Springs Preserve, FL pass page from Dec 16; Chicago CAF cruise Dec 21; NYC teens Dec 15. Shared q18-basis long line on 5 city stay pages: batch needs approval. Rhea picks 12-07 rows 1-4 done (ops/runs; row 4 P2 follow-up in G19).
- GSC: newest snapshot 12-12 (data to Dec 10); scoreboard refreshed 12-13 01Z. Every run whose claim sees a newer ops/gsc-snapshots/*.md updates this pointer AND the scoreboard numbers in its ops commit.

## Scoreboard (Mondays: newest ops/gsc-snapshots/*.md + live checks)
| Metric | Baseline 2026-10-27 | Target 2026-11-13 |
|---|---|---|
| 28-day clicks / impr. | 8 / 3,202 | ≥15; 42 / 9,772 to Dec 10 (12-12 snapshot) |
| Sitemap URLs indexed | 31/36; 12-12: 121/187 priority (flat 3 snapshots) | all or a reason |
| Past-due dates/samples | 7; 0 since Oct 27 | 0 |
| URLs <3 inbound links | 0 since Oct 27 | 0 |
| Pages avg pos ≤20, ≥20 impr. | 5; 51 of 116 in 12-12 snapshot (29 with ≥20 impr.) | ≥7 |

## Last run (keep newest 3; older in ops/runs)
- 12-13 01:0xZ Muse 12-11 + 12-12 answered (responses committed); P1 ops hygiene fixed: HOLDS 16,364→11,296, QUEUE 12,255→10,945, STATE 7,277→~5.7 KB; holds-due.mjs prints headroom and warns <10% (tested); scoreboard → 12-12 snapshot (42/9,772; 51/29). Integrity c1 FAIL (2 P2 dropped instructions: Timberline status_*, home BF hero swap) → c2 PASS_WITH_P3. No public page change. NEXT: 3 trend flags (55a78280); resort-facts Dec 12 artifact (dispatch from Dec 13 17:31Z if missing); G13 city ski answer figures.
- 12-13 00:0xZ G13 step 2: ski no-JS forecast tile (Jay Peak/Killington 34 words) + no-price kid tile (Buck Hill/Wisp/Spirit/Boreal 32-37) now ≤30 on all conditions pages (tiered fallback; kid tile keeps the free-skiing sentence; snow line '(read <time>)'); tests pin it. Live 4e292c40 (86 pages). Reviews: integrity PASS_WITH_P3, persona 3.92 PASS (D28, clarity 4/4/4), design 4.0 PASS_WITH_P3. NEXT: 3 new trend flags (55a78280); resort-facts Dec 12 artifact (dispatch from Dec 13 17:31Z if missing); city ski pages' answer figures 40-54 words (next G13).
- 12-12 23:0xZ G13 step 2 live audit: ski "No lift count today" tile was 31-37 words on top ski pages (Stratton 244 impr.); now "Open lifts: see … No count we could read (time). Posted opening: <date> (target; <source>, read <date>)." with a linked "its site" fallback keeping it ≤30 (test). 46 pages live dfa8d867. Reviews: integrity PASS_WITH_P3; persona c1 3.92 (P2 "None" read as 0 lifts) -> c2 4.08 PASS; design 4.0 PASS_WITH_P3. NEXT: resort-facts Dec 12 artifact (dispatch from Dec 13 17:31Z if missing); Muse 12-11 when posted; G13 next: ski forecast/kid-ticket tiles >30 words, or G20 next city.
