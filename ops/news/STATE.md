# News lane state (keep ≤4 KB; overwrite)
run: none
today: 2027-01-02 stories=2
total_stories: 14
pace: 3 a day to Jan 17; 5 from Jan 18 if gates hold (docs/plan/scale-tracks-2026-12-29.md)
section: live since 2026-12-29 (b23ba474). Hub /news/, news-sitemap.xml, footer link, home card.

## Make a story
1. Read ops/lane-defects.md (open news lines first) and leads.md. Before fetching an official page, grep docs/research, ops/news, ops/pages and the story records for its URL (7-day rule).
2. Copy a record in tools/page-generation/news-stories/ to <slug>.json. Numbers and dates in the copy must come from `facts[].quote` (1-14 words) or `computed`; editor text (`says`) doesn't count. `ends_on` + `after` label the story once its dates pass. A closure story: set `ends_on` to the last open day, or rewrite it in the past tense the next day; a bullet can be `{text, until}`.
3. Photo: Commons answers the workspace with 429. On a q/news-images branch add {slug, file} to tools/images/commons-images.json, push, `gh workflow run self-host-images.yml --ref <branch>` (search: edit commons-queries.json on that branch only, run commons-search.yml, download the artifact). Never merge that branch's commons-queries.json.
4. `node tools/news-prep.mjs [--force]` (cards, GSC monitor list, both builds), then tests, seo-qa, browser-check, reviews. Set published_at to the real time just before pushing.
Avoid "Closed <Mon D-D, YYYY>" in titles: the freshness check fails the deploy once it passes ("Jan 11 to 15, 2027" is fine; the news test checks two years ahead).

## Open
- Byline says "Editor: Apoorva Garg", not "reviewed by": stories go out before he reads them. Asked him 12-29; about page explains only "reviewed by" (operator page).
- Design reviews of the first five stories are done (6 reviewed); next one only when the template changes.
- Fair Oaks story photo: a 2016 mall entrance, no museum (parent P2, old design issue, D85 rule 1). Look for a better Commons photo, or a Sterling one when the new center opens.
- P3s: "More family travel news" sits tight under the source card on phones; thumbnails on hub list cards (right half empty with one card); weekday names squeeze the parks table at 320 px; "All N official pages we read" should say "used"; record the News page variant in docs/design/design-system.md (operator file).

last_run: 01-02 07:24-07:55 ET. Two stories (Baltimore Discovery Days, Oregon hang tags) and the Florida free day update (30 to 42 places), live in a5c99829. One left today; no strong third lead found. The news test now lets an update carry a new primary read date. Branch q/news-images-0102 can't be deleted from here; harmless.
Chain the push with && after the tests, never with ;. Aim for 440 words so review fixes fit under 500.
Don't edit or rebuild while the full test suite runs (false failures); it takes about 4 minutes with --test-concurrency=2, run it in the background. Official pages can be read with curl when robots.txt allows.
Lessons: read robots.txt in full BEFORE the fetch: outdoornebraska.gov, wdfw.wa.gov, loudoun.gov disallow ClaudeBot; ringling.org never fetch; discoveryparkofamerica.com and *.vacations.universalkidsresort.com refuse us. Save page text once, check every quote as an exact substring. Heads like "Now" go stale: write "Until Jan 9". `means` can't expire: put dated advice in `do` with `until`.
Commons search: one query often returns nothing; send 8-10 variants at once, incategory:"X" and deepcategory:"X" work. Set published_at a few minutes back. Template: `places`, `prices`, `dates.hide_day`, date row `tbc`, `until`.
