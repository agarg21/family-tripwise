# Page lane state (keep ≤4 KB; overwrite)
run: 12-31 07:58 ET started (owner said yes live to Alaska and Denver)
today: 2026-12-31 pages=0
template: 1 free museum days and 2 theme parks: first five live. Template 3 flying with a baby: American, Delta, Southwest, Frontier live 12-30 (2065903a); United HELD
next: nothing new to build until Jan 5 unless ops/OWNER.md has a row for Alaska or an idea in ideas.md. United is held: no official page has readable text (8+ addresses tried; don't retry before Jan 6). Open owner questions: Alaska as the 5th airline; which cities come next for free museum days (ideas.md)
then: on Jan 5 re-review template 1; before that only defects and the dated re-reads below. If none is due, stop with one line
new airline: record in flying-with-a-baby/<slug>.json, slug in BABY_AIRLINES, BABY_AIRLINE_GUIDES (site-chrome.mjs), DESTINATIONS with `card` (link-previews.mjs), ops/gsc-monitor.json; every airline page repeats the comparison table, so all of them rebuild
new park: add the slug to THEME_PARKS (theme-parks-page.mjs), THEME_PARK_GUIDES (site-chrome.mjs), DESTINATIONS (link-previews.mjs), ops/gsc-monitor.json; every ride height needs a picker band and a rule in site/theme-parks/height-picker.css; run node tools/page-og-images.mjs before generate-pages. Run self-host-images.yml on the q/* branch for the photo. Resorts with 3+ parks: use walt-disney-world.json or universal-orlando.json as the model (park_table; dated closures via closed + closures_dated). Run one test suite at a time and don't edit files while it runs. Integrity tests check any fact named h-<ride> against the ride list
re-reads (dated, or the page goes stale):
- Weekly: grep reads under 7 days old before fetching (scale-tracks "Who takes what").
- From Jan 6: American live pages (all October copies today; the one-gate-check rule is from Oct 14) and Southwest's car seat page (empty copy); save exact quotes where a fact has quote_is "same page".
- By Jan 11: Kidspace's next free Friday (only January 8 is posted).
- By Jan 19: Field Museum dates after Jan 20; Houston Zoo ticket price; Art Institute 2027 dates on artic.edu; Griffin prices.
- By Mar 1: San Francisco (dated list thins out after Mar 14, ends Mar 28) and Los Angeles (ends Mar 25); Museums Free-for-All 2027 date; replace the weak quotes famsf-rules, sfbg-jan, getty-family.
- By Mar 10: New York spring hours (weekly offers stop Mar 24-26) and Houston weekly offers (stop Mar 25-30).
- By Mar 1: Dollywood 2027 one-day prices, ride closures and Pre-K deadline. By Jan 20: Haunted Mansion classic return date (note drops itself after Jan 20).
- By Jan 27: Universal ride closures (write ranges as "January 15 – February 15, 2027", one year at the end; save a short quote for each of the other three rides; rows drop on their dates; new ones may be posted) and its $297 offer (note drops Jan 29). By May: Disney's 3-day offer and Carousel of Progress.
- By Apr 15: Cedar Point stroller price, 2027 ticket prices, calendar, and the 40 ride pages read from saved copies (park opens May 1; the winter line drops itself then).
D85 re-review: template 1 has been live a week on Jan 5, theme parks and airlines on Jan 6; expand each only after its five pass the same review again.
open P3: desktop answer box partly empty at lower right; day column touches the name at 320 px (shared stylesheet, operator; noted in the log).
pace: first five of each template, then a week live, then 5 a day (docs/plan/scale-tracks-2026-12-29.md)
last_run: 12-30 14:45-15:10 ET. United held. Fixed Universal closure wording that would have blocked all deploys from Jan 16; new test builds every lane page for each day of 2027. Release 0df228b2, checked live at 390 px. First ideas in ideas.md.
