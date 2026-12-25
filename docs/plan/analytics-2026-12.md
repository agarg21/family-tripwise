# Analytics on familytripwise.com (owner D69, 2026-12-24)

Owner in chat, 2026-12-24 15:17 ET: "go for it" to: add Google Analytics to familytripwise.com, set up the same way as Conditions Now, with the privacy page updated first.

Why: Search Console shows Google search clicks only. Direct, AI-assistant, social and email visits, and what readers use on a page (hotel tables, CSV downloads, official-link taps), are invisible. On conditionsnow.com the first three days of GA showed Direct 188, AI Assistant 89, Organic Search 67 sessions, with about 45% of Direct under 2 s (likely automated).

## Done by the owner session (owner's Chrome, 2026-12-24)

- GA4 property `familytripwise.com`, id 571523088, under the owner's existing GA account a421716932 (renamed "Apoorva Garg sites" 2026-12-25, was "Conditions Now"; it also holds conditionsnow.com; account-level optional data sharing already off). New York time, USD, industry Travel, small business.
- Web stream 16621648339, https://familytripwise.com, measurement ID `G-NVMNHWJNWL` (public by design). Enhanced measurement on: page views, scrolls, outbound clicks, site search, video, file downloads, form interactions.
- Viewer access for the read-only service account family-tripwise-gsc-reader (same one as the Search Console snapshot; no notification email).
- Custom definitions: dimensions `section`, `page_type` (event scope); metric `seconds` (standard).
- Not set: Google Ads links, Google signals, BigQuery, Microsoft Clarity or any session recording.
- Data retention (checked 2026-12-25): event data 2 months, user data 14 months (GA defaults; reports use aggregated data and are not limited by this).

## Operator build (QUEUE G21), in this order

1. Privacy page first (site/privacy.html, same release as the tag or earlier). Replace "we do not run analytics… do not set cookies" with plain lines: we use Google Analytics to count visits and see which parts of pages help; it sets Google Analytics cookies (`_ga`); what it records (pages viewed, scrolls, taps on links to official or booking sites, CSV downloads, seconds a page section is on screen, rough location and device from Google); no ads, no selling, nothing typed into calculators is sent; how to opt out (Google's opt-out add-on, or block the script). Update "Last updated".
2. Tag on every page through the shared head in the generator: load `https://www.googletagmanager.com/gtag/js?id=G-NVMNHWJNWL` async, only when `location.hostname === "familytripwise.com"` and `!navigator.webdriver` (our Playwright checks and local builds must not count). Set `window.FT_PT` to the page kind from the path (hotel, rooms, christmas, holiday, ski, resort, deal, this-week, guide, home, other). No-JS pages must stay unchanged.
2a. No cookies for EU and UK visitors (owner, 2026-12-25: "Yes - do that"): before `gtag('config', …)`, set Consent Mode defaults so visitors there get no analytics cookies and no banner is shown anywhere:
   `gtag('consent','default',{analytics_storage:'denied',ad_storage:'denied',ad_user_data:'denied',ad_personalization:'denied',region:[...]})` with region AT BE BG HR CY CZ DK EE FI FR DE GR HU IE IT LV LT LU MT NL PL PT RO SK SI ES SE IS LI NO GB CH, then `gtag('consent','default',{analytics_storage:'granted',ad_storage:'denied',ad_user_data:'denied',ad_personalization:'denied'})` for everyone else (ads storage stays denied everywhere; we run no ads). Visits from those countries still arrive as cookieless pings. The privacy page says so in one line. Unit test: consent defaults run before config and the region list is present.
3. Section tracker, ported from cam-conditions-site `scripts/build_site.py` FOOT: one `section_time` event per section with `section`, `seconds` (≥2, time at least half on screen) and `page_type`, sent on pagehide/hidden with `transport_type: "beacon"`. Sections: the answer box or first screen, hotel/price tables, room-setup table, day plans, ski status tile, deal card, sources. Outbound links and CSV downloads come from enhanced measurement; add no other custom events now.
4. Daily totals-only snapshot: port `tools/ga-snapshot.mjs` and `.github/workflows/ga-snapshot.yml` from agarg21/cam-conditions-site with PROPERTY `properties/571523088`, GA_START = the tag's first live day, the existing `GSC_SERVICE_ACCOUNT_JSON` secret, output `ops/ga-snapshots/YYYY-MM-DD.md`. Keep its rules: totals only, no user/client/session ids, page paths outside the live sitemap summed as "other", the "under 2 s, likely automated" split by channel. The Analytics Data API is already enabled in the family-tripwise-seo project.
5. QA as usual (tests, seo-qa, browser-check `--all` since the shared head changes): 0 console errors, no layout change, tag absent under webdriver; a unit test that the tag only renders for the production host. Integrity reviewer only; no persona/design gate unless the privacy page layout changes visibly.
6. After release the owner session checks GA Realtime from the owner's Chrome and records first numbers here.

## Use

Muse and Rhea may cite the daily snapshot totals (channels, top pages, engaged seconds by section). GA numbers orient; they do not replace Search Console for search decisions (doctrine §6a). No consent banner, matching Conditions Now; revisit if the owner asks or non-US traffic grows.
