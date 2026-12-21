# Christmas Eve rain and transit, New York, Boston and Washington (2026-12-20 ET, about 9 p.m.)

For the Dec 24 and 25 plans on the three Christmas pages (QUEUE G16).

## National Weather Service forecasts (api.weather.gov, read Dec 20)

| City (gridpoint) | Forecast updated | Observed |
|---|---|---|
| New York, OKX/34,44 | Dec 20 18:31Z | Wed Dec 23: 50%, high 62. Thu Dec 24: "Rain and a slight chance of thunderstorms", 100%, high 68. Fri Dec 25: "Rain likely before 7am. Partly sunny, with a high near 43", 60% |
| Boston, BOX/71,101 | Dec 20 21:14Z | Thu: "Rain", 100%, high 64, gusts to 41 mph. Fri: "Rain likely before 4pm, then a slight chance of rain and snow", 70%, high 46 |
| Washington, LWX/97,71 | Dec 20 23:53Z | Mon sunny; Tue mostly sunny. Wed: "Rain after 7am", 90%, high 65. Thu: "Rain", 90%, high 68. Fri: "A chance of snow before 7am. Mostly sunny, with a high near 46", 40% |

Also read, no page change this run: Orlando Thu showers and thunderstorms 80%, high 77, Fri high 56; Chicago Wed rain 100%, then Thu high 29, Fri mostly sunny, 35; San Antonio, San Diego and Las Vegas dry on both days.

The linked public pages (forecast.weather.gov, same three points) opened on Dec 20. The page line leaves two days after the read (`forecast.until`). To refresh: read `https://api.weather.gov/gridpoints/<gridpoint>/forecast`, then update `forecast` in tools/page-generation/holiday-cities.json and, for DC, the "If it rains" line in the Dec 21 to 23 plan.

## Transit

| Source | Observed | Use |
|---|---|---|
| newyorknews.app, Dec 20, 2026 (third party, citing the MTA's 2026 release) | Subways: Dec 24 regular weekday schedule, daytime changes on parts of D, F, J, Q, 2, 5, 6 (per PIX11); Dec 25 Sunday; Dec 31 weekday plus extra late-evening and overnight service on 15 lines; Jan 1 Sunday. Buses: Dec 24 and 31 reduced weekday; Dec 25 and Jan 1 Sunday | New York page, labelled as a news report |
| mta.info 2026 release | Not opened (fetch not granted) | None |
| mta.info releases for 2024 and New Year's 2025-26 | Same pattern in both years | Consistency check only |
| viainfo.net (Dec 17, 2026), official | San Antonio buses: Dec 24 and 31 Saturday schedule; Dec 25 and Jan 1 Sunday schedule | Next run |
| secretchicago.com (Dec 16), fox32chicago.com (Dec 15), third parties | CTA free 10 p.m. Dec 31 to 4 a.m. Jan 1; bridges closed about 11:30 p.m. to 12:30 a.m.; #29, #65, #66 and #124 rerouted with extra service | Next run |
| transitchicago.com | Only the 2025 release (Sunday/holiday schedule Dec 25) | None: no 2026 notice |

Unread: chicago.gov New Year's Eve page (client_error), blockclubchicago.org (robots), pix11.com (client_error); no retry. NYBG's visit page still shows the 2025-26 season.

ZooLights (Washington) runs Dec 18 to 23, $10 each (zoo, read Dec 9): the page suggests a dry night, Monday or Tuesday.

## Second read, same evening (about 10 p.m. ET): Orlando and Chicago, for the pages

| City (gridpoint) | Forecast updated | Observed |
|---|---|---|
| Orlando, MLB/26,68 | Dec 20 23:29Z | Tue Dec 22: 30%, high 76. Wed: "showers and thunderstorms likely", 60%, high 81; night 70%. Thu: "Showers and thunderstorms", 80%, high 77, gusts to 25 mph. Fri: "A chance of rain showers before 7am. Mostly cloudy, with a high near 56", 40% |
| Chicago, LOT/76,73 | Dec 21 00:46Z | Mon Dec 21: 0%, high 44; night 20%, drizzle only after 3 a.m. Tue: 30%, night 90%. Wed: rain, 100%, high 60. Thu: mostly cloudy, high 29, wind 20 to 25 mph. Fri: mostly sunny, high 35 |

| Source | Observed | Use |
|---|---|---|
| fox32chicago.com, Dec 15, 2026 (third party; names "Thursday, Dec. 31") | CTA free 10 p.m. to 4 a.m.; Franklin, LaSalle, Clark, Dearborn, State and Columbus bridges expected fully closed 11:30 p.m. to 12:30 a.m., "affecting both vehicles and pedestrians" | Chicago page, labelled |
| secretchicago.com/chicago-nye-know-before-you-go | About Dec 31, 2025, not this year | None; the page's old Secret Chicago source for free rides is replaced by Fox 32 |
| viainfo.net/updates/holiday-travel-reminders-christmas-and-new-years-service-updates/ | URL of the VIA notice read earlier on Dec 20 (not opened again) | San Antonio page |
