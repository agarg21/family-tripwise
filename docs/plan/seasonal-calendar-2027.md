# Seasonal calendar, Jan – May 2027 (owner 2026-12-27, QUEUE G23)

Owner, 2026-12-27: "let's think through the next set of time sensitive content for next few months and add that to our strategy and plan." This replaces docs/plan/holiday-calendar-2026.md once G16 ends on Dec 31.

How the operator uses it: same as the holiday calendar. When no live defect, high trend flag or higher QUEUE item is due, take the earliest open row whose **watch from** has passed; mark it `done` (commit), `dropped` (reason) or `waiting` (next read date). Rows are work, not facts: every date, price and rule on a page comes from the official page on the day it is read. Dates marked "reported" come from third parties (links below) and must be confirmed officially before they appear on a page or post. New URLs still need the SERP check (distinct job, demand, maintainable evidence, no clean fit in an existing page).

## Fixed and reported dates (read 2026-12-27)

- MLK Day Mon Jan 18 (federal). NYC schools closed Jan 18 ([NYCPS 2026-27 calendar PDF](https://www.schools.nyc.gov/docs/default-source/sections/calendar/2026-27-school-year-calendar.pdf)).
- Lunar New Year Sat Feb 6; Mardi Gras Tue Feb 9; Ramadan from about Feb 8; Easter Sun Mar 28, Good Friday Mar 26; Passover Apr 22–29 ([acadcalendar 2027](https://acadcalendar.com/2027-calendar/), [calendardate 2027](https://www.calendardate.com/year2027_holidays.php); calendars, not organisers).
- Presidents' Day Mon Feb 15.
- NYC midwinter recess Mon Feb 15 – Fri Feb 19 (official: [schools.nyc.gov event page](https://www.schools.nyc.gov/calendar/contentdetails/2027/02/15/default-calendar/midwinter-recess-schools-closed)); NYC spring recess Thu Apr 22 – Fri Apr 30 (reported: [NYC 311](https://portal.311.nyc.gov/article/?kanumber=KA-02522), [NBC New York](https://www.nbcnewyork.com/news/local/nyc-public-school-students-return-to-classes/6545637/)).
- Massachusetts February vacation Feb 15–19 and April vacation Apr 19 (Patriots' Day) – Apr 23 (reported for Boston and other districts: [publicschoolscalendar.com](https://publicschoolscalendar.com/massachusetts/)).
- Chicago Public Schools spring break Mar 22–26 (reported: [Mommy Poppins](https://mommypoppins.com/chicago-kids/chicago-public-schools-calendar-2024-2025), [publicschoolscalendar.com](https://publicschoolscalendar.com/illinois/chicago-public-schools-calendar/); confirm on cps.edu).
- To read on official pages in the first week of January: DC (DCPS), Orlando (Orange County Public Schools), San Diego Unified, Las Vegas (Clark County), San Antonio (SAISD and Northside) spring breaks; Memorial Day Mon May 31.

## Calendar

| # | Moment | Cities | What to capture | Watch from | Capture by | Status |
|---|---|---|---|---|---|---|
| 1 | Holiday pages after the season | all holiday pages | Jan 4–7: turn each Christmas/NYE page into "Christmas 2026: what happened, dated" plus a short "plan for 2027" box; keep URLs indexed (lifecycle below) | Jan 2 | Jan 8 | open |
| 2 | MLK long weekend (Jan 16–18) | NYC, DC, Boston, Chicago, + ski | Free/discount days and MLK family events (DC museums, service days), ski weekend hours and lift tickets, one weekend price sample per city near ski | Jan 2 | Jan 9 | open |
| 3 | Winter weekends near each city | NYC, Boston, Chicago, DC | Indoor backups for cold/snow days (museums, play spaces, water parks) with family-of-4 costs; refresh "this week" weekly | now | rolling | open |
| 4 | Lunar New Year (Feb 6) | NYC (Chinatown cards exist), SF-style events in our cities, Boston, Chicago, DC, Las Vegas, San Diego | Parades, firecracker ceremonies, kids' events, crowd/stroller notes | Jan 5 | Jan 25 | open |
| 5 | February break (Feb 15–19) — the big one | NYC, Boston first; then DC, Chicago (Presidents' Day) | "February break with kids" per city after the SERP check: open days, camps, museum programs, day trips, ski; hotel weekend samples for Feb 12–14 and the break week; deals that save ≥5% | Jan 4 | Jan 25 | open |
| 6 | Ski: Presidents' week and spring skiing | resort pages, city ski pages | Holiday-week ticket prices, sold-out notices, learn-to-ski deals (January), spring-skiing and closing dates from status reads | now | Feb 1; Mar 1 | open |
| 7 | Cruise "wave season" and summer deals | deals | Family cruise and resort offers Jan–Mar priced for 4 (D21/D22); summer theme-park passes and kids-free offers (D77: daily deal lane, docs/plan/wave-season-deals-2027.md) | now (D77, 12-27) | rolling | open |
| 8 | Mardi Gras (Feb 9) and Carnival weekends | San Antonio, Orlando (Universal), others that run family parades | Kid-friendly parades with dates and cost | Jan 10 | Feb 1 | open |
| 9 | St. Patrick's Day | Chicago (river dyeing, parade), NYC, Boston | Official dates, family viewing spots, early-start tips | Feb 1 | Mar 5 | open |
| 10 | Spring break: Chicago (Mar 22–26), Easter (Mar 28) | Chicago families heading to Orlando, San Diego, Las Vegas; Easter egg hunts in all cities | Where Chicago families go and what it costs for 4 from ORD; Easter events with dates | Feb 1 | Mar 1 | open |
| 11 | DC cherry blossoms | DC | Peak-bloom forecast when the Park Service posts it, festival dates, stroller-friendly viewing, crowd timing | Feb 20 | Mar 10 | open |
| 12 | April breaks: Boston (Apr 19–23), NYC (Apr 22–30) | Boston, NYC, and destinations they fly to | Same pattern as row 5; Passover-friendly notes where official | Feb 15 | Mar 25 | open |
| 13 | Memorial Day and summer kickoff | all | Water park and beach openings, summer pass deals, first summer weekend samples | Apr 1 | May 10 | open |

## Older pages: keep them (lifecycle)

- Seasonal URLs (Christmas, New Year's Eve, Black Friday, February break) stay live and indexed all year. They earned page-one positions; deleting them throws that away.
- After the season each page shows dated results ("what happened in 2026", read dates) and a short "next season" box. No forward-looking promises and no last year's dates presented as this year's (AGENTS.md fresh content).
- About 6–8 weeks before the next season the operator refreshes the same URL with the new year's official dates.
- Expired deals and events drop off /deals/, /this-week/ and the post queues automatically; ended deal pages keep their honest page (owner O54).
- A seasonal page is only removed or redirected with an owner-approved row (AGENTS.md approvals).
