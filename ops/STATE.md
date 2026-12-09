# STATE (operator working state; keep ≤8 KB; overwrite, don't append)

authority: owner-directed cloud scheduled task; hourly (owner 2026-12-09: keep hourly); ends 2027-01-15 17:00 America/New_York (extended by owner 2026-10-28)
caps: 1 transaction per run; daily_cap=none (owner 2026-10-27: no daily limit; the run cadence and the 90-minute lock are the only throttle)
today: 2026-12-09 transactions=6
run: none
last_public_release: 501887f1 12-09 10:4xZ: SA kids things-to-do linked sources re-read (live)
active: none

## Holds (what, unblock)
- D67 study past results (7afb9483): if the study receipts are re-priced before Dec 18 (Christmas) / Dec 25 (New Year), run `node tools/holiday-hotel-study-snapshot.mjs` in the same commit (test fails otherwise). P3s: answer box could add seen dates; past label ~33 words; box Christmas bullet repeats headline; range cells wrap at 390.
- Dated holds and re-reads: ops/HOLDS.md. Elf Experience NYC: ticket $ not on official site (Dec 7 copy); re-read elftheexperience.com from Dec 15. Each run: `node tools/holds-due.mjs` (prints only what is due today ET).
- Each run, at claim (step 3): if https://familytripwise.com/release.json sha is newer than last_public_release (owner-session releases skip STATE), record it in the claim commit.
- Each run, before any ops commit: `node --test tools/ops-state.test.mjs` (QUEUE ≤12 KB; trim finished history, don't append).
- Muse 2026-12-07 answered (reviews/responses/2026-12-07-response.md; asks A1/O55/O56 open). HOLDS trim (a) done 12-07 (15,720). Dec 8 deploy dispatched 05:04Z, lapses verified live. Until O55: no new OWNER lines; owner asks go in that day's response "Asks".
- P3 fixes (one per run): Christmas single dates done (30ea48e8); Crayola Thanksgiving already self-drops (until Nov 27); Six Flags GA Good to know merged (c299b84d; P3s: no test for the no-watch branch, 'so check Santa photos' wording); SD jungle-bells/wild-holidays observed_on Nov 1 older than any source (separate item: shifts clocks); BF soonest label "Earliest posted deadline" vs earlier unpriced line (persona P3: "Earliest priced deadline"). Ended deal pages: <title>/og:title ended marker; 4 v1 cruise ended pages onto the O54 template; one h1 label.
- /this-week/: first run each ET day `node tools/this-week.mjs`, commit (deploy refreshes live). SD teens ticket $ (11-01): re-observe (kids page + itinerary done Dec 4).
- Zernio: FB only. Skips: Six Flags GA P2s; LEGOLAND NY unit_short "by Jan 2"; reword Air and Space, Bronx birds; Gaylord ice! (no $). SeaWorld SA queueable (11-22).
- resort-facts.yml: Dec 5 artifact processed 12-06 (7abd1e4c); next cron Sat Dec 12 (dispatch from Dec 13 17:31Z if missing).
- G13 audit: Mondays `node tools/page-audit.mjs --write` (12-07 done), work the ranked list top-down (ranks 1-12 done 12-08; next rank 16 NYC things to do with kids (12-07 list); SA kids P3s: sources para ~150 words (split by date), Six Flags $196 from Nov 1 vs Dec 5 "as low as $35" (re-price with teens), anchor links wrap at 390, "reserve" could read "free timed reservation"; SD itinerary P3s: beach-status lines could link the County status page, facts-list header omits Dec 8 beach checks; SA teens P3s: Six Flags $49 Nov 1 vs Dec 5 "as low as $35" (re-price with SeaWorld), sources para ~110 words; LV itinerary P3s: High Roller fact not in plans, facts note ~35 bold words, Bellagio/Shark Reef Aug 3 (MGM unreadable); SA stay P3s: Google basis line 33 words is shared by 5 stay glances (>3 pages; batch), sources intro ~150 words (split by date), Broadway row tall at 390, lede "midday return" jargon; SA itinerary P3s: facts intro ~60 bold words, dek 4 lines at 390, Alamo church hours repeat the Alamo hours line, Witte Christmas Eve/Day closures could be added; SA hotels P3s: Wild Oak setup ~90 words + date repeated (split to bullets), trust line as 2-item list, sources line split, Hyatts/Omni still Sept 5 (hyatt.com robots; Omni copies undated), review sample July 26 not re-read; Chicago teens cruise "Fri-Sun to Dec 20": re-read architecture.org river-cruise from Dec 21, drop or re-date the cruise $/season lines; NYC teens July 26 Broadway list/NYC Parks/photo license: Dec 8 re-reads failed, retry from Dec 15). Rank 4 P3s: July 23 "other sources" on Chicago kids (re-read Choose Chicago, CTA, Lakefront, fieldmuseum /visit, artic families, griffinmsi home, CAF cruise); cruise/beach items in December; starter Day 3 Shedd unpriced; glance "has family-of-4 estimates" (Shedd check live). Rhea picks (ops/seo-lead/picks-2026-12-07.md) rank right after G16: row 1 done 161323a5; row 2 done 610087e6; row 3 done d0964841; row 4 done 2b01cf57 (P2 disputed: ~46 pages lack a recent lift count, title promise; follow-up in G19). Row 3 P3s: pass guides could lead with a family-of-4 $; Beaches/Atlantis metas lost the company line; Six Flags "Listed until" wording. P3 (row 1): lone 5th card at 1280 on Chicago/NYC grids (auto-fit grid later); LV links could give drive time if the ski page records it.
- GSC: newest snapshot 12-08 (data to Dec 6); scoreboard refreshed 12-09. Pointer follows each new snapshot.

## Scoreboard (Mondays: newest ops/gsc-snapshots/*.md + live checks)
| Metric | Baseline 2026-10-27 | Target 2026-11-13 |
|---|---|---|
| 28-day clicks / impr. | 8 / 3,202 | ≥15; 41 / 9,079 to Dec 6 (12-08 snapshot) |
| Sitemap URLs indexed | 31/36; 12-08: 121/187 priority | all or a reason |
| Past-due dates/samples | 7; 0 since Oct 27 | 0 |
| URLs <3 inbound links | 0 since Oct 27 | 0 |
| Pages avg pos ≤20, ≥20 impr. | 5; 52 in 12-08 snapshot (29 with ≥20 impr.) | ≥7 |

## Last run (keep newest 3; older in ops/runs)
- 12-09 10:04Z G13 rank 15 SA kids things to do (live 501887f1): July 26 "other linked pages" gone: Junior Ranger (free, any age, book at Mission San José), Morgan's plan-your-visit, caverns home read Dec 9; Missions basicinfo -> fees (free, Nov 15); Six Flags home navigation-only (fetch not granted); 2 fold paras <=30 words. Integrity PASS_WITH_P3, persona 4.08 (clarity 4/5/4), design 4.0. NEXT: G13 rank 16 NYC kids; Meow Wolf drop check Dec 10.
- 12-09 09:04Z G13 rank 14 SD itinerary (live e62ea65b): July 31 "other sources" gone; Mission Bay + La Jolla Cove city pages and Balboa Park FAQs read (stored copies Dec 8): no fee listed, swimming areas/restrooms, Cove lifeguard station + seal rule; Balboa link -> FAQs. Integrity PASS_WITH_P3, persona 4.25 (clarity 4/5/4), design 4.0. NEXT: G13 rank 15 SA kids; Meow Wolf drop check Dec 10.
- 12-09 08:04Z G09w Great Wolf Sandusky/Poconos auto-club tile flags closed without fetch (generic tile re-added; checks ended; nothing on our pages). G05/JetBlue hold: legal/fees re-read Dec 9, within-24h peak $70/$85 now stated (was "at least" by arithmetic), card extends to Dec 30 (live cdef60cd, /this-week/ checked); today's queue regenerated (JetBlue 19:30 ET). Integrity PASS_WITH_P3, persona 4.2 (clarity 5/5/4), design 4.0. NEXT: G13 rank 14 SD itinerary; Meow Wolf drop check Dec 10.
