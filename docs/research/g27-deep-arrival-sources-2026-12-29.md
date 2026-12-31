# G27 step 1: Deep Arrival links replaced (owner D90), read 2026-12-29/30 UTC

Official pages looked up once each to replace the three deeparrival.com links in `tools/page-generation/holiday-cities.json`.

| Fact on page | Source now | Observed value | Change vs previous |
|---|---|---|---|
| Alexandria NYE fireworks are free (DC Christmas page, First Night card) | City of Alexandria news, published Dec 27: https://www.alexandriava.gov/news-citywide/2026-12-28/join-the-city-of-alexandria-for-free-new-years-eve-fireworks | Free; Waterfront Park, 1 Prince St.; 8 p.m. (remarks 7:50) and midnight; DASH and King Street Trolley drop within two blocks; Metro free 8 p.m.-2 a.m. | Was "per two local guides"; now the city |
| King Street Trolley hours (DC NYE "Getting to the fireworks" tip) | Visit Alexandria: https://visitalexandria.com/plan/king-street-trolley/ | Free; King Street-Old Town Metro to City Hall/Market Square; 11 a.m. to 11 p.m., seven days incl. holidays; no separate NYE hours | Was "normally to 11 p.m." per Deep Arrival; same hours, now official |
| First Night Day Party price | Ticket seller: https://tickets.thezebra.org/events/first-night-alexandria-12-31-2026 | Only a range "$0 – $16.50 (inc. fees)" across all First Night tickets; Day Party noon-5 p.m. at the Masonic Memorial; no per-type price, no free age | $11.50 each with fees (Deep Arrival, Dec 5) not found on any official page: kept as a named third-party claim in plain text, no link (D90 rule 3) |
| First Night official site / Visit Alexandria event / The Zebra Dec 5 and Dec 13 | firstnightalexandria.org/home, visitalexandria.com/events/first-night-alexandria-2026/, thezebra.org | No Day Party price on any | none |
| SeaWorld San Antonio Dec 24-25 hours "per two independent sites" | — | Fact already hidden after Dec 25 (`until`); Deep Arrival hours link dropped, Thrill Data (hours data, not a travel guide) kept | link removed |

New test: `tools/competitor-links.test.mjs` fails when any site/ page links a blocked domain (starts with deeparrival.com; add each domain as G27 clears it).
