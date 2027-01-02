// Family hotel rooms by bed setup, one page per city (owner D60, 2026-11-28; NYC demand FT-RES-197 in
// docs/research/nyc-family-stay-demand-2026-11-27.md, other cities FT-RES-199 in room-setups-cities-demand-2026-11-28.md).
// One page per city JSON in ROOM_SETUP_FILES: one section per room type, one card per hotel. City wording, hero photo,
// related links and the price receipts live in the JSON `page` block, so a new city is a new JSON file, not new code.
// Room facts were read on the hotel's own page or a named booking-site listing (each card links its source and says which).
// Prices are Google Hotels estimates for a family of 4 (2 adults + kids 5 and 8), one 1-night search per night of the
// city's stated weekend (`weekend`; receipts in `page.price_receipts`). Google does not say which room it
// priced, so the price is the cheapest room Google showed for 4, not necessarily the family room on the card. Prices drop
// 7 days before the first night (tools/this-week.mjs re-renders the page daily).
import { withInterviewBox } from "./interview-box.mjs";
import { readFileSync, existsSync } from "node:fs";
import { contributorCredit } from "./contributors.mjs";
import { siteHeader, siteEnd, addHolidayLink } from "./site-chrome.mjs";
import { readableText } from "./readable-text.mjs";
import { withLinkPreview } from "./link-previews.mjs";
import { readReceipt, dollars } from "./google-hotel-samples.mjs";
import { easternDate } from "./sitemap.mjs";

// One file per city, in the order the cities were built.
export const ROOM_SETUP_FILES = ["nyc-room-setups.json", "chicago-room-setups.json", "orlando-room-setups.json", "las-vegas-room-setups.json", "san-diego-room-setups.json", "boston-room-setups.json", "washington-dc-room-setups.json"];
export const loadRoomSetups = (file) => JSON.parse(readFileSync(new URL(`./${file}`, import.meta.url), "utf8"));
export const allRoomSetups = () => ROOM_SETUP_FILES.map(loadRoomSetups);
export const roomSetupsUrlOf = (data) => `https://familytripwise.com/${data.path}`;
export const roomSetupsUrls = () => allRoomSetups().map(roomSetupsUrlOf);
// Missing receipt files are skipped (a city can be built before its prices are pulled: the page then says "check live").
export const roomSetupSearches = (data) => (data.page.price_receipts ?? []).filter((file) => existsSync(new URL(`../../docs/research/${file}`, import.meta.url))).flatMap((file) => readReceipt(file).searches);
const KINDS = { official: "Hotel's own page", booking: "Booking-site listing", press: "Trade press" };
const PAGE_FIELDS = ["city", "short", "title", "description", "schema_name", "eyebrow", "h1", "lead", "catch", "hero", "related"];
const HERO_FIELDS = ["src", "width", "height", "alt", "caption", "source_url", "source_label", "license_url", "license_label"];
const FIELDS = ["id", "name", "area", "price_title", "setups", "room", "beds", "sleeps", "size", "door", "bathrooms", "kitchen", "breakfast", "connecting", "crib", "catch", "source"];

// A later re-read of some sources (a source may carry its own read_on up to this date).
const lastRead = (data) => data.latest_read_on ?? data.read_on;
const sourcesOf = (h) => [h.source, h.source2, h.source3, h.source4, h.source5].filter(Boolean);
// Seasonal wording: a string, or steps [{ text, until }, ..., { text }] where each step shows before its `until` day.
export const datedText = (v, today) => (Array.isArray(v) ? v.find((step) => !step.until || today < step.until)?.text ?? "" : v ?? "");
// Optional per city: every hotel carries `extras` (short fee + parking line) for the table's third column, or none does.
export function validateRoomSetups(data) {
  const withExtras = data.hotels.filter((h) => h.extras).length;
  if (withExtras && (withExtras !== data.hotels.length || !data.page.extras_note)) throw new Error(`${data.path}: extras must cover every hotel and page.extras_note`);
  for (const h of data.hotels) if (Array.isArray(h.pool) && (!h.pool.length || h.pool.some((s) => !s.text) || h.pool.at(-1).until || h.pool.slice(0, -1).some((s) => !s.until))) throw new Error(`${h.id}: pool steps need text, an until on every step but the last`);
  if (!/^where-to-stay\/[a-z0-9-]+-family-hotel-rooms\.html$/.test(data.path ?? "")) throw new Error(`bad path ${data.path}`);
  for (const f of PAGE_FIELDS) if (data.page?.[f] === undefined || data.page[f] === "") throw new Error(`${data.path}: page.${f} missing`);
  for (const f of HERO_FIELDS) if (data.page.hero[f] === undefined || data.page.hero[f] === "") throw new Error(`${data.path}: page.hero.${f} missing`);
  if (data.page.title.length > 60) throw new Error(`${data.path}: title over 60 characters`);
  if (!data.page.related.length || data.page.related.some((r) => !Array.isArray(r) || r.length !== 2 || !r[0] || !r[1])) throw new Error(`${data.path}: page.related must be [url, text] pairs`);
  // Labels say "family of 4" and night() matches 2-adult searches: the party must be the D39 default, 2 adults + 2 kids.
  if (data.party?.adults !== 2 || data.party.child_ages?.length !== 2 || !data.party.child_ages.every((a) => Number.isInteger(a) && a >= 0 && a < 18)) throw new Error(`${data.path}: party must be 2 adults + 2 child ages (family of 4)`);
  const iso = /^\d{4}-\d{2}-\d{2}$/;
  for (const [k, v] of [["weekend.fri", data.weekend?.fri], ["weekend.sat", data.weekend?.sat], ["read_on", data.read_on], ...(data.booked?.length ? [["booked_read_on", data.booked_read_on]] : [])]) if (!iso.test(v ?? "")) throw new Error(`${data.path}: ${k} must be YYYY-MM-DD`);
  if (!data.weekend.label) throw new Error(`${data.path}: weekend.label missing`);
  if (!/^\.\.\/images\/[a-z0-9-]+\.webp$/.test(data.page.hero.src) || !existsSync(new URL(`../../site/${data.page.hero.src.slice(3)}`, import.meta.url))) throw new Error(`${data.path}: hero.src ${data.page.hero.src} not found under site/images`);
  for (const t of data.page.top_picks ?? []) if (!t.for || !t.why || !data.hotels.some((h) => h.id === t.id)) throw new Error(`${data.path}: top_picks need a known hotel id, for and why`);
  const ids = new Set();
  for (const h of data.hotels) {
    for (const f of FIELDS) if (h[f] === undefined || h[f] === "") throw new Error(`${h.id ?? "hotel"}: missing ${f}`);
    if (ids.has(h.id)) throw new Error(`duplicate ${h.id}`);
    ids.add(h.id);
    for (const s of h.setups) { if (!data.setups[s]) throw new Error(`${h.id}: unknown setup ${s}`); if (!h.notes?.[s]) throw new Error(`${h.id}: no ${s} note`); }
    for (const src of [...sourcesOf(h), h.reported].filter(Boolean)) if (!/^https:\/\//.test(src.url) || !src.label) throw new Error(`${h.id}: bad source`);
    for (const src of sourcesOf(h)) if (!KINDS[src.kind]) throw new Error(`${h.id}: unknown source kind`);
    for (const src of sourcesOf(h)) if (src.read_on !== undefined && (!iso.test(src.read_on) || src.read_on > lastRead(data))) throw new Error(`${h.id}: source read_on must be YYYY-MM-DD, not after the page's read_on`);
  }
  for (const s of Object.keys(data.setups)) if (!data.sections[s]) throw new Error(`missing section ${s}`);
  for (const b of data.booked ?? []) {
    for (const f of ["party", "when", "stay", "what", "label", "url"]) if (!b[f]) throw new Error(`booked row: missing ${f}`);
    if (!/^https:\/\/www\.(reddit|tripadvisor)\.com\//.test(b.url)) throw new Error(`booked row: ${b.url} is not a Reddit or Tripadvisor post`);
    if (b.hotel && !ids.has(b.hotel)) throw new Error(`booked row: unknown hotel ${b.hotel}`);
  }
  return data;
}

const etDay = (stamp) => new Intl.DateTimeFormat("en-CA", { timeZone: "America/New_York", year: "numeric", month: "2-digit", day: "2-digit" }).format(new Date(stamp.replace(" +00:00", "Z").replace(" ", "T")));
// One night: the hotel's own keyword search (its exact Google title in `matched`), newest day first. If that day's searches
// show no price, the night is unpriced: an older figure is never carried forward. Two keywords on one day: the first one
// counts and the second only fills a missing price, as on the hotel pages (weekend-hotel-samples.mjs).
const listedPrice = (search, title) => {
  const rows = search.matched.filter((row) => row.title === title);
  return rows.length === 1 && !rows[0].is_paid && rows[0].currency === "USD" && Number.isInteger(rows[0].price) && rows[0].price > 0 ? rows[0].price : null;
};
function night(all, title, checkIn, kids, fill = false) {
  const found = all.filter((s) => s.nights === 1 && s.check_in === checkIn && s.party.adults === 2 && s.party.child_ages.join() === kids.join() && (s.matched ?? []).some((row) => row.title === title));
  // page.fill_from_shared: as on the hotel page, when the hotel's own search shows no price (or came back empty), any other
  // search for that night and family that lists the exact title fills the gap, unless it is older than the hotel's own search.
  const shared = () => {
    if (!fill) return null;
    const after = found.map((s) => etDay(s.checked_at)).sort().at(-1) ?? "";
    const other = all.filter((s) => s.nights === 1 && s.check_in === checkIn && s.party.adults === 2 && s.party.child_ages.join() === kids.join())
      .map((s) => ({ price: listedPrice({ matched: s.results ?? [] }, title), seen: etDay(s.checked_at), at: s.checked_at }))
      .filter((x) => x.price !== null && x.seen >= after).sort((a, b) => b.seen.localeCompare(a.seen) || a.at.localeCompare(b.at))[0];
    return other ? { price: other.price, seen: other.seen } : null;
  };
  if (!found.length) return shared();
  // A search made for another hotel can list this one too (a "Residence Inn" search matches 17 Boston titles). When this
  // hotel has a search that matched it alone, only those count; a shared search is used only when there is nothing else.
  const alone = found.filter((s) => s.matched.length === 1), own = alone.length ? alone : found;
  const newest = own.map((s) => etDay(s.checked_at)).sort().at(-1);
  const sameDay = own.filter((s) => etDay(s.checked_at) === newest).sort((a, b) => a.checked_at.localeCompare(b.checked_at));
  const hit = sameDay.find((s) => listedPrice(s, title) !== null);
  return hit ? { price: listedPrice(hit, title), seen: newest } : shared();
}
export function roomSetupPrice(data, hotel, today, all = roomSetupSearches(data)) {
  const drop = new Date(Date.parse(`${data.weekend.fri}T12:00:00Z`) - 7 * 86400000).toISOString().slice(0, 10);
  if (today >= drop) return null;
  const fill = Boolean(data.page?.fill_from_shared) && !hotel.no_price;
  const fri = night(all, hotel.price_title, data.weekend.fri, data.party.child_ages, fill), sat = night(all, hotel.price_title, data.weekend.sat, data.party.child_ages, fill);
  if (!fri && !sat) return null;
  const both = Boolean(fri && sat);
  return { fri, sat, both, average: both ? Math.round((fri.price + sat.price) / 2) : (fri ?? sat).price, total: both ? fri.price + sat.price : null, seen: [fri, sat].filter(Boolean).map((n) => n.seen).sort().at(-1) };
}

const rank = (p) => (p ? (p.both ? 0 : 1e6) + p.average : 1e9);
const e = (v) => String(readableText(v)).replaceAll("&", "&amp;").replaceAll("<", "&lt;").replaceAll(">", "&gt;").replaceAll('"', "&quot;").replaceAll("'", "&#39;");
// City wording typed in the JSON `page` block is escaped as written (no readableText rewrites, e.g. a photographer's name).
const raw = (v) => String(v).replaceAll("&", "&amp;").replaceAll("<", "&lt;").replaceAll(">", "&gt;");
const rawAttr = (v) => raw(v).replaceAll('"', "&quot;");
const link = (u, t) => `<a href="${e(u)}">${e(t)}</a>`;
const monthDay = (iso) => new Date(`${iso}T12:00:00Z`).toLocaleDateString("en-US", { month: "short", day: "numeric", timeZone: "UTC" });
const longDate = (iso) => new Date(`${iso}T12:00:00Z`).toLocaleDateString("en-US", { month: "long", day: "numeric", year: "numeric", timeZone: "UTC" });
const nightText = (p) => p.both ? `≈\u00a0${dollars(p.average)} a\u00a0night` : `≈\u00a0${dollars(p.average)} a\u00a0night (${p.fri ? "Friday" : "Saturday"} only)`;
const cellText = (p) => p.both ? `≈ ${dollars(p.average)}` : `≈ ${dollars(p.average)} (${p.fri ? "Fri" : "Sat"} only)`;
const dayList = (days) => { const u = [...new Set(days)].sort(); if (!u.length) return ""; const parts = u.map((d, i) => i && d.slice(0, 7) === u[i - 1].slice(0, 7) ? String(Number(d.slice(8))) : monthDay(d)); return parts.length < 2 ? parts[0] : `${parts.slice(0, -1).join(", ")} and ${parts.at(-1)}`; };
const seenDays = (p) => [...new Set([p.fri, p.sat].filter(Boolean).map((n) => n.seen))].sort().map(monthDay).join(" and ");
const priceNote = (data, p) => p.both ? `${dollars(p.total)} for ${data.weekend.label}. Seen ${seenDays(p)}.` : `${data.weekend.label}; Google showed one night only. Seen ${seenDays(p)}.`;
const partyShort = (data) => `${data.party.adults} adults + kids ${data.party.child_ages.join(", ")}`;
const partyLong = (data) => { const a = data.party.child_ages; return `${data.party.adults} adults and kids ${a.length < 2 ? a[0] : `${a.slice(0, -1).join(", ")} and ${a.at(-1)}`}`; };
const reportedLine = (r) => `<p class="london-note"><strong>${e(r.who ?? "A family reported")}:</strong> ${e(r.text)} ${link(r.url, r.label)} (a forum post, not checked by us).</p>`;

// Two charges (a hotel fee and paid parking): add them up for the reader. One charge is already the total.
function extrasTotal(data, h) {
  if (data.page.extras_total === false) return ""; // a city where most families come without a car
  const amounts = [...h.extras.matchAll(/\$(\d+)(?!\d*–)/g)].map((m) => Number(m[1]));
  return /^Fee /.test(h.extras) && amounts.length === 2 ? `<br><strong>≈\u00a0$${amounts[0] + amounts[1]} extra</strong>` : "";
}
const extrasCell = (data, h) => h.extras ? `${h.extras.split(" · ").map((part) => e(part[0].toUpperCase() + part.slice(1)).replaceAll(" $", "\u00a0$")).join("<br>")}${extrasTotal(data, h)}` : "Not stated";
function card(data, h, p, today) {
  const price = p ? `<strong>${e(nightText(p))}</strong>. ${e(priceNote(data, p))}` : h.no_price_note ? e(h.no_price_note) : h.no_price ? "Check live rate with the hotel." : "Check live rate: no current Google price for a family of 4.";
  const shown = [["Where", h.area], ["Family room", h.room], ["Price", null], ["Beds", h.beds], ["Sleeps", h.sleeps], ...(h.fee ? [["Hotel fee and parking", h.fee]] : []), ...(h.pool ? [["Pool", datedText(h.pool, today)]] : [])].filter(([, v]) => v !== "Not stated");
  const more = [["Size", h.size], ["Separate bedroom", h.door], ["Bathrooms", h.bathrooms], ["Kitchen", h.kitchen], ["Breakfast", h.breakfast], ["Connecting rooms", h.connecting], ["Crib", h.crib]];
  const stated = more.filter(([, v]) => v !== "Not stated"), missing = [...more, ["Sleeps", h.sleeps]].filter(([, v]) => v === "Not stated").map(([k]) => k.toLowerCase());
  const li = ([k, v]) => `<li><strong>${e(k)}:</strong> ${v === null ? price : e(v)}</li>`;
  // A source read earlier than the page's read_on carries its own `read_on`; the footer then dates each source.
  const list = sourcesOf(h), dates = [...new Set(list.map((s) => s.read_on ?? data.read_on))];
  const srcs = list.map((s) => `${link(s.url, s.label)} (${e(KINDS[s.kind].toLowerCase())}${dates.length > 1 ? `, read ${e(longDate(s.read_on ?? data.read_on))}` : ""})`).join(" · ");
  const readLine = dates.length > 1 ? `Sources: ${srcs}.` : `Read ${e(longDate(dates[0]))}: ${srcs}.`;
  return `<section id="${e(h.id)}" class="london-room"><h2>${e(h.name)}</h2><ul class="room-facts">${shown.map(li).join("")}<li><strong>The catch:</strong> ${e(h.catch)}</li></ul>${h.reported ? reportedLine(h.reported) : ""}<details class="how-checked"><summary>More room facts and sources</summary><ul class="room-facts">${stated.map(li).join("")}${missing.length ? `<li><strong>Not stated:</strong> ${e(missing.join(", "))}. Ask the hotel.</li>` : ""}</ul><p>${readLine}</p></details></section>`;
}

// Pages with fee data (`extras`) say "hotel's cheapest room" beside each price, so it is not read as the price of the named room.
function setupSection(data, key, hotels, prices, basis) {
  const label = data.hotels.some((h) => h.extras) ? "hotel's cheapest room " : "";
  const sec = data.sections[key];
  const list = hotels.filter((h) => h.setups.includes(key)).sort((a, b) => rank(prices[a.id]) - rank(prices[b.id]));
  const item = (h) => `<li>${link(`#${h.id}`, h.name)} · ${e(h.area)}: ${e(h.notes[key])}${prices[h.id] ? ` · ${e(label)}<strong>${e(nightText(prices[h.id]))}</strong>` : " · check live rate"}</li>`;
  return `<section id="${e(key)}"><h2>${e(data.setups[key].title)}</h2><p>${e(sec.intro)}${key === "sleeps5" ? " Prices are for 4; check the live rate for your party." : ""}</p><ul>${list.map(item).join("")}</ul><p><strong>Check before booking:</strong> ${e(sec.check)}</p>${sec.reported ? `${reportedLine(sec.reported)}${basis ? `<p class="london-source">${e(basis)}</p>` : ""}` : ""}</section>`;
}

// Optional per city: `page.top_picks` [{ id, for, why }], a short "start here" list above the full table.
function topPicks(data, prices) {
  const picks = data.page.top_picks ?? [];
  if (!picks.length) return "";
  const item = (t) => { const h = data.hotels.find((x) => x.id === t.id), p = prices[t.id]; return `<li><strong>${e(t.for)}:</strong> ${link(`#${h.id}`, h.name)}. ${e(t.why)}${p ? ` The hotel's cheapest room for 4 is <strong>${e(nightText(p))}</strong>; check the rate for this one.` : " Check its live rate."}</li>`; };
  return `<section id="start-here"><h2>Short on time? Start with these</h2><ul>${picks.map(item).join("")}</ul><p class="london-source">Our picks for beds, breakfast and fees, from listings, not stays.</p></section>\n`;
}

// Optional per city (`page.rooms_for_5`, G24): a plain answer to "which hotels have one room for 5, and what does it cost",
// high on the page, with a small table. Prices stay the hotel's cheapest room for 4 (never called the price of this room or of 5).
function roomsForFive(data, prices) {
  if (!data.page.rooms_for_5) return "";
  const list = data.hotels.filter((h) => h.setups.includes("sleeps5")).sort((a, b) => rank(prices[a.id]) - rank(prices[b.id]));
  if (!list.length) return "";
  const c = data.page.short;
  const ps = list.filter((h) => prices[h.id]?.both).map((h) => prices[h.id].average);
  const reads = [...new Set(list.flatMap((h) => sourcesOf(h).map((s) => s.read_on ?? data.read_on)))].sort();
  const readText = reads.length === 1 ? longDate(reads[0]) : `${longDate(reads[0])} to ${longDate(reads.at(-1))}`;
  // Hotels that give only a hotel-wide guest limit (not tied to a room type) stay out of the count but are named under the table.
  const wide = data.hotels.filter((h) => !h.setups.includes("sleeps5") && /hotel's limit/i.test(h.sleeps ?? ""));
  const wideLine = wide.length ? `<p>${wide.length} more (${wide.map((h) => link(`#${h.id}`, h.name)).join(", ")}) give only a hotel-wide limit (${e([...new Set(wide.map((h) => (h.sleeps.match(/up to \d+ a room/i) ?? ["a per-room limit"])[0].toLowerCase()))].join(" or "))}), not by room type. Ask which room fits 5.</p>` : "";
  const fees = list.some((h) => h.extras); // cities that list hotel fees and parking (Las Vegas): show them next to the price
  const price = ps.length ? ` Their cheapest room for 4 starts at <strong>≈\u00a0${e(dollars(Math.min(...ps)))} a\u00a0night</strong> (${e(data.weekend.label)})${fees ? ", and the hotel fee and parking in the table may be extra" : ""}. Check the live rate for 5 in the room you want.` : " Check live rates for 5.";
  const seenList = list.map((h) => prices[h.id]?.seen).filter(Boolean);
  const row = (h) => `<tr><th scope="row">${link(`#${h.id}`, h.name)}<small>${e(h.area)}</small></th><td data-label="Room">${e(h.room5 ?? h.room)}</td><td data-label="Most guests">${e(h.sleeps5 ?? h.sleeps)}</td><td data-label="Cheapest room for 4, a night">${prices[h.id] ? `<strong>${e(cellText(prices[h.id]))}</strong>` : "Check live rate"}</td>${fees ? `<td data-label="Hotel fee + parking">${extrasCell(data, h)}</td>` : ""}</tr>`;
  // Long lists (more than 5) show the 4 cheapest, the rest folded, so the answer stays short on a phone.
  const first = list.length > 5 ? list.slice(0, 4) : list, rest = list.slice(first.length);
  const oneNight = list.length > 5 && list.some((h) => prices[h.id] && !prices[h.id].both);
  const tableOf = (hs, label, cap) => `<div class="london-scroll" tabindex="0" role="region" aria-label="${e(label)}"><table class="london-comparison london-rooms">${cap ? `<caption>"Most guests" is what the hotel or a booking listing says, which may count a sofa bed.${seenList.length ? " Price: US dollars a night, the hotel's cheapest room Google showed for a family of 4, not this room or 5 people. Not quotes." : ""}${oneNight ? " One-night prices come last." : ""}</caption>` : `<caption>Same basis as the table above: the hotel's cheapest room for 4, not this room or 5 people.</caption>`}<thead><tr><th scope="col">Hotel</th><th scope="col">Room</th><th scope="col">Most guests</th><th scope="col">Cheapest room for 4, a night</th>${fees ? `<th scope="col">Hotel fee + parking</th>` : ""}</tr></thead><tbody>${hs.map(row).join("")}</tbody></table></div>`;
  return `<section id="rooms-for-5"><h2>Which ${e(c)} hotels have one room for 5?</h2><p>${list.length} of these ${data.hotels.length} hotels list one room or suite for 5 or more.${price}</p>${tableOf(first, `${c} hotel rooms for 5`, true)}${rest.length ? `<details class="how-checked"><summary>${rest.length} more ${e(c)} hotels with a room for 5</summary>${tableOf(rest, `More ${c} hotel rooms for 5`, false)}</details>` : ""}${wideLine}<p class="london-source">Room facts read ${e(readText)}; ${seenList.length ? `prices seen ${e(dayList(seenList))}, ${e([...seenList].sort().at(-1).slice(0, 4))}.` : "no current prices."} ${fees && data.page.extras_note ? `${e(data.page.extras_note)} ` : ""}Beds and sources are on each hotel's card. Book for everyone, kids included, and ask whether the sofa bed is counted.</p></section>\n`;
}

function bookedSection(data) {
  const rows = [...(data.booked ?? [])].sort((a, b) => Number(!a.hotel || /not stated/i.test(a.when)) - Number(!b.hotel || /not stated/i.test(b.when)));
  if (!rows.length) return "";
  const stay = (b) => b.hotel ? `${e(b.stay)} ${link(`#${b.hotel}`, "(see hotel)")}` : e(b.stay);
  const table = (list, label) => `<div class="london-scroll" tabindex="0" role="region" aria-label="${e(label)}"><table class="london-comparison london-rooms"><caption>Parents' trip reports and forum posts, paraphrased. Follow the link for the full post.</caption><thead><tr><th scope="col">Family</th><th scope="col">Where they stayed</th><th scope="col">What they said</th><th scope="col">Post</th></tr></thead><tbody>${list.map((b) => `<tr><th scope="row">${e(b.party)}<small>${e(b.when)}</small></th><td data-label="Where they stayed">${stay(b)}</td><td data-label="What they said">${e(b.what)}</td><td data-label="Post">${link(b.url, b.label)}</td></tr>`).join("")}</tbody></table></div>`;
  const first = rows.slice(0, 4), rest = rows.slice(4);
  const c = data.page.short;
  return `<section id="booked"><h2>What ${e(c)} families actually booked</h2><p>${rows.length} families' own posts about recent trips, in our words. Posts read by ${e(monthDay(data.booked_read_on))}, ${e(data.booked_read_on.slice(0, 4))}; we did not check what they say.</p>${table(first, `What ${c} families booked`)}${rest.length ? `<details class="how-checked"><summary>${rest.length} more family stays</summary>${table(rest, `More ${c} family stays`)}</details>` : ""}</section>`;
}

// Earliest source read on the page: when older than read_on, the page dates its facts as a range, not one day.
const readRange = (data) => {
  const first = data.hotels.flatMap((h) => sourcesOf(h)).filter(Boolean).map((s) => s.read_on ?? data.read_on).sort()[0];
  return first && first < data.read_on ? first : null;
};
export function roomSetupsPage(data, today = process.env.FT_BUILD_DATE || easternDate()) {
  return withInterviewBox(data.path, roomSetupsPageBody(data, today), today);
}

function roomSetupsPageBody(data, today) {
  validateRoomSetups(data);
  const early = readRange(data), booking = data.hotels.some((h) => sourcesOf(h).some((s) => s?.kind === "booking"));
  const where = booking ? "on each hotel's page or a named booking site" : "on each hotel's own page";
  const pg = data.page, url = roomSetupsUrlOf(data), path = data.path, hero = pg.hero;
  const all = roomSetupSearches(data);
  const prices = Object.fromEntries(data.hotels.map((h) => [h.id, roomSetupPrice(data, h, today, all)]));
  const priced = data.hotels.filter((h) => prices[h.id]);
  const sorted = [...data.hotels].sort((a, b) => rank(prices[a.id]) - rank(prices[b.id]));
  const both = priced.map((h) => prices[h.id]).filter((p) => p.both).map((p) => p.average);
  const seen = priced.map((h) => prices[h.id].seen).sort();
  const bothSeen = priced.map((h) => prices[h.id]).filter((p) => p.both).flatMap((p) => [p.fri.seen, p.sat.seen]);
  const seenYear = seen.at(-1)?.slice(0, 4) ?? "";
  const n = data.hotels.length, keys = Object.keys(data.setups);
  const count = (k) => data.hotels.filter((h) => h.setups.includes(k)).length;
  const title = pg.title, hasExtras = data.hotels.some((h) => h.extras);
  const season = pg.season_note && today < pg.season_note.until ? `<p class="price-catch"><strong>${raw(pg.season_note.label)}:</strong> ${raw(pg.season_note.text)}</p>` : "";
  const description = pg.description.replaceAll("{n}", n);
  const glance = priced.length && both.length
    ? `<p class="price-answer-label">Family of 4 (${e(partyShort(data))}) · ${e(data.weekend.label)}</p><p class="price-figure">About ${e(dollars(Math.min(...both)))}–${e(dollars(Math.max(...both)))} a\u00a0night</p>${hasExtras ? `<p class="price-basis">Cheapest 4-person room at ${both.length} hotels Google priced both nights, seen ${e(dayList(bothSeen))}, ${e(seenYear)}. Estimate, maybe not the family room; taxes, hotel fees may be extra.</p>` : `<p class="price-basis">Cheapest room Google showed for 4 · seen ${e(seen[0] === seen.at(-1) ? monthDay(seen[0]) : `${monthDay(seen[0])}–${seen[0].slice(0, 7) === seen.at(-1).slice(0, 7) ? seen.at(-1).slice(8).replace(/^0/, "") : monthDay(seen.at(-1))}`)}, ${e(seenYear)} · maybe not the family room · estimate, taxes and fees may be extra${priced.some((h) => !prices[h.id].both) ? " · Friday-only or Saturday-only prices left out" : ""}.</p>`}`
    : `<p class="price-answer-label">Family of 4 (${e(partyShort(data))})</p><p class="price-figure">Check live rates</p><p class="price-basis">No current Google prices for these hotels. Enter every child's age when you search.</p>`;
  const from = (k) => { if (hasExtras) return ""; const ps = data.hotels.filter((h) => h.setups.includes(k) && prices[h.id]?.both).map((h) => prices[h.id].average); return ps.length ? `, from ≈\u00a0${dollars(Math.min(...ps))}` : ""; };
  const anchor = (k) => (k === "sleeps5" && pg.rooms_for_5 ? "rooms-for-5" : k);
  const picks = keys.map((k) => `<li><span class="pick-chip">${e(data.setups[k].short)}</span> <span>${link(`#${anchor(k)}`, `${count(k)} hotel${count(k) === 1 ? "" : "s"}`)}${e(from(k))}</span></li>`).join("");
  const table = `<div class="london-scroll" tabindex="0" role="region" aria-label="${e(pg.short)} family hotel rooms compared"><table class="london-comparison london-rooms"><caption>${priced.length ? `Price: US dollars a night, cheapest room Google showed for a family of 4, ${e(data.weekend.label)}. Not quotes.` : "Room types and beds. Check live rates."}</caption><thead><tr><th scope="col">Hotel</th><th scope="col">Cheapest room for 4, a night</th>${hasExtras ? `<th scope="col">Hotel fee + parking</th>` : ""}<th scope="col">Family room</th><th scope="col">Sleeps</th></tr></thead><tbody>${sorted.map((h) => `<tr><th scope="row">${link(`#${h.id}`, h.name)}<small>${e(h.area)}</small></th><td data-label="Cheapest room for 4, a night">${prices[h.id] ? `<strong>${e(cellText(prices[h.id]))}</strong>` : "Check live rate"}</td>${hasExtras ? `<td data-label="Hotel fee + parking">${extrasCell(data, h)}</td>` : ""}<td data-label="Family room">${e(h.room)}</td><td data-label="Sleeps">${e(h.sleeps)}</td></tr>`).join("")}</tbody></table></div>`;
  const schema = { "@context": "https://schema.org", "@type": "WebPage", name: pg.schema_name, url, description };
  return withLinkPreview(`<!doctype html><html lang="en"><head><meta charset="utf-8"><meta name="viewport" content="width=device-width, initial-scale=1"><title>${e(title)}</title><meta name="description" content="${e(description)}"><link rel="canonical" href="${url}"><link rel="stylesheet" href="../styles.css"><script type="application/ld+json">${JSON.stringify(schema)}</script></head><body class="london-page">${siteHeader("../", path)}
<main id="main"><section class="london-intro"><p class="eyebrow">${raw(pg.eyebrow)}</p><h1>${raw(pg.h1)}</h1>
${contributorCredit()}<p class="london-lead">${raw(pg.lead.replaceAll("{n}", n))}</p><section id="glance" class="answer-box price-answer" aria-label="Price at a glance">${glance}${pg.top_picks?.length ? `<p><strong>${link("#start-here", `Short on time? See our ${pg.top_picks.length} picks`)}</strong></p>` : ""}<p class="pick-heading"><strong>Jump to the room you need</strong></p><ul class="pick-list">${picks}</ul>${data.booked?.length ? `<p><strong>${link("#booked", `What ${data.booked.length} ${pg.short} families actually booked`)}</strong>: their own posts, linked.</p>` : ""}<p class="price-catch"><strong>Main catch:</strong> ${raw(pg.catch.replaceAll("{n}", n))}</p>${season}</section><p class="london-source">${early ? `Room facts read ${e(monthDay(early))}–${e(early.slice(0, 7) === lastRead(data).slice(0, 7) ? String(Number(lastRead(data).slice(8))) : monthDay(lastRead(data)))}, ${e(lastRead(data).slice(0, 4))} ${e(where)} (each card gives its date)` : `Room facts read ${e(longDate(lastRead(data)))} on each hotel's page or a named booking site`}. Research, not our own stays.</p><figure class="licensed-photo hero-photo"><img src="${rawAttr(hero.src)}" width="${rawAttr(hero.width)}" height="${rawAttr(hero.height)}" loading="eager" fetchpriority="high" decoding="async" alt="${rawAttr(hero.alt)}"><figcaption>${raw(hero.caption)}${hero.artist_url ? ` ${link(hero.artist_url, hero.artist)} via` : ""} ${link(hero.source_url, hero.source_label)}, ${link(hero.license_url, hero.license_label)}.${hero.note ? ` ${raw(hero.note)}` : ""}</figcaption></figure></section>
${roomsForFive(data, prices)}${topPicks(data, prices)}<section id="compare"><h2>All ${n} hotels at a glance</h2><p>${pg.rooms_for_5 && count("sleeps5") > 5 ? `Every hotel, with its family room, including the ${n - count("sleeps5")} that don't list a room for 5. ` : ""}Sorted by two-night price${data.hotels.some((h) => prices[h.id] && !prices[h.id].both) ? "; one-night prices come last and are left out of the range at the top" : ""}. Each is the hotel\'s cheapest room for 4, not always the family room.${pg.compare_note && priced.length ? ` ${raw(pg.compare_note)}` : ""}</p>${table}${hasExtras ? `<p class="london-source">${e(pg.extras_note)}</p>` : ""}</section>
<section id="by-room"><h2>By room type</h2><p>${priced.length ? `Each price is the cheapest room Google showed for a family of 4, ${e(data.weekend.label)}, maybe not the room named. Seen ${e(dayList(seen))}, ${e(seenYear)}.` : "Check live rates for each hotel."}</p></section>
${keys.filter((k) => !(k === "sleeps5" && pg.rooms_for_5)).map((k) => setupSection(data, k, data.hotels, prices, priced.length ? `Prices: family of 4, ${data.weekend.label}, Google Hotels, seen ${dayList(seen)}, ${seenYear}. Not quotes.` : "")).join("\n")}
${bookedSection(data)}
<section id="hotels"><h2>Hotel by hotel</h2><p>Each card says where its facts come from. "Listing" means a booking site, not the hotel itself. Each price is the cheapest room Google showed for a family of 4, maybe not the family room.</p></section>
${sorted.map((h) => card(data, h, prices[h.id], today)).join("\n")}
<section id="before-booking"><h2>Before you book any of them</h2><ul><li>Search for everyone who will stay, with each child's age.</li><li>Book the named room type, not "run of house" or "room assigned at check-in".</li><li>Ask the hotel to confirm beds, sofa bed, crib and any connection in writing.</li><li>Get the full price with taxes and any nightly fee.</li></ul><p>Comparing areas and prices instead? ${pg.related.map(([u, t]) => link(u, t)).join(" · ")}</p></section>
<section id="methodology"><h2>How we checked this page</h2><p>Desk research, not firsthand stays or a ranking.</p><details class="how-checked"><summary>Sources, prices and limits</summary><p>Room facts were read ${early ? `between ${e(longDate(early).replace(/, \d{4}$/, early.slice(0, 4) === lastRead(data).slice(0, 4) ? "" : ", " + early.slice(0, 4)))} and ${e(longDate(lastRead(data)))}, as each card says,` : `on ${e(longDate(lastRead(data)))}${data.hotels.some((h) => sourcesOf(h).some((x) => x?.read_on)) ? " (a few pages earlier, as each card says)" : ""}`} from each hotel's own room page where it publishes them, and otherwise from a named booking-site listing. Each card says which. Booking sites sometimes disagree with each other; where they did, the card says so. "Not stated" means our source did not say.</p><p>${priced.length ? `Prices are Google Hotels listing prices pulled through DataForSEO on ${e(seen.map(longDate).filter((d, i, a) => a.indexOf(d) === i).join(" and "))}: one 1-night search per night for ${e(partyLong(data))}. Each night uses the hotel's own search, newest first${data.page.fill_from_shared ? "" : "; if that search showed no price, the night is left blank rather than filled from an older one"}.${data.page.price_method_note ? ` ${e(data.page.price_method_note)}` : ""} The headline is the average of Friday and Saturday; the weekend figure is their sum, both estimates. Google does not show which room it priced, or which taxes and fees it includes. Prices leave the page a week before the first night.` : "Google Hotels prices leave this page a week before the first sampled night, so none is shown now."}</p><p>${hasExtras && !data.hotels.some((h) => h.reported) && !Object.values(data.sections).some((s) => s.reported) ? "" : `"A family reported" notes are forum posts we read; we did not check them. `}No safety, stroller or stay experience is claimed. ${link("../about.html", "Our research and uncertainty policy")}</p></details></section></main>${siteEnd("../", path)}</body></html>\n`);
}
export function writeRoomSetupsPages(writeSite, today = process.env.FT_BUILD_DATE || easternDate()) {
  for (const data of allRoomSetups()) writeSite(data.path, addHolidayLink(roomSetupsPage(data, today), data.path));
}
