# Carnival sailing test (owner D79 lane B), try 1 — 2026-12-28

Read 2026-12-28 about 17:15 ET by the operator in headless Chromium (Playwright), public pages by URL only; robots.txt allows /itinerary and /cruise-search (read the same day). No booking button pressed, no details entered, no login.

| Source (carnival.com) | Observed value | Change vs owner session read (12-28 ~06:20 ET) |
|---|---|---|
| Sailing page, Conquest 4-day Bahamas, Miami, Mon Feb 15 – Fri Feb 19, 2027, inside (IS), numGuests=4 | "From $200* average per person, 4 person room"; "*Taxes and fees are included." ≈ $800 for 4 (rounded average) | unchanged |
| Same sailing, numGuests=2 | "From $227* average per person, 2 person room"; taxes and fees included. ≈ $454 for 2 | unchanged |
| Search page, 2 adults + 2 children, from Miami, low to high | "Starting from price in USD. Taxes and fees are included."; every card shows only "from $X average per person, 2 person room"; no regular, "was" or struck-through price; FunPack add-ons sold separately (Kidstarter $25 per person per day) | n/a |

Result
- The page opens and gives a dated 4-guest total ("with the deal" figure for this sailing).
- No "without the deal" figure: neither page shows a regular or crossed-out price for the same sailing, room and party. Per D79 rule B no saving is claimed and no deal post is made; 4 × the 2-guest rate is not used.
- Usable only as a labelled cost example: "a 4-day Bahamas cruise from Miami over Feb 15–19 ≈ $800 for 4 in an inside room, taxes and fees included, before tips, flights and add-ons" (kids' ages not asked by the page). Home: the February-break pages (G23 row 5, watch-from Jan 4); re-read the sailing page before publishing (prices change daily).
- Not established: tips/gratuities, whether a 3rd/4th-guest offer is already in the 4-guest price, kids' age pricing.

## Kids-sail-free sample reads (findings plan, D74 idea 1), 2026-12-28 operator

Same rules (public sailing pages by URL, cheapest inside room "IS", numGuests 2 then 4, page waits ~15 s; each page says "Taxes and fees are included"; rounded averages, totals ours; page did not ask ages; whether each sailing is inside a kids-free offer is NOT known). Line total today: 3 sailings (limit 3).

| Sailing | 2 guests | 4 guests | Two more guests add |
|---|---|---|---|
| Conquest 4-day Bahamas, Miami, Mon Feb 15 – Fri Feb 19, 2027 | $227 × 2 = $454 | $200 × 4 = $800 | $346 (+76%) — same as owner pilot |
| Breeze 4-day Western Caribbean, Galveston, Mon Feb 22 – Fri Feb 26, 2027 | $366 × 2 = $732 | $234 × 4 = $936 | $204 (+28%) |
| Freedom 5-day Bahamas, Port Canaveral, Sat Jan 30 – Thu Feb 4, 2027 | $269 × 2 = $538 | $215 × 4 = $860 | $322 (+60%) |

Sample so far: 5 distinct sailings (3 owner pilot + 2 here), 3 ports; spread +28% to +79%, so the pilot's "about three-quarters" does not hold across ports. Needs ≥12 sailings and a second line before any headline (plan bar 5).

## Second cruise line for the kids-sail-free sample: tried 2026-12-28 ~19:10 ET (operator)

Plan bar (findings-section plan, kids sail free): a second line whose public pages open normally. One headless-Chromium read each, by URL, robots.txt read first; no retries.

| Source | Observed | Usable for 2-vs-4 guests? |
|---|---|---|
| royalcaribbean.com/cruises (robots allows; /booking/ and /room-selection/ disallowed) | HTTP 200 but only an error page: "Oops... looks like royalcaribbean.com is on vacation", phone numbers, no sailings | No. Treated as a block: no retry. Guest-count prices would sit under /room-selection/ or /booking/ anyway (disallowed). |
| ncl.com/vacations and ncl.com/cruise-deals (robots allows; /vacation-builder/, /search, /booking disallowed) | Pages render menus and offer banners only; no sailing list, no per-sailing price, no guest-count control without the search/builder paths | No. NCL's party-size pricing is in /vacation-builder/ (disallowed). |

Decision: no second line is readable inside D79's rules today. The kids-sail-free finding can only grow on Carnival (≤3 sailings a day); whether a Carnival-only finding is acceptable (plan asks for a second line) is for the owner session. Not tried: MSC and Disney Cruise (on the G05 blocked list), Margaritaville at Sea (blocked BF page).
