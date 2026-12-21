# STATE (operator working state; keep ≤8 KB; overwrite, don't append)

authority: owner-directed cloud scheduled task; hourly (owner 2026-12-09: keep hourly); ends 2027-01-15 17:00 America/New_York (extended by owner 2026-10-28)
caps: 1 transaction per run; daily_cap=none (owner 2026-10-27: no daily limit; the run cadence and the 90-minute lock are the only throttle)
today: 2026-12-21 transactions=8
run: {id: 2026-12-21T14:04:09Z, started_at: 2026-12-21T14:04:09Z}
last_public_release: ac589198 12-21 Epic Universe pass public sale on /this-week/ and the Orlando kids guide; before: de4d7c39
active: none

## Holds (what, unblock)
- D67 study: if its receipts are re-priced before Dec 25 (New Year), run `node tools/holiday-hotel-study-snapshot.mjs` in the same commit (test fails otherwise).
- Dated holds and re-reads: ops/HOLDS.md. Each run: `node tools/holds-due.mjs` (prints only what is due today ET).
- Each run, at claim (step 3): if https://familytripwise.com/release.json sha is newer than last_public_release (owner-session releases skip STATE), record it in the claim commit.
- Each run: read the Open list in ops/data-requests.md for lines the pages side must act on (SC1 to SC4 done).
- Each run, before any ops commit: `node --test tools/ops-state.test.mjs` (QUEUE ≤12 KB; trim finished history, don't append).
- ROLLOVER: Dec 28 block cleared 12-18 (b2415cbe, rehearsed clean): once the Six Flags offers end Dec 27 the Black Friday page shows the Disneyland resident ticket, marked "on sale since December 1" (`later_offers` in black-friday.json), until Jan 15. From Jan 16 the page has no $ again: needs A5 (`past_season.recap_approved`, persona 3.40 vs 3.5; reviews/responses/2026-12-15) or another priced deal. If Disney ends the ticket sooner, the block returns that day. Dec 24, 28 and Jan 4 rehearsed clean 12-21. Jan 15 red: HOLDS Jan 4 G18 line. Mondays: `node tools/rollover-rehearsal.mjs 3 7 14` (commit first; about 1.5 min a day).
- Muse 12-11..12-18 answered (reviews/responses/; A3/A4/A5/A6/O55 open; O56 left only for Club Med). Unindexed 29 (12-17) = 25 ski, 3 SF Gold-at-Silver, Atlantis; recompute with each snapshot. Size rule: holds-due prints headroom; a file under 10% left is trimmed in that run's ops commit (OWNER exempt until O55). Until O55: no new OWNER lines; owner asks go in that day's response "Asks".
- P3 fixes (one per run): Christmas single dates done (30ea48e8); Crayola Thanksgiving already self-drops (until Nov 27); Six Flags GA Good to know merged (c299b84d; P3s: no test for the no-watch branch, 'so check Santa photos' wording); SD jungle-bells/wild-holidays observed_on Nov 1 older than any source (separate item: shifts clocks); BF soonest label "Earliest posted deadline" vs earlier unpriced line (persona P3: "Earliest priced deadline"). Ended deal pages: <title>/og:title ended marker; 4 v1 cruise ended pages onto the O54 template; one h1 label.
- G05 sweep done Dec 21 (95fd26a1), Dec 22 posts queued (2: DC rink, Orlando noon party); next sweep Dec 22 after 06:00 ET (Dec 23 posts; a deal fits, e.g. Six Flags Great Adventure; NYC First Day walk post held until its sign-up opens, persona 3.73): first run each ET day `node tools/this-week.mjs`, commit (deploy refreshes live). SD teens ticket $ (11-01): re-observe (kids page + itinerary done Dec 4).
- Zernio: FB only. Skips: LEGOLAND NY unit_short "by Jan 2"; reword Air and Space, Bronx birds; Gaylord ice! (no $). SeaWorld SA queueable (11-22).
- resort-facts.yml: Dec 19 artifact processed 12-19 (8928763e); next cron Sat Dec 26. 21 resorts' hand prices were re-read Dec 19 and hide Jan 19.
- G13 audit: Mondays `node tools/page-audit.mjs --write`; Dec 21 audit written (ops/page-quality/2026-12-21-audit.md; upcoming event dates no longer read as last year's checks): work it from rank 1 (Chicago hotels: one July 23 fact, 2 long paragraphs). Open re-reads: hotel pages' July facts from Dec 15; Coronado beach, SeaWorld SD offers, Springs Preserve, FL pass page from Dec 16. SA July 2026 review themes still to re-sample (QUEUE G18). Shared q18-basis long line on 5 city stay pages: batch needs approval. Rhea picks 12-07 rows 1-4 done (ops/runs; row 4 P2 follow-up in G19).
- GSC: newest snapshot 12-20, collected 15:42Z (data to Dec 18); scoreboard refreshed 12-20 16Z. Compare collected_at too: a file can be re-collected under the same name. Every run whose claim sees a newer ops/gsc-snapshots/*.md updates this pointer AND the scoreboard numbers in its ops commit.
- Dated QA checks use the Eastern day (85451aba). Rehearsed clean: Dec 18, 20, 21, 26 (4f721197). Jan 14-15 red: January hotel samples and the PV example stay expire (HOLDS Jan 4/Jan 8), and one page loses a quality check.

- PICKS 12-21 row 1 HELD: q/PICKS-1221-1 (827d7126, LEGOLAND NY ended page) waits for owner A7 (reviews/responses/2026-12-18): persona 4.00 without shareability, 3.60 with; integrity and design pass. If yes: merge main, regenerate, test, release, set the row's Status. Do not re-review or rebuild; picks are done until then.

## Scoreboard (Mondays: newest ops/gsc-snapshots/*.md + live checks)
| Metric | Baseline 2026-10-27 | Target 2026-11-13 |
|---|---|---|
| 28-day clicks / impr. | 8 / 3,202 | ≥15; 54 / 11,867 to Dec 18 (12-20 snapshot) |
| Sitemap URLs indexed | 31/36; 12-20: 164/190 priority | all or a reason |
| Past-due dates/samples | 7; 0 since Oct 27 | 0 |
| URLs <3 inbound links | 0 since Oct 27 | 0 |
| Pages avg pos ≤20, ≥20 impr. | 5; 53 of 145 in 12-20 snapshot (27 with ≥20 impr.) | ≥7 |

## Last run (keep newest 3; older in ops/runs)
- 12-21 13Z run (Dec 21 ET) G16 + news (live ac589198): Epic Universe passes went on sale to everyone today; /this-week/ and the Orlando kids guide say so, with when a pass beats tickets (Florida residents apart). Universal's cheapest day is ≈ $500 for 4, and Christmas 3-day costs show beside $1,188. Integrity PASS_WITH_P3 (c2), persona 3.67 and 3.92, design 4.1 and 4.0. NEXT: SC6 (ops/data-requests.md: wind chill and rain per ski day; rain at 36 resorts Dec 24, so before Dec 23), then G16; Dec 22 after 06:00 ET G05 sweep: Epic pass post is ready but its persona review is not done (Facebook full Dec 22).
- 12-21 12Z run (Dec 21 ET) G16 step 3 (live de4d7c39): Universal in Christmas week is ≈ $680 to $720 for 4 at the older parks, up to ≈ $920 at Epic, ≈ $1,808 to $1,912 for 3 days (we showed from ≈ $500 and $1,188); priciest-date ceilings for SeaWorld Orlando, Tampa, Knott's; Great Adventure 4-pack includes parking. Integrity PASS_WITH_P3, persona 3.92 both, design 4.1 and 4.0. Monday audit and rehearsal done. NEXT: G16; Dec 22 after 06:00 ET G05 sweep and the Dec 22 HOLDS re-reads.
- 12-21 11Z run (Dec 21 ET) G05 (live 95fd26a1): /this-week/ adds the DC indoor roller rink (≈ $74 for 4, also open Dec 22 and 23), a free New Year's Day walk in Queens and a San Antonio family hike (≈ $12); the DC Christmas page offers the rink for rainy Wednesday. Integrity: P2 fixed as asked after c2; persona 3.75 and 4.08, rink post 4.0; design 4.0 and 3.71. NEXT: Monday page audit and rollover rehearsal (tools/page-audit.mjs, tools/rollover-rehearsal.mjs), Monday scoreboard if a newer GSC snapshot lands; then G16.
