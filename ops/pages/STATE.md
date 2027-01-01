# Page lane state (keep ≤4 KB; overwrite)
run: none
today: 2027-01-01 pages=0 (2 live fixes)
template: 1 free museum days and 2 theme parks: first five live. 3 flying with a baby: American, Delta, Southwest, Frontier, Alaska live (first five done), plus the car seats on planes guide (D92), live 12-31. United HELD
next: four pages built, tested and reviewed, NOT released (D93). (1) Denver, q/pages-denver: needs template 1's Jan 5 re-review (D85.4). (2) Universal Kids Resort, (3) LEGOLAND Florida, (4) Busch Gardens Williamsburg: need template 2's Jan 6 re-review. Branches stack: q/pages-busch-gardens-williamsburg contains 2, 3 and 4. Re-read the facts named in each research-*-2026-12-31.md first.
then: Jan 5 re-review template 1; theme parks and airlines from Jan 6 and 7. Before that only defects and dated re-reads; don't stack a fifth held page (facts age while they wait). Next park after release: Kings Island or Six Flags.
new airline: record in flying-with-a-baby/<slug>.json, slug in BABY_AIRLINES, BABY_AIRLINE_GUIDES (site-chrome.mjs), DESTINATIONS with `card` (link-previews.mjs), ops/gsc-monitor.json, a row in _car-seats-on-planes.json (its test wants every airline).
new park: add the slug to THEME_PARKS (theme-parks-page.mjs), THEME_PARK_GUIDES (site-chrome.mjs), DESTINATIONS (link-previews.mjs), ops/gsc-monitor.json; every ride height needs a picker band and a rule in site/theme-parks/height-picker.css; run node tools/page-og-images.mjs before generate-pages. Run self-host-images.yml on the q/* branch for the photo. Models: walt-disney-world.json (3+ parks), legoland-florida.json (count_open), busch-gardens-williamsburg.json (after: words that change on a date).
re-reads (dated, or the page goes stale):
- Weekly: grep reads under 7 days old before fetching (scale-tracks "Who takes what").
- From Jan 6: American live pages (all October copies today; the one-gate-check rule is from Oct 14) and Southwest's car seat page (empty copy); save exact quotes where a fact has quote_is "same page".
- From Jan 7: Alaska boarding page on alaskaair.com (Group A or preboarding?), the car seat page without .aspx, carry-on size, family seating conditions (all failed to load 12-31).
- By Jan 11: Kidspace's next free Friday (its calendar on Jan 1 still shows only January 8).
- Busch Gardens Williamsburg: before release re-read the Preschool Pass (one read got an older copy), tickets and maintenance list; the list again just before Feb 12.
- LEGOLAND Florida: before release re-read its closures and tickets pages (the $69 offer ends Jan 3); closures again Feb 1, then monthly (the counts depend on that list; three rides have no end date).
- By Jan 19: Field Museum dates after Jan 20; Art Institute 2027 dates (Jan 1: /faqs and /visit still show 2026 only; try /visit/free-admission from Jan 5); Houston Zoo price (three pages read, no dollar amount) and Griffin prices (/tickets has none).
- By Jan 22: chicagochildrensmuseum.org/kids-free-days for the January 29 date.
- By Mar 1: San Francisco (dated list thins out after Mar 14, ends Mar 28) and Los Angeles (ends Mar 25); Museums Free-for-All 2027 date; replace the weak quotes famsf-rules, sfbg-jan, getty-family.
- By Mar 10: New York spring hours (weekly offers stop Mar 24-26) and Houston weekly offers (stop Mar 25-30).
- By Mar 1: Dollywood 2027 one-day prices, ride closures and Pre-K deadline. By Jan 20: Haunted Mansion classic return date (note drops itself after Jan 20).
- By Jan 27: Universal ride closures (write ranges as "January 15 – February 15, 2027", one year at the end; save a short quote for each of the other three rides; rows drop on their dates; new ones may be posted) and its $297 offer (note drops Jan 29). By May: Disney's 3-day offer and Carousel of Progress.
- By Apr 15: Cedar Point stroller price, 2027 ticket prices, calendar, and the 40 ride pages read from saved copies (park opens May 1; the winter line drops itself then).
D85: template 1 live a week on Jan 5, parks and airlines on Jan 6; expand each only after its five pass the same review again.
open P3: see the log and the research-*-2026-12-31.md notes.
last_run: 01-01 02:44-03:12 ET. Checked all 16 live lane pages on New Year's Day: dates moved on correctly. Released 79983a69 (Dollywood between seasons, Chicago Children's Museum free-day rule). No new page: all held pages wait for Jan 5 or 6. Conflicts in generated site/ pages: take theirs, regenerate, re-test.
