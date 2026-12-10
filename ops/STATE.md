# STATE (operator working state; keep ≤8 KB; overwrite, don't append)

authority: owner-directed cloud scheduled task; hourly (owner 2026-12-09: keep hourly); ends 2027-01-15 17:00 America/New_York (extended by owner 2026-10-28)
caps: 1 transaction per run; daily_cap=none (owner 2026-10-27: no daily limit; the run cadence and the 90-minute lock are the only throttle)
today: 2026-12-10 transactions=15
run: {id: 2026-12-10T20:04Z, started_at: 2026-12-10T20:04Z}
last_public_release: d3738764 12-10 19:4xZ: G13 ranks 33-34 DC + Boston hotels basis line (live)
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
- G13 audit: Mondays `node tools/page-audit.mjs --write` (12-07 done), work the ranked list top-down (ranks 1-12 done 12-08; ranks 16-22 done 12-08..12-10 (SHAs, P3s: ops/runs/2026-12*.md); ranks 23-24 done a8954eba, 7f30490d (P3s ops/runs; NYC stay 1 long para left = shared q18-basis template line, 5 cities: batch needs approval); rank 25 done dc2fefaf (FL pass page search title 'Holiday Sale Annual Passes' but fetch gave last season's stored copy: re-read from Dec 16, card only from a dated live read); rank 26 done c0c7b5a6 (re-read nps.gov/wamo hours.htm from Dec 11: confirm no other Dec date, add 2027 days when posted); rank 27 done bea16010; rank 28 done ba03a3df (home: swap the Black Friday hero link once the BF page lists no open offer); rank 29 done 8580438f; rank 30 done 07c345ca; rank 31 done 5415df76; next rank 32 Orlando things-to-do (12-07 list); open re-reads from those runs: Coronado beach pages from Dec 16; SeaWorld SD special-offers from Dec 16; Springs Preserve tickets from Dec 16; Chicago CAF river cruise from Dec 21; NYC teens broadway.org/NYC Parks retry from Dec 15). Rank 4 P3s: July 23 "other sources" on Chicago kids (re-read Choose Chicago, CTA, Lakefront, fieldmuseum /visit, artic families, griffinmsi home, CAF cruise); cruise/beach items in December; starter Day 3 Shedd unpriced; glance "has family-of-4 estimates" (Shedd check live). Rhea picks (ops/seo-lead/picks-2026-12-07.md) rank right after G16: row 1 done 161323a5; row 2 done 610087e6; row 3 done d0964841; row 4 done 2b01cf57 (P2 disputed: ~46 pages lack a recent lift count, title promise; follow-up in G19). Row 3 P3s: pass guides could lead with a family-of-4 $; Beaches/Atlantis metas lost the company line; Six Flags "Listed until" wording. P3 (row 1): lone 5th card at 1280 on Chicago/NYC grids (auto-fit grid later); LV links could give drive time if the ski page records it.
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
- 12-10 19:05Z G13 ranks 33-34 DC + Boston hotels (live d3738764): glance price-basis line 37-42 -> 30 words, same facts ('Family of 4 (kids 5, 8), Fri–Sun Jan 22–24, 2027. Google Hotels estimate seen Nov 22, not a quote. Room unnamed: suites may cost more, plus any taxes and fees.'). Integrity PASS_WITH_P3, persona 4.1 guide (clarity 4/5/4), design 4.0. P3s: 'Room unnamed' jargony vs 'Three DC suites'; 'estimate from Google Hotels' more exact; 'may be extra' vs 'plus any'; seen date no year; note text ~13px. NEXT: trend flag t-1bad74b0e1 (NYC Winter Lantern Festival), G13 rank 35 Orlando Christmas.
- 12-10 18:04Z G13 rank 32 Orlando things-to-do (live 30a7e389): Gatorland $127.96 now 'plus tax' in detail, picks list and table (gatorland.com/tickets read Dec 4; online fees still not stated). Integrity PASS_WITH_P3, persona 4.25 guide (clarity 4/5/4), design 4.14. Trend flags closed, no card: American Dream (official site JS-only), TopView Santa bus (only 2023/2024 pages), SA politics. NEXT: NYC Parks wreaths + Club Med + Mennello/Leu tax re-read (from Dec 11), G13 rank 33 DC hotels; resort-status dispatch window 18:30-20:29Z.
- 12-10 17:04Z G16 trend t-ba56e5f57e: Pullman Market Tamale Festival (SA, Sat Dec 12 1-5 p.m., free; official page read Dec 10; year inferred from weekday, 2025 page said Dec 13) on /this-week/, live ba135dac. Integrity PASS_WITH_P3, persona 4.17 (clarity 5/4/4), design 4.14. Not queued for social. NEXT: 2 trend flags left (American Dream NJ, NYC Santa bus tour), NYC Parks wreaths + Club Med (from Dec 11), G13 rank 32.
