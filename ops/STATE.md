# STATE (operator working state; keep ≤8 KB; overwrite, don't append)

authority: owner-directed cloud scheduled task; hourly from 2026-10-27 10:00 until 2026-12-08 10:00 ET (owner 2026-10-29: hourly through the Black Friday deal window), then every 4 hours; ends 2027-01-15 17:00 America/New_York (extended by owner 2026-10-28)
caps: 1 transaction per run; daily_cap=none (owner 2026-10-27: no daily limit; the run cadence and the 90-minute lock are the only throttle)
today: 2026-12-03 transactions=6
run: {id: 2026-12-03T11:04Z, started_at: 2026-12-03T11:04Z}
last_public_release: e60b590c G16 LEGOLAND FL Bricktacular $59 sale (Orlando Christmas + theme-park pages; live)
active: none

## Holds (what, unblock)
- Dated holds and re-reads: ops/HOLDS.md. Each run: `node tools/holds-due.mjs` (prints only what is due today ET).
- Each run, at claim (step 3): if https://familytripwise.com/release.json sha is newer than last_public_release (owner-session releases skip STATE), record it in the claim commit.
- Each run, before any ops commit: `node --test tools/ops-state.test.mjs` (QUEUE ≤12 KB; trim finished history, don't append).
- Muse 2026-12-03 answered (reviews/responses/2026-12-03-response.md). Until O55: no new OWNER lines; new owner asks go in that day's response "Asks".
- P3 fixes (one per run): untouched past single dates on Christmas pages (convert to dated parts: Lincoln Park 'Dec 21 and 28 not free Mondays', WonderFest 'Dec 24 and 31 holiday hours', Dec 25 'Not listed/Closed Dec 24 and 25', Macy's 'book from Nov 20'; Orlando kids Crayola Thanksgiving); Six Flags GA Good to know now only "no parking price" (merge into Costs extra); SD jungle-bells/wild-holidays observed_on Nov 1 older than any source (separate item: shifts clocks); SD kids page zoo $ still "checked November 1" (same $); Grand Central train show expiry (runs to Feb 21: re-verify); BF soonest label "Earliest posted deadline" vs earlier unpriced line (persona P3: "Earliest priced deadline"). Ended deal pages: <title>/og:title ended marker; 4 v1 cruise ended pages onto the O54 template; one h1 label.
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
- 12-03 10:04Z G16 LEGOLAND FL Bricktacular re-read Dec 3: $59 each online (sale to Dec 6, gate $129) ≈ $236 for 4 on Orlando Christmas + theme-park pages (hides Dec 7); drone dates now Dec 5-6, 12-13, 19-30. Live e60b590c. Integrity PASS_WITH_P3 (c2), persona 3.92 (clarity 4/4/4), design 4.0. NYBG 2026 pages client_error (no retry; hold Dec 10). NEXT: RC flag (Dec 5), holds due.
- 12-03 09:04Z merged dfaf9642 (main; no site/ diff today, no deploy): SA 'Holidays at The Rock' free-movie line drops each title after its date (Dec 21/22/24, gone Dec 27). Integrity PASS_WITH_P3 (c2), persona 3.83 (clarity 4/4/4), design 4.0. Verify live Dec 21. NEXT: RC flag (Dec 5), holds due, next P3 (Lincoln Park Dec 21/28).
- 12-03 08:04Z merged 135a2c5b (main; no site/ diff today so no deploy): Chicago Lightscape kid line steps down to 'Family Night with Santa: Wed Dec 16' Dec 10-16, drops Dec 17 (daily deploy re-renders). Integrity PASS_WITH_P3, persona 3.92 (clarity 4/4/4), design 4.0. Verify live Dec 10. NEXT: RC flag (Dec 5), holds due, next P3 (Rock movies Dec 20-26).
- 12-03 07:04Z Muse 12-03 answered (no release): LEGOLAND NY Dec 2 card verified gone live; Vail cover drop routed to snowcam (DR3); Macy's parade recap trend flag closed (past event). NEXT: RC flag (Dec 5), holds due (31), P3 dated parts (Lightscape Dec 9/16).
- 12-03 06:05Z G09w NCL flag: promotion terms read Dec 3; Black Friday page unpriced card: 50% off all cruises booked Dec 2-27 (fare basis unstated), kids 3rd/4th free select sailings, onboard credit $50-$750 Balcony+ to Dec 7; free service charges ended Dec 1. Live ea541322. Integrity PASS_WITH_P3, persona 3.75 (clarity 4/4/4, D34), design 3.86. Universal Epic AP trend flag closed (annual-pass news since Nov 19, no trip item). NEXT: Macy's parade trend flag, RC flag (Dec 5), holds due.
- 12-03 05:05Z G09w SWO Holiday Sale: Tickets page read Dec 3; Fun Card check re-listed ($104.99; 2 visits ≈$560 vs ≈$420, save ≈$140, 25%; may end Dec 6, file-name hint), theme-park Christmas SeaWorld $69.99. Live cd41296f. Integrity PASS_WITH_P3, persona 4.07 (c3), design 4.0. Chip/OG now "May end <d> · no end date posted" when saver_flag set.
