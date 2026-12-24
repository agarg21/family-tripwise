# STATE (operator working state; keep ≤8 KB; overwrite, don't append)

authority: owner-directed cloud scheduled task; hourly (owner 2026-12-09: keep hourly); ends 2027-01-15 17:00 America/New_York (extended by owner 2026-10-28)
caps: 1 transaction per run; daily_cap=none (owner 2026-10-27: no daily limit; the run cadence and the 90-minute lock are the only throttle)
today: 2026-12-24 transactions=2
run: {id: 2026-12-24T07:04:17Z, started_at: 2026-12-24T07:04:17Z}
last_public_release: 1b62f478 12-24 SC8 Grand Targhee cam tile: "Cam pictures not updating" since Dec 9 (snowcam check Dec 24; drops Jan 8); before: 804cf6e4
active: none

## Holds (what, unblock)
- D67 study: if its receipts are re-priced before Dec 25 (New Year), run `node tools/holiday-hotel-study-snapshot.mjs` in the same commit (test fails otherwise).
- Dated holds and re-reads: ops/HOLDS.md. Each run: `node tools/holds-due.mjs` (prints only what is due today ET).
- Each run, at claim (step 3): if https://familytripwise.com/release.json sha is newer than last_public_release (owner-session releases skip STATE), record it in the claim commit.
- Each run: read the Open list in ops/data-requests.md for lines the pages side must act on (SC1 to SC6 done; SC7 answered; SC8 Grand Targhee "No read" arrived 12-24 05Z, not yet answered).
- Each run, before any ops commit: `node --test tools/ops-state.test.mjs` (QUEUE ≤12 KB; trim finished history, don't append).
- ROLLOVER: Dec 28 block cleared 12-18 (b2415cbe, rehearsed clean): once the Six Flags offers end Dec 27 the Black Friday page shows the Disneyland resident ticket, marked "on sale since December 1" (`later_offers` in black-friday.json), until Jan 15. From Jan 16 the page has no $ again: needs A5 (`past_season.recap_approved`, persona 3.40 vs 3.5; reviews/responses/2026-12-15) or another priced deal. If Disney ends the ticket sooner, the block returns that day. Dec 24, 28 and Jan 4 rehearsed clean 12-21. Jan 15 red: HOLDS Jan 4 G18 line. Mondays: `node tools/rollover-rehearsal.mjs 3 7 14` (commit first; about 1.5 min a day).
- Muse 12-11..12-23 answered (reviews/responses/; A3-A7/O55 open; O56 only Club Med, to Jan 5 (yes by Jan 4)). Unindexed 25 (12-23) = 19 resorts, /ski/, 3 SF Gold-at-Silver, Atlantis, Disneyland ticket; build the split, don't hand-edit: `node -e 'for(const u of require("./ops/gsc-snapshots/<date>.json").gsc.priority_inspection.urls)if(!u.indexed)console.log(u.url)'`. Size rule: holds-due prints headroom; a file under 10% left is trimmed in that run's ops commit (OWNER exempt until O55). Until O55: no new OWNER lines; owner asks go in that day's response "Asks".
- P3 fixes (one per run): Six Flags GA Good to know merged (c299b84d; P3s: no test for the no-watch branch, 'so check Santa photos' wording); SD jungle-bells/wild-holidays observed_on Nov 1 older than any source (separate item: shifts clocks); Ended deal pages: <title>/og:title ended marker; 4 v1 cruise ended pages onto the O54 template; one h1 label.
- G05 sweep done Dec 23 (394627e4), Dec 24 posts queued (3: Six Flags GA Gold at Silver, Aurora lights, SA Alamo Bowl River Rally Dec 27). Next sweep Dec 24 after 06:00 ET (Dec 25 posts): SA noon balloon drop for Dec 28-30; Winter Park band parade (Dec 28, no price: not 'free') for Dec 27-28; SA Government Canyon hike and NYC Gantry (held) wait; River Rally read Dec 18 copy: re-read before Dec 26 if posted again. seo-qa: Windham tubing "open Dec 26" and Killington "Dec 28" will fail QA within 7 days (resort-facts Dec 26 or a re-read). Post P3s: SFGA "2026 visits may not count" unclear, no old Gold price; Aurora "open Dec 24-25" not stated by city. First run each ET day `node tools/this-week.mjs`, commit (deploy refreshes live). SD teens ticket $ (11-01): re-observe (kids page + itinerary done Dec 4).
- Zernio: FB only. Skips: LEGOLAND NY unit_short "by Jan 2"; reword Air and Space, Bronx birds; Gaylord ice! (no $). SeaWorld SA queueable (11-22).
- resort-facts.yml: Dec 19 artifact processed 12-19 (8928763e); next cron Sat Dec 26. 21 resorts' hand prices were re-read Dec 19 and hide Jan 19.
- G13 audit: Mondays `node tools/page-audit.mjs --write`; Dec 21 audit written (ops/page-quality/2026-12-21-audit.md; upcoming event dates no longer read as last year's checks): rank 1 Chicago hotels long lines done 3e7e0be6 (its July 23 review themes need a re-sample run; P3s: Example "≈ $661" could be bold, "two-room" wraps); rank 2 LV hotels long line done 03825634 (P3s: 'Check live rates' link wraps 'your dates.' at 390; bullet parentheticals dense); rank 3 DC rooms HELD q/G13-dc-rooms (4be99c91: catch 39->30 words; integrity PASS_WITH_P3 fixed, persona 4.08, design 3.86 FAIL: imagery 3, no first-screen photo on the shared rooms template, fix needs a 7-page batch approval; basis line also shared). Rank 4 SA hotels done 804cf6e4 (P3s: Embassy line drops "daily"; fold test copies the audit regex; car + Google basis lines at exactly 30 words). Next rank 5 Chicago teens. Open re-reads: hotel pages' July facts from Dec 15; Coronado beach, SeaWorld SD offers, Springs Preserve, FL pass page from Dec 16. SA July 2026 review themes still to re-sample (QUEUE G18). Shared q18-basis long line on 5 city stay pages: batch needs approval. Rhea picks 12-07 rows 1-4 done (ops/runs; row 4 P2 follow-up in G19).
- GSC: newest snapshot 12-23, collected 17:24Z (data to Dec 21); scoreboard refreshed 12-23 18Z. Compare collected_at too. A run whose claim sees a newer snapshot updates this pointer and the scoreboard in its ops commit.
- Dated QA checks use the Eastern day (85451aba). Rehearsed clean: Dec 18, 20, 21, 26 (4f721197). Jan 14-15 red: January hotel samples and the PV example stay expire (HOLDS Jan 4/Jan 8), and one page loses a quality check.

- PICKS 12-21 row 1 HELD: q/PICKS-1221-1 (827d7126, LEGOLAND NY ended page) waits for owner A7 (reviews/responses/2026-12-18): persona 4.00 without shareability, 3.60 with; integrity and design pass. If yes: merge main, regenerate, test, release, set the row's Status. Do not re-review or rebuild; picks are done until then. No answer by Jan 4: don't merge; row Status 'skip: no answer to A7' (Muse 12-22 Q6).

## Scoreboard (Mondays: newest ops/gsc-snapshots/*.md + live checks)
| Metric | Baseline 2026-10-27 | Target 2026-11-13 |
|---|---|---|
| 28-day clicks / impr. | 8 / 3,202 | ≥15; 48 / 12,400 to Dec 21 (12-23 snapshot) |
| Sitemap URLs indexed | 31/36; 12-23: 165/190 priority | all or a reason |
| Past-due dates/samples | 7; 0 since Oct 27 | 0 |
| URLs <3 inbound links | 0 since Oct 27 | 0 |
| Pages avg pos ≤20, ≥20 impr. | 5; 64 of 159 in 12-23 snapshot (29 with ≥20 impr.) | ≥7 |

## Last run (keep newest 3; older in ops/runs)
- 12-24 06Z run (Dec 24 ET) SC8 live 1b62f478: Grand Targhee cam tile + table say its public cam pictures haven't changed since Dec 9 (snowcam check Dec 24), only with no usable read, hidden after 14 days. Integrity FAIL (2 P2s) -> PASS_WITH_P3; persona 3.83 (clarity 4/4/4); design 4.0. NEXT: FORECAST re-read + G05 after 06:00 ET; 1 new trend flag.
- 12-24 05Z run (Dec 24 ET) daily this-week refresh a8a5021b (expired Dec 21-23 items drop); G13 rank 4 live 804cf6e4: SA family hotels car-totals and trust lines ≤30 words; persona 4.17, design 4.0, integrity PASS_WITH_P3 (2 cycles: "if its fee is extra" ambiguous -> "with its hotel fee"). NWS re-read skipped: WebFetch served a Dec 23 05Z stored copy. NEXT: FORECAST re-read and G05 sweep after 06:00 ET.
- 12-24 04Z run (Dec 23 ET) G13 rank 3 DC rooms catch line held on q/G13-dc-rooms: design avg 3.86 (imagery 3, pre-existing no first-screen photo). No release. NEXT: FORECAST re-read and G05 sweep after 06:00 ET Dec 24.
