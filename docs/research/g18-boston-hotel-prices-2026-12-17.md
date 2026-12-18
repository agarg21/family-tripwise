# G18 Boston family-hotel prices: refresh (2026-12-17)

Owner D39 protocol (docs/plan/hotel-price-samples.md): the same 1-night Google Hotels searches as Nov 22, re-run via DataForSEO on
2026-12-17 ET (requests ops/research-requests/g18-bos-{a,b,c,d,retry}-2026-12-17.json; receipts
docs/research/dataforseo-g18-bos-{a,b,c,d,retry}-2026-12-17.json; 40 searches, USD 0.160, all calls succeeded). Family of 4 = 2 adults +
kids 5 and 8; family of 5 = 2 adults + kids 4, 8, 12 (normal weekend only). USD per night, unpaid listing under the hotel's exact
title; Google shows no room type, taxes or fees. Estimates, not quotes. Format: Fri , Sat nightly, Nov 22 -> Dec 17; "-" = no price
shown (never read as sold out); "also" = a second keyword's different figure.

| Hotel | Jan 22-23, 2027 | Dec 25-26, 2026 | Jan 1-2, 2027 | Family of 5, Jan 22-23 |
|---|---|---|---|---|
| Residence Inn by Marriott Boston Back Bay/Fenway | 319 , 279 -> 319 , 279 | - , 329 -> 278 , 279 also /325 | 284 , - -> 194 , - | - , - -> - , - |
| Hilton Boston Park Plaza | 239 , 239 -> 248 , 213 | 248 , 287 -> 243 , 282 | 230 , 230 -> 221 , 221 | - , - -> - , - |
| Four Seasons Hotel Boston | - , - -> - , - | - , - -> - , - | - , - -> - , - | - , - -> - , - |
| The Langham, Boston | 685 , 585 -> 659 , 566 also /659 | 618 , 569 -> 868 , 765 also /891 | 569 , 489 -> 699 , 699 | - , - -> - , - |

Page effects (site/where-to-stay/boston-family-hotels.html): glance band $239-$635 -> $231-$613 a night. Residence Inn now priced on
both Christmas nights ($557); New Year's Friday only, $194. The Langham is dearer on both holidays (Christmas $1,633, New Year's
$1,398). The Langham's second keyword showed $659 for Sat Jan 23 against $566 on the first; the first counts and the other is kept in
the receipt. Study page: Boston Christmas "too few" -> +14% (3 hotels). Room facts (Oct 1-9, 2026) are within 90 days; not re-read.
Room page (boston-family-hotel-rooms.html): the Back Bay/Fenway search matches 17 "Residence Inn" titles. It was newer than the
South End, Seaport and Tudor Wharf hotels' own Dec 12 searches and would have replaced their prices; the page now uses a hotel's
own search when it has one (tools/page-generation/room-setups-page.mjs). In that shared Dec 17 search South End showed $146 Fri and
no price Sat; its own Dec 12 search showed $146 / $130. Cambridge's own Dec 12 search found no match, so it uses the shared search; the page says both.
