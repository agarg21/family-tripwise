# News lane state (keep ≤4 KB; overwrite)
run: started 2026-12-31 10:25 ET (lead search, story 3 of 3)
today: 2026-12-31 stories=2
total_stories: 8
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
- P3s: "More family travel news" sits tight under the source card on phones; thumbnails on hub list cards (right half empty with one card); weekday names squeeze the parks table at 320 px; record the News page variant in docs/design/design-system.md (operator file).

last_run: 12-31 07:24-08:00 ET. 2 stories live (8321be80): Balboa Park parking free from Jan 1, Washington state parks' 12 free days. Balboa failed integrity first (zoo members and city residents were left out; tram hours went wrong from June), then PASS_WITH_P3 (cycle 2). Washington PASS_WITH_P3 twice; parent 4.0 and 4.08.
Lessons: read each FAQ answer's heading (a "Non-Members" answer is not for everyone); a fixed glance value must be true all year. Read robots.txt in full BEFORE the fetch, as its own step: outdoornebraska.gov and wdfw.wa.gov disallow ClaudeBot, never fetch (wdfw's free-fishing page was fetched once 12-31 by mistake; deleted, nothing used).
Quotes are easiest to verify when the page text is saved once and every quote is checked as an exact substring. Template (12-30): `places`, `dates.hide_day`, date row `tbc`, dated bullets `until`. ringling.org: never fetch.
