# STATE (operator working state; keep ≤8 KB; overwrite, don't append)

authority: owner-directed cloud scheduled task; hourly from 2026-10-27 10:00 until 2026-12-08 10:00 ET (owner 2026-10-29: hourly through the Black Friday deal window), then every 4 hours; ends 2027-01-15 17:00 America/New_York (extended by owner 2026-10-28)
caps: 1 transaction per run; daily_cap=none (owner 2026-10-27: no daily limit; the run cadence and the 90-minute lock are the only throttle)
today: 2026-12-01 transactions=12
run: {id: 2026-12-01T21:05Z, started_at: 2026-12-01T21:05Z}
last_public_release: 44110fff Chicago Christmas page: open/closed Dec 24-25; closed-on-Eve line (Chicago, Orlando) (G16 row 9) (live)
active: none

## Holds (what, unblock)
- Dated holds and re-reads: ops/HOLDS.md. Each run: `node tools/holds-due.mjs` (prints only what is due today ET).
- Each run, at claim (step 3): if https://familytripwise.com/release.json sha is newer than last_public_release (owner-session releases skip STATE), record it in the claim commit.
- Each run, before any ops commit: `node --test tools/ops-state.test.mjs` (QUEUE ≤12 KB; trim finished history, don't append).
- Muse 2026-12-01 answered (reviews/responses/2026-12-01-response.md); owner ask O55 (OWNER 8 KB).
- P3 fixes (one per run): past dates in undated watch text on other pages (SA Alamo "Nov 28 lighting", Chicago Garfield "Thanksgiving (Nov 26)", parks page Hersheypark? "Tree lighting Nov 13", "Nov 20 passholders"; parks page has no dated() yet); Jingle Jets When line still "Nov 27 to Dec 30"; SD jungle-bells/wild-holidays observed_on Nov 1 older than any source (separate item: shifts clocks); SD kids page zoo $ still "checked November 1" (same $); Grand Central train show expiry (runs to Feb 21: re-verify); BF soonest label "Earliest posted deadline" vs earlier unpriced line (persona P3: "Earliest priced deadline"). Ended deal pages: <title>/og:title ended marker; 4 v1 cruise ended pages onto the O54 template; one h1 label.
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
- 12-01 20:04Z released 44110fff (live): Chicago Christmas page answers Dec 24-25 (ZooLights + Holiday Magic closed Dec 24; ZooLights, Holiday Magic, WonderFest, Lightscape closed Dec 25; Christkindl/Long Grove/Bass Pro last day Eve; 5 with no Eve/Day hours). Generator: dec24 "closed" gets its own line (Orlando Frontyard moved); eve_unknown label (Chicago, Orlando). Integrity PASS_WITH_P3 c3, design 3.86/4.0 c2, persona 3.75/3.75 c3 (clarity 4/4/4). Next: row 9 other cities (SD, SA, Boston, LV) or normal trend flags.
- 12-01 19:05Z released e018d88c (live): DC Christmas page answers Dec 24-25 (Ballet Eve 11/4, Folger storytime, Bass Pro last day; Season's Greenings closed Dec 25; 7 unknown; ZooLights no nights). Summary label reworded on NYC/Orlando/DC. Integrity PASS_WITH_P3 c2, design 4.0, persona 3.92 c2 (clarity 4/4/4). Next: Chicago christmas_days.
- 12-01 18:04Z released b3b2fe10 (live): Orlando Christmas page answers Dec 24-25 (Crayola Eve 10-4, Crayola/Frontyard closed Dec 25, Eve last days, 9 in season with no Christmas Day hours). Integrity PASS_WITH_P3 c2, design 4.0, persona 3.92 c2 (clarity 4/4/4). Next: DC/Chicago christmas_days; 5 normal NYC/Orlando/SA trend flags (Macy's windows + AMNH tree already carded).
- 12-01 17:05Z no release: trend flag Universal Epic Universe annual passes (WFTV): official page still "details early December", visits from Jan 4, 2027, no price or public sale date; flag closed, hold Dec 8.
- 12-01 16:04Z released 372dc8a5 (live; O54): ended-deal template merged with main and re-reviewed: 19 ended deal pages (h1 prefix, no badge, plain End date, "What the offer was" folded advice, our end-date note outside the official terms). Integrity PASS_WITH_P3 c3, design 4.1 c2, persona 3.8 c2 (D34; clarity 4/5/5). P3s: one h1 label, double colon, ended <title>/og:title, 4 v1 cruise ended pages, open deals first in "More checks". Remote branch delete failed (left).
