# "What we found": a section for original findings (owner D74, 2026-12-27)

Owner: "yes - sounds good"; "the page should provide value in terms of some interesting / original / unconventional insight - traveling on christmas is x% more expensive than 2 weeks later - something like this, or whatever human persona will get curious / interested in".

Not a blog and not news (news has its own section since 2026-12-29, owner D88: docs/plan/scale-tracks-2026-12-29.md). No posting schedule. A finding is published only when it passes the bar below.

## The bar (all five, or it isn't a finding)

1. **Surprise:** it goes against what most parents assume, or puts a number on something they only suspect. Write the assumption down first ("Black Friday is the cheapest time to buy").
2. **One sentence a parent would repeat to a friend,** with a number and a comparison: x% more, twice as much, 3 of 6.
3. **Ours:** from our own dated reads or a comparison nobody else has published. Search first and record who came closest. If a bigger study already has it, drop it or find the part it missed.
4. **Useful:** the parent does something differently (when to book, what to skip, what to ask).
5. **Holds up:** sample size and dates sit next to the claim. If the sample is small, the headline says what was compared ("the same 4 hotels"), never a claim about a whole city or industry.

**Curiosity check (added to the persona review):** show each of the three personas only the headline and one line. Each says what they expected, whether they would tap, and what they would tell a friend. At least two of three must tap, and one must say it surprised them. Otherwise rewrite the headline or drop the finding.

## Page order

Headline finding → what most people assume, against what we saw → one chart → "what to do about it" in 2-3 bullets → short note in the owner's own words (he writes or approves it; never drafted as his without that) → table → CSV and reuse-with-credit line → how we checked, sample and limits → what we don't know.

## Order change (owner session, 2026-12-28)

The owner expected the first finding to sit in this section; it went live under /deals/ because the D72 plan was written before D74. So: build the hub now, before the Black Friday page; every new finding, Black Friday passes included, is published under /findings/. Moving the live page (/deals/holiday-family-travel-deals-checked.html) needs its own Approved row in ops/OWNER.md (URL change): do not move it without one. It stays under /deals/ as a record of checked offers and is not a finding: the owner asked what a parent gains from "13 had no family price at all" (2026-12-28) and it fails bar 1 and bar 4. Do not put it on the hub or pitch it.

**Correction needed on the live page (treat as a live-site defect):** "had no family price at all" overstates it. We read the offer pages, not the booking pages. Carnival's public sailing pages do show a price for 4 (read 2026-12-28), so say "the offer page didn't show what a family of 4 pays" everywhere: headline block, intro, CSV column, meta description, structured data and any page that repeats it.

## Build (operator; hub first, see the order change above)

- Hub at /findings/, titled "What we found": one card per finding with the headline number, one line and the date checked. Newest or most surprising first; no empty slots, no "coming soon".
- Existing pages keep their URLs; the hub links to them. New findings go under /findings/ unless they fit an existing section better.
- Link the hub from the homepage and the site footer (site-wide, covered by D74). Not in the top menu until it has 5 findings.
- Search check for each finding page as usual. The hub itself is for readers and reporters and needs no keyword.

## First cards (figures from our records; recheck before release)

| Page | Headline to test | Basis and limit |
|---|---|---|
| holidays/holiday-hotel-prices-family-of-4.html (live) | "Same hotels, four weeks apart: Christmas more than doubled the price in New York. In Las Vegas it was cheaper." | Christmas weekend against Jan 22-24, family of 4, seen Dec 2. New York: 4 of 4 hotels up, median +128%. Las Vegas: 4 of 4 down, median -10%. Only 4 hotels per city; say so beside the claim. |
| Kids sail free (new, first to build after the hub) | "Kids sail free? Adding two kids still raised the cruise price by about three-quarters." Test the wording; use only what the full sample shows. | Pilot below: 3 Carnival sailings, +76% to +79%. Not publishable yet. |
| Black Friday passes (queued) | "Waiting for Black Friday never made these theme-park passes cheaper. At three parks it cost more." | 6 parks; LEGOLAND New York is the counterexample. |

## Ideas to test next (hypotheses, not findings)

- **Kids sail free: pilot done 2026-12-28, promising.** Carnival's public sailing pages, cheapest inside room, 2 guests against 4, while Carnival advertised free cruise fare for 3rd/4th guests on select sailings (offer ended Dec 28). The site shows a rounded average per person; totals are ours.

  | Sailing from Miami | 2 guests | 4 guests | Two more guests add |
  |---|---|---|---|
  | Conquest, Feb 15-19, 2027 | $227 x 2 = $454 | $200 x 4 = $800 | $346 (+76%) |
  | Sunrise, Feb 6-11, 2027 | $236 x 2 = $472 | $211 x 4 = $844 | $372 (+79%) |
  | Sunrise, Nov 28 - Dec 2, 2027 | $246 x 2 = $492 | $217 x 4 = $868 | $376 (+76%) |

  Before it can be a finding: (1) at least 12 dated sailings, several ports and lengths, school-break and ordinary weeks, and a second cruise line whose pages open normally; (2) for each, whether the line itself marks that sailing as included in a kids-free offer: we do not know this for the three above, so never write that these kids "sailed free"; (3) how much of the difference is taxes and fees; (4) whether 2 and 4 guests get the same room type; (5) the page did not ask ages, so say "guests". Read by URL only, no booking steps, at most 3 sailings per line per day (D79 rules). Search first for who has published this.
- **The two-week shift:** the same hotels on a peak weekend and two weeks later, for February break and spring break. Collect both dates in the G23 price reads so the result is ready before families book.
- **The fifth person:** the same hotel and night for 4, then 5 people: how many hotels stop showing a room, and the price jump where they don't. Others publish single-hotel prices; check for a multi-city study first.
- **Connecting rooms:** 68 of the 100 hotels on our room pages don't say in what we read whether rooms connect. Others have counted this too, so pair it with hotel staff answers if they arrive.
