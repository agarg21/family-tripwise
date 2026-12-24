# QUEUE (work top to bottom; at most 15 items; finished items move to ops/runs as one line)
Format: status · size (S ≤1 run, M 1–2, L 2–3) · owner · gate.
G16 first (owner 11-24: holidays first), then R1, then G items; Q items only for live-site defects. Research: docs/research/growth-*-2026-10-28.md.

## G16 Holiday + Black Friday durable pages + trend fast lane (owner D32, 11-03: go all in)
open · L · owner: D32 Approved · gate: none; before G15/D23
No year in slugs; refreshed in place. 2) trend fast lane (docs/plan/trend-fast-lane.md): high flags pre-empt all but live defects; 3) theme-park holiday events (dates, family-of-4 cost, best nights for small kids); 5) one page per recurring offer (Fun Cards, Great Wolf, LEGOLAND passes). 6) Holiday calendar: docs/plan/holiday-calendar-2026.md; if nothing higher is due, take the earliest open row past its watch-from and mark it there. All 3 reviews per release. Normal flags: one per run. Re-reads: ops/HOLDS.md. Step 3 left: a second photo; EPCOT $816 (all adults) vs $806; Orlando fold P3s: summary 5 lines on phones (names plain); 'from' covers 2 unpriced shows; a pick past paid_fold could fold 1 row. (d) `christmas_open` live in NYC, Orlando, Chicago, DC, SA (c5a3d534); all leave after Dec 25. `forecast` lines live in 6 cities (HOLDS). P3s: weather line above the date rows on phones; forecast paragraphs to 30 words; one name for rain plans; 'More options' line 16 px with a 44 px tap area; Dec 24 dinner line (Chicago, Orlando); SA rain pick order (aquarium first). NYC tubing: a photo that shows tubing; shorter cards.

## G21 Analytics (owner D69, 12-24: take before G16, one-time)
open · M · owner: D69 Approved · gate: none
Steps 1-3 built on q/G21 (integrity PASS_WITH_P3; P3: no retention line until the owner records it); release waits for owner OK (auto mode blocked the push to main 12-24). Spec docs/plan/analytics-2026-12.md: 1) privacy page first; 2) GA4 tag G-NVMNHWJNWL in the shared head (prod host only, not under webdriver); 3) section_time tracker ported from cam-conditions-site; 4) daily totals-only ga-snapshot (property 571523088, existing GSC secret). Property, stream, Viewer and custom definitions already set up.

## R2 School breaks (D56; owner session; operator skips)
Spring-break deals page + CPS breaks: parked until January.

## R3 Authority (owner D66, 12-02; owner session; operator: D67 build only)
Plan docs/plan/authority-2026-12.md; 30-day: docs/plan/link-building-30-day-2026-12.md. Wave 1 sent 12-07. Order (timeliness): Christmas-weekend hotel jump (re-read, pitch); deal reality check; family ski day cost; Christmas Day open; family-room premium. Pitches/answers need per-message owner OK.

## R1 Review backlog (D44, docs/plan/review-backlog-2026-11.md)
open · M/step · owner: D44/D46 · gate: none
Left: 7 venue costs mostly JS-only; Great Wolf brand page gated (no family-of-4 price). D53 (after G16): A) one 'what's on now' line on each ended deal page (brand page, else /deals/); B) recurring-deal pages Royal Caribbean, Norwegian, MSC, Great Wolf, ended one-offs fold in (canonical, sitemap); C) re-read July dates on the 8 #12 pages, LV first.

## G19 Resort conditions pages (D47/D48; D64 sprint 11-29: 99 pages + /ski/ hub)
open · M · owner: D47/D48/D64 · gate: none
Counts: code only, daily (resort-status.json); first run each ET day updates status_* for not-yet-open resorts. D64: facts live in tools/page-generation/resort-research/<slug>.json (quote+url+date; spec docs/plan/ski-sprint-2026-11-29.md). Weekly (Sat) resort-facts.yml reads each resort's pages to an artifact; the next run downloads it (`gh run download -n resort-fact-pages`), re-quotes changed or new facts (ticket 'label | $' pairs first: family-of-4 totals), drops expired deals, runs tools/resort-research-check.mjs, then the normal QA/review/release. Facts hide 30 days after read for prices. New feed resorts get a research file, then a page. Next artifact Sat Dec 26. Hub P3s: "Kids info" header also covers weather, "Coldest resort" heads temperatures; a sleet-only day counts as no rain; later: open or new-snow marker and youngest lesson age per row. SC6 P3s: mark every day under about −20°F, name freezing rain in the bullet, 4-line caption, a 'driest days' bullet. SC4 P3s: "Not live" beside the date, say "yesterday", "New snow: couldn't tell" when missing, a low-confidence stake hides the last look. Open: Jackson Hole family cost. P3s: Stevens Pass `lift_hours` needs its own source/date. Ski tiles: Windham 'some dates sell out' into the ticket tile (30-word cap); ticket tile before an empty webcam tile; snow tile (P3 12-19): label covers past and coming snow, big totals in the headline; tests for `observedBySlug` and the page's live `observed_snow` pickup; a.m./p.m. breaks.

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
1) Mondays `node tools/page-audit.mjs --write` → ops/page-quality/<date>-audit.md. 2) Upgrade top-down (rest of things-to-do and itineraries) to the London layout and current reviews; source words per fact; one record per hotel. NYC teens: retire unused policy clocks (MoMA, ferry, OMNY, SPYGAMES, SUMMIT). Room pages LV, NYC done (`extras`/`fee`/`pool`, `top_picks`, `compare_note`, `crib` setup in <city>-room-setups.json; other 5 cities need a batch approval). NYC rooms P3: "Check live rate" is not a link. 3) Experiments in ops/experiments.md (titles only at 100+ impressions/28d). See plan.

## G09w Deal-watch flags (recurring; keep this item open)
open · S · owner: D15 Approved · gate: ops/deal-watch/flags.json has a pending flag (none → skip this item)
One flag (or one operator's batch of flags) per run, before other items; live-site defects still first. For each flag: `changed` → read the official page once unless read <7 days ago (then use the extract) (WebSearch on the operator's domain, then WebFetch), verify what changed, update or add the deal check (deal-checks.json + docs/research/deal-checks-*.md) and today's queue if worth sharing; `blocked`/`unreachable` → do not retry; note it in G05 carry. Then delete the flag from flags.json in the same commit. A flag is a lead. On a flags.json push conflict, merge (never rebase) and keep the watcher's other flags.
Deal template P3s (12-18): official link should be a button, section gaps over 48px, `photo_in_hero` (Tampa) for other deals whose h1 gives the price, share card: saving bigger. Tampa chip 'or 2 trips' omits 'over 2 weeks apart' (chip limit 30 characters; Black Friday page + share card). Re-reads: ops/HOLDS.md.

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
- Newsletter (owner 11-03: too early), analytics (revisit when G16 pages launch), press pitches (after G16 pages), Pinterest (later), YouTube, TikTok.
- Offline CLIs, source-governance pilot, evidence-batch tooling.
- New micro-calculators that only multiply typed numbers.
- Community drafts, outreach, monetization (need owner approval).
- Removing the SD meta-refresh stubs; CTR/title tests; FAQPage schema additions.
- Due-review research that changes nothing public.
