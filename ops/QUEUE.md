# QUEUE (work top to bottom; at most 15 items; finished items move to ops/runs as one line)
Format: status · size (S ≤1 run, M 1–2, L 2–3) · owner · gate.
G16 first (owner 11-24: holidays first), then R1, then G items; Q items only for live-site defects. Research: docs/research/growth-*-2026-10-28.md.

## G16 Holiday + Black Friday durable pages + trend fast lane (owner D32, 11-03: go all in)
open · L · owner: D32 Approved · gate: none; before G15/D23
Evidence: docs/research/growth-strategy-2026-11-03.md. New URLs, no year in the slug, refreshed in place each season. Order (owner 11-03): 1) Black Friday/Cyber Monday deals page, spend-vs-save per offer, updated as offers drop; 2) trend fast lane (docs/plan/trend-fast-lane.md): treat ops/trend-watch/flags.json like deal-watch flags: high flags pre-empt all but live defects; same-day verified trend check + fast-lane post; 3) theme-park holiday events (dates, family-of-4 cost, best nights for small kids); 4) city holiday pages NYC, Chicago, SD, Orlando, SA, DC (lights, zoo lights, trains, Santa, parades; free vs paid, family-of-4 cost, ages, stroller, book-ahead; "New this week" on top); 5) one page per recurring offer (Fun Cards, Great Wolf, LEGOLAND passes). 6) Holiday calendar (owner 11-09): docs/plan/holiday-calendar-2026.md; when no higher step is due, take the earliest open row past its watch-from, one item per run, and mark its status there. Link from /this-week/ and /deals/. All 3 reviews per release. Step 2: normal flags one per run after a first check. Re-reads: ops/HOLDS.md. Step 3 adds: Disney, Universal, Knott's, Dollywood if readable. Fresh items may carry dated `changes`.

## R2 Owner-session sprint: ski, NYE, school breaks (D54/D56; operator skips)
NYC hotels test (title/H1 to query wording + licence-safe photos; NYC only, Chicago/SD controls, 4 weeks; plan 11-26): not started. 4 city ski + NYC tubing live. NYE: unannounced 11-25; recheck 12-08. School breaks: spring-break deals page + CPS breaks (docs/research 11-26).

## R3 Authority (owner D66, 12-02; owner session; operator: D67 build only)
Plan docs/plan/authority-2026-12.md; 30-day: docs/plan/link-building-30-day-2026-12.md. Wave 1 sent 12-07 (ops/outreach-2026-12.md); D67 past results live 7afb9483 (snapshot rule: STATE). Order (timeliness): Christmas-weekend hotel jump (re-read, pitch); deal reality check; family ski day cost; Christmas Day open; family-room premium. Pitches/answers need per-message owner OK.

## R1 Review backlog (D44, docs/plan/review-backlog-2026-11.md)
open · M/step · owner: D44/D46 · gate: none
Steps 1-6, 8, #12 done (ops/runs) · 7 venue family-of-4 costs: most JS-only/blocked (docs/research/holiday-venue-costs-2026-11-13.md); Stone Zoo, Jingle Jets, Boston Pops still unpriced (Pops 11-25; Dec 2) · #11 brand pages: 5 done; Great Wolf gated (no observed family-of-4 price); deck: 5 cards/weekday. D53 (after G16): A) one 'what's on now' line on each ended deal page (brand page, else /deals/); B) recurring-deal pages Royal Caribbean, Norwegian, MSC, Great Wolf, ended one-offs fold in (canonical, sitemap); C) re-read July dates on the 8 #12 pages, LV first.

## G19 Resort conditions pages (D47/D48; D64 sprint 11-29: 99 pages + /ski/ hub)
open · M · owner: D47/D48/D64 · gate: none
Status: code reads each status_page daily (resort-status.json; never by hand); first run each ET day updates status_* for not-yet-open resorts. D64: facts live in tools/page-generation/resort-research/<slug>.json (quote+url+date; spec docs/plan/ski-sprint-2026-11-29.md). Weekly (Sat) resort-facts.yml reads each resort's pages to an artifact; the next run downloads it (`gh run download -n resort-fact-pages`), re-quotes changed or new facts (ticket 'label | $' pairs first: family-of-4 totals), drops expired deals, runs tools/resort-research-check.mjs, then the normal QA/review/release. Facts hide 30 days after read for prices. New feed resorts get a research file, then a page. Open: P3 free-week tile: client-side expiry (until), Stratton 'Lift ticket prices' card silent on the free week; Jackson Hole family cost (needs youth $); Vail 'Can't tell' is DR1. Row 4 P2 done 56827781 (one 'No lift count today' label, action first, dated season-opening line; P3s ops/runs 12-08). Dec 5 read processed 12-06 (7abd1e4c); next Sat Dec 12. P3s 12-06: ops/runs/2026-12.md (G19 weekly).

## G20 Room-setup pages by city (owner D60, 11-28)
open · L (M per city) · owner: D60 Approved · gate: D8 budget
Model: tools/page-generation/room-setups-page.mjs (generic since 11-29: a city = a new <city>-room-setups.json with a `page` block, added to ROOM_SETUP_FILES; party fixed at 2 adults + 2 kids) + <city>-room-setups.json. Live (SHAs, P3s, unread lists: ops/runs): NYC, Chicago (Suiteness fills Hilton/Marriott bed gaps), Orlando (Staybridge = mcoub Universal Blvd: re-search price by that name; Art of Animation unread), LV, SD. Next Boston, then DC (docs/research/room-setups-cities-demand-2026-11-28.md). Lead with suites, kitchens, 2-bedroom units (bunk/2-queen demand is NYC-only). Store the source's exact words per room fact (NYC lesson). Build a city only with 10+ hotels with sourced facts. NYC follow-ups: add AC Downtown, Seville NoMad, Mint House 70 Pine, SpringHill Park Ave, Bayard (+ Broadway Plaza, Kixby); move NYC hotels page room facts (July) onto these records. Template P3s: ops/runs/2026-12.md.

## G18 Hotel prices: weekend + holiday samples (owner D39, 11-05)
open · M · owner: D39 Approved (all hotel pages) · gate: D8 budget
Protocol docs/plan/hotel-price-samples.md; sweep docs/plan/retros/2026-11-05-hotel-price-scenario.md. Weekly refresh (SHAs: ops/runs): NYC, Chicago, SD, SA Nov 21; DC, Boston, Orlando, Cancun (re-check hand-typed study skips), PV Nov 22; NYC + LV Dec 2 (owner session, R3); next NYC/Chicago/SD/SA from Nov 28; next SA re-price: re-read July 26 review themes/linked pages; LV MGM (4) + Hilton rooms facts still July 22 (labelled older, O50): re-read when reachable.

## G17 Reach: internal links + social formats (owner D37, 11-04)
open · M · owner: D37 Approved · gate: none; after G16 Black Friday follow-ups
1) Internal links live 11-04 (179c59ae). 2) Social: holiday-first; carousels; FB link in 1st comment. photos in ops/media/reel-photos.json (holiday shots for Christmas events only, no lit tree before lighting); hold list in ops/media/reels.json. All 3 reviews.

## Q21 Review system v2: fix repeat design issues once (owner 11-04)
open · M · owner: D23/D35 · gate: none; after Black Friday, before more G16 pages
Steps 1, 2, 4 live. Persona P2s: NYC/LV glance boxes, itinerary plan box at 1280. Step 3 left: per-city photo sets (D17) so heroes are relevant, never repeated; recheck LV stay file page; done pages in ops/runs. Left: home/SD kids (this-week c54b2093); hubs show top deal photo by design. All 3 reviews.

## D23 Design system restyle (owner 2026-10-30, D23 Approved)
open · L · owner: D23 Approved (batches, all pages) · gate: all 3 reviews per batch (docs/plan/design-review.md)
Released batches: ops/runs. PV table withheld until a suite has an observed family price (persona 2.9; legalese); then add dc-ds.

## G13 Quality program (owner D62, 11-29; docs/plan/quality-program-2026-12.md)
open · L · owner: D62 Approved · gate: none
1) Done 11-30 (0b10e37b): `node tools/page-audit.mjs --write` Mondays → ops/page-quality/<date>-audit.md. Unscored: price samples, 60-day merge flag, phone height; P3s: links_in counts nav, short price notes count as long paras. 2) Upgrade top-down (NYC hotels, Chicago hotels, SD stay, LV teens, NYC teens, rest of hotels/things-to-do, itineraries) to the London layout and current reviews; source words per fact; one record per hotel. 12-08: NYC hotels July facts not renewable from official pages (docs/research/nyc-hotels-stale-facts-reread-2026-12-08.md); next NYC re-price adds TRYP microwave + Marquis $150 parking and drops or re-sources the July sub-facts; audit skips closed <details> (0f0f36f4). 3) Experiments in ops/experiments.md (titles only at 100+ impressions/28d). See plan.

## G09w Deal-watch flags (recurring; keep this item open)
open · S · owner: D15 Approved · gate: ops/deal-watch/flags.json has a pending flag (none → skip this item)
One flag (or one operator's batch of flags) per run, before other items; live-site defects still first. For each flag: `changed` → read the official page once unless read <7 days ago (then use the extract) (WebSearch on the operator's domain, then WebFetch), verify what changed, update or add the deal check (deal-checks.json + docs/research/deal-checks-*.md) and today's queue if worth sharing (G09 scoring once built); `blocked`/`unreachable` → do not retry; note it in G05 carry. Then delete the flag from flags.json in the same commit. A flag is a lead. On a flags.json push conflict, merge (never rebase) and keep the watcher's other flags.
P2: 'Listed until' chip reads as deadline (all no-end-date deals). Re-reads: ops/HOLDS.md.

## G11 Deal content v3: spend-vs-save + concise (posting resumed 10-31, D12)
open · M · owner: D11/D15/D19/D21 Approved · gate: none; do first
v3 (AGENTS.md Content Standard): spend-vs-save card at the top of every deal page and post, concise top (validator: ≤30 words), stricter persona gate. Delivered: 7 deal cards; D22 (≥5% only posted/promoted). Next: spend_save for the remaining deal pages, ≤3 per release (needs an observed "without" figure per deal); then make the card required for posting. --refresh current queues.

## G12 Trip-cost data for the glance test
open · M · owner: D20 Approved · gate: none for hotels (DataForSEO); flights need the SERPAPI_API_KEY secret (owner T3)
Steps 1-4 done; Great Wolf/Atlantis no Google prices.

## G08 Post through Zernio
open · S · owner: D14 Approved · gate: none
Left: drop Meta/Pinterest paths.

## G09 Deal fast lane: first, verified, worth sharing
open · S · owner: D15/D16 Approved · gate: use only when a deal is verified on its official page today
Fast lane: `node tools/social-queue.mjs <today> --fast <check-id>` puts a deal observed today into today's queue at the next slot (≥20 min out). Run on a fresh main just before release. Caps hold, one deal a day (a pending deal gives way only to an equal or better one), and posted entries are locked. In the same commit, regenerate every later queue it reports and render the cards (`node tools/social-cards.mjs <date>`). Left: a real same-day use. Late fast deals: Threads/Pinterest only (O20).

## G05 Daily fresh sweep (recurring; keep this item open)
open · S per day · owner: D10/D11/D12 Approved · gate: none (G01 done)
First run after 06:00 ET each day: run `node tools/this-week.mjs` and commit if site/this-week changed; check the recurring sources (official pages first; news/deal sites as leads only), add newly verified items, remove expired ones, edit tools/page-generation/fresh-items.json (research: docs/research/this-week-items-*.md), refresh /this-week/ and /deals/ (tools/page-generation/deal-checks.json; record in docs/research/deal-checks-*.md; add new verified checks), and queue the next day's posts (`node tools/social-queue.mjs <date>`, `node tools/social-cards.mjs <date>`, then `node tools/social-reels.mjs <date>` and commit its .mp4/.jpg with the queue; regenerate a current queue whenever its records change): about 5–6 across all platforms Nov–Dec, 2–3 off-season, never filler.
No reels (D46). Beaches page only. Blocked (no unchanged retry): margaritavilleatsea BF, beaches.com/specials, MSC, Rockefeller tree, macys.com, Disneyland, Kalahari, Aulani, Hyatt Inclusive, Dollywood, Disney Cruise. 

## NOT NOW (do not select; the site itself is not frozen)
- Newsletter (owner 11-03: too early), analytics (revisit when G16 pages launch), press pitches (after G16 pages), Pinterest (later), YouTube, TikTok.
- Q09c lodging readability P3s (paused 11-03 for G16; P3 list in git history before 2026-10-31 13:00Z).
- Offline CLIs/"output isolation" work, source-governance pilot, evidence-batch tooling, NWS forecast pilot.
- New micro-calculators that only multiply numbers the parent types in.
- Community drafts, outreach, analytics, monetization (external actions; need owner approval anyway).
- Removing the SD meta-refresh stubs; CTR/title tests (≤60-char titles: R1); FAQPage schema additions.
- Due-review research that changes nothing public.
