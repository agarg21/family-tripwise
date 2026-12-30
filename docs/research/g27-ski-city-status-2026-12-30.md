# G27 (D90): ski city guides' open status from each hill's own page, 2026-12-30

OnTheSnow (a competing ski site) was the named status source for 18 hills on the NYC, Boston, Chicago and DC ski guides (statuses read Dec 26-28). Each hill's own report or status page was read once on Dec 30 ET (WebFetch; some answers came from the fetcher's stored copy, time noted). Ski status pages are under the daily-read exception (D55/D57). Where the hill's own page gives a clear, dated answer, the status now comes from it and OnTheSnow is dropped; otherwise the OnTheSnow line stays named, unlinked, and ages out 7 days after its read.

| Hill (guide) | Source | Observed | Change vs previous (OnTheSnow) | Used |
|---|---|---|---|---|
| Thunder Ridge (NYC) | thunderridgeski.com/the-mountain/conditions/ (read Dec 30) | "CLOSED - Not yet open for the 2026-27 Season!"; trails 0, lifts 0; page updated 2026-12-01 | OTS Dec 28: 0 of 6 lifts, no date (same) | yes, read Dec 30 |
| Mount Peter (NYC) | mtpeter.com/snow-report/ (copy Dec 30 11:50Z) | "Report for: December 27, 2026"; 0 of 18 trails open; closed Dec 28-29, "back open Wednesday, December 30, with tubing"; "will update with an opening date as soon as we can" | OTS: expected about Dec 31; own page gives no date | yes, read Dec 30 |
| Mountain Creek (NYC) | mountaincreek.com/.../snow-overview/ (copy Dec 29 21:39Z) | "Updated: Monday, December 28th"; 9 lifts and 46 trails all Closed; no date | OTS: expected about Dec 31; own page gives no date | yes, read Dec 29 |
| Belleayre (NYC) | belleayre.com/mountain/conditions/ (copy Dec 30 12:22Z) | "For: Wednesday, December 30, 2026"; "Lifts 4 of 7", "Trails 14 of 62" | OTS Dec 28: 4 of 8 lifts, 14 of 62 runs | yes, read Dec 30 |
| Camelback (NYC) | conditions.camelbackresort.com/conditions/ (copy Dec 30 00:21Z) | "03:59pm, December 29, 2026"; Open Lifts "3 Lifts", Open Trails "7 Trails" (no totals) | OTS Dec 28: 2 of 12 lifts, 8 of 46 runs | yes, read Dec 29 |
| Pats Peak (Boston) | patspeak.com/.../snow-report/ (copy Dec 29 15:34Z, modified Dec 29) | "Day and Night Skiing continues throughout holiday vacation week"; counts did not load | OTS Dec 26: 6 of 11 lifts | yes, read Dec 29 |
| The Mountain Top at Grand Geneva (Chicago) | grandgeneva.com/ski-snow-sports (copy Dec 29 16:49Z) | "Tuesday, December 29, 2026"; "Runs Open:6/20", "Lifts Open:3/6" | OTS Dec 28: 6 of 20 runs | yes, read Dec 29 |
| Bryce (DC) | bryceresort.com/mountain-info/conditions (copy Dec 30 13:17Z) | "December 28th, 2026"; "Lifts Open" 3/5; trail count garbled ("555550/12"), not used | OTS Dec 28: 5 of 12 runs | yes, status dated Dec 28 |
| Blue Hills (Boston) | bluehillsboston.com/conditions/ | page dated March 15, 2026 (last season) | - | no: OTS line stays named |
| Nashoba (Boston) | skinashoba.com/trail_lift_counts/ | "Open Terrain" 95%, no date | - | no |
| Alpine Valley (Chicago) | alpinevalleyresort.com/snow-report/ (copy Dec 30 05:46Z) | 11 of 15 lifts, 16 of 22 trails, no report date | - | no (undated) |
| Chestnut Mountain (Chicago) | chestnutmtn.com/slope-report/ | lifts 4, runs 10, no visible date | - | no |
| Villa Olivia (Chicago) | bartlettparks.org hours and dates | season "December 18th, 2026 – Feb. 28, 2027", weather permitting; no open-now status | - | no |
| Massanutten (DC) | massresort.com/play/conditions/ | counts load by script ("--") | - | no |
| Whitetail (DC) | skiwhitetail.com snow and weather report | no counts or status in text | - | no |

Wisp, Wintergreen and Liberty already follow the daily code read (resort-status.json `feed`); their OnTheSnow source lines are unchanged in this step.
