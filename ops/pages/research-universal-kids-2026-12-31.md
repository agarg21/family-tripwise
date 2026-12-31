# Universal Kids Resort: release notes and open reads (page lane, 2026-12-31)

Page and record: branch `q/pages-universal-kids` (`tools/page-generation/theme-parks/universal-kids-resort.json` holds every fact, quote, URL and read date). Reuse the reads until Jan 7.

**What ranks now:** family blogs, a local parents' magazine and real-estate blogs. One guide ranking for heights lists rides that aren't in Universal's safety guide. No result we saw puts closed days, heights and the ticket age on one page.
**What ours adds:** the days the park is open, worked out from Universal's closing dates (39 closed days in January and February 2027, every day from January 19 to February 11), above a height picker from the official guide.

**Before release**
1. Template 2 passes its Jan 6 re-review (D85.4), and `ops/OWNER.md` has a row for parks beyond the first five (a new place for us; asked 12-31).
2. If it is more than a few days later: re-read the closing dates (Universal's vacation hotel page, the URL in the record) and Visit Frisco's guide for the ticket price. Update the read dates.
3. Merge main, regenerate, re-test. If a fact changed, integrity again.
4. After release: put "re-read closing dates before April 21" in STATE. The title promises closed days, and after that date the page only says the list ended.

**Couldn't read:** universalkidsresort.com tickets, calendar, FAQ and family services pages return no text. Unknown: park hours, single stroller price, Child Swap, water play in winter, whether $49.99 includes tax. A blog gives $44.99 as the lowest one-day price; not used.
**Photo:** Commons has none of the park. Frisco's water tower stands in and the caption says so. An official media-kit photo would be better (D17).
**Generator additions:** `park_closed` (posted closing ranges become open days, a box above the picker and a table), `one_rule`, `check_line`. The other five park pages change only by the footer link.
**Reviews:** integrity FAIL (4 P2), FAIL (1 P2), PASS_WITH_P3. Persona 3.67 then 3.92. Design 3.71 then 4.0.
