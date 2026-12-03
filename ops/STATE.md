# STATE (operator working state; keep ≤8 KB; overwrite, don't append)

authority: owner-directed cloud scheduled task; hourly from 2026-10-27 10:00 until 2026-12-08 10:00 ET (owner 2026-10-29: hourly through the Black Friday deal window), then every 4 hours; ends 2027-01-15 17:00 America/New_York (extended by owner 2026-10-28)
caps: 1 transaction per run; daily_cap=none (owner 2026-10-27: no daily limit; the run cadence and the 90-minute lock are the only throttle)
today: 2026-12-03 transactions=15
run: {id: 2026-12-03T20:04:34Z, started_at: 2026-12-03T20:04:34Z}
last_public_release: 57e939d1 G19 Stratton opening day Sat Dec 5 (live)
active: none

## Holds (what, unblock)
- Dated holds and re-reads: ops/HOLDS.md. Each run: `node tools/holds-due.mjs` (prints only what is due today ET).
- Each run, at claim (step 3): if https://familytripwise.com/release.json sha is newer than last_public_release (owner-session releases skip STATE), record it in the claim commit.
- Each run, before any ops commit: `node --test tools/ops-state.test.mjs` (QUEUE ≤12 KB; trim finished history, don't append).
- Muse 2026-12-03 answered (reviews/responses/2026-12-03-response.md). Until O55: no new OWNER lines; new owner asks go in that day's response "Asks".
- P3 fixes (one per run): untouched past single dates on Christmas pages (convert to dated parts: Lincoln Park 'Dec 21 and 28 not free Mondays', WonderFest 'Dec 24 and 31 holiday hours', Dec 25 'Not listed/Closed Dec 24 and 25', Macy's 'book from Nov 20'; Orlando kids Crayola Thanksgiving); Six Flags GA Good to know now only "no parking price" (merge into Costs extra); SD jungle-bells/wild-holidays observed_on Nov 1 older than any source (separate item: shifts clocks); SD kids page zoo $ still "checked November 1" (same $); Grand Central train show expiry (runs to Feb 21: re-verify); BF soonest label "Earliest posted deadline" vs earlier unpriced line (persona P3: "Earliest priced deadline"). Ended deal pages: <title>/og:title ended marker; 4 v1 cruise ended pages onto the O54 template; one h1 label.
- /this-week/: first run each ET day `node tools/this-week.mjs`, commit (deploy refreshes live). SD kids/teens ticket $ (11-01): re-observe after Dec 1.
- Zernio: FB only. Skips: Six Flags GA P2s; LEGOLAND NY unit_short "by Jan 2"; reword Air and Space, Bronx birds; Gaylord ice! (no $). SeaWorld SA queueable (11-22).
- G13 audit: Mondays `node tools/page-audit.mjs --write`, work the ranked list top-down (first: 11-30).
- GSC: newest snapshot 11-30 (data to Nov 28); scoreboard refreshed 12-02 (Muse 12-02 #4).

## Scoreboard (Mondays: newest ops/gsc-snapshots/*.md + live checks)
| Metric | Baseline 2026-10-27 | Target 2026-11-13 |
|---|---|---|
| 28-day clicks / impr. | 8 / 3,202 | ≥15; 39 / 7,129 to Nov 28 (11-30 snapshot) |
| Sitemap URLs indexed | 31/36; 11-30: 117/184 priority (60 new ski, 5 room pages unindexed) | all or a reason |
| Past-due dates/samples | 7; 0 since Oct 27 | 0 |
| URLs <3 inbound links | 0 since Oct 27 | 0 |
| Pages avg pos ≤20, ≥20 impr. | 5; 33 in 11-30 snapshot (109 page rows; 11-29 had 195) | ≥7 |

## Last run
- 12-03 19:05Z G19 hold: Stratton opening page re-read by hand Dec 3 (status page blocks the code reader): opening day now Sat Dec 5 (Dec 2 update; weather-dependent, lifts/trails/time not final) = Kids Ski Free Week start. 'Is it open?' tile: Not open yet, opens Sat Dec 5; Dec 5 neutral 'Target opening day'; old postponed status removed; Sources 'read Dec 3'. Live 57e939d1. Integrity PASS_WITH_P3, persona 3.67 (clarity 4/4/4; guide bar), design 4.0. NEXT: RC flag Dec 5, holds due.
- 12-03 18:04Z G16 hold: SD Skating by the Sea Nov-4 price (hide Dec 5) re-read Dec 3 on hoteldel.com (new URL /events/skating-by-the-sea/): $40-45 to Dec 17, $45 Dec 18-Jan 3, $35 value sessions unchanged (≈ $140-$180 for 4). New generator field cost_steps: low rises to $160 Dec 15, $180 Dec 18; value-session list drops past dates. Source lists Mon Dec 14 before noon vs 4 p.m. weekday opening: shown as 'check'. Live 92d3a5f1. Integrity c2 PASS_WITH_P3, persona 4.17 (clarity 4/5/4), design 4.0. NEXT: RC flag Dec 5, holds due.
- 12-03 17:05Z G16 hold: SA Christmas Nov-4 prices (hide Dec 5) re-read Dec 3: Illuminate $29.99/$26.99 +$3 fee, parking $20/free unchanged (≈ $126); Six Flags event page now has no $, daily-tickets page 'as low as $35' online + fee ≤$9.99 unchanged (from ≈ $140); unre-read $69 pass and elf sing-along dropped; toddler-price gap stated. 3 trend flags closed (museum director news, big band concert, Bungalower list: not granted before). Live 00122052. Integrity c2 PASS_WITH_P3, persona 4.2 (clarity 5/4/4), design 4.0. NEXT: SD skating $ (hide Dec 5), RC flag Dec 5.
- 12-03 16:04Z G16 hold: Chicago Morton Illumination Nov-4 price (hide Dec 5) re-read Dec 3: event page lists no prices; Oct 1 release unchanged ($22 adult start; railroad $9, parking $18): card keeps ≈ $88, "read Dec 3" (shows to Jan 2). Bowie80 Nordstrom trend flag closed (store pop-up). Live b32737ae. Integrity PASS_WITH_P3 (test P3s fixed), persona 3.83 (clarity 4/4/4), design 3.86 (D34). NEXT: SD skating / SA Illuminate+Six Flags $ (hide Dec 5), 3 new trend flags, RC flag Dec 5.
- 12-03 15:05Z G16 hold: DC Christmas Nov-4 prices (hide Dec 5) re-read Dec 3 on official pages: Bull Run $30-45/vehicle, ZooLights $10 (+parking $30/$40), Meadowlark $19/$23, Mt Vernon $58/$36 all unchanged; Mt Vernon stroller/wagon rule no longer on page (card now says so; blanket for lawn). Details on 3 cards keep Nov 4 reads (price_observed_on/extra_observed_on). Frontyard trend flag dropped (already covered; Bungalower fetch not granted). Live f2999188. Integrity c2 PASS_WITH_P3, persona 4.0 (clarity 4/4/4), design 3.86 (D34). NEXT: NYC trend flag t-522004bf6b (Nordstrom Bowie pop-up), SD skating/SA Illuminate+Six Flags/Chicago Morton $ (hide Dec 5), RC flag Dec 5.
- 12-03 14:04Z G16 hold: Orlando Christmas Nov-4 prices (hide Dec 5): Disney page Dec 3 says all 2026 Mickey's party nights sold out, no $: card 'Sold out' (new sold_out field: no $, sorts last, out of range, now $112-$360), pick + /this-week/ item dropped; Dazzling Nights $ re-read Dec 3 (unchanged $136 for 4). Live 757beea3. Integrity c3 PASS_WITH_P3, persona 4.17 (clarity 5/4/4), design 4.14. NEXT: trend flag t-1a8d4921df (Frontyard), other Nov-4 $ hiding Dec 5 (SD skating, SA Illuminate/Six Flags, DC Bull Run/ZooLights/Meadowlark/Mt Vernon, Chicago Morton), RC flag Dec 5.
