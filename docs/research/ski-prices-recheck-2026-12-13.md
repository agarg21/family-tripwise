# Ski ticket, lesson and childcare prices re-checked (official pages read 2026-12-13 06:00Z)

Source: the weekly resort-facts read (GitHub artifact 16659995328, Dec 13), compared on 2026-12-15 with the prices on our pages (read Nov 16-17, due to hide Dec 17-18). The extractor drops lines under 4 characters, so a bare two-digit price ("$83") can be missing; a figure not shown in the Dec 13 text was removed, not re-dated.

| Resort | Official page | Confirmed unchanged | Changed or new | Not in the Dec 13 text (removed) |
|---|---|---|---|---|
| Holiday Valley | /lift-tickets/, /lessons/cubs-lessons/, /lessons/mountain-adventures/, /winter/rentals-repairs/, /activities/day-care/, /activities/tubing/ | $120 / $95 weekend, $100 / $81 weekday, 8-hour and night tickets; Mountain Adventures $141 / $237; childcare $72 / $168; Li'l Tubers $15; Thu tubing $25 | Cubs lesson $136 -> $141; junior 8-hour rental $40 -> $42, adult $46 -> $48; tubing Fri $40 -> $42, Sat $35 -> $37, Sat evening $40 -> $42, Sun $35 -> $37 | none |
| Jay Peak | /skiing-riding/tickets-passes/202627-lift-tickets, kids-group-programs, childcare, waterpark/rates | Online adult $105 / $125 / $129; junior $83 / $102; 5 and under $50; lessons, rentals, childcare | Waterpark ahead $44 / $34 -> $45 / $32 (4 people $154 + 6% = about $163); at the resort that day $125 / $145 adult, $103 / $122 junior; early season $99 / $79 / $50 until more terrain opens | 5 and under $67 / $69; junior holiday $105 |
| Mt Bachelor | ksf-tickets, youth-mountain-rippers-ski, services/daycare | Adult $164-$224, youth $104-$137, teen from $124 ($149 also shown), 5 and under free; Rippers from $279 / $199; lunch $12 | Childcare now priced: half day from $124, full day from $134 | Teen top tier $174; tier dates (read Nov 17, labelled) |
| Snowbird | /tickets-passes/tickets/, youth-lessons, parking-overview | All listed prices | none | Peak dates (read Nov 17, labelled) |
| Timberline | /mountain/lift-tickets/, /lessons/kids-club/, getting-to-timberline | $161 / $101 / $149 peak; $129 adult, $112 teen off-peak; Kids Club; Summit Pass $60 / $43; bus $2 | 6 and under free "with the purchase of an adult lift ticket"; weekend peak runs opening day to March 29 (our page had read it as two separate items) | Junior off-peak $83; Summit Pass free 6 and under |
| Wolf Creek | /tickets-passes/, /lessons/, /events-and-deals/ | $96 / $47 / $6; peak $110 / $57; Appreciation Days $73 / $36; Wolf Pups $152 / $119; rental $24 | none | Peak tot $6; peak dates (read Nov 17, labelled) |

## Rollover rehearsal (2026-12-15)

`node tools/rollover-rehearsal.mjs <days>` runs the build, seo-qa and tests with the clock moved forward. Before this release Dec 18 onward failed: hotel downloads kept the "Dec 25-27" column after its prices dropped (Las Vegas, San Diego), an Orlando test pinned the Christmas note, Mt Bachelor's kid tile ran 32 words, Windham's tubing line still said "set to open Dec 19" from Dec 20, and an ended-deal description and post broke from Dec 26.
