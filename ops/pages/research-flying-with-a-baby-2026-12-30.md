# Flying with a baby: research and handover (page lane, template 3)

All official pages below were read 2026-12-30; reuse them until 2027-01-06 (once-per-week rule). "Copy" = the reader served a saved copy of that date. Quotes under 15 words; the rest is our paraphrase.

**Search check (Dec 30):** Southwest results are NerdWallet, The Points Guy, forum posts and Southwest's own help pages, one page per question; Frontier results are its own FAQ split over 6+ pages plus copycat "infant help" sites. **What ours adds:** one screen per airline for lap baby, stroller, car seat and boarding, with the dollar cost, the airline's own words and read date, and what it does not say (check at the gate).
**No page of ours owns the job** (grep of site/ on Dec 30: no airline baby page).

## Frontier (best first page: every answer read)
| Topic | Rule | Source |
|---|---|---|
| Lap baby | 7 days old to second birthday, free: "Only one child is allowed per adult lap." | flyfrontier.com/travel/travel-info/family-pets/?mobile=true |
| International | "subject to international taxes", paid before the first flight | faq.flyfrontier.com/help/what-do-i-need-to-know-if-i-am-traveling-with-a-small-child |
| Extra bag | adult with a lap baby may bring "a second personal item, like a diaper bag, at no charge" | same |
| Boarding pass | "Yes. Even if your infant is flying on your lap" (page last modified 02/20/2026; copy Oct 2) | faq.flyfrontier.com/help/does-my-infant-need-a-boarding-pass |
| Stroller, car seat | "strollers and car seats can be checked for free"; stroller can go to the gate "but it must be checked from there" | faq.flyfrontier.com/help/will-i-be-charged-a-fee-for-bringing-a-stroller; family-pets page |
| Car seat onboard | FAA-approved and a seat bought for the child; label "approved for motor vehicle and aircraft use"; CARES harness allowed; not in exit rows, the rows next to them, or the first row; window suggested; boosters not for takeoff or landing | faq.flyfrontier.com/help/what-child-restraint-systems-are-accepted-on-board; can-i-bring-a-car-seat-onboard |
| Sitting together | child 13 or younger next to an adult at no extra cost, if seats are available at booking and all are on one reservation | family-pets page |
| Boarding | under-2 families preboard, before Group 1 (read later on Dec 30) | faq.flyfrontier.com/help/frontier-boarding-process |
| Not found | stroller size; proof of age; how to add a lap baby | |

## Delta
| Topic | Rule | Source |
|---|---|---|
| Lap baby | under 2; under 7 days needs a doctor's approval letter; "1 adult passenger may only carry 1 lap-held infant." Free in the US but must be added to the ticket | delta.com/us/en/children-infant-travel/infant-travel (copy Dec 29) |
| International | "Generally 10% of adult fare + international taxes or fees." Passport needed | same |
| Bassinet | SkyCot free on request, under 25 lb and up to 26 in, some widebody flights, two per aircraft, not guaranteed | same |
| Car seat onboard | FAA-approved seat or CARES; window preferred; boosters not allowed; not with an airbag seat belt or in Delta One flatbeds; needs a bought or open seat, else gate-checked | same; children-infant-baggage (copy Dec 29) |
| Stroller | free; "may be checked at the curbside, the ticket counter or at the gate" | children-infant-baggage |
| Breast pump | pump and cooler "as an additional free item" | children-infant-baggage |
| Not found | stroller size, diaper bag, family boarding, liability. Unread: baggage/special-items/children-infant-items | |

## Southwest
| Topic | Rule | Source |
|---|---|---|
| Lap baby | "over 14 days and under 2 years of age"; adult 18+; one per adult; free in the US, international taxes and fees apply; no bag allowance for the baby | support.southwest.com/helpcenter/article/flying-with-infants |
| Proof of age | original or photocopied government ID (passport, birth certificate); not photos, screenshots or immunization records; without it a ticket must be bought | same |
| Boarding document | baby needs a boarding verification document, online or app after check-in, or printed at the airport | helpcenter/s/article/Does-my-infant-need-a-boarding-pass |
| Stroller, car seat | "each ticketed Customer may check one stroller and one car seat/child restraint system free of charge"; curb, counter or gate; gate-checked items go to baggage claim unless you ask for the jet bridge | helpcenter/s/article/stroller-and-child-items-policy |
| Booking | online; points bookings and changes by phone | How-do-I-book-a-reservation-with-a-Lap-Child |
| Read later on Dec 30 | family-seating-policy (12 and under, not guaranteed), What-is-Family-Boarding (no ages or early turn), customer-enhancements/assigned-seating (groups 1-8) | |
| Empty when read | What-child-restraint-systems-CRSs-are-accepted-onboard, lap-child-documentation (the /helpcenter/article/ copies hold no text; the /helpcenter/s/article/ version worked for strollers, so search for those) | |

## American
| Topic | Rule | Source |
|---|---|---|
| Lap baby | from 2 days old; under 7 days needs a doctor's letter and a call; one per adult; under 2 for the whole trip | aa.com/web/i18n/travel-info/special-assistance/traveling-children.html (copy Oct 27) |
| International | "Taxes and a percentage of the adult fare may apply." | same |
| Stroller, car seat | one of each free per ticketed customer; non-collapsible strollers and wagons without straps go to the counter, others to the gate | same |
| **Conflict** | the special-items page sends strollers over 20 lb to the counter; the family page doesn't say so. Unresolved since Oct 14: show both, pick no winner | docs/research/american-stroller-policy-conflict-2026-10-14.md |
| Car seat onboard | label for aircraft use; window preferred; not in or next to exit rows; not in some premium cabins | same |
| Diaper bag | "Only 1 carry-on diaper bag per child is allowed." | same |
| Bassinet | 777 and 787 only, at the gate, first come, up to 20 lb | same |
| Sitting together | "We'll assign seats so children under 15 are next to at least 1 adult." | same |

## United (thinnest)
The family page (united.com .../traveling-with-children.html) needs JavaScript and returned no text. vacations.united.com says a lap child is under 2 and needs no seat, with possible taxes abroad. Next: search for the contract of carriage, courtesy-bags.html and carry-on-bags.html, each unread.

## Build notes
- Same pattern as theme parks: one JSON per airline in `tools/page-generation/flying-with-a-baby/`, generator `flying-with-a-baby-page.mjs`, test `tools/flying-with-a-baby.test.mjs`, register in generate-pages, sitemap, site-chrome footer row, link-previews.
- First phone screen: four answers (lap baby cost, stroller, car seat, boarding), then "Ask before you go" for what the airline doesn't state.
- Say "the airline's page says", never "you will be allowed". Photo: a credited Commons photo of that airline's cabin or plane.

## Second round of reads (Dec 30, late morning; reuse until Jan 6)
- Frontier: will-my-family-be-seated-together, nursing and baby items, bag size limits, travel-info/bag-options. Delta: check-in-security/boarding-priority, baggage/carry-on-baggage, baggage/special-items/children-infant-items, pro.delta.com infant policy (not used). American: boarding-process, specialty-and-sports, carry-on-baggage, conditions-of-carriage (all October copies).
- American now has three stroller rules, not two: the conditions of carriage let a folding stroller under 20 lb go in the overhead bin and send every other stroller to the counter.
- US: FAA child_safety_seat_tips, 14 CFR 121.311 (law.cornell.edu), usa.gov/travel-documents-children (tools/page-generation/flying-with-a-baby/_us-rules.json).
- United: traveling-with-children, courtesy-bags, carry-on-bags (two addresses), contract-of-carriage (two addresses) all returned only a "turn on JavaScript" notice.

## United, third round (Dec 30, 3pm): HOLD
- Four more official addresses gave only the "turn on JavaScript" notice: ual/en/US/fly/travel/baggage/infant.html (two hosts), web/en-US/content/contract.aspx, hemispheres/.../flying-with-kids.html. The agency ticket guide redirects to jetstream.united.com; a search there found no infant page.
- Only vacations.united.com has text: an infant is under 2, can ride on a lap, some destinations add taxes. Nothing on the stroller, car seat or boarding, so a page can't answer its own title. Don't retry these addresses before Jan 6.

## Alaska and car seats (read Dec 31; reuse until Jan 7)
- Alaska records: tools/page-generation/flying-with-a-baby/alaska.json. Read: lap-infants page and its partial (copy Oct 26), free-baggage partial (Oct 25), strollers-car-seats.aspx, children page, carry-on exceptions, boarding process (alaskaair.com copy names Mileage Plan; hawaiianairlines.com/en-nz copy has a 2026 footer), DOT family seating dashboard. Failed to load: strollers-car-seats without .aspx, carry-on-luggage (two addresses), family-seating commitment, contract of carriage.
- Not used: a third-party story about an August 2026 change to Alaska's lap baby rules abroad (a competitor; D90).
- FAA records: _car-seats-on-planes.json. AC 120-87C (2015) is listed as active on faa.gov, with no newer version (integrity reviewer, Dec 31).
- Commons file pages don't open in the page reader; self-host-images.yml on a q/* branch fetches them.
