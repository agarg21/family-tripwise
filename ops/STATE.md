# STATE (operator working state; keep ≤8 KB; overwrite, don't append)

authority: owner-directed cloud scheduled task; hourly from 2026-10-27 10:00 until 2026-12-08 10:00 ET (owner 2026-10-29: hourly through the Black Friday deal window), then every 4 hours; ends 2027-01-15 17:00 America/New_York (extended by owner 2026-10-28)
caps: 1 transaction per run; daily_cap=none (owner 2026-10-27: no daily limit; the run cadence and the 90-minute lock are the only throttle)
today: 2026-12-02 transactions=14
run: {id: 2026-12-02T20:04:44Z, started_at: 2026-12-02T20:04:44Z}
last_public_release: 8d1798f2 G16 NYE Chicago Children's Museum card (live)
active: none

## Holds (what, unblock)
- Dated holds and re-reads: ops/HOLDS.md. Each run: `node tools/holds-due.mjs` (prints only what is due today ET).
- Each run, at claim (step 3): if https://familytripwise.com/release.json sha is newer than last_public_release (owner-session releases skip STATE), record it in the claim commit.
- Each run, before any ops commit: `node --test tools/ops-state.test.mjs` (QUEUE ≤12 KB; trim finished history, don't append).
- Muse 2026-12-02 answered (reviews/responses/2026-12-02-response.md); owner ask O55 (OWNER 8 KB).
- P3 fixes (one per run): untouched past single dates on Christmas pages (convert to dated parts: Metra When/kids Dec 5-13, Bricktacular drone Dec 5/12, Lightscape Family Nights Dec 9/16, Rock movies Dec 20-26, Lincoln Park 'Dec 21 and 28 not free Mondays', WonderFest 'Dec 24 and 31 holiday hours', Dec 25 'Not listed/Closed Dec 24 and 25', Macy's 'book from Nov 20'; Orlando kids Crayola Thanksgiving); Six Flags GA Good to know now only "no parking price" (merge into Costs extra); SD jungle-bells/wild-holidays observed_on Nov 1 older than any source (separate item: shifts clocks); SD kids page zoo $ still "checked November 1" (same $); Grand Central train show expiry (runs to Feb 21: re-verify); BF soonest label "Earliest posted deadline" vs earlier unpriced line (persona P3: "Earliest priced deadline"). Ended deal pages: <title>/og:title ended marker; 4 v1 cruise ended pages onto the O54 template; one h1 label.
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
- 12-02 19:05Z released 8d1798f2 (live): G16 row 10 Chicago NYE: Chicago Children's Museum Winter Weeks of Play card (Dec 21-Jan 3; NYE open 10-2, dance party 11:15; $84 IL residents / $100 otherwise for 4; read Dec 2; year from 'Thursday, Dec. 31') + news line to Dec 9. Kohl NYE page = 2025, sold out (no card). Integrity PASS_WITH_P3, persona 4.33 (clarity 5/4/4), design 4.14. Flags closed: Club Med (countdown only), LEGOLAND CA (known), Mommy Poppins NYC (not granted). Deal flags RC (re-read Dec 5), NCL + SWO tickets Holiday Sale (re-read Dec 3) wait on weekly limit. NEXT: 4 new trend flags (NY Aquarium winter fest, Chicago SW tree lighting, College Park Holiday on the Drive Dec 3, Ballet SA Nutcracker).
- 12-02 18:04Z HELD (not merged): G09w Atlantis Cyber sale extended to Dec 8 (deal watch read Dec 2; page not re-fetched, weekly limit). Reopened deal check on q/G09w-atlantis-cyber-week (unpriced, not promoted). Integrity PASS_WITH_P3 c2, design 4.0 c2, persona FAIL 3.40 c2 (clarity 4/4/4; usefulness 3, share 2: no price). Owner ask O56 (release unpriced deal date fixes at persona<4?). 2 Atlantis flags closed; 5 flags left (RC, Club Med, SWO, NCL, LEGOLAND CA). NEXT: those flags, then NYC weekend list flag t-4c90027a2c.
- 12-02 17:05Z released da80cc20 (live): G16 high flag t-7480ba7020 Rockefeller lighting: NYC Christmas news line "Tree lighting tonight" (drops Dec 3) + card names NYC DOT closures (46th-52nd Sts, 5th/6th Aves; NYPD discretion; read Dec 2). NYPD 2017 advisory and 2025 tree article not used; daily tree hours still unknown. Integrity PASS_WITH_P3, persona 3.92 (clarity 4/5/4), design 4.0. NEXT: NYC weekend list flag t-4c90027a2c.
- 12-02 16:04Z released 4840f1b0 (live): SD Christmas page: Jingle Jets, Wild Holidays, Bricktacular When lines, table cells and Bricktacular fireworks line now dated parts (past Nov dates gone; lists step down). Flags closed: Columbus Circle market (no 2026 official page readable; held), SA hospital donation days (not an outing). Integrity PASS c2, persona 4.0, design 4.0. NEXT: high flag t-7480ba7020 Rockefeller tree lighting (tonight) + NYC weekend list flag.
- 12-02 15:04Z released 74706a92 (live): G16 trend NYC Gansevoort Forest (Meatpacking District page read Dec 2): free card (open plazas, no ticket listed; end_unconfirmed, District says "Sunday, January 18" but Jan 18, 2027 is a Monday) + news line to Dec 9. 3 flags closed (Hyde Park mail center, Orlando KrampusFest not built). Integrity FAIL c1 (news credited "free" to District) -> PASS_WITH_P3 c2; persona 4.25; design 4.0. Next flags: Columbus Circle market (NYC), SA hospital donation days.
- 12-02 14:04Z released 28cd3ca3 (live): staleness sweep (D4) on 7 Christmas city pages. Generator: dates/table_when/answer_when/extra/cost_note take dated parts; validator checks parts reach end_on. Past one-offs gone (Alamo Nov 28, Thanksgiving closures, Nov kids nights, Dec 1 sensory) and lists now shrink daily (Summerlin nights left, Mickey's party, ZooLights). Integrity PASS_WITH_P3 c3, persona 4.0 c2 (4/4/4 all), design 4.0 c1. New trend flags (3) for next run.
