# Finding: holiday family travel deals, checked (sprint L1; owner D71)

Owner session, 2026-12-27. Source: tools/page-generation/deal-checks.json (32 checks, observed Oct 28 – Dec 23, 2026), totals from the live generator's own `spendSave` / `isRealDeal` (tools/page-generation/deals-pages.mjs), each computed on its own observation date. Recompute before release; numbers below are the 2026-12-27 run.

## The finding (headline candidates)

"The holiday deals that promised the most for families were the ones nobody could price." Of 32 family travel offers we checked on official pages this season (23 companies):

- **13 could not be priced for a family of 4 at all** from the official pages: every cruise (Royal Caribbean, Norwegian, MSC, Margaritaville at Sea), every all-inclusive (Beaches, Club Med), Great Wolf Lodge (3 offers), Atlantis (2) and Deer Valley. Typical wording: kids sail or stay free, but taxes, port fees, resort fees and the adults' fare are not shown for any named dates, so a family cannot see what it pays or saves.
- **19 could be priced; 18 saved at least 5%.** All were theme-park tickets, passes or a park package. Median saving 23% (about $127 for a family of 4); range 8% (Busch Gardens Williamsburg, 3 days) to 54% (Disneyland, 3 days, resident offer).
- **1 cost more:** the LEGOLAND California hotel + ticket package was about $17 (2.6%) more than booking the same night and park day separately.
- **The catch on passes:** every pass saving assumes 2–7 visits; a family that goes once saves nothing. Savings are tickets only; tax, parking and travel not counted.

## What the operator builds (QUEUE R3 build, after owner OK on this spec)

- One page, e.g. /deals/holiday-2026-deal-check.html (SERP check: "are holiday travel deals worth it" / "kids sail free worth it" style queries; record it). Top: the three numbers (13 unpriceable, 18 of 19 saved ≥5%, median 23%), the catch, then a table of all 32: company, offer type, observed date, without / with / save for a family of 4 with its unit (e.g. "3 park visits"), or "no family price shown" with the one missing item.
- CSV download of the same table (pattern: holiday-hotel-study CSV).
- Dated: "Checked Oct 28 – Dec 23, 2026; offers have ended." Lifecycle: keep live; refresh for Black Friday 2027.
- Integrity reviewer checks every number against deal-checks.json; persona and design reviews as for guide pages.

## Pitch (Rhea drafts; owner sends)

Consumer-money and travel-deal reporters, January "did holiday deals pay off / plan for 2027" angle. One line: "We tried to price 32 holiday travel deals for a family of 4. The 'kids sail free' kind couldn't be priced at all; plain theme-park pass sales saved a median 23%." Offer the CSV.
