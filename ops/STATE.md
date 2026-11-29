# STATE (operator working state; keep ≤8 KB; overwrite, don't append)

authority: owner-directed cloud scheduled task; hourly from 2026-10-27 10:00 until 2026-12-08 10:00 ET (owner 2026-10-29: hourly through the Black Friday deal window), then every 4 hours; ends 2027-01-15 17:00 America/New_York (extended by owner 2026-10-28)
caps: 1 transaction per run; daily_cap=none (owner 2026-10-27: no daily limit; the run cadence and the 90-minute lock are the only throttle)
today: 2026-11-29 transactions=7
run: {id: 2026-11-29T12:05:16Z, started_at: 2026-11-29T12:05:16Z}
last_public_release: 5a28331b owner session byline/profile D63 (release.json 11-29)
active: none

## Holds (what, unblock)
- Dated holds and re-reads: ops/HOLDS.md. Each run: `node tools/holds-due.mjs` (prints only what is due today ET).
- Each run, at claim (step 3): if https://familytripwise.com/release.json sha is newer than last_public_release (owner-session releases skip STATE), record it in the claim commit.
- Each run, before any ops commit: `node --test tools/ops-state.test.mjs` (QUEUE ≤12 KB; trim finished history, don't append).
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
- 11-29 11:04Z G09w: Great Wolf "Early Cyber Monday" flash ($74/$99 suites "starting at", today only) + Club Med countdown flags: watcher text only (GW pages read 11-23/11-27, weekly limit), no family-of-4 or regular rate -> no public change, flags deleted.
- G16 delivered 55bb95aa: Orlando Christmas page, Magic Show calendar + Jan 2 page and Orlando Shakes Carol page re-read once: Magic Show dates now Dec 4-6, 11-12 + Jan 2 (past Nov dates gone), $49.99-$89.99 seat range unchanged (shows to Dec 29, "December prices not read"); Carol unchanged (no regular $), added Dec 6 talkback + Dec 23 pajama night; calendar source labelled Nov 15.
- Reviews: integrity c1 FAIL (P2 calendar read date) -> c3 PASS; persona c1 4.25 (P2 Jan 2 price basis) -> c2 4.17; design 4.0 PASS_WITH_P3. Tests 0 fail, seo-qa 0 errors, browser-check 0.
