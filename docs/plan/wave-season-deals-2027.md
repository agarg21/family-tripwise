# Wave-season deals, Dec 28 2026 – Mar 31 2027 (owner D77, 2026-12-27)

Owner, 12-27: "yes lets do these, deal pages have been good for us I think." The holiday and Black Friday offers have ended: of 32 deal checks, only Disneyland's SoCal resident tickets (to Jan 15) stay live after Dec 27, and the last new check was added Dec 23. January to March is "wave season", when cruise lines and family resorts run their biggest offers, and several launch right after Christmas.

## What the operator does

1. **Daily deal lane.** Each ET day, after G09w flags and the G16 New Year's Eve items, the first transaction is one new or refreshed deal check, until one verified deal check has been released that day. Same rules as G09/G11: verified on the official page, spend-vs-save card for a family of 4 from observed figures (D21), promoted and posted only if it saves ≥5% (D22), expiry set, page-only otherwise. A day with no verifiable offer is a no-op, never filler.
2. **Watch list refresh (one transaction, first run that can).** In `ops/deal-watch/sources.json` (operator lane): add the official sale or offer hubs below after checking robots.txt; retire ended one-off URLs (Great Wolf fall flash sale, Sandusky November sale, Poconos early Black Friday, Atlantis fall-into-paradise and cyber-sale, Margaritaville Black Friday early access), each replaced by that operator's offers hub where one exists. Keep the README rules (official pages only, no deal or news sites, blocked sources stay blocked).
3. **Order of work:** family cruise lines from US ports first (3rd/4th guest free or kids-sail-free offers price well for 4), then Caribbean/Bahamas family resorts, then theme-park and water-park offers for spring break and summer.

## Leads seen 12-27 (third-party unless marked; verify on the official page before publishing anything)

| Operator | Lead | Seen on |
|---|---|---|
| Royal Caribbean | Offer terms list BOGO60 (60% off 2nd guest) for bookings Dec 8 – Jan 4; last year's wave sale ("All-In") started Jan 2 with free 3rd/4th guests on select sailings | royalcaribbean.com promotions terms (official, non-US page); TravelPulse, Jan 2026 |
| Carnival | Kids 18 and under free or reduced as 3rd/4th guest on select 2027–28 sailings, bookings Dec 17 – Feb 25 | cruisedirect.com (agency) |
| Norwegian | "Kids Sail Free" on select 2027 sailings; free 3rd & 4th guest on select sailings | ncl.com family and promotion-terms pages (official, some non-US) |
| Atlantis Paradise Island | "Winter Offer": up to 30% off 2+ nights, breakfast for two, $150 resort credit on 4+ nights; book Dec 23 – Jan 22, travel Jan 3 – Nov 21, 2027 | TravelPulse |

Candidate hubs to add to the watch list (operator confirms the exact URL and robots.txt): Carnival cruise deals, Royal Caribbean cruise deals (US), Atlantis offers/specials hub, Margaritaville at Sea current offers, LEGOLAND Florida deals. Already watched: NCL and Royal Caribbean promotion terms, Disney World and Disney Cruise offers, Universal, Great Wolf, Club Med, SeaWorld, Six Flags. Blocked earlier (no unchanged retry): MSC, beaches.com/specials, Kalahari.

## Pricing for a family of 4 (owner D79, 2026-12-28: "do both")

Dec 28's first check found nothing priceable: offer pages show "from" floors, not a family's price. Two lanes from now on.

**A. Daily lane: offers we can already price.** Theme-park tickets and passes, hotel-plus-ticket packages, ski lift and lesson deals, water-park resorts with posted rates. Look here first each day; cruises never block the day's check.

**B. Cruise test: one real sailing, read in headless Chromium.** Carnival first. Tested by the owner session 12-28 about 06:20 ET: robots.txt allows it, and the public search and itinerary pages opened normally (HTTP 200, no login, no form).

- Search: `https://www.carnival.com/cruise-search?numadults=2&numchildren=2&port=MIA&currency=USD&locality=1&sort=fromprice`
- Sailing: `https://www.carnival.com/itinerary/4-day-the-bahamas-cruise/miami/conquest/4-days/bhr?itinportcode=MIA&sailDate=02152027&numGuests=4&locality=1&currency=USD&roomType=IS`; change `numGuests` to 2 or 4. Wait about 12 seconds for the price.

| Carnival Conquest, 4 days, Miami, Mon Feb 15 – Fri Feb 19, 2027, inside room | Shown | Total |
|---|---|---|
| 2 guests | from $227 average per person, 2-person room | ≈ $454 |
| 4 guests | from $200 average per person, 4-person room | ≈ $800 |

Observed 12-28 by the owner session; the search page says taxes and fees are included (confirm on the sailing page). Rounded averages, so totals are approximate. The page did not ask the kids' ages. Not established: tips, flights, whether an offer is already in the price. These dates are NYC's midwinter recess (G23 row 5). Re-read before publishing.

Rules for B:
- Read public pages by URL only. Never press Start Booking, hold a cabin, enter a name, age, email or any other detail, or log in. A block, CAPTCHA or refusal ends that line for the test (Royal Caribbean's robots.txt already answered 403: skip it).
- At most 3 sailings per line per day, each URL once.
- **"With the deal"** = the dated 4-guest total. **"Without the deal"** needs its own observed figure for the same sailing, room and party: the line's own displayed regular price, or our earlier dated read from when the offer was not running. Never use 4 × the 2-guest rate as "without": extra guests usually cost less even with no offer, so it would invent a saving.
- No "without" figure → no saving claimed, no deal post (D21/D22). It may still ship as a labelled cost example ("a 4-day Bahamas cruise in February break ≈ $800 for 4, before tips and flights") on the February-break or cruise page.
- Report after the first released example or 3 failed tries: did the page open, was a "without" price found, is it worth extending to Norwegian and Margaritaville at Sea.

## Past deals list on /deals/ (owner D80, 2026-12-28)

Ended deal pages keep their URL and "Ended" label but /deals/ does not link to them. Add a collapsed "Past deals we checked" list at the bottom of /deals/, above "How we check": one row per ended check from deal-checks.json (company, offer, dates it ran, what it saved a family of 4 or "couldn't be priced"), newest first, each linking to its page, grouped by year once there are two. Generated from `expires_on`, so a deal moves there by itself. Do not change canonicals, the sitemap (D46) or indexability, and never word an ended offer as if it were still open. One transaction, normal QA and three reviews.

## Success bar (review Jan 11 with the sprint)

- At least 7 new verified deal checks by Jan 10, at least 4 of them real deals (≥5% for a family of 4).
- /deals/ never shows fewer than 3 live real deals after Jan 3.
- Monday analytics read (from Jan 4) reports deal-page sessions and clicks separately, so we can confirm deal pages keep earning their place.
