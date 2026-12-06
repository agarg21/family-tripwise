# STATE (operator working state; keep ≤8 KB; overwrite, don't append)

authority: owner-directed cloud scheduled task; hourly from 2026-10-27 10:00 until 2026-12-08 10:00 ET (owner 2026-10-29: hourly through the Black Friday deal window), then every 4 hours; ends 2027-01-15 17:00 America/New_York (extended by owner 2026-10-28)
caps: 1 transaction per run; daily_cap=none (owner 2026-10-27: no daily limit; the run cadence and the 90-minute lock are the only throttle)
today: 2026-12-06 transactions=12
run: {id: 2026-12-06T17:04Z, started_at: 2026-12-06T17:04Z}
last_public_release: fc3877f6 Chicago Christmas: Lightscape re-read Dec 6 (costs fresh to Jan 3 close; 21+ nights Dec 10/Jan 1; Jingle Jam Santa nights) (live)
active: none

## Holds (what, unblock)
- Dated holds and re-reads: ops/HOLDS.md. Each run: `node tools/holds-due.mjs` (prints only what is due today ET).
- Each run, at claim (step 3): if https://familytripwise.com/release.json sha is newer than last_public_release (owner-session releases skip STATE), record it in the claim commit.
- Each run, before any ops commit: `node --test tools/ops-state.test.mjs` (QUEUE ≤12 KB; trim finished history, don't append).
- Muse 2026-12-06 answered (reviews/responses/2026-12-06-response.md; asks A1/O55/O56 open; HOLDS trim order in its Q1). Dec 7 ET first run: check /deals/ + BF page live for lapsed Dec 6 cards (build vs data bug). Until O55: no new OWNER lines; new owner asks go in that day's response "Asks".
- P3 fixes (one per run): Christmas single dates done (30ea48e8); Crayola Thanksgiving already self-drops (until Nov 27); Six Flags GA Good to know merged (c299b84d; P3s: no test for the no-watch branch, 'so check Santa photos' wording); SD jungle-bells/wild-holidays observed_on Nov 1 older than any source (separate item: shifts clocks); Grand Central train show expiry (runs to Feb 21: re-verify); BF soonest label "Earliest posted deadline" vs earlier unpriced line (persona P3: "Earliest priced deadline"). Ended deal pages: <title>/og:title ended marker; 4 v1 cruise ended pages onto the O54 template; one h1 label.
- /this-week/: first run each ET day `node tools/this-week.mjs`, commit (deploy refreshes live). SD teens ticket $ (11-01): re-observe (kids page + itinerary done Dec 4).
- Zernio: FB only. Skips: Six Flags GA P2s; LEGOLAND NY unit_short "by Jan 2"; reword Air and Space, Bronx birds; Gaylord ice! (no $). SeaWorld SA queueable (11-22).
- resort-facts.yml: Sat 15:23Z cron did not fire Dec 5 (last run Nov 29 17:30Z, dispatch). If still no Dec 5/6 run, `gh workflow run resort-facts.yml` from Dec 6 17:31Z (weekly fetch limit), then process the artifact per G19.
- G13 audit: Mondays `node tools/page-audit.mjs --write`, work the ranked list top-down (first: 11-30).
- GSC: newest snapshot 12-04 (data to Dec 2); scoreboard refreshed 12-06 (Muse 12-06 #3). Pointer follows each new snapshot.

## Scoreboard (Mondays: newest ops/gsc-snapshots/*.md + live checks)
| Metric | Baseline 2026-10-27 | Target 2026-11-13 |
|---|---|---|
| 28-day clicks / impr. | 8 / 3,202 | ≥15; 42 / 7,817 to Dec 2 (12-04 snapshot) |
| Sitemap URLs indexed | 31/36; 12-04: 121/184 priority | all or a reason |
| Past-due dates/samples | 7; 0 since Oct 27 | 0 |
| URLs <3 inbound links | 0 since Oct 27 | 0 |
| Pages avg pos ≤20, ≥20 impr. | 5; 53 in 12-04 snapshot (205 page rows) | ≥7 |

## Last run
- 12-06 16:04Z G16 hold Chicago Lightscape: garden main page + FAQ read Dec 6 (tickets page client_error): under $30 on many gold/blue/purple dates, $3 fee, parking $18/$25, 21+ Dec 10 + Jan 1, Santa nights now "Jingle Jam" Dec 9/16. Card observed Dec 6 (costs show to Jan 3 close). Live fc3877f6. Integrity PASS_WITH_P3, persona 3.67 (clarity 4/4/4), design 4.0 PASS; P3s fixed. AIC wreaths: no 2026 page (from Dec 13). Flags closed: t-c15c62e972 (adult spa), t-f593511a4d (Lightscape guide). NEXT: flag t-7ab9fc5bf1 (NYC lights itineraries, Mommy Poppins); resort-facts dispatch from 17:31Z; Dec 7 LEGOLAND re-reads.
- 12-06 15:04Z G16 hold Dyker tours: booking page read Dec 6: walking $35 pp (~90 min), bus $75/seat (~4 h), no child price, 'all tickets are sold out right now' + waitlist. Card line reworded, price fresh to Jan 5. Live d421dbef. Integrity PASS_WITH_P3 (2 fixed), persona 4.1 (clarity 4/5/4), design 4.0 PASS. Open trend flag t-c15c62e972 (adult silent bathhouse, normal). NEXT: that flag; resort-facts dispatch from 17:31Z; Dec 7 LEGOLAND re-reads.
- 12-06 14:04Z G16 hold Saks + trend flag (no release): saksfifthavenue.com 'Saks Holiday 2026' and NYC store page read Dec 6: no light show/window times or end date, so no NYC card (hold from Dec 13). Trend flag Nordic spa expansion (Secret NYC) closed: adult spa a flight from NYC, outside the NYC Christmas page's kids scope. NEXT: remaining Dec 6 holds; resort-facts dispatch from 17:31Z; Dec 7 LEGOLAND re-reads.
- 12-06 13:04Z G16 hold Carnival terms: specials terms read Dec 6: sale renamed "Future Fun Early Saver Cyber Sale" (PEH/GH7), same terms, Nov 27-Dec 7, no later sale; CYBERDEAL bundles need CHEERS! $45 pp/day (not used). BF card reworded + checked Dec 6. Live 9702e826. Integrity PASS_WITH_P3 (c2), persona page 3.73 (clarity 4/4/4; card-only 3.47 with shareability), design 3.86 PASS (D34). NEXT: remaining Dec 6 holds; resort-facts dispatch from 17:31Z; Dec 7 LEGOLAND re-reads.
- 12-06 12:04Z G16 holds NYC Herald carousel + Polar Express (Kingston): both official pages read Dec 6; prices unchanged (price_observed_on Dec 6); Herald market + rocking horse now listed Dec 4-Jan 2 (was Dec 2; shown as listed, not 'open'); Polar peak trains/times still unstated. Live 9cae1acd. Integrity FAIL c1 (P2 'open since') -> PASS_WITH_P3 c2; persona 4.17 (clarity 4/4/4); design 4.0 PASS. NEXT: Carnival terms, other due holds; resort-facts from 17:31Z; Dec 7 LEGOLAND re-reads.
