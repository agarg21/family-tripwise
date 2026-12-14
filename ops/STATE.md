# STATE (operator working state; keep ≤8 KB; overwrite, don't append)

authority: owner-directed cloud scheduled task; hourly (owner 2026-12-09: keep hourly); ends 2027-01-15 17:00 America/New_York (extended by owner 2026-10-28)
caps: 1 transaction per run; daily_cap=none (owner 2026-10-27: no daily limit; the run cadence and the 90-minute lock are the only throttle)
today: 2026-12-14 transactions=1
run: {id: 2026-12-14T07:04Z, started_at: 2026-12-14T07:04Z}
last_public_release: a28c2e4a 12-14 05:5xZ G16 Chicago Light of Christmas drive-thru card + Dec 14 daily regen (live); before: 214e148d G13 Chicago teens
active: {id: G13-legoland-lead, branch: q/G13-legoland-lead (287ef715), next: release only after a persona PASS or an owner ruling; see hold}

## Holds (what, unblock)
- G16 SFGA Gold-at-Silver (q/G16-sfga-gold-upgrade-deadline c91945c4): Dec 14 re-read adds "Free Upgrade to Gold Ends 12/27" (book by Dec 27, year our reading), $95 vs $39 tickets unchanged. Integrity c2 PASS_WITH_P3, design 4.0 PASS_WITH_P3; persona c3 3.87 FAIL only on shareability (A/C 3; all clarity 4, rest 4). Same owner question as the LEGOLAND hold (does shareability gate pass pages that only pay off from visit 3?). Live check stops listing after Dec 14. Unblock: owner ruling, then merge (rebuild if main moved).
- G13 LEGOLAND passes lead (q/G13-legoland-lead 287ef715: lead 31->29 words, box adds 'Passes pay off from the Nth visit'): integrity + design PASS_WITH_P3; persona 3.93 FAIL only on shareability (A 2, B/C 3; no live offer, D22 bars promotion); without it 4.25, all clarity 4. Dec 10 release of this page scored it without shareability; the release push was stopped this run. Unblock: owner says whether ended-offer pass pages score shareability, or a re-review passes.
- D67 study past results (7afb9483): if the study receipts are re-priced before Dec 18 (Christmas) / Dec 25 (New Year), run `node tools/holiday-hotel-study-snapshot.mjs` in the same commit (test fails otherwise). P3s: answer box could add seen dates; past label ~33 words; box Christmas bullet repeats headline; range cells wrap at 390.
- Dated holds and re-reads: ops/HOLDS.md. Elf Experience NYC: ticket $ not on official site (Dec 7 copy); re-read elftheexperience.com from Dec 15. Each run: `node tools/holds-due.mjs` (prints only what is due today ET).
- Each run, at claim (step 3): if https://familytripwise.com/release.json sha is newer than last_public_release (owner-session releases skip STATE), record it in the claim commit.
- Each run, before any ops commit: `node --test tools/ops-state.test.mjs` (QUEUE ≤12 KB; trim finished history, don't append).
- Muse 12-11..12-13 answered (reviews/responses/; asks A1/A2 sitemap resubmit/O55/O56 open; 12-14 snapshot 149 indexed (up from 121), A2 less urgent). Size rule: holds-due prints headroom; a file under 10% left is trimmed in that run's ops commit (OWNER exempt until O55). Until O55: no new OWNER lines; owner asks go in that day's response "Asks".
- P3 fixes (one per run): Christmas single dates done (30ea48e8); Crayola Thanksgiving already self-drops (until Nov 27); Six Flags GA Good to know merged (c299b84d; P3s: no test for the no-watch branch, 'so check Santa photos' wording); SD jungle-bells/wild-holidays observed_on Nov 1 older than any source (separate item: shifts clocks); BF soonest label "Earliest posted deadline" vs earlier unpriced line (persona P3: "Earliest priced deadline"). Ended deal pages: <title>/og:title ended marker; 4 v1 cruise ended pages onto the O54 template; one h1 label.
- /this-week/: first run each ET day `node tools/this-week.mjs`, commit (deploy refreshes live). SD teens ticket $ (11-01): re-observe (kids page + itinerary done Dec 4).
- Zernio: FB only. Skips: Six Flags GA P2s; LEGOLAND NY unit_short "by Jan 2"; reword Air and Space, Bronx birds; Gaylord ice! (no $). SeaWorld SA queueable (11-22).
- resort-facts.yml: Dec 12 artifact (ran Dec 13 06:00Z) processed 12-13 (58129b49); next cron Sat Dec 19 (dispatch from Dec 20 17:31Z if missing).
- G13 audit: Mondays `node tools/page-audit.mjs --write`; Dec 7 list (ranks 1-40) done (SHAs + P3s: ops/runs). Until the Mon Dec 14 audit, take step 2 (live `node tools/page-audit.mjs` top). Open re-reads: hotel pages' July facts from Dec 15; Coronado beach, SeaWorld SD offers, Springs Preserve, FL pass page from Dec 16; Chicago CAF cruise Dec 21; NYC teens Dec 15. Shared q18-basis long line on 5 city stay pages: batch needs approval. Rhea picks 12-07 rows 1-4 done (ops/runs; row 4 P2 follow-up in G19).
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
- 12-14 06:0xZ G16 holds (live a28c2e4a): NYE re-reads gave nothing publishable (LEGOLAND CA tickets = Oct 26 stored copy, KNYE FAQ no year; NCM still 2025; CMOM no date; First Night already carded). SFGA Gold-at-Silver re-read: ends 12/27 -> branch c91945c4, held: persona 3.87 after 3 cycles (shareability 3). NEXT: Mon audit `node tools/page-audit.mjs --write`, picks 12-14 row 1 (LEGOLAND passes; same owner question).
- 12-14 05:0xZ G16 HOLDS re-read (live a28c2e4a): Chicago Light of Christmas drive-thru organiser 2026 page (Nov 22-Jan 3, 5-9 p.m., $29.99-$39.99 fees incl., unit not stated) -> card + news line; also the Dec 14 daily regen (narrow commit fails render-equality tests after an ET date change: commit the full regen). Integrity c2 PASS, persona c2 3.92 PASS (D28), design c2 4.0 PASS_WITH_P3. NEXT: LEGOLAND CA NYE re-read after 06:10Z, NYE (First Night/CMOM/NCM) after 12:04Z; Mon audit.
- 12-14 04:0xZ G13 live audit rank 11 (live 214e148d): chicago-with-teens two first-screen trust lines (33 words after b7af4c03) cut to 30/29; test pins <=30. Integrity PASS_WITH_P3, persona 3.83 PASS (D28), design 4.0 PASS_WITH_P3. NEXT: NYE/LEGOLAND CA re-reads after 12:04Z/06:10Z Dec 14; Mon audit (ET Mon); seo-qa 7-day warnings: Chicago ski Dec 18, Windham Dec 19 openings.
