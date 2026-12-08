# San Diego family hotels: room pages re-read, 2026-12-08 (G13 audit rank 6)

Scope: the room-level facts on /where-to-stay/san-diego-family-hotels.html still dated August 17, 2026 after the
Nov 14 re-read (docs/research/san-diego-hotel-facts-2026-11-14.md). Official pages, each read once on 2026-12-08
through WebFetch (model-extracted text). "Not stated" = not in the text we could read.

| Hotel | Source | Observed | Vs page (Aug 17) |
|---|---|---|---|
| The Dana | thedana.com/san-diego-accommodations/ (Dec 8) | Standard/View/Lanai rooms "Max Occ: 4" (300 sq ft, 1 King or 2 Queens); junior suites and suites "Max Occ: 6", several with a "pull-out sofa sleeper"; Marina Cove rooms "refrigerators, microwaves and single-cup coffee makers" | same (4 standard, up to 6 in suites with sofa sleepers) |
| Hotel del Coronado | hoteldel.com/stay/shore-house/ (Dec 8) | villas "one to three bedrooms"; 1-bedroom "sleeps up to 4", 2-bedroom "sleeps up to 7", 3-bedroom Oceanfront "sleeps up to 9" (Oceanview Villa Loft "up to 11"); "living room with sofa bed"; "full kitchen" | same; sleeps counts added |
| LEGOLAND Castle Hotel | legoland.com/.../legoland-castle-hotel/room-types/ (Dec 8) | Knights & Dragons, Wizard, Princess themes; "cozy kids' sleep space" (Princess); no capacity or bed types in the text (capacity lines belong to LEGOLAND Hotel themes) | label renewed; card capacity claim comes from the LEGOLAND Hotel page (Nov 14) |
| La Jolla Shores | ljshoreshotel.com/beachfront/, /coastal-view/ (Dec 8; /rooms read too, no room details) | "Deluxe Beachfront Two Queen Bed", "Beachfront View Two Queen Beds", "Coastline View Two Queen Beds"; king rooms with "fully equipped kitchenette" (575 and 400 sq ft); La Jolla Suite "780 square foot", "one-bedroom with king bed", "living room with sleeper sofa", "fully equipped kitchen"; no max occupancy; pool: "heated pool and hot tub", no wading pool | changed: kitchenettes are in king rooms, the sofa bed is in the one-bedroom suite (card was "selected suites with sofa beds, kitchenettes, or a full kitchen") |
| Catamaran | rooms-overview + /rooms/studio, read 2026-11-29 (docs/research/san-diego-room-setups-2026-11-29.md) | Studio "2 Queens, Plus a Full-Sized Sofa Bed (Based on Availability)"; suites "1 King, Plus a Full-Sized Sofa Bed" | resolves "exact sofa-bed ... need verification" (not re-fetched) |
| Hyatt Regency Mission Bay, Manchester Grand Hyatt | hyatt.com room pages | not read (robots_disallowed Nov 14; unchanged denial, no retry) | Aug 17 labels kept |

Not changed: evidence CSV rows (san-diego-hotel-evidence.mjs) keep their Aug 17 official-fact dates, including the LJS
wading-pool line (P3: move onto a renewed record).
