# Parent interview sign-up box (owner D75, 2026-12-27; first numbered D72, renumbered because D72 is the deal reality check)

Goal: talk to 5 parents who are choosing, or just chose, a family hotel. The site's own hotel pages reach them while they decide. Owner: "On our website, we should put a small hook - 15 minute chat, $10 thank-you thing - let it accept few entries ... we can put this on 5 cities? Lets do it."

## Form (built 12-27 by the owner session, owned by the owner's Google account)

- Link: https://docs.google.com/forms/d/e/1FAIpQLScXB4k4qFd-5YgpDEoKpEm_Jldi-u8Q8KHu5SPeKBrloIr2Dw/viewform
- Prefill the city: add `?usp=pp_url&entry.149408955=<City>` with City one of `New York City`, `Orlando`, `Las Vegas`, `Washington, DC`, `Chicago` (URL-encode the space and comma). Add `&utm_source=site&utm_medium=interview_box&utm_campaign=parent-interviews-2026-12`.
- Asks (owner 12-27: "Keep the form simple"): email, city, where they are with the hotel (still choosing / booked / went in the last 6 months), trip dates, who's going, first name, and "OK to contact you? Yes, email me to set up a call". All required.
- Closes itself after 10 responses ("This form is no longer accepting responses."). Responses stay in the owner's Google account; the owner gets an email per response. Nothing personal goes in this repo.

## Box (operator builds)

- Pages (10): `where-to-stay/<city>-family-hotels.html` and `where-to-stay/<city>-family-hotel-rooms.html` for new-york-city, orlando, las-vegas, washington-dc, chicago. Picked by GSC impressions (12-27 snapshot) and GA views.
- Placement: after the first hotel list or comparison table, not in the first phone screen and not inside the answer box. One box per page.
- Copy (plain, no hype):
  - Heading: "Planning a trip to <City> with kids?"
  - Line: "We're talking with 5 parents about how they choose a hotel. 15-minute video chat, $10 gift card as thanks."
  - Button: "Tell us about your trip" (opens the form in a new tab, `rel="noopener"`).
  - Small print: "Run by Family Tripwise. We use your email only to set up the call. Privacy."
- Design-system tokens only (an existing callout component). A GA click event on the button (same pattern as other outbound links) so we can count taps by page.
- Off switch: one flag (for example `interview_box.enabled` plus `until: 2027-01-31`). The box drops automatically after Jan 31, 2027, or as soon as the form page says it is no longer accepting responses (check it once a day with a plain fetch of the form page; no login).

## Privacy page (first, same release or earlier)

Add a short section "Parent interviews (until January 2027)": a few hotel pages link to a Google Form where parents can offer a 15-minute call; it collects email, first name, trip details and consent; Google hosts it under the Google Privacy Policy; we use it only to schedule calls and send the thank-you gift card, never share it, and delete the responses when the research ends (by March 31, 2027) or sooner on request to hello@familytripwise.com. Update "Last updated" and soften "There are no accounts, sign-ups ..." so it stays true (for example "no accounts, comments or newsletters; the only sign-up is the optional interview form below").

## After the calls

The owner session schedules calls, sends the gift cards and keeps notes in the private project doc (not this repo). Paraphrased, de-identified findings that change pages go to `docs/research/` as normal research.
