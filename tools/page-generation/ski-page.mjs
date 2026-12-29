// /ski/skiing-near-<city>-with-kids.html (holiday calendar row 12, owner 2026-11-09; spec docs/plan/ski-near-cities.md).
// One validated data file (ski-near-cities.json). Every dollar figure hides once its read is older than
// 30 days (America/New_York), so a stale price never shows as current; tools/this-week.mjs re-renders daily.
import { readFileSync } from "node:fs";
import { contributorCredit } from "./contributors.mjs";
import { siteHeader, siteEnd, addHolidayLink } from "./site-chrome.mjs";
import { easternDate } from "./sitemap.mjs";
import { withLinkPreview } from "./link-previews.mjs";
import { capMeta, fitMeta } from "./meta-description.mjs";
import { placeSitePageHero } from "./hero-photos.mjs";

export const skiData = () => JSON.parse(readFileSync(new URL("./ski-near-cities.json", import.meta.url), "utf8"));
// Snow tubing near <city> (owner D54, 2026-11-25): same template and freshness rules, its own data file and words.
export const tubingData = () => JSON.parse(readFileSync(new URL("./tubing-near-cities.json", import.meta.url), "utf8"));
export const skiPath = (slug, kind = "ski") => kind === "tubing" ? `ski/snow-tubing-near-${slug}-with-kids.html` : `ski/skiing-near-${slug}-with-kids.html`;
export const skiUrls = () => [
  ...Object.keys(skiData().cities).map((s) => `https://familytripwise.com/${skiPath(s)}`),
  ...Object.keys(tubingData().cities).map((s) => `https://familytripwise.com/${skiPath(s, "tubing")}`)
];
const WORDS = {
  ski: { eyebrow: "Skiing with kids", h1: (p, n, fresh) => `Skiing Near ${p} With Kids: ${n}&nbsp;Hills, Kids' Ages${fresh ? " and Lift Ticket Prices" : " and Free-Ticket Rules"}`, compare: "hills", col1: "Hill", col2: "For kids", each: "each hill's", picksNote: "Our picks from the hills' published details, not from a visit. We don't report snow conditions here; check each hill's snow report before you go.", cards: "Hill by hill", trust: "prices and rules come from each hill's and pass's own pages, read on the date shown. We haven't skied these hills; snow, crowds and safety aren't covered." },
  tubing: { note: "Good to know", eyebrow: "Snow tubing with kids", h1: (p, n, fresh) => `Snow Tubing Near ${p} With Kids: ${n}&nbsp;Parks${fresh ? ", Height Rules and Prices" : " and Height Rules"}`, compare: "parks", col1: "Park", col2: "Height rule for kids", each: "each park's", picksNote: "Our picks from the parks' published rules, not from a visit. Opening days depend on snow; check each park's page before you go.", cards: "Park by park", trust: "prices and rules come from each park's own page, read on the date shown. We haven't tubed at these parks; snow, crowds and safety aren't covered." }
};
const imageLock = JSON.parse(readFileSync(new URL("../images/commons-images.lock.json", import.meta.url), "utf8"));
const MAX_PRICE_AGE_DAYS = 30;
// A hill's open-or-closed line (hill.status) shows for a week after its read. For a hill with a `feed` slug, a
// newer code read in resort-status.json replaces the hand-read one, so it follows the hill day by day.
const MAX_STATUS_AGE_DAYS = 7;
const codeReads = () => JSON.parse(readFileSync(new URL("./resort-status.json", import.meta.url), "utf8")).resorts;
const ISO = /^\d{4}-\d{2}-\d{2}$/;
const MONTHS = ["Jan", "Feb", "Mar", "Apr", "May", "Jun", "Jul", "Aug", "Sep", "Oct", "Nov", "Dec"];
const e = (v) => String(v ?? "").replaceAll("&", "&amp;").replaceAll("<", "&lt;").replaceAll(">", "&gt;").replaceAll('"', "&quot;").replaceAll("'", "&#39;");
const short = (iso) => { const [, m, d] = iso.split("-").map(Number); return `${MONTHS[m - 1]} ${d}`; };
const ageDays = (from, to) => (Date.parse(`${to}T00:00:00Z`) - Date.parse(`${from}T00:00:00Z`)) / 86400000;
export const pricesFresh = (city, today = easternDate()) => ageDays(city.observed_on, today) <= MAX_PRICE_AGE_DAYS;
export function hillStatus(h, today, reads = codeReads()) {
  const s = h.status;
  if (!s) return null;
  let out = { open: s.open, read: s.read, by: s.by, note: s.note, projected: s.projected && s.projected > today ? s.projected : null, alert: inSeason(s.alert, today) ? s.alert.text : null, ...(s.word ? { word: s.word } : {}), ...(s.closed ? { closed: true } : {}), ...(s.projected_by ? { forecaster: s.projected_by } : {}) };
  const r = s.feed ? reads[s.feed] : null;
  const count = r && [["lifts", "lifts"], ["trails", "runs"]].find(([k]) => Array.isArray(r[k]) && r[k][1] > 0);
  if (count && r.read_et.date > s.read && r.read_et.date <= today) {
    const [k, word] = count;
    // The shown count decides: a hill with 0 lifts turning is not open, even if its report lists a trail (Wilmot, Dec 23: 0 of 12 lifts, 1 of 26 trails).
    const open = r[k][0] > 0;
    out = { open, read: r.read_et.date, note: `${r[k][0]} of ${r[k][1]} ${word} open`, projected: open ? null : out.projected, alert: out.alert, ...(out.forecaster ? { forecaster: out.forecaster } : {}), ...((s.open || s.closed) && !open ? { closed: true } : {}) };
  }
  // Once the expected day arrives and nothing newer says it opened, say it was expected, never a bare "not open".
  if (!out.open && !out.closed && s.projected && s.projected <= today) out.overdue = s.projected;
  const age = ageDays(out.read, today);
  return age >= 0 && age <= MAX_STATUS_AGE_DAYS ? out : null;
}
// A hill that had opened and now reads 0 is closed for now, never "not open yet".
const statusWord = (s) => s.word ?? (s.open ? "Open" : s.closed ? "Closed" : "Not open yet");
// The holiday-week version of a price line shows through its `until` day, then the everyday one returns.
const inSeason = (x, today) => Boolean(x && today <= x.until && (!x.from || today >= x.from));
const hasPrice = (s) => /\$\d/.test(String(s ?? ""));

// Search title, at most 60 characters (QUEUE R1 step 2). It names prices only while the page shows them
// (pricesFresh); after that it falls back to the kid passes the page always lists.
export const tubingTitle = (city, n, fresh) => `Snow Tubing Near ${city.short} With Kids: ${n} Parks, ${fresh ? "Heights, Prices" : "Height Rules"}`;
export const skiTitle = (city, n, fresh) => {
  const head = `Skiing Near ${city.short} With Kids: ${n} Hills, `;
  const options = fresh ? ["Ages, Lift Ticket Prices", "Ages, Ticket Prices", "Ages, Prices"] : ["Ages and Kid Passes", "Ages, Kid Passes"];
  return options.map((tail) => head + tail).find((t) => t.length <= 60) ?? head + options.at(-1);
};

export function validateSkiCity(city) {
  const errors = [];
  if (city.description && (/\$\d/.test(city.description) || [...city.description].length > 155)) errors.push("description: no prices, at most 155 characters");
  if (!ISO.test(city.observed_on ?? "")) errors.push("bad observed_on");
  for (const key of ["place", "short", "party", "subhead", "hero_slug", "hero_alt", "hero_place"]) if (!city[key]) errors.push(`missing ${key}`);
  if (city.hero_slug && !imageLock[city.hero_slug]) errors.push(`hero ${city.hero_slug} not self-hosted`);
  const ids = new Set();
  for (const h of city.hills) {
    if (ids.has(h.id)) errors.push(`${h.id}: duplicate`);
    ids.add(h.id);
    for (const key of ["id", "name", "where", "getting_there", "price_note", "table_price"]) if (!h[key]) errors.push(`${h.id}: missing ${key}`);
    if (!h.kids?.length) errors.push(`${h.id}: kid lines`);
    if (!Array.isArray(h.price_rows)) errors.push(`${h.id}: price_rows (use [] when none are posted)`);
    if (!h.sources?.length) errors.push(`${h.id}: sources`);
    // A "status" source (open or closed, hours; never a price) may be read after observed_on, which dates the prices.
    for (const s of h.sources ?? []) if (s.read && (!ISO.test(s.read) || (s.read > city.observed_on && s.status !== true))) errors.push(`${h.id}: source read`);
    for (const s of h.sources ?? []) if (!/^https:\/\//.test(s.url ?? "") || !s.label) errors.push(`${h.id}: source`);
    // Dollar text may live only in price_rows, table_price and price_note, which all hide when stale.
    for (const key of ["name", "where", "getting_there"]) if (hasPrice(h[key])) errors.push(`${h.id}: ${key} holds a price`);
    for (const k of h.kids) if (hasPrice(k)) errors.push(`${h.id}: kid line holds a price`);
    for (const row of h.price_rows ?? []) if (row.length !== 2 || !hasPrice(row[1])) errors.push(`${h.id}: price row`);
    if (h.status) {
      const s = h.status;
      if (typeof s.open !== "boolean" || !ISO.test(s.read ?? "") || (s.projected && (s.open || !ISO.test(s.projected)))) errors.push(`${h.id}: status`);
      // A hand-read "closed" is a hill that had opened and is shut for now (Massanutten, Dec 25: "Temporarily closed").
      if (s.closed !== undefined && (s.closed !== true || s.open || s.projected)) errors.push(`${h.id}: status closed`);
      if (s.alert && (!ISO.test(s.alert.until ?? "") || !s.alert.text || hasPrice(s.alert.text))) errors.push(`${h.id}: status alert`);
      if (hasPrice(s.note) || hasPrice(s.projected_by)) errors.push(`${h.id}: status note holds a price`);
    }
    for (const d of h.dated ?? []) if (!ISO.test(d.until ?? "") || !d.text || hasPrice(d.text)) errors.push(`${h.id}: dated line`);
    if (h.holiday && (!ISO.test(h.holiday.until ?? "") || !(h.holiday.card_text ? h.holiday.table_price && !hasPrice(h.holiday.card_text) : hasPrice(h.holiday.table_price)) || !h.holiday.table_detail || !h.holiday.card_small || hasPrice(h.holiday.card_small))) errors.push(`${h.id}: holiday prices`);
    const f = h.card_figure ?? {};
    if (!(f.figure ? hasPrice(f.figure) && f.small && !hasPrice(f.small) : f.text && f.small && !hasPrice(f.text) && !hasPrice(f.small))) errors.push(`${h.id}: card_figure`);
  }
  for (const h of city.hills) if (h.read && (!ISO.test(h.read) || h.read > city.observed_on)) errors.push(`${h.id}: read`);
  for (const x of [city.answer, ...city.picks]) if (x?.read && (!ISO.test(x.read) || x.read > city.observed_on)) errors.push(`${x.label}: read`);
  for (const p of city.picks) if (p.until && !ISO.test(p.until)) errors.push(`pick ${p.label}: until`);
  for (const b of city.bullets) if (b.until && !ISO.test(b.until)) errors.push(`bullet ${b.label}: until`);
  for (const b of city.bullets) if (b.from && !ISO.test(b.from)) errors.push(`bullet ${b.label}: from`);
  for (const b of city.bullets) if (b.source && (!/^https:\/\//.test(b.source.url ?? "") || !b.source.label || (b.source.read && (!ISO.test(b.source.read) || b.source.read > city.observed_on)))) errors.push(`bullet ${b.label}: source`);
  for (const p of city.picks) for (const id of p.ids) if (!ids.has(id)) errors.push(`pick ${p.label}: unknown ${id}`);
  for (const b of city.bullets) if (b.hill && !ids.has(b.hill)) errors.push(`bullet ${b.label}: unknown ${b.hill}`);
  if (city.answer && !ids.has(city.answer.hill)) errors.push("answer hill");
  const now = city.answer_now;
  if (now && (!ids.has(now.hill) || !ISO.test(now.until ?? "") || !now.label || hasPrice(now.label) || !hasPrice(now.figure) || !now.basis)) errors.push("answer_now");
  for (const p of city.picks) if (p.dated && (!ISO.test(p.dated.until ?? "") || !p.dated.text || hasPrice(p.dated.text))) errors.push(`pick ${p.label}: dated`);
  for (const h of city.hills) if (h.book && (!/^https:\/\//.test(h.book.url ?? "") || !h.book.label || hasPrice(h.book.label))) errors.push(`${h.id}: book link`);
  if (hasPrice(city.picks_note)) errors.push("picks_note holds a price");
  for (const key of ["subhead", "hero_alt", "hero_place", "party"]) if (hasPrice(city[key])) errors.push(`${key} holds a price`);
  if (city.answer && hasPrice(city.answer.label)) errors.push("answer label holds a price");
  for (const b of city.bullets) if (hasPrice(b.label)) errors.push(`bullet label ${b.label} holds a price`);
  for (const p of city.picks) if (hasPrice(p.label)) errors.push(`pick label ${p.label} holds a price`);
  // Kids' lessons table (Rhea picks 2026-12-14 row 2): one row per hill, each with its own read date;
  // price and detail hide 30 days after that read, like every other price here.
  for (const r of city.lessons?.rows ?? []) {
    if (!ids.has(r.hill)) errors.push(`lesson: unknown ${r.hill}`);
    if (!ISO.test(r.read ?? "")) errors.push(`lesson ${r.hill}: bad read`);
    for (const key of ["youngest", "price", "detail"]) if (!r[key]) errors.push(`lesson ${r.hill}: missing ${key}`);
    if (hasPrice(r.youngest)) errors.push(`lesson ${r.hill}: youngest holds a price`);
    if (!/^https:\/\//.test(r.source?.url ?? "") || !r.source?.label) errors.push(`lesson ${r.hill}: source`);
  }
  if (city.lessons && hasPrice(city.lessons.note)) errors.push("lessons note holds a price");
  for (const ps of city.passes ?? []) {
    for (const key of ["name", "who", "gives", "how", "limits"]) if (!ps[key]) errors.push(`${ps.name}: missing ${key}`);
    for (const key of ["name", "who", "gives", "how", "limits"]) if (hasPrice(ps[key])) errors.push(`${ps.name}: ${key} holds a price`);
    if (!/^https:\/\//.test(ps.source?.url ?? "")) errors.push(`${ps.name}: source`);
  }
  return errors;
}

function cardFigure(h, fresh, observed, today) {
  const f = inSeason(h.holiday, today) ? { figure: h.holiday.card_figure, text: h.holiday.card_text, small: h.holiday.card_small } : h.card_figure;
  if (f.figure && fresh) return `<p class="holiday-figure">${e(f.figure)}<small>${e(f.small)}, read ${short(observed)}</small></p>`;
  if (f.figure) return `<p class="holiday-figure holiday-figure-text">Check live<small>our price check from ${short(observed)} is too old to show</small></p>`;
  return `<p class="holiday-figure holiday-figure-text">${e(f.text)}<small>${e(f.small)}</small></p>`;
}

function hillCard(h, fresh, observed, today, w, reads = codeReads()) {
  const status = hillStatus(h, today, reads);
  const dated = (h.dated ?? []).filter((d) => inSeason(d, today));
  // Pages read on different days carry their own date (source.read); otherwise one date covers the line.
  const datedSources = h.sources.some((s) => s.read);
  const sources = h.sources.map((s) => `<a href="${e(s.url)}">${e(s.label)}</a>${datedSources ? ` (read ${short(s.read ?? observed)})` : ""}`).join(" · ");
  const rows = fresh && h.price_rows.length
    ? `<p><strong>Prices on its page, read ${short(observed)}:</strong></p><ul>${h.price_rows.map(([k, v]) => `<li>${e(k)}: <strong>${e(v)}</strong></li>`).join("")}</ul>`
    : "";
  const note = fresh ? h.price_note : hasPrice(h.price_note) || h.price_rows.length ? "Our price check is too old to show; check live." : h.price_note;
  return `          <article id="${e(h.id)}" class="holiday-card">
            <h3>${e(h.name)}</h3>
            <p class="holiday-place">${e(h.where)}</p>
${status ? `            <p><strong>${statusWord(status)}, checked ${short(status.read)}${status.by ? ` by ${e(status.by)}` : ""}.</strong>${status.note ? ` ${e(status.note)}.` : ""}${status.projected ? ` ${e(status.forecaster ?? "OnTheSnow")} expects it around ${short(status.projected)}.` : ""}${status.overdue ? ` ${e(status.forecaster ?? "OnTheSnow")} expected it around ${short(status.overdue)}; check its site.` : ""}</p>
` : ""}            ${cardFigure(h, fresh, observed, today)}
            <ul>${dated.map((d) => `<li>${e(d.text)}</li>`).join("")}${h.kids.map((k) => `<li>${e(k)}</li>`).join("")}</ul>
            ${rows}
            <p><strong>${w.note ?? "Prices"}:</strong> ${e(note)}${h.book ? ` <a href="${e(h.book.url)}">${e(h.book.label)}</a>` : ""}</p>
            <details class="ds-card-more"><summary>Getting there and sources</summary>
            <p><strong>Getting there:</strong> ${e(h.getting_there)}</p>
            <p class="holiday-source">${sources}${datedSources ? "" : ` (read ${short(observed)})`}</p>
            </details>
          </article>`;
}

// `reads` (resort-status.json resorts) is a parameter so tests can pin a dated set of code reads; the build uses the live file.
export function skiPage(slug, data = skiData(), today = easternDate(), reads = codeReads()) {
  const kind = data.kind ?? "ski";
  const w = WORDS[kind];
  const city = data.cities[slug];
  const errors = validateSkiCity(city);
  if (errors.length) throw new Error(`${kind}-near-cities.json ${slug}: ${errors.join("; ")}`);
  const path = skiPath(slug, kind);
  const url = `https://familytripwise.com/${path}`;
  if (ageDays(city.observed_on, today) < 0) throw new Error(`ski-near-cities.json ${slug}: observed_on ${city.observed_on} is after today (${today})`);
  for (const h of city.hills) for (const x of h.sources) if (x.read && x.read > today) throw new Error(`ski-near-cities.json ${slug}: ${h.id} source read ${x.read} is after today (${today})`);
  const fresh = pricesFresh(city, today);
  const obs = city.observed_on;
  // A hill whose prices were read on an earlier day than the rest carries its own date (hill.read).
  const hillFresh = (h) => fresh && (!h.read || ageDays(h.read, today) <= MAX_PRICE_AGE_DAYS);
  // Answers and picks may carry an earlier `read` of their own; their prices hide 30 days after it.
  const readFresh = (x) => fresh && (!x.read || ageDays(x.read, today) <= MAX_PRICE_AGE_DAYS);
  const byId = (id) => city.hills.find((h) => h.id === id);
  const link = (h) => `<a href="#${e(h.id)}">${e(h.name)}</a>`;
  const n = city.hills.length;
  const place = e(city.place);
  const statuses = city.hills.map((h) => [h, hillStatus(h, today, reads)]).filter(([, s]) => s);
  const lastRead = (list) => { const days = list.map(([, s]) => s.read).sort(); return days[0] === days.at(-1) ? short(days[0]) : `${short(days[0])}–${days[0].slice(0, 7) === days.at(-1).slice(0, 7) ? Number(days.at(-1).slice(8)) : short(days.at(-1))}`; };
  // Hills whose hand read has aged out are named, so a missing hill is not taken for a closed one.
  const unread = statuses.length ? city.hills.filter((h) => h.status && !hillStatus(h, today, reads)).map((h) => [h, null]) : [];
  const names = (list, each = () => "") => list.map(([h, s], i) => `${i ? (i === list.length - 1 ? " and " : ", ") : ""}<a href="#${e(h.id)}">${e(h.short_name ?? h.name.replace(/ (Mountain )?Resort$/, ""))}</a>${each(s)}`).join("");
  const openNow = statuses.filter(([, s]) => s.open);
  const notYet = statuses.filter(([, s]) => !s.open && !s.closed).sort(([, a], [, b]) => (a.projected ?? "9").localeCompare(b.projected ?? "9"));
  const closed = statuses.filter(([, s]) => s.closed);
  const guessed = notYet.filter(([, s]) => s.projected || s.overdue).length;
  const guess = guessed > 0;
  const thirdParty = notYet.some(([, s]) => s.by);
  // Who the expected dates come from: OnTheSnow unless a hill names another source (status.projected_by).
  const forecasters = [...new Set(notYet.filter(([, s]) => s.projected || s.overdue).map(([, s]) => s.forecaster ? s.forecaster.replace(/^The /, "the ") : "OnTheSnow, a ski site"))].join(" and ");
  // status_brief: name only the ones with an expected day; the table shows the rest.
  const named = city.status_brief ? notYet.filter(([, s]) => s.projected || s.overdue) : notYet;
  const others = notYet.length - named.length;
  const statusBullets = `${openNow.length ? `<li><strong>${e(city.open_label ?? "Open")}, checked ${lastRead(openNow)}:</strong> ${names(openNow, (s) => s.alert ? ` (${e(s.alert)})` : "")}</li>` : ""}${closed.length ? `<li><strong>${e(city.closed_label ?? "Closed")}, checked ${lastRead(closed)}:</strong> ${names(closed, (s) => s.alert ? ` (${e(s.alert)})` : "")}</li>` : ""}${notYet.length ? `<li><strong>Not open yet, checked ${lastRead(notYet)}:</strong> ${names(named, (s) => { const said = city.status_brief && s.forecaster ? `, says ${e(s.forecaster.replace(/^The /, "the "))}` : ""; return s.projected ? ` (about ${short(s.projected)}${said})` : s.overdue ? ` (was expected about ${short(s.overdue)}${said})` : ""; })}${others ? `${named.length ? " and " : ""}${others} ${named.length ? "others" : w.compare} with no date` : ""}${!guess || city.status_brief ? "" : guessed === 1 && !thirdParty ? `. Date from ${e(forecasters)}; it can move` : `. ${thirdParty ? "Dates, and some statuses," : "Dates"} from ${e(forecasters)}; they can move`}</li>` : ""}${unread.length ? `<li><strong>Check first, no read this week:</strong> ${names(unread)}</li>` : ""}`;
  // A hill that is open and priced can lead for a dated stretch (answer_now), then the everyday answer returns.
  const lead = inSeason(city.answer_now, today) ? city.answer_now : city.answer;
  const answerLabel = lead && (inSeason(lead.holiday, today) ? lead.holiday.label : lead.label);
  const answer = lead && readFresh(lead)
    ? `<p class="holiday-answer-figure"><span>${e(answerLabel)}</span><strong>${e(lead.figure)}</strong><small>${e(lead.basis)}</small></p>`
    : "";
  const bullets = city.bullets
    // `until`: last day a dated line (such as a planned opening) shows; `from`: first day its follow-up shows.
    .filter((b) => (fresh || !hasPrice(b.text)) && (!b.until || today <= b.until) && (!b.from || today >= b.from))
    .map((b) => `<li><strong>${e(b.label)}:</strong> ${b.hill ? `${link(byId(b.hill))}, ` : ""}${e(b.text)}${b.anchor ? ` (<a href="#${e(b.anchor)}">details</a>)` : ""}${b.source ? ` (<a href="${e(b.source.url)}">${e(b.source.label)}</a>, read ${short(b.source.read ?? obs)})` : ""}</li>`).join("");
  // A price_pick ("cheapest ...") means nothing without its figure, so it drops when prices go stale.
  const picks = city.picks.filter((p) => (fresh || !p.price_pick) && (!p.until || today <= p.until)).map((p) => `<li><strong>${e(p.label)}:</strong> ${p.ids.map((id) => link(byId(id))).join(" or ")}.${readFresh(p) || !hasPrice(p.why) ? ` ${e(p.why)}` : ""}${inSeason(p.dated, today) ? ` ${e(p.dated.text)}` : ""}</li>`).join("");
  const statusCell = (h) => { const s = hillStatus(h, today, reads); return s ? `<small><strong>${statusWord(s)}</strong>, ${short(s.read)}${s.alert ? `; ${e(s.alert)}` : ""}</small>` : ""; };
  const tablePrice = (h) => inSeason(h.holiday, today) ? h.holiday : h;
  // open_first: hills read as open lead the table and the cards; the listed order holds within each group.
  const isOpen = (h) => hillStatus(h, today, reads)?.open ? 0 : 1;
  const hills = city.open_first ? [...city.hills].sort((a, b) => isOpen(a) - isOpen(b)) : city.hills;
  const rows = hills.map((h) => `              <tr><th scope="row"><a href="#${e(h.id)}">${e(h.name)}</a>${statusCell(h)}<small>${e(h.where)}</small><small class="holiday-when-inline">${e(h.kids[0])}</small></th><td class="holiday-when">${e(h.kids[0])}</td><td class="holiday-cost">${e(hillFresh(h) ? tablePrice(h).table_price : hasPrice(h.table_price) ? "Check live" : h.table_price)}${h.table_detail && (hillFresh(h) || !hasPrice(`${h.table_price} ${h.table_detail}`)) ? `<small>${e(tablePrice(h).table_detail)}</small>` : ""}</td></tr>`).join("\n");
  const passes = (city.passes ?? []).map((ps) => `          <article class="holiday-card">
            <h3>${e(ps.name)}</h3>
            <p class="holiday-place">${e(ps.who)}</p>
            <ul><li>${e(ps.gives)}</li>${fresh && ps.fee_priced ? `<li><strong>Cost:</strong> ${e(ps.fee_priced)}</li>` : ""}<li><strong>How:</strong> ${e(ps.how)}</li><li><strong>Where:</strong> ${e(ps.limits)}</li></ul>
            <p class="holiday-source"><a href="${e(ps.source.url)}">${e(ps.source.label)}</a> (read ${short(obs)})</p>
          </article>`).join("\n");
  // A lesson price shows only from its read date to 30 days after it.
  const lessonFresh = (r) => { const a = ageDays(r.read, today); return a >= 0 && a <= MAX_PRICE_AGE_DAYS; };
  const lessonRows = (city.lessons?.rows ?? []).map((r) => {
    const h = byId(r.hill);
    const ok = lessonFresh(r) || !hasPrice(r.price);
    const price = ok ? r.price : "Check live";
    const detail = lessonFresh(r) || !hasPrice(r.detail) ? r.detail : "";
    return `              <tr><th scope="row"><a href="#${e(h.id)}">${e(h.name)}</a><small><a href="${e(r.source.url)}">Lesson page</a>, read ${short(r.read)}</small><small class="holiday-when-inline">${e(r.youngest)}</small></th><td class="holiday-when">${e(r.youngest)}</td><td class="holiday-cost">${e(price)}${detail ? `<small>${e(detail)}</small>` : ""}</td></tr>`;
  }).join("\n");
  const lessons = lessonRows ? `      <section id="lessons" class="container page-section" aria-labelledby="ski-lessons-title">
        <h2 id="ski-lessons-title">Kids' ski lessons by hill</h2>
        <div class="holiday-table-wrap">
          <table class="holiday-table holiday-table-city">
            <caption><span>${e(city.lessons.note)}</span></caption>
            <thead><tr><th scope="col">Hill</th><th scope="col">${e(city.lessons.age_heading ?? "Youngest group lesson")}</th><th scope="col">1 child, 1 lesson</th></tr></thead>
            <tbody>
${lessonRows}
            </tbody>
          </table>
        </div>
      </section>
` : "";
  const img = imageLock[city.hero_slug];
  const body = `    <main id="main" class="holiday-page">
      <section class="page-hero">
        <div class="container">
          <p class="eyebrow">${place} · ${w.eyebrow}</p>
          <h1>${w.h1(place, n, fresh)}</h1>
          <p>${e(city.subhead)}</p>
          ${contributorCredit()}
        </div>
      </section>
      <section id="ski-answer" class="container answer-box" aria-label="The short answer">
        ${answer}
        <ul>${statusBullets}${bullets}</ul>
      </section>
      <section class="container page-section" aria-labelledby="ski-table-title">
        <h2 id="ski-table-title">Compare the ${n} ${w.compare}</h2>
        <div class="holiday-table-wrap">
          <table class="holiday-table holiday-table-city">
            <caption><span>Family of 4: ${e(city.party)}. ${fresh ? `Prices from ${w.each} page, read ${short(obs)}; most change by date.${city.order_note && openNow.length ? ` ${e(city.order_note)}` : ""}${city.table_note ? ` ${e(inSeason(city.table_note_holiday, today) ? city.table_note_holiday.text : city.table_note)}` : ""}${city.hills.filter((h) => h.read_note && hillFresh(h)).map((h) => ` ${e(h.read_note)}`).join("")}` : `Our price checks are too old to show; check ${w.each} page.`}</span></caption>
            <thead><tr><th scope="col">${w.col1}</th><th scope="col">${w.col2}</th><th scope="col">${fresh ? "Prices we could read" : "Prices"}</th></tr></thead>
            <tbody>
${rows}
            </tbody>
          </table>
        </div>
      </section>
${lessons}      <section class="container page-section" aria-labelledby="ski-pick-title">
        <h2 id="ski-pick-title">Which one fits your kids</h2>
        <ul class="holiday-picks">${picks}</ul>
        <p class="holiday-note">${city.picks_note ? e(city.picks_note) : w.picksNote}${kind === "ski" && slug === "new-york-city" ? ` Conditions and webcams: <a href="./hunter-mountain-conditions.html">Hunter Mountain</a> and <a href="./windham-conditions.html">Windham</a>, and farther away in Vermont, <a href="./killington-conditions.html">Killington</a>, <a href="./okemo-conditions.html">Okemo</a>, <a href="./mount-snow-conditions.html">Mount Snow</a>, <a href="./stowe-conditions.html">Stowe</a>, <a href="./sugarbush-conditions.html">Sugarbush</a>, <a href="./stratton-conditions.html">Stratton</a> and, near Canada, <a href="./jay-peak-conditions.html">Jay Peak</a>; in western Pennsylvania, <a href="./seven-springs-conditions.html">Seven Springs</a>.` : city.conditions_links ? ` ${e(city.conditions_links.intro)} ${city.conditions_links.pages.map(([f, l]) => `<a href="./${e(f)}">${e(l)}</a>`).join(", ")}.` : ""}</p>
      </section>
      <section class="container page-section" aria-labelledby="ski-cards-title">
        <h2 id="ski-cards-title">${w.cards}</h2>
        <div class="holiday-cards">
${hills.map((h) => hillCard(h, hillFresh(h), h.read ?? obs, today, w, reads)).join("\n")}
        </div>
      </section>
${passes ? `      <section id="passes" class="container page-section" aria-labelledby="ski-pass-title">
        <h2 id="ski-pass-title">${e(city.passes_heading ?? "Free or cheap passes for 3rd to 5th graders")}</h2>
        <div class="holiday-cards">
${passes}
        </div>
      </section>
` : ""}      <section class="container trust-panel" aria-label="How we check">
        <p><strong>How we check:</strong> ${city.trust ? e(city.trust) : w.trust}</p>
      </section>
    </main>`;
  const html = `<!doctype html>
<html lang="en">
  <head>
    <meta charset="utf-8">
    <meta name="viewport" content="width=device-width, initial-scale=1">
    <title>${e(kind === "tubing" ? tubingTitle(city, n, fresh) : skiTitle(city, n, fresh))}</title>
    <meta name="description" content="${e(city.description ? capMeta(city.description) : fitMeta([kind === "tubing" ? `Snow tubing near ${city.place} with kids: ${n} parks, minimum heights, riding with a parent and ${fresh ? "prices for a family of 4" : "where to check prices"}` : `Skiing near ${city.place} with kids: ${n} family hills, kids' lesson ages, ${city.passes?.length ? "kids-ski-free rules, grade-school passes" : "free and cheap tickets for little kids"} and ${fresh ? "lift ticket prices for a family of 4" : "where to check lift ticket prices"}`, "From pages we read and date."]))}">
    <link rel="canonical" href="${url}">
    <link rel="stylesheet" href="../styles.css">
  </head>
  <body>
    ${siteHeader("../", path)}
${body}
    ${siteEnd("../", path)}
  </body>
</html>
`;
  // The NYC guides carry a one-line holiday link under the photo; add it here so the daily writer
  // (tools/this-week.mjs) and the full build write the same page.
  return addHolidayLink(withLinkPreview(placeSitePageHero(html, path, `<img src="../${e(img.path)}" alt="${e(city.hero_alt)}" width="${img.width}" height="${img.height}" loading="eager" fetchpriority="high" decoding="async">
          <figcaption>${e(city.hero_place)} Photo: ${e(img.artist.split(" from ")[0])} via <a href="${e(img.source_page)}">Wikimedia Commons</a>, ${img.license_url ? `<a href="${e(img.license_url)}">${e(img.license)}</a>` : e(img.license)}. Resized and cropped.</figcaption>`)), path);
}

export function writeSkiPages(writeSite, today = easternDate()) {
  for (const data of [skiData(), tubingData()]) {
    for (const slug of Object.keys(data.cities)) writeSite(skiPath(slug, data.kind ?? "ski"), skiPage(slug, data, today));
  }
}
