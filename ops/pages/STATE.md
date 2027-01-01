# Page lane state (keep ≤4 KB; overwrite)
run: started 2026-12-31 22:44 ET
today: 2026-12-31 pages=2
template: 1 free museum days and 2 theme parks: first five live. 3 flying with a baby: American, Delta, Southwest, Frontier, Alaska live (first five done), plus the car seats on planes guide (D92), live 12-31. United HELD
next: three pages built, tested and reviewed, NOT released (D93). (1) Denver on q/pages-denver: needs template 1's Jan 5 re-review (D85.4). (2) Universal Kids Resort on q/pages-universal-kids and (3) LEGOLAND Florida on q/pages-legoland-florida (contains 2, so release 2 first or both by merging 3): need template 2's Jan 6 re-review. Notes: research-*-2026-12-31.md. United: no readable official page (don't retry before Jan 6)
then: Jan 5 re-review template 1; theme parks and airlines from Jan 6 and 7. Before that only defects, dated re-reads, or one more park on a branch (Busch Gardens Williamsburg: official page per ride, accessibility guide PDF)
new airline: record in flying-with-a-baby/<slug>.json, slug in BABY_AIRLINES, BABY_AIRLINE_GUIDES (site-chrome.mjs), DESTINATIONS with `card` (link-previews.mjs), ops/gsc-monitor.json, a row in _car-seats-on-planes.json (its test wants every airline). Saved copy without a date: copy_undated
new park: add the slug to THEME_PARKS (theme-parks-page.mjs), THEME_PARK_GUIDES (site-chrome.mjs), DESTINATIONS (link-previews.mjs), ops/gsc-monitor.json; every ride height needs a picker band and a rule in site/theme-parks/height-picker.css; run node tools/page-og-images.mjs before generate-pages. Run self-host-images.yml on the q/* branch for the photo. Resorts with 3+ parks: use walt-disney-world.json or universal-orlando.json as the model (park_table; dated closures via closed + closures_dated; count_open takes closed rides out of the counts).
re-reads (dated, or the page goes stale):
- Weekly: grep reads under 7 days old before fetching (scale-tracks "Who takes what").
- From Jan 6: American live pages (all October copies today; the one-gate-check rule is from Oct 14) and Southwest's car seat page (empty copy); save exact quotes where a fact has quote_is "same page".
- From Jan 7: Alaska boarding page on alaskaair.com (Group A or preboarding?), the car seat page without .aspx, carry-on size, family seating conditions (all failed to load 12-31).
- By Jan 11: Kidspace's next free Friday (only January 8 is posted).
- LEGOLAND Florida: before release re-read its closures and tickets pages (the $69 offer ends Jan 3); closures again Feb 1, then monthly (the counts depend on that list; three rides have no end date).
- By Jan 19: Field Museum dates after Jan 20; Houston Zoo ticket price; Art Institute 2027 dates on artic.edu; Griffin prices.
- By Mar 1: San Francisco (dated list thins out after Mar 14, ends Mar 28) and Los Angeles (ends Mar 25); Museums Free-for-All 2027 date; replace the weak quotes famsf-rules, sfbg-jan, getty-family.
- By Mar 10: New York spring hours (weekly offers stop Mar 24-26) and Houston weekly offers (stop Mar 25-30).
- By Mar 1: Dollywood 2027 one-day prices, ride closures and Pre-K deadline. By Jan 20: Haunted Mansion classic return date (note drops itself after Jan 20).
- By Jan 27: Universal ride closures (write ranges as "January 15 – February 15, 2027", one year at the end; save a short quote for each of the other three rides; rows drop on their dates; new ones may be posted) and its $297 offer (note drops Jan 29). By May: Disney's 3-day offer and Carousel of Progress.
- By Apr 15: Cedar Point stroller price, 2027 ticket prices, calendar, and the 40 ride pages read from saved copies (park opens May 1; the winter line drops itself then).
D85: template 1 live a week on Jan 5, parks and airlines on Jan 6; expand each only after its five pass the same review again.
open P3: see the log and research-legoland-florida-2026-12-31.md.
last_run: 12-31 18:44-19:30 ET. LEGOLAND Florida built and reviewed (2 cycles), held. Live fix 87ae6ce6: Southwest and Delta limits no longer look like perks. Conflicts in generated site/ pages: take theirs, regenerate, re-test.
