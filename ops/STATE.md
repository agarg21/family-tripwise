# STATE (operator working state; keep ≤8 KB; overwrite, don't append)

authority: owner-directed cloud scheduled task; hourly (owner 2026-12-09: keep hourly); ends 2027-01-15 17:00 America/New_York (extended by owner 2026-10-28)
caps: 1 transaction per run; daily_cap=none (owner 2026-10-27: no daily limit; the run cadence and the 90-minute lock are the only throttle)
today: 2026-12-13 transactions=10
run: {id: 2026-12-13T17:04Z, started_at: 2026-12-13T17:04Z}
last_public_release: 287b1b82 12-13 16:5xZ G19 past planned-opening QA + Mt Bachelor stale opening line (live); before: d3535329 SeaWorld Dinner with Santa
active: {id: G13-legoland-lead, branch: q/G13-legoland-lead (287ef715), next: release only after a persona PASS or an owner ruling; see hold}

## Holds (what, unblock)
- G13 LEGOLAND passes lead (q/G13-legoland-lead 287ef715: lead 31->29 words, box adds 'Passes pay off from the Nth visit'): integrity + design PASS_WITH_P3; persona 3.93 FAIL only on shareability (A 2, B/C 3; no live offer, D22 bars promotion); without it 4.25, all clarity 4. Dec 10 release of this page scored it without shareability; the release push was stopped this run. Unblock: owner says whether ended-offer pass pages score shareability, or a re-review passes.
- D67 study past results (7afb9483): if the study receipts are re-priced before Dec 18 (Christmas) / Dec 25 (New Year), run `node tools/holiday-hotel-study-snapshot.mjs` in the same commit (test fails otherwise). P3s: answer box could add seen dates; past label ~33 words; box Christmas bullet repeats headline; range cells wrap at 390.
- Dated holds and re-reads: ops/HOLDS.md. Elf Experience NYC: ticket $ not on official site (Dec 7 copy); re-read elftheexperience.com from Dec 15. Each run: `node tools/holds-due.mjs` (prints only what is due today ET).
- Each run, at claim (step 3): if https://familytripwise.com/release.json sha is newer than last_public_release (owner-session releases skip STATE), record it in the claim commit.
- Each run, before any ops commit: `node --test tools/ops-state.test.mjs` (QUEUE ≤12 KB; trim finished history, don't append).
- Muse 12-11..12-13 answered (reviews/responses/; asks A1/A2 sitemap resubmit/O55/O56 open; if Dec 21 snapshot still 121 indexed, re-raise A2). Size rule: holds-due prints headroom; a file under 10% left is trimmed in that run's ops commit (OWNER exempt until O55). Until O55: no new OWNER lines; owner asks go in that day's response "Asks".
- P3 fixes (one per run): Christmas single dates done (30ea48e8); Crayola Thanksgiving already self-drops (until Nov 27); Six Flags GA Good to know merged (c299b84d; P3s: no test for the no-watch branch, 'so check Santa photos' wording); SD jungle-bells/wild-holidays observed_on Nov 1 older than any source (separate item: shifts clocks); BF soonest label "Earliest posted deadline" vs earlier unpriced line (persona P3: "Earliest priced deadline"). Ended deal pages: <title>/og:title ended marker; 4 v1 cruise ended pages onto the O54 template; one h1 label.
- /this-week/: first run each ET day `node tools/this-week.mjs`, commit (deploy refreshes live). SD teens ticket $ (11-01): re-observe (kids page + itinerary done Dec 4).
- Zernio: FB only. Skips: Six Flags GA P2s; LEGOLAND NY unit_short "by Jan 2"; reword Air and Space, Bronx birds; Gaylord ice! (no $). SeaWorld SA queueable (11-22).
- resort-facts.yml: Dec 12 artifact (ran Dec 13 06:00Z) processed 12-13 (58129b49); next cron Sat Dec 19 (dispatch from Dec 20 17:31Z if missing).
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
- 12-13 16:0xZ G19 past planned-opening QA (live 287b1b82): seo-qa now errors on a planned/scheduled/tentative opening date that has passed (+7-day WARN); it caught Mt Bachelor 'scheduled for Fri, Dec 4' (now a dated Nov 17 observation pointing to the conditions report). Integrity PASS_WITH_P3 c2, persona 4.0 c2, design 4.0. New trend flag landed mid-run (next run). NEXT: trend flag; Chicago/Windham opening re-reads before Dec 19/20 (HOLDS).
- 12-13 15:0xZ G16 trend flags: t-753f9ccfac (Orlando Christmas Day restaurants listicle) -> SeaWorld upgrades page read Dec 13: no Christmas Day meal confirmed; Dinner with Santa priced on the Orlando Christmas card ($44/$19.99 3-9, ~$128 for 4, hides when stale), live d3535329. t-0b55b94fa4 (Lake George ranking) closed: out-of-city listicle. Integrity PASS_WITH_P3, persona 4.0 PASS, design 4.0 PASS_WITH_P3. NEXT: NYE re-search Dec 14; Mon audit.
- 12-13 14:0xZ Muse 12-13 answered (no P0-P2 fix open): sitemap complete (164 URLs incl. Boston/DC rooms; 25 priority URLs are ended deals off-sitemap by D46 #5), Google last read it Dec 7 -> ask A2 resubmit; /deals/ unpriced card is a collapsed <details>; Chicago opening line fixed in 2ae85bc2b. NEXT: NYE re-search Dec 14; Mon audit.
