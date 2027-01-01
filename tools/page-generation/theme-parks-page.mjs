// /theme-parks/<park>-with-small-kids.html (page lane, OWNER D88; plan docs/plan/scale-tracks-2026-12-29.md, template 2).
// One JSON record per park in theme-parks/<park>.json holds every fact with its source, quote and read date; this file only lays it out.
// The height picker is radio buttons and CSS (site/theme-parks/height-picker.css): it works without JavaScript and by keyboard.
import { readFileSync } from "node:fs";
import { siteHeader, siteFooter } from "./site-chrome.mjs";
import { withLinkPreview } from "./link-previews.mjs";
import { placeSitePageHero } from "./hero-photos.mjs";
import { milesContributor } from "./contributors.mjs";
import { easternDate } from "./sitemap.mjs";

export const THEME_PARKS = ["disneyland", "walt-disney-world", "universal-orlando", "dollywood", "cedar-point", "universal-kids-resort", "legoland-florida", "busch-gardens-williamsburg"];
export const themeParkPath = (slug) => `theme-parks/${slug}-with-small-kids.html`;
export const themeParkUrls = () => THEME_PARKS.map((s) => `https://familytripwise.com/${themeParkPath(s)}`);
export const themeParkRecord = (slug) => JSON.parse(readFileSync(new URL(`./theme-parks/${slug}.json`, import.meta.url), "utf8"));
const imageLock = JSON.parse(readFileSync(new URL("../images/commons-images.lock.json", import.meta.url), "utf8"));

const MONTHS = ["Jan", "Feb", "Mar", "Apr", "May", "Jun", "Jul", "Aug", "Sep", "Oct", "Nov", "Dec"];
const e = (v) => String(v ?? "").replaceAll("&", "&amp;").replaceAll("<", "&lt;").replaceAll(">", "&gt;").replaceAll('"', "&quot;").replaceAll("'", "&#39;");
const md = (iso) => `${MONTHS[Number(iso.slice(5, 7)) - 1]} ${Number(iso.slice(8))}`;
const mdy = (iso) => `${md(iso)}, ${iso.slice(0, 4)}`;
const usd = (n) => `$${n.toLocaleString("en-US", Number.isInteger(n) ? {} : { minimumFractionDigits: 2, maximumFractionDigits: 2 })}`;

/** What a child of `band` inches can ride, what is still too tall for them, and the next height that opens a ride. */
export function ridesAt(r, band) {
  // A top limit (max) ends a ride: small kids' rides a child of this height has outgrown.
  const grown = (x) => x.max !== undefined && band >= x.max;
  const can = r.rides.filter((x) => x.min <= band && !grown(x)), not = r.rides.filter((x) => x.min > band);
  const next = not.length ? Math.min(...not.map((x) => x.min)) : null;
  const any = r.parks.reduce((n, p) => n + r.any_height[p].length, 0);
  const open = any - r.parks.reduce((n, p) => n + r.any_height[p].filter(grown).length, 0);
  return { can, not, any, open, outgrown: any - open + r.rides.filter(grown).length, total: any + r.rides.length, count: open + can.length, next, opens: not.filter((x) => x.min === next) };
}
/** `count_open` parks post a dated closed list, so the picker counts only the rides not on it on `today`. */
export function openRecord(r, today) {
  if (!r.count_open) return { ...r, shut: [] };
  const shut = (x) => Boolean(x.closed) && today >= (x.closed.from ?? "") && today <= x.closed.until;
  const any_height = Object.fromEntries(r.parks.map((p) => [p, r.any_height[p].filter((x) => !shut(x))]));
  return { ...r, rides: r.rides.filter((x) => !shut(x)), any_height, any_picks: Object.fromEntries(r.parks.map((p) => [p, any_height[p].map((x) => x.name)])),
    shut: [...r.parks.flatMap((p) => r.any_height[p]), ...r.rides].filter(shut) };
}
/** Rides a child of `band` inches can do at one park, and that park's total: the "which park" table on resorts with three or more parks. */
export function parkCount(r, park, band) {
  const own = r.rides.filter((x) => x.park === park), any = r.any_height[park].length;
  return { can: any + own.filter((x) => x.min <= band).length, total: any + own.length };
}
/** "Under 32", "38-39", "48+": the band runs to the next height rule. */
export function bandLabel(r, i) {
  const [a, b] = [r.bands[i], r.bands[i + 1]];
  if (i === 0) return `Under ${b}`;
  if (!b) return `${a}+`;
  return b - a === 1 ? `${a}` : `${a}-${b - 1}`;
}
/** The condition a child of `band` inches still has on a ride they are tall enough for ("two-seat swings only"). */
export const conditionAt = (x, band) => (x.short && (!x.until || band < x.until) ? x.short : "");
/** True while a child of `band` inches needs someone 14 or older beside them (with14: the height, with14_age: the age, where the rule ends; with14_any: no end is posted). */
export const needsOlder = (x, band) => Boolean(x.with14_age || x.with14_any) || band < (x.with14 ?? 0);
const NO_RULE = "No companion rule listed";
export const ticketTotal = (t, [adults, kids], price = t.adult) => Math.round((adults * price + kids * (t.child ?? 0)) * 100) / 100;

const nextDay = (iso, n = 1) => new Date(Date.parse(`${iso}T00:00:00Z`) + n * 864e5).toISOString().slice(0, 10);
const LONG = ["January", "February", "March", "April", "May", "June", "July", "August", "September", "October", "November", "December"];
/** The days not on a seasonal park's posted closing list, month by month from `today` to the last posted date, as runs of days. */
export function openDays(c, today) {
  const shut = (d) => c.ranges.some(([a, b]) => d >= a && d <= b), out = [];
  const start = [`${c.ranges[0][0].slice(0, 7)}-01`, today].sort()[1];
  for (let d = start; d <= c.through; d = nextDay(d)) {
    const key = d.slice(0, 7);
    if (out.at(-1)?.key !== key) out.push({ key, month: LONG[Number(d.slice(5, 7)) - 1], open: [], closed: [] });
    const runs = out.at(-1)[shut(d) ? "closed" : "open"], last = runs.at(-1), n = Number(d.slice(8));
    if (last && last[1] === n - 1) last[1] = n; else runs.push([n, n]);
  }
  return out;
}
const dayRuns = (runs) => runs.map(([a, b]) => `<span class="holiday-nowrap">${a === b ? a : `${a}-${b}`}</span>`).join(", ");
const nth = (n) => `${n}${n % 100 > 10 && n % 100 < 14 ? "th" : ["th", "st", "nd", "rd"][n % 10] ?? "th"}`;
const dayCount = (runs) => runs.reduce((n, [a, b]) => n + b - a + 1, 0);

export function themeParkPage(slug, today = easternDate()) {
  // `after`: words that take over on a date, such as the day a free pass stops being something a new family can get.
  const r = (themeParkRecord(slug).after ?? []).filter((x) => today >= x.from).reduce((a, x) => ({ ...a, ...x, tickets: { ...a.tickets, ...x.tickets } }), themeParkRecord(slug)), path = themeParkPath(slug), url = `https://familytripwise.com/${path}`;
  const fact = (id) => { const f = r.facts.find((x) => x.id === id); if (!f) throw new Error(`${slug}: no fact ${id}`); return f; };
  const sources = (ids) => [...new Map(ids.map((id) => [fact(id).url, fact(id)])).values()].map((f) => `<a href="${e(f.url)}">${e(f.label)}</a>`).join(", ");
  // The oldest read behind a line, so a partial re-read never makes the rest look fresher than it is.
  const readOn = (ids) => ids.map((id) => fact(id).read).sort()[0];
  const lastRead = readOn(r.facts.map((f) => f.id));
  const OLDER = r.older ?? "With someone 14 or older";
  const live = (x) => (!x.from || today >= x.from) && (!x.until || today <= x.until);
  const anyRide = (x) => (typeof x === "string" ? { name: x } : x);
  // The top band is open-ended ("48+"), so a rule that stops above it names where it stops.
  const olderHead = (xs, band) => (band === r.bands.at(-1) && xs.length && xs.every((x) => x.with14 === xs[0].with14 && x.with14) ? `${OLDER} if under ${xs[0].with14} in` : r.older_panel ?? OLDER);
  // One ride per line, a column per park; a single park's columns are "no companion needed" and "with someone 14 or older".
  // A top limit shows once a child is close to it (within 8 inches); the full lists below always show it.
  const lists = (byPark, band) => {
    const byRule = (xs) => [[NO_RULE, xs.filter((x) => !needsOlder(x, band) && !(band < x.driver))], [olderHead(xs.filter((x) => needsOlder(x, band)), band), xs.filter((x) => needsOlder(x, band))],
      ...[...new Set(xs.map((x) => (band < x.driver ? x.driver : 0)))].filter(Boolean).map((h) => [`With a driver ${h} in or taller`, xs.filter((x) => x.driver === h)])];
    const cols = (r.parks.length > 1 ? r.parks.map((p) => [p, byPark(p)]) : byRule(byPark(r.parks[0]))).filter(([, xs]) => xs.length);
    // One long list beside a very short one leaves a tall blank column: stack them, short one first, the long one in two columns.
    const stack = r.parks.length === 1 && cols.length === 2 && Math.max(...cols.map(([, xs]) => xs.length)) > 12 && Math.min(...cols.map(([, xs]) => xs.length)) <= 3;
    if (stack) cols.sort((a, b) => a[1].length - b[1].length);
    const small = (x) => [conditionAt(x, band), x.max <= band + 8 ? `${x.under ? "under" : "up to"} ${x.max} in` : "", x.closed && today <= x.closed.until ? x.closed.text : ""].filter(Boolean).map((v) => ` <small${r.count_open && v === x.closed?.text ? ' class="height-closing"' : ""}>${e(v)}</small>`).join("");
    return `              <div class="height-lists${stack ? " height-stack" : ""}">
${cols.map(([p, xs]) => `                <div><p class="height-park">${e(p)}</p><ul>${xs.map((x) => `<li>${e(x.name)}${small(x)}</li>`).join("")}</ul></div>`).join("\n")}
              </div>`;
  };
  const radios = r.bands.map((b, i) => `            <input type="radio" name="height" id="h${b}"${b === r.default_band ? " checked" : ""}><label for="h${b}">${e(bandLabel(r, i))}</label>`).join("\n");
  // Rides with dated closures leave the list on their own; the counts keep them, and the box says so.
  const closing = [...r.rides, ...r.parks.flatMap((p) => r.any_height[p].map(anyRide))].filter((x) => r.closures_dated && x.closed && today <= x.closed.until).sort((a, b) => (a.closed.from ?? "").localeCompare(b.closed.from ?? ""));
  const closingAt = (b) => closing.filter((x) => (x.min ?? 0) <= b).length;
  const o = openRecord(r, today), listRead = r.count_open ? readOn(r.closures_facts) : "";
  const allShown = r.parks.every((p) => o.any_picks?.[p]?.length === o.any_height[p].length);
  const panels = r.bands.map((b, i) => {
    const x = ridesAt(o, b), label = bandLabel(r, i), small = b < r.show_any_below, asks = r.rides.filter((y) => y.ask && y.min > b);
    const picks = (p) => o.any_height[p].map(anyRide).filter((y) => o.any_picks[p].includes(y.name));
    const shut = o.shut.filter((y) => (y.min ?? 0) <= b);
    return `            <div class="height-panel" id="rides-h${b}">
              <p class="holiday-answer-figure"><span>${i === 0 ? `${e(label)} inches` : `At ${e(label.replace("+", " inches and up"))}${label.endsWith("+") ? "" : " inches"}`}</span><strong>${x.count} of ${x.total} ${r.count_open ? "open rides" : "rides"}</strong><small>${x.can.length ? `${x.open} with no minimum height, plus ${x.can.length} your child is tall enough for.` : `${x.count === 2 ? "Neither" : "None of them"} has a minimum height.`}${x.outgrown ? ` Not counted: ${x.outgrown} small kids' ride${x.outgrown === 1 ? "" : "s"} with a top limit of ${b} inches or less.${r.outgrown_note ? ` ${e(r.outgrown_note)}` : ""}` : ""}</small></p>${r.panel_notes?.[b] ? `
              <p class="height-all">${r.panel_notes[b]}</p>` : ""}${r.park_table ? `
              <ul class="height-by-park" aria-label="Rides by park">${r.parks.map((p) => `<li>${e(p)} <strong>${parkCount(r, p, b).can}</strong></li>`).join("")}</ul>${closingAt(b) ? `<p class="height-all"><a href="#closed-title">${closingAt(b)} of these ${closingAt(b) === 1 ? "has" : "have"} closing dates</a></p>` : ""}` : ""}
              <div class="height-cols">
              <div>
${r.parks.length === 1 && small ? `              <p class="height-head">Rides they can do</p>
${lists((p) => [...x.can].concat(o.any_height[p].map(anyRide)), b)}
` : `${x.can.length ? `              <p class="height-head">${r.park_table ? "Height-rule rides they can do" : "Tall enough for"}</p>
${lists((p) => x.can.filter((y) => y.park === p), b)}
` : ""}${small ? `              <p class="height-head">${allShown ? "Rides" : "Some of the rides"} with no minimum height</p>
${lists(picks, b)}
` : ""}${allShown && small ? "" : `              <p class="height-all">${r.any_sample && !small ? `Plus ${r.any_sample.map(e).join(", ")} and ${x.open - r.any_sample.length} more. ` : ""}<a href="#any-title">See all ${x.any} rides with no minimum height</a>${r.parks.length === 1 ? ` (${r.older_note ?? "some need someone 14 or older"})` : ""}</p>
`}`}              </div>
${x.next ? `              <div class="height-next">
              <p class="height-head">Not yet: ${x.opens.length} more ride${x.opens.length === 1 ? " opens" : "s open"} up at ${x.next} inches</p>
${lists((p) => x.opens.filter((y) => y.park === p).map((y) => (y.early ? { ...y, short: y.early, until: undefined } : y)), x.next)}
              </div>
` : ""}              </div>${shut.length ? `
              <p class="height-all"><strong>On ${e(r.resort)}'s closed list, so not counted:</strong> ${shut.map((y) => e(y.name)).join(", ")}. <a href="#closed-title">See ${closing.length === 1 ? "the closure" : `all ${closing.length} closures`}</a>.</p>` : ""}${r.by_age ? `
              <p class="height-all"><strong>${e(r.by_age.head)}:</strong> ${e(r.by_age.text)}</p>` : ""}${asks.length ? `
              <p class="height-all"><strong>${e(r.ask.head)}:</strong> ${asks.map((y) => `${e(y.name)} (${y.min}&nbsp;in)`).join(", ")}. ${e(r.ask.text)}</p>` : ""}
            </div>`;
  }).join("\n");
  // The full lists name the rule itself: by park, or at a single park by where the "someone 14 or older" rule ends.
  // `one_rule`: every ride has the same companion rule, so the line under the table says it once.
  const ruleGroups = (xs) => r.one_rule ? [["", xs]] : r.parks.length > 1 ? r.parks.map((p) => [p, xs.filter((x) => x.park === p)])
    : [["", xs.filter((x) => !x.with14 && !x.with14_age && !x.with14_any)], ...[...new Set(xs.map((x) => x.with14 ?? 0))].filter(Boolean).sort((a, b) => a - b).map((h) => [`${OLDER} if under ${h} in`, xs.filter((x) => x.with14 === h)]),
      ...[...new Set(xs.map((x) => x.with14_age ?? 0))].filter(Boolean).map((a) => [`${OLDER} if under age ${a}`, xs.filter((x) => x.with14_age === a)]), [r.with14_any_head ?? OLDER, xs.filter((x) => x.with14_any)]];
  const heights = [...new Set(r.rides.map((x) => x.min))];
  const heightRows = heights.map((h) => `              <tr><th scope="row" class="holiday-nowrap">${h} in</th><td>${ruleGroups(r.rides.filter((x) => x.min === h)).map(([head, xs]) => { return xs.length ? `<span class="holiday-plan-step">${head ? `<strong>${e(head)}:</strong> ` : ""}${xs.map((x) => `${e(x.name)}${((notes) => (notes.length ? ` <small>(${e(notes.join("; "))})</small>` : ""))([x.note, x.max && `up to ${x.max} in`, r.table_closed && x.closed && today <= x.closed.until && r.table_closed].filter(Boolean))}`).join(", ")}</span>` : ""; }).join("")}</td></tr>`).join("\n");
  const anyList = (xs) => `<ul class="height-any">${xs.map((x) => `<li>${e(x.name)}${[x.card ?? x.short, x.closed && today <= x.closed.until ? x.closed.text : ""].filter(Boolean).map((v) => ` <small>${e(v)}</small>`).join("")}</li>`).join("")}</ul>`;
  // Two parks: a card each. One park: a short table, because its rule differs by ride.
  const anyBlock = r.parks.length > 1 ? `        <div class="holiday-cards height-any-cards">
${r.parks.map((p) => `          <article class="holiday-card${r.any_height[p].length > 12 ? " height-any-long" : ""}">
            <h3>${e(p)}: ${r.any_height[p].length} rides</h3>
            ${anyList(r.any_height[p].map(anyRide))}
          </article>`).join("\n")}
        </div>` : r.any_groups ? `        <div class="holiday-cards height-any-cards">
${r.any_groups.map(([id, title]) => [title, r.any_height[r.parks[0]].filter((x) => x.group === id)]).map(([title, xs]) => `          <article class="holiday-card">
            <h3>${e(title)}: ${xs.length} rides</h3>
            ${anyList(xs)}
          </article>`).join("\n")}
        </div>` : `        <div class="holiday-table-wrap">
          <table class="holiday-table">
            <caption>${e(r.any_caption ?? "No minimum height, but small kids need someone with them.")}</caption>
            <thead><tr><th scope="col">Ride</th><th scope="col" class="height-left">${e(r.any_head ?? "Needs someone 14 or older")}</th></tr></thead>
            <tbody>
${r.any_height[r.parks[0]].map((x) => `              <tr><th scope="row">${e(x.name)}</th><td>${x.rule ? e(x.rule) : x.with14_age ? `under age ${x.with14_age}` : `under ${x.with14} in`}${x.rule && x.closed && today <= x.closed.until ? `<small class="height-closed">${e(x.closed.text)}</small>` : ""}</td></tr>`).join("\n")}
            </tbody>
          </table>
        </div>`;
  const parkRows = (r.park_table ? r.parks : []).map((p) => `              <tr><th scope="row">${e(p)}<small>${parkCount(r, p, r.bands[0]).total} rides</small></th>${r.park_table.bands.map((b) => `<td>${parkCount(r, p, b).can}</td>`).join("")}</tr>`).join("\n");
  const parkTable = parkRows && `      <section class="container page-section" aria-labelledby="parks-title">
        <h2 id="parks-title">${e(r.park_table.title)}</h2>
        <p>${e(r.park_table.verdict)}</p>
        <div class="holiday-table-wrap">
          <table class="holiday-table height-parks">
            <caption>${e(r.park_table.caption)}</caption>
            <thead><tr><th scope="col">Park</th>${r.park_table.bands.map((b) => `<th scope="col">${e(bandLabel(r, r.bands.indexOf(b)))}</th>`).join("")}</tr></thead>
            <tbody>
${parkRows}
            </tbody>
          </table>
        </div>
        <p class="holiday-note">${e(r.park_table.note)}</p>
      </section>
`;
  const closedTable = closing.length ? `      <section class="container page-section" aria-labelledby="closed-title">
        <h2 id="closed-title">${r.count_open ? "Which rides are closed, and when?" : "Rides with posted closing dates"}</h2>
        <div class="holiday-table-wrap">
          <table class="holiday-table">
            <caption>${r.count_open ? `${e(r.resort)}'s list as of ${e(mdy(listRead))}. ${e(r.closures_line)}` : `Dates can change. All checked ${e(md(readOn(r.closures_facts)))}, ${readOn(r.closures_facts).slice(0, 4)}.`}</caption>
            <thead><tr><th scope="col">Ride</th><th scope="col" class="height-left">When it's closed</th></tr></thead>
            <tbody>
${closing.map((x) => `              <tr><th scope="row">${e(x.name)}${r.parks.length === 1 ? "" : `<small>${e(x.park ?? r.parks.find((p) => r.any_height[p].includes(x) || r.any_height[p].some((y) => y.name === x.name)))}</small>`}</th><td>${e(x.closed.text.replace(/^close[ds] (?=[A-Z])/, "").replace(/^./, (c) => c.toUpperCase()))}</td></tr>`).join("\n")}
            </tbody>
          </table>
        </div>
        <p class="holiday-note">${r.closures_extra ? `${e(r.closures_extra)} ` : ""}Source: ${sources(r.closures_facts)}.</p>
      </section>
` : "";
  const months = r.park_closed ? openDays(r.park_closed, today) : [];
  const c = r.park_closed, days = (runs) => `${dayCount(runs)} day${dayCount(runs) === 1 ? "" : "s"}`;
  const cell = (runs, none) => (runs.length ? [dayRuns(runs), `<small>${days(runs)}</small>`] : [none, ""]);
  // The list stops at its last posted date: that month always says so, or the days after it would look closed.
  const end = c && nth(Number(c.through.slice(8))), isLast = (m) => m.key === c.through.slice(0, 7);
  const monthNote = (m) => [m.key === today.slice(0, 7) && "from today", isLast(m) && `to the ${end}`].filter(Boolean).join(", ");
  // Closed days read "19-31" beside the month, never "closed January 19 to January 31": seo-qa reads a passed closure as stale.
  const openTable = c ? `      <section class="container page-section" aria-labelledby="park-closed-title">
        <h2 id="park-closed-title">${e(c.title)}</h2>
${months.length ? `        ${c.pattern && today <= c.pattern.until ? `<p>${e(c.pattern.text)}</p>
        ` : ""}<div class="holiday-table-wrap">
          <table class="holiday-table park-days">
            <caption>${e(c.caption)}</caption>
            <thead><tr><th scope="col">${c.through.slice(0, 4)}</th><th scope="col" class="height-left">Open, as posted</th><th scope="col" class="height-left">Closed</th></tr></thead>
            <tbody>
${months.map((m) => { const [o, on] = cell(m.open, "None"), [x, xn] = cell(m.closed, "None left"); return `              <tr><th scope="row">${m.month}${monthNote(m) ? `<small>${monthNote(m)}</small>` : ""}</th><td><strong>${o}</strong>${on}</td><td>${x}${xn}</td></tr>`; }).join("\n")}
            </tbody>
          </table>
        </div>
        <p class="holiday-note">${e(c.note)} ` : `        <p>${e(c.over)}</p>
        <p class="holiday-note">`}Source: ${sources(c.facts)} (read ${e(mdy(readOn(c.facts)))}).</p>
      </section>
` : "";
  // The same open days at the top of the answer box, for this month and the next.
  const openTop = months.length ? `        <div class="park-days-top">
          <p class="holiday-answer-figure"><span>Open days, from ${e(r.resort)}'s closing dates</span></p>
          <ul>${months.slice(0, 2).map((m) => `<li><strong>${m.month}${isLast(m) ? ` (to the ${end})` : ""}:</strong> ${dayRuns(m.open) || (isLast(m) ? `none left; the list ends there, so check ${e(r.resort)}'s calendar` : "none left")}</li>`).join("")}</ul>
          <p class="height-all"><a href="#park-closed-title">${months.length > 2 ? "More months, and why dates can change" : "Closed days, and why dates can change"}</a></p>
        </div>
` : "";
  const t = r.tickets;
  const parts = ([adults, kids, free], price = t.adult) => [`${adults} at ${usd(price)}`, kids && `${kids} at ${usd(t.child)}`, free && `${free} free`].filter(Boolean).join(", ");
  const ticketRows = (t.rows ?? []).map(([who, n, price]) => `              <tr><th scope="row">${e(who)}<small>${parts(n, price)}</small></th><td class="holiday-cost">${usd(ticketTotal(t, n, price))}</td></tr>`).join("\n");
  const ageRows = (t.ages ?? []).map(([who, what]) => `              <tr><th scope="row">${e(who)}</th><td>${e(what)}</td></tr>`).join("\n");
  const strollerRows = r.stroller.rows.map(([a, b]) => `              <tr><th scope="row">${e(a)}</th><td>${e(b)}</td></tr>`).join("\n");
  const notes = (r.dated_notes ?? []).filter(live);
  const bullets = r.bullets.map((b) => (typeof b === "string" ? { text: b } : b)).filter(live);
  const body = `    <main id="main" class="holiday-page brand-hero-beside">
      <section class="page-hero">
        <div class="container">
          <div class="brand-hero-grid">
          <div>
          <p class="eyebrow">${e(r.place)} · Theme park</p>
          <h1>${e(r.h1)}</h1>
          <p>${e(r.lead)}${o.shut.length ? ` ${o.shut.length} ${o.shut.length === 1 ? "is" : "are"} on the closed list: <a href="#closed-title">see&nbsp;which</a>.` : ""}</p>
          <p class="contributor-credit">By <a href="../${milesContributor.path}">${milesContributor.name}</a> (AI) · <a href="#how-we-check">checked&nbsp;${e(mdy(lastRead)).replaceAll(" ", "&nbsp;")}</a></p>
          </div>
          <!--park-hero-photo-->
          </div>
        </div>
      </section>
      <section id="holiday-answer" class="container answer-box height-box" aria-label="${openTop ? "Open days, and what your child can ride" : "What your child can ride"}">
${openTop}        <fieldset class="height-picker">
          <legend>How tall is your child, in inches?</legend>
${radios}
          <p class="height-hint">Between sizes? Round down. Two kids? Check both.</p>
          <div class="height-panels">
${panels}
          </div>
        </fieldset>
        <div class="height-side">
          <ul>
${bullets.map((b) => `            <li>${b.text}</li>`).join("\n")}
${r.count_open ? "" : `            <li><strong>Closed rides:</strong> our counts include rides that may be shut for repairs. ${closing.length ? `<a href="#closed-title">${closing.length} ${closing.length === 1 ? "ride has" : "rides have"} posted dates</a>. ` : ""}${r.closures_line} ${r.checked_line ? e(r.checked_line) : `All checked ${e(md(lastRead))}, ${lastRead.slice(0, 4)}.`}</li>
`}          </ul>
        </div>
      </section>
${openTable}${parkTable || ""}${closedTable}      <section class="container page-section" aria-labelledby="heights-title">
        <h2 id="heights-title">${e(r.heights_title ?? "Every ride with a height rule")}</h2>
        <div class="holiday-table-wrap">
          <table class="holiday-table">
            <caption>${e(r.heights_caption)}</caption>
            <thead><tr><th scope="col">Height</th><th scope="col" class="height-left">Rides</th></tr></thead>
            <tbody>
${heightRows}
            </tbody>
          </table>
        </div>
        <p class="holiday-note">${e(r.also)} Source: ${sources(r.heights_facts)} (read ${e(mdy(readOn(r.heights_facts)))}).</p>
${(r.heights_notes ?? []).map((x) => `        <p>${x}</p>\n`).join("")}${notes.filter((x) => x.section === "heights").map((x) => `        <p>${x.text}</p>`).join("\n")}
      </section>
      <section class="container page-section" aria-labelledby="any-title">
        <h2 id="any-title">${e(r.any_title)}</h2>
${anyBlock}
${(r.any_notes ?? []).map((x) => `        <p>${x}</p>\n`).join("")}        <p class="holiday-note">${r.any_note ? `${e(r.any_note)} ` : ""}Sources: ${sources(r.any_facts)} (read ${e(mdy(readOn(r.any_facts)))}).</p>
${notes.filter((x) => !["heights", "tickets"].includes(x.section)).map((x) => `        <p>${x.text}</p>`).join("\n")}
      </section>
      <section class="container page-section" aria-labelledby="stroller-title">
        <h2 id="stroller-title">${e(r.stroller.title)}</h2>${r.stroller.verdict ? `
        <p>${e(r.stroller.verdict)}</p>` : ""}
        <div class="holiday-table-wrap">
          <table class="holiday-table">
            <caption>${e(r.stroller.caption)}</caption>
            <thead><tr><th scope="col">Option</th><th scope="col" class="height-left">${r.stroller.verdict ? "Cost or rule" : "Fee"}</th></tr></thead>
            <tbody>
${strollerRows}
            </tbody>
          </table>
        </div>
        <ul class="holiday-picks">
${r.stroller.notes.map((n) => `          <li>${e(n)}</li>`).join("\n")}
        </ul>
        <p class="holiday-note">Sources: ${sources(r.stroller.facts)} (read ${e(mdy(readOn(r.stroller.facts)))}).</p>
      </section>
      <section class="container page-section" aria-labelledby="ticket-title">
        <h2 id="ticket-title">When does a child need a ticket?</h2>
        <p>${e(t.intro)}</p>
${ageRows ? `        <div class="holiday-table-wrap">
          <table class="holiday-table">
            <caption>${e(t.ages_caption)}</caption>
            <thead><tr><th scope="col">Child</th><th scope="col" class="height-left">Ticket</th></tr></thead>
            <tbody>
${ageRows}
            </tbody>
          </table>
        </div>
` : ""}${ticketRows ? `        <div class="holiday-table-wrap">
          <table class="holiday-table">
            <caption>${e(t.caption)}</caption>
            <thead><tr><th scope="col">Family</th><th scope="col">${e(t.total_head)}</th></tr></thead>
            <tbody>
${ticketRows}
            </tbody>
          </table>
        </div>
` : ""}${notes.filter((x) => x.section === "tickets").map((x) => `        <p>${x.text}</p>\n`).join("")}        <p class="holiday-note">${e(t.note)} Sources: ${sources(t.facts)} (read ${e(mdy(readOn(t.facts)))}).</p>
      </section>
      <section class="container page-section" aria-labelledby="tips-title">
        <h2 id="tips-title">${e(r.tips_title)}</h2>
        <div class="holiday-cards height-tips">
${r.tips.map(([h, text]) => `          <article class="holiday-card">
            <h3>${e(h)}</h3>
            <p>${e(text)}</p>
          </article>`).join("\n")}
        </div>
        <p class="holiday-note">Sources: ${sources(r.tips_facts)} (read ${e(mdy(readOn(r.tips_facts)))}).</p>
      </section>
      <section class="container page-section" aria-labelledby="more-title">
        <h2 id="more-title">${e(r.links_title)}</h2>
        <p>${r.links.map(([href, text]) => `<a href="${e(href)}">${e(text)}</a>`).join(" · ")}</p>
      </section>
      <section class="container trust-panel" id="how-we-check" aria-label="How we check">
        <p><strong>How we check:</strong> ${r.check_line ? e(r.check_line) : `heights, prices and ages come from ${e(r.resort)}'s own pages (last read ${e(md(lastRead))}, ${lastRead.slice(0, 4)}).`}${r.check_note ? ` ${e(r.check_note)}` : ""} We have not visited for this page. ${e(r.resort)} can change a rule at any time, so check its page before you go.</p>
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
          <figcaption>${e(r.hero.caption)} Photo: ${e(img.artist.replace(/^myself \(User:(.+)\)$/, "$1"))} via <a href="${e(img.source_page)}">Wikimedia Commons</a>, ${publicDomain ? e(img.license === "CC0" ? "CC0 public domain dedication" : img.license) : `<a class="holiday-nowrap" href="${e(img.license_url)}">${e(img.license)}</a>`}. Resized and cropped.</figcaption>`;
  // As on the free museum day pages: beside the h1 from 1024px, a banner under the answer box below that.
  return withLinkPreview(placeSitePageHero(html, path, photo("lazy")), path).replace("<!--park-hero-photo-->", () => `<figure class="licensed-photo brand-hero-photo">
          ${photo("eager")}
          </figure>`);
}

export function writeThemeParkPages(writeSite, today = easternDate()) {
  for (const slug of THEME_PARKS) writeSite(themeParkPath(slug), themeParkPage(slug, today));
}
