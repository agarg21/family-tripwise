# News lane state (keep ≤4 KB; overwrite)
run: started 2026-12-30 07:25 ET
today: 2026-12-30 stories=0
total_stories: 3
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
- P3s: thumbnails on hub list cards (right half empty with one card); weekday names squeeze the parks table at 320 px; record the News page variant in docs/design/design-system.md (operator file).

last_run: 12-29 19:25-19:51 ET. 1 story live (6c4bf99d): Hatteras-Ocracoke ferry toll. Integrity FAIL (pass holders listed as not affected) then PASS_WITH_P3 (2 cycles); parent 4.33; design 4.1. Day's pace of 3 met.
Template gained an optional `prices` table {title, head, rows [route, before, now], after} and `photo.card_position` (share-card crop). SEA airport parking and Maine park pass pages refused the fetch: not used.
