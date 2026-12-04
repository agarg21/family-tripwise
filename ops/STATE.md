# STATE (operator working state; keep ≤8 KB; overwrite, don't append)

authority: owner-directed cloud scheduled task; hourly from 2026-10-27 10:00 until 2026-12-08 10:00 ET (owner 2026-10-29: hourly through the Black Friday deal window), then every 4 hours; ends 2027-01-15 17:00 America/New_York (extended by owner 2026-10-28)
caps: 1 transaction per run; daily_cap=none (owner 2026-10-27: no daily limit; the run cadence and the 90-minute lock are the only throttle)
today: 2026-12-04 transactions=2
run: {id: 2026-12-04T07:04:59Z, started_at: 2026-12-04T07:04:59Z}
last_public_release: 444b0dbb Mt Bachelor opening as target date (live)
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
- 12-04 06:04Z G19: Mt Bachelor 'Is it open?' now neutral 'Target opening day' (hours page quote read Nov 29 via resort-research, conditions permitting; was green 'Opening day', read Nov 17); clears seo-qa Dec 5 expired-notice fail. Live 444b0dbb. Integrity PASS_WITH_P3, persona 3.92 (clarity 4/4/4), design 4.0. NEXT: RC flag Dec 5, holds due.
- 12-04 05:04Z G16 trend flag t-56ab3fd280: OB Holiday Parade verified on organizer (OB Community Foundation) + OB MainStreet pages Dec 4: Sat Dec 5, tree 5 p.m., parade 5:05, Newport Ave, no ticket listed; card + New this season line on SD Christmas page, /this-week/ item (expires Dec 5). Also fixed Boston's empty 'Free:' answer bullet (date rollover). Live 43e693e2. Integrity PASS (cycle 2, P2 free:false markup fixed), persona 4.2 (clarity 4/5/4), design 4.3. Daily this-week refresh included. NEXT: Mt Bachelor notice ends Dec 4 (seo-qa 7-day warn), RC flag Dec 5, holds due.
- 12-04 04:03Z G16 hold: SD itinerary zoo hours re-read Dec 3 (plan-your-visit: 9-5 shown Dec 2-17; was 'only through Nov 25'); zoo ticket row moved to the Dec 1 re-read (unchanged $), cost card 'zoo Dec 1'. Live 2a650e36. Integrity PASS_WITH_P3, persona 4.08 (clarity 4/5/4), design 4.14. NEXT: trend flag t-56ab3fd280 (OB crooked tree parade, SD), RC flag Dec 5, holds due.
- 12-04 03:04Z G16 trend flag: Animal Kingdom holiday (WESH): article fetch not granted; Disney AK + events-tours pages (Dec 4) show no holiday experiences or extra hours; not verifiable, no public change; flag closed, hold Dec 10. NEXT: RC flag Dec 5, holds due.
- 12-04 02:05Z G16: DC National Christmas Tree card: table 'when' drops 'lighting Dec 3 (lottery)', Good to know now 'open before visits start Dec 5', start_on Dec 5 (HOLDS 'lighting text: edit Dec 4'). Live 65238fc6. Integrity PASS_WITH_P3, persona 4.0 (clarity 4/4/4), design 4.0. NYC Wreath Interpretations flag: 2026 event page client_error (no retry), held to Dec 11. NEXT: Animal Kingdom trend flag, RC flag Dec 5, holds due.
