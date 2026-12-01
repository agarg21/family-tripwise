# STATE (operator working state; keep ≤8 KB; overwrite, don't append)

authority: owner-directed cloud scheduled task; hourly from 2026-10-27 10:00 until 2026-12-08 10:00 ET (owner 2026-10-29: hourly through the Black Friday deal window), then every 4 hours; ends 2027-01-15 17:00 America/New_York (extended by owner 2026-10-28)
caps: 1 transaction per run; daily_cap=none (owner 2026-10-27: no daily limit; the run cadence and the 90-minute lock are the only throttle)
today: 2026-11-30 transactions=11
run: {id: 2026-12-01T01:04Z, started_at: 2026-12-01T01:04Z}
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
- G13 audit: Mondays `node tools/page-audit.mjs --write`, work the ranked list top-down (first: 11-30).
- GSC: newest snapshot 11-29 (data to Nov 27); scoreboard refreshed 11-30.

## Scoreboard (Mondays: newest ops/gsc-snapshots/*.md + live checks)
| Metric | Baseline 2026-10-27 | Target 2026-11-13 |
|---|---|---|
| 28-day clicks / impr. | 8 / 3,202 | ≥15; 34 / 6,381 to Nov 27 (11-29 snapshot) |
| Sitemap URLs indexed | 31/36; 11-27: 117/124 priority | all or a reason |
| Past-due dates/samples | 7; 0 since Oct 27 | 0 |
| URLs <3 inbound links | 0 since Oct 27 | 0 |
| Pages avg pos ≤20, ≥20 impr. | 5; 48 in 11-29 snapshot (195 pages) | ≥7 |

## Last run
- 12-01 00:05Z G13 step 1 (no public page change): tools/page-audit.mjs ranks 167 sitemap pages by code score x GSC impressions; first list ops/page-quality/2026-11-30-audit.md (NYC hotels first: July facts, long top paragraphs). Integrity c2 PASS_WITH_P3. Main 0b10e37b. 2 normal trend flags (Chicago ZooLights, SA Fiesta 2027) left for next run.
- 11-30 22:04Z no release: FusionFest trend flag closed (Orlando Weekly photos of a past Loch Haven Park festival; annual, nothing to plan until next year). Monday scoreboard refreshed from the 11-29 GSC snapshot.
- 11-30 21:04Z no release: Bellagio 2026 display still news-only (LVCVA release read is 2024); hold Dec 7. Other items gated (O54) or due Dec 1.
- 11-30 20:04Z no release: 3 trend flags closed (Battery Park City kids' fence art: construction fence, children are the subject; CBS holiday-travel news; OCLS Colson Whitehead + library events: local programming, no trip item). No deal flags; calendar rows 9/11 watch from Dec 1.
- 11-30 19:06Z G16 NYC Christmas: Lightscape ($88-$144 for 4, fees incl.) and Bryant Park rink (4 rentals $75-$258, plus tax) re-read Nov 30, prices unchanged, now show to Dec 30; Lightscape adds strollers allowed, 45-75 min, entry window. NYBG 2026 show $ still unposted (admission page fetch not granted): its Nov 3 $ hides Dec 3. Live 4a3e3b1f. Integrity c2 PASS_WITH_P3, persona 4.08, design 3.86.
