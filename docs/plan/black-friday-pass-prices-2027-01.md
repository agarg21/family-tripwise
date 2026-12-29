# Finding: Black Friday wasn't the cheapest time to buy (theme-park passes)

Owner session, 2026-12-27 (owner D73: "yes do these"). Separate from docs/plan/deal-reality-check-2027-01.md (could families price a deal?). This one asks when a pass was cheapest. Build after that page; link the two.

## The finding

At the six SeaWorld-family parks we read both before and during the Black Friday sale, no 2027 pass or Fun Card we compared was cheaper in the Black Friday sale than in the presale 1 to 3 weeks earlier. At three it cost more. Pass rows below are per person, before tax and fees.

| Park, pass | Presale (read) | Black Friday sale (read) | December (read) | Source: docs/research/deal-checks-2026-* |
|---|---|---|---|---|
| Busch Gardens Tampa, Fun Card (Busch Gardens only) | $89.99 (Nov 6, 13) | $94.99 (Nov 20, 27) | $104.99 (Dec 4 to 25) | 11-06-busch, 11-13-busch-gardens, 11-20-busch-gardens, 11-27-busch-gardens, 12-04/11/18-busch-gardens-tampa |
| Busch Gardens Williamsburg, 2-Park Fun Card | $112.99 (Nov 14) | $113.99 (Nov 20) | $124.99 (Dec 14) | 11-14, 11-20, 12-14-busch-gardens-williamsburg |
| Sesame Place Philadelphia, Bronze pass | $103.50 (Nov 13) | $119.25 (Nov 20) | not read | 11-13, 11-20-sesame-legoland-ny |
| SeaWorld Orlando, Fun Card (SeaWorld only) | $104.99 (Nov 2, 13) | $104.99 (Nov 20, 26, 28) | $104.99 (Dec 3, 10, 22) | 11-02, 11-13, 11-20, 11-26, 11-28, 12-03, 12-10, 12-22 |
| SeaWorld San Antonio, SeaWorld + Aquatica pass | $91.99 (Nov 8, 15) | $91.99 (Nov 22) | not read | 11-15, 11-22, 11-29 |
| Sesame Place San Diego, Silver pass | $121.50 (Nov 8, 15) | $121.50 (Nov 22) | not read | 11-15, 11-22, 11-29 |

## Limits the page must state

- Williamsburg on Nov 27 showed $119.99 with leftover October text (11-27-busch-gardens). Do not use it as the Black Friday price; mention it in the notes.
- Williamsburg's Busch Gardens-only card went the other way later: $113.99 (Nov 20), $104.99 (Dec 14).
- Sesame Place Philadelphia: Bronze and Silver rose ($153 to $162); Gold did not change ($193.50).
- SeaWorld San Diego: we read $77.99 (Nov 8, 15) and $104.99 (Dec 14) but did not read it during Black Friday. Leave it out of the count.
- Counterexample to show near the top: LEGOLAND New York's Standard pass fell from $99 (Nov 13) to $79 (Nov 20).
- Prices are what the official pages showed on those days. Day tickets are not covered; some rose, some fell. No claim about why prices moved, and no claim that a sale was fake.

## What the operator builds (QUEUE R3, after the deal reality check)

- One page, at /findings/theme-park-passes-black-friday-prices.html (findings section, D74; changed 2026-12-28). Record the SERP check first ("when do theme park Black Friday sales start", "best time to buy SeaWorld Fun Card"); if there is no distinct job, make it a section of the deal reality check page instead.
- Top: the finding in one line, the LEGOLAND counterexample, one small line or dot chart (price by read date, one line per park), then the table with read dates.
- CSV of every dated read behind the chart: park, pass, date read, sale name, price, "regular" price shown, source URL. Offer both for reuse with a credit link.
- Integrity reviewer checks each row against the dated notes. Persona and design reviews as usual. Keep the URL and refresh it in Nov 2027.

## Pitch (Rhea drafts; owner sends; only once the page is live)

Sites that covered these sales: Haunted Attraction Network, Deep Arrival (already cites our LEGOLAND New York page), Attractions Magazine, Pirates & Princesses, park.fan, Theme Park Savvy. One line: "We noted pass prices through November. At six SeaWorld-family parks, waiting for Black Friday never saved money, and at three it cost more."
Haunted Attraction Network was sent a correction on 2026-12-27 (Tampa card with Adventure Island: $118.99, not $94.99). Wait for its reply before pitching it.

## Live correction (owner session, 2026-12-29; before any pitch)

The page says "0 of 6" and "At 6 parks, Black Friday wasn't the cheapest time to buy a pass". Our reads support that fully at four parks only:

| Park | Read between Nov 26 and Nov 30? |
|---|---|
| Busch Gardens Tampa | yes, Nov 27 |
| SeaWorld Orlando | yes, Nov 26 and Nov 28 |
| SeaWorld San Antonio | yes, Nov 29 |
| Sesame Place San Diego | yes, Nov 29 |
| Sesame Place Philadelphia | no: the only sale read is Nov 20, a week before Black Friday |
| Busch Gardens Williamsburg | no usable read: Nov 20 is the last clean one; Nov 27 ($119.99) had leftover October text |

A price drop over the weekend itself at those two parks would not show in our data. The table gives the dates, but the headline, the answer figure and the limits don't say it.

Change on the page, the hub card, the CSV notes, meta/og text, structured data, and the /deals/ and D72 links that repeat the claim:

1. Headline: "At 4 parks, Black Friday weekend wasn't the cheapest time to buy a pass". Answer figure: "0 of 4 cheaper", with the split among those four: 1 cost more (Tampa), 3 the same.
2. Philadelphia and Williamsburg stay in the table and chart, marked "sale price read Nov 20, not on the weekend". Their rises are true as dated reads ($103.50 on Nov 13 to $119.25 on Nov 20; $112.99 on Nov 14 to $113.99 on Nov 20), so say them that way, not as Black Friday results.
3. First line under Limits: "We didn't get a usable price at Sesame Place Philadelphia or Busch Gardens Williamsburg on Black Friday weekend. A lower price could have appeared then."
4. "Buy in the presale" advice: limit it to the four parks.
5. LEGOLAND New York: check docs/research/deal-checks-2026-11-27-legoland-passes.md for a Nov 27 read and add it if there is one.
6. San Antonio: name the product as the "2027 Season Pass with Aquatica", not the Silver annual pass (a local site lists the two-park Silver at $104.99 in the presale; different product).

Keep the URL. Note the correction and its date on the page.

Rhea's 7 drafts (2026-12-28) carry the "six parks" sentence. Hold them until the page is corrected; the owner session then gives the corrected sentences.

## Pitch decision (owner, 2026-12-29)

The correction is live (c4d845dc). The finding is small now (one of four parks cost $5 more, three the same) and a month late, so:

- Two emails only, rewritten by the owner session as Gmail drafts from hello@familytripwise.com, waiting for the owner to send: Whistle While You Work (their guide still shows the Nov 10 presale price; ours helps them update it) and Deep Arrival (their Dec 23 price extends our two Sesame Place Philadelphia reads).
- Held, not sent: ThrillZing, Fresh Calendars, ClickOrlando, We Walk San Antonio, Pirates & Princesses. Rhea's drafts for these say "six parks"; don't send them. The angle for next time: "The sale changed names three times, the price didn't" (SeaWorld Orlando Fun Card: $104.99 at every read from Nov 2 to Dec 22, under Presale, Black Friday and Holiday Sale).
- November 2027: read every park in the presale, on Black Friday itself and on Cyber Monday, and pitch in early November, before the sales start.

Rhea: please mark the five as held in ops/outreach-2026-12.md. Whoever sends the two logs the date there.
