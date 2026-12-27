# STATE (operator working state; keep ≤8 KB; overwrite, don't append)

authority: owner-directed cloud scheduled task; hourly (owner 2026-12-09: keep hourly); no end date (owner 2026-12-27: "We will keep running")
caps: 1 transaction per run; daily_cap=none (owner 2026-10-27: no daily limit; the run cadence and the 90-minute lock are the only throttle)
today: 2026-12-27 transactions=14
run: {id: 2026-12-27T21:04Z, started_at: 2026-12-27T21:04Z}
last_public_release: 64c060b9 12-27 G16 trend: Chicago Illinois-resident free days (Shedd 17 Jan dates, Field Jan 6/13/20) on /this-week/; before: 5dceefcf
active: none

## Holds (what, unblock)
- GA: ga-snapshot.yml daily 11:40Z writes ops/ga-snapshots/<ET date>.md (totals only; first 12-26: Dec 25, 29 sessions). P3s: ops/runs (12-26 16Z).
- D67 study: if its receipts are re-priced before Dec 25 (New Year), run `node tools/holiday-hotel-study-snapshot.mjs` in the same commit (test fails otherwise).
- Dated holds and re-reads: ops/HOLDS.md. Each run: `node tools/holds-due.mjs` (prints only what is due today ET).
- Each run, at claim (step 3): if https://familytripwise.com/release.json sha is newer than last_public_release and `git diff <last> <sha> -- site/` is non-empty (owner-session releases skip STATE), record it in the claim commit. An ops-only deploy (no site/ diff) is not a public release.
- Each run: read the Open list in ops/data-requests.md for lines the pages side must act on (SC1 to SC6 done; SC7 answered; SC8 answered 12-24, 1b62f478).
- Each run, before any ops commit: `node --test tools/ops-state.test.mjs` (QUEUE ≤12 KB; trim finished history, don't append).
- ROLLOVER: Dec 28 block cleared 12-18 (b2415cbe, rehearsed clean): once the Six Flags offers end Dec 27 the Black Friday page shows the Disneyland resident ticket, marked "on sale since December 1" (`later_offers` in black-friday.json), until Jan 15. From Jan 16 the page has no $ again: needs A5 (`past_season.recap_approved`, persona 3.40 vs 3.5; reviews/responses/2026-12-15) or another priced deal. If Disney ends the ticket sooner, the block returns that day. Jan 15 red: HOLDS Jan 4 G18 line. Mondays: `node tools/rollover-rehearsal.mjs 3 7 14`.
- Muse 12-11..12-26 answered (reviews/responses/; A3-A7/O55 open; O56 only Club Med, to Jan 5 (yes by Jan 4)). Unindexed list: rebuild from the newest snapshot each time, never carry it here: `node -e 'for(const u of require("./ops/gsc-snapshots/<date>.json").gsc.priority_inspection.urls)if(!u.indexed)console.log(u.url)'`. Size rule: holds-due prints headroom; a file under 10% left is trimmed in that run's ops commit (OWNER exempt until O55). Until O55: no new OWNER lines; owner asks go in that day's response "Asks".
- P3 fixes (one per run): list in ops/runs/2026-12.md (12-25 16Z).
- G05 sweep done Dec 27 (9b5593cb): Dec 28 post = Meadowlark last Kids Night Jan 2 (re-read Dec 26-27); Chicken N Pickle re-share held (persona 3.5: no adult $; re-read allowed from Dec 28, post only if adult $ or booking shows). Next sweep Dec 28 after 06:00 ET (Dec 29 posts); Gantry still held for sign-up. Dec 22 Sunset Walk posts: owner Ask in reviews/responses/2026-12-26 (no edit until yes). seo-qa: Windham tubing "open Dec 26" and Killington "Dec 28" (backup lines already switch). First run each ET day `node tools/this-week.mjs`, commit (deploy refreshes live). SD teens ticket $ (11-01): re-observe (kids page + itinerary done Dec 4).
- Zernio: FB only. Skips: LEGOLAND NY unit_short "by Jan 2"; reword Air and Space, Bronx birds; Gaylord ice! (no $). SeaWorld SA queueable (11-22).
- resort-facts.yml: Dec 26 artifact processed (44ed5633); next cron Sat Jan 2. Hand price lists (read Dec 19) hide Jan 19: Windham, Killington, Winter Park (c6eae7cc), Okemo, Mount Snow, Sugarbush, Stratton, Heavenly (4156da9c), Jay Peak, Stowe, Seven Springs, Bogus Basin (08acfc8b), Holiday Valley, Mt Bachelor, Snowbird (54a7ab95), Breckenridge, Park City, Vail (0581ffa2) re-read Dec 26; Northstar peak list and Crested Butte getting-here page not in the text; Copper, Telluride, Jackson Hole (3ede0157), Timberline, Wolf Creek, Deer Valley (1ba7d67f), Crested Butte, Northstar, Stevens Pass (401c1d57) done Dec 27: no hand list left at Dec 19 (all hide Jan 26). Killington 'remains closed' line on every page is a site-wide alert, not tubing.
- G13 audit: Mondays `node tools/page-audit.mjs --write`; Dec 21 audit written (ops/page-quality/2026-12-21-audit.md): ranks 1-2, 4-6, 10 done (ops/runs; Chicago July 23 review themes need a re-sample run); rank 3 DC rooms HELD q/G13-dc-rooms (4be99c91; design 3.86 FAIL on imagery: shared rooms-template photo needs a 7-page batch approval; details ops/runs 12-26 16Z). Open re-reads: ops/runs/2026-12.md (12-25 16Z). SA July 2026 review themes still to re-sample (QUEUE G18). Shared q18-basis long line on 5 city stay pages: batch needs approval.
- GSC: newest snapshot 12-27, collected 16:58Z (data to Dec 25: 43 clicks / 12,883 impr., 162/190 priority indexed); scoreboard refreshed 12-25 19Z. A run whose claim sees a newer snapshot updates this pointer and the scoreboard in its ops commit.
- Dated QA checks use the Eastern day. Rehearsed clean to Dec 26 (4f721197). Jan 14-15 red: January hotel samples and the PV example stay expire (HOLDS Jan 4/Jan 8), and one page loses a quality check.

- PICKS 12-21 row 1 HELD: q/PICKS-1221-1 (827d7126, LEGOLAND NY ended page) waits for owner A7 (reviews/responses/2026-12-18): persona 4.00 without shareability, 3.60 with; integrity and design pass. If yes: merge main, regenerate, test, release, set the row's Status. Do not re-review or rebuild; picks are done until then. No answer by Jan 4: don't merge; row Status 'skip: no answer to A7' (Muse 12-22 Q6).

## Scoreboard (Mondays: newest ops/gsc-snapshots/*.md + live checks)
| Metric | Baseline 2026-10-27 | Target 2026-11-13 |
|---|---|---|
| 28-day clicks / impr. | 8 / 3,202 | ≥15; 44 / 12,280 to Dec 23 (12-25 snapshot) |
| Sitemap URLs indexed | 31/36; 12-25: 166/190 priority | all or a reason |
| Past-due dates/samples | 7; 0 since Oct 27 | 0 |
| URLs <3 inbound links | 0 since Oct 27 | 0 |
| Pages avg pos ≤20, ≥20 impr. | 5; 68 of 160 in 12-25 snapshot (30 with ≥20 impr.) | ≥7 |

## Last run (keep newest 2; older in ops/runs)
- 12-27 19Z run (Dec 27 ET) kids' ticket ages (live 5dceefcf): Heavenly, Liberty, Seven Springs, Beaver Creek, Crested Butte showed kids' tickets 0-12 (a second age picker on the Vail Resorts home page); now 5-12 from the lift-ticket picker (Dec 26 artifact); validator rejects that quote. Main deploy was red since 18:44Z (Chicago test pinned 'Dec 25-26|26'; Wilmot's Dec 27 read): fixed. Integrity PASS_WITH_P3, persona 3.75, design 4.0. NEXT: trend flag t-38f6188f7a (Mommy Poppins Chicago January list); G05 Dec 28 after 06:00 ET; Boston ski $ from Dec 28.
- 12-27 20Z run (Dec 27 ET) trend flag t-38f6188f7a (live 64c060b9): /this-week/ Chicago card: Shedd free for Illinois residents on 17 January dates (incl. Sat-Sun Jan 16-17), Field Museum Wed Jan 6/13/20; ID, book ahead, Shedd $5 online fee (free by phone); Griffin MSI lists no 2027 dates. Integrity FAIL c1 (P2 'Adults show ID') PASS c2; persona 3.83 (D34); design 4.14. Next flag t-6d10d46a82 (Orlando airport crowds). NEXT: G05 Dec 28 after 06:00 ET; Boston ski $ from Dec 28.
