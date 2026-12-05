import test from "node:test";
import assert from "node:assert/strict";
import { readFileSync } from "node:fs";

const season = JSON.parse(readFileSync(new URL("./page-generation/black-friday.json", import.meta.url), "utf8"));

test("Villa del Palmar Puerto Vallarta BF card ends Dec 4 (page said 'offer has expired' on Dec 5)", () => {
  const u = season.unconfirmed.find((x) => x.url === "https://vallarta.villadelpalmar.com/specials/black-friday");
  assert.ok(u, "record kept for history");
  assert.equal(u.list_until, "2026-12-04");
  assert.match(u.ended_note, /expired/);
});
