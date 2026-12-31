# Cheapest time, Cancun: which compared resorts take kids (read 2026-12-31)

For G26 page 4 (docs/plan/cheapest-time-pages-2027-01.md: "Check each named resort takes kids; adults-only resorts come out, then recompute"). Prices: `searches` cun-* in docs/research/dataforseo-g26-cheapest-time-2026-12-29.json (Google hotel listings, seen Dec 29, 2 adults + kids 5 and 8, one room, 5 nights, before taxes and fees; Google does not show whether the rate is all-inclusive for all four).

## Age rules read on the resorts' own pages (Dec 30-31 copies)

| Resort (receipt title) | Source | Observed | Result |
|---|---|---|---|
| Hotel Riu Cancun | riu.com/en/hotel/mexico/cancun/hotel-riu-cancun | "Adults-only all-inclusive hotel"; meta "18+" | OUT |
| Hotel Riu Palace Las Americas | riu.com/en/hotel/mexico/cancun/hotel-riu-palace-las-americas | "an Adults Only resort with 24-hour All Inclusive service" | OUT |
| Hotel Riu Caribe | riu.com/en/hotel/mexico/cancun/hotel-riu-caribe | "Hotel for the whole family", children's pool, RIU Land for kids | kids OK |
| Hotel Riu Palace Peninsula | riu.com/en/hotel/mexico/cancun/hotel-riu-palace-peninsula | FAQ "a family-friendly resort that caters to all ages" (Elite Club area adults-only) | kids OK |
| Iberostar Selection Cancún | iberostar.com/en/hotels/cancun/iberostar-selection-cancun/ | Star Camp "for kids from 4 to 15 years old"; family rooms | kids OK |
| Crown Paradise Club Cancún | cc.crownparadise.com/en/kids-family-experience | "Family resort focused on kids' fun"; Kids Paradise Club ages 4 to 12 | kids OK |
| All Ritmo Cancun Resort & Waterpark | allritmocancun.com/en/parque-acuatico | "fun for all ages", family pool | kids OK |
| Wyndham Grand Cancún All Inclusive | wyndhamgrandcancun.com/en/kids-club.html | Kids' Club "exclusive space for children" (ages field blank) | kids OK |
| Grand Oasis Cancún | oasishoteles.com/en/hotels/grand-oasis-cancun/kiddo-zone | KiddO Zone kids' area, family pool (no ages) | kids OK |

Not read yet (no adults-only label known; read before naming any of them on the page): Hard Rock Hotel Cancun (official URL now hotel.hardrock.com/cancun/), Sandos Cancun, Paradisus Cancún, Dreams Sands, Seadust (no official site found by search), Ocean View Cancun Arenas, Park Royal Beach / Grand Park Royal, Occidental Tucancún / Costa Cancún, Hotel Emporio, Fiesta Americana Condesa, AVA, Hyatt Ziva (see cancun-ziva-club-age-2026-10-11.json), The Royal Sands, Westin Lagunamar, Sunscape, Sunset Royal, Dos Playas.

## Recomputed comparison, the two adults-only RIU resorts removed (base May 8-13)

Same method as the receipt (each hotel against itself; median change; median nightly at the date vs the same hotels at the base). Reproduced the receipt's counts and changes before removing them (medians of an even count can differ by $1 from the receipt's rounding: the generator rounds half up, e.g. June $481, July base $369).

| Dates | Hotels | Typical night vs base | Change | Dearer / cheaper | vs receipt |
|---|---|---|---|---|---|
| Jan 23-28 | 15 | $660 vs $451 | +20% | 13 / 2 | was 17, +13% |
| Feb 6-11 | 13 | $530 vs $401 | +18% | 11 / 2 | was 15 |
| Mar 13-18 | 13 | $655 vs $451 | +13% | 9 / 4 | was 15, +15% |
| Apr 10-15 | 12 | $521 vs $426 | +23% | 11 / 1 | unchanged |
| May 8-13 (base) | 16 | $426 | 0 | - | was 18, $485 |
| Jun 12-17 | 14 | $481 vs $485 | same | 5 / 2 | was 16 |
| Jul 17-22 | 10 | $542 vs $369 | +31% | 9 / 1 | unchanged |
| Aug 21-26 | 7 (few) | $210 vs $336 | -13% | 3 / 4 | unchanged |
| Sep 11-16 | 7 (few) | $336 vs $336 | same | 3 / 2 | was 8 |
| Oct 9-14 | 10 | $361 vs $426 | -9% | 3 / 6 | unchanged |

The spec's answer holds: early May, mid-June or October; July 9 of 10 dearer than early May, typically +31%. Aug and Sep stay "few prices yet".

## Same resort, different month (kids-checked resorts; $ per night, Google listing, before taxes and fees)

| Resort | Jan 23 | May 8 | Jun 12 | Jul 17 | Oct 9 |
|---|---|---|---|---|---|
| Iberostar Selection Cancún | 483 | 401 | 360 | 523 | 364 |
| Crown Paradise Club Cancún | 246 | 204 | 204 | 296 | 210 |
| All Ritmo Cancun Resort & Waterpark | 363 | 336 | 336 | 430 | 186 |
| Wyndham Grand Cancún All Inclusive | 1,424 | 451 | 526 | 591 | 358 |
| Hotel Riu Caribe | 715 | 655 | 660 | - | 598 |
