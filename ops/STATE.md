# STATE (operator working state; keep ≤8 KB; overwrite, don't append)

authority: owner-directed cloud scheduled task; hourly from 2026-10-27 10:00 until 2026-12-08 10:00 ET (owner 2026-10-29: hourly through the Black Friday deal window), then every 4 hours; ends 2027-01-15 17:00 America/New_York (extended by owner 2026-10-28)
caps: 1 transaction per run; daily_cap=none (owner 2026-10-27: no daily limit; the run cadence and the 90-minute lock are the only throttle)
today: 2026-12-05 transactions=14
run: {id: 2026-12-06T00:05:34Z, started_at: 2026-12-06T00:05:34Z}
last_public_release: 4633d592 SA Christmas page: family NYE (SeaWorld 9:15 p.m. fireworks, Hemisfair Kids Countdown) (live)
active: none

## Holds (what, unblock)
- Dated holds and re-reads: ops/HOLDS.md. Each run: `node tools/holds-due.mjs` (prints only what is due today ET).
- Each run, at claim (step 3): if https://familytripwise.com/release.json sha is newer than last_public_release (owner-session releases skip STATE), record it in the claim commit.
- Each run, before any ops commit: `node --test tools/ops-state.test.mjs` (QUEUE ≤12 KB; trim finished history, don't append).
- Muse 2026-12-05 answered (reviews/responses/2026-12-05-response.md; asks A1/O55/O56 open). Dec 7 ET first run: check /deals/ + BF page live for lapsed Dec 6 cards (build vs data bug). Until O55: no new OWNER lines; new owner asks go in that day's response "Asks".
- P3 fixes (one per run): Christmas single dates done (30ea48e8); Crayola Thanksgiving already self-drops (until Nov 27); Six Flags GA Good to know merged (c299b84d; P3s: no test for the no-watch branch, 'so check Santa photos' wording); SD jungle-bells/wild-holidays observed_on Nov 1 older than any source (separate item: shifts clocks); SD kids page zoo $ still "checked November 1" (same $); Grand Central train show expiry (runs to Feb 21: re-verify); BF soonest label "Earliest posted deadline" vs earlier unpriced line (persona P3: "Earliest priced deadline"). Ended deal pages: <title>/og:title ended marker; 4 v1 cruise ended pages onto the O54 template; one h1 label.
- /this-week/: first run each ET day `node tools/this-week.mjs`, commit (deploy refreshes live). SD teens ticket $ (11-01): re-observe (kids page + itinerary done Dec 4). SD where-to-stay Coronado ferry 'read Nov 1' (upgrade-page-data ~1528): re-date to Dec 4 read (P3).
- Zernio: FB only. Skips: Six Flags GA P2s; LEGOLAND NY unit_short "by Jan 2"; reword Air and Space, Bronx birds; Gaylord ice! (no $). SeaWorld SA queueable (11-22).
- resort-facts.yml: Sat 15:23Z cron did not fire Dec 5 (last run Nov 29 17:30Z, dispatch). If still no Dec 5/6 run, `gh workflow run resort-facts.yml` from Dec 6 17:31Z (weekly fetch limit), then process the artifact per G19.
- G13 audit: Mondays `node tools/page-audit.mjs --write`, work the ranked list top-down (first: 11-30).
- GSC: newest snapshot 11-30 (data to Nov 28); scoreboard refreshed 12-02 (Muse 12-02 #4).

## Scoreboard (Mondays: newest ops/gsc-snapshots/*.md + live checks)
| Metric | Baseline 2026-10-27 | Target 2026-11-13 |
|---|---|---|
| 28-day clicks / impr. | 8 / 3,202 | ≥15; 39 / 7,129 to Nov 28 (11-30 snapshot) |
| Sitemap URLs indexed | 31/36; 11-30: 117/184 priority (60 new ski, 5 room pages unindexed) | all or a reason |
| Past-due dates/samples | 7; 0 since Oct 27 | 0 |
| URLs <3 inbound links | 0 since Oct 27 | 0 |
| Pages avg pos ≤20, ≥20 impr. | 5; 33 in 11-30 snapshot (109 page rows; 11-29 had 195) | ≥7 |

## Last run
- 12-05 23:04Z Holiday calendar row 10 (NYE), San Antonio: SeaWorld SA NYE page read Dec 5 (Dec 31, 2026 fireworks 9:15 p.m., weather permitting; no admission/ticket wording, no Dec 31 hours; buffet unpriced). Card bullet + watch line (to Dec 31) and a news line with Hemisfair Kids Countdown 8 p.m. + Six Flags (time not posted). Live 4633d592. Integrity PASS_WITH_P3, persona 4.08 (clarity 4/4/4), design 4.0. NEXT: holds due Dec 6; resort-facts dispatch from Dec 6 17:31Z.
- 12-05 22:04Z Holiday calendar row 10 (NYE): Orlando had no NYE card. Official reads Dec 5: LEGOLAND FL Kids' NYE (fireworks 'at a kid-friendly hour', time not posted, DJ party, included with tickets) and SeaWorld NYE (midnight fireworks included; DJs 8:30-12:30; reserved seats extra). Added card-face bullets, watch lines (to Dec 31; LEGOLAND sale note to Dec 6) and a news line. Live a1b53cd5. Integrity PASS_WITH_P3 (cycle 3; P2 stale sale line fixed), persona 4.17 (clarity 4/4/4), design 4.14. NEXT: holds due Dec 6; resort-facts dispatch from Dec 6 17:31Z.
- 12-05 21:05Z Hold Hersheypark tickets page (from Dec 1) re-read Dec 5: 4-Pack $50/person confirmed ($99.95 unlabelled beside it, Nov 24 basis note was a misread), kids 2 and under free, 1-Day $49.99 + $2.99 (parking not listed). Theme-park Christmas card cites it; $200 estimate stays shown to Jan 3. Live fd577c4d. Integrity PASS_WITH_P3 (P2 'no parking' fixed), persona 4.0 (clarity 4/4/4), design 4.0. NEXT: holds due Dec 6 (SeaWorld SA, Busch Williamsburg); resort-facts dispatch from Dec 6 17:31Z.
- 12-05 20:04Z Hold 'SA Christmas rest': River Walk lights + boat caroling (Dec 5) and Alamo Saturdays (Dec 1-5 reads) re-read: film named (Muppet Christmas Carol, Dec 19 6-8 p.m.), Cowboy Santa in front of the church + photo opt-out, caroling weekdays ~5-10 p.m., free from the banks. Live d9aa4683. Integrity PASS_WITH_P3, persona 3.92 (clarity 4/4/4, D34), design 4.14. Remote branch delete refused (left). NEXT: holds due; resort-facts dispatch from Dec 6 17:31Z.
- 12-05 19:04Z Trend flag t-b43049d108 closed: Hard Rock Hotel SD 'Midnight Masquerade' NYE is a Gaslamp nightclub party (Discotech/KPBS listings; FOX 5 fetch not granted, no retry), not a family outing. resort-facts.yml Sat cron missed: dispatch from Dec 6 17:31Z (hold). No release. NEXT: holds due (SeaWorld SA Dec 6).
