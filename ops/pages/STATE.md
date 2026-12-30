# Page lane state (keep ≤4 KB; overwrite)
run: started 2026-12-30 06:45 ET
today: 2026-12-30 pages=2
template: 1 free museum days: first five live 12-29. Template 2 theme parks: Disneyland, Dollywood (12-29), Walt Disney World (139b716f), Universal Orlando (1763e857) live, 4 of 5
next: Cedar Point on a new q/pages-* branch. Read so far and what is missing: ops/pages/research-theme-parks-2026-12-29.md (heights are one page per ride; opens May 1, 2027; no 2027 stroller price yet). If heights can't be read, start template 3 and note it in ideas.md
then: template 3 flying with a baby: Southwest, American, Delta, United, Frontier
new park: add the slug to THEME_PARKS (theme-parks-page.mjs), THEME_PARK_GUIDES (site-chrome.mjs), DESTINATIONS (link-previews.mjs), ops/gsc-monitor.json; every ride height needs a picker band and a rule in site/theme-parks/height-picker.css; run node tools/page-og-images.mjs before generate-pages. Run self-host-images.yml on the q/* branch for the photo. Resorts with 3+ parks: use walt-disney-world.json or universal-orlando.json as the model (park_table; dated closures via closed + closures_dated). Run one test suite at a time and don't edit files while it runs. Integrity tests check any fact named h-<ride> against the ride list
re-reads (dated, or the page goes stale):
- Weekly: grep reads under 7 days old before fetching (scale-tracks "Who takes what").
- By Jan 11: Kidspace's next free Friday (only January 8 is posted).
- By Jan 19: Field Museum dates after Jan 20; Houston Zoo ticket price; Art Institute 2027 dates on artic.edu; Griffin prices.
- By Mar 1: San Francisco (dated list thins out after Mar 14, ends Mar 28) and Los Angeles (ends Mar 25); Museums Free-for-All 2027 date; replace the weak quotes famsf-rules, sfbg-jan, getty-family.
- By Mar 10: New York spring hours (weekly offers stop Mar 24-26) and Houston weekly offers (stop Mar 25-30).
- By Mar 1: Dollywood 2027 one-day prices, ride closures and Pre-K deadline. By Jan 20: Haunted Mansion classic return date (note drops itself after Jan 20).
- By Jan 27: Universal ride closures (rows drop on their dates; new ones may be posted) and its $297 offer (note drops Jan 29). By May: Disney's 3-day offer and Carousel of Progress.
D85 re-review: all five of template 1 have been live a week on Jan 5; expand only after they pass the same review again. Theme parks: a week after the fifth is live.
open P3: desktop answer box partly empty at lower right; day column touches the name at 320 px (shared stylesheet, operator; noted in the log).
pace: first five of each template, then a week live, then 5 a day (docs/plan/scale-tracks-2026-12-29.md)
last_run: 12-30 02:45-03:33 ET. Walt Disney World and Universal Orlando built, reviewed (2 cycles each), released and checked live at 390 px; the 4 park pages link to each other; read dates now show the year. Cedar Point partly read.
