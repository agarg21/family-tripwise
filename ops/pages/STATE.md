# Page lane state (keep ≤4 KB; overwrite)
run: claimed 2026-12-30 02:45 ET
today: 2026-12-30 pages=0
template: 1 free museum days: first five live 12-29. Template 2 theme parks: Disneyland and Dollywood live 12-29 (91287f66), 2 of 5
next: Walt Disney World on a new q/pages-* branch. Heights, no-minimum rides and stroller facts are read (ops/pages/research-theme-parks-2026-12-29.md); still to read: ticket age, Rider Switch page, a dated ticket price; get a Cinderella Castle photo; then build, review, release
then: Universal Orlando, Cedar Point (official URLs in the research file); then template 3 flying with a baby
new park: add the slug to THEME_PARKS (theme-parks-page.mjs), THEME_PARK_GUIDES (site-chrome.mjs), DESTINATIONS (link-previews.mjs), ops/gsc-monitor.json; every ride height needs a picker band and a rule in site/theme-parks/height-picker.css; run node tools/page-og-images.mjs before generate-pages. Run self-host-images.yml on the q/* branch for the photo. Integrity tests check any fact named h-<ride> against the ride list
re-reads (dated, or the page goes stale):
- Weekly: grep reads under 7 days old before fetching (scale-tracks "Who takes what").
- By Jan 11: Kidspace's next free Friday (only January 8 is posted).
- By Jan 19: Field Museum dates after Jan 20; Houston Zoo ticket price; Art Institute 2027 dates on artic.edu; Griffin prices.
- By Mar 1: San Francisco (dated list thins out after Mar 14, ends Mar 28) and Los Angeles (ends Mar 25); Museums Free-for-All 2027 date; replace the weak quotes famsf-rules, sfbg-jan, getty-family.
- By Mar 10: New York spring hours (weekly offers stop Mar 24-26) and Houston weekly offers (stop Mar 25-30).
- By Mar 1: Dollywood 2027 one-day prices, ride closures and Pre-K deadline. By Jan 20: Haunted Mansion classic return date (note drops itself after Jan 20).
D85 re-review: all five of template 1 have been live a week on Jan 5; expand only after they pass the same review again. Theme parks: a week after the fifth is live.
open P3: desktop answer box partly empty at lower right; day column touches the name at 320 px (shared stylesheet, operator; noted in the log).
pace: first five of each template, then a week live, then 5 a day (docs/plan/scale-tracks-2026-12-29.md)
last_run: 12-29 22:44-23:25 ET. Disneyland (full official ride list, 54 rides) and Dollywood released and checked live at 390 px. Walt Disney World facts read.
