# STATE (operator working state; keep ≤8 KB; overwrite, don't append)

authority: owner-directed cloud scheduled task; hourly from 2026-10-27 10:00 until 2026-12-08 10:00 ET (owner 2026-10-29: hourly through the Black Friday deal window), then every 4 hours; ends 2027-01-15 17:00 America/New_York (extended by owner 2026-10-28)
caps: 1 transaction per run; daily_cap=none (owner 2026-10-27: no daily limit; the run cadence and the 90-minute lock are the only throttle)
today: 2026-12-07 transactions=2
run: {id: 2026-12-07T07:04:41Z, started_at: 2026-12-07T07:04:41Z}
last_public_release: 3dd7a4e0 12-07 06:45Z: LEGOLAND Florida $69 online to Jan 3 (≈ $276 for 4) on Orlando Christmas + theme-park Christmas pages (live)
active: none

## Holds (what, unblock)
- Dated holds and re-reads: ops/HOLDS.md. Each run: `node tools/holds-due.mjs` (prints only what is due today ET).
- Each run, at claim (step 3): if https://familytripwise.com/release.json sha is newer than last_public_release (owner-session releases skip STATE), record it in the claim commit.
- Each run, before any ops commit: `node --test tools/ops-state.test.mjs` (QUEUE ≤12 KB; trim finished history, don't append).
- Muse 2026-12-06 answered (reviews/responses/2026-12-06-response.md; asks A1/O55/O56 open; HOLDS trim order in its Q1). Dec 7 lapsed-card check done (data correct; scheduled deploy runs ~9h late, so dispatch deploy-pages after midnight ET when a card lapses). P3: Orlando Christmas page still lists past Dec 6 dates (Polar Express movie, Donuts with Santa, 'Only Dec 6, 11...') inside open items. Until O55: no new OWNER lines; new owner asks go in that day's response "Asks".
- P3 fixes (one per run): Christmas single dates done (30ea48e8); Crayola Thanksgiving already self-drops (until Nov 27); Six Flags GA Good to know merged (c299b84d; P3s: no test for the no-watch branch, 'so check Santa photos' wording); SD jungle-bells/wild-holidays observed_on Nov 1 older than any source (separate item: shifts clocks); BF soonest label "Earliest posted deadline" vs earlier unpriced line (persona P3: "Earliest priced deadline"). Ended deal pages: <title>/og:title ended marker; 4 v1 cruise ended pages onto the O54 template; one h1 label.
- /this-week/: first run each ET day `node tools/this-week.mjs`, commit (deploy refreshes live). SD teens ticket $ (11-01): re-observe (kids page + itinerary done Dec 4).
- Zernio: FB only. Skips: Six Flags GA P2s; LEGOLAND NY unit_short "by Jan 2"; reword Air and Space, Bronx birds; Gaylord ice! (no $). SeaWorld SA queueable (11-22).
- resort-facts.yml: Dec 5 artifact processed 12-06 (7abd1e4c); next cron Sat Dec 12 (dispatch from Dec 13 17:31Z if missing).
- G13 audit: Mondays `node tools/page-audit.mjs --write`, work the ranked list top-down (first: 11-30).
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
- 12-07 06:04Z G16 hold LEGOLAND re-reads: FL tickets page Dec 7: $69 online, offer to Jan 3, gate $129; Orlando + theme-park cards ≈ $276 for 4 (was $59 sale), passed dates dropped from theme-park LEGOLAND cards. CA pages still showed the Dec 6 sale at 22:05 PT (re-read from Dec 8). Live 3dd7a4e0. Integrity PASS_WITH_P3, persona 4.17 (clarity 4/4/4), design 4.14. NEXT: /this-week/ refresh after 06:00 ET; LEGOLAND CA from Dec 8.
- 12-07 05:04Z Dec 7 lapsed-card check: live /deals/ + BF page still showed Busch Tampa + SWO Fun Card cards 'May end Dec 6'; local build drops them (data correct, not a build bug); scheduled deploy runs late (Dec 5-6 at ~14:25Z), so dispatched deploy-pages: live 317405e9, verified 'Real deals open now (3)', no Dec 6 cards. NEXT: /this-week/ refresh after 06:00 ET; LEGOLAND re-reads.
- 12-07 04:04Z G16 hold re-reads: Domino Park rink (dominopark.com Dec 6: still no 2026 price; only a Nov 2024 news price, not used; next from Dec 13) and Staten Island Mall rink (no official rink/events, lead dropped). No page change, no release (docs/research/nyc-rinks-reread-2026-12-06.md). NEXT: Dec 7 lapsed-card check (first run); /this-week/ refresh; LEGOLAND re-reads.
- 12-07 03:04Z G19 hold Windham/Mount Snow opening: Windham home page Dec 6 posts a tentative opening Sat Dec 12 (target chip "Not open yet", plan line until Dec 12); Mount Snow hours page still no date. Live a3b43f9d. Integrity PASS_WITH_P3 (until fixed), persona 3.5 (clarity 4/4/4), design 4.0. NEXT: Dec 7 lapsed-card check (first run); LEGOLAND re-reads; /this-week/ refresh.
- 12-07 02:04Z G16 hold Bronx Zoo Holiday Lights: tickets, FAQs, schedule, event page re-read Dec 6; Deal Days named (Thu Dec 10, 17; $90 low end steps out after Dec 17, then ≈ $142 any-night, dated up to ≈ $122), train/parking re-dated, NYC Christmas card + /this-week/ item (dated changes). Live 9e75a854. Integrity PASS_WITH_P3 (cycle 2), persona 3.83 (clarity 4/5/4), design 4.0. NEXT: Dec 7 lapsed-card check (first run); LEGOLAND re-reads; /this-week/ refresh.
