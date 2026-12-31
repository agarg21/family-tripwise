// Test helper: the expected sitemap size. Non-deal pages are pinned (87 on 2026-11-24 with the DC ski page; 89 on 2026-11-28 with the NYC room-setups page; 90 on 2026-11-29 with the Chicago one; 92 with the Orlando one; 93 with the Las Vegas one; 94 with the San Diego one; 95 with the Boston one; 96 with the Washington DC one; 152 on 2026-12-28 with the holiday deals finding; 153 with the /findings/ hub; 154 with the D73 pass-price finding; 155 with the G26 New York cheapest-time page; 157 with the Hawaii one; 158 with the Cancun one; change it when a
// page is added or removed on purpose). Deal pages follow the calendar (OWNER D46 #5: ended checks leave
// the sitemap the day after they end), judged by the sitemap's own build date, not the test machine's clock.
import { readFileSync } from "node:fs";
import { newsUrls } from "./page-generation/news-pages.mjs";
import { dealSitemapUrls, readDealChecks } from "./page-generation/deals-pages.mjs";

import { freeMuseumUrls } from "./page-generation/free-museum-days-page.mjs";
import { themeParkUrls } from "./page-generation/theme-parks-page.mjs";
import { babyAirlineUrls } from "./page-generation/flying-with-a-baby-page.mjs";

// Page-lane pages (D88) count themselves, so that lane never edits this number.
export const NON_DEAL_SITEMAP_URLS = 158 + freeMuseumUrls().length + themeParkUrls().length + babyAirlineUrls().length;
const sitemapPath = new URL("../site/sitemap.xml", import.meta.url);

/** Newest <lastmod> in the committed sitemap (/this-week/ changes daily, so this is the build date). */
export function sitemapBuildDate(xml = readFileSync(sitemapPath, "utf8")) {
  return [...xml.matchAll(/<lastmod>([^<]+)<\/lastmod>/g)].map((m) => m[1]).sort().at(-1);
}

export function expectedSitemapCount(xml = readFileSync(sitemapPath, "utf8")) {
  // News pages (D88) count themselves: the hub plus one per story record.
  return NON_DEAL_SITEMAP_URLS + newsUrls().length + dealSitemapUrls(readDealChecks(), sitemapBuildDate(xml)).length;
}
