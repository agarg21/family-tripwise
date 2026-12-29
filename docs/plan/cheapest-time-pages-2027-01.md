# Cheapest-time pages: five to start (owner D87, 2026-12-29; QUEUE G26)

Owner, 2026-12-29: "Yes - let's research and build pages for top 5 searches - and see if we can rank really high." The five were named to him first: Hawaii, Disney World, New York, Las Vegas, Cancun. Hawaii is a new destination for this one page only; this doesn't open a Hawaii cluster.

Evidence, tables and sources: `docs/research/cheapest-time-2026-12-29.md`. Data for the pages: `comparisons` in `docs/research/dataforseo-g26-cheapest-time-2026-12-29.json`.

**Why we can win:** page 1 names months and disagrees. The New York, Las Vegas and Cancun pages we read show no prices. Ours prices the same hotels for a family of 4 on real 2027 dates and says how many hotels agree.

## Build order (one page per transaction; no other pages of this type until these five have been live a week, D85.4)

| # | URL | Title (≤60) | Why this order |
|---|---|---|---|
| 1 | /cheapest-time/new-york-city.html | Cheapest Time to Visit New York City: 14 Weekends Priced | Best data; Hotel Week starts Jan 2 and its searches peak in January |
| 2 | /cheapest-time/las-vegas.html | Cheapest Time to Go to Las Vegas With Kids: Dates Priced | Strong finding, weak results page |
| 3 | /cheapest-time/hawaii.html | Cheapest Time to Go to Hawaii: Every Month Compared | Most searches; official figures for every island |
| 4 | /cheapest-time/cancun.html | Cheapest Time to Go to Cancun: Resort Prices by Month | Links to our Cancun resorts page |
| 5 | /cheapest-time/disney-world.html | Cheapest Time to Go to Disney World: Rooms + Tickets | Hardest results page; needs the most official reading |

No year in slugs. "2027" goes in the H1 and first line. No hub page yet.

## Page layout (guide bar, D28)

1. **Answer first:** one sentence with the dates and the price, then "Seen Dec 29 for 2 adults and 2 kids (5 and 8), one room, before taxes and fees."
2. **Three chips:** cheapest, best with school-age kids, most expensive.
3. **The table:** every date, typical night, change against the cheapest, hotels compared. Mark US school-break dates. Rows with fewer than 10 hotels say "few prices yet" and never lead.
4. **Same hotel, different month:** 5 or 6 family hotels we already cover, straight from the receipt.
5. **What to do:** three bullets, then our hotel, room-setup and itinerary pages for that place.
6. **Collapsed:** why prices move, how we checked, official averages, sources.

## Copy and facts by page

**1. New York City.** Answer: "Late January and February. The same 38 hotels typically listed at $321 a night for Feb 5-7 and $742 for Oct 15-17."
- Leave out the Aug 20-22 row (7 hotels): that makes the 14 weekends in the title.
- Four sampled weekends (Jan 22, Jan 29, Feb 5, Feb 26) sit within 3% of each other.
- Surprise worth a chart: Presidents' Day weekend (Feb 12-14) is only 11% above Feb 5-7, and about half the price of the October weekend at 36 of 36 hotels.
- With school-age kids: Aug 13-15 (+29%, 24 hotels) is the cheapest summer weekend sampled with 10 or more hotels.
- Most expensive sampled: Sep 17-19 (+125%, 28 of 28 dearer).
- Hotel Week box: 25% off the hotel's own website rate, Jan 2 - Feb 11. Our prices are Google listings, so don't subtract 25% from them. Read the official hotel map and tick which of our hotels take part. The box drops after Feb 11.
- Example row: Marriott Marquis $412 (Jan 22-24), $547 (Feb 12-14), $976 (Oct 15-17).

**2. Las Vegas.** Answer: "Go Sunday to Wednesday in summer. All 21 hotels we compared were cheaper July 18-21 than July 16-18, typically by 45%."
- Officially, July had the lowest average rate of 2025 and October the highest.
- Cheapest weekend sampled: Feb 5-7. It is one weekend, a week before the Super Bowl, so don't say "February is cheapest" (Jan 22-24 was 71% higher).
- Say in the first screen that resort fees are extra; use the fees already sourced on our Las Vegas hotel page. Add the summer heat trade-off for kids.

**3. Hawaii.** Answer: "September, then October and May. Hawaii hotels averaged $325 a night in September 2026 and $398 in July."
- September was the lowest month in the 2025 full-year figures and again among the months published for 2026; December 2025 was the highest at $449.
- Show the island table; Maui costs far more than Oahu every month read.
- Waikiki, family of 4, 7 nights: Jun 12-19 is 25% above May 8-15 (14 of 14 hotels); Feb 6-13 and Apr 10-17 are about level with May.
- These are state averages for all guests, not family prices: label them.
- **Flights are not in this page.** Say so near the top. Several results-page rivals mean flights when they say February.
- Before release: read the missing island cells and November 2026.

**4. Cancun.** Answer: "Early May, mid-June or October. July is not low season: 9 of 10 resorts listed higher in mid-July than in early May, typically by 31%."
- This contradicts the common "June to October" advice; explain it (Mexican and US school holidays are our likely reason: label it as likely).
- October is about 9% below May at 10 resorts: thin, so say "among the cheapest". Hurricane season runs June to November: say it beside the October tip.
- Check each named resort takes kids; adults-only resorts (Temptation, Secrets, The Pyramid if so) come out, then recompute.
- Google doesn't show whether the price is all-inclusive for all four. Say that, and confirm on the resort's own site before naming a resort's price.

**5. Disney World.** Answer to confirm first: "The last two weeks of August."
- Rooms alone are cheapest Jan 11 - Feb 3, tickets are cheapest in late August and September: show both columns and the family-of-4 total.
- Required before release: ticket prices by date from Disney's own calendar (adult and child 3-9) and room prices from Disney's site. If they can't be read, hold the page; MouseSavers and blog figures alone aren't enough for a lead.
- Our angle against a page that already prices 52 weeks: rooms and tickets shown separately, school-break dates marked, off-site hotels for the same dates.

## Ranking plan

- **Internal links on release day:** from the matching hotel, room-setup and itinerary pages, in plain words ("cheapest time to visit New York"). At most three existing pages per release (approval rule).
- **For AI answers:** the answer sentence, table and read date must be in the HTML without scripts; Dataset markup on the table; CSV download.
- **Link reason:** the Las Vegas and Cancun findings go to `ops/findings-ideas.md`. Repeat the read on a second day before anyone pitches them.
- **Refresh:** first week of each month, same searches, about $0.50 a time from D8 (about $6.70 left on Dec 29). `tools/hotel-price-pull.mjs` needs a panel mode: `location_name`, depth 36 or 54, `most_reviewed`, no title match. A date leaves the page 7 days before arrival. December 2027 goes in once hotels sell it.

## How we judge it

| When | Good | Otherwise |
|---|---|---|
| 2 weeks after each release | Indexed, showing for "cheapest time" searches | Check crawling and links |
| Feb 26 | At least two pages at position 20 or better | Compare with what ranks, fix one named gap |
| Mar 31 | At least one page in the top 10, clicks on two | Stop at five pages |

Next candidates only if that passes: Disneyland (1,000), Universal Orlando (480).
