import test from "node:test";
import assert from "node:assert/strict";
import { readFileSync } from "node:fs";
import { PASS_BRANDS, brandPage, passPriceRows } from "./page-generation/deals-pages.mjs";

const checks = JSON.parse(readFileSync(new URL("./page-generation/deal-checks.json", import.meta.url), "utf8")).checks;
const lego = PASS_BRANDS.find((b) => b.slug === "legoland-passes");
const by = (day) => Object.fromEntries(passPriceRows("legoland-passes", day).map((r) => [r.p.name, r]));

test("LEGOLAND pass page leads with current prices for a family of 4 (picks 2026-12-14 row 1)", () => {
  const r = by("2026-12-16");
  assert.deepEqual(Object.values(r).map((x) => [x.p.name, x.visits, x.without, x.passes, x.save]), [["California", 2, 792, 636, 156], ["Florida", 2, 712, 596, 116], ["New York", 2, 432, 396, 36]]);
  const html = brandPage(checks.filter((c) => c.observed_on <= "2026-12-17"), lego, "2026-12-17");
  const box = html.split('id="brand-answer"')[1].split("</section>")[0];
  assert.match(box, /Going once\? Buy day tickets\. Twice later in 2027\?/);
  assert.match(box, /First visit by Jan 10, second Jan 11 to Feb 28\?<\/strong> In California or Florida, skip the pass: ≈&nbsp;\$276 for four/);
  assert.match(box, /last read December 16, 2026/);
  assert.doesNotMatch(html, /No offer we can confirm today|Google Hotels/);
  assert.match(html, /<h3>LEGOLAND New\u00a0York season pass<\/h3>/);
  assert.match(html, /passes win from the 3rd visit/);
  assert.match(html, /leaves out the water park/);
  assert.match(html, /full price \$189 \(read Nov 27\)/, "older facts keep their own date");
  const meta = html.match(/<meta name="description" content="([^"]*)"/)[1];
  assert.ok(meta.length <= 155, `${meta.length}`);
});

test("when a sale or day ticket ends, no saving is worked out from the gate price", () => {
  assert.equal(by("2027-01-03").California.save, 156);
  const r = by("2027-01-04");
  assert.deepEqual([r.California.each, r.California.save, r.Florida.each, r.Florida.save], [189, undefined, 179, undefined]);
  assert.equal(r["New York"].save, 36);
  const html = brandPage(checks, lego, "2027-01-04");
  assert.doesNotMatch(html, /Buy by Jan|\$159|\$149|\$276|\$69|\$39 tickets|\$1,112|\$1,032|Twice\?/);
  assert.match(html, /holiday prices in California and Florida have ended/);
  // New York posts no end date, so after 30 days its sale price is "last seen", never "ended".
  const ny = brandPage(checks, lego, "2027-01-16").split('id="legoland-new-york"')[1];
  assert.match(ny, /last seen December 16, 2026; it may have ended/);
  assert.equal(by("2027-01-16")["New York"].save, undefined);
  assert.equal(by("2027-05-29")["New York"].save, undefined);
  assert.match(brandPage(checks, lego, "2027-05-29"), /4 passes ≈ \$396 at the last sale price/);
});

test("other pass brands keep their own pages", () => {
  for (const b of PASS_BRANDS.filter((x) => x !== lego)) assert.equal(passPriceRows(b.slug, "2026-12-16"), null);
});
