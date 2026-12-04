# STATE (operator working state; keep ≤8 KB; overwrite, don't append)

authority: owner-directed cloud scheduled task; hourly from 2026-10-27 10:00 until 2026-12-08 10:00 ET (owner 2026-10-29: hourly through the Black Friday deal window), then every 4 hours; ends 2027-01-15 17:00 America/New_York (extended by owner 2026-10-28)
caps: 1 transaction per run; daily_cap=none (owner 2026-10-27: no daily limit; the run cadence and the 90-minute lock are the only throttle)
today: 2026-12-04 transactions=9
run: {id: 2026-12-04T17:04Z, started_at: 2026-12-04T17:04Z}
last_public_release: 52eedf7b SA Christmas page: New Braunfels Renaissance Faire card + weekend news lines (official read Dec 4; live)
active: none

## Holds (what, unblock)
- Dated holds and re-reads: ops/HOLDS.md. Each run: `node tools/holds-due.mjs` (prints only what is due today ET).
- Each run, at claim (step 3): if https://familytripwise.com/release.json sha is newer than last_public_release (owner-session releases skip STATE), record it in the claim commit.
- Each run, before any ops commit: `node --test tools/ops-state.test.mjs` (QUEUE ≤12 KB; trim finished history, don't append).
- Muse 2026-12-04 answered (reviews/responses/2026-12-04-response.md; ask A1 HOLDS 24 KB). Until O55: no new OWNER lines; new owner asks go in that day's response "Asks".
- P3 fixes (one per run): untouched past single dates on Christmas pages (convert to dated parts: Lincoln Park 'Dec 21 and 28 not free Mondays', WonderFest 'Dec 24 and 31 holiday hours', Dec 25 'Not listed/Closed Dec 24 and 25', Macy's 'book from Nov 20'; Orlando kids Crayola Thanksgiving); Six Flags GA Good to know now only "no parking price" (merge into Costs extra); SD jungle-bells/wild-holidays observed_on Nov 1 older than any source (separate item: shifts clocks); SD kids page zoo $ still "checked November 1" (same $); Grand Central train show expiry (runs to Feb 21: re-verify); BF soonest label "Earliest posted deadline" vs earlier unpriced line (persona P3: "Earliest priced deadline"). Ended deal pages: <title>/og:title ended marker; 4 v1 cruise ended pages onto the O54 template; one h1 label.
- /this-week/: first run each ET day `node tools/this-week.mjs`, commit (deploy refreshes live). SD teens ticket $ (11-01): re-observe (kids page + itinerary done Dec 4). SD where-to-stay Coronado ferry 'read Nov 1' (upgrade-page-data ~1528): re-date to Dec 4 read (P3).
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
- 12-04 16:04Z G16 trend flag New Braunfels Ren Faire: official pages read Dec 4 (Dec 4-6, 11-13; $15 Fri/$20 Sat-Sun, no kids' price; parking $5-$10); SA Christmas card ($60-$80 for 4, estimate) + news lines to Dec 13. Live 52eedf7b. Integrity c2 PASS_WITH_P3 (P3s fixed), persona 4.0 (clarity 4/4/4), design 4.0. KENS article fetch not granted. NEXT: 2 trend flags (DC lights, NYC attractions), RC flag Dec 5, holds due.
- 12-04 15:04Z G16 trend flags closed (no release): SA Krampus Parade (news only, no organiser/city 2026 page; tonight only; not small-kid fit) and Cedar Lakes Estate (Hudson Valley resort stay, out of NYC page scope). NEXT: New Braunfels Ren Faire flag, RC flag Dec 5, holds due.
- 12-04 14:04Z G16 trend (2 Orlando flags): Lake Eola city pages re-read Dec 4 (tree lighting, snow, train, Santa unchanged; new on card: Eola Wonderland light-and-music tree show nightly to Jan 6; movies East Lawn). Card checked Dec 4; news line Dec 4 only + Dec 5-6 weekend line. Live 81cd43f3. Integrity c2 PASS, persona 4.05 (clarity 5/4/4), design 4.0. Sensory Night Dec 13 lead (no time). NEXT: RC flag Dec 5, 3 trend flags, holds due.
- 12-04 13:05Z Muse 12-04 answered (6 Qs): GSC Dec 3 run was late, not failed (12-04 snapshot: 42 clicks/7,817 impr, 121/184 indexed); Vail Dec 2 artifact row routed as DR4; NYC/LV Dec 2 receipts move still open (G18, before Dec 8); lapsed cards drop at build. HOLDS/QUEUE trimmed. NPS flag: residents-only wording, no free day to Jan 31, no page uses it; flag deleted. NEXT: G18 NYC/LV re-price onto Dec 2 receipts, RC flag Dec 5.
- 12-04 12:04Z G09w flag LEGOLAND CA package: banner only ("Last Chance" Cyber Week, up to $110), matches Nov 30 read (ends Dec 6); no change; flag deleted. Trend flag SA vouchers closed (not travel). NEXT: NPS flag (wording only), RC flag Dec 5, holds due.
- 12-04 11:04Z G09w flag Club Med: offer page read Dec 4: book by Jan 5, 2027 (was Jan 4); early-summer wording dropped; Cyber Sale gone. Card update on q/G09w-clubmed: integrity PASS_WITH_P3 (c2), design 4.0, persona 3.4 (clarity 4/4/4; unpriced, usefulness 3, share 2) -> held for O56 (HOLDS). Flag deleted. NEXT: remaining flags (Legoland CA, NPS, RC from Dec 5), holds due.
