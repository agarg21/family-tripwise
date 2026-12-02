# STATE (operator working state; keep ≤8 KB; overwrite, don't append)

authority: owner-directed cloud scheduled task; hourly from 2026-10-27 10:00 until 2026-12-08 10:00 ET (owner 2026-10-29: hourly through the Black Friday deal window), then every 4 hours; ends 2027-01-15 17:00 America/New_York (extended by owner 2026-10-28)
caps: 1 transaction per run; daily_cap=none (owner 2026-10-27: no daily limit; the run cadence and the 90-minute lock are the only throttle)
today: 2026-12-01 transactions=19
run: {id: 2026-12-02T04:04:08Z, started_at: 2026-12-02T04:04:08Z}
last_public_release: d8ab1e9a DC Christmas: Step Afrika! holiday show card (unpriced), Enchant free-kid dates step daily (live)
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
- 12-02 03:04Z released d8ab1e9a (live): trend flag DC Step Afrika!: unpriced card from stepafrika.org (Dec 4-23, gaps, earliest 1 p.m./noon shows, Santa Dec 12), news to Dec 8; Enchant news/card lines drop past dates daily (`from`). 5 flags closed no-fetch. Integrity PASS_WITH_P3 c2, persona 4.08 c2, design 4.0 c1. Next: normal trend flags (9) or SD row 9.
- 12-02 02:04Z released 279fa848 (live): trend flag AMNH origami tree: museum list shows it to Jan 20 (year misprinted "2026"), included with any admission; NYC Christmas card kept to Jan 20 (was dropping Dec 20), $118 for 4 re-read Dec 1, news line to Dec 8. Theme/hall claims (Secret NYC) unverified, not used. Integrity PASS_WITH_P3 c2, persona 4.0 c2, design 3.86 c1. Next: normal trend flags (15) or SD row 9.
- 12-02 01:05Z released 996c299a (live): Boston Christmas page answers Dec 24-25: Eve Pops Kids' Matinee 11 a.m. (last), Stone Zoo ZooLights usual 4-9:30 (no Eve change; no year on zoo page; re-read 12-01); Dec 25 nothing confirmed open, ZooLights closed; Nutcracker check first (schedule image-only, re-read 12-01). Generator opt-in say_none_open. Integrity PASS_WITH_P3 c2, design 4.0 c1, persona 3.67 c2 (clarity 4/4/4). Next: SD row 9 (needs re-reads) or normal trend flags (16).
- 12-02 00:05Z released a838262b (live): SA Christmas page answers Dec 24-25 from recorded facts: zoo Santa to 5 p.m. Eve, zoo open by day Dec 25 (Locals Day, Nov 9 read), Rock rink closes 7 p.m. Eve / daily 11-10 Dec 25 (no closure listed); Grinch + Bass Pro Santa last day Eve; 5 unknown (Hemisfair skipped). Generator: 2+ open Dec 25 one per line; unknown_short in collapsed list. Integrity PASS c2, design 4.0 c1, persona 3.83 c2 (clarity 4/4/4). Next: Boston row 9 (SD needs re-reads) or normal trend flags (16).
- 12-01 23:04Z released ea0330c7 (live): LV Christmas page answers Dec 24-25 from recorded facts (Ethel M Eve to 8 p.m., closed Dec 25; Magical Forest Eve on schedule, Dec 25 not on date list; Summerlin/Bass Pro Santa last day; 4 "might be open, check first"). Generator: opt-in unknown_inline + unknown_short. Integrity PASS_WITH_P3 c3, design 4.0 c1, persona 3.83 c3 (clarity 5/4/4). Next: SA (Rock, Zoo Lights Eve facts) or Boston; SD has one Dec 24 fact (needs re-reads); normal trend flags (15).
