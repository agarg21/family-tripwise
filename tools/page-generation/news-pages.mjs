// /news/ section (owner D88, 2026-12-29; plan docs/plan/scale-tracks-2026-12-29.md, "Newsroom"). News lane only.
// One JSON record per story in news-stories/<slug>.json holds the copy, every fact with its source quote, URL and
// read date, and every computed figure; tools/news-pages.test.mjs fails when a story shows a number its record lacks.
// Writes news/index.html (newest first), news/<slug>.html with NewsArticle markup, and news-sitemap.xml
// (stories under 48 hours old at build time; the daily deploy drops the rest). Runs in generate-pages.mjs and
// this-week.mjs, so date-dependent lines ("Next free day", "these dates have passed") change on their own.
import { readFileSync, readdirSync } from "node:fs";
import { siteHeader, siteFooter } from "./site-chrome.mjs";
import { withLinkPreview } from "./link-previews.mjs";
import { milesContributor, apoorvaReviewer } from "./contributors.mjs";
import { easternDate } from "./sitemap.mjs";
import { ORG_ID } from "./site-schema.mjs";

const ORIGIN = "https://familytripwise.com/";
const STORIES = new URL("./news-stories/", import.meta.url);
const imageLock = JSON.parse(readFileSync(new URL("../images/commons-images.lock.json", import.meta.url), "utf8"));
const MONTHS = ["January", "February", "March", "April", "May", "June", "July", "August", "September", "October", "November", "December"];
const DAYS = ["Sunday", "Monday", "Tuesday", "Wednesday", "Thursday", "Friday", "Saturday"];

const e = (v) => String(v ?? "").replaceAll("&", "&amp;").replaceAll("<", "&lt;").replaceAll(">", "&gt;").replaceAll('"', "&quot;").replaceAll("'", "&#39;");
export const newsHubUrl = `${ORIGIN}news/`;
export const newsPath = (s) => `news/${s.slug}.html`;
export const newsUrl = (s) => `${ORIGIN}${newsPath(s)}`;
export const newsOgPath = (s) => `images/og/news/${s.slug}.jpg`;
export const weekday = (iso) => DAYS[new Date(`${iso}T12:00:00Z`).getUTCDay()];
const longDate = (iso) => { const [y, m, d] = iso.slice(0, 10).split("-").map(Number); return `${MONTHS[m - 1]} ${d}, ${y}`; };
const shortMonthDay = (iso) => { const [, m, d] = iso.split("-").map(Number); return `${MONTHS[m - 1].slice(0, 3)} ${d}`; };
const shortDay = (iso) => { const [, m, d] = iso.split("-").map(Number); return `${weekday(iso).slice(0, 3)}, ${MONTHS[m - 1].slice(0, 3)} ${d}`; };

/** All stories, newest first. */
export function readNewsStories() {
  return readdirSync(STORIES).filter((f) => f.endsWith(".json"))
    .map((f) => JSON.parse(readFileSync(new URL(f, STORIES), "utf8")))
    .sort((a, b) => Date.parse(b.published_at) - Date.parse(a.published_at) || a.slug.localeCompare(b.slug));
}
export const newsUrls = (stories = readNewsStories()) => (stories.length ? [newsHubUrl, ...stories.map(newsUrl)] : []);

export const passed = (s, today) => Boolean(s.ends_on) && today > s.ends_on;
/** Headline HTML that never splits "Jan 18" or "5 free days" across two lines. */
const head = (s) => e(s.headline).replace(/\b((?:Jan|Feb|Mar|Apr|May|Jun|Jul|Aug|Sep|Oct|Nov|Dec)[a-z]*) (\d)/g, "$1&nbsp;$2").replace(/(\d) to (\d)/g, "$1&nbsp;to&nbsp;$2").replace(/\b(\d+) free days\b/g, "$1&nbsp;free&nbsp;days");
/** Table heads and short labels: keep "Jan 4" on one line. */
const nbDate = (v) => e(v).replace(/\b((?:Jan|Feb|Mar|Apr|May|Jun|Jul|Aug|Sep|Oct|Nov|Dec)[a-z]*) (\d)/g, "$1&nbsp;$2");
/** A bullet is a string, or { text, until }: advice that leaves the page after its last date. */
const current = (items, today) => items.filter((x) => typeof x === "string" || today <= x.until).map((x) => x.text ?? x);
/** "@next_date" in a glance value becomes the first listed date that has not passed. */
function glanceValue(s, value, today) {
  if (value !== "@next_date") return value;
  const next = s.dates.rows.find((r) => r.date >= today);
  return next ? `${shortDay(next.date)}${next.tbc ? ", to be confirmed" : ""}` : "None left";
}

// The AI author and the accountable editor by name (owner D63). Stories go out the same day without waiting for
// the owner (D88), so the line says "Editor", not "reviewed by": a story never claims a review it did not get.
const byline = (s) => `<p class="contributor-credit">By <a href="../${milesContributor.path}">${milesContributor.name}</a> (AI) · Editor: <a href="../${apoorvaReviewer.path}">Apoorva&nbsp;Garg</a> · <a href="../about.html">How&nbsp;we&nbsp;check</a></p>
          <p class="news-time">Published <time datetime="${e(s.published_at)}">${e(longDate(s.published_at))}</time>${s.updated_at !== s.published_at ? ` · Updated <time datetime="${e(s.updated_at)}">${e(longDate(s.updated_at))}</time>` : ""}</p>`;

function photoFigure(s, { lazy = false } = {}) {
  const img = imageLock[s.photo.slug];
  if (!img) throw new Error(`news ${s.slug}: photo ${s.photo.slug} is not self-hosted`);
  const name = img.license === "CC0" ? "CC0 (public domain)" : img.license;
  const licence = img.license_url ? `<a href="${e(img.license_url)}">${e(name)}</a>` : e(name);
  return `<figure class="licensed-photo hero-photo">
          <img src="../${e(img.path)}"${s.photo.focus ? ` style="object-position:${e(s.photo.focus)}"` : ""} alt="${e(s.photo.alt)}" width="${img.width}" height="${img.height}" ${lazy ? 'loading="lazy"' : 'loading="eager" fetchpriority="high"'} decoding="async">
          <figcaption>${e(s.photo.caption)} Photo: ${e(img.artist.split(" from ")[0])} via <a href="${e(img.source_page)}">Wikimedia Commons</a>, ${licence}. Resized and cropped.</figcaption>
        </figure>`;
}

function shell({ title, description, url, path, ogImage, ogAlt, ogType = "image/jpeg", type, schema, body }) {
  return withLinkPreview(`<!doctype html>
<html lang="en">
  <head>
    <meta charset="utf-8">
    <meta name="viewport" content="width=device-width, initial-scale=1">
    <title>${e(title)}</title>
    <meta name="description" content="${e(description)}">
    <link rel="canonical" href="${url}">
    <meta property="og:type" content="${type}">
    <meta property="og:site_name" content="Family Tripwise">
    <meta property="og:title" content="${e(title)}">
    <meta property="og:description" content="${e(description)}">
    <meta property="og:url" content="${url}">
    <meta property="og:image" content="${ORIGIN}${ogImage}">
    <meta property="og:image:width" content="1200">
    <meta property="og:image:height" content="630">
    <meta property="og:image:type" content="${ogType}">
    <meta property="og:image:alt" content="${e(ogAlt)}">
    <meta name="twitter:card" content="summary_large_image">
    <link rel="stylesheet" href="../styles.css">
${schema ? `    <script type="application/ld+json">${JSON.stringify(schema).replaceAll("<", "\\u003c")}</script>\n` : ""}  </head>
  <body class="news-page${type === "article" ? " news-story" : ""} compact-hero">
    ${siteHeader("../", path)}
${body}
    ${siteFooter("../", path)}
  </body>
</html>
`, path);
}

/** Up to 3 other stories, going round the list, so every story keeps inbound links as the list grows. */
export function moreStories(s, stories) {
  const at = stories.findIndex((x) => x.slug === s.slug);
  return Array.from({ length: Math.min(3, stories.length - 1) }, (_, i) => stories[(at + 1 + i) % stories.length]);
}

const bullets = (items) => `<ul>
${items.map((x) => `          <li>${x}</li>`).join("\n")}
        </ul>`;

export function newsStoryPage(s, today = easternDate(), stories = readNewsStories()) {
  const path = newsPath(s), url = newsUrl(s), over = passed(s, today);
  const schema = {
    "@context": "https://schema.org", "@type": "NewsArticle", headline: s.headline, description: s.description, url, mainEntityOfPage: url,
    inLanguage: "en-US", datePublished: s.published_at, dateModified: s.updated_at, articleSection: s.topic,
    image: [`${ORIGIN}${newsOgPath(s)}`], isAccessibleForFree: true,
    author: { "@type": "Organization", "@id": ORG_ID, name: "Family Tripwise", url: ORIGIN },
    publisher: { "@type": "Organization", "@id": ORG_ID, name: "Family Tripwise", url: ORIGIN },
    citation: s.sources.map((x) => x.url)
  };
  const primary = s.sources.find((x) => x.primary);
  const more = moreStories(s, stories);
  const read = [...new Set(s.sources.map((x) => x.read_on))].sort();
  const body = `    <main id="main">
      <section class="page-hero">
        <div class="container">
          <p class="eyebrow"><a href="./">News</a> · ${e(s.topic)}</p>
          <h1>${head(s)}</h1>
          <p>${e(s.what_changed)}</p>
        </div>
      </section>
      <section id="news-answer" class="container answer-box" aria-label="At a glance">${over ? `
        <p class="news-over"><strong>Older story:</strong> ${e(s.after)}</p>` : ""}
        <div class="holiday-answer-figures">
${s.glance.map((g) => `          <p class="holiday-answer-figure"><span>${e(g.label)}</span><strong>${e(glanceValue(s, g.value, today))}</strong><small>${e(g.note)}</small></p>`).join("\n")}
        </div>
      </section>
      <section class="container media-section hero-photo-section">
        ${photoFigure(s)}
        <div class="news-byline">
          ${byline(s)}
        </div>
      </section>
${s.dates ? `      <section class="container page-section" aria-labelledby="news-dates">
        <h2 id="news-dates">${e(s.dates.title)}</h2>
        <div class="holiday-table-wrap">
          <table class="holiday-table news-dates-table">
            <thead><tr>${s.dates.head.map((h) => `<th scope="col">${e(h)}</th>`).join("")}</tr></thead>
            <tbody>
${s.dates.rows.map((r) => `              <tr${r.date < today ? ' class="news-past"' : ""}><th scope="row">${e(shortMonthDay(r.date))}${r.date < today ? "<small>Passed</small>" : ""}</th>${s.dates.hide_day ? "" : `<td>${e(weekday(r.date))}</td>`}<td>${e(r.occasion)}</td></tr>`).join("\n")}
            </tbody>
          </table>
        </div>
        ${current([s.dates.after], today).map((x) => `<p>${e(x)}</p>`).join("")}
      </section>
` : ""}${s.prices ? `      <section class="container page-section" aria-labelledby="news-prices">
        <h2 id="news-prices">${e(s.prices.title)}</h2>
        <div class="holiday-table-wrap">
          <table class="holiday-table news-price-table">
            <thead><tr>${s.prices.head.map((h) => `<th scope="col">${nbDate(h)}</th>`).join("")}</tr></thead>
            <tbody>
${s.prices.rows.map(([name, before, now]) => `              <tr><th scope="row">${e(name)}</th><td>${e(before)}</td><td class="holiday-cost">${e(now)}</td></tr>`).join("\n")}
            </tbody>
          </table>
        </div>
        <p>${e(s.prices.after)}</p>
      </section>
` : ""}${s.places ? `      <section class="container page-section news-places" aria-labelledby="news-places">
        <h2 id="news-places">${e(s.places.title)}</h2>
        <p>${e(s.places.intro)}</p>
        <details class="ds-card-more"><summary>See the full list</summary>
          ${bullets(s.places.rows.map(([area, names]) => `<strong>${e(area)}:</strong> ${e(names)}`))}
        </details>
      </section>
` : ""}      <section class="container page-section" aria-labelledby="news-means">
        <h2 id="news-means">${e(s.means_title ?? "What it means for a family of 4")}</h2>
        ${bullets(s.means)}
      </section>
${current(s.do, today).length ? `      <section class="container page-section" aria-labelledby="news-do">
        <h2 id="news-do">What to do</h2>
        ${bullets(current(s.do, today))}
      </section>
` : ""}      <section class="container page-section" aria-labelledby="news-not">
        <h2 id="news-not">Who it doesn&#39;t affect</h2>
        ${bullets(s.not_affected)}
        ${s.links.map(([href, text]) => `<p class="news-guide"><a href="../${e(href)}">${e(text)}</a></p>`).join("\n        ")}
      </section>
      <section class="container trust-panel news-sources" id="how-we-check" aria-label="Sources">
        <p><strong>Source:</strong> <a href="${e(primary.url)}">${e(primary.name)}</a>, read ${e(longDate(primary.read_on))}.</p>
        <details class="ds-card-more"><summary>${s.sources.length === 2 ? "Both" : `All ${s.sources.length}`} official pages we read</summary>
          <ul>
${s.sources.map((x) => `            <li><a href="${e(x.url)}">${e(x.name)}</a>, read ${e(longDate(x.read_on))}</li>`).join("\n")}
          </ul>
        </details>
        <p>We read official pages, not press rewrites. Prices and rules can change after ${e(longDate(read.at(-1)))}. Free to quote with a link to this page. Corrections: <a href="mailto:hello@familytripwise.com">hello@familytripwise.com</a>.</p>
      </section>
${more.length ? `      <nav class="container news-more" aria-labelledby="news-more-title">
        <h2 id="news-more-title">More family travel news</h2>
        <ul>${more.map((x) => `<li><a href="${e(x.slug)}.html">${head(x)}</a> <span>${e(longDate(x.published_at))}${passed(x, today) ? " · older story" : ""}</span></li>`).join("")}</ul>
      </nav>
` : ""}    </main>`;
  return shell({ title: s.title, description: s.description, url, path, ogImage: newsOgPath(s), ogAlt: `${s.headline}. ${s.photo.alt}`, type: "article", schema, body });
}

export function newsHubPage(today = easternDate(), stories = readNewsStories()) {
  // A story whose dates have passed never leads and is labelled, so the hub shows no old plan as news.
  const lead = stories.find((s) => !passed(s, today)) ?? stories[0];
  const rest = stories.filter((s) => s !== lead);
  const line = (s) => `<p class="news-meta">${e(s.topic)} · ${e(longDate(s.published_at))}</p>`;
  const blurb = (s) => passed(s, today) ? `<p><strong>Older story:</strong> ${e(s.after)}</p>` : `<p>${e(s.what_changed)}</p><p class="news-key">${e(s.hub_line)}</p>`;
  const body = `    <main id="main">
      <section class="page-hero">
        <div class="container">
          <p class="eyebrow">Family Tripwise · News</p>
          <h1>Family travel news</h1>
          <p>Price, date and rule changes that affect trips with kids. Each one is checked on the official page and says what it means for a family of 4.</p>
        </div>
      </section>
      <section class="container news-lead" aria-label="Latest story">
        ${photoFigure(lead)}
        <div>
          ${line(lead)}
          <h2><a href="./${e(lead.slug)}.html">${head(lead)}</a></h2>
          ${blurb(lead)}
        </div>
      </section>
${rest.length ? `      <section class="container page-section" aria-labelledby="news-list-title">
        <h2 id="news-list-title">More stories</h2>
        <ul class="news-list" role="list">
${rest.map((s) => `          <li>${line(s)}<h3><a href="./${e(s.slug)}.html">${head(s)}</a></h3>${blurb(s)}</li>`).join("\n")}
        </ul>
      </section>
` : ""}      <section class="container trust-panel news-sources news-how" id="how-we-check" aria-label="How we check">
        <p><strong>How we check:</strong> we publish a change only after reading it on the official page that day, and link that page. Written with AI; Apoorva Garg is the accountable editor. Corrections and tips: <a href="mailto:hello@familytripwise.com">hello@familytripwise.com</a>.</p>
      </section>
    </main>`;
  const title = "Family Travel News: Prices, Dates and Rule Changes";
  const description = "Price, date and rule changes that affect trips with kids, checked on official pages the same day, with what each means for a family of 4.";
  return shell({ title, description, url: newsHubUrl, path: "news/", ogImage: "images/og/site.png", ogAlt: "Family Tripwise: family trip planning by city, checked against official sources", ogType: "image/png", type: "website", body });
}

/** Google News sitemap: stories published today or yesterday (Eastern) and under 48 hours old at build time. */
export function newsSitemapXml(today = easternDate(), stories = readNewsStories(), now = Date.now()) {
  const yesterday = new Date(Date.parse(`${today}T12:00:00Z`) - 86400000).toISOString().slice(0, 10);
  const fresh = stories.filter((s) => [today, yesterday].includes(easternDate(new Date(s.published_at))) && now - Date.parse(s.published_at) < 48 * 3600000);
  return `<?xml version="1.0" encoding="UTF-8"?>
<urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9" xmlns:news="http://www.google.com/schemas/sitemap-news/0.9">
${fresh.map((s) => `  <url><loc>${newsUrl(s)}</loc><news:news><news:publication><news:name>Family Tripwise</news:name><news:language>en</news:language></news:publication><news:publication_date>${s.published_at}</news:publication_date><news:title>${e(s.headline)}</news:title></news:news></url>\n`).join("")}</urlset>
`;
}

/** Latest stories for the home page card, without passed ones. Until there are 4 stories a passed one stays (labelled),
 * because each sitemap page needs 3 inbound links (tools/site-chrome.test.mjs). */
export const latestNews = (today = easternDate(), stories = readNewsStories()) => stories
  .filter((s) => stories.length < 4 || !passed(s, today)).slice(0, 3)
  .map((s) => ({ path: newsPath(s), html: `${head(s)}${passed(s, today) ? " (older story)" : ""}` }));

export function writeNewsPages(writeSite, today = easternDate()) {
  const stories = readNewsStories();
  if (!stories.length) return;
  writeSite("news/index.html", newsHubPage(today, stories));
  for (const s of stories) writeSite(newsPath(s), newsStoryPage(s, today, stories));
  writeSite("news-sitemap.xml", newsSitemapXml(today, stories));
}
