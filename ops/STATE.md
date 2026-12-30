# STATE (operator working state; keep ≤8 KB; overwrite, don't append)

authority: owner-directed cloud scheduled task; hourly (owner 2026-12-09: keep hourly); no end date (owner 2026-12-27: "We will keep running")
caps: transactions back to back for up to ~45 min per run (owner D76, 12-27); daily_cap=none (owner 2026-10-27: no daily limit; the run cadence and the 90-minute lock are the only throttle)
today: 2026-12-30 transactions=18
run: {id: 2026-12-30T19:04:21Z, started_at: 2026-12-30T19:04:21Z}
last_public_release: 9959a983 12-30 18Z SeaWorld Orlando Fun Card re-opened (Dec 28 read; /deals/, home, Black Friday page); before: 73b42d79 ski R8
active: none

## Holds (what, unblock)
- GA: ga-snapshot.yml daily 11:40Z writes ops/ga-snapshots/<ET date>.md (totals only; first 12-26: Dec 25, 29 sessions). P3s: ops/runs (12-26 16Z).
- Dated holds and re-reads: ops/HOLDS.md. Each run: `node tools/holds-due.mjs` (prints only what is due today ET).
- At claim: if live release.json sha is newer than last_public_release with a site/ diff, record it in the claim commit (ops-only deploys don't count).
- Each run: read the Open list in ops/data-requests.md for pages-side lines.
- Each run, before any ops commit: `node --test tools/ops-state.test.mjs` (QUEUE ≤12 KB; trim finished history, don't append).
- ROLLOVER: Dec 28 block cleared 12-18 (b2415cbe, rehearsed clean): once the Six Flags offers end Dec 27 the Black Friday page shows the Disneyland resident ticket, marked "on sale since December 1" (`later_offers` in black-friday.json), until Jan 15. From Jan 16 the page has no $ again: needs A5 (`past_season.recap_approved`, persona 3.40 vs 3.5; reviews/responses/2026-12-15) or another priced deal. If Disney ends the ticket sooner, the block returns that day. Jan 15 red: HOLDS Jan 4 G18 line. Mondays: `node tools/rollover-rehearsal.mjs 3 7 14`.
- Muse 12-11..12-29 answered (reviews/responses/). Open asks (A7, A8 done D91; O56 no): A10 OWNER one-in-one-out (owner session); A9 Carnival-only finding (owner session); A5 (by Jan 16); A3, A4, A6 (O55 closed 12-27: OWNER stays 6 KB, owner session slims it). Unindexed list: rebuild from the newest snapshot (gsc.priority_inspection.urls, indexed false), never carry it here. Size rule: holds-due prints headroom; under 10% left → trim to ~85% in that run's ops commit (OWNER is the owner session's; while it is full, owner asks go in that day's response "Asks").
- P3 fixes (one per run): list in ops/runs/2026-12.md (12-25 16Z).
- G05 sweep done Dec 30 (184a187f): Dec 31 posts = Government Canyon, Anacostia (last day Jan 1), Untermyer; Gantry skipped (event page still Jan 1, 2026). Next sweep Dec 31 after 06:00 ET (Jan 1 posts). Dec 22 Sunset Walk posts: owner Ask in reviews/responses/2026-12-26 (no edit until yes). seo-qa: Windham tubing "open Dec 26" and Killington "Dec 28" (backup lines already switch). First run each ET day `node tools/this-week.mjs`, commit (deploy refreshes live). SD teens ticket $ (11-01): re-observe (kids page + itinerary done Dec 4).
- Zernio: FB only. Skips: LEGOLAND NY unit_short "by Jan 2"; reword Air and Space, Bronx birds; Gaylord ice! (no $). SeaWorld SA queueable (11-22).
- resort-facts.yml: Dec 26 artifact processed (44ed5633); next cron Sat Jan 2. All 30 hand price lists re-read Dec 26-27 (list: ops/runs 12-28 01Z); they hide Jan 26. Killington 'remains closed' is a site-wide alert, not tubing.
- G13 audit: Mondays `node tools/page-audit.mjs --write`; Dec 21 audit written (ops/page-quality/2026-12-21-audit.md): ranks 1-2, 4-6, 10 done (ops/runs; Chicago July 23 review themes need a re-sample run); rank 3 DC rooms HELD q/G13-dc-rooms (4be99c91; design 3.86 FAIL on imagery: shared rooms-template photo needs a 7-page batch approval; details ops/runs 12-26 16Z). Open re-reads: ops/runs/2026-12.md (12-25 16Z). SA July 2026 review themes still to re-sample (QUEUE G18). Shared q18-basis long line on 5 city stay pages: batch needs approval.
- GSC: newest snapshot 12-30 (collected 17:42Z, data to Dec 28: 48 clicks / 14,003 impr., pos 34.85; 190/217 priority indexed, 0 unknown; sitemap read Dec 28: 160); scoreboard refreshed 12-28 08Z (Monday). A run whose claim sees a newer snapshot updates this pointer and the scoreboard in its ops commit.
- Dated QA checks use the Eastern day. Rehearsed clean to Dec 26 (4f721197). Jan 14-15 red: January hotel samples and the PV example stay expire (HOLDS Jan 4/Jan 8), and one page loses a quality check.

- D80 past-deals list: condition met 12-30 (SeaWorld Orlando Fun Card open, 9959a983). NEXT: q/D80-past-deals (60e4a362; integrity PASS_WITH_P3, design 4.14, persona 3.93 on the SoCal-only top): merge main, regenerate, re-run persona only (needs 4.0).

## Scoreboard (Mondays: newest ops/gsc-snapshots/*.md + live checks)
| Metric | Baseline 2026-10-27 | Target 2026-11-13 |
|---|---|---|
| 28-day clicks / impr. | 8 / 3,202 | ≥15; 48 / 14,003 to Dec 28 (12-30 snapshot) |
| Sitemap URLs indexed | 31/36; 12-30: 190/217 priority | all or a reason |
| Past-due dates/samples | 7; 0 since Oct 27 | 0 |
| URLs <3 inbound links | 0 since Oct 27 | 0 |
| Pages avg pos ≤20, ≥20 impr. | 5; 69 of 162 in 12-30 snapshot (37 with ≥20 impr.) | ≥7 |

## Last run (keep newest 2; older in ops/runs)
- 12-30 18Z run (Dec 30 ET): Muse 12-30 answered (ask A10: OWNER one-in-one-out, owner session); scoreboard to 12-30 snapshot. SeaWorld Orlando Fun Card re-opened 9959a983 after deal-watch saw the Flash Sale end 17:45Z: Dec 28 read, ≈ $560 vs $420 for 4 over 2 days, saves ≈ $140 (25%), "may end Jan 11" from a file name; findings page now says "no end date posted" for unstated ends. Integrity PASS, persona 3.93 then 4.00 PASS, design 4.0 PASS. Club Med flag closed (O56 no); 2 trend flags closed. NEXT: D80 release; S1c/S1d; G26 Cancun from 12-31.
- 12-30 17Z run (Dec 30 ET): 6 trend flags closed (none a family trip item; Thornton Park NYE street party has only a 2025 city page). Ski R8 live 73b42d79: 20 of the 22 small-mountain pages list up to 4 nearest covered resorts (straight-line, coords from snowcam feed in resort-coords.json) with each one's own dated count/depth ("Dec 29: 6 of 12 lifts open"); heading "Closest other hills we cover" past 60 mi; Wilmot, Terry Peak none in 150 mi. Integrity PASS_WITH_P3, persona 3.58 then 3.67 PASS, design 4.0 PASS. NEXT: deal check (SWO Flash Sale still up); S1c/S1d after the 18:30Z read (Tamarack "Check the resort", D85.2); G26 Cancun from 12-31.
