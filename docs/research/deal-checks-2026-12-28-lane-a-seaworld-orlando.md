# D79 lane A deal check, 2026-12-28 (ET): SeaWorld Orlando (decision: refresh the Fun Card check on Dec 30)

Read once each on Dec 28 (~10:15 ET) by WebFetch, official pages only. Extracted facts only. Next read of either URL: from Jan 4 (weekly rule); a Dec 30 refresh uses these Dec 28 figures, and the hourly deal-watch signal (D15) for whether the Flash Sale has ended.

| Source | Observed Dec 28 | Change vs previous read |
|---|---|---|
| seaworld.com/orlando/tickets/ | "Flash Sale! Buy 1 Day Get 2nd Day Free!" Ticket Only (ages 3+) $69.99 /ea. beside $303.98; "First visit by Feb. 28, 2027"; banner alt text "Hurry Offer Ends Dec 29"; parking, taxes, service fees extra | new since Dec 10 read |
| same | Single-Day Ticket Only (ages 3+) "Holiday Sale! Tickets as low as $69.99", $69.99 /ea. beside $151.99, date-specific; Any Day $121.99 beside $151.99 (within 6 months); Two-Day Two Park $104.00 total; Three-Day $129.00 total; Four Parks $209.00 total | unchanged vs Dec 10 (Three-Day/Four Parks not recorded then) |
| same | Fun Card "Holiday Sale! Save Up to 40%": SeaWorld $104.99 /ea. beside $151.99; SeaWorld + Aquatica $144.99 /ea. beside $242.99; "Expires on 12/31/2027"; parking not included; 2027 blockouts unchanged (SeaWorld 19 dates, Aquatica 15) | unchanged vs Dec 10 |
| seaworld.com/orlando/limited-time-offers/ | Flash Sale terms: "first visit by Feb. 28, 2027. Second visit must be within 14 days of first visit"; no blockouts listed; excludes Howl-O-Scream; no end date in the text. Holiday Sale banner: no end date in text, image file name contains "endsjan11" (a file name, not a stated date). Fun Card $104.99 / $144.99 | Holiday Sale file name was "endsdic13" on Dec 10 |

Decision:
- The Flash Sale (2 visits for $69.99 a person, ≈ $280 for 4 vs ≈ $560 for 8 cheapest day tickets) ends Dec 29 by alt text only and needs a new page with all three reviews: not built for one day.
- The Fun Card check (`seaworld-orlando-2027-fun-card`, ended Dec 13 on its banner file name) is still on sale at the same price. Refresh it on **Dec 30** (after the Flash Sale ends; before then its "two visits save ≈ $140" line would be wrong for two visits within 14 days): observed_on Dec 28 for the $69.99 and $104.99 parts, expires_on Jan 11 (file name, deadline_stated false), rest-of-2026 Christmas blockouts gone. It is an open real deal for families outside SoCal (≈ 25% on two visits), so it also meets the D80 hold. Watch: black-friday.json past_season, holiday-parks.json and the tests that pin this id (deals-pages, black-friday-off-season, holiday-parks, social-post).
