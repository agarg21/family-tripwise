# QUEUE (work top to bottom; at most 15 items; finished items move to ops/runs as one line)
Format: status · size (S ≤1 run, M 1–2, L 2–3) · owner · gate.
NOW (sprint to Jan 10, owner D71; owner session 12-27), after live defects, Muse P0/P1 and G09w: 1) G16 items dated on or before Dec 31 (New Year's Eve); 1b) deals (D77, docs/plan/wave-season-deals-2027.md): first the watch-list refresh, then each day one new verified deal check (G09/G11 rules) before the items below; 2) G25 interview box (owner wants it this week); 3) R3 builds in order: deal reality check (D72), Black Friday passes (D73), then /findings/ hub (D74); 4) G23 rows past watch-from (row 1 from Jan 2); then the picks row, Muse P2 and the rest top to bottom. G24 waits for the AI baseline. Q items only for live-site defects. Research: docs/research/growth-*-2026-10-28.md.

## G16 Holiday + Black Friday durable pages + trend fast lane (owner D32, 11-03: go all in)
open · L · owner: D32 Approved · gate: none; before G15/D23
No year in slugs; refreshed in place. 2) trend fast lane (docs/plan/trend-fast-lane.md): high flags pre-empt all but live defects; 3) theme-park holiday events (dates, family-of-4 cost, best nights for small kids); 5) one page per recurring offer (Fun Cards, Great Wolf, LEGOLAND passes). 6) Holiday calendar: docs/plan/holiday-calendar-2026.md; if nothing higher is due, take the earliest open row past its watch-from and mark it there. All 3 reviews per release. Normal flags: one per run. Re-reads: ops/HOLDS.md. P3 lists moved to ops/runs (12-28 01Z). 

## G23 Seasonal calendar Jan-May 2027 (owner D71, 12-27; takes over from G16 on Jan 1)
open · L · owner: D71 Approved · gate: none
docs/plan/seasonal-calendar-2027.md: earliest open row past its watch-from, one per run, same rules and reviews as G16. Sprint (docs/plan/sprint-2027-01.md) wants rows 1, 2 and 5 by Jan 10. Seasonal URLs stay live with dated results (lifecycle section).

## G24 AI-assistant visibility on-page (owner D71)
open · M · owner: D71 Approved · gate: owner session's baseline panel (sprint §4.1) names the fixes
Quick answer with numbers and read dates on key pages; ItemList/Dataset markup on studies; /llms.txt; one method page. Track GA AI-assistant sessions weekly.

## G25 Parent interview box on 10 hotel pages (owner D75, 12-27)
open · S · owner: D75 Approved · gate: privacy page line first (same release is fine)
Spec docs/plan/parent-interviews-2026-12.md: box after the first hotel list on <city>-family-hotels and <city>-family-hotel-rooms for NYC, Orlando, LV, DC, Chicago; form link with prefilled city + utm; GA click event; drops after 2027-01-31 or when the form says closed. Owner wants it live this week (families are booking Feb/spring break now). Normal QA, persona (guide bar) and design reviews.

## R2 School breaks (D56): moved into G23 (seasonal-calendar-2027.md), 12-27.

## R3 Authority (owner D66, 12-02; owner session; operator: D67 and D72 builds)
Plan docs/plan/authority-2026-12.md; 30-day: docs/plan/link-building-30-day-2026-12.md. Wave 1 sent 12-07. Order (timeliness): Christmas-weekend hotel jump (re-read, pitch); deal reality check; family ski day cost; Christmas Day open; family-room premium. Pitches/answers need per-message owner OK. Sprint 12-28 to 01-10: link experiments L1-L5 in docs/plan/sprint-2027-01.md §2. L1: build docs/plan/deal-reality-check-2027-01.md (owner D72). Then docs/plan/black-friday-pass-prices-2027-01.md (owner D73). When both are live: /findings/ hub, docs/plan/findings-section-2027-01.md (owner D74); its bar and curiosity check apply to all three pages.

## R1 Review backlog (D44, docs/plan/review-backlog-2026-11.md)
open · M/step · owner: D44/D46 · gate: none
Left: 7 venue costs mostly JS-only; Great Wolf brand page gated (no family-of-4 price). D53 (after G16): A) one 'what's on now' line on each ended deal page (brand page, else /deals/); B) recurring-deal pages Royal Caribbean, Norwegian, MSC, Great Wolf, ended one-offs fold in (canonical, sitemap); C) re-read July dates on the 8 #12 pages, LV first.

## G19 Resort conditions pages (D47/D48; D64 sprint 11-29: 99 pages + /ski/ hub)
open · M · owner: D47/D48/D64 · gate: none
Counts: code only, daily (resort-status.json); first run each ET day updates status_* for not-yet-open resorts. D64: facts live in tools/page-generation/resort-research/<slug>.json (quote+url+date; spec docs/plan/ski-sprint-2026-11-29.md). Weekly (Sat) resort-facts.yml reads each resort's pages to an artifact; the next run downloads it (`gh run download -n resort-fact-pages`), re-quotes changed or new facts (ticket 'label | $' pairs first: family-of-4 totals), drops expired deals, runs tools/resort-research-check.mjs, then the normal QA/review/release. Facts hide 30 days after read for prices. New feed resorts get a research file, then a page. Dec 26 artifact done (44ed5633); next Sat Jan 2. Leads: docs/research/resort-facts-reread-2026-12-26.md (Winter Park tubing sold-out done ffd9a9f1). Open: Jackson Hole family cost. Kid ticket ages dropped by numbersBacked (text has adult bands its quote lacks): attitash (fix builds its page for the first time: own run, D59 new-page reviews), jackson-hole, mad-river-mountain, northstar, powder-mountain, powderhorn; 3 per run (model c711bc17, wording 'Under N: no ticket listed on the page we read; ask the resort.'; move Mount Snow/Wilmot/Keystone to it). Bear Creek kids_ski_free (5 and under free) not shown: quote lacks '5' and kidTile returns the price tile first. Ski P3s (hub, Stevens Pass hours, tiles): ops/runs (12-25 05Z, 12-28 01Z).

## G20 Room-setup pages by city (owner D60, 11-28)
open · L (M per city) · owner: D60 Approved · gate: D8 budget
Model: tools/page-generation/room-setups-page.mjs (a city = a new <city>-room-setups.json with a `page` block in ROOM_SETUP_FILES). Live (SHAs, P3s, unread lists: ops/runs): NYC, Chicago, Orlando, LV, SD, Boston (next price pull: fix `match` for "... by Marriott" titles; Tudor Wharf rooms from Dec 19), DC 42cc2fb6. Next city: from room-setups-cities-demand-2026-11-28.md. Lead with suites, kitchens, 2-bedroom units. Store source words per room fact. NYC: add Broadway Plaza, Kixby. Orlando rooms page only: the LV price wording as a test (1 page; the other 5 wait for A6).

## G18 Hotel prices: weekend + holiday samples (owner D39, 11-05)
open · M · owner: D39 Approved (all hotel pages) · gate: D8 budget
Protocol docs/plan/hotel-price-samples.md; Weekly refresh (HOLDS G18 line). Next: SA July 26 review themes (own run). P2s: holiday "From" line leads with a second search's lower price (SD $221, Chicago $155); SD area page: move the five areas above the checklist form, plain words in it; drive times on area pages.

## G17 Reach: internal links + social formats (owner D37, 11-04)
open · M · owner: D37 Approved · gate: none; after G16 Black Friday follow-ups
Social: holiday-first; carousels; FB link in 1st comment. photos in ops/media/reel-photos.json (holiday shots for Christmas events only, no lit tree before lighting); hold list in ops/media/reels.json. All 3 reviews.

## Q21 Review system v2: fix repeat design issues once (owner 11-04)
open · M · owner: D23/D35 · gate: none; after Black Friday, before more G16 pages
Step 3 left: per-city photo sets (D17) so heroes are relevant, never repeated (home/SD kids left). All 3 reviews.

## D23 Design system restyle (owner 2026-10-30, D23 Approved)
open · L · owner: D23 Approved (batches, all pages) · gate: all 3 reviews per batch (docs/plan/design-review.md)
PV table withheld until a suite has an observed family price (persona 2.9; legalese); then add dc-ds. P3s: one free outdoor stop and a small photo per day; 'book first' list on DC; holiday box pushes Day 1 down on phones (gone Jan 4); long Zoo hours.

## G13 Quality program (owner D62, 11-29; docs/plan/quality-program-2026-12.md)
open · L · owner: D62 Approved · gate: none
1) Mondays `node tools/page-audit.mjs --write` → ops/page-quality/<date>-audit.md. 2) Upgrade top-down (rest of things-to-do and itineraries) to the London layout and current reviews; source words per fact; one record per hotel. NYC teens: retire unused policy clocks (MoMA, ferry, OMNY, SPYGAMES, SUMMIT). Room pages LV, NYC done (`extras`/`fee`/`pool`, `top_picks`, `compare_note`, `crib` setup in <city>-room-setups.json; other 5 cities need a batch approval). 3) Experiments in ops/experiments.md (titles only at 100+ impressions/28d). See plan.

## G09w Deal-watch flags (recurring; keep this item open)
open · S · owner: D15 Approved · gate: ops/deal-watch/flags.json has a pending flag (none → skip this item)
One flag (or one operator's batch of flags) per run, before other items; live-site defects still first. For each flag: `changed` → read the official page once unless read <7 days ago (then use the extract) (WebSearch on the operator's domain, then WebFetch), verify what changed, update or add the deal check (deal-checks.json + docs/research/deal-checks-*.md) and today's queue if worth sharing; `blocked`/`unreachable` → do not retry; note it in G05 carry. Then delete the flag from flags.json in the same commit. A flag is a lead. On a flags.json push conflict, merge (never rebase) and keep the watcher's other flags.
Deal template P3s: ops/runs (12-28 01Z). Re-reads: ops/HOLDS.md.

## G11 Deal content v3: spend-vs-save + concise (posting resumed 10-31, D12)
open · M · owner: D11/D15/D19/D21 Approved · gate: none; do first
v3 (AGENTS.md Content Standard): spend-vs-save card at the top of every deal page and post, concise top (validator: ≤30 words), stricter persona gate. Next: spend_save for the remaining deal pages, ≤3 per release (needs an observed "without" figure per deal); then make the card required for posting. --refresh current queues.

## G08 Post through Zernio
open · S · owner: D14 Approved · gate: none
Left: drop Meta/Pinterest paths.

## G09 Deal fast lane: first, verified, worth sharing
open · S · owner: D15/D16 Approved · gate: use only when a deal is verified on its official page today
`node tools/social-queue.mjs <today> --fast <check-id>` on a fresh main before release (caps hold, one deal a day, posted entries locked); same commit regenerates later queues + cards (`node tools/social-cards.mjs <date>`). 

## G05 Daily fresh sweep (recurring; keep this item open)
open · S per day · owner: D10/D11/D12 Approved · gate: none (G01 done)
First run after 06:00 ET each day: run `node tools/this-week.mjs` and commit if site/this-week changed; check the recurring sources (official pages first; news/deal sites as leads only), add newly verified items, remove expired ones, edit tools/page-generation/fresh-items.json (research: docs/research/this-week-items-*.md), refresh /this-week/ and /deals/ (tools/page-generation/deal-checks.json; record in docs/research/deal-checks-*.md; add new verified checks), and queue the next day's posts (`node tools/social-queue.mjs <date>`, `node tools/social-cards.mjs <date>`, then `node tools/social-reels.mjs <date>` and commit its .mp4/.jpg with the queue; regenerate a current queue whenever its records change): about 5–6 across all platforms Nov–Dec, 2–3 off-season, never filler.
No reels (D46). Beaches page only. Blocked (no unchanged retry): margaritavilleatsea BF, beaches.com/specials, MSC, Rockefeller tree, macys.com, Kalahari, Aulani, Hyatt Inclusive, Dollywood, Disney Cruise. 

## NOT NOW (do not select; the site itself is not frozen)
- G12 flight costs: waits for the SERPAPI_API_KEY (T3).
- Newsletter (owner 11-03: too early), Pinterest (later), YouTube, TikTok.
- Offline CLIs, source-governance pilot, evidence-batch tooling.
- New micro-calculators that only multiply typed numbers.
- Community drafts, outreach, monetization (need owner approval).
- Removing the SD meta-refresh stubs; CTR/title tests; FAQPage schema additions.
- Due-review research that changes nothing public.
