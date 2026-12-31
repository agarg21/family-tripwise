// /flying-with-a-baby/<airline>.html (page lane, OWNER D88; plan docs/plan/scale-tracks-2026-12-29.md, template 3).
// One JSON record per airline in flying-with-a-baby/<airline>.json holds every rule with its source, the airline's own words and a read
// date; _us-rules.json holds the two federal pages every airline page shares. This file only lays them out: no rule is typed here.
import { readFileSync } from "node:fs";
import { siteHeader, siteFooter } from "./site-chrome.mjs";
import { withLinkPreview } from "./link-previews.mjs";
import { placeSitePageHero } from "./hero-photos.mjs";
import { milesContributor } from "./contributors.mjs";

export const BABY_AIRLINES = ["american", "delta", "southwest", "frontier", "alaska"];
export const babyAirlinePath = (slug) => `flying-with-a-baby/${slug}.html`;
// One guide beside the airline pages (OWNER D92): the car seat label, then the same airline records side by side.
export const CAR_SEAT_PATH = "flying-with-a-baby/car-seats-on-planes.html";
export const babyAirlineUrls = () => [CAR_SEAT_PATH, ...BABY_AIRLINES.map(babyAirlinePath)].map((p) => `https://familytripwise.com/${p}`);
const read = (file) => JSON.parse(readFileSync(new URL(file, import.meta.url), "utf8"));
const usRules = read("./flying-with-a-baby/_us-rules.json").facts;
export function babyAirlineRecord(slug) {
  const r = read(`./flying-with-a-baby/${slug}.json`);
  return { ...r, facts: [...r.facts, ...usRules] };
}
// The comparison table: one column per rule on a wide screen, one labelled line per rule on a phone.
const COMPARE = [["abroad", "Lap baby abroad"], ["gate", "Stroller to the gate"], ["youngest", "Youngest lap baby"], ["bag", "Bag for the baby"]];
const imageLock = read("../images/commons-images.lock.json");

const MONTHS = ["Jan", "Feb", "Mar", "Apr", "May", "Jun", "Jul", "Aug", "Sep", "Oct", "Nov", "Dec"];
const e = (v) => String(v ?? "").replaceAll("&", "&amp;").replaceAll("<", "&lt;").replaceAll(">", "&gt;").replaceAll('"', "&quot;").replaceAll("'", "&#39;");
const md = (iso) => `${MONTHS[Number(iso.slice(5, 7)) - 1]} ${Number(iso.slice(8))}`;
const mdy = (iso) => `${md(iso)}, ${iso.slice(0, 4)}`;

export function babyAirlinePage(slug) {
  const r = babyAirlineRecord(slug), path = babyAirlinePath(slug), url = `https://familytripwise.com/${path}`;
  const fact = (id) => { const f = r.facts.find((x) => x.id === id); if (!f) throw new Error(`${slug}: no fact ${id}`); return f; };
  // A source line names each page, and says so when the read behind it is older than the card's newest one: a saved copy, or an earlier read.
  const newest = (ids) => ids.map((id) => fact(id).read).sort().at(-1);
  const nb = (text) => e(text).replaceAll(" ", "&nbsp;");
  const sources = (ids) => {
    const last = newest(ids), seen = new Map();
    for (const f of ids.map(fact)) { const note = f.copy_undated ? "saved copy, no date" : f.copy && f.copy !== f.read ? `saved copy, ${mdy(f.copy)}` : f.read !== last ? `read ${md(f.read)}` : ""; seen.set(`${f.url} ${note}`, [f, note]); }
    return `${[...seen.values()].map(([f, note]) => `<a href="${e(f.url)}">${e(f.label)}</a>${note ? ` (${e(note).replace(/([A-Z][a-z]{2}) (\d+)/, "$1&nbsp;$2")})` : ""}`).join(", ")}. Read ${nb(mdy(last))}.`;
  };
  // Every fact of the airline's own that the page states; a page we could only link to (linked_only) is not one we read.
  const own = r.facts.filter((f) => !f.us && !f.linked_only);
  const lastRead = own.map((f) => f.read).sort().at(-1);
  const firstRead = own.map((f) => f.read).sort()[0];
  const copies = own.map((f) => f.copy).filter((c) => c && c !== lastRead).sort();
  const federal = [...new Map(r.cards.flatMap((c) => c.facts).map(fact).filter((f) => f.us).map((f) => [f.url, f])).values()];
  const point = (p) => (typeof p === "string" ? e(p) : Array.isArray(p) ? `<strong>${e(p[0])}</strong> ${e(p[1])}` : `${e(p.text)} <a href="${e(fact(p.link).url)}">${e(fact(p.link).label)}</a>.`).replace(/14 x 18 x 8 inches/g, '<span class="holiday-nowrap">14 x 18 x 8 inches</span>').replace(/\b\d+(?:-\d+)+\b(?![^<]*>)/g, '<span class="holiday-nowrap">$&</span>');
  const glance = r.glance.map(([term, strong, small, tone]) => `            <div><dt>${e(term)}</dt><dd><strong${tone === "watch" ? ' class="airline-not-free"' : ""}>${e(strong)}</strong><small>${e(small)}</small></dd></div>`).join("\n");
  const costRows = r.costs.map(([item, note, cost]) => `              <tr><th scope="row">${e(item)}${note ? `<small>${e(note)}</small>` : ""}</th><td class="holiday-cost">${e(cost)}</td></tr>`).join("\n");
  const card = (c) => `          <article class="holiday-card" id="${e(c.id)}">
            <h3>${e(c.title)}</h3>
            <p class="holiday-figure holiday-figure-text">${e(c.answer)}</p>
            <ul>
${c.points.map((p) => `              <li>${point(p)}</li>`).join("\n")}
            </ul>
${c.id === "car-seat" ? `            <p><a href="./car-seats-on-planes.html">Check your car seat's label and size</a></p>
` : ""}${c.words ? `            <p class="airline-words"><span>${e(r.short)}'s words:</span> &ldquo;${e(fact(c.words).quote)}&rdquo;</p>
` : ""}            <p class="holiday-source">Source: ${sources(c.facts)}</p>
          </article>`;
  const others = BABY_AIRLINES.map((s) => [s, s === slug ? r : babyAirlineRecord(s)]);
  const compareRows = others.map(([s, x]) => `              <tr${s === slug ? ' class="airline-here"' : ""}><th scope="row">${s === slug ? e(x.short) : `<a href="./${s}.html">${e(x.short)}</a>`}<small>Boarding: ${e(x.compare.board)}</small></th>${COMPARE.map(([key, head]) => `<td data-label="${e(head)}">${e(x.compare[key]).replace(/(\d+) days/g, "$1&nbsp;days")}</td>`).join("")}</tr>`).join("\n");
  const body = `    <main id="main" class="holiday-page brand-hero-beside">
      <section class="page-hero">
        <div class="container">
          <div class="brand-hero-grid">
          <div>
          <p class="eyebrow">${e(r.airline)} · Flying with a baby</p>
          <h1>${e(r.h1).replace(/(\d+)-(\w+)/g, '<span class="holiday-nowrap">$1-$2</span>')}</h1>
          <p>${e(r.lead)}</p>
          <p class="contributor-credit">By <a href="../${milesContributor.path}">${milesContributor.name}</a> (AI) · <a href="#how-we-check">checked&nbsp;${nb(mdy(lastRead))}</a>${r.byline_note ? ` ${e(r.byline_note)}` : ""}</p>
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
        <p class="holiday-note">Sources: ${sources(r.costs_facts)}</p>
      </section>
      <section class="container page-section" aria-labelledby="rules-title">
        <h2 id="rules-title">${e(r.short)}'s baby rules, one by one</h2>
        <div class="holiday-cards">
${r.cards.map(card).join("\n")}
          <article class="holiday-card airline-ask" id="ask">
            <h3>Ask ${e(r.short)} before you go</h3>
            <p class="holiday-figure holiday-figure-text">Not answered on the pages we read</p>
            <ul>
${r.ask.map((x) => `              <li>${e(x)}</li>`).join("\n")}
            </ul>
          </article>
        </div>
      </section>
      <section class="container page-section" aria-labelledby="plan-title">
        <h2 id="plan-title">Your ${e(r.short)} checklist</h2>
        <ol class="airline-steps">
${r.steps.map(([when, text]) => `          <li><strong>${e(when)}:</strong> ${point(text)}</li>`).join("\n")}
        </ol>
      </section>
      <section class="container page-section" aria-labelledby="compare-title">
        <h2 id="compare-title">How ${e(r.short)} compares</h2>
        <div class="holiday-table-wrap">
          <table class="holiday-table airline-compare">
            <caption>None of the ${["", "", "two", "three", "four", "five"][others.length]} makes you buy a seat for a lap baby under 2 on a US flight. Minimum ages and paperwork differ.${BABY_AIRLINES.includes("united") ? "" : " United is not covered yet."}</caption>
            <thead><tr><th scope="col">Airline</th>${COMPARE.map(([, head]) => `<th scope="col">${e(head)}</th>`).join("")}</tr></thead>
            <tbody>
${compareRows}
            </tbody>
          </table>
        </div>${r.compare_note ? `
        <p class="holiday-note">${e(r.compare_note)}</p>` : ""}
      </section>
      <section class="container trust-panel" id="how-we-check" aria-label="How we check">
        <p><strong>How we check:</strong> the airline's rules come from ${e(r.short)}'s own pages, read ${firstRead === lastRead ? "" : `${nb(md(firstRead))} to `}${nb(mdy(lastRead))}.${r.copies_note ? ` ${e(r.copies_note)}` : copies.length ? ` Some reached us as saved copies, the oldest from ${nb(mdy(copies[0]))}.` : ""}</p>
        <p>US rules and safety advice come from ${federal.map((f) => e(f.by)).join(", ").replace(/, ([^,]+)$/, " and $1")}. Words in quotation marks are the airline's; the rest is our summary. We have not flown for this page.</p>
        <p>Gate staff make the final call, and rules change, so open the linked page before you fly. Corrections: <a href="mailto:hello@familytripwise.com">hello@familytripwise.com</a>. <a href="../about.html">How we work</a>.</p>
      </section>
    </main>`;
  return babyDocument(r, path, url, body);
}

// The page around a body: head, chrome and the credited photo, the same for the airline pages and the car seat guide.
function babyDocument(r, path, url, body) {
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

export function carSeatRecord() {
  const r = read("./flying-with-a-baby/_car-seats-on-planes.json");
  return { ...r, facts: [...r.facts, ...usRules] };
}

export function carSeatPage() {
  const r = carSeatRecord(), path = CAR_SEAT_PATH, url = `https://familytripwise.com/${path}`;
  const fact = (id, facts = r.facts) => { const f = facts.find((x) => x.id === id); if (!f) throw new Error(`car seats: no fact ${id}`); return f; };
  const nb = (text) => e(text).replaceAll(" ", "&nbsp;");
  const links = (facts) => {
    const last = facts.map((f) => f.read).sort().at(-1), seen = new Map();
    for (const f of facts) { const note = f.copy_undated ? "saved copy, no date" : f.copy && f.copy !== f.read ? `saved copy, ${mdy(f.copy)}` : f.read !== last ? `read ${md(f.read)}` : ""; if (!seen.has(f.url)) seen.set(f.url, [f, note]); }
    return `${[...seen.values()].map(([f, note]) => `<a href="${e(f.url)}">${e(f.label)}</a>${note ? ` (${e(note).replace(/([A-Z][a-z]{2}) (\d+)/, "$1&nbsp;$2")})` : ""}`).join(", ")}. Read ${nb(mdy(last))}.`;
  };
  const lastRead = r.facts.map((f) => f.read).sort().at(-1);
  const glance = r.glance.map(([term, strong, small, tone]) => `            <div><dt>${e(term)}</dt><dd><strong${tone === "watch" ? ' class="airline-not-free"' : ""}>${e(strong)}</strong><small>${e(small)}</small></dd></div>`).join("\n");
  const card = (c) => `          <article class="holiday-card" id="${e(c.id)}">
            <h3>${e(c.title)}</h3>
            <p class="holiday-figure holiday-figure-text">${e(c.answer)}</p>
            <ul>
${c.points.map((p) => `              <li>${e(p)}</li>`).join("\n")}
            </ul>
${c.words ? `            <p class="airline-words"><span>The FAA's words:</span> &ldquo;${e(fact(c.words).quote).replace(/\bCRS\b/, "CRS [car seat]")}&rdquo;</p>
` : ""}            <p class="holiday-source">Source: ${links(c.facts.map((id) => fact(id)))}</p>
          </article>`;
  const COLS = [["seat", "To use it on board"], ["where", "Where it can go"], ["booster", "Booster seat"], ["check", "Free to check"]];
  const rows = r.airlines.map((x) => { const a = babyAirlineRecord(x.slug); return `              <tr><th scope="row"><a href="./${x.slug}.html#car-seat">${e(a.short)}</a></th>${x.unread ? `<td data-label="On board" colspan="3"><span>${e(x.unread)} <a href="${e(fact(x.link, a.facts).url)}">${e(fact(x.link, a.facts).label)}</a>.</span></td>` : ""}${COLS.filter(([key]) => x[key]).map(([key, head]) => `<td data-label="${e(head)}">${e(x[key])}</td>`).join("")}</tr>`; }).join("\n");
  const airlineSources = r.airlines.map((x) => { const a = babyAirlineRecord(x.slug); return `              <li><strong>${e(a.short)}:</strong> ${links(x.facts.map((id) => fact(id, a.facts)))}</li>`; }).join("\n");
  const body = `    <main id="main" class="holiday-page brand-hero-beside car-seat-guide">
      <section class="page-hero">
        <div class="container">
          <div class="brand-hero-grid">
          <div>
          <p class="eyebrow">Flying with a baby or toddler</p>
          <h1>${e(r.h1)}</h1>
          <p>${e(r.lead)}</p>
          <p class="contributor-credit">By <a href="../${milesContributor.path}">${milesContributor.name}</a> (AI) · <a href="#how-we-check">checked&nbsp;${nb(mdy(lastRead))}</a> against FAA and airline pages</p>
          </div>
          <!--airline-hero-photo-->
          </div>
        </div>
      </section>
      <section id="holiday-answer" class="container answer-box airline-box" aria-label="The short answer">
        <div class="holiday-answer-figure car-seat-label"><span>The label should say</span><p>&ldquo;${e(fact(r.label_words).quote)}&rdquo;</p><small>${e(r.label_small)}</small></div>
        <div class="holiday-dates"><dl>
${glance}
        </dl></div>
        <div class="airline-watch">
          <p class="airline-watch-head">Good to know</p>
          <ul>
${r.bullets.map(([head, text]) => `            <li><strong>${e(head)}</strong> ${e(text)}</li>`).join("\n")}
          </ul>
        </div>
      </section>
      <section class="container page-section" aria-labelledby="airlines-title">
        <h2 id="airlines-title">Car seat rules, airline by airline</h2>
        <div class="holiday-table-wrap">
          <table class="holiday-table airline-compare car-seat-airlines">
            <caption>${e(r.airlines_caption)}</caption>
            <thead><tr><th scope="col">Airline</th>${COLS.map(([, head]) => `<th scope="col">${e(head)}</th>`).join("")}</tr></thead>
            <tbody>
${rows}
            </tbody>
          </table>
        </div>
        <p class="holiday-note">${e(r.airlines_note)}</p>
        <details class="car-seat-sources"><summary>Sources for this table</summary>
          <ul>
${airlineSources}
          </ul>
        </details>
      </section>
      <section class="container page-section" aria-labelledby="rules-title">
        <h2 id="rules-title">US rules and FAA advice</h2>
        <div class="holiday-cards">
${r.cards.map(card).join("\n")}
        </div>
      </section>
      <section class="container page-section" aria-labelledby="plan-title">
        <h2 id="plan-title">Your car seat checklist</h2>
        <ol class="airline-steps">
${r.steps.map(([when, text]) => `          <li><strong>${e(when)}:</strong> ${e(text)}</li>`).join("\n")}
        </ol>
      </section>
      <section class="container trust-panel" id="how-we-check" aria-label="How we check">
        <p><strong>How we check:</strong> the US rules come from the FAA's own pages, its guide for airlines (AC 120-87C, from 2015, advice rather than law) and the federal rules (14 CFR 121.311). Airline rules come from each airline's pages, read ${nb("Dec 30")} to ${nb(mdy(lastRead))}, some as saved copies.</p>
        <p>We don't test car seats, recommend products or judge whether a seat is safe for your child. We have not flown for this page.</p>
        <p>The crew makes the final call, and rules change, so open the linked page before you fly. Corrections: <a href="mailto:hello@familytripwise.com">hello@familytripwise.com</a>. <a href="../about.html">How we work</a>.</p>
      </section>
    </main>`;
  return babyDocument(r, path, url, body);
}

export function writeBabyAirlinePages(writeSite) {
  writeSite(CAR_SEAT_PATH, carSeatPage());
  for (const slug of BABY_AIRLINES) writeSite(babyAirlinePath(slug), babyAirlinePage(slug));
}
