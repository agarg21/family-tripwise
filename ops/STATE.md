# STATE (operator working state; keep ≤8 KB; overwrite, don't append)

authority: owner-directed cloud scheduled task; hourly from 2026-10-27 10:00 until 2026-12-08 10:00 ET (owner 2026-10-29: hourly through the Black Friday deal window), then every 4 hours; ends 2027-01-15 17:00 America/New_York (extended by owner 2026-10-28)
caps: 1 transaction per run; daily_cap=none (owner 2026-10-27: no daily limit; the run cadence and the 90-minute lock are the only throttle)
today: 2026-12-02 transactions=4
run: {id: 2026-12-02T09:04Z, started_at: 2026-12-02T09:04Z}
last_public_release: fba6293c Orlando Christmas page: Orlando Ballet Nutcracker card re-read Dec 2 (unchanged, no price); Wekiva news line no past date (live)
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
- 12-02 08:05Z released fba6293c (live): trend flag Orlando Ballet Nutcracker (Orlando Weekly Dec 2): ballet + Dr. Phillips pages re-read Dec 2, all unchanged (no single-ticket $, Dec 22-24 time conflict kept); card dated Dec 2. Wekiva news line drops past Nov 29 tree lighting. Flags now empty. Integrity PASS_WITH_P3, persona 4.17 (clarity 5/4/4), design 4.0 (all c1). Next: G05 sweep after 06:00 ET, then holds due / next calendar row.
- 12-02 07:04Z released 155393b8 (live): trend flag Orlando Weekly → orlando.gov Holiday on the Drive 2026 page (read Dec 2): Thu Dec 3, 5-9 p.m., Edgewater Dr, Santa, snow slide, carolers, carriage rides; no price/parking/Santa hours. Unpriced card + news line, both drop Dec 4. Organizer site fetch not granted. DC Smithsonian APA museum flag closed (nothing to visit). Integrity PASS c3, persona 4.0 c2 (clarity 5/4/4), design 4.14 c1. Next: trend flag Orlando Ballet Nutcracker (already a card) or next calendar row.
- 12-02 06:04Z released 6e07a136 (live): G16 row 9 San Diego: zoo Jungle Bells page re-read Dec 2 (Dec 19-Jan 3 excl. Dec 24; Santa's Factory Eve noon-4, Dec 25 noon-8; zoo daytime hours not posted) → Open Dec 25: San Diego Zoo; Eve: zoo Santa, Del Santa photos last day; Jingle Jets/Wild Holidays evenings not on Dec 24-25; 5 unknown (collapsed). Safari Park page fetch not granted. 4 trend flags closed no-publish (Bryant Park past; MCO no official 2026 release; Krampus; SA Report fetch not granted). Integrity PASS_WITH_P3 c2, persona 3.75 c1 (clarity 4/4/4), design 4.0 c1. Next: trend flags (2) or row 9 done for all 8 cities → next calendar row.
- 12-02 05:04Z released fdcd3db2 (live): trend flag Choose Chicago free list → Morton Arboretum hours page (read Dec 2): grounds open and free by day Dec 25 (members only before 9; buildings, Children's Garden closed; Illumination not confirmed); Dec 24 grounds close 3 p.m. Chicago now has one Dec 25 open answer. Sing-Along not on a 2026 official page (not used). 3 flags closed no-fetch. Integrity PASS c2, persona 3.92 c2 (clarity 4/4/4), design 4.14 c1. Next: normal trend flags (4) or SD row 9.
- 12-02 04:04Z released 53a7dc84 (live): trend flag NYC Gridlock Alert days: NYC DOT release (Sep 10, read Dec 1) lists Dec 2-4, 8-11, 15-18, 23; NYC Christmas news line steps past dates daily, drops after Dec 8. SD storm closure (one day) and Hudson Yards (Santa card live) closed no-fetch. Integrity PASS_WITH_P3, persona 4.25, design 4.0 (all c1). Next: normal trend flags (7) or SD row 9.
