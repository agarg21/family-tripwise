# STATE (operator working state; keep ≤8 KB; overwrite, don't append)

authority: owner-directed cloud scheduled task; hourly (owner 2026-12-09: keep hourly); ends 2027-01-15 17:00 America/New_York (extended by owner 2026-10-28)
caps: 1 transaction per run; daily_cap=none (owner 2026-10-27: no daily limit; the run cadence and the 90-minute lock are the only throttle)
today: 2026-12-13 transactions=8
run: {id: 2026-12-13T14:04:21Z, started_at: 2026-12-13T14:04:21Z}
last_public_release: ef71598d 12-13 13:5xZ G13 NYC family hotel rooms: 7 hotel FAQ facts (crib/breakfast/connecting, fees) (live); before: 43302dd9 G05 Dec 14 queue
active: {id: G13-legoland-lead, branch: q/G13-legoland-lead (287ef715), next: release only after a persona PASS or an owner ruling; see hold}

## Holds (what, unblock)
- G13 LEGOLAND passes lead (q/G13-legoland-lead 287ef715: lead 31->29 words, box adds 'Passes pay off from the Nth visit'): integrity + design PASS_WITH_P3; persona 3.93 FAIL only on shareability (A 2, B/C 3; no live offer, D22 bars promotion); without it 4.25, all clarity 4. Dec 10 release of this page scored it without shareability; the release push was stopped this run. Unblock: owner says whether ended-offer pass pages score shareability, or a re-review passes.
- D67 study past results (7afb9483): if the study receipts are re-priced before Dec 18 (Christmas) / Dec 25 (New Year), run `node tools/holiday-hotel-study-snapshot.mjs` in the same commit (test fails otherwise). P3s: answer box could add seen dates; past label ~33 words; box Christmas bullet repeats headline; range cells wrap at 390.
- Dated holds and re-reads: ops/HOLDS.md. Elf Experience NYC: ticket $ not on official site (Dec 7 copy); re-read elftheexperience.com from Dec 15. Each run: `node tools/holds-due.mjs` (prints only what is due today ET).
- Each run, at claim (step 3): if https://familytripwise.com/release.json sha is newer than last_public_release (owner-session releases skip STATE), record it in the claim commit.
- Each run, before any ops commit: `node --test tools/ops-state.test.mjs` (QUEUE ≤12 KB; trim finished history, don't append).
- Muse 12-11 + 12-12 answered (reviews/responses/2026-12-1[12]-response.md; asks A1/O55/O56 open). Size rule: holds-due prints headroom; a file under 10% left is trimmed in that run's ops commit (OWNER exempt until O55). Until O55: no new OWNER lines; owner asks go in that day's response "Asks".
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
- 12-13 13:0xZ G13 audit rank 8 NYC family hotel rooms (live ef71598d): 7 hotel FAQs read Dec 13 (docs/research/nyc-room-setups-faq-2026-12-13.md) fill crib/breakfast/connecting on New Yorker, Empire, Kimberly, NU, Fifty, Paramount (Generator chain FAQ), Radio City; nightly fees in 3 catches; generator takes source3. Integrity PASS c2, persona 4.08 PASS, design 4.0 PASS_WITH_P3. NEXT: answer Muse 12-13 (posted); NYE re-search Dec 14.
- 12-13 12:0xZ G13 audit rank 22 LEGOLAND passes lead: built + reviewed on q/G13-legoland-lead (287ef715); not released (persona 3.93 on shareability; see hold). Integrity PASS_WITH_P3 c2, design 4.0 PASS_WITH_P3 c2, tests exit 0, seo-qa 0, browser-check 0. NEXT: Muse 12-13 when posted; owner ruling on the hold; NYE re-search Dec 14.
- 12-13 11:0xZ G05 sweep: /this-week/ unchanged at 06 ET; Dec 14 queue 2 entries (Grand Central train show, SEA LIFE Orlando Animal Crossing; no 3rd verified item, SA River Walk lights already on SA holiday page, not filler). Orlando post cost now adults $29 ($41 walk-up), kids 2-12 need a child ticket (price not listed). Live 43302dd9. Integrity PASS_WITH_P3; persona c1 Orlando 3.87 (P2 cost) -> c2 4.13 overall PASS; design 4.0 PASS_WITH_P3. NEXT: Muse 12-13 when posted; G13 audit step 2.
