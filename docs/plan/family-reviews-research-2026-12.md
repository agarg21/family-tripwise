# Research: family-only hotel reviews (owner D82, 2026-12-28)

Owner: "For hotels - are we able to aggregate only the parents / family review for each of the area / hotel we care about?" and "lets add it operator backlog, this is a research topic". Research only: no page, data pull or spend until the owner reads the result.

## Question

Can we show, per hotel and per area, what families (not all guests) praise and complain about, from a source whose terms allow it, with enough recent family reviews to be honest?

## What we know (read 2026-12-28 by the owner session)

| Source | Family tag | Terms / limits seen | Status |
|---|---|---|---|
| LiteAPI (Nuitee) `/data/reviews` | Yes: `type`, e.g. "family with young children"; also score, date, headline, pros, cons, `source` | Free account with sandbox key. Rules on publishing, storing or summarizing not read yet. One documented sample row has `source: Tripadvisor`, so check whose terms apply per source | Best candidate |
| Tripadvisor via DataForSEO reviews endpoint | Yes: `visit_type: families` | Tripadvisor's site terms bar AI or automated systems from accessing, copying or aggregating content without written permission | Do not use |
| Tripadvisor Content API | Not checked | At most 5 reviews per place; no storing except the location id | Too few |
| Google Places API | None found | At most 5 reviews; no storing; no content derived from it | Too few |
| Booking.com, Expedia partner feeds | Booking and Expedia tag families on their sites | Partner contract needed (docs: owner's hotel inventory notes); review terms not read | Check terms only |

## Work

1. **Desk research (operator, no account needed).** Read the public terms of LiteAPI, then the Booking.com and Expedia affiliate programs: may a site publish its own-words summary and counts, must it show the source, may it store reviews and for how long, may AI process them? Quote no more than a short phrase; link and date each. Mark unclear points as questions for the provider.
2. **Our own practice.** List where the current "Review themes" on hotel pages came from (source, date, sample), and flag any source whose terms don't allow it. Findings only; propose fixes as separate queue items.
3. **Output:** `docs/research/family-reviews-sources-<date>.md`: one table (source, family tag, allowed use, limits, cost), a recommendation (go, ask the provider, or drop), and the questions to send.
4. **Coverage test (only after the owner creates a LiteAPI account and adds the key as an Actions secret).** Five NYC hotels: Riu Plaza Manhattan, Hyatt Place Long Island City, Homewood Suites Midtown, Hotel Beacon, New York Marriott Marquis. Count family reviews in total and in the last 12 and 24 months, by source. Commit counts only, never review text or reviewer names.

## Go bar (proposed; the owner decides)

- Terms allow own-words summaries on a commercial site.
- At least 4 of the 5 test hotels have 20 or more family reviews from the last 24 months.
- Themes answer things our pages can't get from official facts: room feels too small, noise, crib or connecting room not honored, elevators, breakfast crowds.

## If it goes ahead (not approved yet)

Per hotel: 2-3 praised and 2-3 complained-about themes in our words, with family review count, date range and source. Per area: the same themes across its hotels. Below the minimum count, say nothing. Labelled as review signals, never as our own reviews (AGENTS.md, Product Rules).
