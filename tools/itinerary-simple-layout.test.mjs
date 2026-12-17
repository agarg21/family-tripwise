import assert from "node:assert/strict";
import { readFileSync } from "node:fs";
import test from "node:test";

const css = readFileSync("site/styles.css", "utf8");

for (const city of ["washington-dc", "boston"]) {
  test(`${city} itinerary: section titles stay under the h1, venue rules fold with a label, hours and sources stay visible`, () => {
    const html = readFileSync(`site/family-itinerary/${city}-with-kids.html`, "utf8");
    assert.match(html, /<body class="compact-hero itinerary-simple">/);
    const cards = html.match(/<article class="detail-card" id="venue-[\s\S]*?<\/article>/g);
    assert.equal(cards.length, 5);
    for (const card of cards) {
      assert.match(card, /<details class="venue-more"><summary>[^<]{8,}<\/summary><ul><li>/);
      const visible = card.replace(/<details[\s\S]*?<\/details>/, "");
      assert.match(visible, /<h4>Hours<\/h4><p>[^<]/);
      assert.match(visible, /<h4>Entry<\/h4><p>[^<]/);
      assert.match(visible, /Official fact/);
    }
  });
}

test("the DC and Boston layout caps section titles at the h2 token", () => {
  assert.match(css, /\.itinerary-simple main h2 \{[^}]*font-size: var\(--t-xl\)/);
});
