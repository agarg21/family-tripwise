# Kids' lift ticket ages on 5 Vail Resorts pages (checked 2026-12-27)

Source: the Dec 26 resort-facts artifact (workflow run 51997319322, `resort-fact-pages.json`, home pages read 2026-12-26). No new fetch: the home pages were read by the weekly reader within the last 7 days.

Each home page has one booking widget whose lines run in this order: "Lift tickets", "Age Group", "Select Age", the lift ticket ages, then a second set ("Adults (Ages 13+)", "Children (Ages 0-12)"), then the group-lesson ages ("Beginner", "First Day of Lesson(s)" follow). The quoted "Children (Ages 0-12)" belongs to the second set, not to the lift ticket ages, which list "Child (Ages 5 - 12)" on every one of the five pages. The second set is unlabelled in the text, so we don't say what it is for.

| Resort | Lift ticket ages on the home page (Dec 26) | Was on our page | Now |
|---|---|---|---|
| Heavenly | Adult 19-64, Child 5-12, Senior 65+, Teen 13-18 | "5-12, 0-12" and "lists children ages 0 to 12 as one group" | 5-12 only |
| Liberty | Adult 13-64, Child 5-12, Senior 65+ | "5-12, 0-12" | 5-12 only |
| Seven Springs | Adult 13-64, Child 5-12, Senior 65+ | "5-12, 0-12" | 5-12 only |
| Beaver Creek | Adult 13-64, Child 5-12, Senior 65+ | "lift tickets list children as ages 0 to 12" | "child ticket age group of ages 5 to 12" |
| Crested Butte | Adult 13-64, Child 5-12, Senior 65+ | "Epic Pass children's ages are listed as 0-12" | "child ticket age group of ages 5 to 12" |

Not added: what children 4 and under pay (not in the home-page text). The research validator now rejects a `child_ticket_ages` fact that quotes "Children (Ages 0-12)" (tools/page-generation/resort-research.mjs).
