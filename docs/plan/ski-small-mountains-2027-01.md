# Ski pages: stop adding, fix the small mountains first (owner D84, 2026-12-28)

Owner: "don't do new resort pages"; "Let's improve the ones we have quickly - we can't be ranking so low, specifically for smaller mountains."

**No new resort pages.** The 85 live pages are the set. This ends the "new feed resort gets a page" step of D64/G19. Lift counts, facts and re-reads for the 85 continue.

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

## S0: live defect, fix first (found by the owner session, 2026-12-28 20:58 ET)

On 19 pages the HTML has the right count and the browser script then replaces it with "Check the resort ... No count we could confirm". Checked in a 390 px browser on the live site: Terry Peak's HTML says "4 of 5 lifts open"; the visitor sees "Check the resort".

- Cause: `liveStatus` accepts a count without a known total only when `r.research_only === true`, and `research_only` is not in the `keep` list that builds `data-cam-read` (tools/page-generation/resort-conditions-page.mjs), so it is undefined in the browser.
- Fix: add `research_only` to `keep`. Add a test that, for every resort page with a count today, the tile the browser script renders equals the tile in the HTML (same data, same time).
- Pages: afton-alps, arapahoe-basin, beaver-creek, boston-mills-brandywine, brian-head, crotched-mountain, granby-ranch, hidden-valley-pa, jack-frost-big-boulder, liberty, mad-river-mountain, mount-sunapee, mt-brighton, snowbasin, terry-peak, wildcat, wilmot, wintergreen, wisp.
- Check after release: open Terry Peak, Afton Alps and Wisp in a browser with JavaScript on. The numbers in this file and in HTML-only checks do not show the bug.

## Work, in order

| # | Change | Scope | Approval | Status |
|---|---|---|---|---|
| S1 | Answer "Is it open today?" at the top. Read counts the parser misses, starting with the first 22; where a page gives no count, use its own dated words ("Open daily", "Closed Monday for wind") plus hours. A bare "Closed" or "open" may be a trail, a restaurant or a script value: use only a line that is clearly about the mountain today. If nothing is clear, say "Hours: ..., open daily" from its hours page or keep the link; never infer from a cam. | all 85, template and tools/resort-status.mjs | D84 | open |
| S2 | Put the forecast (next 24 and 72 hours, with fetch time) and the resort's own base depth and new snow into the page text at build; JavaScript then refreshes them. Drop them if older than a day. | all 85, template | D84 | open |
| S3 | Webcams section higher on the page: each cam named, what it shows, link to the resort's cam, our last clear daytime read with its time. At night show the last read, not "No cam read right now". | first 22, then all | D84 | open |
| S4 | Titles on the first 22 only: test "<Resort> Webcams, Snow Report & Lifts Open Today" against the current title on the other pages. "Snow report" only on pages that show the resort's own dated numbers (resort-conditions-pages.md). Replaces D68 for these pages only. | first 22 | D84 (owner yes, 12-28 20:56 ET) | open |
| S5 | Swap the site-wide ski links: the /ski/ hub, city guides and the first 22 in; Breckenridge, Vail, Park City, Stowe, Alta and similar out (they stay linked from the hub). | site-wide footer/menu | D84 (same yes) | open |
| S6 | Ask Google to read the pages that are not indexed (Search Console, first the small mountains, after S1 and S2 are live). | 19 pages | D84 (same yes); owner session does it once S0-S2 are live | waits |

S1 and S2 can be one release if tests and reviews pass; don't hold S1 for S2. Usual QA and the three reviews apply. Missing or wrong cam data goes to ops/data-requests.md (D62).

## Judging it

- Jan 11 (sprint review): share of the 85 pages that answer "open today" (now 35 of 85; aim for 60), indexed pages (66 of 85), and the first 22 against the baseline.
- Feb 2 (Rhea's ski triage): keep, merge or stop, small mountains and famous resorts judged separately. Compare the 22 with the other pages: all ski searches rise in January, so a gain only counts if it beats theirs.
