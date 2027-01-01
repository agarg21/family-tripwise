# Resort conditions pages (owner D47, D48; 2026-11-14)

One page per resort: "[Resort] conditions and webcams today". It answers, in 5 seconds, what the
slopes look like right now and whether it is worth driving up with the kids. Readers: NYC-area
parents deciding today or tomorrow. Demand: docs/research/dataforseo-ski-conditions-demand-2026-11-11.json
(about 55,000 US searches a month for "<resort> conditions / snow report / webcam" across 10
Northeast resorts, about 177,000 in December; most keyword difficulty 3-25).

## URLs (D48)

| URL | Cams read | Searches/mo (Dec) |
| --- | --- | --- |
| /ski/okemo-conditions.html (first) | stake, summit, Sugar House, Roundhouse | 6,090 (22,600) |
| /ski/mount-snow-conditions.html | stake, summit, Somerset, Carinthia, base | 5,600 (17,600) |
| /ski/hunter-mountain-conditions.html | base, midstation, Hunter East, summit | 4,170 (12,300) |
| /ski/windham-conditions.html | base | 1,060 (3,480) |
| /ski/killington-conditions.html | cams not added yet; build after they are | 18,100 (49,600) |

## Cam-read claims (D47)

Exception to the "no snow-condition claims" rule in docs/plan/ski-near-cities.md, for these pages only.

- Every read is labelled: "Read from N resort cams at 10:37am ET", plus a link to the resort's own
  cam page. No cam images on our pages, no embedded resort players.
- Allowed fields: fresh snow, snow cover, snowmaking running, lifts moving, base busyness (relative
  only: quiet / normal / busy), visibility, falling snow, snow-stake depth.
- Never: safe or unsafe, ice as a hazard, official open/closed status, groomed runs, trail counts.
  If the resort's site says closed, the page says closed and shows the cam read as context only.
- Freshness: a read older than 90 minutes shows as stale; older than 6 hours is hidden ("No recent read").
- Fields under 0.6 confidence are left out (the feed already drops them).
- Never count or describe individual people.

## Page order

1. Context line (resort, town, state, drive time from NYC from the existing city page) and headline.
2. Live cam read card: status chip from the feed's `label` (Looks good / Fair / Busy / Thin cover /
   Lifts not moving / No read; never "open" or "closed"), the one line, chips for the fields read (e.g. "Snow stake: 4.5 in."), the read time and
   cams used, a "Watch <resort>'s own cams" button.
3. Cam by cam: small table of each cam, what it shows, last read time or its no-read reason.
4. Plan the day with kids: official dated facts (hours, ticket and lesson prices with basis, lesson
   ages, tubing hours and ages).
5. Getting there from NYC (from the existing city page).
6. Low-snow backup: snowmaking, indoor options, the resort's stated weather/refund policy.
7. How we read the cams (method, limits, what we never claim) and sources last.

## Live data

Feed: `https://raw.githubusercontent.com/agarg21/snowcam-feed/main/conditions.json`, written every
30 minutes by the private snowcam pipeline (text only). Shape per resort:

```json
{"generated_at": "...", "resorts": {"okemo": {"publish": false, "name": "Okemo", "status": "No read",
  "label": "No read", "line": "...", "read_at": "...", "cams_used": 4, "cams_total": 4,
  "fields": {"fresh_snow": {"value": "light", "conf": 0.8}}, "stake_inches": 4.5, "stake_conf": 0.8,
  "cam_page": "https://...", "cams": [{"name": "Summit", "role": "summit", "read_at": "...", "no_read": null}]}}}
```

- Snow forecast (owner D61, 11-29): each resort may carry
  `"forecast": {"snow_next24_in": 2.2, "snow_next72_in": 5.0, "precip_chance_next24_pct": 96,
  "fetched_at": "...", "source": "US National Weather Service forecast", "source_url": "https://forecast.weather.gov/MapClick.php?lat=..&lon=..",
  "basis": "forecast for the resort's map point; snow at the base and summit can differ"}`.
  Since 12-21 (snowcam aaf84e7) it is read from forecast.weather.gov and the National Digital Forecast Database, not
  api.weather.gov, and `basis` adds that the last hours of the 72 can be worked out from precipitation and temperature.
  The NWS forecast is public domain; snowcam refreshes it about every 3 hours and leaves the block out
  when it is over 12 hours old, so render it only when present, like the cam read (same freshness rule:
  never in static HTML as current). Show it as a forecast, apart from what the cams see: e.g.
  "Snow forecast: about 2 in next 24 h, 5 in next 3 days (National Weather Service, updated 4:18 pm ET)",
  linked to `source_url`; 0 in reads "No snow in the forecast for the next 3 days". Never call it
  measured snow or a resort report.
- Ski-day outlook (snowcam 9539e17, 2026-12-21): the `forecast` block may also carry `"elev_ft": 2159`, `"days_basis": "..."` and
  `"days": [{"date": "2026-12-24", "temp_high_f": 56, "temp_low_f": 54, "wind_chill_low_f": 54, "wind_max_mph": 21,
  "gust_max_mph": 38, "precip_chance_pct": 100, "precip": ["rain"]}, ...]` (first 3 days also `"snow_in": 0.4`): up to 7 days, today first (tomorrow
  first from 3 pm at the resort). Temperature, wind chill, wind, chance and kind of precipitation are for 9 am to 4 pm local time;
  `snow_in` is midnight to midnight and comes for the first 3 days only. `gust_max_mph`, `precip_chance_pct`, `precip` (any of rain,
  snow, sleet, freezing rain) and `snow_in` are left out when the forecast has none or does not say: a missing `snow_in` is unknown,
  not zero. Same source, `source_url`, `fetched_at` and 12-hour rule as the rest of the block, so show it as a forecast, never as a
  measurement. `elev_ft` is the height the numbers are for: say it, since the summit is usually colder and windier. A `date` before
  today at the resort must drop by the visitor's clock. Example: "Thu, Dec 24: 54 to 56°F, rain (100%), gusts to 38 mph, at
  2,159 ft". Do not turn a wind chill into safety advice without an official source.
  Wired 2026-12-21 (SC6): `skiDaysHtml()` in resort-conditions-page.mjs, script only, under the answer tiles. "Rain likely" is for rain-only
  days from a 60% chance (the percent covers any precipitation); other wet days are "possible"; "No rain" needs every day's chance.
  Hub (2026-12-21): `hubOutlook()` counts the same days by region on /ski/ (`site/ski/hub-forecast.js`) and gives each resort one line (a mostly dry region says so once). Same
  rules; hidden while under half the resorts have a current forecast; asks the feed only when the page's newest forecast is over 3 hours old.
- Observed snow (snowcam 0b87ad5, 2026-12-19): each resort in the lower 48 may carry
  `"observed_snow": {"snow_24h_in": 6.3, "period_end": "2026-12-19T12:00:00+00:00", "fetched_at": "...",
  "source": "NOAA National Gridded Snowfall Analysis", "source_url": "https://www.nohrsc.noaa.gov/snowfall/", "basis": "..."}`:
  snow that fell in the 24 hours up to `period_end` (7 am or 7 pm ET), an estimate from observers' reports and radar for
  a 2 to 3 mile cell at the resort's map point. Public domain. Left out when the period ended over 15 hours ago, and
  sent even when `publish` is false, so render it only when present, under the cam read's freshness rule. Show it as an
  estimate apart from the cams and the resort's own report, e.g. "About 6 in. of snow fell in the 24 h to 7 am ET (NOAA
  estimate)"; under 0.1 reads "No new snow in the 24 h to 7 am ET (NOAA estimate)". Never call it a resort report.
  The 7 am ET period is in the feed from about 14:20Z (seen 12-19); NOAA revises it through the day, so the number can change and
  `fetched_at` is the latest fetch, not the first.
  Version time (snowcam 45c36c2, 2026-12-30, DR6): `"issued_at"` is when NOAA made the version we hold (the file's Last-Modified;
  NOAA reruns each file about hourly for days), and `"settled": true` when that is 6 h or more after `period_end`. Use these, not
  `fetched_at`, for "early estimate". Periods stored before 12-30 01Z carry our fetch time in `issued_at` (never earlier than NOAA's).
  Wired 2026-12-20 (SC2, SC3): the forecast tile's "Already fallen" line, drawn only by the page script and hidden once
  `period_end` is over 15 hours old by the visitor's clock. A resort's own new snow (above 0) read today is shown instead.
  `tools/resort-status.mjs` compares each resort's number with this block at read time (a period that ended in the 12
  hours before) and drops a 0 where NOAA has 1 in. or more, or 6 in. or more where NOAA has under 0.5 (kept in
  `snow_dropped`). Any number above the page's own season total is never parsed.
- New snow against NOAA (snowcam 1bd7968, 2026-12-20): `fresh_snow` is left out, or "none" from a surer cam, when both `observed_snow` (the
  latest period that ended before the read) and the forecast have no snow for the last 24 h. A later period can still show 0 in. beside a
  right "light": compare a read only with the period that ended last before it.
- New snow size while the API is off (snowcam cc9d39e, 2026-12-29, DR5): the student sees new snow but cannot size it, so its
  `fresh_snow` is "light" unless `observed_snow` (the latest period that ended before the read) has 3 in. or more, then "heavy". The
  amount comes from NOAA, not the cam. When the API is back, the first reader sizes it from the image again.
  From 2026-12-30 (snowcam 45c36c2, DR6): while `observed_snow.settled` is false, "heavy" needs 6 in. or more (first issues of 6+
  settled at 3+ on 162 of 165 resort-periods, 12-18..29; of 3 to 6 in., 118 of 161 did).
- Last daylight read (snowcam b647cd0, 2026-12-20): when a published resort has no live field (night, fog all over), it may carry
  `"last_read": {"read_at": "2026-12-19T21:22:32+00:00", "fields": {"snow_cover": {"value": "good", "conf": 0.99, "read_at": "..."},
  "snowmaking": {...}, "fresh_snow": {...}}}`: the last values its cams gave that day, each with its own time (they can differ by
  hours). Same checks, public words and 0.6 confidence bar as `fields`; only these three fields. The live part is unchanged
  (`status` "No read", `fields` {}), and the block is absent beside a live read, for an unpublished resort and 20 hours after the read.
  Retracted values are skipped, and "no new snow" is dropped once NOAA or the forecast puts snow after it. Show it as past with its
  time, e.g. "Last daylight look, 4:22 pm ET: good cover, snow guns on", never as current; drop it by the visitor's clock after 20 hours.
  From 2026-12-31 (snowcam 7b279c9, DR7): a value read after local sunset (sun at or below -0.833 deg at the resort's `lat`/`lon`)
  carries `"after_sunset": true`, and so does the block when its newest value does (`last_read.after_sunset`). Such reads are kept:
  they are as good against the next morning as the last pre-sunset value (lab/last_read_twilight.py). Absent means before sunset.
  Wired 2026-12-20 (SC4): `lastLook()` in resort-conditions-page.mjs. The cam tile is headed "Last daylight look at the cams" with
  the newest value's day and time; a value from another time carries its own; each drops 20 hours after its own read. Script only.
- Wired 2026-11-15 (QUEUE G19): the deploy (`tools/resort-feed.mjs`, after the tests) hands the latest
  feed read to the page in a `data-cam-read` attribute; the page script `site/ski/cam-read.js` (generated
  from the same functions as the build) draws it only while it is 6 hours old or less, and marks it older
  after 90 minutes. The HTML itself never shows a read, so no-JS readers, crawlers and link previews never
  see an old read as current. Since 2026-11-15 (OWNER O53) the script also fetches the feed when the page
  opens and every 60 minutes while it stays open (no cookies, no referrer, nothing stored; a failed fetch
  keeps the read it has, an older fetched read is ignored); the privacy page names the request
  (id="snowcam-feed", `fetchedHosts` in legal-pages.mjs, tools/legal-pages.test.mjs). Feed keys and cam names map through `feed_key` and per-cam `feed_name` in
  resort-conditions.json.
- Feed contract (snowcam 4174658, 2026-11-16): `status` and `label` both carry the public label
  (Looks good / Fair / Busy / Thin cover / Lifts not moving / No read); the internal code is in
  `verdict`. Field values use public words only: `snow_cover` good / thin (since 11-16: patchy and bare merged), `base_busyness`
  quiet / normal / busy, `lifts_moving` moving / not moving, `falling_snow` yes / no / rain or mix,
  `fresh_snow` none / dusting / light / heavy, `visibility` clear / hazy / fog / whiteout, `snowmaking`
  on / off. Only fields that passed the D49 check are sent, and the verdict and line are rebuilt from
  those fields alone. Thin cover and Lifts not moving chips added 2026-11-16 (amber, "… on cams"); "Closed" is never sent (its chip stays unreachable; drop it when convenient).
- Carried reads (snowcam 7e7228c, 2026-12-06): a cam whose newest frame shows the same view as its last read, or
  calm weather, keeps that read for up to 3 hours; `cams[].read_at` is then the read's own (older) time and it
  counts in `cams_used`. When no cam read stands, a published resort is `No read` with no fields; its `line` is
  either the no-view reason or null, never an unchecked condition. (Before this fix, 0-21 published resorts per
  daytime snapshot since 11-29 sent a status and line with empty `fields`; render no chip or condition from
  `status`/`line` when `fields` is empty.)
- Location (snowcam ed73166, 2026-11-29, DR2b): every resort, published or not, carries `"state": "VT"`
  (two-letter US code), `"lat"`/`"lon"` (decimal degrees, the resort's map point, the same point the NWS
  forecast uses) and `"tz"` (IANA zone, e.g. `America/New_York`), all from snowcam registry.yaml. They are
  reference facts, not reads, so they are sent even when `publish` is false.
- Second address for the same feed (snowcam daa3af2, 2026-12-16): every pass also writes the identical file to
  `https://raw.githubusercontent.com/agarg21/snowcam/feed/conditions.json` (repo agarg21/snowcam, branch `feed`, public, same
  host, one commit per pass from 2026-12-16 13:21Z). It is written with the pipeline's built-in token, which never
  expires; the first address stopped at 2026-12-15 12:22Z when its token expired. Read both and use the file with the
  newer `generated_at`; for history, read the commits of both repos and drop duplicate `generated_at`.
  Wired 2026-12-19: `FEED_URLS` asks the second address first; the page script asks the other only when that one fails
  or is over 6 hours old.
- Retractions (snowcam, 2026-12-04, DR4): the feed carries a top-level
  `"retracted": {"vail": {"2026-12-02T15:20:52+00:00": ["snow_cover"]}}`, resort key -> an earlier
  snapshot's `read_at` (same string) -> public field names whose published value was a known artifact
  (so far: tied cam votes picked at random before snowcam 2dc512b, 12-03). Treat a listed field of that
  read as never published: drop it from history rows (a read left with no gradable field is skipped as
  today). Entries stay in the feed for 7 days after their `read_at`, longer than the 5-day table; an
  empty object means nothing is retracted. Snowcam never edits old snapshots.
- `publish: false` means the page shows "No read" and no condition claims. The snowcam pipeline flips
  it per resort after a separate automated accuracy check (owner D49, 2026-11-15, replacing the hand
  check): docs/plan/snowcam-accuracy-check.md. The owner spot-checks live pages now and then.
- Release: D28 (integrity and design pass, every persona clarity at least 4, persona average at least 3.5).

## Season list (owner, 2026-11-15)

The owner chose about 45 US resorts for this season by search demand (docs/research/dataforseo-ski-resort-demand-{east,west}-2026-11-15.json,
niche SERPs in dataforseo-ski-resort-niche-serps-2026-11-15.json). Cam access was checked in the snowcam repo; 33 have public
still images. Build a resort's page only after the feed lists that resort (the feed is the gate; unpublished is fine),
one URL each at /ski/<slug>-conditions.html. Niche targets (weak live SERPs) go first within each feed batch:
Crystal Mountain (webcam), Winter Park and Jay Peak (snow report), Bogus Basin and Holiday Valley (webcam).

- Northeast and Mid-Atlantic: Killington, Jay Peak, Stowe, Holiday Valley, Sugarbush, Stratton, Seven Springs
  (plus the live Okemo, Mount Snow, Hunter, Windham).
- West: Breckenridge, Park City, Vail, Stevens Pass, Alta, Jackson Hole, Mt Bachelor, Winter Park, Snowbird, Deer Valley,
  Timberline, Heavenly, Keystone, Copper, Telluride, Bogus Basin, Schweitzer, Kirkwood, Northstar, Wolf Creek, Crested Butte.
- Pending cam access: Crystal Mountain, Snowshoe, Sunday River, Mountain Creek, Mt Baker, Boyne Mountain; video-only:
  Steamboat, Big Sky, Loon (its YouTube images are promo covers, not live frames). Not possible: Whiteface, Gore, Mammoth, Mt Hood Meadows, Camelback, Blue Mountain, Belleayre.
- In the feed since 2026-11-26 (snowcam): Crystal Mountain (niche: webcam), Boyne Mountain, Mt Hood Meadows from the list
  above; and 12 more by search demand, owner 2026-11-26 ("keep expanding high quality ski condition pages"): Beaver Creek,
  Arapahoe Basin, Aspen Snowmass, Taos Ski Valley, Grand Targhee, Solitude, Eldora, Alyeska, Sierra-at-Tahoe, Cannon,
  Smugglers' Notch, Whitefish. Same rule: one page each once the feed lists it; pages show cam reads only once published.
  Still not possible (snowcam docs/cam-inventory-2026-11-26*): Snowshoe, Sunday River, Steamboat, Big Sky, Loon, Whiteface,
  Gore, Mammoth; Mountain Creek and Mt Baker need a direct cam link.
- In the feed from 2026-11-27 (owner D59, "ok to add 55 more"): 52 resorts from snowcam's 150-resort cam scan
  (snowcam docs/cam-inventory-2026-11-27): 49 Degrees North, Afton Alps, Angel Fire, Attitash, Bear Creek, Bear Valley,
  Beech Mountain, Boreal, Boston Mills Brandywine, Brian Head, Bridger Bowl, Bristol Mountain, Bromley, Buck Hill,
  Caberfae Peaks, Canaan Valley, Crotched, Diamond Peak, Dodge Ridge, Donner Ski Ranch, Granby Ranch, Great Divide,
  Greek Peak, Hidden Valley PA, Jack Frost Big Boulder, Liberty, Lookout Pass, Lutsen, Mad River Glen,
  Mad River Mountain, Monarch, Mount Sunapee, Mt Ashland, Mt Brighton, Mt Shasta Ski Park, Powder Mountain, Powderhorn,
  Sipapu, Ski Santa Fe, Snow Trails, Snowbasin, Summit at Snoqualmie, Sunlight, Tamarack, Terry Peak, White Pass,
  Whitetail, Wildcat, Wilmot, Wintergreen, Winterplace, Wisp. Same rule, plus: build a page only once the feed lists
  the resort with `cams_total` 2 or more (one-cam resorts wait; thin pages are not the goal). Order by search demand.
  Also from 11-27, read from public live video streams (owner OK): Appalachian Ski Mtn, Massanutten, Ski Cooper,
  Spirit Mountain, Bryce Resort, Cataloochee. Same rules.
- Intent fit: "<resort> snow report" searchers want new snow, base depth and lifts open. Cam reads answer part of
  that; do not title these pages "snow report" unless the page carries the resort's own dated report numbers.

## For the operator (how the pieces fit)

- The feed URL is the only interface. The snowcam pipeline lives in a separate private repo
  (agarg21/snowcam) run by the owner's session; never try to read, clone or change it, and never
  write to agarg21/snowcam-feed. If the feed is missing or malformed, the page shows "No read".
- Feed facts: refreshed about every 30 minutes in daylight (GitHub may skip runs); served as
  text/plain with open CORS; GitHub caches it up to 5 minutes. Times are UTC ISO; show them in ET.
- While a resort has `publish: false` (all of them at first), build and release the page with the
  live card showing the feed's `line` ("still being checked") and no condition claims. Do not wait
  for publish to flip; the owner session flips it per resort after the accuracy check, with no
  site change needed.
- To QA the published look, point the page at a local fixture copy of the feed with
  `publish: true` during Playwright runs only; never commit fixture readings as real data, and the
  reviewers judge layout from those screenshots, not the readings.
- Freshness is enforced on the page: hide a read older than 6 hours, mark one older than 90
  minutes as stale. The build-time copy in the HTML follows the same rule at render time.
- Static family facts (hours, prices, lessons, tubing) follow the normal evidence rules and are
  separate from the cam read; never mix the two in one sentence.
