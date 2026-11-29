# Chicago family hotel rooms by setup: source read (G20, 2026-11-29)

Owner D60 (room-setup pages, Chicago first after NYC). Each official page read once on 2026-11-29 (04:10-04:20Z), via
WebSearch on the operator's domain, then one fetch. Quotes are the page's exact words (short extracts, not page bodies).
"Not stated" = the page does not say it. Nothing here is a booking quote; prices come later from Google Hotels receipts.
Earlier reads of the same hotels (Nov 5, July 23) live on site/where-to-stay/chicago-family-hotels.html; nothing below is
carried forward from them.

| Hotel | Source read 11-29 | Room facts (exact words) | Setups it supports | Gaps |
|---|---|---|---|---|
| Embassy Suites Chicago Downtown Magnificent Mile | hilton.com /chirees.../rooms/ (room list did not render; meta + "stay includes" only) | "spacious two-room suites ... featuring a separate living room"; "king or two double sized beds"; "mini fridge, microwave, coffeemaker"; "Free made-to-order breakfast" | suite (2 rooms; door not stated), breakfast | sleeps, size, sofa bed, connecting, crib |
| Homewood Suites Chicago-Downtown (40 E Grand) | hilton.com /chihwhw.../hotel-info/ | "full in-suite kitchens"; "Free hot breakfast"; "Confirmed Connecting rooms: Available"; "Cribs: Not available"; valet "$76.00" | kitchen, breakfast, connecting | bed setup, sleeps (rooms page linked, not read) |
| Homewood Suites Chicago Downtown/Magnificent Mile (152 E Huron) | hilton.com /chihuhw.../rooms/ (list did not render) | "suites with kitchens"; "Free hot breakfast" | kitchen, breakfast | bed setup, sleeps, size |
| Homewood Suites Chicago Downtown South Loop (59 E 11th) | hilton.com /chislhw.../rooms/ (list did not render) | "a fully-equipped kitchen"; "Free hot breakfast" | kitchen, breakfast | bed setup, sleeps, size |
| Residence Inn Chicago Downtown/River North | marriott.com /chirn.../rooms/ | "urban, apartment-style suites"; "King bed, sofa, workdesk" (sofa bed not stated); "full-size kitchen" | kitchen | sleeps, size, breakfast (not on this page) |
| Residence Inn Chicago Downtown/Loop | marriott.com /chirl.../rooms/ | "two-bedroom suites"; "deluxe three-bedroom suite"; "suites with kitchenettes"; "free grocery shopping service" | suite (2-bedroom), kitchen | beds, sleeps, size, breakfast |
| Swissotel Chicago | swissotel.com compare-rooms + Kids Suite pages | Kids Suite: "One King Bed with Connecting Double Beds", "1,072 sq ft", "a two-room layout with a dedicated space for children", offer: "Breakfast for two adults and up to two children at The Palm" ("breakfast credit"; "Subject to availability"); Classic River View "Two double beds", 320 sq ft | suite/connecting (Kids Suite), breakfast (offer only) | sleeps, door, crib |
| The Langham, Chicago | langhamhotels.com stay + suite pages | Junior Suite "KING BED (EXTRA BED AVAILABLE UPON REQUEST)", "FOUR GUESTS", "720ft²", "studio-style"; Club One-Bedroom Suite "FOUR GUESTS", "960ft²", "oversized main bedroom and separate parlor", "sofa bed and powder room"; Regent/Infinity "two bedrooms, two luxurious marble bathrooms", "FOUR GUESTS", "2700ft²"; Deluxe/Premier "THREE GUESTS" | suite (1-bedroom + parlor), sleeps 4 from Junior Suite | crib, connecting (not on these pages) |
| Four Seasons Hotel Chicago | fourseasons.com suite pages | Lake-View Executive Suite "King or two double beds, One sofabed and one crib", "3 adults, or 2 adults and 2 children", "575 sq.ft.", living area "separated from the master bedroom by large frosted-glass doors", "One full marble bathroom"; One-Bedroom Suite "King bed, One sofabed and one crib", "2 adults and 2 children", "725 sq.ft.", "plus guest powder room with shower", "May be configured as two-bedroom suite" | suite, (2 doubles in the Exec Suite) | kitchen none ("Refrigerated private bar") |
| InterContinental Chicago Magnificent Mile | ihg.com /ordha/hoteldetail/rooms | Classic "2 Double Beds, or 1 King Bed", "256 sq. ft. – 560 sq. ft."; One Bedroom Suite "2 Double Beds, or 1 King Bed", "660 sq. ft. – 980 sq. ft."; by request: "Connecting rooms available", "Crib available" / "Crib available with fee" | connecting, (suite: door not stated) | sleeps, kitchen, breakfast |
| Hyatt House Chicago West Loop/Fulton Market | hyatt.com /chixl.../rooms | One Bedroom Suite: "327 square feet ... a separate bedroom and living room, plus a full kitchen, a king bed ... sleeper sofa"; Studio Kitchen Suite: "365 square feet ... a full kitchen, two queen beds ... sleeper sofa"; kitchen "Refrigerator, stove and microwave", "Pots, pans and serving dishes"; Den "two queen beds" (coffee maker only). Conflict: Accessible Studio "Two Queen Beds" heading vs "a king bed" text | suite, kitchen, two-queens, sleeps5 candidate (2 queens + sofa; occupancy not stated) | sleeps, breakfast, connecting, crib |
| Sable at Navy Pier | sablehotel.com home | Suites "Sleeps four", "Living room spaces", "Wet bar area with mini fridge"; "Minimum check-in age for Sable at Navy Pier guests is 21+"; breakfast only in a package ("each registered adult and child age 5 and under") | sleeps 4 suite (layout not stated) | beds, size, door |
| Hotel Zachary | hotelzachary.com /accommodations/ | "King and Double Queen rooms"; suites with "private bedrooms and balconies" (names, sizes, beds not stated) | two-queens, suite (thin) | almost everything |

Read: 13 hotels with at least one sourced room fact (D60 bar: 10+). Thin records: Hilton rooms pages render no room list for
a fetcher, so Embassy Suites/Homewood bed setups and occupancy need a named booking-site listing (NYC used Expedia), and
Zachary needs its fact sheet (hotelzachary.com PDF, Dec 2025) or a listing. Not read: Hilton Chicago (no room page read this
run), Embassy Suites River North.

Next (G20 Chicago, branch q/G20-chicago): 1) read booking-site listings for Embassy Suites, Homewood x3, Residence Inn x2 and
Zachary (bed setup + sleeps, exact words); 2) price request for the new titles (Hyatt House, Homewood MagMile/South Loop,
Residence Inn Loop) for the Jan 22-23 weekend via ops/research-requests/; the 10 G18 titles already have Nov 21 receipts
(G18 refresh due from Nov 28); 3) chicago-room-setups.json (lead with suites, kitchens, 2-bedroom; no bunk section), hero
photo, page build, 3 reviews.

## Booking-site reads (2026-11-29 ~06:15Z, Suiteness listings, one fetch each)

Third-party booking listings, not official pages. Exact words from each listing's room fields; "not stated" = absent.

| Hotel | Listing (Suiteness) | Exact words | Conflicts / gaps |
|---|---|---|---|
| Embassy Suites Chicago Downtown Magnificent Mile | /embassy-suites-by-hilton-chicago-downtown-magnificent-mile/2-doubles-2-room-suite-high-floor-cityview | "2 Doubles 2 Room Suite High Floor Cityview"; "2 fulls, 1 sofa bed"; "Sleeps 6"; "475 ft²"; "2 bedrooms"; "1 baths"; "Free cribs/infant beds"; hotel-wide "complimentary made-to-order breakfast" | "2 bedrooms" vs official "two-room suites ... separate living room" (one bedroom + living room); door not stated; kitchen not stated for this suite |
| Homewood Suites Chicago-Downtown (40 E Grand) | /homewood-suites-by-hilton-chicago-downtown/2-queen-bed-1-bedroom-suite-non-smoking | "2 Queen Bed 1 Bedroom Suite Non-smoking"; "2 queens, 1 sofa bed"; "Sleeps 6"; "531 ft²"; "1 bedroom"; "1 baths"; "Full kitchen"; "Dishwasher" | official "Cribs: Not available"; door not stated |
| Homewood Suites Chicago Downtown South Loop | /homewood-suites-by-hilton-chicago-downtown-south-loop/one-bedroom-queen-suite-with-two-queen-beds-non-smoking-bdc/amp | "One-Bedroom Queen Suite with Two Queen Beds - Non-Smoking"; "Sleeps 6"; "499 ft²"; "1 bedroom"; "1 baths"; "Kitchen"; "Microwave"; "Dishwasher" | bed field "2 kings" conflicts with the room name; sofa bed not stated |
| Residence Inn Chicago Downtown/Loop | /residence-inn-chicago-downtown-loop/suite-2-bedrooms | "Suite, 2 Bedrooms"; "2 fulls"; "Sleeps 5"; "900 ft²"; "2 bedrooms"; "1 baths"; "Dishwasher"; "Dining table"; "Free cribs/infant beds" | meta "1 King Bed" conflicts with "2 fulls"; sofa bed not stated |
| Residence Inn Chicago Downtown/River North | /residence-inn-by-marriott-chicago-downtown-river-north/suite-2-bedrooms | "Suite, 2 Bedrooms"; "2 fulls"; "Sleeps 6"; "844 ft²"; "2 bedrooms"; "1 baths"; "Cookware, dishware, and utensils"; "Dishwasher"; "Free cribs/infant beds" | meta "2 Double Beds" (same thing); sofa bed not stated; 6 on 2 doubles implies a sofa not listed |
| Hotel Zachary | /hotel-zachary-chicago-a-tribute-portfolio-hotel/suite-1-king-bed-view | "Suite, 1 Bedroom, Balcony"; "1 full"; "Sleeps 4"; "1 bedroom"; "1 baths"; hotel-wide "Breakfast available (surcharge)" | size shows "0 ft²" (not stated); URL slug says king, bed field "1 full"; sofa not stated |

Not found this run: Homewood Suites Downtown/Magnificent Mile (152 E Huron) listing; it keeps only the official "suites with kitchens"
+ "Free hot breakfast". Count with a sourced room fact: 13 (D60 bar 10+).
