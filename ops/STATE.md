# STATE (operator working state; keep ≤8 KB; overwrite, don't append)

authority: owner-directed cloud scheduled task; hourly from 2026-10-27 10:00 until 2026-12-08 10:00 ET (owner 2026-10-29: hourly through the Black Friday deal window), then every 4 hours; ends 2027-01-15 17:00 America/New_York (extended by owner 2026-10-28)
caps: 1 transaction per run; daily_cap=none (owner 2026-10-27: no daily limit; the run cadence and the 90-minute lock are the only throttle)
today: 2026-11-30 transactions=10
run: {id: 2026-11-30T22:04Z, started_at: 2026-11-30T22:04Z}
last_public_release: c5e4898a owner session: resort-reported snow/open status on ski pages (operator: 4a3e3b1f NYC Lightscape + Bryant Park rink)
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
- 11-30 21:04Z no release: Bellagio 2026 display still news-only (LVCVA release read is 2024); hold Dec 7. Other items gated (O54) or due Dec 1.
- 11-30 20:04Z no release: 3 trend flags closed (Battery Park City kids' fence art: construction fence, children are the subject; CBS holiday-travel news; OCLS Colson Whitehead + library events: local programming, no trip item). No deal flags; calendar rows 9/11 watch from Dec 1.
- 11-30 19:06Z G16 NYC Christmas: Lightscape ($88-$144 for 4, fees incl.) and Bryant Park rink (4 rentals $75-$258, plus tax) re-read Nov 30, prices unchanged, now show to Dec 30; Lightscape adds strollers allowed, 45-75 min, entry window. NYBG 2026 show $ still unposted (admission page fetch not granted): its Nov 3 $ hides Dec 3. Live 4a3e3b1f. Integrity c2 PASS_WITH_P3, persona 4.08, design 3.86.
- 11-30 18:04Z G16 trend flag: NYC Times Square Wishing Wall card (free, Dec 1-29, 11-8, closed Dec 25; official page read 11-30) + news line to Dec 7, live a605a3f8. Integrity c2 PASS_WITH_P3, persona 4.17, design 4.14. No trend or deal flags left.
- 11-30 17:05Z no release: G16 row 10 NYE DC/Orlando: NCM Countdown to Noon page is 2025; OSC no 2026 NYE (Dinos In Lights Dec 1-31 lead; event page fetch not granted). 3 trend flags closed (2 non-family NYC news, Titusville parade outside Orlando area). Holds Dec 7.
- 11-30 16:04Z no release: 4 trend flags closed. Orlando Mommy Poppins December list: fetch not granted (no retry; Chicago same 11-30); Gen Z jobs + PAWS pet-food drive not family travel. Gracie Mansion: no 2026 holiday page (hold Dec 7).
