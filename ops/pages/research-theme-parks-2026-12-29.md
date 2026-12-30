# Theme parks with small kids: research and handover (page lane, template 2)

Reuse official reads for 7 days (once-per-week rule). Disneyland and Dollywood are live (91287f66); their facts, quotes and read dates are in `tools/page-generation/theme-parks/*.json`.

## Open P3s on the live pages (fix with the next template change)
- Both: "Under 32" / "Under 36" pills are tight at 390 px and wrap at 320 px; the reference table runs rides together with commas on phones; the no-minimum list is one long column on phones.
- Disneyland: no one-day "from" price; read Disney's rule on young children riding with someone older and add a line; better quotes for facts `under-3`, `any-dl`, `heights`.
- Dollywood: the height-chart read kept numbers, not wording (only the Express age rule and the play areas rest on it alone); one-day adult age range comes from the season-pass page; no official rule for your own stroller found; season end date not read.
- A closed-ride line must not carry a past date ("closed when checked Dec 29"): seo-qa reads it as an expiring notice and would block every deploy a day later.

## Walt Disney World (next page): read 2026-12-29, not built
Four parks, so the picker needs four park groups per height (generator supports `parks` of any length; check the desktop layout: two columns, then two more below). Use `disneyland.json` as the model. Hero photo: Cinderella Castle, find the file name with WebSearch (allowed_domains commons.wikimedia.org), add to tools/images/commons-images.json on a q/* branch, then dispatch self-host-images.yml.

| Fact | Source (disneyworld.disney.go.com) | Observed |
|---|---|---|
| Heights, Magic Kingdom | /faq/parks/height-requirements/ | Tomorrowland Speedway 32 with a rider 54 or taller, 54 alone; Barnstormer 35; Big Thunder Mountain Railroad, Seven Dwarfs Mine Train 38; Tiana's Bayou Adventure 40; Space Mountain 44; TRON Lightcycle / Run 48 |
| Heights, EPCOT | same | Mission: SPACE, Soarin' Across America, Test Track 40; Guardians of the Galaxy: Cosmic Rewind 42 |
| Heights, Hollywood Studios | same | Alien Swirling Saucers 32; Smugglers Run, Slinky Dog Dash 38; Star Tours, Rise of the Resistance, Tower of Terror 40; Rock 'n' Roller Coaster Starring The Muppets 48 |
| Heights, Animal Kingdom | same | Kali River Rapids 38; Flight of Passage, Expedition Everest 44 |
| Any Height rides, Magic Kingdom (17) | same page, and /attractions/magic-kingdom/ | Astro Orbiter; Buzz Lightyear's Space Ranger Spin; Dumbo; Haunted Mansion; it's a small world; Jungle Cruise (Jingle Cruise in season); Mad Tea Party; Magic Carpets of Aladdin; Main Street Vehicles (only on the attraction list); Winnie the Pooh; Peter Pan's Flight; Pirates of the Caribbean; Prince Charming Regal Carrousel; PeopleMover; Under the Sea; Walt Disney World Railroad (3 stations, count once); Carousel of Progress (on the height page only; decide ride or show) |
| Any Height rides, EPCOT (7) | same, and /attractions/ | Frozen Ever After; Gran Fiesta Tour; Journey Into Imagination With Figment; Living with the Land; Remy's Ratatouille Adventure; The Seas with Nemo & Friends; Spaceship Earth. Journey of Water is a walk-through |
| Any Height rides, Hollywood Studios (2) | same, and /attractions/hollywood-studios/ | Mickey & Minnie's Runaway Railway; Toy Story Mania! |
| Any Height rides, Animal Kingdom (3) | same, and /attractions/animal-kingdom/ | Kilimanjaro Safaris; Na'vi River Journey; Wildlife Express Train |
| Stroller rental | /guest-services/stroller-rentals/ | Single $15 a day, $13 a day for the length of stay (up to 50 lb); double $31, $27 (up to 100 lb). "Strollers cannot be removed from the parks." Show the receipt for a replacement at a second park the same day. ScooterBug delivers to Disney Resort hotels |
| Own stroller | /faq/parks/strollers/ | "Strollers larger than 31” (79 cm) in width and 52” (132cm) in length are not permitted."; "Stroller wagons are also not permitted."; child must come out of the stroller on parking lot trams |
| Rider Switch, baby care | /preschool/ | Adults take turns waiting with a young child; Baby Care Centers in all four parks |

Still to read: the age that needs a ticket (not on /faq/rooms-packages/children-ages/ or /preschool/; try the ticket FAQ), /guest-services/rider-switch/, a dated ticket price for the age-3 sum, closures. No ride carried a closed label on the four attraction lists.
What ranks (Dec 29 search): Undercover Tourist, WDWNT, mousehacking, mickeyvisit, planDisney lists. All are charts by park. What ours adds: pick a height and see all four parks at once, so you can choose the park that suits your child (at 38 in Hollywood Studios goes from 3 to 5 rides), next to the stroller price. Link to and from the cheapest-time Disney World page if it is live; no price-by-date table here.

## Universal Orlando and Cedar Point: official pages found, not read
- universalorlando.com/web/en/us/plan-your-visit/hours-information/ride-height-requirements and /childcare-services; /faqs/tickets-and-packages. Three parks (Studios, Islands of Adventure, Epic Universe).
- sixflags.com/cedarpoint/attractions, with one page per ride. Closed for winter; read the 2027 opening date.
