# STATE (operator working state; keep ≤8 KB; overwrite, don't append)

authority: owner-directed cloud scheduled task; hourly (owner 2026-12-09: keep hourly); ends 2027-01-15 17:00 America/New_York (extended by owner 2026-10-28)
caps: 1 transaction per run; daily_cap=none (owner 2026-10-27: no daily limit; the run cadence and the 90-minute lock are the only throttle)
today: 2026-12-13 transactions=6
run: {id: 2026-12-13T11:04Z, started_at: 2026-12-13T11:04Z}
last_public_release: 6cad098d 12-13 10:3xZ G13 3 above-fold paragraphs ≤30 words (Busch Fun Card, SD itinerary, London) (live); before: 58129b49 G19 weekly resort facts
active: none

## Holds (what, unblock)
- D67 study past results (7afb9483): if the study receipts are re-priced before Dec 18 (Christmas) / Dec 25 (New Year), run `node tools/holiday-hotel-study-snapshot.mjs` in the same commit (test fails otherwise). P3s: answer box could add seen dates; past label ~33 words; box Christmas bullet repeats headline; range cells wrap at 390.
- Dated holds and re-reads: ops/HOLDS.md. Elf Experience NYC: ticket $ not on official site (Dec 7 copy); re-read elftheexperience.com from Dec 15. Each run: `node tools/holds-due.mjs` (prints only what is due today ET).
- Each run, at claim (step 3): if https://familytripwise.com/release.json sha is newer than last_public_release (owner-session releases skip STATE), record it in the claim commit.
- Each run, before any ops commit: `node --test tools/ops-state.test.mjs` (QUEUE ≤12 KB; trim finished history, don't append).
- Muse 12-11 + 12-12 answered (reviews/responses/2026-12-1[12]-response.md; asks A1/O55/O56 open). Size rule: holds-due prints headroom; a file under 10% left is trimmed in that run's ops commit (OWNER exempt until O55). Until O55: no new OWNER lines; owner asks go in that day's response "Asks".
- P3 fixes (one per run): Christmas single dates done (30ea48e8); Crayola Thanksgiving already self-drops (until Nov 27); Six Flags GA Good to know merged (c299b84d; P3s: no test for the no-watch branch, 'so check Santa photos' wording); SD jungle-bells/wild-holidays observed_on Nov 1 older than any source (separate item: shifts clocks); BF soonest label "Earliest posted deadline" vs earlier unpriced line (persona P3: "Earliest priced deadline"). Ended deal pages: <title>/og:title ended marker; 4 v1 cruise ended pages onto the O54 template; one h1 label.
- /this-week/: first run each ET day `node tools/this-week.mjs`, commit (deploy refreshes live). SD teens ticket $ (11-01): re-observe (kids page + itinerary done Dec 4).
- Zernio: FB only. Skips: Six Flags GA P2s; LEGOLAND NY unit_short "by Jan 2"; reword Air and Space, Bronx birds; Gaylord ice! (no $). SeaWorld SA queueable (11-22).
- resort-facts.yml: Dec 12 artifact (ran Dec 13 06:00Z) processed 12-13 (58129b49); next cron Sat Dec 19 (dispatch from Dec 20 17:31Z if missing).
- G13 audit: Mondays `node tools/page-audit.mjs --write`; Dec 7 list (ranks 1-40) done (SHAs + P3s: ops/runs). Until the Mon Dec 14 audit, take step 2 (live `node tools/page-audit.mjs` top). Open re-reads: hotel pages' July facts from Dec 15; Coronado beach, SeaWorld SD offers, Springs Preserve, FL pass page from Dec 16; Chicago CAF cruise Dec 21; NYC teens Dec 15. Shared q18-basis long line on 5 city stay pages: batch needs approval. Rhea picks 12-07 rows 1-4 done (ops/runs; row 4 P2 follow-up in G19).
- GSC: newest snapshot 12-13 (data to Dec 11); scoreboard refreshed 12-13 02Z. Every run whose claim sees a newer ops/gsc-snapshots/*.md updates this pointer AND the scoreboard numbers in its ops commit.

## Scoreboard (Mondays: newest ops/gsc-snapshots/*.md + live checks)
| Metric | Baseline 2026-10-27 | Target 2026-11-13 |
|---|---|---|
| 28-day clicks / impr. | 8 / 3,202 | ≥15; 44 / 10,134 to Dec 11 (12-13 snapshot) |
| Sitemap URLs indexed | 31/36; 12-13: 121/189 priority (flat 4 snapshots) | all or a reason |
| Past-due dates/samples | 7; 0 since Oct 27 | 0 |
| URLs <3 inbound links | 0 since Oct 27 | 0 |
| Pages avg pos ≤20, ≥20 impr. | 5; 51 of 116 in 12-13 snapshot (29 with ≥20 impr.) | ≥7 |

## Last run (keep newest 3; older in ops/runs)
- 12-13 10:0xZ G13 audit ranks 14-16: Busch Fun Card best-for (32→29 words), SD itinerary dates line (33→30), London catch (31→25), meaning kept. Live 6cad098d. Integrity PASS_WITH_P3; persona Busch 4.07, SD 4.08, London 3.75 (clarity ≥4) PASS; design 4.0 PASS_WITH_P3. NEXT: G05 /this-week/ after 06:00 ET; Muse 12-13.
- 12-13 09:0xZ G19 weekly resort facts (Dec 12 artifact, read Dec 13): 772 facts re-dated; Wisp 4-pack $319 to Dec 17, Jay Peak early-season $99/$79, Stratton free week now Mar 22-28 (Dec 5-11 hand line dated), Killington/Taos/Tamarack/Copper/Greek Peak re-quoted; lapsed Epic/Cyber sales removed. Live 58129b49. Integrity FAIL c1 (P1 Stratton hand line, P2 Wisp value) -> PASS_WITH_P3 c2; persona 3.7/3.9 clarity 4 PASS (guide); design 4.14 PASS_WITH_P3. Saks/Domino/Orlando Shakes/AIC Dec 13 re-reads: nothing new. NEXT: G05 /this-week/ after 06:00 ET; Muse 12-13.
- 12-13 08:0xZ G19 Winter Park Kids Ski Free (Dec 13 hold): deals page now free kids lift ticket (4-14) with all kids group lessons, book by Feb 28, 2027 (was Nov 30 / multi-week only); kid tile + kids table lead "Free with a kids lesson" (new optional `short` key, Winter Park only). Live 43ce49d4. Reviews: integrity PASS_WITH_P3 (cycle 2), persona 3.75 x3 clarity 4 PASS (guide), design 4.0 PASS_WITH_P3. NEXT: G05 /this-week/ after 06:00 ET; Muse 12-13; other Dec 13 re-reads (Saks, AIC, Orlando Shakes, SD Jingle Jets, Domino).
