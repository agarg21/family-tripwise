# Quality program, Dec 2026 – Feb 2027 (owner D62, 2026-11-29)

Owner direction: "make these higher quality over the next few months, make them as automatable as possible; track engagement and keep experimenting to build authority and get clicks." Also: 109 pages is a lot.

## Where we start (GSC 28 days to Nov 27; snapshot ops/gsc-snapshots/2026-11-29)

| Group | Pages | Impressions | Clicks | Avg position | Read |
|---|---|---|---|---|---|
| Where to stay / hotels | 17 | 2,844 | 4 | ~48 | Most demand, buried on page 5. Mostly October builds: older layout, July facts, one photo each |
| Things to do (kids/teens/toddlers) | 12 | 1,552 | 4 | ~50 | Same pattern |
| Itineraries | 7 | 381 | 4 | ~14 | OK |
| Holidays | 10 | 498 | 9 | ~10 | Working |
| Deals | 20 | 762 | 10 | ~13 | Working |
| Ski conditions | 31 | 411 | 2 | ~25 | Page 2-3; daily data only started Nov 27 |
| Ski / tubing city guides | 6 | 1 | 0 | ~31 | Too new to judge |

The 29 hotel and things-to-do pages carry about 70% of impressions and almost none of the clicks. They come first.

## 1. Raise quality, highest-impression pages first

- **One audit, every page, every week, by code.** Extend `tools/site-maintenance.mjs` / `page-quality.mjs` into one score per page: facts-checked age over 90 days, price samples present and current, photos, paragraphs over 30 words above the first details, phone page height, "Not stated" count, dated sources, design-token use, internal links in and out, and GSC impressions/position. Output `ops/page-quality/YYYY-MM-DD.json` plus a ranked list. The operator works the list top-down. Review agents run only on pages it changes.
- **Upgrade bar:** the current standard, meaning the persona (guide average ≥3.5, clarity ≥4), design (average ≥4) and integrity (PASS) reviews, at the layout of the London reference page.
- **Order:** NYC hotels, Chicago hotels, San Diego stay, Las Vegas teens, NYC teens (biggest impressions), then the rest of the hotel and things-to-do pages, then itineraries.
- **Fewer, stronger pages.** No new URL unless it passes the doctrine's demand and distinct-job test (G20 city room pages and the spring-break page already have that). The audit flags weak pages with no impressions after 60 days as merge candidates. Merges and redirects still need an owner Approved row.

## 2. Automate the research

Every page should be a generator fed by records, so a refresh is a data run, not a rewrite. The NYC room-setups page is the model.

- **Records with the source's own words.** Each fact stores the exact source text, URL and read date (the NYC lesson: most review failures were facts stated more strongly than their source). Reviewers check quotes, not paraphrases.
- **Scheduled refreshes,** each started by an outside timer (cron-job.org) rather than GitHub's late cron:
  - Prices: G18 family-of-4 weekend and holiday searches, rolled forward before samples expire.
  - Official pages: re-read by `ops/HOLDS.md` dates, at most weekly per URL.
  - Ski: daily lift and trail counts, plus cam reads (snowcam).
- **One record per hotel or venue** shared by every page that shows it (AGENTS.md rule), starting with the 7 NYC hotels on both NYC hotel pages.

## 3. Track engagement, experiment, build authority

- **Search data:** GSC snapshot twice a week (cron-job.org), plus a weekly section table like the one above in `ops/gsc-snapshots/`.
- **On-page engagement:** owner decision needed, since D32/D45 said no analytics. Proposed: Cloudflare Web Analytics (free, no cookies, no consent banner, one script tag). It gives page views, referrers and time by page. Extra events are custom, so start with page views only.
- **Experiments**, logged in `ops/experiments.md` with page, change, date, metric, read-out date and result:
  - Title and snippet tests only where a query family has 100 or more impressions in 28 days (doctrine §6a/§7). Today that is the hotel and things-to-do pages and a few deals.
  - Content upgrades are measured by position change over 4 weeks, against untouched pages of the same group.
  - Internal links: from the strongest pages (holidays, deals) to the upgraded city pages.
- **Authority:** publish what only we have, as citable studies:
  - holiday hotel prices for a family of 4;
  - NYC room setups;
  - season lift-count and snow history per resort.

  Outreach to cite them (experts already contacted on Nov 27) needs an owner Approved row per contact list.

## Monthly milestones

- **Dec:**
  - Audit tool live.
  - Top 5 pages upgraded.
  - Chicago room-setups page (G20).
  - Spring-break page by Dec 15.
  - Cron-job.org timers.
  - Decision on analytics.
- **Jan:**
  - Remaining hotel and things-to-do pages upgraded.
  - Orlando and Las Vegas room pages.
  - First experiment read-outs.
  - Holiday-page refresh plan.
- **Feb:**
  - Itineraries upgraded.
  - Merge candidates proposed.
  - Review what moved and re-plan.

Done means: hotel and things-to-do groups average position under 25, and site clicks per 28 days up from 34 to 150 or more by end of February. Neither is guaranteed; the read-outs say which levers worked.
