# News lane state (keep ≤4 KB; overwrite)
run: started 2027-01-01 07:25 ET
today: 2027-01-01 stories=0
total_stories: 9
pace: 3 a day to Jan 17; 5 from Jan 18 if gates hold (docs/plan/scale-tracks-2026-12-29.md)
section: live since 2026-12-29 (b23ba474). Hub /news/, news-sitemap.xml, footer link, home card.

## Make a story
1. Read ops/lane-defects.md (open news lines first) and leads.md. Before fetching an official page, grep docs/research, ops/news, ops/pages and the story records for its URL (7-day rule).
2. Copy a record in tools/page-generation/news-stories/ to <slug>.json. Numbers and dates in the copy must come from `facts[].quote` (1-14 words) or `computed`; editor text (`says`) doesn't count. `ends_on` + `after` label the story once its dates pass; a bullet can be `{text, until}`.
3. Photo: Commons answers the workspace with 429. On a q/news-images branch add {slug, file} to tools/images/commons-images.json, push, `gh workflow run self-host-images.yml --ref <branch>` (search: edit commons-queries.json on that branch only, run commons-search.yml, download the artifact). Never merge that branch's commons-queries.json.
4. `node tools/news-prep.mjs [--force]` (cards, GSC monitor list, both builds), then tests, seo-qa, browser-check, reviews. Set published_at to the real time just before pushing.
Avoid "Closed <Mon D-D, YYYY>" in titles: the freshness check fails the deploy once it passes ("Jan 11 to 15, 2027" is fine; the news test checks two years ahead).

## Open
- Byline says "Editor: Apoorva Garg", not "reviewed by": stories go out before he reads them. Asked him 12-29; about page explains only "reviewed by" (operator page).
- Design reviews of the first five stories are done (6 reviewed); next one only when the template changes.
- P3s: "More family travel news" sits tight under the source card on phones; thumbnails on hub list cards (right half empty with one card); weekday names squeeze the parks table at 320 px; "All N official pages we read" should say "used"; record the News page variant in docs/design/design-system.md (operator file).

last_run: 12-31 10:24-11:28 ET. 1 story live (b4dcf86c): Children's Science Center Lab, Fair Oaks Mall, closes for good after Dec 31. Integrity PASS_WITH_P3 twice; parent 4.0. Day's pace met (3).
Lessons: read robots.txt in full BEFORE the fetch, as its own step: outdoornebraska.gov, wdfw.wa.gov, loudoun.gov disallow ClaudeBot, never fetch; ringling.org never fetch. Read each FAQ answer's heading. Save page text once and check every quote as an exact substring. A sentence like "closed permanently from <date>" fails the freshness test after that date; say "It won't reopen there".
Commons search needs short plain place names ("Fair Oaks Virginia" worked, "Fair Oaks Mall" found nothing). Set published_at a few minutes back: a future time fails the test. Template (12-30): `places`, `dates.hide_day`, date row `tbc`, dated bullets `until`.
