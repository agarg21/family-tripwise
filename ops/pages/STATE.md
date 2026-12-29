# Page lane state (keep ≤4 KB; overwrite)
run: 2026-12-29 18:45 ET (page lane)
today: 2026-12-29 pages=3
template: 1 free museum days: Chicago, New York City, Houston live 12-29 (8bc281d1); San Francisco, Los Angeles left of the first five
next: build tools/page-generation/free-museum-days/san-francisco.json, then los-angeles.json, from ops/pages/research-sf-la-free-days-2026-12-29.md plus its "still to read" list; add each slug to FREE_MUSEUM_CITIES (free-museum-days-page.mjs), FREE_MUSEUM_GUIDES (site-chrome.mjs), DESTINATIONS (link-previews.mjs) and ops/gsc-monitor.json; request a photo through tools/images/commons-images.json on a q/ branch and dispatch self-host-images.yml; then node tools/page-og-images.mjs and node tools/site-quality.mjs --write-baseline
then: template 2 theme parks with small kids; template 3 flying with a baby
re-reads (dated, or the page goes stale):
- Weekly: grep reads under 7 days old before fetching (scale-tracks "Who takes what").
- By Jan 19: Field Museum dates after Jan 20; Houston Zoo ticket price; Art Institute 2027 dates on artic.edu; Griffin prices.
- By Mar 10: New York spring hours (weekly offers stop Mar 24-26) and Houston weekly offers (stop Mar 25-30); without it those pages lose their dated list.
D85 re-review: first pages have been live a week on Jan 5; expand the template only after all five have.
open P3: desktop answer box is partly empty at lower right (shared stylesheet, operator).
pace: first five of each template, then a week live, then 5 a day (docs/plan/scale-tracks-2026-12-29.md)
last_run: 12-29 15:44-16:35 ET. Template 1 generator, tests and 3 pages released (integrity, parent and design reviews passed on cycle 2; live check at 390 px clean). SF and LA facts read and saved. Nothing held.
