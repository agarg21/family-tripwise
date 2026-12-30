// Parent interview form check (owner D75, QUEUE G25): prints 1 when the Google Form page says it no longer accepts
// responses, else 0 (also 0 on any fetch error, so a network blip never drops the box). The deploy workflow passes the
// result to the build as FT_INTERVIEW_FORM_CLOSED; once it shows 1, the operator sets `form_closed: true` in
// tools/page-generation/interview-box.mjs. A plain GET of the public form page; no login, no form submission.
import { interviewBox } from "./page-generation/interview-box.mjs";

export const formSaysClosed = (html) => /no longer accepting responses/i.test(String(html));

if (import.meta.url === `file://${process.argv[1]}`) {
  let closed = false;
  try {
    const res = await fetch(interviewBox.form, { redirect: "follow", signal: AbortSignal.timeout(15000) });
    closed = res.ok && formSaysClosed(await res.text());
  } catch { closed = false; }
  process.stdout.write(closed ? "1\n" : "0\n");
}
