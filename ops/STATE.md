# STATE (operator working state; keep ≤8 KB; overwrite, don't append)

authority: owner-directed cloud scheduled task; hourly (owner 2026-12-09: keep hourly); no end date (owner 2026-12-27: "We will keep running")
caps: transactions back to back for up to ~45 min per run (owner D76, 12-27); daily_cap=none (owner 2026-10-27: no daily limit; the run cadence and the 90-minute lock are the only throttle)
today: 2027-01-02 transactions=5
run: {id: 2027-01-02T10:04:06Z, started_at: 2027-01-02T10:04:06Z}
last_public_release: 6cb61409 01-02 05Z G16 Orlando lantern card back; before: 8aceae49 DC rooms-for-5
active: S3 branch q/S3 (3f6ac972; webcams up on the 22; tests/QA/browser-check clean; integrity PASS after test fix, design 4.14 PASS_WITH_P3). HELD: persona clarity 2 on thin pages (Bromley "Check the resort", D85.2, old S1 gap) + P2 night repeat (3 links to one cam page). Next: after Jan 2 read, fix P2, re-review Bromley/Hunter + a day shot
  S8 rest: branch q/S8 (f482cb0b; all 85 pages; tests/QA/browser-check 84 pages clean; integrity PASS_WITH_P3 (cycle 2, P2 hand descriptions fixed); persona 3.83 PASS, all clarity 4). HELD: design 3.86 < 4.0 on the average only (imagery 3 = template has no photos, old; pilot scored 4.0). Owner ask in ops/runs 01-02 01Z. Release on owner yes naming 3.86 (D85.4) or after photos.

## Holds (what, unblock)
- Mount Snow childcare Dec 26-31 line switches itself Jan 1 (until/after in resort-conditions.json); rehearsal Jan 1 and Jan 4 clean (12-31 11Z). Same week: LV Tahiti Village pool "back Jan 4" (3 pages), NYC Christmas Met Jan 6.
- GA: ga-snapshot.yml daily 11:40Z writes ops/ga-snapshots/<ET date>.md (totals only; first 12-26: Dec 25, 29 sessions). P3s: ops/runs (12-26 16Z).
- Dated holds and re-reads: ops/HOLDS.md. Each run: `node tools/holds-due.mjs` (prints only what is due today ET).
- At claim: if live release.json sha is newer than last_public_release with a site/ diff, record it in the claim commit (ops-only deploys don't count).
- Each run: read the Open list in ops/data-requests.md for pages-side lines.
- Each run, before any ops commit: `node --test tools/ops-state.test.mjs` (QUEUE ≤12 KB; trim finished history, don't append).
- ROLLOVER: Dec 28 block cleared 12-18 (b2415cbe, rehearsed clean): once the Six Flags offers end Dec 27 the Black Friday page shows the Disneyland resident ticket, marked "on sale since December 1" (`later_offers` in black-friday.json), until Jan 15. From Jan 16 the page has no $ again: needs A5 (`past_season.recap_approved`, persona 3.40 vs 3.5; reviews/responses/2026-12-15) or another priced deal. If Disney ends the ticket sooner, the block returns that day. Jan 15 red: HOLDS Jan 4 G18 line. Mondays: `node tools/rollover-rehearsal.mjs 3 7 14`.
- Muse 12-11..12-31 answered (reviews/responses/). Open asks (A7, A8 done D91; O56 no): A10 OWNER one-in-one-out (owner session); A9 Carnival-only finding (owner session); A5 (by Jan 16); A3, A4, A6 (O55 closed 12-27: OWNER stays 6 KB, owner session slims it). Unindexed list: rebuild from the newest snapshot (gsc.priority_inspection.urls, indexed false), never carry it here. Size rule: holds-due prints headroom; under 10% left → trim to ~85% in that run's ops commit (OWNER is the owner session's; while it is full, owner asks go in that day's response "Asks").
- P3 fixes (one per run): list in ops/runs/2026-12.md (12-25 16Z).
- G05 Jan 2 sweep done 960660f5 (Auto Show, Chicago free days, NBM rink; Epic skipped). Next sweep Jan 2 after 06:00 ET (Jan 3 posts). Dec 22 Sunset Walk posts: owner Ask in reviews/responses/2026-12-26 (no edit until yes). seo-qa: Windham tubing "open Dec 26" and Killington "Dec 28" (backup lines already switch). First run each ET day `node tools/this-week.mjs`, commit (deploy refreshes live). SD teens ticket $ (11-01): re-observe (kids page + itinerary done Dec 4).
- Zernio: FB only. Skips: LEGOLAND NY unit_short "by Jan 2"; reword Air and Space, Bronx birds; Gaylord ice! (no $). SeaWorld SA queueable (11-22).
- resort-facts.yml: Dec 26 artifact processed (44ed5633); next cron Sat Jan 2. All 30 hand price lists re-read Dec 26-27 (list: ops/runs 12-28 01Z); they hide Jan 26. Killington 'remains closed' is a site-wide alert, not tubing.
- G13 audit: Mondays `node tools/page-audit.mjs --write`; Dec 21 audit written (ops/page-quality/2026-12-21-audit.md): ranks 1-2, 4-6, 10 done (ops/runs; Chicago July 23 review themes need a re-sample run); rank 3 DC rooms HELD q/G13-dc-rooms (4be99c91; design 3.86 FAIL on imagery: shared rooms-template photo needs a 7-page batch approval; details ops/runs 12-26 16Z). Open re-reads: ops/runs/2026-12.md (12-25 16Z). SA July 2026 review-theme re-sample held on ask A11 (R4). Shared q18-basis long line on 5 city stay pages: batch needs approval.
- GSC: newest snapshot 12-31 (collected 17:56Z, data to Dec 29: 49 clicks / 14,358 impr., pos 35.57; 194/223 priority indexed, 0 unknown; sitemap read Dec 28: 160; D94 resubmit is the owner session's); scoreboard refreshed 12-28 08Z (Monday). A run whose claim sees a newer snapshot updates this pointer and the scoreboard in its ops commit.
- Dated QA checks use the Eastern day. Rehearsed clean to Dec 26 (4f721197). Jan 14-15 red: January hotel samples and the PV example stay expire (HOLDS Jan 4/Jan 8), and one page loses a quality check.


## Scoreboard (Mondays: newest ops/gsc-snapshots/*.md + live checks)
| Metric | Baseline 2026-10-27 | Target 2026-11-13 |
|---|---|---|
| 28-day clicks / impr. | 8 / 3,202 | ≥15; 49 / 14,358 to Dec 29 (12-31 snapshot) |
| Sitemap URLs indexed | 31/36; 12-31: 194/223 priority | all or a reason |
| Past-due dates/samples | 7; 0 since Oct 27 | 0 |
| URLs <3 inbound links | 0 since Oct 27 | 0 |
| Pages avg pos ≤20, ≥20 impr. | 5; 68 of 162 in 12-31 snapshot (34 with ≥20 impr.) | ≥7 |

## Last run (keep newest 2; older in ops/runs)
- 01-02 09Z run (Jan 2 ET): stale 'Coming for the holidays? Christmas...' line leaves ~45 city guides after Jan 3 and /this-week/ swaps its Christmas row for the hotel-price study (ec95e07c; integrity + persona 4.08 PASS_WITH_P3, D85.1 no design change). G23 row 2 Chicago MLK weekend hours box, kids guide + itinerary (3793b3f8; integrity PASS_WITH_P3, persona 4.17, design 4.14). No site diff today: both live with the Jan 4 05:17Z deploy (HOLDS Jan 4). NEXT: G05 sweep after 06:00 ET; S7 9:10-9:45 ET; G23 ski weekend hours; owner answer on S8 (3.86).
- 01-02 08Z run (Jan 2 ET): G09w Great Wolf New Year's BOGO flag: lead only (hub read Dec 28). G23 row 2 MLK weekend hours boxes merged, no site diff today, live with the Jan 4 05:17Z deploy (HOLDS Jan 4): DC itinerary c73ba3d7 (Wonderplace closed Mon; Monument Jan maintenance day unknown; persona 4.33, design 4.14) and Boston itinerary 135fbf68 (ship closed MLK Day; Aquarium/Children's Museum MLK hours not posted; persona 4.25, design 4.14). NEXT: G05 sweep after 06:00 ET; S7 9:10-9:45 ET; Chicago MLK; owner answer on S8 (3.86).
