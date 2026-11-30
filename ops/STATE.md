# STATE (operator working state; keep ≤8 KB; overwrite, don't append)

authority: owner-directed cloud scheduled task; hourly from 2026-10-27 10:00 until 2026-12-08 10:00 ET (owner 2026-10-29: hourly through the Black Friday deal window), then every 4 hours; ends 2027-01-15 17:00 America/New_York (extended by owner 2026-10-28)
caps: 1 transaction per run; daily_cap=none (owner 2026-10-27: no daily limit; the run cadence and the 90-minute lock are the only throttle)
today: 2026-11-30 transactions=7
run: {id: 2026-11-30T14:05Z, started_at: 2026-11-30T14:05Z}
last_public_release: f1c7a2d0 G09w Atlantis Cyber Sale listed to Nov 30 (Nov 29 terms vs Cyber Monday page)
active: none

## Holds (what, unblock)
- Dated holds and re-reads: ops/HOLDS.md. Each run: `node tools/holds-due.mjs` (prints only what is due today ET).
- Each run, at claim (step 3): if https://familytripwise.com/release.json sha is newer than last_public_release (owner-session releases skip STATE), record it in the claim commit.
- Each run, before any ops commit: `node --test tools/ops-state.test.mjs` (QUEUE ≤12 KB; trim finished history, don't append).
- Atlantis ended-page template: branch q/G09w-atlantis-bf2 (main f1c7a2d0 now lists the sale to Nov 30 with the conflict; merge main in). Integrity PASS_WITH_P3, design PASS 4.0, persona 3.87 (clarity 4/5/4; shareability 2-3 on ended pages). Unblock: O54 yes -> merge origin/main in, regenerate, test, release.
- Muse 2026-11-30 answered (reviews/responses/2026-11-30-response.md); owner ask: OWNER limit 8 KB if it refills.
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
- 11-30 13:05Z no release: Mt Snow opening hold re-checked (only an Oct 2025 Vail release; no 2026-27 date; page already says none). No deal flags; 6 normal trend flags left.
- 11-30 12:05Z G09w: 9 deal-watch flags triaged. Atlantis card said book by Dec 8 (Cove only); now listed to Nov 30 with the conflict (terms Nov 29, page still 'Cyber Monday'), hub line fixed; live f1c7a2d0. Reviews: integrity FAIL (P2 hub line) -> PASS_WITH_P3, persona 3.6 (clarity 4/4/4), design 3.71 PASS_WITH_P3 (D34). RC Cyber Monday code, LEGOLAND CA Cyber Week, Great Wolf $29-33 pp: leads only.
- 11-30 11:05Z G16 step 3: Silver Dollar City tickets re-read ($95 any-day, $79 select-day conflict labelled; price stays to Dec 30), live 8cb87e62. Reviews: integrity FAIL (P2 "lowest price" label) -> PASS_WITH_P3, persona 4.17, design 4.0. Great Wolf Poconos Cyber Monday ($33/person, 4 guests, today only, no stay dates/regular rate): no public change.
- 11-30 10:04Z no release: holds checked (Bellagio 2026 display still news-only; Stratton opening still undated, Nov 20 update; Fifth Ave car-free no 2026 notice). HOLDS dates moved.
- 11-30 09:05Z G16 row 6: Goodman A Christmas Carol re-read; Chicago Christmas card shows "no tickets Nov 23/Nov 30, call", code SENSORY, sensory bags; live 6d966aff. Reviews: integrity PASS_WITH_P3 (c2), persona 4.17 (c2), design 4.0. Henderson WinterFest still 2025 (no card).
