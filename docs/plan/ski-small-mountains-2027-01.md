# Ski pages: stop adding, fix the small mountains first (owner D84, 2026-12-28)

Owner: "don't do new resort pages"; "Let's improve the ones we have quickly - we can't be ranking so low, specifically for smaller mountains."

**No new resort pages.** The 85 live pages are the set. This ends the "new feed resort gets a page" step of D64/G19. Lift counts, facts and re-reads for the 85 continue. New resorts in the snowcam feed (data-requests SC7) stay without a page.

## What we found (live pages and saved reads, 2026-12-28)

1. **49 of 85 pages don't answer their own title.** The title asks "Is <Resort> Open Today?"; the top tile says "Check the resort ... No count we could read". 35 pages show a lift or trail count; Wolf Creek points to its report.
2. **For some of those we already saved an answer.** tools/page-generation/resort-status-lines.json, Dec 28: Okemo "Lifts open today at 8 AM.", Bogus Basin "All mountain terrain is open today", Dodge Ridge "100% Open", Mt. Ashland "Will Be Closed For Operations, Monday" (wind). Base depths are there too (Ski Santa Fe 32", Snow Trails 10-18", Bromley 15").
3. **The forecast is missing from the page text on 84 of 85 pages** ("Forecast not loaded") although the build already puts it in the page's data-cam-read attribute.
4. **Site-wide links go to 31 resorts, mostly famous ones** (Breckenridge, Vail, Park City: about 190 linking pages each). Most small mountains have 3 to 42.
5. **19 pages are not in Google**, among them Hunter, Wisp and Mount Sunapee.
6. **Search words:** for small mountains people mostly look for "webcam" and "snow report" (DataForSEO 2026-11-15, 12-month average a month): Holiday Valley webcam 5,400; Hunter webcam 2,900; Seven Springs webcam 2,400; Greek Peak and Wisp webcam 1,300 each; Massanutten webcam 880; Wintergreen webcam 720; Bromley snow report 590. Difficulty is mostly under 20. Our titles say "Open Today" and "Cams".

These are likely causes, not proven ones: strong competitors and few links to our site also hold the pages back.

## First 22 pages

Holiday Valley, Seven Springs, Windham, Hunter, Bear Creek, Greek Peak, Massanutten, Wintergreen, Liberty, Bromley, Hidden Valley PA, Jack Frost Big Boulder, Beech Mountain, Snow Trails, Afton Alps, Buck Hill, Wilmot, Lutsen, Terry Peak, Tamarack, Mount Sunapee, Wisp.

Baseline (28 days to Dec 26): 19 of 22 shown in Google, 803 impressions, 3 clicks, average position 19.1. The other pages: 46 shown, 2,930 impressions, 3 clicks, 35.9.

## S0: DONE, live 5b2d4e9c 2026-12-28 22:11 ET (found by the owner session, 20:58 ET)

On 19 pages the HTML has the right count and the browser script then replaces it with "Check the resort ... No count we could confirm". Checked in a 390 px browser on the live site: Terry Peak's HTML says "4 of 5 lifts open"; the visitor sees "Check the resort".

- Cause: `liveStatus` accepts a count without a known total only when `r.research_only === true`, and `research_only` is not in the `keep` list that builds `data-cam-read` (tools/page-generation/resort-conditions-page.mjs), so it is undefined in the browser.
- Fix: add `research_only` to `keep`. Add a test that, for every resort page with a count today, the tile the browser script renders equals the tile in the HTML (same data, same time).
- Pages: afton-alps, arapahoe-basin, beaver-creek, boston-mills-brandywine, brian-head, crotched-mountain, granby-ranch, hidden-valley-pa, jack-frost-big-boulder, liberty, mad-river-mountain, mount-sunapee, mt-brighton, snowbasin, terry-peak, wildcat, wilmot, wintergreen, wisp.
- Check after release: open Terry Peak, Afton Alps and Wisp in a browser with JavaScript on. The numbers in this file and in HTML-only checks do not show the bug.

## Page review of the first 22 (owner session, live pages in a 390 px browser, 2026-12-28 21:00 ET)

Do these with S1-S3; "all" means the shared template, so every resort page gets it.

| # | What a parent sees now | Fix | Where |
|---|---|---|---|
| R1 (P1) | "Cold and rain by day." under the forecast on every page, even when no rain is expected. It is a link to the daily table but reads as the forecast. | Say "See each day's weather" | all |
| R2 (P1) | The top says "92% chance of precipitation, likely rain or a mix" and the section below says "No rain in the forecast for ski hours" (Bear Creek; same on Liberty). Both can be true, but parents will see a contradiction. | One line that covers both: "Rain or a mix likely overnight, dry 9am to 4pm" | all, when the two differ |
| R3 (P1) | Liberty's own page says "Currently CLOSED for snow sports. Stay tuned for our Opening Day Announcement!" and ours only says it has 0 of 7 lifts. | "Not open yet this season", quoting its page and read time | Liberty; same rule for any resort that says so |
| R4 (P2) | "Kid ticket: Price not listed" is a headline answer on 18 of 22 pages. Seven of those say which young kids ski free, in small print. | Headline the useful part: "Free for 6 and under" with its condition (paying adult, one child per adult). No price and no free age: drop the tile and leave the ticket link | all |
| R5 (P2) | "No cam read from us yet ... accuracy check" on Greek Peak, Beech Mountain, Lutsen and Terry Peak. It explains our process, not the snow. | No reads yet: replace the tile with the cam's name and a link to it | all without reads |
| R6 (P2) | Snow depth and new snow that we saved but do not show, because the reader does not know the label. Dec 28: Wisp "Current Base 12", 24 hrs 6"; Wintergreen "Current Base 10-18", 24 hrs 14"; Tamarack "Mid Base Depth 43", 24 hrs summit 7" and mid 9". | Add the labels to parseSnow. Name the spot when a resort lists several (summit, mid). Keep the NOAA cross-check | tools/resort-status.mjs |
| R7 (P2) | Wrong or missing city guide. Liberty sends parents to "skiing near New York City" though its own page says one hour from Baltimore and Washington. Massanutten, Wintergreen, Wisp (Washington, DC) and Wilmot (Chicago) are in our city guides but have no link back. Mount Sunapee links to the New York guide, not Boston. | Link each page to the guide for the nearest city; Liberty's directions start from Washington, DC and Baltimore. Check drive times on the resort's own page before naming one | those 6, then all |
| R8 (P2) | Pages for neighbouring hills hardly mention each other, and much of the page is the same text everywhere. | "Nearby hills today": 3 or 4 nearby resorts with today's lift count, snow depth and read time, each linked. Data we already collect daily, useful for choosing, and the internal links these pages lack | first 22, then all |
| R9 (P3) | "Last daylight look" at 5:26pm ET, after sunset, on several pages. | Ask the snowcam operator (ops/data-requests.md) to end last_read at local sunset | data request |

| R10 (P1, 2026-12-29) | Fresh snow is buried. After the Dec 28 storm the NOAA estimate gave Hunter about 16 in., Windham 12, Killington 11, Stowe 11, Mount Snow 9 (24 hours to 7am ET Dec 29). Hunter's headline tile says "About 1 in. in 24 hours" (the forecast), the 16 in. is in the small text, and the cam box says "New snow: Light". | When 3 in. or more has fallen, headline it: "About 16 in. fell in the last 24 hours (NOAA estimate)", with the forecast second. Hide the cam's "Light" or "None" for new snow when it disagrees with NOAA by that much, and log it for the snowcam operator (ops/data-requests.md). | all |

| R11 (P1, 2026-12-29 16:30 ET; correction of R10) | R10's example was wrong: Hunter's 16.1 in. was NOAA's first issue of the day. NOAA later revised the same 24 hours to 4.3 in. (Windham 11.9 to 3.5, Mount Snow 9.2 to 3.5; Killington rose from 10.9 to 14.6). Our page headlined the first number for hours. The snowcam operator found that 103 of 2,345 resort-days moved by 3 in. or more after the first read (SC9). | Until the feed's `observed_snow.fetched_at` is at least 6 hours after `period_end`, headline "Fresh snow overnight" with no number, and put the number below as "early NOAA estimate: about X in., often revised". After that, headline the number as now. When the resort's own report gives new snow for the day, lead with that instead. Never use a first-issue number in a post or story. | all |

Timely while it lasts (through New Year's weekend): the storm is a reason to look at our NYC-area ski pages now. If a This week item or post fits, use the usual verification and review rules: snow figures labelled NOAA estimate with their time, and lifts open from today's read, not yesterday's.

Not checked in this review: whether each cam link opens the right cam, and ticket prices against the resorts' pages (last read Dec 26).

## Work, in order

S1 is too big for one 45-minute run, so take it in slices, each its own transaction, in this order:
- Live by 2026-12-29 05:40 ET: S1a (38057f7d), S1b (a320cf76), S1c slice 1 (e95ec42f), R2 (e29f7f49).
- S1a: R1 (the "Cold and rain by day" wording) and R3 (Liberty "not open yet this season"). Wording and one status rule.
- S1b: labels the reader misses (R6), so saved snow depths show.
- S1c: open today in the resort's own words, for pages with no count, only from a line that is clearly about the mountain today. First 22, then the rest.
- S1d: count parsers for the resorts among the first 22 that still have none, a few resorts per run.
- 2026-12-29 09:40 ET check: S0 holds; S1a, S1b, S1c slice 1 and R2 are live and correct. 46 of 85 pages still say "Check the resort". No ski release since 05:40 ET because runs waited for the 18:30Z read. S6 waits for S2.
- 2026-12-29 16:30 ET check: S4, S5 and R10 live. Still 46 of 85 pages with "Check the resort": Okemo went back to it because today's report had no opening line, so S1c needs an hours fallback, not only the day's words. S2 not started; S6 waits for it.
- 2026-12-30 10:10 ET check (live, 390 px, JavaScript on): R11 and S2 live; the forecast text is in the HTML of all 85 pages; no page errors or overflow. 44 of 85 pages still say "Check the resort" (46 on Dec 29), including Okemo, Stratton, Bromley, Buck Hill, Massanutten, Bear Creek, Beech Mountain, Lutsen and Tamarack from or near the first 22. S1c/S1d is what is left.
- S6, 2026-12-30: Google had already indexed 5 of the 17 ski URLs missing on Dec 29 (Hunter, Mad River Mountain, Brian Head, Caberfae Peaks, Spirit Mountain). Indexing requested for 11: Wisp, Mount Sunapee, /ski/, Boston Mills Brandywine, Mt. Brighton, Beaver Creek, Great Divide, Mt. Ashland, Crystal Mountain, Summit at Snoqualmie, Boreal. Then Google's daily limit. Left: Bear Valley, Donner Ski Ranch.
- S6 done, 2026-12-31 17:10 ET: Bear Valley and Donner Ski Ranch are on Google without a request; Wisp and Mount Sunapee checked and in. The Dec 31 snapshot (17:56Z) lists no ski URL as missing (194 of 223 monitored URLs indexed; the 29 missing are mostly news, theme park and flying-with-a-baby pages from this week). From here ranking, not indexing, is the ski question (Jan 11 and Feb 2 reads).
- S2, S4, S5, R10 and the other R rows don't need new reads. When S1c or S1d is waiting for the day's 18:30Z read, take the next of these instead: S4 (22 titles), S5 (site-wide links), S2, then R4, R5, R7, R8.

| # | Change | Scope | Approval | Status |
|---|---|---|---|---|
| S1 | Answer "Is it open today?" at the top. Read counts the parser misses, starting with the first 22; where a page gives no count, use its own dated words ("Open daily", "Closed Monday for wind") plus hours. A bare "Closed" or "open" may be a trail, a restaurant or a script value: use only a line that is clearly about the mountain today. If nothing is clear, say "Hours: ..., open daily" from its hours page or keep the link; never infer from a cam. | all 85, template and tools/resort-status.mjs | D84 | open |
| S2 | Put the forecast (next 24 and 72 hours, with fetch time) and the resort's own base depth and new snow into the page text at build; JavaScript then refreshes them. Drop them if older than a day. | all 85, template | D84 | open |
| R | R1-R8 above; R1-R3 with S1/S2, the rest with S3 | see table | D84 | open |
| S3 | Webcams section higher on the page: each cam named, what it shows, link to the resort's cam, our last clear daytime read with its time. At night show the last read, not "No cam read right now". | first 22, then all | D84 | open |
| S4 | Titles on the first 22 only: test "<Resort> Webcams, Snow Report & Lifts Open Today" against the current title on the other pages. "Snow report" only on pages that show the resort's own dated numbers (resort-conditions-pages.md). Replaces D68 for these pages only. | first 22 | D84 (owner yes, 12-28 20:56 ET) | open |
| S5 | Swap the site-wide ski links: the /ski/ hub, city guides and the first 22 in; Breckenridge, Vail, Park City, Stowe, Alta and similar out (they stay linked from the hub). | site-wide footer/menu | D84 (same yes) | open |
| S7 | Morning read, so "open today?" is not yesterday's answer when parents decide. Eastern and Midwest resorts only, about 8:30am ET, in addition to the ~1:30pm read. See "Morning read" below. | tools/resort-status.mjs, resort-status.yml | D86 | open, next ski item after S4 |
| S6 | Ask Google to read the pages that are not indexed (Search Console, first the small mountains, after S1 and S2 are live). | 19 pages | D84 (same yes); owner session does it once S0-S2 are live | done 12-31: all indexed |
| S8 | On pages with no readable status: lead with the snow forecast, no "Is it open today?" box at the top, no such title. See "S8" below. | about 43 pages, template | D95 | open, first ski item |
| S9 | No empty sections: ticket-price and kids blocks with nothing to say become one line each. See "S9" below. | all 85, template | D84; AGENTS Content Standard ("Never render 'not observed' placeholders as sections") | open, after S8 and S7 |

S1 and S2 can be one release if tests and reviews pass; don't hold S1 for S2. Usual QA and the three reviews apply; missing photos don't block (D85 rule 1). Photos are their own item, P1 below. Missing or wrong cam data goes to ops/data-requests.md (D62).

P1 (own transaction, after S3): a licensed photo of the resort, dated and credited, on the pages that have none. No AI images.

## Morning read (S7, owner D86, 2026-12-29)

- At most two reads a day for Eastern and Midwest resorts, one for the West. Same robots.txt and Crawl-delay rules. No retries of a refused page.
- Window about 8:00 to 9:45am ET; skip a resort whose lifts open later than the read. GitHub's cron often runs late: outside the window it does nothing, and the operator's first run after 8am ET starts it, as it does for the afternoon read.
- A 0 in the morning can mean "not updated yet" (Vail Resorts pages show 0 overnight). Never print "No lifts open" from a morning 0 alone; keep "Check today's" until a count above 0, the resort's own dated "closed today" words, or the afternoon read.
- "Scheduled to open" is not "open": label it as the resort's plan for today.
- The afternoon read replaces the morning one. A failed morning read leaves yesterday's answer labelled as now. Keep both reads in the season log (L5) with their times, and use only the afternoon read for season comparisons.
- Start with 5 resorts for a day, compare with the resort pages by eye, then the rest.

## Judging it

- Jan 11 (sprint review): share of the 85 pages that answer "open today" (now 35 of 85; aim for 60), indexed pages (66 of 85), and the first 22 against the baseline.
- Feb 2 (Rhea's ski triage): keep, merge or stop, small mountains and famous resorts judged separately. Compare the 22 with the other pages: all ski searches rise in January, so a gain only counts if it beats theirs.

## S8: don't ask a question the page can't answer (owner D95, 2027-01-01: "Yes go for it")

Why: 43 of 85 pages still showed "Check the resort" under "Is it open today?" on Jan 1 (46 on Dec 29, 42 on Dec 31). Reading more resorts (S1) goes on, but the page shouldn't wait for it (D85 rule 2).

1. **Box, decided at each read.** Today's read has a lift or trail count, or the resort's own dated open/closed words: keep the "Is it open today?" box first, as now. Otherwise: no such box at the top. "New snow coming?" comes first, and one plain line with a link stands in for the box: "Open lifts today: see <Resort>'s snow report". Same result in the HTML and after the browser script runs (the S0 bug was a mismatch between the two).
2. **Title and description, decided by a stable list, not daily**, so Google doesn't see them flip: a page with no count or dated status on any of its last 7 daily reads loses "Is <Resort> Open Today?" from the title, description, structured data, link preview and any FAQ. Use "<Resort> Snow Forecast, Webcams & Kids Tips" (shorter if too long). A page gets the old title back after 5 reads in 7 days with a status. Review the list on Mondays.
3. The 22 pages in the S4 title test keep their test titles unless one still promises "open today" or "lifts open today" without a status. Note the change date in the S4 record: it changes the comparison group too.
4. Review by D85: start with 5 pages, thin-data ones included (Winter Park, Okemo, Beech Mountain, Alta, Sugarbush), phone width, JavaScript on. This is a fix to an existing page type and removes a failing element, so the rest follow in the next run once those 5 pass live, without the one-week wait.
5. Done when no page shows "Check the resort" under "Is it open today?", and the live recount says so.

## S9: no empty sections (owner session read, 2027-01-02 06:10 ET, all 85 live, 390 px, JavaScript on)

Found: 73 of 85 pages have a "Lift ticket prices" section whose answer is "Day prices not listed". 48 of 82 "with kids" tables have no price at all (rows say "Not listed"). Pages average 9 phone screens. 37 pages lead with "open yesterday" in the early morning (S7 is the fix).

1. No day price: drop the section and box. Keep one line near the top links: "Lift tickets: <Resort> sets prices by date; check its ticket page", plus any kid-free or kid-ticket fact we do have.
2. Kids: list only what we have, as short lines ("Lessons: ages 3 to 14", "5 and under ski free with a ticketed adult"). Never a "Not listed" cell.
3. Put the kids facts right after the forecast. They are what a resort's own report and OnTheSnow don't lead with.
4. Then price reads, small mountains first: only from the resort's own pages that robots.txt allows, at the usual weekly rate. Where it isn't readable, say nothing more than line 1.
5. Check: no "not listed" on any page; average length down by at least 2 screens; start with 5 pages, thin ones included.
