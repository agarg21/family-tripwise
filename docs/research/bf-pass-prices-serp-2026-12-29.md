# D73 Black Friday pass prices: SERP check and data record (2026-12-29, operator run 01Z)

## SERP check (WebSearch, US, standard)
| Query | What ranks | Distinct job? |
|---|---|---|
| when do theme park Black Friday sales start | Sale round-ups and news (Attractions Magazine 2026, Orlando Weekly, ClickOrlando 2021-22, Haunted Attraction Network, Thrillzing, Laughing Place presale news, Fox 35) | Yes: lists announce sales; none compares presale vs Black Friday vs December prices for the same pass |
| best time to buy SeaWorld Fun Card | SeaWorld's own "reasons to buy" and sale blog pages, Krazy Coupon Lady, La Jolla Mom, Undercover Tourist | Yes: the operator and coupon pages say "buy in the sale"; no dated price history |

Decision: own URL per plan (/findings/theme-park-passes-black-friday-prices.html); not a section of the D72 offer list, which answers "could the offer be priced for 4", not "when was it cheapest".

## Data record
tools/page-generation/black-friday-pass-prices.json: 31 dated reads, each copied from its docs/research/deal-checks-* note (cited per row); no new fetches.
Differences from the plan table: Busch Gardens Tampa December reads in the notes are Dec 4, 11 and 18 (plan said "Dec 4 to 25"; Dec 25 was the banner file-name end, not a read). SeaWorld Orlando Dec 22 note gives $104.99 without the crossed-out price (shown_regular null).
