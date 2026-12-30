// /theme-parks/<park>-with-small-kids.html (page lane, OWNER D88; plan docs/plan/scale-tracks-2026-12-29.md, template 2).
// One JSON record per park in theme-parks/<park>.json holds every fact with its source, quote and read date; this file only lays it out.
// The height picker is radio buttons and CSS (site/theme-parks/height-picker.css): it works without JavaScript and by keyboard.
import { readFileSync } from "node:fs";
import { siteHeader, siteFooter } from "./site-chrome.mjs";
import { withLinkPreview } from "./link-previews.mjs";
import { placeSitePageHero } from "./hero-photos.mjs";
import { milesContributor } from "./contributors.mjs";
import { easternDate } from "./sitemap.mjs";

export const THEME_PARKS = ["disneyland"];
export const themeParkPath = (slug) => `theme-parks/${slug}-with-small-kids.html`;
export const themeParkUrls = () => THEME_PARKS.map((s) => `https://familytripwise.com/${themeParkPath(s)}`);
export const themeParkRecord = (slug) => JSON.parse(readFileSync(new URL(`./theme-parks/${slug}.json`, import.meta.url), "utf8"));
const imageLock = JSON.parse(readFileSync(new URL("../images/commons-images.lock.json", import.meta.url), "utf8"));

const MONTHS = ["Jan", "Feb", "Mar", "Apr", "May", "Jun", "Jul", "Aug", "Sep", "Oct", "Nov", "Dec"];
const e = (v) => String(v ?? "").replaceAll("&", "&amp;").replaceAll("<", "&lt;").replaceAll(">", "&gt;").replaceAll('"', "&quot;").replaceAll("'", "&#39;");
const md = (iso) => `${MONTHS[Number(iso.slice(5, 7)) - 1]} ${Number(iso.slice(8))}`;
const usd = (n) => `$${n.toLocaleString("en-US")}`;

/** What a child of `band` inches can ride, what is still too tall for them, and the next height that opens a ride. */
export function ridesAt(r, band) {
  const can = r.rides.filter((x) => x.min <= band), not = r.rides.filter((x) => x.min > band);
  const next = not.length ? Math.min(...not.map((x) => x.min)) : null;
  const any = r.parks.reduce((n, p) => n + r.any_height[p].length, 0);
  return { can, not, any, total: any + r.rides.length, count: any + can.length, next, opens: not.filter((x) => x.min === next) };
}
/** "Under 32 in", "38-39 in", "48 in and up": the band runs to the next height rule. */
export function bandLabel(r, i) {
  const [a, b] = [r.bands[i], r.bands[i + 1]];
  if (i === 0) return `Under ${b} in`;
  if (!b) return `${a} in +`;
  return b - a === 1 ? `${a} in` : `${a}-${b - 1} in`;
}
export const ticketTotal = (t, [adults, kids]) => adults * t.adult + kids * t.child;

export function themeParkPage(slug, today = easternDate()) {
  const r = themeParkRecord(slug), path = themeParkPath(slug), url = `https://familytripwise.com/${path}`;
  const fact = (id) => { const f = r.facts.find((x) => x.id === id); if (!f) throw new Error(`${slug}: no fact ${id}`); return f; };
  const sources = (ids) => ids.map((id) => { const f = fact(id); return `<a href="${e(f.url)}">${e(new URL(f.url).pathname.split("/").filter(Boolean).at(-1).replace(/\.html$/, "").replaceAll("-", " "))}</a>`; }).join(", ");
  const lastRead = r.facts.map((f) => f.read).sort().at(-1);
  const list = (rides) => r.parks.map((p) => { const xs = rides.filter((x) => x.park === p); return xs.length ? `              <p class="height-park"><strong>${e(p)}:</strong> ${xs.map((x) => `<span>${e(x.name)}</span>`).join(", ")}</p>` : ""; }).filter(Boolean).join("\n");
  const radios = r.bands.map((b, i) => `            <input type="radio" name="height" id="h${b}"${b === r.default_band ? " checked" : ""}><label for="h${b}">${e(bandLabel(r, i).replace(/ in\b/, "").replace(" +", "+"))}</label>`).join("\n");
  const panels = r.bands.map((b, i) => {
    const x = ridesAt(r, b);
    return `            <div class="height-panel" id="rides-h${b}">
              <p class="holiday-answer-figure"><span>At ${e(bandLabel(r, i).replace(/^U/, "u").replace(" +", " and up"))}</span><strong>${x.count} of ${x.total} rides</strong><small>${x.any} have no height rule${x.can.length ? `, plus ${x.can.length} that do` : ""}. ${x.next ? `At ${x.next} in, ${x.opens.length} more open${x.opens.length === 1 ? "s" : ""}.` : "That's every ride."}</small></p>
${x.can.length ? `              <p class="height-head">Tall enough for</p>
${list([...x.can].reverse())}
` : ""}${x.next ? `              <p class="height-head">Next, at ${x.next} in</p>
${list(x.opens)}
` : ""}            </div>`;
  }).join("\n");
  const heights = [...new Set(r.rides.map((x) => x.min))];
  const heightRows = heights.map((h) => `              <tr><th scope="row" class="holiday-nowrap">${h} in</th><td>${r.parks.map((p) => { const xs = r.rides.filter((x) => x.min === h && x.park === p); return xs.length ? `<span class="holiday-plan-step"><strong>${e(p)}:</strong> ${xs.map((x) => `${e(x.name)}${x.note ? ` <small>(${e(x.note)})</small>` : ""}`).join(", ")}</span>` : ""; }).join("")}</td></tr>`).join("\n");
  const anyCards = r.parks.map((p) => `          <article class="holiday-card">
            <h3>${e(p)}: ${r.any_height[p].length} rides</h3>
            <p>${r.any_height[p].map(e).join(", ")}.</p>
          </article>`).join("\n");
  const t = r.tickets;
  const ticketRows = t.rows.map(([who, n]) => `              <tr><th scope="row">${e(who)}<small>${n[0]} at ${usd(t.adult)}, ${n[1]} at ${usd(t.child)}${n[1] < 2 ? ", 1 free" : ""}</small></th><td class="holiday-cost">${usd(ticketTotal(t, n))}</td></tr>`).join("\n");
  const strollerRows = r.stroller.rows.map(([a, b]) => `              <tr><th scope="row">${e(a)}</th><td>${e(b)}</td></tr>`).join("\n");
  const notes = (r.dated_notes ?? []).filter((x) => (!x.from || today >= x.from) && (!x.until || today <= x.until));
  const body = `    <main id="main" class="holiday-page brand-hero-beside">
      <section class="page-hero">
        <div class="container">
          <div class="brand-hero-grid">
          <div>
          <p class="eyebrow">${e(r.place)} · Theme park</p>
          <h1>${e(r.h1)}</h1>
          <p>${e(r.lead)}</p>
          <p class="contributor-credit">By <a href="../${milesContributor.path}">${milesContributor.name}</a> (AI) · <a href="#how-we-check">checked&nbsp;${e(md(lastRead)).replaceAll(" ", "&nbsp;")}</a></p>
          </div>
          <!--park-hero-photo-->
          </div>
        </div>
      </section>
      <section id="holiday-answer" class="container answer-box height-box" aria-label="What your child can ride">
        <fieldset class="height-picker">
          <legend>How tall is your child, in inches?</legend>
${radios}
          <div class="height-panels">
${panels}
          </div>
        </fieldset>
        <ul>
${r.bullets.map((b) => `          <li>${b}</li>`).join("\n")}
        </ul>
      </section>
      <section class="container page-section" aria-labelledby="heights-title">
        <h2 id="heights-title">Every ride with a height rule</h2>
        <div class="holiday-table-wrap">
          <table class="holiday-table">
            <caption>Minimum height at both parks, in inches.</caption>
            <thead><tr><th scope="col">Height</th><th scope="col" class="height-left">Rides</th></tr></thead>
            <tbody>
${heightRows}
            </tbody>
          </table>
        </div>
        <p class="holiday-note">${e(r.also)} Source: ${sources(["heights"])} (read ${e(md(fact("heights").read))}).</p>
      </section>
      <section class="container page-section" aria-labelledby="any-title">
        <h2 id="any-title">Rides with no height rule</h2>
        <div class="holiday-cards">
${anyCards}
        </div>
        <p class="holiday-note">Sources: ${sources(["any-dl", "any-ca", "mansion"])} (read ${e(md(fact("any-dl").read))}).</p>
${notes.map((x) => `        <p>${x.text}</p>`).join("\n")}
      </section>
      <section class="container page-section" aria-labelledby="stroller-title">
        <h2 id="stroller-title">Strollers: rent or bring?</h2>
        <div class="holiday-table-wrap">
          <table class="holiday-table">
            <caption>Posted rental price and rules for your own stroller.</caption>
            <thead><tr><th scope="col">Option</th><th scope="col" class="height-left">Cost or rule</th></tr></thead>
            <tbody>
${strollerRows}
            </tbody>
          </table>
        </div>
        <ul class="holiday-picks">
${r.stroller.notes.map((n) => `          <li>${e(n)}</li>`).join("\n")}
        </ul>
        <p class="holiday-note">Sources: ${sources(r.stroller.facts)} (read ${e(md(fact(r.stroller.facts[0]).read))}).</p>
      </section>
      <section class="container page-section" aria-labelledby="ticket-title">
        <h2 id="ticket-title">When does a child need a ticket?</h2>
        <p>From their third birthday. For a ${e(t.what)} ticket, that birthday adds ${usd(t.child)}:</p>
        <div class="holiday-table-wrap">
          <table class="holiday-table">
            <caption>${e(t.what.replace(/^./, (c) => c.toUpperCase()))}. Our sum of Disney's posted prices.</caption>
            <thead><tr><th scope="col">Family</th><th scope="col">Tickets</th></tr></thead>
            <tbody>
${ticketRows}
            </tbody>
          </table>
        </div>
        <p class="holiday-note">${e(t.note)} Sources: ${sources([...t.facts, "under-3"])} (read ${e(md(fact(t.facts[0]).read))}).</p>
      </section>
      <section class="container page-section" aria-labelledby="tips-title">
        <h2 id="tips-title">Three things that save the day</h2>
        <div class="holiday-cards">
${r.tips.map(([h, text]) => `          <article class="holiday-card">
            <h3>${e(h)}</h3>
            <p>${e(text)}</p>
          </article>`).join("\n")}
        </div>
        <p class="holiday-note">Sources: ${sources(r.tips_facts)} (read ${e(md(fact(r.tips_facts[0]).read))}).</p>
      </section>
      <section class="container page-section" aria-labelledby="more-title">
        <h2 id="more-title">Plan the rest of the trip</h2>
        <p>${r.links.map(([href, text]) => `<a href="${e(href)}">${e(text)}</a>`).join(" · ")}</p>
      </section>
      <section class="container trust-panel" id="how-we-check" aria-label="How we check">
        <p><strong>How we check:</strong> heights, prices and ages come from ${e(r.resort)}'s own pages (last read ${e(md(lastRead))}, ${lastRead.slice(0, 4)}). We have not visited for this page. ${e(r.resort)} can change a rule at any time, so check its page before you go.</p>
        <p>Corrections: <a href="mailto:hello@familytripwise.com">hello@familytripwise.com</a>. <a href="../about.html">How we work</a>.</p>
      </section>
    </main>`;
  const html = `<!doctype html>
<html lang="en">
  <head>
    <meta charset="utf-8">
    <meta name="viewport" content="width=device-width, initial-scale=1">
    <title>${e(r.title)}</title>
    <meta name="description" content="${e(r.description)}">
    <link rel="canonical" href="${url}">
    <link rel="stylesheet" href="../styles.css">
    <link rel="stylesheet" href="./height-picker.css">
  </head>
  <body>
    ${siteHeader("../", path)}
${body}
    ${siteFooter("../", path)}
  </body>
</html>
`;
  const img = imageLock[r.hero.slug];
  const publicDomain = /^(CC0|Public domain)/i.test(img.license);
  const photo = (loading) => `<img src="../${e(img.path)}"${r.hero.position ? ` style="object-position:${e(r.hero.position)}"` : ""} alt="${e(r.hero.alt)}" width="${img.width}" height="${img.height}" loading="${loading}"${loading === "eager" ? ' fetchpriority="high"' : ""} decoding="async">
          <figcaption>${e(r.hero.caption)} Photo: ${e(img.artist)} via <a href="${e(img.source_page)}">Wikimedia Commons</a>, ${publicDomain ? e(img.license) : `<a href="${e(img.license_url)}">${e(img.license)}</a>`}. Resized and cropped.</figcaption>`;
  // As on the free museum day pages: beside the h1 from 1024px, a banner under the answer box below that.
  return withLinkPreview(placeSitePageHero(html, path, photo("lazy")), path).replace("<!--park-hero-photo-->", () => `<figure class="licensed-photo brand-hero-photo">
          ${photo("eager")}
          </figure>`);
}

export function writeThemeParkPages(writeSite, today = easternDate()) {
  for (const slug of THEME_PARKS) writeSite(themeParkPath(slug), themeParkPage(slug, today));
}
