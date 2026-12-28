# Kids' lift ticket ages, second and third batches (read from the Dec 26 resort-facts artifact; written 2026-12-28 UTC, Dec 27 ET)

Source: resort-facts.yml run 51997319322 artifact `resort-fact-pages` (pages read 2026-12-26). No official page fetched again this run.
Why: each resort's kids' ticket fact had adult or senior bands in its text that its quote lacked, so `numbersBacked` dropped it and the page showed no kid age (model 9cb317fc).

| Resort | Source page (as read Dec 26) | Observed lines | Page now says | Change vs previous |
|---|---|---|---|---|
| Bear Creek | bcmountainresort.com/activities/ski-snowboarding/lift-tickets-packages/ | "Ages 6-18 & 61-69. Valid open to Close." (Youth/Senior Extended Day); "Ages 19-60. Valid Open to Close." (Adult Extended Day); "Children 5 and Under ... Free Lift Ticket" (already on page) | Youth 6 to 18; adult 19 to 60 (5 and under free fact already on page) | Kid band was hidden; table showed "–" |
| Boston Mills Brandywine | bmbw.com/ (ticket age picker) | "Child (Ages 5 - 12)", "Adult (Ages 13 - 64)", "Senior (Ages 65+)"; "Child (Ages 3 - 6)" belongs to the lesson picker | Child 5 to 12; "Under 5: no ticket listed on the page we read; ask the resort."; adult 13 to 64 | Kid band was hidden |
| Jack Frost Big Boulder | jfbb.com/ (ticket age picker) | "Child (Ages 5 - 12)", "Adult (Ages 13 - 64)", "Senior (Ages 65+)"; "Child (Ages 3 - 6)" is the lesson picker | Same pattern as Boston Mills | Kid band was hidden |

Not done this run: Attitash (same Vail picker: Child 7-17, Adult 18-64). Fixing its fact makes its page build for the first time (new URL plus a related link on about 19 Eastern pages), so it needs its own run with new-page reviews under D59.

## Third batch (written 2026-12-28 04Z UTC, Dec 27 ET; same Dec 26 artifact, no official page fetched again)

| Resort | Source page (as read Dec 26) | Observed lines | Page now says | Change vs previous |
|---|---|---|---|---|
| Mad River Mountain | skimadriver.com/ (ticket age picker) | "Child (Ages 5 - 12)", "Adult (Ages 13 - 64)", "Senior (Ages 65+)"; "Child (Ages 3 - 4/5 - 6/7 - 14)" is the lesson picker | Child 5 to 12; "Under 5: no ticket listed on the page we read; ask the resort."; adult 13 to 64 | Kid band was hidden; tile said kid prices weren't posted |
| Northstar | northstarcalifornia.com/ (ticket age picker) | "Child (Ages 5 - 12)", "Teen (Ages 13 - 18)", "Adult (Ages 19 - 64)", "Senior (Ages 65+)"; "Children (Ages 0-12)" is the second (lodging) picker | Child 5 to 12 with the under-5 step; teen 13 to 18; adult 19 to 64 | Kid band was hidden |
| Powderhorn | powderhorn.com/tickets27/ | "Junior (6-12) – Online", "Adult & Teen (13-74) – Online"; season-pass page lists "Child (5 & Under) \| $29" (a season pass, not a day ticket) | Junior day tickets 6 to 12; "Under 6: no day ticket listed on the page we read; ask the resort."; adult & teen 13 to 74 | Kid band was hidden |

Not done: Jackson Hole. Its Dec 26 fact is still hidden, but the page already shows kid ages from the Nov 17 record ("Youth is 5-12, teen 13-18"); un-hiding the new fact adds a second "Kids' tickets" row in the same details list, so it needs a generator dedupe first. Powder Mountain: its only age fact is season-pass bands (no day-ticket picker read). Attitash: own run (new page, D59).
