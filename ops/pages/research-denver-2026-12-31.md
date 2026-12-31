# Denver free museum days: release notes and open reads (page lane, 2026-12-31)

Page and record: branch `q/pages-denver` (`tools/page-generation/free-museum-days/denver.json` holds every fact, quote, URL and read date). Reuse the reads until Jan 7.

**What ranks now:** the museums' own pages, the culture tax district's calendar (scfd.org, 2026 PDF only) and local parent lists. One 2027 list ranks: grouped by museum, no savings, says most free days are for Colorado residents, and three of its Dinosaur Ridge weekdays don't match 2027.
**What ours adds:** one date order for eight places, savings for a family of 4, when each zoo ticket opens, and what each museum's own page says about who gets in.

**Before release**
1. Template 1 passes its Jan 5 re-review (D85.4), and `ops/OWNER.md` has a Denver row (new destination; asked again 12-31).
2. Merge main into the branch, regenerate, re-test. If a fact changed, integrity again.

**Re-read from Jan 7** (or on release day if later)
- Denver Zoo free days: it prints "Saturday, Nov 21", a Sunday in 2027 (left out). Its free-day page says first come, first served; its hours page and FAQ say online lottery.
- Save the exact sentence for: hammonds, still-kids, still-pwyw, dam-play, dam-faq ("free to all visitors"), rail-free, dmns-under3, dino. The record marks some with quote_is.
- Wings Over the Rockies ticket price (not on five of its pages) and more 2027 dates after April 29.
- Botanic Gardens 2027 hours; 2027 dates for Four Mile, Firefighters, Dinosaur Ridge (its events page showed 2024).
- History Colorado: both pages failed to load. US Mint: robots.txt answers with a browser check, so skip it. Money Museum: the page we got covers Kansas City.

**Reviews:** integrity FAIL (3 P2) then PASS_WITH_P3; parent and design FAIL (4 P2) then PASS, persona 4.0 (clarity 4 each), design 4.0. The P3s about this page's wording were fixed after cycle 2.
