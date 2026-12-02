# STATE (operator working state; keep ≤8 KB; overwrite, don't append)

authority: owner-directed cloud scheduled task; hourly from 2026-10-27 10:00 until 2026-12-08 10:00 ET (owner 2026-10-29: hourly through the Black Friday deal window), then every 4 hours; ends 2027-01-15 17:00 America/New_York (extended by owner 2026-10-28)
caps: 1 transaction per run; daily_cap=none (owner 2026-10-27: no daily limit; the run cadence and the 90-minute lock are the only throttle)
today: 2026-12-02 transactions=11
run: {id: 2026-12-02T16:04Z, started_at: 2026-12-02T16:04Z}
last_public_release: 74706a92 G16 trend: NYC Gansevoort Forest free card + news line (live)
active: none

## Holds (what, unblock)
- Dated holds and re-reads: ops/HOLDS.md. Each run: `node tools/holds-due.mjs` (prints only what is due today ET).
- Each run, at claim (step 3): if https://familytripwise.com/release.json sha is newer than last_public_release (owner-session releases skip STATE), record it in the claim commit.
- Each run, before any ops commit: `node --test tools/ops-state.test.mjs` (QUEUE ≤12 KB; trim finished history, don't append).
- Muse 2026-12-02 answered (reviews/responses/2026-12-02-response.md); owner ask O55 (OWNER 8 KB).
- P3 fixes (one per run): untouched past single dates on Christmas pages (convert to dated parts: Metra When/kids Dec 5-13, Bricktacular drone Dec 5/12, Lightscape Family Nights Dec 9/16, Rock movies Dec 20-26, Lincoln Park 'Dec 21 and 28 not free Mondays', WonderFest 'Dec 24 and 31 holiday hours', Dec 25 'Not listed/Closed Dec 24 and 25', Macy's 'book from Nov 20'; Orlando kids Crayola Thanksgiving); Six Flags GA Good to know now only "no parking price" (merge into Costs extra); Jingle Jets When line still "Nov 27 to Dec 30"; SD jungle-bells/wild-holidays observed_on Nov 1 older than any source (separate item: shifts clocks); SD kids page zoo $ still "checked November 1" (same $); Grand Central train show expiry (runs to Feb 21: re-verify); BF soonest label "Earliest posted deadline" vs earlier unpriced line (persona P3: "Earliest priced deadline"). Ended deal pages: <title>/og:title ended marker; 4 v1 cruise ended pages onto the O54 template; one h1 label.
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
- 12-02 15:04Z released 74706a92 (live): G16 trend NYC Gansevoort Forest (Meatpacking District page read Dec 2): free card (open plazas, no ticket listed; end_unconfirmed, District says "Sunday, January 18" but Jan 18, 2027 is a Monday) + news line to Dec 9. 3 flags closed (Hyde Park mail center, Orlando KrampusFest not built). Integrity FAIL c1 (news credited "free" to District) -> PASS_WITH_P3 c2; persona 4.25; design 4.0. Next flags: Columbus Circle market (NYC), SA hospital donation days.
- 12-02 14:04Z released 28cd3ca3 (live): staleness sweep (D4) on 7 Christmas city pages. Generator: dates/table_when/answer_when/extra/cost_note take dated parts; validator checks parts reach end_on. Past one-offs gone (Alamo Nov 28, Thanksgiving closures, Nov kids nights, Dec 1 sensory) and lists now shrink daily (Summerlin nights left, Mickey's party, ZooLights). Integrity PASS_WITH_P3 c3, persona 4.0 c2 (4/4/4 all), design 4.0 c1. New trend flags (3) for next run.
- 12-02 13:04Z released ad33f628 (live): past-date clauses removed from 4 "Good to know" lines (SA Alamo Nov 28 closure, Chicago Garfield Thanksgiving, Busch Tampa Nov 13 lighting, Six Flags GA Nov 20 passholders). Manhattan menorah: no 2026 schedule (chabad.org listing undated). Integrity PASS_WITH_P3, persona 4.08 (clarity 4/5/4), design 4.0.
- 12-02 12:04Z released da09e5df (live): SD December Nights (Dec 4-5) card + /this-week/ item use the 2026 city Getting There guide (read Dec 2): free shuttles from City College/downtown/Little Italy, last to park 8:30 p.m., last back 10:15 p.m.; free City College garages; kids 18 and under ride MTS free (Youth PRONTO). Replaces the "2025 shuttles" caution. Integrity PASS_WITH_P3, persona 4.08 (clarity 4/4/4), design 4.0 (all c1; P3s fixed).
- 12-02 11:05Z released 1d7c1653 (live): G05 daily sweep. /this-week/ daily refresh had no change; queued Dec 3 posts (Mingei Skate Craft, JetBlue peak bags, Chicago ZooLights; cards 200). No queue had been written since Nov 25 (Nov 26-Dec 2 posted nothing): G05 must queue the next day each ET day. `changes` phases: JetBlue drops past Nov 19-30, Mingei drops Thanksgiving, ZooLights post gives Dec 14 booking time (Dec 7, 11 a.m. CT). Integrity PASS_WITH_P3 c2, persona 3.98 c2 (clarity 4 all), design 3.86 c2 (D34).
