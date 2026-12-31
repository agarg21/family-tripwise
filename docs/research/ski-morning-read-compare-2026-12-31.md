# S7 morning read vs afternoon read, and first-lift times (read 2026-12-31)

Step 2 of S7 (owner D86; docs/plan/ski-small-mountains-2027-01.md "Morning read"). Morning read: tools/page-generation/resort-status-morning.json (08:04 ET Dec 31, commit 810b6a5f). Afternoon read: resort-status.json (13:31-13:32 ET Dec 31, commit 7e2e3335). Hours pages: each resort's own page, read once on Dec 31 (first read of these pages in the repo; next from Jan 7). Pilot data only; no page shows a morning read yet.

| Resort | Morning 08:04 ET (lifts, trails) | Afternoon 13:31 ET (lifts, trails) | First lift on Dec 31 (own hours page, quoted) | Morning read vs first lift |
|---|---|---|---|---|
| Hunter | 0/12, 13/71 | 6/12, 20/71 | Weekdays "9am - 4pm"; "8:30am" only "Weekends & 1/18 & 2/15" (https://www.huntermtn.com/explore-the-resort/about-the-resort/hours-of-operation.aspx) | Before first lift: the 0 means "not open yet", not closed |
| Mount Snow | 5/19, 11/86 | 8/19, 12/86 | "Weekends & Holidays: 8:00 AM - 4:00 PM", "Weekdays: 9:00 AM - 4:00 PM"; holidays not defined (https://www.mountsnow.com/explore-the-resort/about-the-resort/hours-of-operation.aspx) | At or just after first lift; count grew by afternoon |
| Killington | 8/19, 54/155 | 11/19, 69/155 | "Saturday, Sunday & Peak Days*: 8:00 a.m.-4:00 p.m."; peak "December 25, 2026–January 3, 2027" (https://killington.com/hours) | 4 min after first lift; count grew by afternoon |
| Holiday Valley | 6/13 | 6/13 | "December 26 - January 1: 8:30AM - 10PM" (resort hours, not labelled lift hours; https://www.holidayvalley.com/hours/) | Before 8:30 opening, yet already the afternoon count (page shows the planned lifts) |
| Seven Springs | 0/14, 4/47 | 3/14, 4/47 | "Dec. 27 - Jan. 2" daily, "mostly 9am - 9pm, with 8am - 9pm on Dec. 27 and Jan. 2" (resort operations, not labelled lift hours; Dec 31 not quoted on its own; https://www.7springs.com/explore-the-resort/about-the-resort/hours-of-operation.aspx) | Before first lift (9am): 0 means "not open yet" |

Decision (pages side, for the D86 labels step):
- An 08:04 ET read is before or within minutes of first lift at all 5 resorts on a holiday-week weekday. Two of 5 showed 0 lifts that were open by afternoon, so a morning 0 must never print as "No lifts open" (as the plan says) and a morning count above 0 is "open so far this morning", smaller than the day's count at 3 of 5.
- The morning read should run after each resort's first lift: 9:15-9:45 ET covers all five (latest first lift 9am). The plan's 8:00-9:45 window stays; the read inside it should aim for its end. Recommended next step (S7 step 3): move the morning cron/dispatch to about 9:20 ET and give the 5 pilot resorts a `first_lift` field from these pages before any page shows a morning read.
- Holiday Valley and Seven Springs pages give resort hours, not lift hours: label them "resort hours" if shown.
