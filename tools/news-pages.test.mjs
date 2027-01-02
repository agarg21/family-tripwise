// /news/ (owner D88): every number a story shows is in its own record, every fact has a source quote, URL and read
// date, and the pages stay true (and never block a deploy) after a story's dates pass.
import test from "node:test";
import assert from "node:assert/strict";
import { existsSync, readFileSync } from "node:fs";
import { easternDate } from "./page-generation/sitemap.mjs";
import { latestNews, moreStories, newsHubPage, newsOgPath, newsPath, newsSitemapXml, newsStoryPage, newsUrl, newsUrls, readNewsStories, weekday } from "./page-generation/news-pages.mjs";
import { findExpiredOperationalNotices, findPastPlannedOpenings, findPastStaySamples, findReviewDueDates } from "./content-freshness.mjs";
import { newsOgHtml } from "./news-og-images.mjs";

const stories = readNewsStories();
const read = (p) => readFileSync(new URL(`../${p}`, import.meta.url), "utf8");
const strip = (html) => html.replace(/<script[\s\S]*?<\/script>/g, " ").replace(/<[^>]+>/g, " ").replaceAll("&#39;", "'").replaceAll("&quot;", '"').replaceAll("&amp;", "&").replaceAll("&nbsp;", " ").replace(/\s+/g, " ");
const WORDS = { two: 2, three: 3, four: 4, five: 5, six: 6, seven: 7, eight: 8, nine: 9, ten: 10 };
const numbers = (text) => [
  ...[...text.matchAll(/\d[\d,]*(?:\.\d+)?/g)].map((m) => m[0].replace(/,$/, "").replaceAll(",", "").replace(/\.00$/, "")),
  ...[...text.toLowerCase().matchAll(/\b(two|three|four|five|six|seven|eight|nine|ten)\b/g)].map((m) => String(WORDS[m[1]]))
];
/** The copy a reader sees, without the photo credit, byline dates and links to other stories. */
const storyCopy = (s) => [s.headline, s.title, s.description, s.what_changed, s.after, s.means_title, ...s.glance.flatMap((g) => [g.label, g.value, g.note]),
  ...(s.dates ? [s.dates.title, ...s.dates.head, s.dates.after.text ?? s.dates.after, ...s.dates.rows.map((r) => `${Number(r.date.slice(8))} ${r.occasion}`)] : []),
  ...(s.prices ? [s.prices.title, ...s.prices.head, s.prices.after, ...s.prices.rows.flat()] : []),
  ...(s.places ? [s.places.title, s.places.intro, ...s.places.rows.flat()] : []),
  s.hub_line, ...s.means, ...s.do.map((x) => x.text ?? x), ...s.not_affected, ...s.links.map(([, t]) => t), s.photo.caption].filter(Boolean).map((x) => strip(x)).join(" . ");

export function missingNumbers(s) {
  // Quotes and computed lines only: the editor's own "says" text is not evidence.
  const known = new Set([...s.facts.flatMap((f) => numbers(f.quote)), ...s.computed.map((c) => c.value), ...(s.photo.numbers ?? [])]);
  return [...new Set(numbers(storyCopy(s)))].filter((n) => !known.has(n));
}

const MON = ["jan", "feb", "mar", "apr", "may", "jun", "jul", "aug", "sep", "oct", "nov", "dec"];
/** Every calendar day in a text as MM-DD; "Jan 11 to 15" and "July 3-5" give both ends. */
const days = (text) => [...text.matchAll(/\b(Jan|Feb|Mar|Apr|May|Jun|Jul|Aug|Sep|Oct|Nov|Dec)[a-z]*\.? (\d{1,2})\b(?!\d)(?:(?: to |-)(\d{1,2})\b)?/g)]
  .flatMap((m) => [m[2], m[3]].filter(Boolean).map((d) => `${String(MON.indexOf(m[1].toLowerCase()) + 1).padStart(2, "0")}-${d.padStart(2, "0")}`));
export function missingDays(s) {
  const known = new Set([...s.facts.flatMap((f) => days(f.quote)), ...s.computed.flatMap((c) => c.dates ?? [])]);
  const shown = [...days(storyCopy(s)), ...(s.dates?.rows ?? []).map((r) => r.date.slice(5))];
  return [...new Set(shown)].filter((d) => !known.has(d));
}

test("every number in a story exists in its record, with a source", () => {
  assert.ok(stories.length >= 1);
  for (const s of stories) {
    assert.deepEqual(missingNumbers(s), [], `${s.slug}: numbers without a fact or a computed line`);
    assert.deepEqual(missingDays(s), [], `${s.slug}: dates without a quote or a computed line`);
    const ids = new Set(s.sources.map((x) => x.id));
    for (const f of s.facts) {
      assert.ok(ids.has(f.source), `${s.slug}: fact "${f.says}" names no source`);
      assert.ok(f.quote && f.quote.split(/\s+/).length < 15, `${s.slug}: quote must be 1 to 14 words: ${f.quote}`);
    }
    for (const id of ids) assert.ok(s.facts.some((f) => f.source === id), `${s.slug}: source ${id} supports no fact`);
    for (const c of s.computed) assert.ok(c.how, `${s.slug}: ${c.value} needs its arithmetic`);
  }
  const wrongDay = structuredClone(stories.find((s) => /indianapolis/.test(s.slug)));
  wrongDay.do.push("Closed from January 4.");
  assert.deepEqual(missingDays(wrongDay), ["01-04"], "the check catches a wrong date made of numbers that appear elsewhere");
  const broken = structuredClone(stories[0]);
  broken.means.push("Saves $999.");
  assert.deepEqual(missingNumbers(broken), ["999"], "the check catches an unsupported number");
});

test("sources: one primary, https, read before publishing, linked on the page with the read date", () => {
  for (const s of stories) {
    assert.equal(s.sources.filter((x) => x.primary).length, 1, s.slug);
    const html = newsStoryPage(s);
    for (const x of s.sources) {
      assert.match(x.url, /^https:\/\//);
      assert.match(x.read_on, /^\d{4}-\d{2}-\d{2}$/);
      assert.ok(x.read_on <= easternDate(new Date(s.updated_at)), `${s.slug}: ${x.id} read after the update time`);
      assert.ok(html.includes(`href="${x.url.replaceAll("&", "&amp;")}"`), `${s.slug}: ${x.id} not linked`);
    }
    // A later update that re-reads the primary page carries the new read date.
    assert.ok([s.published_at, s.updated_at].some((at) => s.sources.find((x) => x.primary).read_on === easternDate(new Date(at))), `${s.slug}: the primary page is read the day the story is published or updated`);
  }
});

// Story copy only: the photo credit, byline, collapsed list of places, source list and links to other stories are not counted.
test("shape: 200 to 500 words, unique slugs, short head, credited photo, card and one helpful link", () => {
  assert.equal(new Set(stories.map((s) => s.slug)).size, stories.length);
  for (const s of stories) {
    const words = strip(newsStoryPage(s).match(/<main[\s\S]*<\/main>/)[0].replace(/<details[\s\S]*?<\/details>/g, " ").replace(/<(nav class="container news-more|section class="container trust-panel|section class="container media-section)[\s\S]*?<\/(?:nav|section)>/g, " ")).split(" ").filter((w) => /[A-Za-z0-9]/.test(w)).length;
    assert.ok(words >= 200 && words <= 500, `${s.slug}: ${words} words`);
    assert.ok(s.title.length <= 65 && s.description.length <= 155 && s.headline.length <= 110, s.slug);
    assert.match(s.slug, /^[a-z0-9-]+$/);
    assert.ok(s.links.length >= 1 && s.links.length <= 2, s.slug);
    assert.ok(s.hub_line && Date.parse(s.published_at) <= Date.now(), `${s.slug}: a hub line, and never a future publish time`);
    for (const [href] of s.links) assert.ok(existsSync(new URL(`../site/${href}`, import.meta.url)), href);
    assert.ok(existsSync(new URL(`../site/${newsOgPath(s)}`, import.meta.url)), `${s.slug}: run node tools/news-og-images.mjs`);
    assert.ok(newsOgHtml(s).includes(s.topic));
  }
});

test("NewsArticle markup matches the visible page", () => {
  for (const s of stories) {
    const html = newsStoryPage(s);
    const data = [...html.matchAll(/<script type="application\/ld\+json"[^>]*>([\s\S]*?)<\/script>/g)].map((m) => JSON.parse(m[1])).filter((d) => d["@type"] === "NewsArticle");
    assert.equal(data.length, 1);
    assert.equal(data[0].headline, s.headline);
    assert.equal(data[0].datePublished, s.published_at);
    assert.equal(data[0].dateModified, s.updated_at);
    assert.ok(Date.parse(s.updated_at) >= Date.parse(s.published_at));
    assert.ok(html.includes(`<time datetime="${s.published_at}">`));
    assert.doesNotMatch(html, /reviewed(?:&nbsp;| )by/, "a same-day story never claims the owner's review");
  }
});

test("date rows: right weekday, next date moves on, passed dates are marked, an old story says so", () => {
  assert.equal(weekday("2027-02-15"), "Monday");
  const parks = stories.find((s) => s.slug === "national-park-free-days-2027");
  assert.match(strip(newsStoryPage(parks, "2027-02-15")), /Next free day Mon, Feb 15/);
  assert.match(strip(newsStoryPage(parks, "2027-02-16")), /Next free day Mon, Jun 14/);
  assert.match(strip(newsStoryPage(parks, "2027-02-16")), /Feb 15 Passed/);
  for (const s of stories.filter((x) => x.ends_on)) {
    assert.ok(s.after, s.slug);
    assert.doesNotMatch(newsStoryPage(s, s.ends_on), /Older story:/);
    assert.match(newsStoryPage(s, "2029-01-01"), /Older story:/);
  }
});

test("no story can turn the deploy red later: freshness checks stay clean for two years", () => {
  for (const s of stories) for (const day of ["2027-01-05", "2027-01-19", "2027-06-01", "2027-12-31", "2028-12-31"]) {
    const html = newsStoryPage(s, day), now = new Date(`${day}T17:00:00Z`);
    for (const [name, found] of Object.entries({ expired: findExpiredOperationalNotices(html, { now }), openings: findPastPlannedOpenings(html, { now }), stays: findPastStaySamples(html, { now }), due: findReviewDueDates(html) }))
      assert.deepEqual(found, [], `${s.slug} on ${day}: ${name}`);
    const hub = newsHubPage(day);
    assert.deepEqual([...findExpiredOperationalNotices(hub, { now }), ...findPastPlannedOpenings(hub, { now })], [], `hub on ${day}`);
  }
});

test("news sitemap: only today's and yesterday's stories; the main sitemap and robots.txt list the section", () => {
  const s = stories.at(-1), day = easternDate(new Date(s.published_at));
  const plus = (n) => new Date(Date.parse(`${day}T12:00:00Z`) + n * 86400000).toISOString().slice(0, 10);
  const now = Date.parse(s.published_at) + 3600000;
  assert.ok(newsSitemapXml(day, stories, now).includes(newsUrl(s)) && newsSitemapXml(plus(1), stories, now).includes(newsUrl(s)));
  assert.ok(!newsSitemapXml(plus(1), [s], now + 48 * 3600000).includes("<url>"), "48 hours old by the clock");
  assert.ok(!newsSitemapXml(plus(2), [s]).includes("<url>"));
  assert.match(newsSitemapXml(day, stories, now), /<news:publication_date>\d{4}-\d{2}-\d{2}T\d{2}:\d{2}:\d{2}-0[45]:00</);
  const sitemap = read("site/sitemap.xml");
  for (const url of newsUrls()) assert.ok(sitemap.includes(`<loc>${url}</loc>`), url);
  assert.match(read("site/robots.txt"), /Sitemap: https:\/\/familytripwise\.com\/news-sitemap\.xml/);
});

test("hub lists every story newest first; stories link each other; home and footer link the section", () => {
  const hub = newsHubPage();
  const stale = newsHubPage("2027-02-01");
  assert.match(strip(stale), /Older story: these dates have passed/);
  assert.doesNotMatch(stale.split('id="news-list-title"')[0], /indianapolis/, "a passed story never leads");
  const many = [...stories, { ...stories[0], slug: "a" }, { ...stories[0], slug: "b" }];
  assert.ok(!latestNews("2027-02-01", many).some((n) => /indianapolis/.test(n.path)), "a passed story leaves the home page");
  assert.ok(latestNews("2027-02-01", stories).every((n) => !/indianapolis/.test(n.path) || /older story/.test(n.html)));
  const order = stories.map((s) => hub.indexOf(`./${s.slug}.html`));
  assert.ok(order.every((at, i) => at > 0 && (i === 0 || at > order[i - 1])));
  for (const s of stories) assert.equal(moreStories(s, stories).length, Math.min(3, stories.length - 1));
  const home = read("site/index.html");
  assert.ok(home.includes('href="./news/"') && home.includes(`href="./${newsPath(stories[0])}"`));
  assert.ok(read("site/about.html").includes('href="./news/"'));
});
