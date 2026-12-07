# STATE (operator working state; keep ≤8 KB; overwrite, don't append)

authority: owner-directed cloud scheduled task; hourly from 2026-10-27 10:00 until 2026-12-08 10:00 ET (owner 2026-10-29: hourly through the Black Friday deal window), then every 4 hours; ends 2027-01-15 17:00 America/New_York (extended by owner 2026-10-28)
caps: 1 transaction per run; daily_cap=none (owner 2026-10-27: no daily limit; the run cadence and the 90-minute lock are the only throttle)
today: 2026-12-07 transactions=9
run: {id: 2026-12-07T17:04Z, started_at: 2026-12-07T17:04Z}
last_public_release: 7192a3bf 12-07 16:5xZ: G16 trend NYC Winter Waterway market card + /this-week/ item (live)
active: none

## Holds (what, unblock)
- Dated holds and re-reads: ops/HOLDS.md. Each run: `node tools/holds-due.mjs` (prints only what is due today ET).
- Each run, at claim (step 3): if https://familytripwise.com/release.json sha is newer than last_public_release (owner-session releases skip STATE), record it in the claim commit.
- Each run, before any ops commit: `node --test tools/ops-state.test.mjs` (QUEUE ≤12 KB; trim finished history, don't append).
- Muse 2026-12-07 answered (reviews/responses/2026-12-07-response.md; asks A1/O55/O56 open). HOLDS trim (a) done 12-07 (15,720). Dec 8: first run after 05:00Z dispatches deploy-pages (Dec 7 lapses: 13 ski Epic/Cyber deal lines, RC + Carnival BF lines) and checks /deals/, BF page, NCL OBC line and Vail live. Until O55: no new OWNER lines; owner asks go in that day's response "Asks".
- P3 fixes (one per run): Christmas single dates done (30ea48e8); Crayola Thanksgiving already self-drops (until Nov 27); Six Flags GA Good to know merged (c299b84d; P3s: no test for the no-watch branch, 'so check Santa photos' wording); SD jungle-bells/wild-holidays observed_on Nov 1 older than any source (separate item: shifts clocks); BF soonest label "Earliest posted deadline" vs earlier unpriced line (persona P3: "Earliest priced deadline"). Ended deal pages: <title>/og:title ended marker; 4 v1 cruise ended pages onto the O54 template; one h1 label.
- /this-week/: first run each ET day `node tools/this-week.mjs`, commit (deploy refreshes live). SD teens ticket $ (11-01): re-observe (kids page + itinerary done Dec 4).
- Zernio: FB only. Skips: Six Flags GA P2s; LEGOLAND NY unit_short "by Jan 2"; reword Air and Space, Bronx birds; Gaylord ice! (no $). SeaWorld SA queueable (11-22).
- resort-facts.yml: Dec 5 artifact processed 12-06 (7abd1e4c); next cron Sat Dec 12 (dispatch from Dec 13 17:31Z if missing).
- G13 audit: Mondays `node tools/page-audit.mjs --write` (12-07 done), work the ranked list top-down. Rhea picks (ops/seo-lead/picks-2026-12-07.md) rank right after G16: row 1 done 161323a5; row 2 done 610087e6; row 3 done d0964841; row 4 approved D68 (next). Row 3 P3s: pass guides could lead with a family-of-4 $; Beaches/Atlantis metas lost the company line; Six Flags "Listed until" wording. P3 (row 1): lone 5th card at 1280 on Chicago/NYC grids (auto-fit grid later); LV links could give drive time if the ski page records it.
- GSC: newest snapshot 12-04 (data to Dec 2); scoreboard refreshed 12-06 (Muse 12-06 #3). Pointer follows each new snapshot.

## Scoreboard (Mondays: newest ops/gsc-snapshots/*.md + live checks)
| Metric | Baseline 2026-10-27 | Target 2026-11-13 |
|---|---|---|
| 28-day clicks / impr. | 8 / 3,202 | ≥15; 42 / 7,817 to Dec 2 (12-04 snapshot) |
| Sitemap URLs indexed | 31/36; 12-04: 121/184 priority | all or a reason |
| Past-due dates/samples | 7; 0 since Oct 27 | 0 |
| URLs <3 inbound links | 0 since Oct 27 | 0 |
| Pages avg pos ≤20, ≥20 impr. | 5; 53 in 12-04 snapshot (205 page rows) | ≥7 |

## Last run
- 12-07 16:04Z G16 trend t-afdcd6955e: NY Waterway Winter Waterway market (free Santa Dec 12, 19-20) card + news line on NYC Christmas page, /this-week/ item crediting Secret NYC (live 7192a3bf, both URLs checked). Integrity FAIL→PASS, persona 3.83→4.0 (clarity 5/4/4), design 4.0. NEXT: picks row 4 (D68); trend flag t-4304980a52 (Orlando WFTV list).
- 12-07 15:04Z Picks row 3: meta descriptions ≤155 on 151 pages (ski "Is X open today?", deal metas keep catch + ended line via meta_headline), seo-qa fails >160, test fails >155/"…"/USD (live d0964841, 4 URLs checked). Integrity PASS_WITH_P3 (3 cycles), persona 4.0 (clarity 4/4/4), design 4.0. NEXT: G16/picks done for the week; trend flags (2 new, c7a74422).
- 12-07 14:05Z Picks row 2: LEGOLAND pass-price links from SD things-to-do (card), SD itinerary (list card), Orlando Christmas (related_links; Orlando/NYC things-to-do do not mention LEGOLAND) (live 610087e6, 3 URLs checked). Integrity PASS, persona 3.83 (clarity 4/5/4), design 4.14. Trend flag t-b269884668 (Hochul child-care tax plan) closed: policy news, no trip action. NEXT: picks row 3 (meta ≤155 + seo-qa check).
- 12-07 13:05Z Picks row 1 (owner-approved): one in-body link each from Chicago/LV/NYC things-to-do, Chicago/LV/NYC/DC itineraries and Chicago/LV/NYC/DC Christmas pages to the Chicago/LV/DC ski and NYC tubing pages (live 161323a5, all 11 URLs checked). Integrity PASS_WITH_P3, persona 3.92 (clarity 4/4/4), design 4.0. NEXT: picks row 2 (LEGOLAND passes links); new trend flag (6e60d459) first.
- 12-07 12:04Z G16 NYE re-search (row 10 holds): SI Children's Museum, NCM, Dr. Phillips still 2025 only; CMOM names an annual NYE Ball Drop (no date/time); no cards, re-search Dec 14. OSC Dinos page read: Orlando 'More to look up' line now to Jan 5, included with admission, own source (live e78d3f9e). Integrity PASS_WITH_P3, persona 4.0 (clarity 4/4/4), design 4.0. NEXT: picks row 1 (ski page links); Atlantis waits O56.
