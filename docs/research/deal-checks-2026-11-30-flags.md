# Deal-watch flags, 2026-11-30 (QUEUE G09w)

Leads: two `changed` flags from the deal watcher, detected 2026-11-30 ~02:00Z (code read of the official offers pages; extracted lines only). No page fetched this run: both pages were read within 7 days (rule: use the extract).

| Source | Observed | Observed value | Change vs previous |
|---|---|---|---|
| https://www.sixflags.com/fiestatexas/special-offers (watcher extract) | 2026-11-30 02:00Z | "Get a 2027 Silver Pass for the price of a 2027 Good Any Day Ticket. Ends 11/30. Plus, a FREE Bring-A-Friend ticket with new passes, renewals and memberships." | Same line said "Ends 11/27." The page's Black Friday banner already said "Ends 11/30" on Nov 28 (deal-checks-2026-11-28-six-flags-extended.md); the pass paragraph now agrees. |
| https://www.clubmed.us/o/best-all-inclusive-vacation-deals (watcher extract) | 2026-11-30 01:59Z | Countdown "Ends in: 0 days, 23 hours, 31 minutes..." | Countdown ticking only (script timer; implies about Dec 1 01:30Z). |

Decision: no public change.
- Fiesta Texas: the six-flags-fiesta-texas-2027-silver-pass check already lists the deal to Nov 30 (expires_on 2026-11-30) and says the Daily Tickets page showed 11/27 on Nov 28. The new line confirms the offers-page date; the card drops on schedule after Nov 30. Not re-dated (Daily Tickets page not re-read).
- Club Med: a countdown is not a published date (as 11-24 note). The standing kids-under-4 check (book by Jan 4, 2027) is unchanged; re-try clubmed.us once from Dec 1 as held.
Both flags deleted.
