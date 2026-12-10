# STATE (operator working state; keep ≤8 KB; overwrite, don't append)

authority: owner-directed cloud scheduled task; hourly (owner 2026-12-09: keep hourly); ends 2027-01-15 17:00 America/New_York (extended by owner 2026-10-28)
caps: 1 transaction per run; daily_cap=none (owner 2026-10-27: no daily limit; the run cadence and the 90-minute lock are the only throttle)
today: 2026-12-10 transactions=4
run: {id: 2026-12-10T09:04:22Z, started_at: 2026-12-10T09:04:22Z}
last_public_release: 469ca0c3 12-10 08:3xZ: G16 Orlando AK Tree of Life holiday projections line (live)
active: none

## Holds (what, unblock)
- D67 study past results (7afb9483): if the study receipts are re-priced before Dec 18 (Christmas) / Dec 25 (New Year), run `node tools/holiday-hotel-study-snapshot.mjs` in the same commit (test fails otherwise). P3s: answer box could add seen dates; past label ~33 words; box Christmas bullet repeats headline; range cells wrap at 390.
- Dated holds and re-reads: ops/HOLDS.md. Elf Experience NYC: ticket $ not on official site (Dec 7 copy); re-read elftheexperience.com from Dec 15. Each run: `node tools/holds-due.mjs` (prints only what is due today ET).
- Each run, at claim (step 3): if https://familytripwise.com/release.json sha is newer than last_public_release (owner-session releases skip STATE), record it in the claim commit.
- Each run, before any ops commit: `node --test tools/ops-state.test.mjs` (QUEUE ≤12 KB; trim finished history, don't append).
- Muse 2026-12-07 answered (reviews/responses/2026-12-07-response.md; asks A1/O55/O56 open). HOLDS trim (a) done 12-07 (15,720). Dec 8 deploy dispatched 05:04Z, lapses verified live. Until O55: no new OWNER lines; owner asks go in that day's response "Asks".
- P3 fixes (one per run): Christmas single dates done (30ea48e8); Crayola Thanksgiving already self-drops (until Nov 27); Six Flags GA Good to know merged (c299b84d; P3s: no test for the no-watch branch, 'so check Santa photos' wording); SD jungle-bells/wild-holidays observed_on Nov 1 older than any source (separate item: shifts clocks); BF soonest label "Earliest posted deadline" vs earlier unpriced line (persona P3: "Earliest priced deadline"). Ended deal pages: <title>/og:title ended marker; 4 v1 cruise ended pages onto the O54 template; one h1 label.
- /this-week/: first run each ET day `node tools/this-week.mjs`, commit (deploy refreshes live). SD teens ticket $ (11-01): re-observe (kids page + itinerary done Dec 4).
- Zernio: FB only. Skips: Six Flags GA P2s; LEGOLAND NY unit_short "by Jan 2"; reword Air and Space, Bronx birds; Gaylord ice! (no $). SeaWorld SA queueable (11-22).
- resort-facts.yml: Dec 5 artifact processed 12-06 (7abd1e4c); next cron Sat Dec 12 (dispatch from Dec 13 17:31Z if missing).
- G13 audit: Mondays `node tools/page-audit.mjs --write` (12-07 done), work the ranked list top-down (ranks 1-12 done 12-08; ranks 16-22 done 12-08..12-10 (SHAs, P3s: ops/runs/2026-12*.md); ranks 23-24 done a8954eba, 7f30490d (P3s ops/runs; NYC stay 1 long para left = shared q18-basis template line, 5 cities: batch needs approval); rank 25 done dc2fefaf (FL pass page search title 'Holiday Sale Annual Passes' but fetch gave last season's stored copy: re-read from Dec 16, card only from a dated live read); rank 26 done c0c7b5a6 (re-read nps.gov/wamo hours.htm from Dec 11: confirm no other Dec date, add 2027 days when posted); next rank 27 where-to-stay/cancun-family-resorts (12-07 list); open re-reads from those runs: Coronado beach pages from Dec 16; SeaWorld SD special-offers from Dec 16; Springs Preserve tickets from Dec 16; Chicago CAF river cruise from Dec 21; NYC teens broadway.org/NYC Parks retry from Dec 15). Rank 4 P3s: July 23 "other sources" on Chicago kids (re-read Choose Chicago, CTA, Lakefront, fieldmuseum /visit, artic families, griffinmsi home, CAF cruise); cruise/beach items in December; starter Day 3 Shedd unpriced; glance "has family-of-4 estimates" (Shedd check live). Rhea picks (ops/seo-lead/picks-2026-12-07.md) rank right after G16: row 1 done 161323a5; row 2 done 610087e6; row 3 done d0964841; row 4 done 2b01cf57 (P2 disputed: ~46 pages lack a recent lift count, title promise; follow-up in G19). Row 3 P3s: pass guides could lead with a family-of-4 $; Beaches/Atlantis metas lost the company line; Six Flags "Listed until" wording. P3 (row 1): lone 5th card at 1280 on Chicago/NYC grids (auto-fit grid later); LV links could give drive time if the ski page records it.
- GSC: newest snapshot 12-08 (data to Dec 6); scoreboard refreshed 12-09. Pointer follows each new snapshot.

## Scoreboard (Mondays: newest ops/gsc-snapshots/*.md + live checks)
| Metric | Baseline 2026-10-27 | Target 2026-11-13 |
|---|---|---|
| 28-day clicks / impr. | 8 / 3,202 | ≥15; 41 / 9,079 to Dec 6 (12-08 snapshot) |
| Sitemap URLs indexed | 31/36; 12-08: 121/187 priority | all or a reason |
| Past-due dates/samples | 7; 0 since Oct 27 | 0 |
| URLs <3 inbound links | 0 since Oct 27 | 0 |
| Pages avg pos ≤20, ≥20 impr. | 5; 52 in 12-08 snapshot (29 with ≥20 impr.) | ≥7 |

## Last run (keep newest 3; older in ops/runs)
- 12-10 08:04Z G16 holds (live 469ca0c3): Orlando AK hold closed: Disney Tree of Life show page (Dec 9 copy) lists holiday projections Nov 13-Jan 3, after dusk ~every 10 min; added to Orlando "More to look up" (self-drops Jan 4). NCL terms re-read: card holds (OBC ended Dec 9; next Dec 17). Union Sq: hours in metadata only, no free wording (from Dec 14). Integrity PASS_WITH_P3, persona 4.08 (4/4/4 clarity), design 4.14. NEXT: NYC Parks wreaths (from Dec 11), then G13 rank 27 Cancun.
- 12-10 07:04Z G16 DC holds (live f717c256): ZooLights + Meadowlark details re-read Dec 9, Mount Vernon Dec 10 (all Nov 4 detail lines renewed or dropped). NOVA Parks ticket page $23 vs event page $24 for Dec 4-31: both shown, range $76-$96, Kids Night Dec 14 $46-$48. /this-week/ Meadowlark item re-based on Dec 9 reads (title: Dec 14 and Jan 2 left). Integrity PASS_WITH_P3 (c2), persona 4.2 (5/4/4 clarity), design 4.0. NEXT: other due G16 holds (NCL terms, Union Sq hours, AK holiday, NYC Parks wreaths from Dec 11), then G13 rank 27 Cancun.
- 12-10 06:04Z G16 hold SWO (live edcd8d07): Tickets page re-read Dec 10 shows the same Holiday Sale ($104.99 card, $69.99 day), file name now endsdic13: Fun Card check re-listed to Dec 13 (2 visits save ≈ $140, 25%), catch adds the $104 two-park ticket. Integrity PASS_WITH_P3 (c2), persona 4.27 (5/5/4 clarity, c2 P2 fixed), design 4.0. NYBG 2026 price still unreadable (Dec 17). Lightscape hold verified live. NEXT: other due G16 holds (DC ZooLights/Meadowlark/Mt Vernon details, NCL terms, Union Sq hours, AK holiday), then G13 rank 27 Cancun.
