# QUEUE (work top to bottom; at most 15 items; finished items move to ops/runs as one line)
Format: status · size (S ≤1 run, M 1–2, L 2–3) · owner · gate
NOW (sprint to Jan 10, owner D71; owner session 12-27), after live defects, Muse P0/P1 and G09w: 1a) G26 pages 3-5 after each day's 1b, at most one a day (Disney World next, Disney's own prices); 1c) G27 competitor links (D90): next LV non-generated pages; 1b) deals (D77, docs/plan/wave-season-deals-2027.md): each day one new verified deal check (G09/G11 rules) before the items below, offers priceable for 4 (D79 lane A); Dec 31: SWSD Fun Card re-opened a1265d8b (to Jan 1); 2) ski fixes, small mountains first (D84, docs/plan/ski-small-mountains-2027-01.md): S8 FIRST (D95): pilot 5 live 59e96220; rest built q/S8 f482cb0b, HELD on design avg 3.86 (old imagery; owner ask ops/runs 01-02 01Z) (S8_PAGES -> every page; box is per read, titles from resort-no-status.json; `node tools/ski-status-list.mjs --write` Mondays after `git fetch --shallow-since`; ops/runs 01-02 00Z); done: R4, R5, R7, R8, R10, S2, S4, S5 (ops/runs); after the 18:30Z read: S1c (3 live; rest docs/research/ski-posted-hours-2026-12-30.md; re-reads from Jan 4), S1d done 3ccc23f3 (Bromley, Lutsen parse from Jan 2; Bear Creek, Tamarack bare numbers and Massanutten script: no parser; check Jan 2 log 'with a lift count' ≥34); S3 built on q/S3 (held: persona, thin pages 'Check the resort'; ops/runs 01-01 23Z); then S7 (pilot, morning read 9:10-9:45 ET, `first_lift` live: ops/runs 12-31; next D86 labels), S3, other R rows (owner session does S6); 3) R3 builds (/findings/ 7211c9ca; BF passes c5dc6100): Kids-sail-free reads (Carnival only, 3 a day; docs/research/carnival-kids-sail-free-reads-2026-12-31.md; ask A9); next R3 finding per findings-routine-2027-01.md; 4) G23 rows past watch-from (row 1 from Jan 2); 5) itineraries (D83): all 7 cities done to step 3 (ops/runs 12-31..01-01); then the picks row, Muse P2 and the rest top to bottom. G24 unblocked: baseline docs/research/ai-assistant-baseline-2027-01-01.md, its to-do 1 (dated pass prices, SeaWorld Orlando first), then 2 (Chicago rooms for 5), after S8. Q items only for live-site defects.

## G16 Holiday + Black Friday durable pages + trend fast lane (owner D32, 11-03: go all in)
open · L · owner: D32 Approved · gate: none; before G15/D23
No year in slugs; refreshed in place. Trend fast lane (docs/plan/trend-fast-lane.md): high flags pre-empt all but live defects; normal flags one per run. One page per recurring offer; calendar rows docs/plan/holiday-calendar-2026.md. All 3 reviews. Re-reads: ops/HOLDS.md.

## G27 No links to competing travel guides (owner D90, 12-29)
open · M · owner: D90 Approved (pages that have them, this change only) · gate: none
docs/plan/no-competitor-links-2026-12-29.md. Live through b9de0e2e (ops/runs 12-29/12-30). List: tools/page-generation/competitor-guides.mjs (domain or domain/path entries); vegasexperience.com is Fremont Street Experience (official). Ski: docs/research/g27-ski-city-status-2026-12-30.md. LV done. Named-only facts left (Universal Bronze, Griffin MSI, Adventuredome $) have no readable official page; the rest expire with Christmas pages. Next: re-try those official pages after Jan 6, else close. Tests + integrity + live check (D85.1).

## G23 Seasonal calendar Jan-May 2027 (owner D71, 12-27; takes over from G16 on Jan 1)
open · L · owner: D71 Approved · gate: none
docs/plan/seasonal-calendar-2027.md: earliest open row past its watch-from, one per run, same rules and reviews as G16. Sprint (docs/plan/sprint-2027-01.md) wants rows 1, 2 and 5 by Jan 10. Seasonal URLs stay live with dated results (lifecycle section).

## G26 Cheapest-time pages (owner D87, 12-29)
open · L (S-M per page) · owner: D87 Approved (these 5 URLs) · gate: none; page 5 needs Disney's own prices
Spec with titles, answers and order: docs/plan/cheapest-time-pages-2027-01.md. Live: NYC, LV, Hawaii, Cancun (cheapest-time-page.mjs PLACES; P3s ops/runs 12-29..12-31). Next: Disney World (rooms + tickets from Disney's own pages, else hold). Jan 1: no readable dated theme-ticket price on Disney's pages (water-park tickets only): held; try another official Disney page from Jan 8. Data: docs/research/dataforseo-g26-cheapest-time-2026-12-29.json (`comparisons`). Guide bar (D28), all 3 reviews; monthly price refresh.

## G24 AI-assistant visibility on-page (owner D71)
open · M · owner: D71 Approved · gate passed 1-1: docs/research/ai-assistant-baseline-2027-01-01.md
Quick answers with read dates; ItemList/Dataset markup; /llms.txt; method page. Baseline order: rooms-for-5 answer (`page.rooms_for_5`): Chicago b1dcaf82, Orlando 340a7d9f, LV 3e5a5714 (fee column, fold over 5), SD 925ba301, Boston 7a85f9fa, DC 8aceae49 live (all 7 rooms pages with one done); next SeaWorld Orlando pass price history.

## R3 Authority (owner D66, 12-02; owner session; operator: D67 and D72 builds)
Plans: docs/plan/authority-2026-12.md, link-building-30-day-2026-12.md, sprint-2027-01.md §2 (L1-L5). Pitches need per-message owner OK. Live: L1 befbac30, /findings/ 7211c9ca, D73 pass prices c5dc6100 (pitch: Rhea drafts, owner sends); findings-section-2027-01.md bar and curiosity check apply. New findings and publicity: docs/plan/findings-routine-2027-01.md (owner D78).

## R1 Review backlog (D44, docs/plan/review-backlog-2026-11.md)
open · M/step · owner: D44/D46 · gate: none
D53 (after G16): A) one 'what's on now' line on each ended deal page (brand page, else /deals/); B) recurring-deal pages Royal Caribbean, Norwegian, MSC, Great Wolf, ended one-offs fold in (canonical, sitemap); C) re-read July dates on the 8 #12 pages, LV first.

## G19 Resort conditions pages (D47/D48/D84: keep the 85, no new ones)
open · M · owner: D47/D48/D64 · gate: none
Counts by code daily. Facts: resort-research/<slug>.json (quote+url+date). Sat resort-facts.yml artifact (`gh run download -n resort-fact-pages`): re-quote changed facts, drop expired deals, resort-research-check.mjs, QA/review/release; prices hide 30 days after read. Next Sat Jan 2. Open facts and ski P3s: ops/runs (12-25 05Z, 12-28 01Z/16Z).

## G20 Room-setup pages by city (owner D60, 11-28)
open · L (M per city) · owner: D60 Approved · gate: D8 budget
Model: room-setups-page.mjs (<city>-room-setups.json + ROOM_SETUP_FILES). Live: NYC, Chicago, Orlando, LV, SD, Boston, DC (details ops/runs). Next city: room-setups-cities-demand-2026-11-28.md. Suites, kitchens, 2-bedroom first; source words per room fact. NYC: add Broadway Plaza, Kixby. Orlando rooms page only: the LV price wording as a test (1 page; the other 5 wait for A6).

## G18 Hotel prices: weekend + holiday samples (owner D39, 11-05)
open · M · owner: D39 Approved (all hotel pages) · gate: D8 budget
Protocol docs/plan/hotel-price-samples.md; weekly refresh: HOLDS. SA July 26 review-themes re-sample held on ask A11 (R4). P2s: ops/runs (12-29 20Z).

## G17 Reach: internal links + social formats (owner D37, 11-04)
open · M · owner: D37 Approved · gate: none; after G16
Social: holiday-first; carousels; FB link in 1st comment. Media: ops/media/. All 3 reviews.

## R4 Family-only hotel reviews: research (owner D82, 12-28)
waiting · S · owner: D82 Approved (research only) · gate: owner ask A11 (reviews/responses/2026-12-31 Asks)
Steps 1-3 done 01-01: docs/research/family-reviews-sources-2027-01-01.md (ask Nuitee; drop Booking/Expedia/Tripadvisor). Step 4 (coverage test) only after a written Nuitee yes and the owner's LiteAPI key.

## Q21 Review system v2: fix repeat design issues once (owner 11-04)
open · M · owner: D23/D35 · gate: none; after Black Friday, before more G16 pages
Step 3 left: per-city photo sets (D17) so heroes are relevant, never repeated (home/SD kids left). All 3 reviews.

## D23 Design system restyle (owner 2026-10-30, D23 Approved)
open · L · owner: D23 Approved (batches, all pages) · gate: all 3 reviews per batch (docs/plan/design-review.md)
PV table withheld until a suite has an observed family price (persona 2.9); then add dc-ds. P3s: ops/runs (12-28 16Z).

## G13 Quality program (owner D62, 11-29; docs/plan/quality-program-2026-12.md)
open · L · owner: D62 Approved · gate: none
Mondays: D85 spot check (10 random live pages, first Jan 4) and `node tools/page-audit.mjs --write`. Upgrade top-down to the London layout, current reviews, source words per fact (open steps: ops/runs 12-29 20Z). Experiments: ops/experiments.md (titles at 100+ impr./28d).

## G09w Deal-watch flags (recurring; keep this item open)
open · S · owner: D15 Approved · gate: ops/deal-watch/flags.json has a pending flag (none → skip this item)
One flag (or one operator's batch) per run, before other items. `changed` → read the official page once (or the <7-day extract), verify, update the deal check (deal-checks.json + docs/research/deal-checks-*.md) and the queue if worth sharing; `blocked`/`unreachable` → no retry, note in G05. Delete the flag in the same commit. A flag is a lead. flags.json conflicts: merge, keep the watcher's flags.
Re-reads: ops/HOLDS.md.

## G11 Deal content v3: spend-vs-save + concise (posting resumed 10-31, D12)
open · M · owner: D11/D15/D19/D21 Approved · gate: none; do first
v3: spend-vs-save card atop every deal page and post, concise top (≤30 words). Next: spend_save for the remaining deal pages, ≤3 per release (needs an observed "without" figure per deal); then make the card required for posting. --refresh current queues.

## G08 Post through Zernio
open · S · owner: D14 Approved · gate: none
Left: drop Meta/Pinterest paths.

## G09 Deal fast lane: first, verified, worth sharing
open · S · owner: D15/D16 Approved · gate: use only when a deal is verified on its official page today
`node tools/social-queue.mjs <today> --fast <check-id>` on fresh main (caps, one deal a day); same commit regenerates later queues + cards.

## G05 Daily fresh sweep (recurring; keep this item open)
open · S per day · owner: D10/D11/D12 Approved · gate: none (G01 done)
First run after 06:00 ET: `node tools/this-week.mjs` (commit if changed); check recurring sources (official first), add verified items, drop expired (fresh-items.json; docs/research/this-week-items-*.md), refresh /this-week/ and /deals/, queue next day's posts (social-queue, social-cards, social-reels <date>; commit media with the queue): 5–6 a day Nov–Dec, 2–3 off-season, never filler. Note surprises/price errors in ops/findings-ideas.md (D78).
Blocked (no unchanged retry): margaritavilleatsea BF, beaches.com/specials, MSC, Rockefeller tree, macys.com, Kalahari, Aulani, Hyatt Inclusive, Dollywood, Disney Cruise, royalcaribbean.com/cruises.

## NOT NOW (do not select; the site itself is not frozen)
- G12 flight costs: waits for the SERPAPI_API_KEY (T3).
- Newsletter (owner 11-03: too early), Pinterest (later), YouTube, TikTok.
- Offline CLIs, source-governance pilot, evidence-batch tooling.
- New micro-calculators that only multiply typed numbers.
- Community drafts, outreach, monetization (need owner approval).
- Removing the SD meta-refresh stubs; CTR/title tests; FAQPage schema additions.
- Due-review research that changes nothing public.
