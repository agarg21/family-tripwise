# Family Tripwise design system v1 (2026-10-30)

Who we design for: US parents of young kids, mostly on phones, arriving from Facebook, Pinterest and Google, wary of "deals" and AI content. Owner direction: "whatever the humans we are catering to will like." So: **warm and friendly, but calm and trustworthy**: the brand's cream, teal, coral and sun from the logo; rounded friendly headings; big, plain numbers; real, relevant photos; lots of white space; nothing that looks like an ad.

Principles
1. **Answer first.** The first phone screen shows what, where and (for deals) cost and saving. Chrome never takes more than one row.
2. **Numbers are the heroes.** Prices and savings are the biggest text on a card, with the basis in small text right under them.
3. **One way to do each thing.** One page-top pattern, one card, one chip set, one table style. New patterns are added here first.
4. **Real and relevant.** Credited real photos of the page's own place. No AI images of real places, no repeated stock animals, no promotional art.
5. **Calm trust.** Sources and dates are always visible but small; labels say "estimate"; no countdown timers, no red "HURRY".

## Tokens (source of truth: `:root` in `site/styles.css`)
Colors (brand, from `brand/logo.svg`)
| Token | Value | Use |
|---|---|---|
| `--c-teal-900` | #0b4946 | brand dark, header mark, primary button hover |
| `--c-teal-700` | #126c67 | links, primary buttons, focus ring |
| `--c-mint-300` | #8fd0c4 | illustration accent |
| `--c-mint-100` | #e6f2f0 | info surfaces |
| `--c-coral-500` | #db6d4a | brand accent (logo, eyebrow dot), never body text |
| `--c-coral-700` | #a44822 | eyebrow text, "costs more" text (AA on cream) |
| `--c-coral-100` | #fbe9e3 | "costs more" / skip surfaces |
| `--c-sun-400` | #f0bd56 | highlight, "only for" chip border |
| `--c-sun-100` | #fff7e3 | "only for" chip / note surfaces |
| `--c-save-700` | #1f6b45 | saving text |
| `--c-save-100` | #e6f4ea | saving surfaces |
| `--c-ink` | #142029 | text |
| `--c-ink-muted` | #43515a | secondary text (≥7:1 on cream) |
| `--c-paper` | #fffaf2 | page background |
| `--c-surface` | #ffffff | cards |
| `--c-line` | #ded8cc | borders, dividers |

Type: headings **Nunito 800** (the wordmark face, self-hosted woff2); body system UI stack. Body 16 px, line height 1.5 today (target: 17 px from 760 px and 1.55, batch 2).
| Token | Size | Use |
|---|---|---|
| `--t-xs` | 0.8125rem | credits, sources |
| `--t-sm` | 0.875rem | basis lines, chips, captions |
| `--t-base` | 1rem | body |
| `--t-lg` | 1.1875rem | lead line, card titles (h3) |
| `--t-xl` | clamp(1.375rem, 3.2vw, 1.625rem) | section titles (h2) |
| `--t-2xl` | clamp(1.75rem, 5.2vw, 2.5rem) | page title (h1), one per page |
| `--t-num` | clamp(1.375rem, 4.5vw, 1.875rem) | big figures on price cards |

Spacing scale: `--s-1` 4px, `--s-2` 8px, `--s-3` 12px, `--s-4` 16px, `--s-5` 24px, `--s-6` 32px, `--s-7` 48px, `--s-8` 64px. Gutter 16px on phones.
Radius: `--r-sm` 8px (chips, inputs), `--r-md` 14px (cards, photos), `--r-pill` 999px (buttons). Shadow: `--shadow-card` 0 2px 14px rgba(20,32,41,.07).
Widths: `--w-text` and `--w-read` 52ch (about 70 characters of running text; a `ch` is the wider "0", so owner's ~68 characters is 52ch; Q21, 2026-11-05); `--w-page` 1120px. Base CSS caps `main` p, li, dd, blockquote and figcaption at this width. From 821 px, answer boxes, trust panels and the holiday nudge share one width (`--w-box` 40rem; text inside an answer box fills it, about 76 characters), so narrow text leaves no half-empty card and edges line up (the DC hotels nudge stays 52ch under its own rule). Boxes with cards or columns keep the page width: savers, `#holiday-answer`, `#this-week-answer`, `#san-antonio-hotel-answer`, the Orlando `.activity-glance`.

## Components
1. **Site header**: one row at every width, about 53 px tall, sticky. Logo mark + "family tripwise" wordmark; Deals and This week as outline buttons; only the button for the page you are on is filled (`aria-current`), so a filled button always means "you are here" (hover is a pale mint tint, never the fill; owner 2026-11-03: the old always-filled Deals button read as selected on every page); a "Cities" disclosure (`<details>`, works without JavaScript) whose panel lists the cities A–Z by full name ("New York City", "London, UK") and ends with "How we check our facts" (about page); a "Christmas with kids" group of the holiday guides sits above the cities (QUEUE G17). Under 480 px This week moves into the panel (top item, as a link) and the button reads "Menu".
2. **Page top**: eyebrow (place · trip type, coral-700, uppercase `--t-xs`), h1 (`--t-2xl`), one lead line (≤30 words, `--t-lg`, ink-muted), byline (`--t-xs`). No tall empty band: top padding `--s-6` phone / `--s-7` desktop. Photo directly below, about 180px tall on phones (16:8) and at most 280px on desktop, `object-fit: cover`, credit underneath. Variant, pass-brand pages (R1, `hero_beside` in deals-pages.mjs; all five pass-brand pages since 11-14; the Black Friday page since 12-15; the eight Christmas city pages since 12-17): from 1024px the photo sits beside the h1 in a two-column grid (text 1fr, photo up to 380px, gap `--s-6`, 16:9 crop, credit `--t-xs`); below 1024px it stays a banner under the answer box. Each width shows the photo once. Variant, deal pages with `photo_in_hero` (Busch Gardens Tampa since 12-18; only when the h1 gives the price): the photo replaces the price box, beside the spend-vs-save card on desktop and under the chips on phones.
3. **Glance / answer box**: white card, teal left rule, ≤4 bullets or a 3-figure row. Christmas city pages (12-17): from 900px the price and its note run across the top above a thin line and the bullets use two columns. Dates variant (`answer_dates`, `.holiday-dates`; New York, San Diego, DC, Orlando, Boston and Chicago since 12-20): under the price, one short row per date (label and link left, price right) with one basis line above, replacing the day-plan, meal and New Year's Eve bullets; then at most 4 bullets. From 900px the rows sit left of the bullets. Itinerary variant (plan box), also used on the NYC hotels page (G18): the box comes directly under the page top and the photo follows it, so the cost stays on the first phone screen; the box uses `--w-box` from 821 px with day rows stacked, and the lead line uses `--w-read`.
   Holiday-hours box (12-17, `holiday-hours-box.mjs`, leaves after Jan 3): the Christmas Day answer, then one row per venue (name, hours at right, note, closed days in coral-700), or one row per day when hours change by date (Chicago).
4. **Spend-vs-save card**: three figures in a row (Without · With · You save) at `--t-num`, the saving on `--c-save-100`; "costs more" on `--c-coral-100`; basis line `--t-sm` underneath; "estimate" always present.
5. **Chips**: pill, `--t-sm`, 1px border. Variants: worth-it (save), only-for (sun), skip (coral), neutral (line).
6. **Card** (deal, hotel, activity): white, `--r-md`, `--shadow-card`, padding `--s-4`/`--s-5`; title h3 `--t-lg` link; figures; one-line deadline; small source line.
7. **Section**: h2 `--t-xl` with `--s-7` above; collapsible `<details>` for long terms, with a clear summary label.
8. **Table**: compact, zebra rows on `--c-paper`, sticky first column on phones, numbers right-aligned.
9. **Photo with credit**: `--r-md`, credit `--t-xs` ink-muted directly under the photo. On guide pages of a city with a holiday guide, one quiet line follows the first photo (`.holiday-nudge`, mint-100, `--t-base`).
10. **Buttons**: primary pill teal-700 on white text; secondary outline teal-700.
11. **Footer**: quiet, `--t-sm`, links and the "how we check" line.
12. **Event list** (holiday and this-week pages; one pattern, reference site/holidays/chicago-christmas-with-kids.html): phone page top has `--s-4` padding and no tall band, answer box next. Compare table first: name, place, dates, cost on the right. Then cards (`.holiday-card`): h3 name, one place line, cost as the strongest line (`--t-num`; `--t-xl` for longer wording such as "Free with your own skates"), "checked" date, When, kid bullets (aim for 2 on new cards), Costs extra, then tickets, tips and sources in a `<details>`. Never a card without a cost line: if no price is published, say "No cost listed" or what to check. Christmas Eve and Christmas Day cards (`.holiday-days`) are two equal columns from 760 px, prices bold; the notes go under the Christmas Day card when the Christmas Eve list is clearly longer. For a long day (New York, `cost_groups`, 12-19) each card is full width: free outings, then paid ones from the lowest price, each row with the name, the price at the right and the hours underneath; the two lists sit side by side from 760 px. On phones the compare table uses a short name and a neighborhood (`table_name`, `table_place`, `table_wide_names`); the card keeps the full name and address. On the Christmas city pages a section's main list of 4 or more lines, and a news list of 2 or more, runs in two columns from 760 px (`.holiday-city`). A day-by-day plan (`.holiday-plan`, 12-18) is its own full-width block with an h3: one divided card on phones, small cards that fill each row from 760 px, prices bold; never a list nested in a pick. /this-week/ is the compact form: date and city, linked name, bold cost line.
13. **Short itinerary** (`.itinerary-simple` on body; DC and Boston, 12-17): three day cards in a row from 960 px, swaps 3 × 2, then one full-width row per venue with Hours | Entry visible, other rules in a labelled `<details>`, sources small below. The "facts checked" panel follows the venue rows.
14. **Compact filter cards** (Chicago things-to-do, phones, 12-18): where the table above already lists every fact, a filter card is name, one line, bold cost, then one quiet line for age, time and area.

## Templates and reference pages
| Template | Reference page (after restyle) |
|---|---|
| Things to do | site/things-to-do/san-diego-with-kids.html |
| Where to stay | site/where-to-stay/london-family-hotels.html |
| Deal check | site/deals/busch-gardens-tampa-2027-fun-card.html |
| Deals hub | site/deals/index.html |
| Home | site/index.html |
Approved screenshots live in `docs/design/reference/` once the owner has seen them on a contact sheet.

## Rollout (owner D23, 2026-10-30)
Batch 1 header and tokens · batch 2 page tops and photos · batch 3 cards, chips and tables · batch 4 the rest. Each batch: tests, Playwright at 1280/390/320, integrity + persona + design review, verified release.
