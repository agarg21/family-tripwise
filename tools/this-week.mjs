// Daily refresh for /this-week/ (QUEUE G01), /deals/ (QUEUE G02), /holidays/ (QUEUE G16) and the DC hotel price sample (Q17b). Re-renders only the this-week, deal and DC hotel pages for today's
// America/New_York date, so expired items drop even without an operator run, then rewrites the
// sitemap lastmod ledger for the existing sitemap URLs. Used by the Pages deploy workflow before
// its tests run; it changes no page not named here. Ended deal checks leave the hub; their pages say the offer ended.
import { mkdirSync, readFileSync, writeFileSync } from "node:fs";
import { dirname, join } from "node:path";
import { fileURLToPath } from "node:url";
import { writeThisWeekPage } from "./page-generation/this-week-page.mjs";
import { writeDealPages, withCurrentDealUrls, readDealChecks } from "./page-generation/deals-pages.mjs";
import { writeHolidayParksPage } from "./page-generation/holiday-parks-page.mjs";
import { writeHolidayCityPages } from "./page-generation/holiday-city-page.mjs";
import { writeSkiPages } from "./page-generation/ski-page.mjs";
import { writeResortPages } from "./page-generation/resort-conditions-page.mjs";
import { writeHolidayHotelStudyPage } from "./page-generation/holiday-hotel-study-page.mjs";
import { writeCheapestTimePages } from "./page-generation/cheapest-time-page.mjs";
import { writeNewsPages } from "./page-generation/news-pages.mjs";
import { writeDealRealityPage } from "./page-generation/deal-reality-check-page.mjs";
import { writeCancunResortPage } from "./page-generation/cancun-resort-page.mjs";
import { writePuertoVallartaFamilyResortsPage } from "./page-generation/puerto-vallarta-family-resorts-page.mjs";
import { writeBostonFamilyHotelsPage } from "./page-generation/boston-family-hotels-page.mjs";
import { writeLondonFamilyHotelsPage } from "./page-generation/london-family-hotels-page.mjs";
import { writeRoomSetupsPages } from "./page-generation/room-setups-page.mjs";
import { writeWashingtonDcFamilyHotelsPage } from "./page-generation/washington-dc-family-hotels-page.mjs";
import { writeHomePage } from "./page-generation/home-page.mjs";
import { easternDate, writeSitemap } from "./page-generation/sitemap.mjs";
import { unlinkCompetitorGuides } from "./page-generation/competitor-guides.mjs";
import { addSiteSchema } from "./page-generation/site-schema.mjs";

const siteDir = fileURLToPath(new URL("../site/", import.meta.url));
const sitemapUrls = [...readFileSync(join(siteDir, "sitemap.xml"), "utf8").matchAll(/<loc>([^<]+)<\/loc>/g)].map((m) => m[1]);

const today = process.env.FT_BUILD_DATE || easternDate();
// Ended deal checks leave the sitemap the day they end (OWNER D46 #5), as in the full build.
const urls = withCurrentDealUrls(sitemapUrls, readDealChecks(), today);
writeThisWeekPage((path, contents) => {
  const full = join(siteDir, path);
  mkdirSync(dirname(full), { recursive: true });
  writeFileSync(full, path.endsWith(".html") ? unlinkCompetitorGuides(contents) : contents);
}, today);
writeDealPages((path, contents) => {
  const full = join(siteDir, path);
  mkdirSync(dirname(full), { recursive: true });
  writeFileSync(full, path.endsWith(".html") ? unlinkCompetitorGuides(contents) : contents);
}, today);
writeHolidayParksPage((path, contents) => {
  const full = join(siteDir, path);
  mkdirSync(dirname(full), { recursive: true });
  writeFileSync(full, path.endsWith(".html") ? unlinkCompetitorGuides(contents) : contents);
}, today);
writeHolidayCityPages((path, contents) => {
  const full = join(siteDir, path);
  mkdirSync(dirname(full), { recursive: true });
  writeFileSync(full, path.endsWith(".html") ? unlinkCompetitorGuides(contents) : contents);
}, today);
// Ski pages: dollar figures hide 30 days after their read.
writeSkiPages((path, contents) => {
  const full = join(siteDir, path);
  mkdirSync(dirname(full), { recursive: true });
  writeFileSync(full, path.endsWith(".html") ? unlinkCompetitorGuides(contents) : contents);
}, today);
// G19: resort conditions pages: opening-day line, next tubing dates and childcare prices change by date.
writeResortPages((path, contents) => {
  const full = join(siteDir, path);
  mkdirSync(dirname(full), { recursive: true });
  writeFileSync(full, path.endsWith(".html") ? unlinkCompetitorGuides(contents) : contents);
}, today);
// R3 L1 (D72): holiday deals checked; a check's open/ended status follows its own end date.
writeDealRealityPage((path, contents) => {
  const full = join(siteDir, path);
  mkdirSync(dirname(full), { recursive: true });
  writeFileSync(full, path.endsWith(".html") ? unlinkCompetitorGuides(contents) : contents);
}, today);
// R1 step 6: holiday weekend hotel study; each weekend leaves 7 days before it starts.
writeHolidayHotelStudyPage((path, contents) => {
  const full = join(siteDir, path);
  mkdirSync(dirname(full), { recursive: true });
  writeFileSync(full, path.endsWith(".html") ? unlinkCompetitorGuides(contents) : contents);
}, today);
// G26 (D87): cheapest-time pages; each weekend leaves 7 days before it starts.
writeCheapestTimePages((path, contents) => {
  const full = join(siteDir, path);
  mkdirSync(dirname(full), { recursive: true });
  writeFileSync(full, path.endsWith(".html") ? unlinkCompetitorGuides(contents) : contents);
}, today);
// D88: news stories (next free day, "older story" line) and the news sitemap (stories under 48 hours old) change by date.
writeNewsPages((path, contents) => {
  const full = join(siteDir, path);
  mkdirSync(dirname(full), { recursive: true });
  writeFileSync(full, path.endsWith(".html") ? unlinkCompetitorGuides(contents) : contents);
}, today);
// Q17b: the DC hotel page carries a dated Google Hotels sample that drops 7 days before its stay.
writeWashingtonDcFamilyHotelsPage((path, contents) => {
  const full = join(siteDir, path);
  mkdirSync(dirname(full), { recursive: true });
  writeFileSync(full, path.endsWith(".html") ? unlinkCompetitorGuides(contents) : contents);
}, today);
// G18: the Boston hotel page's dated samples also drop 7 days before their stays.
writeBostonFamilyHotelsPage((path, contents) => {
  const full = join(siteDir, path);
  mkdirSync(dirname(full), { recursive: true });
  writeFileSync(full, path.endsWith(".html") ? unlinkCompetitorGuides(contents) : contents);
}, today);
// G18: the London page's dated samples also drop 7 days before their stays.
writeLondonFamilyHotelsPage((path, contents) => {
  const full = join(siteDir, path);
  mkdirSync(dirname(full), { recursive: true });
  writeFileSync(full, path.endsWith(".html") ? unlinkCompetitorGuides(contents) : contents);
}, today);
// The room-setups pages' Google prices also drop 7 days before their stay (one page per city JSON).
writeRoomSetupsPages((path, contents) => {
  const full = join(siteDir, path);
  mkdirSync(dirname(full), { recursive: true });
  writeFileSync(full, path.endsWith(".html") ? unlinkCompetitorGuides(contents) : contents);
}, today);
// G18: the Cancun page's dated samples also drop 7 days before their stays.
writeCancunResortPage((path, contents) => {
  const full = join(siteDir, path);
  mkdirSync(dirname(full), { recursive: true });
  writeFileSync(full, path.endsWith(".html") ? unlinkCompetitorGuides(contents) : contents);
}, today);
// G18: the Puerto Vallarta page's dated samples also drop 7 days before their stays.
writePuertoVallartaFamilyResortsPage((path, contents) => {
  const full = join(siteDir, path);
  mkdirSync(dirname(full), { recursive: true });
  writeFileSync(full, path.endsWith(".html") ? unlinkCompetitorGuides(contents) : contents);
}, today);
// G16: the home page's hotel figures, top deal and Christmas block change by date.
writeHomePage((path, contents) => writeFileSync(join(siteDir, path), contents), today);
writeSitemap(siteDir, urls, { today });
// Same final pass as generate-pages.mjs, so both builds write identical bytes.
addSiteSchema(siteDir);
console.log("Refreshed the home page, this-week/index.html, the deal pages, the holiday parks page, the DC, Boston, London, Cancun and Puerto Vallarta hotel pages and the sitemap ledger.");
