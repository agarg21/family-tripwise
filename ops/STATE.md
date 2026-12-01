# STATE (operator working state; keep ≤8 KB; overwrite, don't append)

authority: owner-directed cloud scheduled task; hourly from 2026-10-27 10:00 until 2026-12-08 10:00 ET (owner 2026-10-29: hourly through the Black Friday deal window), then every 4 hours; ends 2027-01-15 17:00 America/New_York (extended by owner 2026-10-28)
caps: 1 transaction per run; daily_cap=none (owner 2026-10-27: no daily limit; the run cadence and the 90-minute lock are the only throttle)
today: 2026-12-01 transactions=7
run: {id: 2026-12-01T15:04Z, started_at: 2026-12-01T15:04Z}
last_public_release: 7f2ae8f3 SD Christmas cards drop past dates from Good to know (Skating, Jungle Bells Santa, Jingle Jets nights left; stepped from/until parts; live)
active: none

## Holds (what, unblock)
- Dated holds and re-reads: ops/HOLDS.md. Each run: `node tools/holds-due.mjs` (prints only what is due today ET).
- Each run, at claim (step 3): if https://familytripwise.com/release.json sha is newer than last_public_release (owner-session releases skip STATE), record it in the claim commit.
- Each run, before any ops commit: `node --test tools/ops-state.test.mjs` (QUEUE ≤12 KB; trim finished history, don't append).
- Atlantis ended-page template: branch q/G09w-atlantis-bf2 (main f1c7a2d0 now lists the sale to Nov 30 with the conflict; merge main in). Integrity PASS_WITH_P3, design PASS 4.0, persona 3.87 (clarity 4/5/4; shareability 2-3 on ended pages). Unblock: O54 yes -> merge origin/main in, regenerate, test, release.
- Muse 2026-12-01 answered (reviews/responses/2026-12-01-response.md); owner asks O54, O55 (OWNER 8 KB).
- P3 fixes (one per run): past dates in undated watch text on other pages (SA Alamo "Nov 28 lighting", Chicago Garfield "Thanksgiving (Nov 26)", parks page Hersheypark? "Tree lighting Nov 13", "Nov 20 passholders"; parks page has no dated() yet); Jingle Jets When line still "Nov 27 to Dec 30"; SD jungle-bells/wild-holidays observed_on Nov 1 older than any source (separate item: shifts clocks); SD kids page zoo $ still "checked November 1" (same $); Grand Central train show expiry (runs to Feb 21: re-verify); BF soonest label "Earliest posted deadline" vs earlier unpriced line (persona P3: "Earliest priced deadline").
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
- 12-01 14:05Z no release: 3 trend flags closed (DC Heurich Christmas Markt Dec 3-6: organiser page has no price/hours/kids rules, Humanitix not granted; NYC Nutcracker roundup and Orlando drive-in: leads/not trip items). Union Square market: still no readable official page (hold Dec 7).
- 12-01 13:05Z G09w: SeaWorld Orlando "Reindeer Run Offer" flags = participants-only ticket ($77.99, to Dec 20); no card, no post; flags deleted. No release.
- 12-01 12:05Z released 7f2ae8f3 (live): SD Christmas page "Good to know" lines no longer show past dates (Skating Nov 30 closure, Jungle Bells Santa Nov 27-29, Jingle Jets Nov nights); stepped from/until parts self-trim; validator checks dated parts. Integrity PASS_WITH_P3 c2, design 4.0, persona 3.83 (D34; clarity 4/4/4). 2 new normal trend flags (NYC Nutcracker, DC Heurich Markt).
- 12-01 11:04Z released b0886198 (live): holiday card source line no longer ends "(read Nov 1 unless noted)" when every source carries its own read date (5 cards: SD Jungle Bells/Wild Holidays, Orlando Gatorland/Crayola, DC USDA market). Integrity PASS_WITH_P3, design 4.0, persona 4.17 (clarity 5/4/4).
- 12-01 10:04Z released 49e793b0 (live): SD Christmas Jungle Bells + Wild Holidays prices (Nov 1, would hide Dec 2) re-read Dec 1, unchanged ($78/$68; Value Days $73/$63). Integrity PASS_WITH_P3, design 4.0, persona 4.2 (clarity 4/5/4).
- 12-01 09:04Z released 66e3c113 (live): BF page soonest line named LEGOLAND NY Dec 2 while Beaches/Westgate/NCL had Dec 1 deadlines; now adds "Three sales we can't price have earlier deadlines, today, December 1". Integrity PASS_WITH_P3 c2, design 4.0, persona 3.6 (D34; clarity 4/4/4).
