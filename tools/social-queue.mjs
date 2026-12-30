// Social post queue (QUEUE G03, OWNER D12). Builds ops/social-queue/YYYY-MM-DD.json from the same
// verified records that feed /this-week/ (fresh-items.json) and /deals/ (deal-checks.json), and the
// typographic image card for each entry. Nothing here posts anything: the G04 workflow reads these
// files, and must still refuse an expired entry at post time.
//
// Usage:
//   node tools/social-queue.mjs YYYY-MM-DD     write the queue file and card HTML list for that date
//   node tools/social-cards.mjs YYYY-MM-DD     render the cards (needs headless Chromium)
//
// Every sentence in a post is copied from a verified record field; nothing is paraphrased, so a post
// can never say more than the record. Sentences are dropped (never cut) to fit a platform limit.
import { createHash } from "node:crypto";
import { existsSync, readFileSync, readdirSync } from "node:fs";
import { join } from "node:path";
import { fileURLToPath } from "node:url";
import { readFreshItems, citySlug, resolveFreshItem } from "./page-generation/this-week-page.mjs";
import { readDealChecks, longDate, spendSave, isRealDeal, isEnded } from "./page-generation/deals-pages.mjs";

export const root = fileURLToPath(new URL("../", import.meta.url));
// G15 (OWNER D30): hashtags, Threads topics and brand handles confirmed on the brand's own site.
export const readSocialTags = () => JSON.parse(readFileSync(join(root, "tools/page-generation/social-tags.json"), "utf8"));
export const queueDir = join(root, "ops/social-queue");
export const cardDir = "social/cards"; // under site/, so cards are public JPEG URLs (Instagram needs one)
export const SITE = "https://familytripwise.com";

// Text limits as documented by each platform (characters). G04 must re-check these against each API
// before posting. Bluesky was dropped from phase 0 by the owner (OWNER D12, revised 2026-10-28).
export const LIMITS = {
  threads: { text: 500 },
  facebook: { text: 2000 }, // our own ceiling; Facebook allows far more
  instagram: { text: 2200, hashtags: 5 }, // Instagram allows 30 hashtags; we use at most 5
  pinterest: { title: 100, text: 500 },
  tiktok: { title: 90, text: 2200 },
  youtube: { title: 100, text: 5000 },
};
export const PLATFORMS = Object.keys(LIMITS);

// Per-platform daily caps from docs/research/growth-distribution-landscape-2026-10-28.md §6.2
// (upper end of each range; YouTube 3–7/week ≈ 1/day).
export const DAILY_CAPS = { threads: 5, facebook: 2, instagram: 1, pinterest: 10, tiktok: 1, youtube: 1 };
// Total verified "units" a day: 3 (owner D46, 2026-11-11: post a bit less; was 6 in Nov–Dec). Days queued
// before 2026-11-12 keep their 6.
export const unitCap = (date) => (/^\d{4}-(11|12)-/.test(date) && date < "2026-11-12" ? 6 : 3);
// A post may only use an observation at most this many days old; G05 re-observes to keep posting.
export const MAX_OBSERVATION_AGE_DAYS = 14;
// Posts stop at 00:00 ET on a record's last day: a deadline that day may fall earlier than any
// slot (DC lottery 3 p.m. ET) or the event may end in another time zone (London 10 p.m. = 17:00 ET).
export const lastPostDay = (expiresOn) => addDays(expiresOn, -1);
// An item posted in any of the previous N days' queues is not queued again.
export const REPEAT_GAP_DAYS = 3;
export const DEAL_REPEAT_GAP_DAYS = 6;
const todayEastern = () => new Intl.DateTimeFormat("en-CA", { timeZone: "America/New_York" }).format(new Date());
// A receipt file ops/social-receipts/<date>/<entry id>--<platform>.json marks a posted entry (tools/social-post.mjs).
const wasPosted = (day, entryId) => {
  const dir = join(root, "ops/social-receipts", day);
  return existsSync(dir) && readdirSync(dir).some((f) => f.startsWith(`${entryId}--`));
};
// Posting times, America/New_York, in queue order.
export const SLOTS = { 3: ["07:30", "12:30", "19:30"], 6: ["07:30", "10:00", "12:30", "15:00", "17:30", "19:30"] };

const ISO = /^\d{4}-\d{2}-\d{2}$/;

export function addDays(iso, days) {
  const d = new Date(`${iso}T12:00:00Z`);
  d.setUTCDate(d.getUTCDate() + days);
  return d.toISOString().slice(0, 10);
}
export const daysBetween = (a, b) => Math.round((Date.parse(`${b}T12:00:00Z`) - Date.parse(`${a}T12:00:00Z`)) / 86400000);

// UTC offset of America/New_York on a date at noon, as "-04:00" or "-05:00".
export function easternOffset(iso) {
  const name = new Intl.DateTimeFormat("en-US", { timeZone: "America/New_York", timeZoneName: "shortOffset" })
    .formatToParts(new Date(`${iso}T16:00:00Z`)).find((p) => p.type === "timeZoneName").value; // e.g. GMT-4
  const hours = Number(name.replace("GMT", ""));
  return `-${String(Math.abs(hours)).padStart(2, "0")}:00`;
}
// DST switches at 02:00 local, so a time before 02:00 takes the previous day's offset.
export const easternTime = (iso, hhmm) => `${iso}T${hhmm}:00${easternOffset(hhmm < "02:00" ? addDays(iso, -1) : iso)}`;
export const shortDate = (iso) => longDate(iso).replace(/, \d{4}$/, "");
const VERDICT_LABEL = { worth_it: "Worth it", only_for: "Only for some families", skip: "Skip" };
const imageLock = () => JSON.parse(readFileSync(join(root, "tools/images/commons-images.lock.json"), "utf8"));

// Split a record field into sentences. After "a.m."/"p.m." a sentence ends only when the next word
// starts with a capital letter that is not a time zone or a day/month name ("10 a.m. to noon", "3 p.m. ET" stay whole).
// A day or month name after "a.m."/"p.m." continues the sentence ("until 10 a.m. Saturday, November 7").
// A single-letter initial or a short title/place abbreviation never ends a sentence ("Enid A. Haupt", "St. Louis").
const NAME_ABBREV = /(?:^|[\s(])(?:[A-Z]|St|Mt|Ft|Dr|Mr|Mrs|Ms)\.$/;
const DAY_OR_MONTH = /^(Mondays?|Tuesdays?|Wednesdays?|Thursdays?|Fridays?|Saturdays?|Sundays?|January|February|March|April|May|June|July|August|September|October|November|December)\b/;
export function sentences(text) {
  const out = [];
  let current = "";
  const parts = String(text).split(/(?<=[.!?])\s+/);
  for (let i = 0; i < parts.length; i += 1) {
    current = current ? `${current} ${parts[i]}` : parts[i];
    const next = parts[i + 1];
    const timeAbbrev = /\b[ap]\.m\.$/.test(current);
    // "ice! near Orlando": an exclamation mark inside a name is not a sentence end when a lowercase word follows.
    const bang = /!$/.test(current) && /^[a-z]/.test(next ?? "");
    const keepGoing = next !== undefined && (bang || (timeAbbrev && (!/^[A-Z]/.test(next) || /^[A-Z]{1,4}T\b/.test(next) || DAY_OR_MONTH.test(next))) || NAME_ABBREV.test(current));
    if (!keepGoing) {
      out.push(current);
      current = "";
    }
  }
  if (current) out.push(current);
  return out;
}

// The whole field when it is short, else its first sentence (a sentence is never cut).
export const brief = (text, max = 180) => (text.length <= max ? text : sentences(text)[0]);

// Join required and optional sentences; optional ones are added in order while they fit.
function fit(required, optional, limit) {
  let text = required.filter(Boolean).join("\n\n");
  for (const s of optional.filter(Boolean)) {
    const next = text ? `${text}\n\n${s}` : s;
    if (next.length <= limit) text = next;
  }
  return text;
}

// The saving can rest on an older read than the offer itself (Fiesta Texas, Dec 17: pass Dec 16, day ticket Dec 11),
// so the check line starts at the oldest price in the spend-vs-save card.
export function checkedLine(check) {
  const host = new URL(check.official_url).hostname.replace(/^www\./, "");
  const ss = check.v2?.spend_save;
  const dates = [...(ss?.without?.parts ?? []), ...(ss?.with?.parts ?? [])].map((p) => p.source?.observed_on).filter((d) => ISO.test(d ?? ""));
  const first = [check.observed_on, ...dates].sort()[0];
  const last = shortDate(check.observed_on);
  if (first === check.observed_on) return `Checked on ${host} on ${last}.`;
  return `Checked on ${host} ${shortDate(first)} to ${first.slice(0, 7) === check.observed_on.slice(0, 7) ? last.split(" ")[1] : last}.`;
}

// One normalized record per verified item or deal check.
// `on` (YYYY-MM-DD, a queue date) applies the items' dated wording changes as of that day.
export function sourceRecords({ items = readFreshItems(), checks = readDealChecks(), tags = readSocialTags(), on = null } = {}) {
  const events = items.map((raw) => resolveFreshItem(raw, on)).map((item) => ({
    id: item.id,
    kind: "this-week",
    kicker: item.news_place ? `Family travel news · ${item.news_place}` : `${item.type === "news" ? "Family travel news" : "Family event"} · ${item.city}`,
    city: item.city,
    title: item.title,
    // G05e: the short post lines (fresh-items.json `post`) lead the card and the post when present.
    lines: [
      ["When", item.post?.when ?? brief(item.when)],
      ["Cost", item.post?.cost ?? brief(item.cost)],
    ],
    short: [`When: ${item.post?.when ?? brief(item.when)}`, `Cost: ${item.post?.cost ?? brief(item.cost)}`],
    catch: item.post?.catch ?? null,
    checked: item.post?.checked ?? null,
    family_chip: item.post?.chip ?? sentences(item.family)[0],
    extra: [sentences(item.family)[0], sentences(item.booking)[0]],
    full: [`When: ${item.when}`, `Cost: ${item.cost}`, `Booking: ${item.booking}`, `Family note: ${item.family}`],
    page: `${SITE}/this-week/`,
    anchor: item.id,
    evergreen: `${SITE}/this-week/#${citySlug(item.city)}`,
    official_url: item.official_url,
    source_label: item.source_label,
    observed_on: item.observed_on,
    expires_on: item.expires_on,
    priority_on: item.sort_on,
    third_party: Boolean(item.third_party),
    news: item.type === "news",
    hashtags: item.news_place ? ["#familytravel"] : tags.cities[item.city] ? ["#familytravel", "#familyevents", ...tags.cities[item.city].tags] : ["#familytravel", `#${citySlug(item.city).replaceAll("-", "")}withkids`],
    social: { topic: item.news_place ? "#FamilyTravel" : tags.cities[item.city]?.topic ?? null, ig_handle: null },
  }));
  const deals = checks.map((check) => {
    const label = check.deadline_stated === false ? "Listed until" : "Book by";
    const bookBy = `${label} ${longDate(check.expires_on)}${check.expires_note ? ` (${check.expires_note})` : ""}.`;
    // A headline that already says "book by <this date>" is not followed by the same deadline again
    // (Beaches, Club Med). A deadline with a note (year reading) keeps its own line so the note survives.
    const monthDay = longDate(check.expires_on).replace(/, \d{4}$/, "");
    const headlineHasDeadline = label === "Book by" && !check.expires_note
      && new RegExp(`\\b(?:book|stay) by ${monthDay}(?!\\d)(?:,\\s*${check.expires_on.slice(0, 4)}(?!\\d)|(?!,\\s*\\d{4}))`, "i").test(check.headline);
    const deadline = headlineHasDeadline ? [] : [bookBy];
    return {
      id: check.id,
      kind: "deal",
      kicker: `Family Deal Check · ${check.category}`,
      city: null,
      title: check.title,
      lines: [
        [label, `${longDate(check.expires_on)}${check.expires_note ? ` (${check.expires_note})` : ""}`],
        ["For a family", check.headline],
      ],
      short: [check.headline, ...deadline],
      extra: [sentences(check.family_of_four)[0], ...deadline],
      full: [check.headline, check.family_of_four, ...deadline],
      page: `${SITE}/deals/${check.id}.html`,
      anchor: null,
      evergreen: `${SITE}/deals/`,
      official_url: check.official_url,
      source_label: check.source_label,
      observed_on: check.observed_on,
      expires_on: check.expires_on,
      priority_on: check.expires_on,
      third_party: false,
      // G09 step 2: a deal scored "skip" is never shared (only worth_it and only_for are).
      verdict: check.score?.verdict ?? null,
      // A check with a spend-vs-save card is posted only while its card can be built (Content Standard).
      // Owner D22: only a real deal (priced, saves at least 5%) is ever posted.
      real_deal: isRealDeal(check),
      spend_missing: Boolean(check.v2?.spend_save || check.v2?.spend_missing) && !spendSave(check)?.ok,
      hashtags: tags.deals[check.id] ? ["#familytravel", ...tags.deals[check.id].tags] : ["#familytravel", "#familyvacation"],
      social: { topic: tags.deals[check.id]?.topic ?? null, ig_handle: tags.brands[tags.deals[check.id]?.brand]?.ig_handle ?? null },
      // G11 step 2: a check with v2 post lines posts in the v2 order (hook with the key number and the
      // place, verdict, catch, book-by, dated check) and gets the v2 photo card.
      v2: check.v2?.post ? {
        context: check.v2.context,
        headline: check.v2.headline,
        title: check.v2.post.title,
        big_number: check.v2.big_number,
        big_label: check.v2.big_label,
        verdict_label: check.v2?.verdict_pill ?? VERDICT_LABEL[check.score?.verdict] ?? null,
        deadline: `${label} ${longDate(check.expires_on)}`,
        // v3 (Content Standard): the spend-vs-save line follows the hook; null when the check has no card.
        spend: spendSave(check)?.post ?? null,
        // Social v3 (owner 2026-10-31 "make sure the content on social media looks good"): a real deal
        // leads with the saving, then the deal, then without/with; the card makes the saving the hero.
        ...ssFields(check),
        lines: [check.v2.post.hook, check.v2.post.verdict, check.v2.post.catch, check.v2.date_note_short ? `${label} ${longDate(check.expires_on)} (${check.v2.date_note_short}).` : isEnded(check) ? `${label} ${longDate(check.expires_on)}.` : bookBy],
        checked: checkedLine(check),
        hero_image: check.v2.hero_image?.slug ?? null,
        hero_alt: check.v2.hero_image?.alt ?? null,
      } : null,
    };
  });
  return [...deals, ...events];
}

export const usdS = (n) => `$${Math.round(n).toLocaleString("en-US")}`;
// Structured spend-vs-save figures for the v3 post and card; empty unless the card builds and saves money.
function ssFields(check) {
  const r = spendSave(check);
  if (!r?.ok || !(r.save > 0)) return {};
  const unit = check.v2.spend_save.unit_short;
  return {
    ss: { without: r.without, with: r.with, save: r.save, pct: r.save_pct, unit, party: r.party, sample_month: r.sample_month ?? null },
    // Optional post.save_lead names the place first (persona P2 12-23: the hook needs the number and the place).
    save_line: `${check.v2.post?.save_lead ? `${check.v2.post.save_lead}: a family of 4 saves` : "A family of 4 saves"} ≈ ${usdS(r.save)} (${r.save_pct}%) over ${unit}.`,
    ww_line: `Without the deal ≈ ${usdS(r.without)} · with it ≈ ${usdS(r.with)} (estimate${r.sample_month ? `, ${r.sample_month.slice(0, 3)} hotel price` : ""}).`,
    // Short, plain deadline for posts: never our listing date as if it were the company's deadline.
    deadline_line: check.deadline_stated === false ? "No buy-by date posted on the official page." : `Book by ${longDate(check.expires_on)}.`,
    deadline_stated: check.deadline_stated !== false,
    // The "without the deal" basis, from the card's observed parts (persona review: say what price we used).
    without_basis: `Without the deal = ${check.v2.spend_save.without.parts.map((p) => `${p.qty} × ${p.what.split(/ bought|, \$|,? from \$| as low as \$| \(/)[0].replace(/ for this family.*$/, " night").trim()} ${/\bfrom \$/.test(p.what) ? "from" : "at"} $${p.unit_amount.toFixed(2).replace(/\.00$/, "")}`).join(" + ")}.`,
  };
}

export const esc = (v) => String(v ?? "").replaceAll("&", "&amp;").replaceAll("<", "&lt;").replaceAll(">", "&gt;").replaceAll('"', "&quot;");

// v2 deal card (docs/plan/deal-content-v2.md "Posts"): the page's credited, self-hosted photo with the big
// number, then the post hook (company, where, the number), the verdict chip and deadline, who it is for,
// the catch, the dated check and the brand mark.
// Never an AI image or promotional art; without a hero photo the number panel is plain brand colour.
function cardHtmlV2(record) {
  const v = record.v2;
  const photo = v.hero_image && imageLock()[v.hero_image];
  const bg = photo ? `background:linear-gradient(rgba(11,73,70,0) 30%,rgba(11,73,70,.92) 88%),url(data:image/webp;base64,${readFileSync(join(root, "site", photo.path)).toString("base64")}) center/cover;` : "";
  return `<!doctype html><html lang="en"><head><meta charset="utf-8"><style>
*{box-sizing:border-box;margin:0}html,body{width:1080px;height:1350px;background:#fffaf2}
body{font-family:"DejaVu Sans","Liberation Sans",Arial,sans-serif;color:#142029;display:flex;flex-direction:column}
.top{height:540px;flex:none;background:#126c67;${bg}color:#fff;display:flex;flex-direction:column;justify-content:flex-end;padding:56px 72px 30px;text-shadow:0 2px 10px rgba(0,0,0,.55)}
.num{font-size:132px;font-weight:800;line-height:1}.lab{font-size:34px;line-height:1.25;margin-top:14px}
.credit{font-size:20px;margin-top:22px;opacity:.92}
.main{flex:1;padding:40px 72px 48px;display:flex;flex-direction:column;overflow:hidden}
.ctx{font-size:30px;font-weight:700;color:#0b4946;line-height:1.3}
h1{font-size:46px;line-height:1.18;font-weight:800}
.row{display:flex;gap:18px;align-items:center;flex-wrap:wrap;margin-top:24px}
.chip{background:#f0bd56;font-weight:800;font-size:32px;padding:10px 22px;border-radius:999px}
.chip.w{background:#126c67;color:#fff}
.when{font-size:32px;font-weight:700}
.who{font-size:29px;line-height:1.33;margin-top:22px;font-weight:700}
.catch{font-size:29px;line-height:1.33;margin-top:14px;color:#3b4a54}
.brand{margin-top:auto;border-top:4px solid #142029;padding-top:20px;font-size:24px;line-height:1.4;color:#3b4a54}
.brand b{display:block;font-size:34px;color:#142029}
${v.spend ? ".spend{font-size:30px;line-height:1.28;font-weight:800;margin-top:16px;padding:12px 18px;border-radius:14px;background:#fbe9e3;color:#142029}\nh1{font-size:40px}.main{padding-top:30px}.row{margin-top:16px}.who{margin-top:14px;font-size:27px}.catch{font-size:27px;margin-top:10px}\n" : ""}</style></head><body>
<div class="top" id="top"><p class="num">${esc(v.big_number)}</p><p class="lab">${esc(v.big_label)}</p>${photo ? `<p class="credit">Photo: ${esc(photo.artist.split(" from ")[0])}, ${esc(photo.license)}</p>` : ""}</div>
<div class="main" id="main"><h1>${esc(v.lines[0])}</h1>${v.spend ? `<p class="spend">${esc(v.spend)}</p>` : ""}
<div class="row"><span class="chip${v.verdict_label === "Worth it" ? " w" : ""}">${esc(v.verdict_label)}</span><span class="when">${esc(v.deadline)}</span></div>
<p class="who">${esc(v.lines[1])}</p>
<p class="catch">${esc(v.lines[2])}</p>
<div class="brand"><p>${esc(v.checked)} Confirm before booking.</p><b>familytripwise.com · Deals checked for US families</b></div></div>
<script>{const m=document.getElementById("main"),t=document.getElementById("top");
document.body.dataset.fits=(m.scrollHeight<=m.clientHeight&&t.scrollHeight<=t.clientHeight&&t.scrollWidth<=t.clientWidth&&document.body.scrollWidth<=1080&&document.body.scrollHeight<=1350)?"yes":"no";}</script>
</body></html>`;
}

// Social v3 deal card (design system v1, docs/design/design-system.md): credited photo band with the deal
// line, the saving as the hero figure, Without / With tiles, the estimate basis, verdict chip and deadline,
// the catch, and the logo footer. Nunito headings are embedded (no remote loads).
export const LOGO_SVG = `<svg viewBox="0 0 120 120" width="64" height="64" aria-hidden="true"><rect width="120" height="120" rx="26" fill="#0b4946"/><g transform="translate(60 62) scale(0.72) translate(-59 -62)"><circle cx="22" cy="30" r="10" fill="#fffaf2"/><rect x="12" y="45" width="20" height="59" rx="10" fill="#fffaf2"/><circle cx="46" cy="60" r="8" fill="#f0bd56"/><rect x="38.5" y="73" width="15" height="31" rx="7.5" fill="#f0bd56"/><circle cx="68" cy="66" r="7" fill="#8fd0c4"/><rect x="61.5" y="78" width="13" height="26" rx="6.5" fill="#8fd0c4"/><circle cx="96" cy="30" r="10" fill="#db6d4a"/><rect x="86" y="45" width="20" height="59" rx="10" fill="#db6d4a"/></g></svg>`;
export const nunitoFace = () => `@font-face{font-family:"Nunito";font-weight:800;src:url(data:font/woff2;base64,${readFileSync(join(root, "site/fonts/nunito-800.woff2")).toString("base64")}) format("woff2")}`;
function cardHtmlV3(record) {
  const v = record.v2;
  const photo = v.hero_image && imageLock()[v.hero_image];
  const bg = photo ? `background:linear-gradient(rgba(11,73,70,0) 18%,rgba(11,73,70,.62) 46%,rgba(11,73,70,.95) 92%),url(data:image/webp;base64,${readFileSync(join(root, "site", photo.path)).toString("base64")}) center/cover;` : "";
  return `<!doctype html><html lang="en"><head><meta charset="utf-8"><style>${nunitoFace()}
*{box-sizing:border-box;margin:0}html,body{width:1080px;height:1350px;background:#fffaf2}
body{font-family:"DejaVu Sans","Liberation Sans",Arial,sans-serif;color:#142029;display:flex;flex-direction:column}
.n{font-family:"Nunito","DejaVu Sans",sans-serif;font-weight:800}
.top{height:${photo ? "420px" : "auto"};flex:none;background:#0b4946;${bg}color:#fff;display:flex;flex-direction:column;justify-content:flex-end;padding:${photo ? "40px 64px 26px" : "128px 64px 84px"};text-shadow:0 2px 10px rgba(0,0,0,.5)}
.deal{font-size:42px;line-height:1.18;text-wrap:balance}
.credit{font-size:18px;margin-top:14px;opacity:.9}
.main{flex:1;padding:30px 64px 20px;display:flex;flex-direction:column;overflow:hidden}
.save{background:#e6f4ea;border:4px solid #1f6b45;border-radius:28px;padding:22px 36px;color:#1f6b45}
.save .k{font-size:26px;font-weight:800;letter-spacing:.03em;text-transform:uppercase;margin-bottom:10px}
.save .big{font-size:118px;line-height:1.02}
.save .pct{font-size:48px;font-weight:700;color:#142029}.save .ap{font-size:.55em;vertical-align:.12em}
.tiles{display:grid;grid-template-columns:1fr 1fr;gap:20px;margin-top:20px}
.tile{background:#fff;border:3px solid #ded8cc;border-radius:22px;padding:16px 26px}
.tile .k{font-size:26px;color:#43515a;font-weight:700}.tile .v{font-size:58px;line-height:1.1}
.basis{font-size:27px;color:#43515a;margin-top:14px;line-height:1.35}
.row{display:flex;gap:18px;align-items:center;flex-wrap:wrap;margin-top:18px}
.chip{background:#fff7e3;border:3px solid #f0bd56;font-weight:800;font-size:30px;padding:8px 22px;border-radius:999px}
.chip.w{background:#e6f4ea;border-color:#1f6b45;color:#1f6b45}
.when{font-size:28px;font-weight:700}.when.soft{font-weight:400;color:#43515a}
.catch{font-size:28px;line-height:1.33;margin-top:14px;color:#142029}
.foot{flex:none;margin:auto 64px 0;border-top:3px solid #ded8cc;padding:18px 0 40px;display:flex;align-items:center;gap:20px}
.foot .w{font-size:40px;line-height:1}.foot .w b{color:#126c67}.foot p{font-size:23px;color:#43515a;line-height:1.3}
</style></head><body>
<div class="top" id="top"><p class="deal n">${esc(v.lines[0])}</p>${photo ? `<p class="credit">Photo: ${esc(photo.artist.split(" from ")[0])}, ${esc(photo.license)}</p>` : ""}</div>
<div class="main" id="main">
<div class="save"><p class="k">You save over ${esc(v.ss.unit)} · family of 4</p><p class="big n"><span class="ap">≈</span> ${esc(usdS(v.ss.save))} <span class="pct">(${v.ss.pct}%)</span></p></div>
<div class="tiles"><div class="tile"><p class="k">Without the deal</p><p class="v n">≈ ${esc(usdS(v.ss.without))}</p></div><div class="tile"><p class="k">With the deal</p><p class="v n">≈ ${esc(usdS(v.ss.with))}</p></div></div>
<p class="basis">Estimate for ${esc(v.ss.party)}${v.ss.sample_month ? `, ${esc(v.ss.sample_month)} hotel price` : ""}. ${esc(v.without_basis)}</p>
<div class="row"><span class="chip${v.verdict_label === "Worth it" ? " w" : ""}">${esc(v.verdict_label)}</span><span class="when${v.deadline_stated ? "" : " soft"}">${esc(v.deadline_line.replace(/\.$/, ""))}</span></div>
<p class="catch">${esc(v.lines[2])}</p>
</div>
<div class="foot">${LOGO_SVG}<div><p class="w n">family<b>tripwise</b></p><p>Deals checked for US families · familytripwise.com<br>${esc(v.checked.replace(/\b(Jan|Feb|Mar|Apr|Jun|Jul|Aug|Sep|Oct|Nov|Dec)[a-z]+/, "$1"))} Confirm before booking.</p></div></div>
<script>{const m=document.getElementById("main"),t=document.getElementById("top");
const fits=()=>m.scrollHeight<=m.clientHeight+1&&t.scrollHeight<=t.clientHeight&&document.body.scrollWidth<=1080&&document.body.scrollHeight<=1350;
// Grow type to fill the card, then shrink until everything fits; the renderer refuses a card that still overflows.
const q=(c)=>document.querySelector(c),qa=(c)=>document.querySelectorAll(c);
const set=(x)=>{q('.deal').style.fontSize=(42*Math.min(x,1.15))+'px';q('.catch').style.fontSize=(28*x)+'px';q('.basis').style.fontSize=(27*Math.min(Math.max(x,.9),1.1))+'px';
q('.save .big').style.fontSize=(118*Math.min(x,1.2))+'px';qa('.tile .v').forEach(n=>n.style.fontSize=(58*Math.min(x,1.2))+'px');q('.when').style.fontSize=(28*x)+'px';q('.chip').style.fontSize=(30*x)+'px';
q('.tiles').style.marginTop=(20*x)+'px';q('.row').style.marginTop=(18*x)+'px';q('.catch').style.marginTop=(14*x)+'px';};
let s=1.4;set(s);while(!fits()&&s>0.7){s-=0.02;set(s);}
document.body.dataset.fits=fits()?"yes":"no";}</script>
</body></html>`;
}

// G05e event card: the post's when, cost and catch lines, and a "Good to know" family chip (the first
// sentence of the record's family note), with type sized up to fill the card and down until it fits.
function eventCardHtml(record) {
  const [[, when], [, cost]] = record.lines;
  const rows = [["When", when, ""], ["Cost", cost, " cost"], ["Tip", record.catch, ""]]
    .map(([k, v, c]) => `<div class="row${c}"><p class="k">${esc(k)}</p><p class="v">${esc(v)}</p></div>`).join("");
  // Design System v1 token values (docs/design/design-system.md): teal-900 band, sun-400 kicker, paper,
  // ink, ink-muted, line, sun-100 note surface with a sun-400 rule.
  return `<!doctype html><html lang="en"><head><meta charset="utf-8"><style>${nunitoFace()}
*{box-sizing:border-box;margin:0}html,body{width:1080px;height:1350px;background:#fffaf2}
body{font-family:"DejaVu Sans","Liberation Sans",Arial,sans-serif;color:#142029;display:flex;flex-direction:column}
.n,h1{font-family:"Nunito","DejaVu Sans",sans-serif;font-weight:800}
.top{flex:none;background:#0b4946;color:#fff;padding:64px 84px 48px}
.kicker{font-size:30px;font-weight:700;letter-spacing:.04em;text-transform:uppercase;color:#f0bd56}
h1{font-size:64px;line-height:1.12;margin-top:20px;font-weight:800;text-wrap:balance}
.mid{flex:1;overflow:hidden;display:flex;flex-direction:column;padding:26px 84px 0}
.row{border-bottom:4px solid #ded8cc;padding:18px 0}
.k{font-size:26px;font-weight:700;text-transform:uppercase;color:#43515a;letter-spacing:.05em}
.v{font-size:40px;line-height:1.28;margin-top:6px}.cost .v{font-weight:800}
.mid>.row:last-of-type{margin-bottom:20px}.fam{margin:0 0 24px;background:#fff7e3;border-left:12px solid #f0bd56;border-radius:20px;padding:22px 30px;font-size:36px;line-height:1.3;font-weight:700}
.fam b{display:block;font-size:24px;text-transform:uppercase;letter-spacing:.05em;margin-bottom:6px;color:#43515a}
.foot{flex:none;margin:0 84px;border-top:3px solid #ded8cc;padding:18px 0 40px;font-size:23px;line-height:1.3;color:#43515a}
.foot .w{font-size:40px;line-height:1;color:#142029}.foot .w b{color:#126c67}
.brand{font-size:34px;font-weight:800;color:#0b4946}
.fl{display:flex;align-items:center;gap:20px}
</style></head><body>
<div class="top"><p class="kicker">${esc(record.kicker)}</p><h1>${esc(record.title)}</h1></div>
<div class="mid">${rows}<p class="fam"><b>Good to know</b>${esc(record.family_chip)}</p></div>
<div class="foot"><div class="fl">${LOGO_SVG}<div><p class="w n">family<b>tripwise</b></p><p>Events checked for US families · familytripwise.com<br>${record.checked ? `${esc(record.checked.replace(/\b(Jan|Feb|Mar|Apr|Jun|Jul|Aug|Sep|Oct|Nov|Dec)[a-z]+/, "$1"))} Confirm before you go.` : `Checked ${esc(shortDate(record.observed_on).replace(/\b(Jan|Feb|Mar|Apr|Jun|Jul|Aug|Sep|Oct|Nov|Dec)[a-z]+/, "$1"))} on the official page. Confirm before booking.`}</p></div></div></div>
<script>
// Size type up to fill the card, then down until everything fits; the renderer refuses a card that still overflows.
{const m=document.querySelector('.mid'),fits=()=>m.scrollHeight<=m.clientHeight&&document.body.scrollHeight<=1350;
const set=(s)=>{document.querySelector('h1').style.fontSize=(64*Math.min(s,1.05))+'px';document.querySelectorAll('.v').forEach(n=>n.style.fontSize=(40*s)+'px');document.querySelector('.fam').style.fontSize=(36*Math.min(s,1.1))+'px';};
// Fit runs again once the embedded Nunito face has loaded (headings reflow), so slack is measured on the final layout.
const fit=()=>{const f=document.querySelector('.fam'),rows=[...m.querySelectorAll('.row')];rows.forEach(r=>{r.style.paddingTop='';r.style.paddingBottom='';});f.style.marginTop='';m.style.paddingTop='';
let s=1.3;set(s);while(!fits()&&s>0.6){s-=0.02;set(s);}
// Line wraps make the fit step coarse: share the space left over evenly between the rows and above the
// "Good to know" note (at most 36px a slot, the rest above the first row) so no gap pools above the note.
if(fits()){const slack=Math.floor(m.getBoundingClientRect().bottom-f.getBoundingClientRect().bottom-24);
if(slack>0){const per=Math.min(36,Math.floor(slack/(2*rows.length+1)));rows.forEach(r=>{r.style.paddingTop=(18+per)+'px';r.style.paddingBottom=(18+per)+'px';});f.style.marginTop=per+'px';
const rest=slack-per*(2*rows.length+1);if(rest>0)m.style.paddingTop=(26+Math.floor(rest/2))+'px';}}
document.body.dataset.fits=fits()?'yes':'no';};
fit();document.fonts.ready.then(fit);}
</script></body></html>`;
}

export function cardHtml(record) {
  if (record.v2?.ss) return cardHtmlV3(record);
  if (record.v2) return cardHtmlV2(record);
  if (record.kind === "this-week" && record.catch) return eventCardHtml(record);
  const e = esc;
  const rows = record.lines.map(([k, v]) => `<div class="row"><p class="k">${e(k)}</p><p class="v">${e(v)}</p></div>`).join("");
  return `<!doctype html><html lang="en"><head><meta charset="utf-8"><style>
*{box-sizing:border-box;margin:0}html,body{width:1080px;height:1350px;background:#fbf8f2}
body{font-family:"DejaVu Sans","Liberation Sans",Arial,sans-serif;color:#1d2a33;padding:84px 84px 72px;display:flex;flex-direction:column}
.kicker{font-size:30px;font-weight:700;letter-spacing:.04em;text-transform:uppercase;color:#0f6b5c}
h1{font-size:64px;line-height:1.12;margin:28px 0 40px;font-weight:800}
.rows{flex:1;overflow:hidden}.row{border-top:4px solid #e3dccd;padding:26px 0}
.k{font-size:26px;font-weight:700;text-transform:uppercase;color:#6a5d45;letter-spacing:.05em}
.v{font-size:38px;line-height:1.3;margin-top:8px}
.foot{border-top:4px solid #1d2a33;padding-top:26px;font-size:26px;line-height:1.4;color:#3b4a54}
.brand{font-size:34px;font-weight:800;color:#1d2a33;margin-top:10px}
</style></head><body>
<p class="kicker">${e(record.kicker)}</p>
<h1>${e(record.title)}</h1>
<div class="rows">${rows}</div>
<div class="foot"><p>Checked on the official page ${e(longDate(record.observed_on))}: ${e(record.source_label)}. Confirm before booking.</p><p class="brand">familytripwise.com · Checked for US families</p></div>
<script>
// Shrink type until everything fits; the renderer refuses a card that still overflows.
{const fits=()=>document.querySelector('.rows').scrollHeight<=document.querySelector('.rows').clientHeight&&document.body.scrollHeight<=1350;
let s=1;while(!fits()&&s>0.6){s-=0.05;document.querySelector('h1').style.fontSize=(64*s)+'px';document.querySelectorAll('.v').forEach(n=>n.style.fontSize=(38*s)+'px');}
document.body.dataset.fits=fits()?'yes':'no';}
</script></body></html>`;
}

export const cardHash = (record) => createHash("sha256").update(cardHtml(record)).digest("hex").slice(0, 10);
export const cardFile = (record) => `${cardDir}/${record.id}-${cardHash(record)}.jpg`;

function link(record, platform, entryId) {
  const base = platform === "pinterest" ? record.evergreen : record.page;
  const [path, hash] = base.split("#");
  const anchor = platform === "pinterest" ? hash : record.anchor;
  return `${path}?utm_source=${platform}&utm_medium=social&utm_campaign=${entryId}${anchor ? `#${anchor}` : ""}`;
}

// G15 (OWNER D30): Instagram gets "Official offer: @handle" before the link line and a photo tag on the
// card (handle confirmed on the brand's own site only); Threads closes with one local topic hashtag;
// Facebook carries no hashtags. Post text otherwise stays the record's own lines.
export const officialMention = (record) => (record.social?.ig_handle ? `Official ${record.kind === "deal" ? "offer" : "event"}: @${record.social.ig_handle}` : null);
function withReach(v, record) {
  const topic = record.social?.topic;
  if (topic && v.threads.text.length + topic.length + 2 <= LIMITS.threads.text) v.threads.text = `${v.threads.text}\n\n${topic}`;
  if (record.social?.ig_handle) v.instagram.user_tags = [{ username: record.social.ig_handle, x: 0.5, y: 0.15 }];
  return v;
}

// v2 deal post: hook, verdict, catch, book-by and the dated check, about 350 characters; the link
// travels outside the text (Facebook link field, Threads first comment); Instagram says "link in bio".
function variantsV2(record) {
  const v = record.v2;
  const body = (v.ss
    ? [v.save_line, v.lines[0], v.ww_line, v.lines[1], v.lines[2], v.deadline_line, v.checked]
    : [v.lines[0], ...(v.spend ? [v.spend] : []), ...v.lines.slice(1), v.checked]).join("\n\n");
  const tags = record.hashtags.join(" ");
  return {
    threads: { text: body },
    facebook: { text: body },
    instagram: { text: [body, officialMention(record), "Link in bio: familytripwise.com/deals", tags].filter(Boolean).join("\n\n") },
    pinterest: { title: v.title, text: body },
    tiktok: { title: v.title, text: `${body}\n\n${tags}`, media: "photo" },
    youtube: { title: v.title, text: body, media: "video_required" },
  };
}

// G05e event post (Content Standard, about 350 characters): title, when, cost, one catch line and the
// dated check, from the record's short post lines. The link travels outside the text; Instagram names
// the page.
export const EVENT_POST_MAX = 400;
export function eventBody(record) {
  const checked = record.checked ?? `Checked on ${new URL(record.official_url).hostname.replace(/^www\./, "")} on ${shortDate(record.observed_on)}.`;
  return [record.title, ...record.short, record.catch, checked].join("\n\n");
}

function eventVariants(record, entryId) {
  const body = eventBody(record);
  const tags = record.hashtags.join(" ");
  const v = {
    threads: { text: body },
    facebook: { text: body },
    instagram: { text: [body, officialMention(record), "Link in bio: familytripwise.com/this-week", tags].filter(Boolean).join("\n\n") },
    pinterest: { title: record.title, text: body.slice(record.title.length + 2) },
    tiktok: { title: record.title, text: `${body}\n\n${tags}`, media: "photo" },
    youtube: { title: record.title, text: body, media: "video_required" },
  };
  for (const p of PLATFORMS) v[p].link = link(record, p, entryId);
  return withReach(v, record);
}

export function variants(record, entryId) {
  if (record.v2) {
    const v = variantsV2(record);
    for (const p of PLATFORMS) v[p].link = link(record, p, entryId);
    return withReach(v, record);
  }
  if (record.kind === "this-week" && record.catch) return eventVariants(record, entryId);
  const checked = `Checked on the official page ${shortDate(record.observed_on)}: ${record.source_label}.`;
  const pageWord = record.kind === "deal" ? "familytripwise.com/deals" : "familytripwise.com/this-week";
  // A deal's headline carries its family caveats (fees, ages, exclusions), so it is never dropped.
  const deal = record.kind === "deal";
  const core = deal ? [record.title, record.short[0]] : [record.title];
  const more = (deal ? [record.short[1]] : record.short).filter(Boolean);
  const v = {};
  // The dated check line always closes the post: optional sentences give way to it, never the reverse.
  // When the required title and headline leave no room for the source name, the line keeps just the date.
  const coreLength = core.filter(Boolean).join("\n\n").length;
  const threadsChecked = coreLength + 2 + checked.length <= LIMITS.threads.text ? checked : `Checked on the official page ${shortDate(record.observed_on)}.`;
  v.threads = { text: `${fit(core, [...more, record.extra[0]], LIMITS.threads.text - threadsChecked.length - 2)}\n\n${threadsChecked}` };
  v.facebook = { text: fit([record.title, ...record.full, checked], [], LIMITS.facebook.text) };
  v.instagram = { text: fit([record.title, ...record.full, checked, ...(officialMention(record) ? [officialMention(record)] : []), `Details and the official link: ${pageWord}`], [record.hashtags.join(" ")], LIMITS.instagram.text) };
  v.pinterest = { title: record.title, text: fit(core.slice(1), [...more, checked], LIMITS.pinterest.text) };
  v.tiktok = { title: record.title, text: fit([record.title, ...record.full, checked], [record.hashtags.join(" ")], LIMITS.tiktok.text), media: "photo" };
  v.youtube = { title: record.title, text: fit([record.title, ...record.full, checked], [], LIMITS.youtube.text), media: "video_required" };
  for (const p of PLATFORMS) v[p].link = link(record, p, entryId);
  return withReach(v, record);
}

export function readQueue(date, dir = queueDir) {
  const path = join(dir, `${date}.json`);
  return existsSync(path) ? JSON.parse(readFileSync(path, "utf8")) : null;
}

const cardAlt = (r) => (r.v2
  ? `Family Deal Check card: ${r.v2.lines[0]}${r.v2.spend ? ` ${r.v2.spend}` : ""} ${r.v2.lines[1]} ${r.v2.lines[2]} ${r.v2.ss ? r.v2.deadline_line.replace(/\.$/, "") : r.v2.deadline}.${r.v2.hero_alt ? ` Photo: ${r.v2.hero_alt}.` : ""}`
  : `${r.kicker}. ${r.title}. ${r.checked ?? `Checked on the official page ${longDate(r.observed_on)}.`}`);

// Events are shareable once verified; a deal check only with a worth_it or only_for verdict and, per owner
// D22, only when it is a real deal (spend-vs-save card built from observed figures, saving at least 5%).
export const shareable = (r) => r.kind !== "deal" || (["worth_it", "only_for"].includes(r.verdict) && !r.spend_missing && r.real_deal === true);

// Pick the day's entries: verified, unexpired, freshly observed, not posted in the last few days,
// most urgent first (deal deadline, event start or lottery close). `skip` lists items the operator
// deliberately left out of this day (a repeat that adds nothing new), each with a written reason; the
// list is stored in the queue so a regeneration keeps the decision.
// Among deals: one ending within 3 days goes first (urgency), then the biggest family saving leads.
// Returns 0 for non-deals so the urgency order of events is kept (the sort is stable).
// Only a stated deadline counts as urgency (our own listing date is not the company's deadline).
const dealRank = (r, date) => (r.kind !== "deal" ? 0 : r.v2?.deadline_stated !== false && daysBetween(date, r.expires_on) <= 3 ? -1e9 + daysBetween(date, r.expires_on) : -(r.v2?.ss?.save ?? 0));
// An event whose start, close or lottery deadline is today or tomorrow outranks deals for the lead slots.
const hardSoon = (r, date) => r.kind !== "deal" && r.priority_on >= date && daysBetween(date, r.priority_on) <= 1;
const groupRank = (r, date) => (hardSoon(r, date) ? 0 : r.kind === "deal" ? 1 : 2);
export function buildQueue(date, { records = sourceRecords({ on: date }), previous = (d) => readQueue(d), skip = [], posted = wasPosted, today = todayEastern() } = {}) {
  if (!ISO.test(date)) throw new Error(`date must be YYYY-MM-DD, got ${date}`);
  for (const s of skip) if (!s?.item_id || !String(s.reason ?? "").trim()) throw new Error("each skipped item needs item_id and a reason");
  const skipped = new Set(skip.map((s) => s.item_id));
  const recent = new Set();
  // Deals rotate through the single daily deal slot, so a deal waits DEAL_REPEAT_GAP_DAYS before repeating.
  // A past day's entry counts only if it was posted (a receipt exists); today's and later planned entries count.
  for (let i = 1; i <= DEAL_REPEAT_GAP_DAYS; i += 1) {
    const day = addDays(date, -i);
    for (const entry of previous(day)?.entries ?? []) {
      if (!(i <= REPEAT_GAP_DAYS || entry.kind === "deal")) continue;
      if (day < today && !posted(day, entry.id)) continue;
      recent.add(entry.item_id);
    }
  }
  const eligible = records
    .filter((r) => !r.third_party && shareable(r) && lastPostDay(r.expires_on) >= date && r.observed_on <= date && daysBetween(r.observed_on, date) <= MAX_OBSERVATION_AGE_DAYS && !recent.has(r.id) && !skipped.has(r.id))
    .map((r) => ({ r, key: r.priority_on >= date ? r.priority_on : r.expires_on }))
    .sort((a, b) => a.key.localeCompare(b.key) || a.r.id.localeCompare(b.r.id))
    // Social v3: real deals (only real deals are shareable, D22) take the day's first slots, where the
    // Facebook and Instagram caps are spent; most urgent first within deals and within events.
    .sort((a, b) => groupRank(a.r, date) - groupRank(b.r, date) || dealRank(a.r, date) - dealRank(b.r, date))
    // Persona review: at most one deal a day (followers should not see the same pass template twice in
    // a day); deals rotate through the Facebook/Instagram lead slot.
    .filter((x, i, all) => x.r.kind !== "deal" || all.findIndex((y) => y.r.kind === "deal") === i)
    .slice(0, unitCap(date))
    .map(({ r }) => r);
  const slots = SLOTS[unitCap(date)];
  const used = Object.fromEntries(PLATFORMS.map((p) => [p, 0]));
  const entries = eligible.map((r, i) => {
    const id = `${date}-${r.id}`;
    const all = variants(r, id);
    const platforms = {};
    for (const p of PLATFORMS) if (used[p] < DAILY_CAPS[p]) { platforms[p] = all[p]; used[p] += 1; }
    return {
      id,
      item_id: r.id,
      kind: r.kind,
      scheduled_at: easternTime(date, slots[i]),
      expires_at: easternTime(r.expires_on, "00:00"),
      source: { official_url: r.official_url, label: r.source_label, observed_on: r.observed_on },
      page: r.page,
      image: { path: `site/${cardFile(r)}`, url: `${SITE}/${cardFile(r)}`, width: 1080, height: 1350, alt: cardAlt(r) },
      platforms,
    };
  });
  return {
    date,
    note: "Generated by tools/social-queue.mjs from fresh-items.json and deal-checks.json. Posting (G04) must skip any entry past expires_at and never post an entry twice.",
    entries,
    ...(skip.length ? { skipped: skip.map(({ item_id, reason }) => ({ item_id, reason })) } : {}),
  };
}

// Re-render the text and card of each entry already in a queue from the current records, keeping the
// day's selection, slots and stored skips (G11: a template change must not reselect a posted day).
// Platforms keep the set the entry already had; an entry whose record is gone is left for validation.
export function refreshQueue(queue, { records = sourceRecords({ on: queue?.date }) } = {}) {
  const byId = new Map(records.map((r) => [r.id, r]));
  const entries = queue.entries.map((entry) => {
    const r = byId.get(entry.item_id);
    if (!r) return entry;
    const all = variants(r, entry.id);
    const platforms = Object.fromEntries(Object.keys(entry.platforms).map((p) => [p, all[p]]));
    return {
      ...entry,
      source: { official_url: r.official_url, label: r.source_label, observed_on: r.observed_on },
      page: r.page,
      image: { ...entry.image, path: `site/${cardFile(r)}`, url: `${SITE}/${cardFile(r)}`, alt: cardAlt(r) },
      platforms,
    };
  });
  return { ...queue, entries };
}

// G09 step 3 (OWNER D15): the deal fast lane. A deal verified on the official page today (observed_on is
// the queue date; shareable: worth_it or only_for, real deal per D22) joins TODAY's queue at the first free or
// pending slot at least `leadMinutes` from now, without breaking any cap. Entries that already posted
// on any platform, or whose slot is too close, are locked and keep their slot and platforms. Pending
// entries move down one slot each behind the new deal; the last pending event falls off when the
// day's units are full and is stored in `skipped` with the reason. Pending entries' platforms are then
// re-assigned in slot order within the remaining daily caps, so the deal takes Facebook or Instagram
// whenever a pending entry held it. Still one deal a day (persona rule in buildQueue): a pending deal
// that has posted nowhere gives way to the same-day deal (stored in `skipped`); a deal that already
// posted or is about to blocks the fast lane. Never a repeat of a recently posted deal.
// Run it on a fresh main just before release: locks are decided from `now` and the receipts on disk.
// Returns { queue, dropped, platforms } or throws with the reason the deal cannot go out today.
export const FAST_LANE_LEAD_MINUTES = 20;
export function fastLane(queue, itemId, { records = sourceRecords({ on: queue?.date }), now = new Date(), posted = wasPosted, previous = (d) => readQueue(d), leadMinutes = FAST_LANE_LEAD_MINUTES } = {}) {
  const date = queue?.date;
  if (!ISO.test(date ?? "")) throw new Error("queue date missing");
  const today = new Intl.DateTimeFormat("en-CA", { timeZone: "America/New_York" }).format(now);
  if (date !== today) throw new Error(`the fast lane only adds to today's queue (${today}), not ${date}`);
  const r = records.find((x) => x.id === itemId);
  if (!r) throw new Error(`no verified record ${itemId}`);
  if (r.kind !== "deal") throw new Error(`${itemId} is not a deal check`);
  if (r.third_party || !shareable(r)) throw new Error(`${itemId} is not shareable (worth_it or only_for, priced, saves at least 5%)`);
  if (lastPostDay(r.expires_on) < date) throw new Error(`${itemId} expires ${r.expires_on}; its last post day has passed`);
  if (r.observed_on !== date) throw new Error(`${itemId} was observed ${r.observed_on}; the fast lane needs today's official-page check`);
  if (queue.entries.some((e) => e.item_id === itemId)) throw new Error(`${itemId} is already in today's queue`);
  if ((queue.skipped ?? []).some((x) => x.item_id === itemId)) throw new Error(`${itemId} is in today's skipped list (an operator decision); remove the skip first`);
  for (let i = 1; i <= DEAL_REPEAT_GAP_DAYS; i += 1) {
    const day = addDays(date, -i);
    if ((previous(day)?.entries ?? []).some((e) => e.item_id === itemId && posted(day, e.id))) throw new Error(`${itemId} posted on ${day}; deals wait ${DEAL_REPEAT_GAP_DAYS} days before repeating`);
  }
  const cutoff = now.getTime() + leadMinutes * 60000;
  const locked = (e) => Date.parse(e.scheduled_at) < cutoff || posted(date, e.id);
  const fixed = queue.entries.filter(locked);
  if (fixed.some((e) => e.kind === "deal")) throw new Error("today's deal already posted or is about to; one deal a day, so queue the new deal for tomorrow");
  const allPending = queue.entries.filter((e) => !locked(e)).sort((a, b) => a.scheduled_at.localeCompare(b.scheduled_at));
  const replacedDeals = allPending.filter((e) => e.kind === "deal");
  const pending = allPending.filter((e) => e.kind !== "deal");
  // The pending deal was chosen for urgency or saving (dealRank); it gives way only to an equal or better deal.
  for (const e of replacedDeals) {
    const rec = records.find((x) => x.id === e.item_id);
    if (rec && dealRank(rec, date) < dealRank(r, date)) throw new Error(`today's pending deal ${e.item_id} outranks ${itemId} (deadline or bigger saving); queue the new deal for tomorrow`);
  }
  const used = new Set(queue.entries.map((e) => e.scheduled_at));
  const slotTimes = [...allPending.map((e) => e.scheduled_at), ...SLOTS[unitCap(date)].map((s) => easternTime(date, s)).filter((t) => !used.has(t) && Date.parse(t) >= cutoff)]
    .sort();
  if (!slotTimes.length) throw new Error("no slot left today at least " + leadMinutes + " minutes from now; queue it for tomorrow");
  const byId = new Map(records.map((x) => [x.id, x]));
  const id = `${date}-${r.id}`;
  const newEntry = {
    id, item_id: r.id, kind: r.kind,
    expires_at: easternTime(r.expires_on, "00:00"),
    source: { official_url: r.official_url, label: r.source_label, observed_on: r.observed_on },
    page: r.page,
    image: { path: `site/${cardFile(r)}`, url: `${SITE}/${cardFile(r)}`, width: 1080, height: 1350, alt: cardAlt(r) },
    platforms: {},
  };
  // The deal goes first among pending entries.
  const order = [newEntry, ...pending];
  const room = Math.max(0, unitCap(date) - fixed.length);
  const kept = order.slice(0, Math.min(room, slotTimes.length));
  const droppedEntries = order.slice(kept.length);
  if (!kept.includes(newEntry)) throw new Error("no unit left today; queue it for tomorrow");
  const usedCaps = Object.fromEntries(PLATFORMS.map((p) => [p, fixed.filter((e) => e.platforms?.[p]).length]));
  const placed = kept.map((e, i) => {
    const rec = e === newEntry ? r : byId.get(e.item_id);
    if (!rec) throw new Error(`${e.id}: source record no longer exists; regenerate the queue first`);
    const all = variants(rec, e.id);
    const platforms = {};
    for (const p of PLATFORMS) if (usedCaps[p] < DAILY_CAPS[p]) { platforms[p] = all[p]; usedCaps[p] += 1; }
    return { ...e, scheduled_at: slotTimes[i], platforms };
  });
  if (!Object.keys(placed[0].platforms).length) throw new Error("every platform's daily cap is spent today; queue it for tomorrow");
  const entries = [...fixed, ...placed].sort((a, b) => a.scheduled_at.localeCompare(b.scheduled_at))
    .map(({ id: eid, item_id, kind, scheduled_at, expires_at, source, page, image, platforms }) => ({ id: eid, item_id, kind, scheduled_at, expires_at, source, page, image, platforms }));
  const dropped = [
    ...replacedDeals.map((e) => ({ item_id: e.item_id, reason: `Fast lane (G09): gave way to the same-day deal ${r.id} (one deal a day); it had not posted on any platform.` })),
    ...droppedEntries.map((e) => ({ item_id: e.item_id, reason: `Fast lane (G09): moved out of the day by the same-day deal ${r.id}; the day's ${unitCap(date)} units were full.` })),
  ];
  const skipped = [...(queue.skipped ?? []).filter((s) => !dropped.some((d) => d.item_id === s.item_id)), ...dropped];
  const out = { ...queue, entries, ...(skipped.length ? { skipped } : {}) };
  // Later queues that still plan this deal would repeat it inside DEAL_REPEAT_GAP_DAYS: the operator regenerates them.
  const later = [];
  for (let i = 1; i <= DEAL_REPEAT_GAP_DAYS; i += 1) if ((previous(addDays(date, i))?.entries ?? []).some((e) => e.item_id === itemId)) later.push(addDays(date, i));
  return { queue: out, dropped: dropped.map((d) => d.item_id), platforms: Object.keys(placed.find((e) => e.id === id).platforms), later };
}

export function queueFiles(dir = queueDir) {
  return existsSync(dir) ? readdirSync(dir).filter((n) => /^\d{4}-\d{2}-\d{2}\.json$/.test(n)).sort() : [];
}

// Returns a list of problems; empty means the queue may be handed to the posting workflow.
const REACH_FROM = "2026-11-02"; // G15: older queues were posted before D30
export function validateQueue(queue, { records = sourceRecords({ on: queue?.date }), today = null, siteDir = join(root, "site") } = {}) {
  const problems = [];
  const date = queue?.date;
  if (!ISO.test(date ?? "")) return ["queue date missing"];
  const entries = queue.entries ?? [];
  if (entries.length > unitCap(date)) problems.push(`${date}: ${entries.length} entries exceeds ${unitCap(date)} units/day`);
  const perPlatform = Object.fromEntries(PLATFORMS.map((p) => [p, 0]));
  const ids = new Set();
  const byId = new Map(records.map((r) => [r.id, r]));
  for (const entry of entries) {
    const where = `${date} ${entry.id}`;
    if (ids.has(entry.item_id)) problems.push(`${where}: item queued twice`);
    ids.add(entry.item_id);
    const s = entry.source ?? {};
    if (!/^https:\/\//.test(s.official_url ?? "") || !s.label || !ISO.test(s.observed_on ?? "")) problems.push(`${where}: source url, label and observed_on are required`);
    if (s.observed_on > date || daysBetween(s.observed_on, date) > MAX_OBSERVATION_AGE_DAYS) problems.push(`${where}: observation ${s.observed_on} is not within ${MAX_OBSERVATION_AGE_DAYS} days before ${date}`);
    if (!(Date.parse(entry.scheduled_at) < Date.parse(entry.expires_at))) problems.push(`${where}: scheduled after it expires`);
    if (!/T00:00:00-0[45]:00$/.test(entry.expires_at ?? "") || entry.expires_at.slice(0, 10) <= date) problems.push(`${where}: expires_at must be 00:00 ET on a day after the queue date`);
    if (!entry.scheduled_at.startsWith(date)) problems.push(`${where}: scheduled on another day`);
    const img = entry.image ?? {};
    if (!img.alt || img.width !== 1080 || img.height !== 1350 || !/^site\/social\/cards\/[a-z0-9-]+\.jpg$/.test(img.path ?? "")) problems.push(`${where}: image must be a 1080x1350 site/social/cards JPEG with alt text`);
    else if (siteDir && !existsSync(join(siteDir, "..", img.path))) problems.push(`${where}: card ${img.path} not rendered`);
    for (const [p, v] of Object.entries(entry.platforms ?? {})) {
      if (!LIMITS[p]) { problems.push(`${where}: unknown platform ${p}`); continue; }
      perPlatform[p] += 1;
      if (!v.text || v.text.length > LIMITS[p].text) problems.push(`${where}: ${p} text missing or over ${LIMITS[p].text}`);
      if (LIMITS[p].title && (!v.title || v.title.length > LIMITS[p].title)) problems.push(`${where}: ${p} title missing or over ${LIMITS[p].title}`);
      if (LIMITS[p].hashtags && (v.text.match(/#\w+/g) ?? []).length > LIMITS[p].hashtags) problems.push(`${where}: ${p} has too many hashtags`);
      if (date >= REACH_FROM && p === "facebook" && /#\w/.test(v.text)) problems.push(`${where}: facebook carries no hashtags (D30)`);
      if (date >= REACH_FROM && p === "threads" && (v.text.match(/#\w+/g) ?? []).length > 1) problems.push(`${where}: threads has at most one topic hashtag (D30)`);
      if (!v.link?.startsWith(SITE)) problems.push(`${where}: ${p} link must point to ${SITE}`);
    }
    // While an entry can still be posted, it must match the current verified record exactly.
    if (today && date >= today) {
      const record = byId.get(entry.item_id);
      if (!record) problems.push(`${where}: source record no longer exists; regenerate the queue`);
      else {
        if (record.third_party) problems.push(`${where}: third-party record`);
        if (!shareable(record)) problems.push(`${where}: deal is not scored worth_it or only_for, or is not a real deal (D22: priced, saves at least 5%); regenerate the queue`);
        if (record.observed_on !== s.observed_on || record.expires_on !== entry.expires_at.slice(0, 10)) problems.push(`${where}: record changed (observed or expiry); regenerate the queue`);
        if (`site/${cardFile(record)}` !== img.path) problems.push(`${where}: card no longer matches the record; regenerate`);
        const fresh = variants(record, entry.id);
        for (const [p, v] of Object.entries(entry.platforms ?? {})) {
          if (fresh[p] && fresh[p].text !== v.text) problems.push(`${where}: ${p} text differs from the record; regenerate`);
          if (fresh[p] && JSON.stringify(fresh[p].user_tags) !== JSON.stringify(v.user_tags)) problems.push(`${where}: ${p} photo tag differs from the record; regenerate`);
        }
      }
    }
  }
  for (const s of queue.skipped ?? []) {
    if (!s?.item_id || !String(s.reason ?? "").trim()) problems.push(`${date}: a skipped item needs item_id and a reason`);
    else if (ids.has(s.item_id)) problems.push(`${date} ${s.item_id}: listed as skipped but also queued`);
  }
  for (const [p, n] of Object.entries(perPlatform)) if (n > DAILY_CAPS[p]) problems.push(`${date}: ${p} has ${n} posts, cap ${DAILY_CAPS[p]}`);
  return problems;
}

if (process.argv[1] && fileURLToPath(import.meta.url) === process.argv[1]) {
  const { writeFileSync, mkdirSync } = await import("node:fs");
  // node tools/social-queue.mjs YYYY-MM-DD [--skip <item-id> "<reason>"]...
  // A regeneration keeps the skips already stored in that day's queue; --skip adds to them
  // (a repeated item id replaces its stored reason).
  const [date, ...rest] = process.argv.slice(2);
  if (rest[0] === "--refresh") {
    // node tools/social-queue.mjs YYYY-MM-DD --refresh   (re-render texts and cards; same entries)
    const existing = readQueue(date);
    if (!existing) throw new Error(`No ops/social-queue/${date}.json to refresh`);
    const refreshed = refreshQueue(existing);
    writeFileSync(join(queueDir, `${date}.json`), `${JSON.stringify(refreshed, null, 2)}\n`);
    console.log(`Refreshed ops/social-queue/${date}.json in place: ${refreshed.entries.map((e) => e.item_id).join(", ")}`);
    process.exit(0);
  }
  if (rest[0] === "--fast") {
    // node tools/social-queue.mjs YYYY-MM-DD --fast <deal-check-id> [--now <ISO time>]   (G09 step 3)
    const existing = readQueue(date);
    if (!existing || !rest[1]) throw new Error("usage: node tools/social-queue.mjs <today> --fast <deal-check-id> [--now <ISO time>] (today's queue must exist)");
    const nowArg = rest[2] === "--now" ? new Date(rest[3]) : new Date();
    const { queue, dropped, platforms, later } = fastLane(existing, rest[1], { now: nowArg });
    writeFileSync(join(queueDir, `${date}.json`), `${JSON.stringify(queue, null, 2)}\n`);
    const e = queue.entries.find((x) => x.item_id === rest[1]);
    console.log(`Fast lane: ${rest[1]} at ${e.scheduled_at} on ${platforms.join(", ")}${dropped.length ? `; moved out: ${dropped.join(", ")}` : ""}.${later.length ? ` Regenerate ${later.join(", ")} (they also plan this deal).` : ""} Now run node tools/social-cards.mjs ${date}.`);
    process.exit(0);
  }
  const skip = [];
  for (let i = 0; i < rest.length; i += 1) {
    if (rest[i] !== "--skip" || !rest[i + 1] || !rest[i + 2]) throw new Error('usage: node tools/social-queue.mjs YYYY-MM-DD [--skip <item-id> "<reason>"]...');
    skip.push({ item_id: rest[i + 1], reason: rest[i + 2] });
    i += 2;
  }
  const stored = ISO.test(date ?? "") ? readQueue(date)?.skipped ?? [] : [];
  const merged = [...stored.filter((s) => !skip.some((n) => n.item_id === s.item_id)), ...skip];
  const queue = buildQueue(date, { skip: merged });
  mkdirSync(queueDir, { recursive: true });
  writeFileSync(join(queueDir, `${date}.json`), `${JSON.stringify(queue, null, 2)}\n`);
  console.log(`Wrote ops/social-queue/${date}.json with ${queue.entries.length} entries: ${queue.entries.map((e) => e.item_id).join(", ")}${queue.skipped ? `; skipped: ${queue.skipped.map((s) => s.item_id).join(", ")}` : ""}`);
}
