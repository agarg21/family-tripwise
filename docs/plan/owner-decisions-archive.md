# Owner decisions archive

Moved out of `ops/OWNER.md` on 2026-12-27 at the owner's request ("lets archive, if someone needs to look at past decision, they can look it up"), so the file the operator reads every run holds only rules in active use.

- An archived row is still the owner's approval unless a later row replaces it. When a queue item, tool or doc cites a D number that is not in `ops/OWNER.md`, look it up here.
- Owner session only: never edit a row below. A new or changed decision gets the next free D number in `ops/OWNER.md`; when a row there is finished or replaced, append it here with the date it moved.
- Replacements noted 12-27: D5 → D63 (byline); D10 → D71 (sprint mode); D58 limit → kept at 6 KB, file slimmed instead (O55 closed); D1 "1 txn/run" → D76.

## Snapshot of ops/OWNER.md as of 2026-12-27 (verbatim, before slimming)

## Decisions
- D1 Operating model: Approved: cloud task, hourly (12-09), no end date (12-27 "We will keep running"); 1 txn/run; not owner's Mac.
- D4 Batches: Approved: staleness sweep, nav, heroes, lodging readability; no URL/index changes.
- D5 Byline Miles Rowan.
- D7 Sources: Approved: official pages ≤1/URL/run and /week, robots.txt; any public site readable; no logins/forms/bypass.
- D8 DataForSEO: Approved: Actions secret; ≤$0.50/batch, ≤$20 total.
- D10 Pace (10-28): Approved: growth-first (fresh deals/events/news, social); maintenance only for live defects, dated deadlines.
- D11 New URLs (10-28): Approved: /deals/ hub, page per deal check, /this-week/; expired items drop; other new URLs/redirects/noindex need a row.
- D12 Social (10-28): Approved: verified-item posts (FB, IG, Threads, Pinterest), no filler/AI images of real places. Kill: "Paused".
- D14 Zernio: Approved.
- D15 Deal fast lane (10-29): Approved: hourly watch of official deal pages; post worthy verified ones same day.
- D16 Deal scope (10-29): Approved: US, Mexico/Caribbean, US-port cruises; Europe if exceptional.
- D17 Images (10-29): Approved: credited free-license/media-kit photos, self-hosted; never AI photos of real places.
- D18–D21: Approved: og tags; deal v2; photo batch 1; SerpApi free; D8 covers hotel prices; labelled sums of published figures may lead hooks.
- D22 Real deals (10-30): Approved: post/promote a deal only if its spend-vs-save card (observed figures) saves ≥5%; otherwise page only.
- D23 Design (10-30): Approved: design reviewer gate; Design System v1.
- D24 Q17b bar (10-31): Approved: Q17b pages ship on integrity + design pass, clarity ≥4 each.
- D25–D27: Approved: drop past-stay samples; unpriced deal cards page-only; 3rd FB post for late fast-lane deal.
- D28 (11-02): Approved, standing: guide pages (not deals/posts/cards) ship on integrity + design pass, clarity ≥4 each, persona avg ≥3.5.
- D30 Social (11-02): Approved: "for US families"; IG photo tag + 1 confirmed brand @mention; hashtags IG ≤5, Threads 1, FB 0; no auto follows/likes/comments.
- D32 Growth (11-03): Approved: all in on durable holiday + Black Friday pages (new URLs, QUEUE G16). Not yet: newsletter, Pinterest.
- D34 Holiday fast track (11-04): Approved for G16 pages/posts: integrity pass, clarity ≥4 each, persona and design avg ≥3.5, no design item <3.
- D35–D43: Approved: shareability (deals/posts/cards); G17; reels; O46–O50; Zernio stats; LV page.
- D39 Hotel prices (11-05): Approved: no Tuesday samples; normal Fri–Sun weekend + Christmas/New Year weekend tables, dated (G18).
- D42 Outreach (11-10): Approved: owner session emails/DMs venues' public contacts; cite "<venue>, by email, date"; no names/addresses in repo.
- D44 Review (11-11): Approved: review-2026-11-11.md is plan of record; backlog = QUEUE R1.
- D45 (11-11): keep pace; 4 city ski pages; #15 no
- D46 (11-11): Approved: page per pass brand; ended deal pages point there, off sitemap; social 3/day, reels off.
- D47–D52 (11-14/15): Approved: resort conditions pages; cam reads publish after an automated check; no-offer brand pages use the guide bar; holiday Event markup; #12 shorten 10 pages, keep all facts.
- D53 (11-24): Approved: ended deals link what's on now; recurring-deal pages (RC/NCL/MSC/Great Wolf); #12 layout-only, D39 re-reads queued.
- D54 (11-25): Approved: ski city pages; shortlist resorts as cams allow; NYC snow tubing; NYE page per holiday city.
- D55/D57 (11-25/26): every resort's status page daily to 04-15; counts by code.
- D56 (11-26): Approved: R2 school breaks + DataForSEO; expand deals/snow; no local parent FB groups.
- D58 (11-27): Approved: OWNER.md limit 4 KB -> 6 KB; Muse reviews answered daily (AGENTS).
- D59 (11-27): Approved: ~55 more resort conditions pages as each resort passes the automated read check.
- D60 (11-28): Approved: room-setup pages (NYC model) per city; only with 10+ hotels with sourced room facts. NYC page: add a "What NYC families actually booked" section.
- D62 (11-29): Approved: quality program Dec-Feb: raise existing pages first, highest impressions first; automate research/refreshes; logged experiments.
- D63 (11-29): Approved: byline "By Miles Rowan (AI) · reviewed by Apoorva Garg"; profile contributors/apoorva-garg.html (no photo; Bloomberg, NYC area, wife+2 kids OK; no employer). Approved: ski data automation on outside timers.
- D64 (11-29): Approved: ski sprint: crisp template, up to 74 new resort pages, parallel research (docs/plan/ski-sprint-2026-11-29.md).
- D65 (11-30): Approved: ski pages show lift prices per adult and per kid, not family sums.
- D61 (11-29): Approved: NWS snow forecast on resort pages from the snowcam feed `forecast` block.
- D62 (11-29): Approved: snowcam operator owns resort conditions data; this operator the pages (AGENTS Ski data).
- D66 (12-02): Approved: authority plan, docs/plan/authority-2026-12.md.
- D67 (12-07): Approved: holiday study keeps dated past results.
- D68 (12-07): Approved: picks 12-07 row 4 (ski title "Is <Resort> Open Today?", all pages).
- D69 (12-24): Approved: GA4 like Conditions Now; privacy page first; totals-only daily snapshot. 12-25 "Yes": release (no EU/UK cookies). Spec docs/plan/analytics-2026-12.md.
- D70 (12-26): Approved: in_app tag on page_view (step 2b).
- D71 (12-27): Approved: sprint mode, docs/plan/sprint-2027-01.md.
- D72 (12-27): Approved: docs/plan/deal-reality-check-2027-01.md.
- D73 (12-27): Approved: docs/plan/black-friday-pass-prices-2027-01.md.
- D74 (12-27): Approved: docs/plan/findings-section-2027-01.md.
- D75 (12-27): Approved: parent interview box, 5 cities (docs/plan/parent-interviews-2026-12.md; G25).

## Owner tasks
- T4: Qwoted live 12-07. T5: cron token renewed 12-09 (to Mar 9, 2027). T6: Bing Webmaster live 12-27.
- T3 (open): Zernio connections, ZERNIO_API_KEY (D14); PINTEREST_BOARD_ID.

## Open
- O52 Open (owner): #9 go/no-go, #18 questions.
- O55: OWNER limit 8 KB? Rec: yes.
- O56: release unpriced deal fixes at persona<4 (Club Med, to Jan 5)? Rec: yes.

## Moved 2026-12-29 (finished; still binding)

- D61 (11-29): Approved: NWS snow forecast on resort pages from the snowcam feed.

## Moved 2026-12-29 (D88 needed room; all still binding)

- D46 (11-11): Approved: page per pass brand; ended deal pages point there, off sitemap; social 3/day, reels off.
- D53 (11-24): Approved: ended deals link what's on now; recurring-deal pages (RC/NCL/MSC/Great Wolf).
- D67 (12-07): Approved: holiday study keeps dated past results.
- D68 (12-07): Approved: ski title "Is <Resort> Open Today?", all pages.
- D60 (11-28): Approved: room-setup pages (NYC model) per city, only with 10+ hotels with sourced room facts.
- D65 (11-30): Approved: ski pages show lift prices per adult and per kid, not family sums.
- D66 (12-02): Approved: authority plan, docs/plan/authority-2026-12.md.
- D80 (12-28): Approved: "Past deals we checked" list at the bottom of /deals/ (docs/plan/wave-season-deals-2027.md).
- D89 (12-29): Approved: a news story may re-read its official page the same day (one extra read; AGENTS Sources); operator prompt updated for the two lanes. (still in force; in AGENTS.md)
- D91 (12-30): Approved: A8 replies (Facebook done; Threads: QUEUE NOW 0); A7 (ended deal pages judged without shareability; release LEGOLAND NY, 3.60 with it, 4.00 without). O56: No, Club Med lapses. (done 12-30; the ended-deal rule stays in force)
- D92 (12-31): Approved (page lane): one car-seats-on-planes guide; Alaska as the fifth baby airline, in place of United (docs/plan/scale-tracks-2026-12-29.md). (both live 12-31)
- D82 (12-28): Approved: research only on family-only hotel reviews (docs/plan/family-reviews-research-2026-12.md; R4). (research done 1-1, docs/research/family-reviews-sources-2027-01-01.md)
- D85 (12-28): Approved: 5 review rules (AGENTS). (still in force; text in AGENTS.md)
- D86 (12-29): Approved: ski morning read (S7). (still in force; in AGENTS.md)
- D94 (1-1): Approved: index requests for new pages as they ship (owner session; log in scale-tracks). (still in force; owner session only)
