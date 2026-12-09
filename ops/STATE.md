# STATE (operator working state; keep ≤8 KB; overwrite, don't append)

authority: owner-directed cloud scheduled task; every 4 hours from 2026-12-08 (hourly 2026-10-27 to 2026-12-08 10:00 ET for the Black Friday window); ends 2027-01-15 17:00 America/New_York (extended by owner 2026-10-28)
caps: 1 transaction per run; daily_cap=none (owner 2026-10-27: no daily limit; the run cadence and the 90-minute lock are the only throttle)
today: 2026-12-08 transactions=15
run: {id: 2026-12-09T00:04Z, started_at: 2026-12-09T00:04Z}
last_public_release: a40e8ece 12-08 23:5xZ: G13 rank 8 Chicago with teens July 23 sources re-read Dec 8 (live)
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
- G13 audit: Mondays `node tools/page-audit.mjs --write` (12-07 done), work the ranked list top-down (ranks 1-8 done 12-08; next rank 9 SA family hotels; Chicago teens cruise "Fri-Sun to Dec 20": re-read architecture.org river-cruise from Dec 21, drop or re-date the cruise $/season lines; NYC teens July 26 Broadway list/NYC Parks/photo license: Dec 8 re-reads failed, retry from Dec 15). Rank 4 P3s: July 23 "other sources" on Chicago kids (re-read Choose Chicago, CTA, Lakefront, fieldmuseum /visit, artic families, griffinmsi home, CAF cruise); cruise/beach items in December; starter Day 3 Shedd unpriced; glance "has family-of-4 estimates" (Shedd check live). Rhea picks (ops/seo-lead/picks-2026-12-07.md) rank right after G16: row 1 done 161323a5; row 2 done 610087e6; row 3 done d0964841; row 4 done 2b01cf57 (P2 disputed: ~46 pages lack a recent lift count, title promise; follow-up in G19). Row 3 P3s: pass guides could lead with a family-of-4 $; Beaches/Atlantis metas lost the company line; Six Flags "Listed until" wording. P3 (row 1): lone 5th card at 1280 on Chicago/NYC grids (auto-fit grid later); LV links could give drive time if the ski page records it.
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
- 12-08 23:04Z G13 rank 8 Chicago with teens (live a40e8ece): Dec 8 reads: CAF cruise extended to Dec 20 (Fri-Sun, from $57, rain or shine; deck/cabin note replaces July wheelchair line), 360 CHICAGO home ($27/$19; July visibility claim dropped), Second City show finder ($6.95/ticket fee), Choose Chicago URL; Art Institute app link-only (undated copy). Cost lede 2 short lines + "from ≈ $452" sum. Integrity PASS, persona 3.67 guide (clarity 4/4/4), design 4.0 (3 cycles). NEXT: G16 row 11 LEGOLAND CA from Dec 9; G13 rank 9.
- 12-08 22:04Z G13 rank 7 NYC itinerary (live b1d576cb): July 26 'other sources' replaced by Dec 8 reads (Central Park /visit hours + restrooms, Battery FAQ Playscape/restrooms/$6 carousel, BBP FAQs free 6-1, SIF timetable, AMNH stroller rules); 5 dated facts + stroller-entrance note; basis line ≤30 words; Broadway/AMNH sensory marked link-only. Integrity PASS_WITH_P3, persona 4.17 guide (clarity 5/5/4), design 4.0. Trend t-78b1d92c3f (SA Cavender building reuse) closed: not a family item. NEXT: G16 row 11 LEGOLAND CA from Dec 9; G13 rank 8.
- 12-08 21:04Z G13 rank 6 SD family hotels (live 231d5ff2): Dec 8 reads Dana rooms (Max Occ 4 / 6 unchanged), Hotel del Shore House (1-3 BR, sleeps 4-11, full kitchens), LJS beachfront/coastal-view (kitchenettes are king rooms; 1-BR suite sleeper sofa + full kitchen; no wading pool), LEGOLAND Castle room types (no capacity/beds); Catamaran sofa beds from Nov 29 read. Aug 17 facts 9 -> 3 (Hyatts robots). Fee units fixed (persona P2). Integrity PASS_WITH_P3, persona 4.08 (clarity 4/5/4), design 4.0 (2 cycles). Deal-watch flags closed: Great Wolf x2 (auto-club tile removed; both checks ended Nov), NPS (heading back; read Dec 4, no 2027 dates). NEXT: G16 row 11 LEGOLAND CA from Dec 9; G13 rank 7.
- 12-08 20:04Z G13 rank 5 NYC with teens (live e328e53f): broadway.org/shows + NYC Parks High Line re-reads client_error, Wikimedia not granted: nothing renewed; July 26 checks now an "Older checks" line. Hero/glance/date lines ≤30 words (0 long). Persona P2 fixed (hero names NYC Ferry). Integrity PASS_WITH_P3, persona 3.92 (clarity 4/4/4), design 4.0. Trend flags Essence/Newark, Knicks plaque, OB kids book (fetch not granted, no event) closed. NEXT: G16 row 11 LEGOLAND CA from Dec 9; G13 rank 6.
- 12-08 19:04Z G13 rank 4 Chicago with kids (live 0389e203): checks card dates admission facts (LPZ + Art Institute read Nov 2, Garfield Nov 25; zoo link to hours page), dated_sources passes; 3 top lines ≤30 words; Garfield "Oct 13" labels now Nov 25. Integrity PASS_WITH_P3 (2 cycles), persona 3.92 guide (clarity 4/4/4; P2 date conflict fixed), design 4.0. Trend t-0aa512ca9b (Shaun Cassidy adult concert) closed, nothing to plan. NEXT: trend flags t-2728d338c4, t-0b54fa1bb1 (likely close); G13 rank 5.
