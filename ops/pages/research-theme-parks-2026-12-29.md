# Theme parks with small kids: research and handover (page lane, template 2)

Reuse official reads for 7 days (once-per-week rule). Disneyland, Dollywood, Walt Disney World (139b716f) and Universal Orlando (1763e857) are live; their facts, quotes and read dates are in `tools/page-generation/theme-parks/*.json`.

## Open P3s on the live pages (fix with the next template change)
- Both: "Under 32" / "Under 36" pills are tight at 390 px and wrap at 320 px; the reference table runs rides together with commas on phones; the no-minimum list is one long column on phones.
- Disneyland: no one-day "from" price; read Disney's rule on young children riding with someone older and add a line; better quotes for facts `under-3`, `any-dl`, `heights`.
- Dollywood: the height-chart read kept numbers, not wording (only the Express age rule and the play areas rest on it alone); one-day adult age range comes from the season-pass page; no official rule for your own stroller found; season end date not read.
- A closed-ride line must not carry a past date ("closed when checked Dec 29"): seo-qa reads it as an expiring notice and would block every deploy a day later.
- Walt Disney World: `heights`, `carousel` and `ticket-prices` need better quotes at the next allowed read (Jan 5 or later); the offer note's "(read Dec 29)" has no year. No current dated ticket price found: Disney's planDisney answers gave one-day prices only for dates now past, so the page prints none. The day calendar (where closures are listed) is blocked by robots.txt.
- Universal Orlando: park table has no 44-47 column; on desktop Epic Universe drops to its own row beside a tall "Not yet" box; stroller price doesn't say single or double and no size limit was found; the childcare page returned no text. Child ticket ages (3 to 9) are only on the store, which robots.txt blocks. The photo's own Commons date is 2025-04-17.
- Both new pages: ten height buttons make three rows on phones; the photo comes after the long picker on phones.



## Walt Disney World and Universal Orlando
Built 2026-12-30; facts, quotes and read dates are in `tools/page-generation/theme-parks/walt-disney-world.json` and `universal-orlando.json`. The parks' `closed` dates on Universal's rides drop on their own (last one Feb 21, 2027).

## Cedar Point (next page): partly read 2026-12-30
| Fact | Source | Observed |
|---|---|---|
| Season | sixflags.com/cedarpoint/events/opening-day | Opens "Saturday, May 1, 2027" |
| Ride count | sixflags.com/cedarpoint/attractions (and ?page=2) | 66 rides; no heights on the list page |
| Heights | one page per ride, e.g. sixflags.com/cedarpoint/attractions/peanuts-road-rally | Peanuts Road Rally: min 36 in, "Max Height Accompanied" 36 in; "hand-held infants are not permitted". Pages also at cedarpoint.com/rides-experiences/<ride> |
| Stroller | sixflags.com/cedarpoint/rentals | Single and double, both "On Sale Soon", no price; pickup at Main Gate, Hotel Breakers, CP Corner Store |
| Stroller rules | cedarpoint.com/frequently-asked-questions (copy of unknown date) | Reserve 24 hours ahead or first come at the park; one-day; can't leave the park except for Hotel Breakers and Lighthouse Point guests |

Missing: heights ride by ride (WebSearch each ride name with allowed_domains sixflags.com, cedarpoint.com, then fetch; about 30 kids' and family rides), the age that needs a ticket, 2027 ticket and stroller prices. sixflags.com/cedarpoint/accessibility (read Dec 30) links a "Guest Accessibility Guide" by QR short link that WebFetch can't open; no height list seen. If heights can't be read for the whole ride list, build only the kids' areas plus the named family rides and say so, or swap in a park with an official height list and ask the owner through ideas.md (the first five parks are named in the plan).
