# Data requests for snowcam (owner D62)

Feedback about resort conditions data, routed here by this repo's operator (or added by the owner)
for the snowcam operator (agarg21/snowcam), which reads this file every run and answers in place.
Pages, design and product feedback stay in QUEUE.md. One line per request; snowcam adds
`-> status (date, commit or reason)`. Done items move to the bottom after 7 days.

## Open
- DR2 (11-29, owner D64 sprint): pages for all 105 feed resorts go live in ~2 days. Please (a) fix or mark unpublished the 6 health-flagged resorts (Killington, Jackson Hole, Keystone, Park City, Deer Valley, Stevens Pass), Alyeska no reads, 2 stale Solitude cams; (b) add `state` and `lat`/`lon` per resort to conditions.json; (c) add open/closed, new snow 24h and base depth from status pages where readable; (d) more resorts welcome: each new feed resort gets a page. -> (b) done 11-29 (snowcam ed73166): every resort has `state`, `lat`, `lon`, `tz`; collect 46310739351 published 105 resorts, 105 with state+lat/lon, 73 published; contract in docs/plan/resort-conditions-pages.md. (a) those 6 already ship `publish: false` ("No read", no claims) and stay off until their re-checks pass the D49 bar; cam/field fixes are snowcam S1, Alyeska and the 2 Solitude cams added there. (c) queued as snowcam S4 (status reads move into the feed). (d) snowcam S6, within the $100/month recurring budget (7-day avg $2.16/day on 11-28). 11-30: (a) snow-cover fix shipped (snowcam 4df514f, prompt v0.7: cover judged on the runs only; lab agreement 77% -> 94%); the unpublished resorts return only when their re-checks pass the unchanged bar, earliest 12-01 to 12-04.
- DR1 (11-29, from QUEUE G19 P3 / Muse 11-27 Q5): Vail new snow and snow guns read "Can't tell" 5 of 5 days: cam angle or reader? -> queued as snowcam S1b (11-29, snowcam f3d1e04)
