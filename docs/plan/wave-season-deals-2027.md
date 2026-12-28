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

## Success bar (review Jan 11 with the sprint)

- At least 7 new verified deal checks by Jan 10, at least 4 of them real deals (≥5% for a family of 4).
- /deals/ never shows fewer than 3 live real deals after Jan 3.
- Monday analytics read (from Jan 4) reports deal-page sessions and clicks separately, so we can confirm deal pages keep earning their place.
