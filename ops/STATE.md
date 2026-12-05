# STATE (operator working state; keep ≤8 KB; overwrite, don't append)

authority: owner-directed cloud scheduled task; hourly from 2026-10-27 10:00 until 2026-12-08 10:00 ET (owner 2026-10-29: hourly through the Black Friday deal window), then every 4 hours; ends 2027-01-15 17:00 America/New_York (extended by owner 2026-10-28)
caps: 1 transaction per run; daily_cap=none (owner 2026-10-27: no daily limit; the run cadence and the 90-minute lock are the only throttle)
today: 2026-12-04 transactions=14
run: {id: 2026-12-05T00:04:26Z, started_at: 2026-12-05T00:04:26Z}
last_public_release: c299b84d Theme-park Christmas: Six Flags Great Adventure 'no parking price' under Costs extra; Good to know only with content (live)
active: none

## Holds (what, unblock)
- Dated holds and re-reads: ops/HOLDS.md. Each run: `node tools/holds-due.mjs` (prints only what is due today ET).
- Each run, at claim (step 3): if https://familytripwise.com/release.json sha is newer than last_public_release (owner-session releases skip STATE), record it in the claim commit.
- Each run, before any ops commit: `node --test tools/ops-state.test.mjs` (QUEUE ≤12 KB; trim finished history, don't append).
- Muse 2026-12-04 answered (reviews/responses/2026-12-04-response.md; ask A1 HOLDS 24 KB). Until O55: no new OWNER lines; new owner asks go in that day's response "Asks".
- P3 fixes (one per run): Christmas single dates done (30ea48e8); Crayola Thanksgiving already self-drops (until Nov 27); Six Flags GA Good to know merged (c299b84d; P3s: no test for the no-watch branch, 'so check Santa photos' wording); SD jungle-bells/wild-holidays observed_on Nov 1 older than any source (separate item: shifts clocks); SD kids page zoo $ still "checked November 1" (same $); Grand Central train show expiry (runs to Feb 21: re-verify); BF soonest label "Earliest posted deadline" vs earlier unpriced line (persona P3: "Earliest priced deadline"). Ended deal pages: <title>/og:title ended marker; 4 v1 cruise ended pages onto the O54 template; one h1 label.
- /this-week/: first run each ET day `node tools/this-week.mjs`, commit (deploy refreshes live). SD teens ticket $ (11-01): re-observe (kids page + itinerary done Dec 4). SD where-to-stay Coronado ferry 'read Nov 1' (upgrade-page-data ~1528): re-date to Dec 4 read (P3).
- Zernio: FB only. Skips: Six Flags GA P2s; LEGOLAND NY unit_short "by Jan 2"; reword Air and Space, Bronx birds; Gaylord ice! (no $). SeaWorld SA queueable (11-22).
- G13 audit: Mondays `node tools/page-audit.mjs --write`, work the ranked list top-down (first: 11-30).
- GSC: newest snapshot 11-30 (data to Nov 28); scoreboard refreshed 12-02 (Muse 12-02 #4).

## Scoreboard (Mondays: newest ops/gsc-snapshots/*.md + live checks)
| Metric | Baseline 2026-10-27 | Target 2026-11-13 |
|---|---|---|
| 28-day clicks / impr. | 8 / 3,202 | ≥15; 39 / 7,129 to Nov 28 (11-30 snapshot) |
| Sitemap URLs indexed | 31/36; 11-30: 117/184 priority (60 new ski, 5 room pages unindexed) | all or a reason |
| Past-due dates/samples | 7; 0 since Oct 27 | 0 |
| URLs <3 inbound links | 0 since Oct 27 | 0 |
| Pages avg pos ≤20, ≥20 impr. | 5; 33 in 11-30 snapshot (109 page rows; 11-29 had 195) | ≥7 |

## Last run
- 12-04 23:10Z P3 Six Flags Great Adventure card: lone "Good to know: no parking price" moved under Costs extra; Good to know renders only with content. Live c299b84d. Integrity PASS_WITH_P3, persona 4.08 (clarity 5/4/4), design 4.3. RC flag waits to Dec 5 (weekly read). NEXT: RC flag Dec 5, /this-week/ first run Dec 5, holds due.
- 12-04 22:05Z Live defect: deploy red since 18:44Z (Holiday Valley test pinned target chip; today's code read 0/13 leads by design): test isolates code reads. Same release: Macy's 'book from Nov 20' -> 'free slots open 7 days ahead', Lincoln Park/WonderFest dated parts. Live 30ea48e8. Integrity PASS_WITH_P3, persona 4.0 (clarity 4/4/4), design 4.0. NEXT: RC flag Dec 5, holds due, /this-week/ first run Dec 5.
- 12-04 21:05Z G16 trend flag t-d09385d70b closed (no release): SA Current story on the Krampus Parade party security vendor; same tonight-only event already closed (no official page, not a small-kid outing). NEXT: RC flag Dec 5, holds due, /this-week/ first run Dec 5.
- 12-04 20:04Z G09w flags closed (no release): Club Med (period only, read Dec 4). Six Flags renewal special (Renew 12/1-12/27, free Daily Fast Lane Ultimate; passholders only, footnote unread: no check). Season Passes pages read Dec 4: Gold at Silver price, no end date (GA $95, FT $90, GAm $89); re-price queued in HOLDS from Dec 5. NEXT: RC flag Dec 5, holds due, /this-week/ first run Dec 5.
- 12-04 19:04Z G16 trend flags closed (no release): 5 flags. Manhattan menorah (no official 2026 times; page already covers it), Kissimmee Elf movie (city page conflicts Dec 4 vs 5, film unnamed, tonight only), Winter Walk on Wilson (2026 detail page fetch not granted; only 2025 facts), FAO Bead Factory (retail, no official page), Chicago MP roundup (opinion list). docs/research/trend-flags-batch-2026-12-04.md. NEXT: RC flag Dec 5, holds due, /this-week/ first run Dec 5.
- 12-04 18:04Z G16 trend flag Harry Potter Forbidden Forest (Westchester): Fever ticket page + organiser read Dec 4 (to Jan 3, 5:15-8:30 p.m. entries, ≈ $172-$180 for 4 + $15 parking); NYC Christmas card + news line to Dec 11. Live 3348076e. Integrity c2 PASS_WITH_P3, persona 3.92 (clarity 4/4/4), design 4.0. NEXT: RC flag Dec 5, holds due, /this-week/ first run Dec 5.
