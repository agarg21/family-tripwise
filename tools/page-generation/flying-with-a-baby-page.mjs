// /flying-with-a-baby/<airline>.html (page lane, OWNER D88; plan docs/plan/scale-tracks-2026-12-29.md, template 3).
// One JSON record per airline in flying-with-a-baby/<airline>.json holds every rule with its source, the airline's own words and a read
// date; _us-rules.json holds the two federal pages every airline page shares. This file only lays them out: no rule is typed here.
import { readFileSync } from "node:fs";
import { siteHeader, siteFooter } from "./site-chrome.mjs";
import { withLinkPreview } from "./link-previews.mjs";
import { placeSitePageHero } from "./hero-photos.mjs";
import { milesContributor } from "./contributors.mjs";

export const BABY_AIRLINES = ["american", "delta", "southwest", "frontier"];
export const babyAirlinePath = (slug) => `flying-with-a-baby/${slug}.html`;
export const babyAirlineUrls = () => BABY_AIRLINES.map((s) => `https://familytripwise.com/${babyAirlinePath(s)}`);
const read = (file) => JSON.parse(readFileSync(new URL(file, import.meta.url), "utf8"));
const usRules = read("./flying-with-a-baby/_us-rules.json").facts;
export function babyAirlineRecord(slug) {
  const r = read(`./flying-with-a-baby/${slug}.json`);
  return { ...r, facts: [...r.facts, ...usRules] };
}
const imageLock = read("../images/commons-images.lock.json");

const MONTHS = ["Jan", "Feb", "Mar", "Apr", "May", "Jun", "Jul", "Aug", "Sep", "Oct", "Nov", "Dec"];
const e = (v) => String(v ?? "").replaceAll("&", "&amp;").replaceAll("<", "&lt;").replaceAll(">", "&gt;").replaceAll('"', "&quot;").replaceAll("'", "&#39;");
const md = (iso) => `${MONTHS[Number(iso.slice(5, 7)) - 1]} ${Number(iso.slice(8))}`;
const mdy = (iso) => `${md(iso)}, ${iso.slice(0, 4)}`;

export function babyAirlinePage(slug) {
  const r = babyAirlineRecord(slug), path = babyAirlinePath(slug), url = `https://familytripwise.com/${path}`;
  const fact = (id) => { const f = r.facts.find((x) => x.id === id); if (!f) throw new Error(`${slug}: no fact ${id}`); return f; };
  // A source line names the page and, when the reader served a saved copy, that copy's own date.
  const sources = (ids) => [...new Map(ids.map((id) => [fact(id).url, fact(id)])).values()].map((f) => `<a href="${e(f.url)}">${e(f.label)}</a>${f.copy && f.copy !== f.read ? ` (copy from ${e(md(f.copy))})` : ""}`).join(", ");
  // The oldest read behind a line, so a partial re-read never makes the rest look fresher than it is.
  const readOn = (ids) => ids.map((id) => fact(id).read).sort()[0];
  const own = r.facts.filter((f) => !f.us);
  const lastRead = own.map((f) => f.read).sort()[0];
  const copies = own.map((f) => f.copy).filter(Boolean).sort();
  const glance = r.glance.map(([term, strong, small]) => `            <div><dt>${e(term)}</dt><dd><strong>${e(strong)}</strong><small>${e(small)}</small></dd></div>`).join("\n");
  const costRows = r.costs.map(([item, note, cost]) => `              <tr><th scope="row">${e(item)}${note ? `<small>${e(note)}</small>` : ""}</th><td class="holiday-cost">${e(cost)}</td></tr>`).join("\n");
  const card = (c) => `          <article class="holiday-card" id="${e(c.id)}">
            <h3>${e(c.title)}</h3>
            <p class="holiday-figure holiday-figure-text">${e(c.answer)}</p>
            <ul>
${c.points.map((p) => `              <li>${e(p)}</li>`).join("\n")}
            </ul>
${c.words ? `            <p class="airline-words"><span>${e(r.short)}'s words:</span> &ldquo;${e(fact(c.words).quote)}&rdquo;</p>
` : ""}            <p class="holiday-source">Source: ${sources(c.facts)}. Read ${e(mdy(readOn(c.facts)))}.</p>
          </article>`;
  const others = BABY_AIRLINES.map((s) => [s, s === slug ? r : babyAirlineRecord(s)]);
  const compareRows = others.map(([s, x]) => `              <tr${s === slug ? ' class="airline-here"' : ""}><th scope="row">${s === slug ? e(x.short) : `<a href="./${s}.html">${e(x.short)}</a>`}<small>${e(x.compare.board)}</small></th><td>${e(x.compare.youngest)}</td><td>${e(x.compare.bag)}</td></tr>`).join("\n");
  const body = `    <main id="main" class="holiday-page brand-hero-beside">
      <section class="page-hero">
        <div class="container">
          <div class="brand-hero-grid">
          <div>
          <p class="eyebrow">${e(r.airline)} · Flying with a baby</p>
          <h1>${e(r.h1).replace(/(\d)-(\w+)/g, '<span class="holiday-nowrap">$1-$2</span>')}</h1>
          <p>${e(r.lead)}</p>
          <p class="contributor-credit">By <a href="../${milesContributor.path}">${milesContributor.name}</a> (AI) · <a href="#how-we-check">checked&nbsp;${e(mdy(lastRead)).replaceAll(" ", "&nbsp;")}</a></p>
          </div>
          <!--airline-hero-photo-->
          </div>
        </div>
      </section>
      <section id="holiday-answer" class="container answer-box airline-box" aria-label="The short answer">
        <p class="holiday-answer-figure"><span>${e(r.headline.label)}</span><strong>${e(r.headline.strong)}</strong><small>${e(r.headline.small)}</small></p>
        <div class="holiday-dates"><dl>
${glance}
        </dl></div>
        <div class="airline-watch">
          <p class="airline-watch-head">Easy to miss</p>
          <ul>
${r.bullets.map(([head, text]) => `            <li><strong>${e(head)}</strong> ${e(text)}</li>`).join("\n")}
          </ul>
        </div>
      </section>
      <section class="container page-section" aria-labelledby="cost-title">
        <h2 id="cost-title">What a baby costs on ${e(r.short)}</h2>
        <div class="holiday-table-wrap">
          <table class="holiday-table airline-costs">
            <caption>${e(r.costs_caption)}</caption>
            <thead><tr><th scope="col">For the baby</th><th scope="col">Cost</th></tr></thead>
            <tbody>
${costRows}
            </tbody>
          </table>
        </div>
        <p class="holiday-note">Sources: ${sources(r.costs_facts)}. Read ${e(mdy(readOn(r.costs_facts)))}.</p>
      </section>
      <section class="container page-section" aria-labelledby="rules-title">
        <h2 id="rules-title">${e(r.short)}'s baby rules, one by one</h2>
        <div class="holiday-cards">
${r.cards.map(card).join("\n")}
          <article class="holiday-card airline-ask" id="ask">
            <h3>Ask ${e(r.short)} before you go</h3>
            <p class="holiday-figure holiday-figure-text">Not clear on its pages</p>
            <ul>
${r.ask.map((x) => `              <li>${e(x)}</li>`).join("\n")}
            </ul>
          </article>
        </div>
      </section>
      <section class="container page-section" aria-labelledby="plan-title">
        <h2 id="plan-title">Your ${e(r.short)} checklist</h2>
        <ol class="airline-steps">
${r.steps.map(([when, text]) => `          <li><strong>${e(when)}:</strong> ${e(text)}</li>`).join("\n")}
        </ol>
      </section>
      <section class="container page-section" aria-labelledby="compare-title">
        <h2 id="compare-title">How ${e(r.short)} compares</h2>
        <div class="holiday-table-wrap">
          <table class="holiday-table airline-compare">
            <caption>Under-2s on a lap fly free inside the US on all ${["", "", "two", "three", "four", "five"][others.length]}. These rules differ.</caption>
            <thead><tr><th scope="col">Airline, and when you board</th><th scope="col">Youngest lap baby</th><th scope="col">Bag for the baby</th></tr></thead>
            <tbody>
${compareRows}
            </tbody>
          </table>
        </div>
      </section>
      <section class="container trust-panel" id="how-we-check" aria-label="How we check">
        <p><strong>How we check:</strong> every rule comes from ${e(r.short)}'s own pages, read ${e(mdy(lastRead))}.${copies.length ? ` Some reached us as saved copies, the oldest from ${e(mdy(copies[0]))}.` : ""} Words in quotation marks are the airline's; the rest is our summary. We have not flown for this page.</p>
        <p>Gate staff make the final call, and rules change, so open the linked page before you fly. Corrections: <a href="mailto:hello@familytripwise.com">hello@familytripwise.com</a>. <a href="../about.html">How we work</a>.</p>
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
    <link rel="stylesheet" href="./airline.css">
  </head>
  <body>
    ${siteHeader("../", path)}
${body}
    ${siteFooter("../", path)}
  </body>
</html>
`;
  const img = imageLock[r.hero.slug];
  const photo = (loading) => `<img src="../${e(img.path)}"${r.hero.position ? ` style="object-position:${e(r.hero.position)}"` : ""} alt="${e(r.hero.alt)}" width="${img.width}" height="${img.height}" loading="${loading}"${loading === "eager" ? ' fetchpriority="high"' : ""} decoding="async">
          <figcaption>${e(r.hero.caption)} Photo: ${e(img.artist)} via <a href="${e(img.source_page)}">Wikimedia Commons</a>, <a class="holiday-nowrap" href="${e(img.license_url)}">${e(img.license)}</a>. Resized and cropped.</figcaption>`;
  // As on the theme park pages: beside the h1 from 1024px, a banner under the answer box below that.
  return withLinkPreview(placeSitePageHero(html, path, photo("lazy")), path).replace("<!--airline-hero-photo-->", () => `<figure class="licensed-photo brand-hero-photo">
          ${photo("eager")}
          </figure>`);
}

export function writeBabyAirlinePages(writeSite) {
  for (const slug of BABY_AIRLINES) writeSite(babyAirlinePath(slug), babyAirlinePage(slug));
}
