# Family-only hotel reviews: source terms and our current practice (R4, owner D82)

Research only (plan: docs/plan/family-reviews-research-2026-12.md, steps 1-3). Read by the operator on 2027-01-01 from public pages; no account, no review pulls, no spend, no page change. Short quotes only. This is a reading of the terms, not legal advice.

## Recommendation

**Ask the provider (LiteAPI/Nuitee) before any account or coverage test; drop Booking.com, Expedia and Tripadvisor as review sources.**

- LiteAPI is the only family-tagged API not already ruled out, but its API terms license the data "solely to deliver travel services to your end users" and bar "derivative works" and "creating databases ... outside the permitted scope". An own-words summary of family reviews on a guide page is not clearly inside that scope, and its sample reviews carry `source: Tripadvisor`, whose site terms bar AI aggregation. So the coverage test (step 4) is only worth doing if Nuitee answers the questions below with a yes in writing.
- Booking.com's partner terms allow its materials only to run its booking platform on our site, with no derivative works and no mixing with our own content (cl. 8.1/8.3/8.5): a themes summary built from partner materials appears to fall outside that licence. Expedia's site terms allow personal, non-commercial use only; its creator/affiliate program terms sit behind a sign-in.
- Our current "Review themes" (below) are hand paraphrases of small public samples from sites whose terms limit commercial reuse (Booking.com's consumer terms could not be read: robot check). The July samples are older than 90 days; some October parts are already 90+ days and the rest pass 90 days by mid-January. Separate owner decision proposed below; no page change in this item.

## Sources

| Source | Family tag | Allowed use (as read) | Limits | Cost | Read |
|---|---|---|---|---|---|
| LiteAPI / Nuitee `/data/reviews` | Yes: `type` (e.g. "family with young children"); `source` per review (e.g. "Tripadvisor", "Nuitee") | API Terms Part 2 §3: licence "solely to deliver travel services to your end users" (browsing, rates, bookings); excluded: "derivative works", "Storing, copying, or creating databases ... outside the permitted scope". §5: not "To build, train, or enrich third-party datasets, machine learning models". §4: hotel information is Nuitee's IP. No review-specific, attribution or cache-time clause | Docs: `getSentiment` analyses "the last 1000 reviews" into 1-10 categories and pros/cons; with `language` at most 10 reviews. Usage/display rules not on the docs page | Not stated on the pages read (pricing page not read) | [Terms](https://nuitee.com/terms-and-conditions) (Part 2 updated 12 Sep 2025), [Hotel Reviews docs](https://docs.nuitee.com/docs/hotel-reviews), 2027-01-01 |
| Booking.com partner (affiliate) | On booking.com only; not in any partner content term read | General Partner Terms v2 cl. 8.1/8.3: licence only to distribute the Booking platform; cl. 8.5: no amending or derivative works, no combining with own or competitor content; cl. 5.2(e): API materials only to enable the integration; cl. 5.2(b): never cache live results | Affiliate guidelines page did not render; booking.com consumer terms page returned a robot check (not retried) | Not stated in terms read | [General Partner Terms v2 (PDF)](https://image.email.partnerships.booking.com/lib/fe3011737364047d711079/m/1/8561ae5a-efdc-4bdb-93d3-da8ba2dd5d03.pdf) (undated), 2027-01-01 |
| Expedia (site + Travel Creator/affiliate program) | On expedia.com only | Expedia Terms of Service §2: "only use our Service for personal and non-commercial purposes"; no copying "using any robot, spider, scraper or other automated means or any manual process"; §10: reproduction "in whole or in part" prohibited. Program content-rights terms not public (sign-in) | Creator program page shows no content or API terms | Not stated in terms read | [Terms of Service](https://www.expedia.com/lp/b/terms-of-service) (last revised 08-10-2026), [Creator program](https://creator.expediagroup.com/affiliates), 2027-01-01 |
| Tripadvisor (site, via DataForSEO) | Yes (`visit_type: families`) | Site terms bar AI/automated access, copying or aggregation without written permission (owner session read, 2026-12-28) | Content API: at most 5 reviews per place | DataForSEO per call | Plan doc table; not re-read |
| Google Places API | None found | No storing; no derived content (owner session read) | At most 5 reviews | Per call | Plan doc table; not re-read |

## Where today's "Review themes" come from (rendered pages, 2027-01-01)

| Page | What the page says about the sample | Sample date | Flag |
|---|---|---|---|
| /where-to-stay/new-york-city-family-hotels.html | "Public Expedia and Booking.com review pages checked July 25, 2026"; "general guest signals rather than parent consensus" | Jul 25, 2026 | Expedia ToS; Booking consumer terms unread; >90 days |
| /where-to-stay/chicago-family-hotels.html | "Public Expedia, Booking.com, Tripadvisor, Hotels.com, KAYAK, Hilton, Marriott, IHG, Swissotel, Four Seasons, and Langham review pages checked July 23, 2026" | Jul 23, 2026 | Includes Tripadvisor (AI-aggregation bar) and Expedia/Booking; >90 days |
| /where-to-stay/san-diego-family-hotels.html | "Public Expedia, Hotels.com, KAYAK, Tripadvisor, Booking.com, Hyatt review, Tripster, and KidTripster pages" | Jul 18-21, 2026 | Includes Tripadvisor (AI-aggregation bar); >90 days |
| /where-to-stay/san-antonio-family-hotels.html (the with-kids page links to these themes) | "public Expedia and Booking.com pages checked July 26, 2026" | Jul 26, 2026 | Expedia ToS; Booking consumer terms unread; >90 days (QUEUE G18 re-sample) |
| /where-to-stay/las-vegas-family-hotels.html (the with-kids page links to these themes) | "Public Expedia, Booking.com, Hotels.com, Tripadvisor, Trip.com, Hilton, and Marriott price or review pages checked July 22, 2026" | Jul 22, 2026 | Includes Tripadvisor (AI-aggregation bar) and Expedia; Booking consumer terms unread; >90 days |
| /where-to-stay/puerto-vallarta-family-resorts.html | "Two selected Garza Expedia review bodies, inspected October 9"; also "Two selected Bahia Mita January 2026 family reports" linking a tripadvisor.com review page (inspection date not shown beside it; Bahia facts keep October 3) | Oct 3-9, 2026 | Expedia ToS; Tripadvisor (AI-aggregation bar); Garza 84 days old |
| /where-to-stay/london-family-hotels.html | "selected reviews, inspected 2026-10-02" and "2026-10-13"; linked review pages on tripadvisor.co.uk, tripadvisor.com and booking.com; one shows "Review collected in partnership with hotel" | Oct 2-13, 2026 | Tripadvisor (AI-aggregation bar) / Booking; Oct 2 part now 91 days old |
| /where-to-stay/boston-family-hotels.html | "Two selected Family-labeled Fenway review bodies, inspected October 3" (April/May 2026 stays posted in June) | Oct 3, 2026 | Source site not named in visible text (to confirm); 90 days old |

All pages already label these as small samples, not ratings and not our stays (AGENTS.md Product Rules hold). None states a family-only count.

## Questions to send Nuitee (LiteAPI) before the coverage test

1. May a travel guide site that also links to bookings publish its own-words summary of review themes (no review text, no reviewer names) and counts from `/data/reviews`, per hotel?
2. Reviews with `source: Tripadvisor` (or others): whose terms apply, and may they be summarized or counted at all?
3. May we store review-derived counts and our summaries, and for how long? Must the pages credit LiteAPI or the review source?
4. Does the `getSentiment` output (pros/cons, category scores) count as Nuitee data we may display, and with what attribution?

## Proposed follow-ups (separate queue items; owner decides)

- **Owner yes/no:** stop re-sampling hotel review themes by hand from Expedia, Booking.com and Tripadvisor pages (this cancels the G18 "SA July review themes" re-sample), and leave the existing dated themes (July and October) as older dated observations until a licensed source or an owner decision replaces them. Recommendation: yes.
- **Owner task:** send the four questions above to Nuitee (or approve a session sending them from hello@familytripwise.com); only a written yes unlocks step 4.
