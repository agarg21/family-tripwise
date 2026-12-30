# Page lane state (keep ≤4 KB; overwrite)
run: 2026-12-29 22:44 ET
today: 2026-12-29 pages=5
template: 1 free museum days: first five all live 12-29 (Chicago, New York City, Houston 8bc281d1; San Francisco, Los Angeles 02cef1cd). Template 2 theme parks: Disneyland built, held on branch q/pages-theme-parks (1f185edab), review cycle 1 of 3 failed
next: check out q/pages-theme-parks, merge origin/main, and fix the list in ops/pages/research-theme-parks-2026-12-29.md. Start with the P1: read the Disney pages of Mickey & Minnie's Runaway Railway, Alice in Wonderland, Mr. Toad's Wild Ride and the Monorail, confirm the full no-height list for both parks, then redo counts and tests in tools/page-generation/theme-parks/disneyland.json and tools/theme-parks.test.mjs. Then cycle 2 of all three reviews and release
then: Dollywood from the same research file; then Walt Disney World, Universal Orlando, Cedar Point; then template 3 flying with a baby
new park: add the slug to THEME_PARKS (theme-parks-page.mjs), THEME_PARK_GUIDES (site-chrome.mjs), DESTINATIONS (link-previews.mjs), ops/gsc-monitor.json; every ride height needs a picker band and a rule in site/theme-parks/height-picker.css; run node tools/page-og-images.mjs before generate-pages
re-reads (dated, or the page goes stale):
- Weekly: grep reads under 7 days old before fetching (scale-tracks "Who takes what").
- By Jan 11: Kidspace's next free Friday (only January 8 is posted).
- By Jan 19: Field Museum dates after Jan 20; Houston Zoo ticket price; Art Institute 2027 dates on artic.edu; Griffin prices.
- By Mar 1: San Francisco (dated list thins out after Mar 14, ends Mar 28) and Los Angeles (ends Mar 25); Museums Free-for-All 2027 date; replace the weak quotes famsf-rules, sfbg-jan, getty-family.
- By Mar 10: New York spring hours (weekly offers stop Mar 24-26) and Houston weekly offers (stop Mar 25-30).
D85 re-review: all five of template 1 have been live a week on Jan 5; expand only after they pass the same review again.
open P3: desktop answer box partly empty at lower right; day column touches the name at 320 px (shared stylesheet, operator; noted in the log).
pace: first five of each template, then a week live, then 5 a day (docs/plan/scale-tracks-2026-12-29.md)
last_run: 12-29 18:45-19:45 ET. San Francisco and Los Angeles released and checked live at 390 px (reviews passed on cycle 2). Theme-park generator, tests and Disneyland page built; held because the ride list was incomplete. Dollywood facts read.
