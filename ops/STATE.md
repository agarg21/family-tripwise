# STATE (operator working state; keep ≤8 KB; overwrite, don't append)

authority: owner-directed cloud scheduled task; hourly (owner 2026-12-09: keep hourly); no end date (owner 2026-12-27: "We will keep running")
caps: transactions back to back for up to ~45 min per run (owner D76, 12-27); daily_cap=none (owner 2026-10-27: no daily limit; the run cadence and the 90-minute lock are the only throttle)
today: 2026-12-31 transactions=12
run: {id: 2026-12-31T15:04:14Z, started_at: 2026-12-31T15:04:14Z}
last_public_release: c3603784 12-31 14Z Chicago + DC ski New Year status re-read; before: 19a9832c NYC ski own-report re-read
active: none

## Holds (what, unblock)
- Mount Snow childcare Dec 26-31 line switches itself Jan 1 (until/after in resort-conditions.json); rehearsal Jan 1 and Jan 4 clean (12-31 11Z). Same week: LV Tahiti Village pool "back Jan 4" (3 pages), NYC Christmas Met Jan 6.
- GA: ga-snapshot.yml daily 11:40Z writes ops/ga-snapshots/<ET date>.md (totals only; first 12-26: Dec 25, 29 sessions). P3s: ops/runs (12-26 16Z).
- Dated holds and re-reads: ops/HOLDS.md. Each run: `node tools/holds-due.mjs` (prints only what is due today ET).
- At claim: if live release.json sha is newer than last_public_release with a site/ diff, record it in the claim commit (ops-only deploys don't count).
- Each run: read the Open list in ops/data-requests.md for pages-side lines.
- Each run, before any ops commit: `node --test tools/ops-state.test.mjs` (QUEUE ≤12 KB; trim finished history, don't append).
- ROLLOVER: Dec 28 block cleared 12-18 (b2415cbe, rehearsed clean): once the Six Flags offers end Dec 27 the Black Friday page shows the Disneyland resident ticket, marked "on sale since December 1" (`later_offers` in black-friday.json), until Jan 15. From Jan 16 the page has no $ again: needs A5 (`past_season.recap_approved`, persona 3.40 vs 3.5; reviews/responses/2026-12-15) or another priced deal. If Disney ends the ticket sooner, the block returns that day. Jan 15 red: HOLDS Jan 4 G18 line. Mondays: `node tools/rollover-rehearsal.mjs 3 7 14`.
- Muse 12-11..12-29 answered (reviews/responses/). Open asks (A7, A8 done D91; O56 no): A10 OWNER one-in-one-out (owner session); A9 Carnival-only finding (owner session); A5 (by Jan 16); A3, A4, A6 (O55 closed 12-27: OWNER stays 6 KB, owner session slims it). Unindexed list: rebuild from the newest snapshot (gsc.priority_inspection.urls, indexed false), never carry it here. Size rule: holds-due prints headroom; under 10% left → trim to ~85% in that run's ops commit (OWNER is the owner session's; while it is full, owner asks go in that day's response "Asks").
- P3 fixes (one per run): list in ops/runs/2026-12.md (12-25 16Z).
- G05 sweep done Dec 31 (19cb491d): Jan 1 posts = SWO Fun Card, Meadowlark Kids Night (Jan 2), Chinatown Lunar New Year (Feb 6); skipped Epic pass (pass $ only from news), NBM rink (age only third-party; Jan 1 line stale), JetBlue (unreviewed). Next sweep Jan 1 after 06:00 ET (Jan 2 posts). Dec 22 Sunset Walk posts: owner Ask in reviews/responses/2026-12-26 (no edit until yes). seo-qa: Windham tubing "open Dec 26" and Killington "Dec 28" (backup lines already switch). First run each ET day `node tools/this-week.mjs`, commit (deploy refreshes live). SD teens ticket $ (11-01): re-observe (kids page + itinerary done Dec 4).
- Zernio: FB only. Skips: LEGOLAND NY unit_short "by Jan 2"; reword Air and Space, Bronx birds; Gaylord ice! (no $). SeaWorld SA queueable (11-22).
- resort-facts.yml: Dec 26 artifact processed (44ed5633); next cron Sat Jan 2. All 30 hand price lists re-read Dec 26-27 (list: ops/runs 12-28 01Z); they hide Jan 26. Killington 'remains closed' is a site-wide alert, not tubing.
- G13 audit: Mondays `node tools/page-audit.mjs --write`; Dec 21 audit written (ops/page-quality/2026-12-21-audit.md): ranks 1-2, 4-6, 10 done (ops/runs; Chicago July 23 review themes need a re-sample run); rank 3 DC rooms HELD q/G13-dc-rooms (4be99c91; design 3.86 FAIL on imagery: shared rooms-template photo needs a 7-page batch approval; details ops/runs 12-26 16Z). Open re-reads: ops/runs/2026-12.md (12-25 16Z). SA July 2026 review themes still to re-sample (QUEUE G18). Shared q18-basis long line on 5 city stay pages: batch needs approval.
- GSC: newest snapshot 12-30 (collected 17:42Z, data to Dec 28: 48 clicks / 14,003 impr., pos 34.85; 190/217 priority indexed, 0 unknown; sitemap read Dec 28: 160); scoreboard refreshed 12-28 08Z (Monday). A run whose claim sees a newer snapshot updates this pointer and the scoreboard in its ops commit.
- Dated QA checks use the Eastern day. Rehearsed clean to Dec 26 (4f721197). Jan 14-15 red: January hotel samples and the PV example stay expire (HOLDS Jan 4/Jan 8), and one page loses a quality check.


## Scoreboard (Mondays: newest ops/gsc-snapshots/*.md + live checks)
| Metric | Baseline 2026-10-27 | Target 2026-11-13 |
|---|---|---|
| 28-day clicks / impr. | 8 / 3,202 | ≥15; 48 / 14,003 to Dec 28 (12-30 snapshot) |
| Sitemap URLs indexed | 31/36; 12-30: 190/217 priority | all or a reason |
| Past-due dates/samples | 7; 0 since Oct 27 | 0 |
| URLs <3 inbound links | 0 since Oct 27 | 0 |
| Pages avg pos ≤20, ≥20 impr. | 5; 69 of 162 in 12-30 snapshot (37 with ≥20 impr.) | ≥7 |

## Last run (keep newest 2; older in ops/runs)
- 12-31 14Z run (Dec 31 ET): Chicago + DC ski guides live c3603784 (release verified; live 390 px JS on: new text, no overflow/errors): statuses Dec 30-31 (Grand Geneva + Bryce own reports Dec 30; OnTheSnow lists Dec 31 named, unlinked); Villa Olivia now ~Jan 8 (was Dec 31), Liberty + Whitetail ~Jan 9 (own hours pages: opening-day announcement coming). Integrity PASS_WITH_P3 (P3s 1, 2, 4 fixed); D85.1 text fix. NEXT: S1d/S1c/S7 compare after the 18:30Z read; G26 Disney World (Jan 1); LV teens Dec 31 drops Jan 1.
- 12-31 13Z run (Dec 31 ET): S7 morning read dispatched 13:05Z (morning file committed 810b6a5f). NYC ski guide live 19a9832c: Mount Peter own report for Dec 30 (0 of 17 trails, no ski date, tubing listed Dec 30-Jan 3; read Dec 31), Mountain Creek read Dec 30. Ski R9 sent to snowcam as DR7 (38 of 51 last_read after sunset). Integrity PASS_WITH_P3 (P3 tubing tense fixed). NEXT: S1d/S1c/S7 compare after the 18:30Z read; G26 Disney World (Jan 1); Chicago/DC ski lists; LV teens Dec 31 drops Jan 1.
