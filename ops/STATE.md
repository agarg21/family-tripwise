# STATE (operator working state; keep ≤8 KB; overwrite, don't append)

authority: owner-directed cloud scheduled task; hourly (owner 2026-12-09: keep hourly); ends 2027-01-15 17:00 America/New_York (extended by owner 2026-10-28)
caps: 1 transaction per run; daily_cap=none (owner 2026-10-27: no daily limit; the run cadence and the 90-minute lock are the only throttle)
today: 2026-12-14 transactions=10
run: {id: 2026-12-14T18:04Z, started_at: 2026-12-14T18:04Z}
last_public_release: d9384ea0 12-14 17:4xZ G13 BGW Fun Card re-listed (live); before: 3fb0cbcc NYC Noon Year's Eve card
active: none

## Holds (what, unblock)
- D67 study past results (7afb9483): if the study receipts are re-priced before Dec 18 (Christmas) / Dec 25 (New Year), run `node tools/holiday-hotel-study-snapshot.mjs` in the same commit (test fails otherwise). P3s: answer box could add seen dates; past label ~33 words; box Christmas bullet repeats headline; range cells wrap at 390.
- Dated holds and re-reads: ops/HOLDS.md. Elf Experience NYC: ticket $ not on official site (Dec 7 copy); re-read elftheexperience.com from Dec 15. Each run: `node tools/holds-due.mjs` (prints only what is due today ET).
- Each run, at claim (step 3): if https://familytripwise.com/release.json sha is newer than last_public_release (owner-session releases skip STATE), record it in the claim commit.
- Each run, before any ops commit: `node --test tools/ops-state.test.mjs` (QUEUE ≤12 KB; trim finished history, don't append).
- Muse 12-11..12-14 answered (reviews/responses/; A2 closed as superseded 12-14; O55/O56/A1 open). Unindexed 40 = 35 ski, 3 SF Gold-at-Silver, Atlantis, SD rooms. Size rule: holds-due prints headroom; a file under 10% left is trimmed in that run's ops commit (OWNER exempt until O55). Until O55: no new OWNER lines; owner asks go in that day's response "Asks".
- P3 fixes (one per run): LEGOLAND passes renders the CA entrance figure twice (brand-hero-photo + hero-photo; check all 5 brand pass pages, generator); Christmas single dates done (30ea48e8); Crayola Thanksgiving already self-drops (until Nov 27); Six Flags GA Good to know merged (c299b84d; P3s: no test for the no-watch branch, 'so check Santa photos' wording); SD jungle-bells/wild-holidays observed_on Nov 1 older than any source (separate item: shifts clocks); BF soonest label "Earliest posted deadline" vs earlier unpriced line (persona P3: "Earliest priced deadline"). Ended deal pages: <title>/og:title ended marker; 4 v1 cruise ended pages onto the O54 template; one h1 label.
- /this-week/: first run each ET day `node tools/this-week.mjs`, commit (deploy refreshes live). SD teens ticket $ (11-01): re-observe (kids page + itinerary done Dec 4).
- Zernio: FB only. Skips: Six Flags GA P2s; LEGOLAND NY unit_short "by Jan 2"; reword Air and Space, Bronx birds; Gaylord ice! (no $). SeaWorld SA queueable (11-22).
- resort-facts.yml: Dec 12 artifact (ran Dec 13 06:00Z) processed 12-13 (58129b49); next cron Sat Dec 19 (dispatch from Dec 20 17:31Z if missing).
- G13 audit: Mondays `node tools/page-audit.mjs --write`; Dec 7 list (ranks 1-40) done (SHAs + P3s: ops/runs). Dec 14 audit written (ops/page-quality/2026-12-14-audit.md); take its list top-down after picks 12-14. Open re-reads: hotel pages' July facts from Dec 15; Coronado beach, SeaWorld SD offers, Springs Preserve, FL pass page from Dec 16; Chicago CAF cruise Dec 21; NYC teens Dec 15. Shared q18-basis long line on 5 city stay pages: batch needs approval. Rhea picks 12-07 rows 1-4 done (ops/runs; row 4 P2 follow-up in G19).
- GSC: newest snapshot 12-14 (data to Dec 12); scoreboard refreshed 12-14 02Z. Every run whose claim sees a newer ops/gsc-snapshots/*.md updates this pointer AND the scoreboard numbers in its ops commit.

## Scoreboard (Mondays: newest ops/gsc-snapshots/*.md + live checks)
| Metric | Baseline 2026-10-27 | Target 2026-11-13 |
|---|---|---|
| 28-day clicks / impr. | 8 / 3,202 | ≥15; 46 / 10,277 to Dec 12 (12-14 snapshot) |
| Sitemap URLs indexed | 31/36; 12-14: 149/189 priority (was 121 flat 4 snapshots) | all or a reason |
| Past-due dates/samples | 7; 0 since Oct 27 | 0 |
| URLs <3 inbound links | 0 since Oct 27 | 0 |
| Pages avg pos ≤20, ≥20 impr. | 5; 49 of 116 in 12-14 snapshot (29 with ≥20 impr.) | ≥7 |

## Last run (keep newest 3; older in ops/runs)
- 12-14 17:0xZ G13 BGW Fun Card cycle 3 released d9384ea0 (live): card re-modelled on one Fri-Sun weekend (D39): 2+2 four $114 Three-Day tickets ≈ $456 vs four $104.99 cards ≈ $420, save ≈ $36 (8%); 4th-day ≈ $196 in the note only. Persona 4.07 (A 4/4/4/4/3, B 5/4/5/4/4, C 4/4/5/4/3), design 4.0 PASS_WITH_P3, integrity PASS_WITH_P3. NEXT: new trend flag (e172b7db), Dec 15 re-reads.
- 12-14 16:0xZ G13 Dec 14 audit rank 14 (Busch Gardens passes 'no offer'): BGW Fun Cards + tickets read Dec 14: BG card $104.99, 2-Park $124.99, Three-Day $114, single $39.99; 4 days for 2+2 ≈ $616 vs $420 (save ≈ $196, 32%), pays off from day 3. HELD on q/G13-bgw-funcard: persona 3.67 x2 (clarity all 4+; A usefulness capped, trip fit), integrity PASS_WITH_P3, design 4.0 PASS_WITH_P3. NEXT: cycle 3 with a photo, or Dec 15 re-reads.
- 12-14 15:0xZ G16 row 10 NYE re-search released 3fb0cbcc (live): SI Children's Museum NYE page (2026, read Dec 14): Dec 31 11:30-2:30, noon + 2 p.m. countdowns, $10 pp → ≈ $40 for 4; card + news line on the NYC Christmas page. CMOM ball drop still undated; NCM still 2025. Persona 4.17 (A 5/5/4/4, B 4/4/4/4, C 4/4/4/4), design 4.0 PASS_WITH_P3, integrity PASS_WITH_P3. NEXT: Dec 14 audit list; Union Square market one more look.
