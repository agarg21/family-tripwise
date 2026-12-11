# STATE (operator working state; keep ≤8 KB; overwrite, don't append)

authority: owner-directed cloud scheduled task; hourly (owner 2026-12-09: keep hourly); ends 2027-01-15 17:00 America/New_York (extended by owner 2026-10-28)
caps: 1 transaction per run; daily_cap=none (owner 2026-10-27: no daily limit; the run cadence and the 90-minute lock are the only throttle)
today: 2026-12-11 transactions=14
run: none
last_public_release: 3a7876c1 12-11 19:5xZ: G16 LV Bellagio Conservatory card + Oasis/Ethel M re-reads (live)
active: none

## Holds (what, unblock)
- D67 study past results (7afb9483): if the study receipts are re-priced before Dec 18 (Christmas) / Dec 25 (New Year), run `node tools/holiday-hotel-study-snapshot.mjs` in the same commit (test fails otherwise). P3s: answer box could add seen dates; past label ~33 words; box Christmas bullet repeats headline; range cells wrap at 390.
- Dated holds and re-reads: ops/HOLDS.md. Elf Experience NYC: ticket $ not on official site (Dec 7 copy); re-read elftheexperience.com from Dec 15. Each run: `node tools/holds-due.mjs` (prints only what is due today ET).
- Each run, at claim (step 3): if https://familytripwise.com/release.json sha is newer than last_public_release (owner-session releases skip STATE), record it in the claim commit.
- Each run, before any ops commit: `node --test tools/ops-state.test.mjs` (QUEUE ≤12 KB; trim finished history, don't append).
- Muse 2026-12-10 answered (reviews/responses/2026-12-10-response.md); HOLDS rule: a run adding a hold line removes or shortens one. Muse 2026-12-07 answered (reviews/responses/2026-12-07-response.md; asks A1/O55/O56 open). HOLDS trim (a) done 12-07 (15,720). Dec 8 deploy dispatched 05:04Z, lapses verified live. Until O55: no new OWNER lines; owner asks go in that day's response "Asks".
- P3 fixes (one per run): Christmas single dates done (30ea48e8); Crayola Thanksgiving already self-drops (until Nov 27); Six Flags GA Good to know merged (c299b84d; P3s: no test for the no-watch branch, 'so check Santa photos' wording); SD jungle-bells/wild-holidays observed_on Nov 1 older than any source (separate item: shifts clocks); BF soonest label "Earliest posted deadline" vs earlier unpriced line (persona P3: "Earliest priced deadline"). Ended deal pages: <title>/og:title ended marker; 4 v1 cruise ended pages onto the O54 template; one h1 label.
- /this-week/: first run each ET day `node tools/this-week.mjs`, commit (deploy refreshes live). SD teens ticket $ (11-01): re-observe (kids page + itinerary done Dec 4).
- Zernio: FB only. Skips: Six Flags GA P2s; LEGOLAND NY unit_short "by Jan 2"; reword Air and Space, Bronx birds; Gaylord ice! (no $). SeaWorld SA queueable (11-22).
- resort-facts.yml: Dec 5 artifact processed 12-06 (7abd1e4c); next cron Sat Dec 12 (dispatch from Dec 13 17:31Z if missing).
- G13 audit: Mondays `node tools/page-audit.mjs --write` (12-07 done), work the ranked list top-down (ranks 1-12 done 12-08; ranks 16-22 done 12-08..12-10 (SHAs, P3s: ops/runs/2026-12*.md); ranks 23-24 done a8954eba, 7f30490d (P3s ops/runs; NYC stay 1 long para left = shared q18-basis template line, 5 cities: batch needs approval); rank 25 done dc2fefaf (FL pass page search title 'Holiday Sale Annual Passes' but fetch gave last season's stored copy: re-read from Dec 16, card only from a dated live read); rank 26 done c0c7b5a6 (re-read nps.gov/wamo hours.htm from Dec 11: confirm no other Dec date, add 2027 days when posted); rank 27 done bea16010; rank 28 done ba03a3df (home: swap the Black Friday hero link once the BF page lists no open offer); rank 29 done 8580438f; rank 30 done 07c345ca; ranks 31-36 done (5415df76..e1d01a74; P3s ops/runs); ranks 37-40 done (b5d6ff6a; 38 PV passes the closed-details rule; 8684754c; 2e865be9): Dec 7 list finished; until the Mon Dec 14 audit, take step 2 (live `node tools/page-audit.mjs` top: hotel pages' July facts, re-read Dec 8-9: URLs due again from Dec 15; Chicago Main catch done b7a2461a; remaining long top paras are the shared q18-basis line, batch needs approval); open re-reads from those runs: Coronado beach pages from Dec 16; SeaWorld SD special-offers from Dec 16; Springs Preserve tickets from Dec 16; Chicago CAF river cruise from Dec 21; NYC teens broadway.org/NYC Parks retry from Dec 15). Rank 4 P3s: July 23 "other sources" on Chicago kids (re-read Choose Chicago, CTA, Lakefront, fieldmuseum /visit, artic families, griffinmsi home, CAF cruise); cruise/beach items in December; starter Day 3 Shedd unpriced; glance "has family-of-4 estimates" (Shedd check live). Rhea picks (ops/seo-lead/picks-2026-12-07.md) rank right after G16: row 1 done 161323a5; row 2 done 610087e6; row 3 done d0964841; row 4 done 2b01cf57 (P2 disputed: ~46 pages lack a recent lift count, title promise; follow-up in G19). Row 3 P3s: pass guides could lead with a family-of-4 $; Beaches/Atlantis metas lost the company line; Six Flags "Listed until" wording. P3 (row 1): lone 5th card at 1280 on Chicago/NYC grids (auto-fit grid later); LV links could give drive time if the ski page records it.
- GSC: newest snapshot 12-10 (data to Dec 8); scoreboard refreshed 12-10. Each new snapshot: update pointer and scoreboard numbers.

## Scoreboard (Mondays: newest ops/gsc-snapshots/*.md + live checks)
| Metric | Baseline 2026-10-27 | Target 2026-11-13 |
|---|---|---|
| 28-day clicks / impr. | 8 / 3,202 | ≥15; 41 / 9,144 to Dec 8 (12-10 snapshot) |
| Sitemap URLs indexed | 31/36; 12-10: 121/187 priority | all or a reason |
| Past-due dates/samples | 7; 0 since Oct 27 | 0 |
| URLs <3 inbound links | 0 since Oct 27 | 0 |
| Pages avg pos ≤20, ≥20 impr. | 5; 51 in 12-10 snapshot (29 with ≥20 impr.) | ≥7 |

## Last run (keep newest 3; older in ops/runs)
- 12-11 20:03Z G16 trend t-ed849ea57f closed (no page change): Amtrak Ethan Allen route page read Dec 11 (daily NYC-Rutland-Burlington, 7 h 34 min, no fares shown); Secret NYC $66 unobservable; route already on Killington/Okemo/Stowe pages. NEXT: no trend/deal flags pending; Muse 12-11 when posted; G16 calendar row 10 NYE re-searches from Dec 14 / G13 step 2.
- 12-11 19:05Z G16 row 7 LV (live 3a7876c1): Bellagio Conservatory 'Postcards from Christmas' card (LVCVA Nov 20 release read Dec 11: free, 24/7 to Jan 2; mgmresorts unsearchable) + 'Free, any hour' highlight + Dec 24/25 open lines (Bellagio, Oasis); Oasis $30 + Ethel M $3 re-read Dec 11 (prices had hidden Dec 10; LVCVA's Oasis Jan 17/$15 is wrong/locals-only, not used). Integrity PASS_WITH_P3, persona 4.08, design 3.86 (D34). NEXT: trend flag t-ed849ea57f (NYC-Vermont train $66; normal); Muse 12-11 when posted.
- 12-11 18:04Z G16 trend t-6a7f95e79d (live 5eadded04): SA La Pastorela Folklórica card + news line to Dec 20 (The Carver calendar read Dec 11: Tue Dec 15 6:30, Sun Dec 20 6 p.m., Jo Long Theatre, no price; Observer $17 not used). Integrity PASS (cycle 2), persona 4.17, design 4.14. NEXT: no trend/deal flags pending; Muse 12-11 when posted; G16 calendar rows / G13 step 2.
