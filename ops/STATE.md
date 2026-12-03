# STATE (operator working state; keep ≤8 KB; overwrite, don't append)

authority: owner-directed cloud scheduled task; hourly from 2026-10-27 10:00 until 2026-12-08 10:00 ET (owner 2026-10-29: hourly through the Black Friday deal window), then every 4 hours; ends 2027-01-15 17:00 America/New_York (extended by owner 2026-10-28)
caps: 1 transaction per run; daily_cap=none (owner 2026-10-27: no daily limit; the run cadence and the 90-minute lock are the only throttle)
today: 2026-12-03 transactions=2
run: {id: 2026-12-03T07:04:30Z, started_at: 2026-12-03T07:04:30Z}
last_public_release: ea541322 G09w NCL Dec sale card on Black Friday page (live; cd41296f before)
active: none

## Holds (what, unblock)
- Dated holds and re-reads: ops/HOLDS.md. Each run: `node tools/holds-due.mjs` (prints only what is due today ET).
- Each run, at claim (step 3): if https://familytripwise.com/release.json sha is newer than last_public_release (owner-session releases skip STATE), record it in the claim commit.
- Each run, before any ops commit: `node --test tools/ops-state.test.mjs` (QUEUE ≤12 KB; trim finished history, don't append).
- Muse 2026-12-02 answered (reviews/responses/2026-12-02-response.md); owner ask O55 (OWNER 8 KB).
- P3 fixes (one per run): untouched past single dates on Christmas pages (convert to dated parts: Lightscape Family Nights Dec 9/16, Rock movies Dec 20-26, Lincoln Park 'Dec 21 and 28 not free Mondays', WonderFest 'Dec 24 and 31 holiday hours', Dec 25 'Not listed/Closed Dec 24 and 25', Macy's 'book from Nov 20'; Orlando kids Crayola Thanksgiving); Six Flags GA Good to know now only "no parking price" (merge into Costs extra); SD jungle-bells/wild-holidays observed_on Nov 1 older than any source (separate item: shifts clocks); SD kids page zoo $ still "checked November 1" (same $); Grand Central train show expiry (runs to Feb 21: re-verify); BF soonest label "Earliest posted deadline" vs earlier unpriced line (persona P3: "Earliest priced deadline"). Ended deal pages: <title>/og:title ended marker; 4 v1 cruise ended pages onto the O54 template; one h1 label.
- /this-week/: first run each ET day `node tools/this-week.mjs`, commit (deploy refreshes live). SD kids/teens ticket $ (11-01): re-observe after Dec 1.
- Zernio: FB only. Skips: Six Flags GA P2s; LEGOLAND NY unit_short "by Jan 2"; reword Air and Space, Bronx birds; Gaylord ice! (no $). SeaWorld SA queueable (11-22).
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
- 12-03 06:05Z G09w NCL flag: promotion terms read Dec 3; Black Friday page unpriced card: 50% off all cruises booked Dec 2-27 (fare basis unstated), kids 3rd/4th free select sailings, onboard credit $50-$750 Balcony+ to Dec 7; free service charges ended Dec 1. Live ea541322. Integrity PASS_WITH_P3, persona 3.75 (clarity 4/4/4, D34), design 3.86. Universal Epic AP trend flag closed (annual-pass news since Nov 19, no trip item). NEXT: Macy's parade trend flag, RC flag (Dec 5), holds due.
- 12-03 05:05Z G09w SWO Holiday Sale: Tickets page read Dec 3; Fun Card check re-listed ($104.99; 2 visits ≈$560 vs ≈$420, save ≈$140, 25%; may end Dec 6, file-name hint), theme-park Christmas SeaWorld $69.99. Live cd41296f. Integrity PASS_WITH_P3, persona 4.07 (c3), design 4.0. Chip/OG now "May end <d> · no end date posted" when saver_flag set.
- 12-03 04:06Z released dbbf5c63 (live): P3 dated parts: Chicago Metra Holiday Train (When/table/answer/kid lines step down Dec 5→19; 'on sale from Nov 16' dropped) + Orlando LEGOLAND FL drone show dates (Good to know + visible bullet). Integrity PASS_WITH_P3, persona 4.33 (clarity 5/5/5), design 4.14. NEXT: deal flags SWO tickets + NCL (from Dec 3 ET), RC (Dec 5); else next P3 (Lightscape Dec 9/16) / holds due.
- 12-03 03:04Z no release (decision): trend flag t-cbe09e379e KPBS SD weekend arts picks closed (adult arts list: pottery, Mahler, chili, evening Kitschmas pageant; no stated family event; KPBS fetch not granted, no retry). NEXT: deal flags SWO tickets + NCL (from Dec 3 ET), RC (Dec 5); else holds due / G16 calendar.
- 12-03 02:04Z no release (decision): calendar row 8 Manhattan menorah re-search: no organizer page (JTA Dec 2 + NYC Tourism Dec 4-11 "at sundown", already in the Brooklyn card watch line); closed, no card. NEXT: deal flags SWO tickets + NCL (from Dec 3 ET), RC (Dec 5); else holds due / G16 calendar.
- 12-03 01:04Z released ccce6ad4 (live): trend flag t-a490b62b1d: DC Christmas page news line (until Dec 3) for Thu Dec 3 tree-lighting road closures (some streets near the Ellipse 1-8 p.m., more from 5; no parking on nearby blocks 9:30-8; MPD advisory read Dec 2, added to tree card sources). Integrity PASS_WITH_P3 (wording P3s applied), persona 4.08 (clarity 4/4/4), design 4.0. NEXT: deal flags SWO tickets + NCL (from Dec 3 ET), RC (Dec 5); else holds due / G16 calendar.
