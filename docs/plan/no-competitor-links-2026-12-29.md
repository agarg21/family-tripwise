# No links to competing travel guides (owner D90, 2026-12-29; QUEUE G27)

Owner: "let's not give competitors free links. Let's use more of official sources."

## The rule (all writers)
1. **Official page first.** Cite and link the venue, park, airline, hotel, city, agency or tourism board that owns the fact.
2. **Never link a competing travel guide:** a site that publishes trip-planning guides, park/city/cruise tips or travel news for the same readers and searches we want (Deep Arrival, Mommy Poppins, Secret NYC, Disney fan sites and similar).
3. **Only a competitor has the fact?** Look for the official page once more. If there is none, either drop the fact or keep it and name the source in plain text without a link ("reported by Secret NYC, Dec 28; not on the venue's page when we read it"). Never hide where a fact came from and never present a third-party claim as official.
4. **Still fine to link:** official sites, newspapers and broadcasters, public data, photo credits and licences (required), hotel booking and review sites used as price or review evidence, ticket sellers for the event, and resort or venue sites.
5. A competitor page may still be read as a lead.

## Clean-up (operator)
Found 2026-12-29: about 182 links to 68 such sites on 23 pages (a first pass by site name, so check each one; local newspapers in the list may stay). None on /news/ or /free-museum-days/.
Most: Orlando Christmas 17, This week 13, theme-park Christmas events 13, New York and Las Vegas Christmas 8 each, San Antonio, Washington DC and San Diego Christmas and Las Vegas things to do 6 each.

1. First: the three Deep Arrival records in `tools/page-generation/holiday-cities.json` (Washington DC fireworks: the City of Alexandria listing is already there; San Antonio: SeaWorld's own hours page).
2. Then a short list of blocked domains with a test that fails when a page links one, so the rule holds for every writer. Start with the sites on our pages, then add to it.
3. Then the rest, busiest pages first. Edits to these 23 pages are approved for this change only (D90). Sources come from records and generators, never hand-edited HTML. Where a fact has an official source already on the page, just drop the competitor link; otherwise follow rule 3. Official pages keep the once-a-week read limit.
4. It's a source change, not a design change: tests, integrity review and a live check (D85.1). The integrity reviewer checks that no fact lost its only source silently.
