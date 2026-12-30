# Theme parks with small kids: reads of 2026-12-29 (page lane, template 2)

Reuse official reads until Jan 5 (once-per-week rule). Disneyland facts with quotes are in `tools/page-generation/theme-parks/disneyland.json` on branch `q/pages-theme-parks`.

## Disneyland page: held on `q/pages-theme-parks` (1f185edab), cycle 1 of 3
Built: generator, height picker (radio buttons and CSS, works without JavaScript), tests, footer row, sitemap, link card. Full test suite passes. Reviews: integrity FAIL (1 P1, 3 P2), parents 3.5 with one clarity 3 (FAIL), design 3.9 with 3 P2s (FAIL).

Fix before cycle 2:
1. P1: the no-height list came from Disney's "kid-friendly rides" pages, which are not a full list. Missing, per deeparrival.com and mickeyvisit.com: Mickey & Minnie's Runaway Railway, Alice in Wonderland, Mr. Toad's Wild Ride, Disneyland Monorail. Read each ride's own Disney page (WebSearch with allowed_domains disneyland.disney.go.com first), check California Adventure the same way, put every ride name in the fact's value, then redo the counts and tests. If a full official list can't be confirmed, drop "of 50" and "every ride".
2. Picker: show the Autopia (rider 54 in or taller alongside) and Silly Symphony Swings (two-seat only under 48 in) rules beside the names; name the no-height rides for small heights (Under 32 to 37) and link the full list; make "Next, at 40 in" clearly a "not yet" list (space, divider, muted); one ride per line instead of comma paragraphs; pills in an even 4 x 2 grid; "Under 32 inches"; `@supports not selector(:has(*))` fallback.
3. Closures: say near the picker that counts include rides that may be closed, with the calendar link. Add dated notes only for dates seen on a Disney page. Third-party reports (disneytouristblog.com Dec 28, mickeyvisit.com Dec 27): Pinocchio and Snow White Jan 4-7; Grizzly River Run from Jan 11; Haunted Mansion Jan 11-21; Mark Twain Jan 12-15; Railroad from Jan 19; it's a small world from Jan 25; Matterhorn from Feb 8. deeparrival.com marks Indiana Jones closed (October). Disney's closures page and construction page list no dates; its daily calendar was not read.
4. Haunted Mansion note: say it can be ridden now in its holiday version only if Disney's page says so; expire about Jan 21.
5. Wording: plain source names ("Disney: Baby Care Centers"), drop "without queuing twice", put the $985 family total in the top bullets, rename "Three things that save the day".

## Dollywood (next page): read, not built
| Fact | Source | Observed |
|---|---|---|
| Heights | dollywood.com/blog/dollywood-height-requirements (Oct 13, 2026) | Drop Line 55; Wild Eagle 50 (max 78); Tennessee Tornado, Lightning Rod, Barnstormer, Mystery Mine, Thunderhead 48; Blazing Fury, Daredevil Falls 42; Demolition Derby 42 (driver 48); Sky Rider, Waltzing Swinger 42*; Lumberjack Lifts 40*; NightFlight Expedition 39; Dragonflier (max 81), Big Bear Mountain, FireChaser Express 39*; Black Bear Trail, Shooting Star, Whistle Punk Chaser 36**; Great Tree Swing, Mad Mockingbird, Scrambler, Smoky Mountain River Rampage 36*; Busy Bees, Lucky Ducky, Piggy Parade 36. No minimum: Lemon Twist, Amazing Flying Elephants*; Rockin' Roadway, Treetop Tower**; Village Carousel, Frogs & Fireflies (under 36 with someone 14+); Firehouse Fun Yard, Granny's Garden, Pig Pen, Lil' Pilots Playground, Hidden Hollow, Wildwood Creek, Dollywood Express (under 12 with someone 14+). *under 48, **under 42: with someone 14+ |
| Stroller, measuring, swap | dollywood.com/themepark/guest-services/faqs | "The fee is $18 for a single; $20 for a double." Height wristband from a host; Parent Swap; Baby Care Center in Showstreet |
| Ticket age, free pass | dollywood.com/tickets/season-passes/pre-k-pass | "Children 3 and younger are free"; free 2027 Pre-K pass for children born in 2022 or 2023, registered online before visiting |
| 2027 season | dollywood.com/press/2027-season-preview | Opens to everyone Thursday, March 11, 2027 (passholder preview March 10) |

Check before building: compare the list with Dollywood's full ride list, as above. Rivals: deeparrival.com has a height checker for both parks and no stroller price; thrillzing.com has a chart. What ours adds: the free Pre-K pass, the $2 step from single to double stroller, ticket age, opening date.
Cedar Point: only search results seen (sixflags.com/cedarpoint/attractions lists rides); nothing read.
