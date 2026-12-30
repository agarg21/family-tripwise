# STATE (operator working state; keep ≤8 KB; overwrite, don't append)

authority: owner-directed cloud scheduled task; hourly (owner 2026-12-09: keep hourly); no end date (owner 2026-12-27: "We will keep running")
caps: transactions back to back for up to ~45 min per run (owner D76, 12-27); daily_cap=none (owner 2026-10-27: no daily limit; the run cadence and the 90-minute lock are the only throttle)
today: 2026-12-29 transactions=21
run: {id: 2026-12-30T00:04Z, started_at: 2026-12-30T00:04Z}
last_public_release: 75628ad3 12-29 23Z ski S2 (85 resort pages + cam-read.js); before: 8a908685 ski R11
active: none

## Holds (what, unblock)
- GA: ga-snapshot.yml daily 11:40Z writes ops/ga-snapshots/<ET date>.md (totals only; first 12-26: Dec 25, 29 sessions). P3s: ops/runs (12-26 16Z).
- Dated holds and re-reads: ops/HOLDS.md. Each run: `node tools/holds-due.mjs` (prints only what is due today ET).
- Each run, at claim (step 3): if https://familytripwise.com/release.json sha is newer than last_public_release and `git diff <last> <sha> -- site/` is non-empty (owner-session releases skip STATE), record it in the claim commit. An ops-only deploy (no site/ diff) is not a public release.
- Each run: read the Open list in ops/data-requests.md for lines the pages side must act on (SC1 to SC6 done; SC7 answered; SC8 answered 12-24, 1b62f478).
- Each run, before any ops commit: `node --test tools/ops-state.test.mjs` (QUEUE ≤12 KB; trim finished history, don't append).
- ROLLOVER: Dec 28 block cleared 12-18 (b2415cbe, rehearsed clean): once the Six Flags offers end Dec 27 the Black Friday page shows the Disneyland resident ticket, marked "on sale since December 1" (`later_offers` in black-friday.json), until Jan 15. From Jan 16 the page has no $ again: needs A5 (`past_season.recap_approved`, persona 3.40 vs 3.5; reviews/responses/2026-12-15) or another priced deal. If Disney ends the ticket sooner, the block returns that day. Jan 15 red: HOLDS Jan 4 G18 line. Mondays: `node tools/rollover-rehearsal.mjs 3 7 14`.
- Muse 12-11..12-29 answered (reviews/responses/). Open asks: A8 Sunset Walk replies (yes by Dec 30); A7 LEGOLAND NY (yes by Jan 4); O56 Club Med (offer ends Jan 5; yes useful by Jan 4); A9 Carnival-only finding (owner session); A5 (by Jan 16); A3, A4, A6 (O55 closed 12-27: OWNER stays 6 KB, owner session slims it). Unindexed list: rebuild from the newest snapshot each time, never carry it here: `node -e 'for(const u of require("./ops/gsc-snapshots/<date>.json").gsc.priority_inspection.urls)if(!u.indexed)console.log(u.url)'`. Size rule: holds-due prints headroom; a file under 10% left is trimmed to about 85% in that run's ops commit (OWNER is the owner session's). While OWNER has under 10% left, owner asks go in that day's response "Asks".
- P3 fixes (one per run): list in ops/runs/2026-12.md (12-25 16Z).
- G05 sweep done Dec 29 (d29857a2): Dec 30 posts = Sunset Walk only (re-read Dec 29, persona 4.13); Boston libraries held (persona 3.87: check Dec 16, North End/Hyde Park unread, Hyde Park ages; Fields Corner registration-required lead, docs/research/this-week-items-2026-12-29.md). Next sweep Dec 30 after 06:00 ET (Dec 31 posts; re-read BPL listing first); Gantry still held for sign-up. Dec 22 Sunset Walk posts: owner Ask in reviews/responses/2026-12-26 (no edit until yes). seo-qa: Windham tubing "open Dec 26" and Killington "Dec 28" (backup lines already switch). First run each ET day `node tools/this-week.mjs`, commit (deploy refreshes live). SD teens ticket $ (11-01): re-observe (kids page + itinerary done Dec 4).
- Zernio: FB only. Skips: LEGOLAND NY unit_short "by Jan 2"; reword Air and Space, Bronx birds; Gaylord ice! (no $). SeaWorld SA queueable (11-22).
- resort-facts.yml: Dec 26 artifact processed (44ed5633); next cron Sat Jan 2. All 30 hand price lists re-read Dec 26-27 (list: ops/runs 12-28 01Z); they hide Jan 26. Killington 'remains closed' is a site-wide alert, not tubing.
- G13 audit: Mondays `node tools/page-audit.mjs --write`; Dec 21 audit written (ops/page-quality/2026-12-21-audit.md): ranks 1-2, 4-6, 10 done (ops/runs; Chicago July 23 review themes need a re-sample run); rank 3 DC rooms HELD q/G13-dc-rooms (4be99c91; design 3.86 FAIL on imagery: shared rooms-template photo needs a 7-page batch approval; details ops/runs 12-26 16Z). Open re-reads: ops/runs/2026-12.md (12-25 16Z). SA July 2026 review themes still to re-sample (QUEUE G18). Shared q18-basis long line on 5 city stay pages: batch needs approval.
- GSC: newest snapshot 12-29 (collected 18:06Z, data to Dec 27: 47 clicks / 13,487 impr., pos 34.77; 169/193 priority indexed, 0 unknown; sitemap read Dec 28: 160, now 164); scoreboard refreshed 12-28 08Z (Monday). A run whose claim sees a newer snapshot updates this pointer and the scoreboard in its ops commit.
- Dated QA checks use the Eastern day. Rehearsed clean to Dec 26 (4f721197). Jan 14-15 red: January hotel samples and the PV example stay expire (HOLDS Jan 4/Jan 8), and one page loses a quality check.

- D80 past-deals list HELD: q/D80-past-deals (60e4a362): integrity PASS_WITH_P3, design 4.14 PASS, persona 3.93 (A 4/3/4/4/3, B 5/4/4/4/4, C 4/4/5/4/3): only the unchanged top fails (one open deal, SoCal residents only). Release when /deals/ has an open real deal for families outside SoCal: merge main, regenerate, re-run persona only.
- PICKS 12-21 row 1 HELD: q/PICKS-1221-1 (827d7126, LEGOLAND NY ended page) waits for owner A7 (reviews/responses/2026-12-18): persona 4.00 without shareability, 3.60 with; integrity and design pass. If yes: merge main, regenerate, test, release, set the row's Status. Do not re-review or rebuild; picks are done until then. No answer by Jan 4: don't merge; row Status 'skip: no answer to A7' (Muse 12-22 Q6).

## Scoreboard (Mondays: newest ops/gsc-snapshots/*.md + live checks)
| Metric | Baseline 2026-10-27 | Target 2026-11-13 |
|---|---|---|
| 28-day clicks / impr. | 8 / 3,202 | ≥15; 47 / 13,487 to Dec 27 (12-29 snapshot) |
| Sitemap URLs indexed | 31/36; 12-29: 169/193 priority | all or a reason |
| Past-due dates/samples | 7; 0 since Oct 27 | 0 |
| URLs <3 inbound links | 0 since Oct 27 | 0 |
| Pages avg pos ≤20, ≥20 impr. | 5; 66 of 161 in 12-27 snapshot (36 with ≥20 impr.) | ≥7 |

## Last run (keep newest 2; older in ops/runs)
- 12-29 23Z run (Dec 29 ET): ski S2 (forecast part) live 75628ad3 (85 pages + cam-read.js): when the deploy's feed forecast is 12 h old or less, the NWS tile, NOAA "already fallen" line and "How cold, and will it rain?" table are in the page text (no-JS and crawlers; was "Forecast not loaded"); the script redraws on open and hides them at 12 h. Live checked JS off and on (Greek Peak, Hunter). Integrity FAIL c1 (P2: observed-only page never redrawn) -> PASS_WITH_P3 c2; persona 3.9 PASS (guide bar); design 4.0 PASS. S2 base-depth part still open. NEXT: trend flag t-fbfc8e8ef1 (NYC garden lights to Jan 3, verify official), S1c, S1d; G26 Hawaii from 12-30.
- 12-29 22Z run (Dec 29 ET): ski R11 live 8a908685 (85 pages + cam-read.js): NOAA's first-issue snow number no longer headlines; until fetched_at is 6 h past period_end the tile says "Fresh snow overnight" with "early NOAA estimate: about X in., often revised" below (mock Hunter 16 in. early, 4 in. settled). Integrity PASS_WITH_P3, persona 4.0, design 4.1. DR6 to snowcam (issue time; "heavy" from early number). Warn: LV pool notice ends Jan 4 (seo-qa 7-day warning). NEXT: S1c (Okemo hours fallback), S1d, S2; G26 Hawaii from 12-30.
