# G19 weekly resort facts: Dec 26 reader artifact (read 2026-12-26 19:31Z)

Source: `resort-fact-pages` artifact from resort-facts.yml run 51997319322 (scheduled, success). No page was fetched by hand. Checked with `node tools/resort-research-check.mjs` (remaining misses: pages the reader did not fetch, below).

- 783 facts whose quote was still on the same URL: re-dated 2026-12-26 (text unchanged).
- Hand-kept price lists (`prices_read` 2026-12-19) were not re-read line by line this week; they hide from Jan 19 as before.

## What changed

| Resort | Observed Dec 26 (quote) | Change on the page |
|---|---|---|
| Windham | "The Tubing Park is tentatively scheduled to open December 30th." | was Dec 26 (Dec 19 read); research fact, hand backup line and table row now say Dec 30, past tense after Dec 30 |
| Killington | tubing page no longer has "now scheduled to open Monday, December 28"; it lists "Dec. 28–Jan. 2: Adult (18+) \| $27" and "Youth (17 & under) \| $23" plus the peak/non-peak table | hand line now says the Dec 28 date is Killington's Dec 19 word and the Dec 26 page lists prices from Dec 28 but no opening date |
| Deer Valley | "single-day lift tickets and Ikon Pass reservations are sold out for December 27 through January 2, 2027. Multi-day lift tickets are still available" | `ticket_alert` now Dec 27–Jan 2 (was Dec 28–Jan 1) |
| Snow Trails | "With this we can now set Opening Day for tomorrow Sunday, December 27th ... Advanced bookings are required online. Walk-ups unavailable." Tubing "opening day is still to be determined" | Dec 19 `not_open` note removed (no longer on the page); the daily lift count answers "is it open" |
| Winter Park | deal page now reads "This season, kids' lift tickets are free when you book a lesson." and "Kids ski free - Free kids lift ticket with the purchase of a kids lesson."; the book-by Feb 28, 2027 line was not in the text read; the age band reads "Blackout Dates \| 4 - 14" (table run together) | Dec 13 hand-joined research quotes replaced with the two lines read; the hand line in resort-conditions.json (ages 4 to 14, book by Feb 28) stays, labelled read Dec 13 (Feb 28 not in the Dec 26 text: re-read next artifact); lesson-age and Gemini lines re-dated on the deal page that now carries them |
| Grand Targhee | "Receive up to $500 off your airfare per person when you book your roundtrip flights, lodging and a qualifying activity through Jackson Hole Resort Reservations." | the "before November 30th, extra $100" clause is gone; removed |
| Angel Fire | "free parking in large, nearby parking areas" (was "three large") | re-quoted |
| Sunlight | partner list now adds "Snow King in Wyoming" | re-quoted |
| Mt Bachelor | Christmas Day $99 ticket line gone; new line "Get $99 lift tickets every Thursday in January, February, and March." | Dec 25 deal removed; Thursday line is a lead (no day dates, so it would show as "no end date") |
| Canaan Valley | "Ski Area & Tube Park Reopen Saturday, December 26!"; preview-weekend line gone | Dec 19-20 deal removed (already hidden) |
| Brian Head | webcam page no longer has "Tubing and Night skiing are open as of 12/18." | removed |
| Summit at Snoqualmie | tubing page now leads with "Summit East & the Nordic Center will open for the season Saturday, Dec. 26"; "Tubing Park is now open" line gone | removed |

## Kept with their earlier dates (page or line not read this week)
- Bromley parking ("General parking is always free at Bromley", read Dec 19): its snow-report page came back with 20 lines of menu text only; kept at Dec 19 (removing it would drop the page below the publish bar, an indexability change).
- Brian Head and Wisp lesson ages (Dec 5), Wintergreen pass and shuttle pages: not fetched by the reader.

## Holds checked
- Telluride: every page still says "target opening December 11th" (one older line says December 5); no line confirms the lifts opened. No change.
- Winter Park ages: the extractor fix shows "4 - 14" but beside the wrong label; not used.

## Leads for later
Mt Bachelor $99 Thursdays Jan to Mar; Killington Dec 28 to Jan 2 tubing prices ($27 adult, $23 youth; lines also show $27.20 and $23.20, basis unclear); Canaan Valley weekday/weekend ticket and tubing prices ($55/$65 lift, $20 tubing session) on its deals page.
