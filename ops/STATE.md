# STATE (operator working state; keep ≤8 KB; overwrite, don't append)

authority: owner-directed cloud scheduled task; hourly from 2026-10-27 10:00 until 2026-12-08 10:00 ET (owner 2026-10-29: hourly through the Black Friday deal window), then every 4 hours; ends 2027-01-15 17:00 America/New_York (extended by owner 2026-10-28)
caps: 1 transaction per run; daily_cap=none (owner 2026-10-27: no daily limit; the run cadence and the 90-minute lock are the only throttle)
today: 2026-11-30 transactions=1
run: {id: 2026-11-30T06:05:04Z, started_at: 2026-11-30T06:05:04Z}
last_public_release: 4c331b91 Merge ski-tiles (owner session; release.json 11-30 06:0xZ)
active: none

## Holds (what, unblock)
- Dated holds and re-reads: ops/HOLDS.md. Each run: `node tools/holds-due.mjs` (prints only what is due today ET).
- Each run, at claim (step 3): if https://familytripwise.com/release.json sha is newer than last_public_release (owner-session releases skip STATE), record it in the claim commit.
- Each run, before any ops commit: `node --test tools/ops-state.test.mjs` (QUEUE ≤12 KB; trim finished history, don't append).
- Atlantis ended + ended-page template: branch q/G09w-atlantis-bf2 (supersedes q/G09w-atlantis-bf; official read 11-30: book by Nov 29). Integrity PASS_WITH_P3, design PASS 4.0, persona 3.87 (clarity 4/5/4; shareability 2-3 on ended pages). Unblock: O54 yes -> merge origin/main in, regenerate, test, release.
- Muse 2026-11-30 review: unanswered (arrived 11-30 ~06Z); next run answers it.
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
- 11-30 05:04Z G09w Atlantis: official read 11-30 confirms "Book now through November 29" (Cove line still Dec 8); live page still says Dec 8. Fix + ended-page template (Ended: h1, no badge, what's-on-now link, 9-word note) on branch q/G09w-atlantis-bf2; persona 3.87 < 4 after 3 cycles, not merged (O54).
- Delivered 228bdfc0: LEGOLAND CA/FL BF tests failed from Nov 30 (sale left the BF page), blocking every deploy; now date-aware. this-week refreshed. Trend flags (3 MP roundups) untouched.
