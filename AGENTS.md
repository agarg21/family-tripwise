# Agent Instructions

## Project

This repository is for building a family travel planning site and AI product. The product should help parents plan realistic trips with children, including where to stay, what to do, family hotel selection, stroller/transit difficulty, nap-friendly itineraries, weather backup plans, and family-specific review summaries.

## Operating Principles

- Treat SEO research as product input, not as a request to generate thin content.
- Prioritize helpful, structured, human-reviewable pages over generic AI-written travel prose.
- Build research authority rather than implying local or firsthand authority the project does not have. Family Tripwise's durable advantage is a maintained evidence layer that turns current official facts, online-review signals, community questions, maps, prices, policies, conflicts, and unknowns into faster family decisions.
- AI should improve evidence collection, normalization, comparison, refresh, and constraint routing. AI-generated prose or a summary of other pages is not by itself original value.
- Use the US search market as the default unless a task explicitly says otherwise.
- Keep destination normalization consistent:
  - NYC, New York, and New York City map to `New York City`.
  - Oahu, Honolulu, and Waikiki are related but should remain separate when search intent differs.
  - Disney World and Orlando can be grouped, but Disney-specific terms must be marked.
  - London UK and London Ontario must be disambiguated.
  - Paris France and Paris TX must be disambiguated.
- Prefer interactive tools, tables, maps, filters, and decision flows over long static copy.
- Hotel, area, transit/stroller, and family-fit guidance may be published from a documented high-quality research workflow when claims are clearly labeled as research-based, source-backed, date-stamped, and uncertainty-aware.
- Human review is still required before publishing any personally verified experience, safety assurance, exact route/stroller practicality verdict, or firm family-suitability claim that the research record cannot independently support.

## SEO Rules

- Treat `strategy/seo-doctrine.md` as the current decision doctrine. Depart from it only when fresh project evidence, current SERP evidence, or explicit user direction supports the exception.
- Do not use page count, publishing frequency, exact-match variants, competitor inventory, or calendar cadence as authority strategies. Every new URL needs a distinct SERP-supported user job and maintainable information gain.
- Do not diagnose a CTR problem from aggregate page/property data while aligned query cohorts average worse than position 20. Normal title/snippet experiments require a coherent relevant query family, at least 100 finalized 28-day impressions, current crawl state, and live-SERP evidence.
- Start with destination clusters where query volume, commercial intent, and SERP weakness overlap.
- Highest-intent pages:
  - `where to stay in {destination} with kids`
  - `best family hotels in {destination}`
  - `best area to stay in {destination} with kids`
- Medium-high intent pages:
  - `things to do in {destination} with kids`
  - `{destination} itinerary with kids`
- Medium intent pages:
  - `{destination} family vacation`
  - `kid-friendly {destination}`
  - `{destination} with toddlers`
  - `{destination} with teens`

## Product Rules

- Every destination cluster should eventually support:
  - Where-to-stay recommender
  - Family hotel shortlist
  - Things-to-do list with age filters
  - Nap-friendly itinerary builder
  - Rainy-day backup planner
  - Map export
  - Packing list by season and child age
- Do not present AI output or desk research as personally verified experience unless a human has reviewed or supplied the experience.
- Label estimated, model-derived, review-signal-derived, and research-based scores clearly.
- Keep official facts, booking observations, online-review signals, community hypotheses, estimates, editorial interpretation, and human-verified experience distinct. Do not call online-review synthesis a Family Tripwise review.
- Prefer one validated record source for visible page comparisons, downloads, structured data, and agent answers so public outputs cannot silently disagree.
- Hotel shortlists must keep a durable evidence record covering official property facts, current booking/fee checks, review-signal themes, conflicting reports, freshness, and unresolved unknowns.
- Price samples model the trip families actually take (owner D39): family of 4 by default, a normal Friday–Sunday weekend plus the next peak holiday while near, never a lone weeknight or a holiday as the normal price (`docs/plan/hotel-price-samples.md`). When an owner request leaves a user-facing assumption open (dates, party, gateway), use the written default or ask, and record the choice in the queue item.
- Approximate nightly prices are a core family-budget comparison field. Preserve useful source-backed planning ranges rather than removing them merely because live quotes or complete stay totals are unavailable. Show currency, per-room/per-night (or other) unit, room and party basis, stay-date/season basis, observation date and known tax/fee inclusions or exclusions; label missing basis explicitly. Keep this context in shared tables/downloads. Never invent ranges, present stale observations as current quotes, or use an unrelated two-adult rate as a family-room price. Missing or stale bands are a prioritized research gap, not permission to omit budget research indefinitely; follow `docs/plan/hotel-research-engine.md`.

## Content Standard (public pages and posts; owner, 2026-10-29)

- Glance test: a parent with no context about the company must understand within 5 seconds who is offering it and what that company is (for example "Beaches: all-inclusive family resorts in Jamaica and Turks & Caicos"), where the trip is, what kind of trip it is (cruise, all-inclusive, theme park, water-park resort, city break), roughly what it costs a family of 4 for 3–4 days from a stated US gateway (default New York City), and how much the deal saves. Write for regular parents: plain words, "$" amounts, no jargon or legal phrasing at the top.
- Deal check page order: context line (company, where, trip type) → plain headline → verdict (Worth it / Only for <who> / Skip) → trip cost and savings for a family of 4 (2 adults + 2 kids, ages stated) with its basis → what you get → the catch → how to get it, book-by and travel dates → kid and family things to do there → pros and cons → full terms → sources and "how we check" last. Never render "not observed" placeholders as sections; when a figure is unknown, say in one line what to check, inside the relevant section.
- Costs and savings keep evidence integrity: built only from observed, dated components (published fares and rates, observed quotes, published fees), labelled "estimate" when combined, with party, dates, gateway and observation date. No invented numbers.
- Spend-vs-save card (owner, 2026-10-30; required at the top of every deal page and in every deal post): "Without the deal ≈ $A · With the deal ≈ $B · You save ≈ $C (D%)" for a named party, nights or days, and dates, labelled estimate, built only from observed published figures and observed prices (OWNER D21), with what is and is not included. Say plainly when the "deal" is not really cheaper. If A or B cannot be built from observed figures, the card says what is missing and the deal is not posted.
- Real deals only (owner D22, 2026-10-30): a deal is posted, put in a newsletter or promoted on /deals/ only when its card saves at least 5%. An offer that saves under 5%, costs more or cannot be priced keeps its honest page but gets no promotion (enforced by `isRealDeal` in tools/page-generation/deals-pages.mjs and `shareable` in tools/social-queue.mjs).
- Concise, visual layout: above the first details section use the card, chips, short bullets and small tables; no paragraph over about 30 words; long explanations, terms and caveats go into collapsible details lower down.
- Posts follow the same order in miniature: hook with the key number and the place → verdict → the catch → book-by date; "$" not "USD"; about 350 characters on Facebook and Threads.
- Design system and design review (owner D23, 2026-10-30): pages are built from the tokens and components in `docs/design/design-system.md` (no new raw colors or font sizes; `tools/design-tokens.test.mjs`). Every new or changed public page, post card or template also needs a separate read-only design reviewer using `docs/plan/design-review.md` (first phone screen, hierarchy, consistency, imagery, readability, polish, appeal); release only when no item is below 3, the first phone screen scores 4 or more and the average is 4 or more.
- Persona review: every new or changed public page, post template or card template needs, in addition to the integrity/QA reviewer, a separate read-only persona reviewer that reads the rendered page, post and card as three parents (a busy parent of two kids under 6 scrolling Facebook; a deal-savvy planner comparing options; a skeptical parent who distrusts "deals"). Each persona answers "what is this, where, what does it cost and save, after 5 seconds?" and "would I click or share it?", and scores clarity, usefulness, trust and visual appeal from 1 to 5, plus shareability for deal pages, posts and cards only (owner D35, 2026-11-04). Each persona also answers "is this the trip I would take (dates, nights, party)?"; a no caps usefulness at 3 (owner D39). Each persona must also state, in its own words and from the top of the page alone, what the trip costs without the deal, with the deal, and how much that saves; if it cannot, clarity fails (2 or lower) whatever the other scores (owner calibration 2026-10-30: the LEGOLAND page passed at 4.0 but the owner could not tell spend from save). Release only when every persona gives clarity 4 or more and the overall average is 4 or more (guide pages that are not deal pages, posts or cards: average 3.5 or more, owner D28, 2026-11-02); holiday and Black Friday pages and posts (QUEUE G16) use the D34 fast track in ops/OWNER.md (persona and design averages 3.5 or more, every clarity 4 or more, no design item below 3, up to 4 cycles, design P2s fixed within 48 hours); fix and re-review at most three cycles. Record the scores in the run notes. Spec and examples: `docs/plan/deal-content-v2.md`.

## Repository Conventions

- Keep research in `docs/research/`.
- Keep execution and product planning in `docs/plan/`.
- Operator state lives in three small files: `ops/STATE.md` (working state, ≤8 KB), `ops/QUEUE.md` (ordered work, ≤15 items) and `ops/OWNER.md` (owner decisions and owner-only tasks), plus `ops/HOLDS.md` (dated re-reads and waits, ≤16 KB; each run reads only `node tools/holds-due.mjs`, not the whole file). Run notes go in `ops/runs/YYYY-MM.md`; run `node tools/runs-rollover.mjs` before appending (moves it to the next part file past 40 KB). Codex-era logs are frozen in `archive/2026-10/`; grep them only when a queue item needs a past decision, never edit them.
- Keep dated, public-safe GSC decision summaries in `ops/gsc-snapshots/`. Never commit GSC credentials, tokens, complete raw query exports, country/device rows, or user data.
- Keep source code in `src/` once implementation starts.
- Keep content templates in `docs/plan/content-strategy.md` until a CMS or content model exists.
- When adding app code, include a simple local setup path in `README.md`.

## Writers and lanes (owner, 2026-12-07)

Three writers share this repo (refined by the owner session at the owner's request, 2026-12-09). Each writes only its own files; a writer that needs a change in another lane leaves a line for that lane's owner instead of editing it.

- **Operator** (cloud scheduled task, Operator Cycle below): `site/`, `tools/`, `src/`, `.github/`, `reviews/responses/` and `ops/` except `ops/seo-lead/` and `ops/outreach-*.md`. Still the only writer of public pages and generators.
- **Rhea** (the owner's CellCog AI employee, SEO and growth lead): `ops/seo-lead/` (weekly GSC picks, triage evidence, journalist-request log, scoreboard) and the outreach trackers `ops/outreach-*.md`. Rhea never commits to `site/`, `tools/`, `src/` or `.github/`. Each Monday Rhea adds a new dated `ops/seo-lead/picks-YYYY-MM-DD.md` and afterwards edits only its `Owner` lines.
- **Owner session** (Claude in a cloud session, working live with the owner): QUEUE R items, `docs/plan/`, `ops/OWNER.md`, and this "Writers and lanes" section when the owner asks. It turns owner requests into decisions, plans and research findings; it does not change `site/` or `tools/`.
- **Read-only or narrow writers:** Muse writes only `reviews/muse/`; the snowcam operator only `ops/data-requests.md` answers and its feed contract (D62); the owner's Conditions Now session only `ops/research-requests/conditionsnow-*` (its receipts land in `docs/research/dataforseo-conditionsnow-*` and count against the shared D8 budget).
- **Outreach (one owner):** Rhea drafts every outbound message (journalist-request answers and pitches for R3 findings) into the owner's Gmail Drafts and logs it in `ops/outreach-*.md`; the owner session supplies the finding, numbers and URL. Only the owner sends, or names one draft for a session to send; whoever sends logs the date in the tracker. One pitch per outlet per finding; one follow-up after 7 days.
- **Approvals (one record each):** an owner yes lives in `ops/OWNER.md` (D-rows, written by the owner session) or, for a single picks row, in its `Owner` cell as `approved <date>: "<owner's words>"`. Never record the same approval in both. The operator treats either as Approved; nothing else counts.
- **Picks become work:** the newest `ops/seo-lead/picks-*.md` is a queue item ranked right after G16 (live-site defects and G09w flags still first). Take its top open row, one per run, under the normal transaction, QA and review rules, and set that row's `Status` to the release SHA or `skip: <reason>`. A row marked `Owner: approved <date>` by Rhea (owner's yes given in Rhea's CellCog chat) counts as an Approved `ops/OWNER.md` row for that row only.
- **Run order (each hourly run):** live-site defects and Muse P0/P1 → G09w flags → the NOW line at the top of ops/QUEUE.md (sprint order, written by the owner session) → top open picks row → Muse P2 → the rest of QUEUE top to bottom. One transaction per run still holds. (owner 2026-12-27: keep the parallel tracks coherent)
- **Several owner-session chats** may run at once. Each pulls before writing, takes the next free D number in ops/OWNER.md (never reuses one), records the plan in docs/plan/ and adds its track to the tracks table in the current sprint file (docs/plan/sprint-2027-01.md), so the operator sees one order.
- **Git conflicts:** never discard another writer's change; re-read, keep theirs, redo yours.

## Operator Cycle (from 2026-10-27)

- Scheduler: one owner-created cloud scheduled task (hourly; the owner kept it hourly on 2026-12-09, replacing the earlier plan to drop to every 4 hours after Black Friday), with no end date (owner 2026-12-27: "We will keep running"; earlier cutoff 2027-01-15 lifted). It is the only scheduler and the only writer of public pages and generators (see Writers and lanes; exception, owner D62: the snowcam operator writes only `ops/data-requests.md` answers and the feed contract in `docs/plan/resort-conditions-pages.md`); it claims a run lock in `ops/STATE.md` before any work. No runs on the owner's Mac. Do not create or change scheduled tasks or restart any Codex automation. The owner stops it by saying so in ops/OWNER.md.
- Caps: at most one transaction per run; no daily limit unless `ops/STATE.md` `caps:` sets a `daily_cap` (owner removed it on 2026-10-27). A transaction is one family problem taken through evidence, implementation, tests, rendered QA, independent review and verified release. Never manufacture work to fill a run; no-op runs exit without committing.
- Selection: work `ops/QUEUE.md` top to bottom, live-site defects first. Do not pick anything on its NOT NOW list. A narrow blocker blocks only its item.
- Approvals (`ops/OWNER.md` Approved row required): new destinations, URL removals or redirects, noindex or other indexability changes, edits touching more than three public pages (except the batches approved there), and all external actions (indexing requests, sitemap submission, analytics, outreach, posting, accounts, link placement or purchase, spending).
- New URLs for existing destinations need current SERP evidence of a distinct user job, material demand, a maintainable evidence layer and no clean fit in an existing URL; record the check in the queue item.
- Evidence integrity (unchanged): never invent prices, fees, availability, room/age acceptance, safety, stroller or route practicality, or firsthand experience. Keep official facts, booking observations, estimates and review signals labelled. Prices keep currency, unit, party/room/stay basis, observation date and known exclusions. A date passing or a wording change never renews a fact. When a page is re-priced or redesigned, re-read any visible "facts checked" date older than 90 days in the same release (D39). Never publish a forward-looking "review due/recheck by" date, a price sample whose stay dates have passed, or a price band that was not observed.
- Fresh content (deals, events, news): publish an item only after verifying it on the official page, with observed date, source link and an expiry; never carry forward last year's dates; deal "totals" only when observed for the stated party and dates, otherwise show the terms check and "check live". Expired items must drop from pages and post queues automatically. Social posts and newsletter issues use verified items only, no AI images of real places, no reposted promotional art, and at most the per-platform daily caps in QUEUE G03/G04.
- Ski data (owner D62, 2026-11-29): resort conditions data belongs to the snowcam operator (agarg21/snowcam), pages to this one. Route owner or Muse feedback about what a resort page says about conditions (cam reads, snow and other fields, forecast, lift/trail status, stale or wrong data, missing resorts or cams) to `ops/data-requests.md` as one line each, and keep page, design and product feedback here. Mixed feedback: split it.
- Search data: paid DataForSEO research runs only while `ops/OWNER.md` has an Approved D8 row. Then, for keyword demand or live Google SERPs, commit a request file to `ops/research-requests/` (see its README); the "DataForSEO research" GitHub workflow runs it with a repository secret and commits the receipt to `docs/research/dataforseo-*.json`, which a later run reads. Never handle the DataForSEO credential directly. Free WebSearch remains fine for quick SERP checks.
- Sources: fetch official venue, hotel and operator pages at most once per URL per run and once per week (exception, owner D55/D57: every ski resort's status page once a day until 2027-04-15; lift and trail counts are read by code, tools/resort-status.mjs; GitHub's cron here often runs hours late or not at all, so the first operator run after 18:30 UTC (before 20:29 UTC) starts `resort-status.yml` with `gh workflow run` if tools/page-generation/resort-status.json has no read for today ET, never before 17:00 UTC, when Western lifts aren't turning yet), honoring robots.txt and Crawl-delay; keep dated extracted facts, not raw bodies. Reading any other public website for research (news, deal and review sites, forums) needs no approval (owner, 2026-10-28); label third-party claims as such and verify them on the official page before publishing them as fact. Never log in, submit forms, bypass robots.txt, blocks or CAPTCHAs, or retry an unchanged denial.
- QA and review: `node --test tools/*.test.mjs` and `node tools/seo-qa.mjs` must pass after `node tools/generate-pages.mjs && node tools/this-week.mjs`, the deploy's order (a page the daily refresh rewrites differently from the full build turned the deploy red on 2026-11-10) (run the tests with `--test-reporter=dot`: same tests and failure details, ~1.5 KB of output instead of ~340 KB; act on seo-qa "will fail QA within 7 days" warnings before they block deploys). Site changes also need headless Chromium (Playwright) checks at 1280, 390 and 320 px (no horizontal overflow, no console errors, keyboard order, no-JS fallback): `node tools/browser-check.mjs <pages>` every run, `--all` when site/styles.css or site-chrome changes; keyboard order stays a manual check. A separate read-only reviewer must return PASS or PASS_WITH_P3; fix P0–P2, at most three cycles. Public pages, posts and cards also need the persona review and the design review in the Content Standard.
- Release: fast-forward pushes to `main` only after QA and review. For site changes, delivery means `https://familytripwise.com/release.json` shows the merged SHA and each changed URL shows the change. If a deploy fails, fix the cause and dispatch a new run (`gh workflow run deploy-pages.yml`); never "re-run" a failed Pages attempt (duplicate or missing `github-pages` artifacts). Operator-notes size checks run in `ops-hygiene.yml`, not the deploy; keep them green anyway. Never force-push, rebase, reset, rewrite history or discard anyone's work.
- Muse reviews (owner, 2026-11-26): Muse, the owner's agent, posts a daily outside review in `reviews/muse/YYYY-MM-DD.md` (see its README). The first operator run each ET day that finds a review without a matching `reviews/responses/YYYY-MM-DD-response.md` answers every numbered finding there (agree, or disagree with evidence; fixed in <sha>; or queued as <queue id>), fixes P0–P2 findings through the normal transaction, QA and review rules (one per run; queue the rest), and lists decisions only the owner can make as asks. Re-verify live state before answering; never edit Muse's files; a verified-fixed finding is not reopened.
- The repository is public: never commit credentials, personal data, raw GSC query exports, or country/device rows. GSC page averages orient; they do not prove a CTR problem, and measurement gates do not apply below 100 clicks per 28 days (`strategy/seo-doctrine.md` §6a).
