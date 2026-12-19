# G19 weekly resort facts: Dec 19 reader artifact (read 2026-12-19 19:11Z)

Source: `resort-fact-pages` artifact from resort-facts.yml run 50528109068 (851 pages read, 77 not read: mostly Vail Resorts ticket pages, robots.txt). No page was fetched by hand. Checked with `node tools/resort-research-check.mjs`.

- 770 facts whose quote was still on the same URL: re-dated 2026-12-19 (text unchanged).
- 22 hand-kept price lists whose dollar lines had passed the 30-day limit (read Nov 14 to 18) were compared line by line with the Dec 19 page text. Figures still posted are back (`prices_read` 2026-12-19); the rest were removed.

## Christmas week: what changed

| Resort | Observed Dec 19 (quote) | Change on the page |
|---|---|---|
| Deer Valley | "single-day lift tickets and Ikon Pass reservations are sold out for December 28 through January 1, 2027. Multi-day lift tickets are still available" | new `ticket_alert`: leads the ticket tile and section until Jan 1 |
| Windham | "The Tubing Park is tentatively scheduled to open December 26th." | was Dec 19 |
| Killington | "The Killington Tubing Park is now scheduled to open Monday, December 28, conditions permitting." | was Dec 18; same-day and family-sum prices no longer backed, removed |
| Caberfae Peaks | "We will open December 26 th at 10 am" | was a Dec 12 target |
| Snow Trails | "we do not anticipate being open until after Christmas. An opening date will still depend on the weather" | new `not_open` note (7 days) |
| Hunter, Stowe, Timberline, Telluride, Deer Valley, Wolf Creek, Bogus Basin, Winter Park, Copper, Northstar, Stevens Pass, Mt Bachelor | season lines read Nov 17 to 25 ("no opening date", "closed until winter", "pass closing Nov 16") | replaced with the Dec 19 wording, or removed (Hunter, Stowe: the daily lift count answers it) |
| Jay Peak | "PURCHASE BY DECEMBER 24, 2026 and get all 4 tickets for ... $369+tx all in."; the $99 / $79 early-season prices are gone | deal dated; early-season prices removed |
| Mt Bachelor | "Get $99 Lift Tickets on December 25 ... Must be purchased online." | new deal line to Dec 25 |
| Lutsen | "Lift tickets and lodging are both priced at 50% off holiday rates" through December 25; kids ski free now 2 to 5 nights, with 3+ ski days | new deal; offer re-quoted |
| Canaan Valley | "Ski Area Preview Weekend, December 19–20! Enjoy $45 lift tickets, 6 open trails" | new deal to Dec 20 |
| Stowe | paid base parking "from December 26th to April 4th" | was December 12 |
| Stratton | lifts 8:30 AM on "Dec 24-25, 2026; Dec 28, 2026 - Jan 1, 2027; Jan 18, 2027"; 60% off youth lessons now for March 22 to 28 | hours re-read; $127 and $103 Summit Saver lines gone, removed |
| Timberline | night skiing "Friday and Saturday nights starting on Christmas, plus holiday periods Dec. 25 - Jan. 2, Jan. 17, and Feb. 14, through February 27, 2027"; all ages 4pm to 8pm $60 | new line; "isn't open yet" note removed (not supported any more; its lift list can't be read) |
| Telluride | "Target Opening Day December 11th"; another page line still says December 5 | was Nov 26; page doesn't confirm the lifts opened |
| Sugarbush | Quad Pack and any-day ticket pages return HTTP 404 (also Dec 13) | both offers removed; Mad Bus line gone, Valley Floor bus added |
| Solitude, Schweitzer, Snowbird, Taos, Wisp, Brian Head, Summit at Snoqualmie | $70 most Tuesdays; 3 nights = 15% off lodging, 10% off tickets, $49 5th/6th grader passport; 5th night free; $195 childcare day, up to 33% off 72 hours ahead; $199 lesson 4-pack; tubing open Dec 18; tubing open | new or re-quoted |
| Wisp $319 4-pack, Snowbird Flex-5, Canaan 15% lessons, Schweitzer Dec 12-18 week, Crystal Thursday/Friday night kids' offer | ended ("during one special week in December") | removed |

## Not backed on Dec 19, so not shown
Alta prices (no dollar text on its pages), Heavenly Ski & Play, Telluride snow camp and Happy Hour, Jackson Hole START bus, Bogus Basin rental range, pass and bus, Snowbasin freestyle lesson.

## Kept with their earlier dates (page or line not read this week)
Winter Park kids' lesson + lift ages and book-by (hand read Dec 13; the extractor drops short lines such as "4-14"), Brian Head and Wisp lesson ages (Dec 5).

## Leads for later
Lookout Pass and Mad River Glen pages are readable now (`publish: false` records): holiday rates $82 adult, $64 ages 7 to 17, 6 and under free with a paying adult; Mad River Glen weekday tickets from $39 online. Summit at Snoqualmie: Summit West opens for limited operations Sun, Dec 20. 49 Degrees North: "Adult Tickets are $82 and Youth $66".
