# Ski resort sprint (owner D64, 2026-11-29)

> 2026-12-28 (owner D84): no new resort pages. Improvements to the live 85: ski-small-mountains-2027-01.md.

Goal: within 2 days, every resort snowcam reads (105) has a crisp Family Tripwise conditions page built from one template and one data file per resort.

## Research record (one file per resort)

`tools/page-generation/resort-research/<slug>.json`. The slug is kebab-case of the resort name (e.g. `hunter-mountain`); keep the existing slug for the 31 live resorts.

```json
{
  "slug": "hunter-mountain",
  "feed_key": "hunter",
  "name": "Hunter Mountain",
  "town": "Hunter, New York",
  "state": "NY",
  "region": "Northeast",
  "observed_on": "2026-11-29",
  "links": {
    "report": "official snow/conditions report URL",
    "cams": "official cams page",
    "trail_map": "official trail map page or PDF",
    "tickets": "official lift ticket page",
    "lessons": "official kids lessons / ski school page",
    "getting_here": "official directions / getting here page",
    "deals": "official deals or kids-ski-free page, if any"
  },
  "opening": {"date": "YYYY-MM-DD or null", "text": "plain one-liner", "quote": "verbatim", "url": "..."},
  "facts": [
    {
      "field": "lesson_ages",
      "text": "Plain one-liner, 25 words or fewer, for a parent",
      "value": "optional short value, e.g. $129",
      "price_basis": "prices only: per person, per day, which ticket, online or window, which date(s)",
      "quote": "exact verbatim sentence(s) from the page",
      "url": "page the quote is on",
      "observed_on": "2026-11-29"
    }
  ],
  "blocked": ["urls that would not load or returned no usable text"],
  "notes": "anything a reviewer should know, e.g. prices are date-based in a live calendar"
}
```

The `field` value is one of:
- `lesson_ages`: youngest and oldest ages for kids' group lessons
- `lesson_price`
- `childcare`: ages and price
- `child_ticket_ages`: what counts as a child or youth ticket
- `kids_ski_free`: free or discounted kids' tickets and their conditions
- `adult_day_ticket`
- `child_day_ticket`
- `season_pass`: which passes are valid there (Epic, Ikon, Indy and so on), with any family pass deal
- `deal`: a current official deal, with its book-by and valid dates
- `nearest_airport`: name and distance as the resort states it
- `shuttle`
- `train`
- `drive_estimate`: only as the resort itself states it, e.g. "about 2.5 hours from NYC"
- `parking`
- `tubing`
- `indoor_backup`
- `snowmaking`
- `beginner_area`: a magic carpet or learning area for kids

## Rules (evidence integrity, AGENTS.md)

- Use official resort or operator pages only, plus official airport, Amtrak or state DOT pages for travel. No third-party sites, forums or OnTheSnow.
- Never invent anything. Each fact needs a verbatim quote and its URL. If a page will not load, list it in `blocked` and move on.
- Prices keep currency, unit (per person, per day), which ticket, the date or "from" basis, and whether online or window. Prices that change by date go in `notes` as "date-based"; record one observed date and price only if the page shows it.
- Fetch each URL at most once. Don't log in, submit forms, or work around blocks or robots.
- Write only your own resort files. Don't commit, and don't edit any other file.
