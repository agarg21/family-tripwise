# STATE (operator working state; keep ≤8 KB; overwrite, don't append)

authority: owner-directed cloud scheduled task; hourly from 2026-10-27 10:00 until 2026-12-08 10:00 ET (owner 2026-10-29: hourly through the Black Friday deal window), then every 4 hours; ends 2027-01-15 17:00 America/New_York (extended by owner 2026-10-28)
caps: 1 transaction per run; daily_cap=none (owner 2026-10-27: no daily limit; the run cadence and the 90-minute lock are the only throttle)
today: 2026-11-28 transactions=9
run: {id: 2026-11-28T19:05Z, started_at: 2026-11-28T19:05Z}
last_public_release: daf6f5b8 G16 Villa del Palmar Puerto Vallarta BF on can't-price-yet list, to Dec 6 (release.json 18:24Z Nov 28)
active: none

## Holds (what, unblock)
- Dated holds and re-reads: ops/HOLDS.md. Each run: `node tools/holds-due.mjs` (prints only what is due today ET).
- Each run: if https://familytripwise.com/release.json sha is newer than last_public_release (owner-session releases skip STATE), record it.
- Atlantis BF: branch q/G09w-atlantis-bf (Dec 8 -> Nov 29, watch 11-27); persona 3.47. Unblock: O53 yes -> merge; else read Nov 30.
- /this-week/: first run each ET day `node tools/this-week.mjs`, commit (deploy refreshes live). SD kids/teens ticket $ (11-01): re-observe after Dec 1.
- Zernio: FB only. Skips: Six Flags GA P2s; LEGOLAND NY unit_short "by Jan 2"; reword Air and Space, Bronx birds; Gaylord ice! (no $). SeaWorld SA queueable (11-22).
- GSC: Nov 30 11:00Z snapshot committed?

## Scoreboard (Mondays: newest ops/gsc-snapshots/*.md + live checks)
| Metric | Baseline 2026-10-27 | Target 2026-11-13 |
|---|---|---|
| 28-day clicks / impr. | 8 / 3,202 | ≥15; 33 / 6,013 to Nov 24 |
| Sitemap URLs indexed | 31/36; 11-12: 77/77 priority | all or a reason |
| Past-due dates/samples | 7; 0 since Oct 27 | 0 |
| URLs <3 inbound links | 0 since Oct 27 | 0 |
| Pages avg pos ≤20, ≥20 impr. | 5; 4 in 11-12 snapshot | ≥7 |

## Last run
- 11-28 18:20Z G16 step 1 delivered daf6f5b8: Villa del Palmar Puerto Vallarta BF page read once (robots.txt fetch not granted, not retried): up to 45% off, book Nov 2-Dec 6, stays to Dec 18, 2027, kids up to 12 may stay free on AI; from $262 pp/night ($136 V-LEVEL members), basis unstated. Unpriced card to Dec 6. Integrity c2 PASS_WITH_P3; persona 3.73 PASS (D34); design PASS_WITH_P3 3.86.
