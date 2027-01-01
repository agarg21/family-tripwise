# STATE (operator working state; keep ≤8 KB; overwrite, don't append)

authority: owner-directed cloud scheduled task; hourly (owner 2026-12-09: keep hourly); no end date (owner 2026-12-27: "We will keep running")
caps: transactions back to back for up to ~45 min per run (owner D76, 12-27); daily_cap=none (owner 2026-10-27: no daily limit; the run cadence and the 90-minute lock are the only throttle)
today: 2027-01-01 transactions=14
run: {id: 2027-01-01T20:04:21Z, started_at: 2027-01-01T20:04:21Z}
last_public_release: b793022f 01-01 19Z Orlando kids LEGOLAND re-read + Jan 4 gate-price switch; before: 3ccc23f3 deploy fix + S1d parsers
active: none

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
- 01-01 19Z run (Jan 1 ET): HOLDS Orlando LEGOLAND re-read (no change: $69 online to Jan 3, $129 gate); page says read Jan 1 and switches by code to the gate price from the Jan 4 build, live b793022f (integrity PASS_WITH_P3; tests, seo-qa, browser-check clean; live checked). GA visit_app split checked (Dec 31 file: none 3 only; re-read Jan 4). S3 too long to start. NEXT: Jan 4 live check of the LEGOLAND switch; G05 sweep, G23 row 1, Carnival re-reads, 1b Jan 2; Bromley/Lutsen counts after the Jan 2 read.
- 01-01 18Z run (Jan 1 ET): dispatched the afternoon status read (18:31Z; morning read never ran today, cron late). Its deploy went red (Tamarack no-JS forecast tile 32 words); fixed live 3ccc23f3 (first part of own report + read time, then link only). Same push: S1d parsers (Bromley colon labels, Lutsen split label; counts from the Jan 2 read) and d572f288 context log for no-count pages. Integrity PASS_WITH_P3 x2; tests, seo-qa clean; live checked. Tamarack, Bear Creek (bare numbers), Massanutten (script) have no parseable count: S1d done for the first 22. NEXT: check Bromley/Lutsen counts after the Jan 2 read; G05 sweep, G23 row 1, Carnival re-reads, 1b Jan 2.
