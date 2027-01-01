// Link-preview tags (og:/twitter:) for every page that does not write its own (owner D18, QUEUE G13).
// Built only from what the page already says: <title>, meta description, canonical URL and the
// first self-hosted photo in <main> (its alt text). Pages without a photo get a typographic
// Family Tripwise card. Images live in site/images/og/ and are rendered by tools/page-og-images.mjs;
// a missing image fails generation. Pages that already carry og:title (v2 deal pages) are left alone.
import { sitePageHeroes } from "./hero-photos.mjs";
import { fileURLToPath } from "node:url";
import { existsSync, readFileSync, readdirSync, statSync, writeFileSync } from "node:fs";
import { join, relative, sep } from "node:path";
import { createHash } from "node:crypto";
import { selfHostedImage } from "./self-hosted-images.mjs";
import { withSiteSchema } from "./site-schema.mjs";

const ORIGIN = "https://familytripwise.com/";
const e = (v) => String(v ?? "").replaceAll("&", "&amp;").replaceAll("<", "&lt;").replaceAll(">", "&gt;").replaceAll('"', "&quot;");
const unescape = (v) => String(v ?? "").replaceAll("&quot;", '"').replaceAll("&#39;", "'").replaceAll("&lt;", "<").replaceAll("&gt;", ">").replaceAll("&amp;", "&");

// Typographic cards for pages without a photo (no photos, no AI images; text in tools/page-og-images.mjs).
export const CARDS = {
  site: { path: "images/og/site.png", alt: "Family Tripwise: family trip planning by city, checked against official sources" },
  deals: { path: "images/og/deals.png", alt: "Family Deal Checks from Family Tripwise: family travel deals, checked for what you get and the catch" },
  "black-friday": { path: "images/og/black-friday.png", alt: "Black Friday family travel: save about $324 for a family of 4 on a SeaWorld Orlando pass over 3 visits, tickets only, our estimate" },
  holidays: { path: "images/og/holidays.png", alt: "Family Tripwise: theme park Christmas events, compared for a family of 4" },
  "holidays-san-diego": { path: "images/og/holidays-san-diego.png", alt: "Family Tripwise: Christmas in San Diego with kids, free and paid outings, cost for a family of 4" },
  "holidays-orlando": { path: "images/og/holidays-orlando.png", alt: "Family Tripwise: Christmas in Orlando with kids, free and paid outings, cost for a family of 4" },
  "holidays-boston": { path: "images/og/holidays-boston.png", alt: "Family Tripwise: Christmas in Boston with kids, dates and what's free" },
  "holidays-chicago": { path: "images/og/holidays-chicago.png", alt: "Family Tripwise: Christmas in Chicago with kids, free and paid outings, cost for a family of 4" },
  "holidays-new-york-city": { path: "images/og/holidays-new-york-city.png", alt: "Family Tripwise: Christmas in New York City with kids, free and paid outings, cost for a family of 4" },
  "holidays-washington-dc": { path: "images/og/holidays-washington-dc.png", alt: "Family Tripwise: Christmas in Washington, DC with kids, free and paid outings, cost for a family of 4" },
  "holidays-las-vegas": { path: "images/og/holidays-las-vegas.png", alt: "Family Tripwise: Christmas in Las Vegas with kids, free and paid outings, cost for a family of 4" },
  "holidays-san-antonio": { path: "images/og/holidays-san-antonio.png", alt: "Family Tripwise: Christmas in San Antonio with kids, free and paid outings, cost for a family of 4" },
  "ski-new-york-city": { path: "images/og/ski-new-york-city.png", alt: "Family Tripwise: skiing near New York City with kids, hills, kids' ages and lift ticket prices" },
  "this-week": { path: "images/og/this-week.png", alt: "This week from Family Tripwise: dated family events and deals, with sources labelled" }
};

export const photoCardPath = (slug) => `images/og/photos/${slug}.jpg`;
// Evergreen card per deal check without a v2 card: company, trip type and its og_card line (no dates).
// The file name hashes the text, so a changed line gets a new URL and cached previews cannot show the old one.
export function dealCardText(check) {
  return { kicker: `${check.operator} · ${check.category}`, title: check.og_card, line: "What you get, the catch and the deadline, checked on the official offer page" };
}
export const dealCardPath = (id, check = dealChecks().find((c) => c.id === id)) =>
  `images/og/deals/${id}-${createHash("sha256").update(JSON.stringify(dealCardText(check))).digest("hex").slice(0, 8)}.png`;
const dealChecks = () => JSON.parse(readFileSync(new URL("./deal-checks.json", import.meta.url), "utf8")).checks;

// Destinations by URL slug: the place name printed on that destination's photo cards, and the photo a
// destination page without its own photo uses (the same credited photo its other pages show).
export const DESTINATIONS = {
  "washington-dc": { place: "Washington DC", photo: "washington-dc-national-mall" },
  "new-york-city": { place: "New York City", photo: "new-york-city-central-park" },
  "san-diego": { place: "San Diego", photo: "san-diego-mission-bay" },
  "san-antonio": { place: "San Antonio", photo: "san-antonio-river-walk" },
  "las-vegas": { place: "Las Vegas", photo: "las-vegas-bellagio-fountains" },
  "puerto-vallarta": { place: "Puerto Vallarta", photo: "puerto-vallarta-panorama" },
  chicago: { place: "Chicago", photo: "chicago-millennium-park" },
  boston: { place: "Boston", photo: "boston-skyline" },
  london: { place: "London, UK", photo: "london-trafalgar-square" },
  cancun: { place: "Cancun", photo: "cancun-aerial" },
  orlando: { place: "Orlando", photo: "orlando-lake-eola" },
  houston: { place: "Houston", photo: "houston-hmns-tyrannosaurus-morian-hall" },
  "san-francisco": { place: "San Francisco", photo: "san-francisco-conservatory-of-flowers" },
  "los-angeles": { place: "Los Angeles", photo: "los-angeles-nhm-tyrannosaurus-triceratops" },
  disneyland: { place: "Disneyland", photo: "disneyland-sleeping-beauty-castle-2019" },
  "walt-disney-world": { place: "Walt Disney World", photo: "walt-disney-world-cinderella-castle-2021" },
  "universal-orlando": { place: "Universal Orlando", photo: "universal-orlando-epic-universe-entrance-2025" },
  dollywood: { place: "Dollywood", photo: "dollywood-express-wildwood-grove" },
  "cedar-point": { place: "Cedar Point", photo: "cedar-point-midway-carousel" },
  "universal-kids-resort": { place: "Frisco, Texas", card: "Universal Kids Resort", photo: "frisco-texas-water-tower-2026", crop: "50% 14%" },
  "legoland-florida": { place: "LEGOLAND Florida", photo: "legoland-florida-entrance" },
  "busch-gardens-williamsburg": { place: "Busch Gardens Williamsburg", card: "Busch Gardens VA with kids", photo: "busch-gardens-williamsburg-land-of-the-dragons" },
  "american-airlines": { place: "an American Airlines plane", card: "American with a baby", photo: "american-airlines-a321neo-boston-2025" },
  "delta-air-lines": { place: "a Delta plane", card: "Delta with a baby", photo: "delta-air-lines-a321neo-boston-2025" },
  "southwest-airlines": { place: "a Southwest plane", card: "Southwest with a baby", photo: "southwest-airlines-737-max-san-francisco-2026" },
  "frontier-airlines": { place: "a Frontier plane", card: "Frontier with a baby", photo: "frontier-airlines-a320neo-bwi" },
  "alaska-airlines": { place: "an Alaska Airlines plane", card: "Alaska with a baby", photo: "alaska-airlines-737-max-boston-2025" },
  "car-seat": { place: "a child car seat", card: "Car seats on planes", photo: "car-seat-child-commons" },
  hawaii: { place: "Hawaii", photo: "waikiki-beach-diamond-head-2024" }
};
export function destinationOf(name) {
  return Object.keys(DESTINATIONS).find((key) => name === key || name.startsWith(`${key}-`)) ?? null;
}
// Hero photos whose file name does not start with their destination (Q21 step 3): the city their link-preview card names.
export const PHOTO_DESTINATIONS = {
  "frisco-texas-water-tower-2026": "universal-kids-resort", "bronx-zoo-giraffes-2026": "new-york-city", "grand-central-concourse-2024": "new-york-city", "waikiki-beach-diamond-head-2024": "hawaii" };
// Hero photos used only on a teens page: their link-preview card says "with teens", not "with kids".
export const TEEN_PHOTOS = new Set(["grand-central-concourse-2024", "chicago-shedd-lakefront-2012", "san-antonio-natural-bridge-caverns-2013", "las-vegas-red-rock-canyon-2016", "san-diego-la-jolla-cove-2020"]);
export function photoDestination(slug) {
  return destinationOf(slug) ?? PHOTO_DESTINATIONS[slug] ?? null;
}

function attr(tag, name) {
  return tag.match(new RegExp(`\\s${name}="([^"]*)"`, "i"))?.[1] ?? null;
}

function cardFor(pagePath) {
  if (pagePath.startsWith("deals/")) return CARDS.deals;
  if (pagePath.startsWith("this-week/")) return CARDS["this-week"];
  const holidayCity = pagePath.match(/^holidays\/([a-z-]+)-christmas-with-kids\.html$/)?.[1];
  if (holidayCity && CARDS[`holidays-${holidayCity}`]) return CARDS[`holidays-${holidayCity}`];
  if (pagePath.startsWith("holidays/")) return CARDS.holidays;
  const skiCity = pagePath.match(/^ski\/skiing-near-([a-z-]+)-with-kids\.html$/)?.[1];
  if (skiCity && CARDS[`ski-${skiCity}`]) return CARDS[`ski-${skiCity}`];
  return CARDS.site;
}

/** The image a page's link preview uses: its first self-hosted photo in <main>, else a section card. */
export function previewImage(html, pagePath) {
  // Hub, about and legal pages keep their Family Tripwise card even though they now show a banner photo (G14 batch 3):
  // a photo card would label the page with that photo's city.
  if (sitePageHeroes[pagePath] || pagePath.startsWith("holidays/") || pagePath.startsWith("ski/")) {
    const card = cardFor(pagePath);
    return { path: card.path, alt: card.alt, width: 1200, height: 630, type: "image/png" };
  }
  const main = html.match(/<main\b[\s\S]*<\/main>/i)?.[0] ?? "";
  for (const tag of main.match(/<img\b[^>]*>/gi) || []) {
    const src = attr(tag, "src") || "";
    // Generators emit Commons URLs that selfHostImages() later rewrites to images/<slug>.webp.
    const local = /^https?:\/\/(?:commons|upload|thumb)\.wikimedia\.org\//i.test(src) ? selfHostedImage(src).path : src;
    const slug = local.match(/(?:^|\/)images\/([a-z0-9-]+)\.webp$/)?.[1];
    const alt = unescape(attr(tag, "alt") || "").trim();
    if (slug && alt) return { path: photoCardPath(slug), alt, width: 1200, height: 630, type: "image/jpeg" };
  }
  const file = pagePath.split("/").pop().replace(/\.html$/, "");
  const dest = !/^(deals|this-week|holidays|ski)\//.test(pagePath) && destinationOf(file);
  if (dest) {
    const lock = JSON.parse(readFileSync(new URL("../images/commons-images.lock.json", import.meta.url), "utf8"));
    const photo = lock[DESTINATIONS[dest].photo];
    if (!photo) throw new Error(`link preview: no self-hosted photo ${DESTINATIONS[dest].photo}`);
    const alt = `Photo of ${DESTINATIONS[dest].place} by ${photo.artist.split(" from ")[0]} (${photo.license})`;
    return { path: photoCardPath(DESTINATIONS[dest].photo), alt, width: 1200, height: 630, type: "image/jpeg" };
  }
  // Deal checks without a v2 card (v2 pages write their own og tags) use their evergreen deal card.
  const dealId = pagePath.match(/^deals\/([a-z0-9-]+)\.html$/)?.[1];
  const check = dealId && dealChecks().find((c) => c.id === dealId && c.og_card);
  if (check) {
    const t = dealCardText(check);
    return { path: dealCardPath(dealId, check), alt: `${t.kicker}: ${t.title}. Family Deal Check from Family Tripwise`, width: 1200, height: 630, type: "image/png" };
  }
  const card = cardFor(pagePath);
  return { path: card.path, alt: card.alt, width: 1200, height: 630, type: "image/png" };
}

const DEFAULT_SITE_DIR = fileURLToPath(new URL("../../site/", import.meta.url));

export function pagePathFromUrl(url) {
  const p = url.slice(ORIGIN.length);
  return p === "" ? "index.html" : p.endsWith("/") ? `${p}index.html` : p;
}

/** Adds the tags to one page's HTML. Generators call it on their final HTML; the path comes from the canonical URL. */
export function linkPreviewTags(html, pagePath, siteDir = DEFAULT_SITE_DIR) {
  const head = html.match(/<head\b[\s\S]*?<\/head>/i)?.[0];
  if (!head || /<meta\s+property="og:title"/i.test(head)) return html;
  const title = unescape(head.match(/<title>([\s\S]*?)<\/title>/i)?.[1] ?? "").trim();
  const description = unescape(attr(head.match(/<meta\s+name="description"[^>]*>/i)?.[0] ?? "", "content") ?? "").trim();
  const canonicalTag = head.match(/<link\s+rel="canonical"[^>]*>/i)?.[0];
  const url = canonicalTag && attr(canonicalTag, "href");
  if (!title || !description || !url) throw new Error(`link preview: ${pagePath} needs <title>, meta description and canonical`);
  if (!url.startsWith(ORIGIN)) throw new Error(`link preview: ${pagePath} canonical is not on familytripwise.com (${url})`);
  pagePath = pagePath || pagePathFromUrl(url);
  const image = previewImage(html, pagePath);
  if (siteDir && !existsSync(join(siteDir, image.path))) throw new Error(`link preview: ${pagePath} needs ${image.path} (run node tools/page-og-images.mjs)`);
  const type = pagePath === "index.html" ? "website" : "article";
  const tags = [
    `<meta property="og:type" content="${type}">`,
    `<meta property="og:site_name" content="Family Tripwise">`,
    `<meta property="og:title" content="${e(title)}">`,
    `<meta property="og:description" content="${e(description)}">`,
    `<meta property="og:url" content="${e(url)}">`,
    `<meta property="og:image" content="${ORIGIN}${image.path}">`,
    `<meta property="og:image:type" content="${image.type}">`,
    `<meta property="og:image:width" content="${image.width}">`,
    `<meta property="og:image:height" content="${image.height}">`,
    `<meta property="og:image:alt" content="${e(image.alt)}">`,
    `<meta name="twitter:card" content="summary_large_image">`
  ];
  const indent = html.match(/\n([ \t]*)<link\s+rel="canonical"/i)?.[1];
  // Keep the page's own head style: one tag per line where the head has lines, inline where it is minified.
  return html.replace(canonicalTag, indent === undefined ? canonicalTag + tags.join("") : `${canonicalTag}\n${tags.map((t) => indent + t).join("\n")}`);
}

/** Same, but leaves pages without a canonical or marked noindex (redirect stubs) unchanged.
 * Also adds the sitewide Organization/Article JSON-LD (site-schema.mjs, R1 step 3). */
export function withLinkPreview(html, pagePath, siteDir) {
  if (!/<link\s+rel="canonical"/i.test(html) || /<meta\s+name="robots"\s+content="[^"]*noindex/i.test(html)) return html;
  return withSiteSchema(linkPreviewTags(html, pagePath, siteDir), pagePath);
}

function htmlFiles(dir) {
  return readdirSync(dir).flatMap((name) => {
    const full = join(dir, name);
    return statSync(full).isDirectory() ? htmlFiles(full) : name.endsWith(".html") ? [full] : [];
  });
}

/** Final generation pass: adds link-preview tags to every indexable page in site/ that lacks them. */
export function addSiteLinkPreviews(siteDir) {
  let changed = 0;
  for (const file of htmlFiles(siteDir)) {
    const html = readFileSync(file, "utf8");
    const next = withLinkPreview(html, relative(siteDir, file).split(sep).join("/"), siteDir);
    if (next !== html) { writeFileSync(file, next); changed += 1; }
  }
  return changed;
}
