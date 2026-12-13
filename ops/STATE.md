# STATE (operator working state; keep ≤8 KB; overwrite, don't append)

authority: owner-directed cloud scheduled task; hourly (owner 2026-12-09: keep hourly); ends 2027-01-15 17:00 America/New_York (extended by owner 2026-10-28)
caps: 1 transaction per run; daily_cap=none (owner 2026-10-27: no daily limit; the run cadence and the 90-minute lock are the only throttle)
today: 2026-12-13 transactions=1
run: {id: 2026-12-13T06:04:19Z, started_at: 2026-12-13T06:04:19Z}
last_public_release: f9f283ba 12-13 05:4xZ G13 Boston + LV ski answer figures ≤30 words; G16 Busch Williamsburg $33.99 re-read Dec 13 (live); before: 81496476 Chicago/DC/NYC tubing figures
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
- GSC: newest snapshot 12-13 (data to Dec 11); scoreboard refreshed 12-13 02Z. Every run whose claim sees a newer ops/gsc-snapshots/*.md updates this pointer AND the scoreboard numbers in its ops commit.

## Scoreboard (Mondays: newest ops/gsc-snapshots/*.md + live checks)
| Metric | Baseline 2026-10-27 | Target 2026-11-13 |
|---|---|---|
| 28-day clicks / impr. | 8 / 3,202 | ≥15; 44 / 10,134 to Dec 11 (12-13 snapshot) |
| Sitemap URLs indexed | 31/36; 12-13: 121/189 priority (flat 4 snapshots) | all or a reason |
| Past-due dates/samples | 7; 0 since Oct 27 | 0 |
| URLs <3 inbound links | 0 since Oct 27 | 0 |
| Pages avg pos ≤20, ≥20 impr. | 5; 51 of 116 in 12-13 snapshot (29 with ≥20 impr.) | ≥7 |

## Last run (keep newest 3; older in ops/runs)
- 12-13 05:0xZ G13 step 2 + G16 re-read: Boston (40→27 words) and LV (54→29) ski answer figures; test now covers all 5 city ski figures. Busch Williamsburg Christmas Town re-read Dec 13 (official tickets page): $33.99 Holiday Sale, no end, feast $45/$22 unchanged → ≈ $136 for 4 shown Dec 13 only (research busch-williamsburg-christmas-town-2026-12-13.md). Live f9f283ba. Reviews: integrity PASS_WITH_P3, persona 4.17/3.83/4.17 PASS (clarity ≥4), design 4.0 PASS_WITH_P3. NEXT: other Dec 13 ET re-reads (Saks, Lightscape, AIC, Orlando Shakes, Mt Snow/Windham chips, SD Jingle Jets, SA SeaWorld price page, Winter Park deals); resort-facts Dec 12 artifact (dispatch from 17:31Z if missing); Muse 12-13.
- 12-13 04:0xZ G13 step 2: ski/tubing answer figures over 30 words (Chicago 50, DC 45, NYC tubing 41) → ≤30; Grand Geneva basis now says the $306 is 'with 5.5% tax' (old 'plus' misread); test pins ≤30. Live 81496476. Boston (40) and LV (54) figures left (3-page cap): next run. Reviews: persona c1 P2 ('ages unstated') → c2 4.08/4.08/4.17 PASS; integrity + design PASS_WITH_P3 (4.0). NEXT: Boston + LV ski figures; Dec 13 ET re-reads; resort-facts Dec 12 artifact (dispatch from 17:31Z if missing); Muse 12-13.
- 12-13 03:0xZ G13 step 2 (live audit; hotel pages wait on Dec 15 re-reads/batch approval): holiday answer figure over 30 words on Chicago (32) and LV (34) → notes shortened (Chicago 'Not counted: McCormick skate rental, Griffin Museum entry'; LV 'Ethel M's garden ($3 a person) to the Oasis rink (from $30 a person)'); test pins ≤30 on every city page. Live acb5e953. Reviews: integrity c1 FAIL (P2 unnamed skate rental read as Maggie Daley) → c2 PASS_WITH_P3; persona 4.08/4.25 PASS; design 4.3 PASS_WITH_P3. NEXT: Dec 13 ET re-reads (Saks, Busch Williamsburg, Lightscape, AIC, Orlando Shakes, Mt Snow/Windham chips, SD Jingle Jets); resort-facts Dec 12 artifact (dispatch from 17:31Z if missing); Muse 12-13 when posted.
