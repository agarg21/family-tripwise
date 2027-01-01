# Scale tracks: newsroom + page lane (owner D88, 2026-12-29)

Owner, 2026-12-29: "5-10 news every day? a lot more keywords / pages? we will incrementally build these - like 10-20 pages every day, have a good review system"; then "lets start from today", "Yes to everything", "we need to start getting links".

D88 changes: a /news/ section is allowed (D74's "not news" now applies to /findings/ only); new page types below are allowed next to the quality program (D62); news and new pages run in their own scheduled runs. Unchanged: no new ski resort pages (D84), no paid links, all evidence rules, D85.

## Why
- Competitor deeparrival.com (10 months old): 79% of its followed linking sites point at news stories; news brings about 3% of its search visits. Guides bring the search visits.
- Our own pages: 10 holiday pages earned 14 clicks in 28 days, 85 resort pages earned 6. Page type beats page count.
- Google treats mass pages that add little as spam however they are made. Every page and story must hold one thing the current top results lack.

## How deeparrival.com gets links (1,000 linking sites read 2026-12-29)
1. **It is the easiest source to cite.** Most links are small news, travel and automated sites naming it as the source for one dated local change (a fare, a closure, a strike, an opening). The headline states the change, the number and the date.
2. **Places link to stories about themselves.** A winery, a performing-arts centre and a sauna club list its stories on their press pages; California State Parks and Streetsblog Chicago carried it in news round-ups.
3. **Curiosity explainers** ("why Chicago lights fires on its rail tracks") get cited by blogs and newsletters.
4. **Not worth copying:** Telegram link spam, copies of one Wikipedia page, and about 14 early links that look placed (generic anchor text in unrelated or old articles). We buy and place nothing.

## Newsroom (news lane)
**What counts as a story:** something that changes what a family pays, can do or must plan, verified on the official page the same day. Beats, best link odds first:
1. Local family changes few outlets cover clearly: museum, zoo, aquarium and state/national park prices, free days, closures, reopenings; ferry, transit and airport changes that hit families.
2. Theme parks: ticket, pass, parking and stroller prices; ride closures and openings; hours for school breaks.
3. Airlines and airports: bag, seat, stroller, car-seat and infant rules; TSA and passport changes.
4. New family places and events with a date and a price.
5. About one story in five: a curious, true, sourced thing about a family place (the kind a parent repeats and the place itself shares).

**Never:** crime, accidents, tragedies, politics, war, private people, children as subjects, rumours, rewrites of another outlet's story, anything we can't confirm on an official or primary source. No story just to reach a number.

**Each story (250-500 words):** headline with the change, the number and the date → "What changed" in one sentence → what it means for a family of 4 (dollars where published) → what to do → who it doesn't affect → sources with read date. One relevant credited photo (D17). Byline as D63. NewsArticle markup with published and updated times. Links: one or two of our pages that truly help. URL /news/<slug>.html; the year goes in the slug only when the story is about that year. If facts change, update the same URL and say what changed.
**Name and link the venue or agency** plainly so it can find and share the story.
**Hub:** /news/ lists the newest first with date and topic. Linked from the footer and home page. A news sitemap holds stories under 48 hours old.
**Duplicate check before writing:** our own /news/, /deals/, /this-week/ and holiday pages. If a page of ours already owns the topic, update it or link to it.
**Leads:** `ops/news/leads.md` (kept by this lane), ops/trend-watch/flags.json and ops/deal-watch/flags.json (read only), and web searches of official newsrooms.

**Pace:** 3 a day from Dec 29; 5 a day from Jan 18 if the gates hold; up to 10 a day in February.

## Page lane (new page types)
One template at a time: build the generator and 5 pages, thin-data ones included, release, wait a week, re-review (D85.4), then 5 a day; 10 a day from Jan 18 if the gates hold; 10-20 in February only if real ideas remain.

| Order | Template and URL | First five | One thing the top results lack |
|---|---|---|---|
| 1 | Free museum days: /free-museum-days/<city>.html | Chicago, New York City, Houston, San Francisco, Los Angeles | Who really gets in free (many free days are for state residents only), dated list of the next free days, which suit small kids, what a family of 4 saves |
| 2 | Theme parks with small kids: /theme-parks/<park>-with-small-kids.html | Disneyland, Walt Disney World, Universal Orlando, Dollywood, Cedar Point | Pick your child's height and see what they can and can't ride; stroller rental price next to it; age when a ticket is needed |
| 3 | Flying with a baby: /flying-with-a-baby/<airline>.html | Southwest, American, Delta, United, Frontier | One page for lap baby, stroller, car seat and boarding, with the rule's own words, dollar cost, and what to check at the gate |

Owner D92 (2026-12-31, "Yes - approve"), page lane, next work before Jan 5:

- **Car seats on planes**, one guide under /flying-with-a-baby/ (not a template). Main search "faa approved car seat for plane", about 9,900 a month, difficulty 17 (ops/pages/ideas.md). Answer first: what the label must say, in the FAA's exact words. Then what happens without the label, which seats it can go in, and each airline's rule side by side from the records we already keep. Facts only from the FAA, the federal rule and the airlines' own pages. No product recommendations, no list of "approved" models, and no safety verdict of our own. Where an airline's page couldn't be read, say so. Integrity, parent and design reviews before release.
- **Alaska Airlines** baby page as the fifth airline, same template. United stays held; add it later only if its official pages can be read.

Owner D93 (2026-12-31, "Yes ok to add", in the page lane's chat): theme park pages for parks beyond the first five, starting with Universal Kids Resort (Frisco, Texas), and Denver free museum days. Each still waits for its template's re-review (D85.4: museum days Jan 5, parks Jan 6). Other new museum cities still need their own yes.

Cheapest-time pages stay with the operator (D87, G26). New cities above are approved for that one page type only.
Demand: `docs/research/scale-demand-2026-12-29.md`. Before each page: a free search check that no page of ours owns the job, and one line naming what ours adds. If nothing can be named, skip the page.
Restrict facts to official pages. Never promise that an airline or park will accept something; quote the rule and its read date. Expired dates drop out of pages on their own.
Finding the next templates is part of the lane: propose them in `ops/pages/ideas.md` with demand, difficulty and the missing thing. A new template beyond these three needs an owner row.

## Review (both lanes)
1. **Code checks:** the full test suite, seo-qa and browser checks in AGENTS.md. Add a test that every number on a page or story exists in its record with source URL, quote and read date.
2. **Integrity reviewer, every page and story:** separate and read-only. It gets the record with source quotes. Any P0-P2 blocks release.
3. **Parent (persona) reviewer:** every story until Jan 12, then one in three; every page in a template's first five, then one in five. Guide bar: clarity 4 or more each, average 3.5 or more. For news also ask: "would you forward this?" and "what changed, for whom, from when?".
4. **Design reviewer:** each new template and its first five; afterwards only when the template changes.
5. **Live check** after release, at phone width.
6. **Weekly:** the operator's 10-page spot check includes news and new pages. The owner looks at 5 a week; nothing waits for him.

## Gates (checked Mondays; written in each lane's STATE)
- Speed up only if fewer than 2% of spot-checked facts are wrong, 80% of new pages are indexed within 14 days, and the template earns impressions.
- Pause a template when over 30% of its pages have no impressions 30 days after indexing, or a serious fact error repeats.
- News: after 150 stories, at least 4 new linking sites, or change the mix. Track which stories earned links and write more like them.

## Working in parallel with the operator
- Own files only (AGENTS.md, Writers and lanes). Own run lock: `ops/news/STATE.md`, `ops/pages/STATE.md`. Never touch ops/STATE.md, QUEUE.md or OWNER.md.
- Shared generated files (sitemap, home, footer, link previews) can conflict: never hand-merge them. Merge origin/main, take either side of generated files, re-run the generators, re-test.
- Pushes from several lanes land close together. A release counts as live when the sha in release.json contains yours (`git merge-base --is-ancestor <yours> <live>`) and the page shows it.
- DataForSEO: no spending from these lanes; use the demand table. Ask through ops/pages/ideas.md.

## Who takes what (consistency check, owner session, 2026-12-29)

| Overlap | Rule |
|---|---|
| Trend and deal flags (operator and news lane read the same files) | Deal, price for a family of 4, or a dated event in one of our cities: the operator. A change to a rule, fee, opening or closure: the news lane. Unsure: the operator. The news lane never closes a flag; it links the operator's page if one exists. |
| Ski and snow | Operator only, including storm stories. |
| Free days already on a things-to-do page (Chicago, Las Vegas, Orlando mention them) | The city page keeps one line and links to the free-museum-days page once it is live. |
| Disney World: "with small kids" (page lane) and "cheapest time" (operator) | Different jobs: rides and strollers against dates and prices. Each links to the other; no price-by-date table on the first. |
| The same official page wanted by two lanes in a week | Before fetching, grep docs/research/, ops/news/, ops/pages/ and the lanes' JSON records for the URL. If it was read in the last 7 days, use that dated read. Exception (owner D89): a news story confirms its key fact on the official page that same day, one extra read per story, at most once per page per day. |
| D85 rule 4 (five pages, then a week) | Applies to the page lane. News is exempt because the owner set its pace himself (3 a day from Dec 29, D88); every story gets all its reviews until Jan 12 instead. |
| The pace | A ceiling, not a target (strategy/seo-doctrine.md: publishing frequency is not authority). |
| Fix order in each lane's run | Open lines in ops/lane-defects.md for its pages, then unfinished work, then new work. |

## Links from this (Rhea drafts, owner sends)
Each Monday the news lane lists up to 5 stories about a named place, with the place's public press or news page, in `ops/news/for-rhea.md`: a short "we wrote about you, here's the page" note. No request for a link in exchange for anything, no payment, one note per place.

Sitemap resubmitted in Search Console 2027-01-01 07:33 ET (owner 2027-01-01: "Yes to resubmitting"); Google read it at once: 195 pages, up from 160 (last read Dec 28). Index requests for new pages approved the same morning (D94).

Index requests log (D94): 2027-01-01, 7 sent, then Google's daily limit: Florida museum day, Balboa Park, national park free days, Washington state parks, Carlos Museum, Bishop Museum, Indianapolis closure. Car seats guide was already indexed. Next: Hatteras ferry, Walt Disney World, then the rest of the unindexed list in the newest GSC snapshot.
