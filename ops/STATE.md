# STATE (operator working state; keep ≤8 KB; overwrite, don't append)

authority: owner-directed cloud scheduled task; hourly from 2026-10-27 10:00 until 2026-12-08 10:00 ET (owner 2026-10-29: hourly through the Black Friday deal window), then every 4 hours; ends 2027-01-15 17:00 America/New_York (extended by owner 2026-10-28)
caps: 1 transaction per run; daily_cap=none (owner 2026-10-27: no daily limit; the run cadence and the 90-minute lock are the only throttle)
today: 2026-12-06 transactions=8
run: {id: 2026-12-06T13:04:22Z, started_at: 2026-12-06T13:04:22Z}
last_public_release: 9cae1acd NYC Christmas page: Herald carousel + Polar Express $ re-read Dec 6 (market/rocking horse listed Dec 4-Jan 2) (live)
active: none

## Holds (what, unblock)
- Dated holds and re-reads: ops/HOLDS.md. Each run: `node tools/holds-due.mjs` (prints only what is due today ET).
- Each run, at claim (step 3): if https://familytripwise.com/release.json sha is newer than last_public_release (owner-session releases skip STATE), record it in the claim commit.
- Each run, before any ops commit: `node --test tools/ops-state.test.mjs` (QUEUE ≤12 KB; trim finished history, don't append).
- Muse 2026-12-06 answered (reviews/responses/2026-12-06-response.md; asks A1/O55/O56 open; HOLDS trim order in its Q1). Dec 7 ET first run: check /deals/ + BF page live for lapsed Dec 6 cards (build vs data bug). Until O55: no new OWNER lines; new owner asks go in that day's response "Asks".
- P3 fixes (one per run): Christmas single dates done (30ea48e8); Crayola Thanksgiving already self-drops (until Nov 27); Six Flags GA Good to know merged (c299b84d; P3s: no test for the no-watch branch, 'so check Santa photos' wording); SD jungle-bells/wild-holidays observed_on Nov 1 older than any source (separate item: shifts clocks); Grand Central train show expiry (runs to Feb 21: re-verify); BF soonest label "Earliest posted deadline" vs earlier unpriced line (persona P3: "Earliest priced deadline"). Ended deal pages: <title>/og:title ended marker; 4 v1 cruise ended pages onto the O54 template; one h1 label.
- /this-week/: first run each ET day `node tools/this-week.mjs`, commit (deploy refreshes live). SD teens ticket $ (11-01): re-observe (kids page + itinerary done Dec 4).
- Zernio: FB only. Skips: Six Flags GA P2s; LEGOLAND NY unit_short "by Jan 2"; reword Air and Space, Bronx birds; Gaylord ice! (no $). SeaWorld SA queueable (11-22).
- resort-facts.yml: Sat 15:23Z cron did not fire Dec 5 (last run Nov 29 17:30Z, dispatch). If still no Dec 5/6 run, `gh workflow run resort-facts.yml` from Dec 6 17:31Z (weekly fetch limit), then process the artifact per G19.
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
- 12-06 12:04Z G16 holds NYC Herald carousel + Polar Express (Kingston): both official pages read Dec 6; prices unchanged (price_observed_on Dec 6); Herald market + rocking horse now listed Dec 4-Jan 2 (was Dec 2; shown as listed, not 'open'); Polar peak trains/times still unstated. Live 9cae1acd. Integrity FAIL c1 (P2 'open since') -> PASS_WITH_P3 c2; persona 4.17 (clarity 4/4/4); design 4.0 PASS. NEXT: Carnival terms, other due holds; resort-facts from 17:31Z; Dec 7 LEGOLAND re-reads.
- 12-06 11:04Z G16 hold Orlando Shakes Carol: show page (Dec 5 copy) unchanged, still no regular $; ticket calendar Dec 6: 13 dates left. Card notes now dated parts (Dec 6 talkback drops Dec 7; test). Live 77c22620. Integrity PASS_WITH_P3, persona 3.92 (clarity 4/4/4), design 4.1 PASS; P3s fixed. NEXT: Carnival terms, DC Polar Express/Herald carousel; resort-facts dispatch from 17:31Z; Dec 7 LEGOLAND re-reads.
- 12-06 10:04Z G16 hold Busch Williamsburg: Christmas Town tickets page read Dec 6: Holiday Sale $33.99 each (no end; shown to Dec 6 only), any-day $69.99, Fun Card $75.99; Fireside Feast $45/$22 (≈ $134 for 4) on card. Live 94736ba0. Integrity PASS_WITH_P3, persona 4.0 -> c2 4.2 (clarity 4/5/4), design 4.0. NEXT: holds due (Carnival terms, DC Polar Express/carousel, Orlando Shakes Carol), Dec 7 LEGOLAND re-reads.
- 12-06 09:04Z G16 holds SeaWorld SA + Brookfield: SeaWorld tickets page unreadable (?m=1 robots-disallowed; plain URL not granted, no retry); home page Dec 6: Preschool Card still open (tip re-dated, drops after Dec 31). Brookfield /visit unchanged (Dec 5). seo-qa false 'will fail' on SA kids 'read Dec 6, 2026' fixed (detector + test). Live 1fc689ef. Integrity c2 PASS, persona 4.17 (clarity 4/4/4), design 4.0. NEXT: Shakes Carol, Carnival terms, DC Polar Express/Herald; /this-week/ after 06:00 ET; resort-facts from 17:31Z.
- 12-06 08:04Z G16 hold SA Morgan's: official park-hours list read Dec 6: closed Nov 2-Feb 26, reopens Feb 27, 2027 (water park Mar 6); page no longer says 'through at least Dec 5'. Live 9d8f1be4. Integrity PASS_WITH_P3, persona 4.08 (clarity 4/4/4), design 4.14 (P3s fixed). /calendar/ fetch not granted (no retry). NEXT: other Dec 6 holds (Shakes Carol, Brookfield /visit, SeaWorld SA post-sale, Carnival terms, DC Polar Express/Herald); /this-week/ after 06:00 ET; resort-facts from 17:31Z.
