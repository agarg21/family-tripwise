import assert from "node:assert/strict";
import { test } from "node:test";
import { fetchWithRetry } from "./production-fetch.mjs";

const run = async (answers) => {
  const waits = [];
  let calls = 0;
  const fetchImpl = async () => {
    const answer = answers[Math.min(calls, answers.length - 1)];
    calls += 1;
    if (answer instanceof Error) throw answer;
    return { status: answer };
  };
  const result = await fetchWithRetry("https://example.com/", {}, { fetchImpl, state: { exhausted: 0 }, log: () => {}, delaysMs: [1, 2, 3], wait: async (ms) => waits.push(ms) }).then((r) => r.status, (error) => error.message);
  return { result, calls, waits };
};

test("one 503 or dropped connection is asked again", async () => {
  assert.deepEqual(await run([503, 200]), { result: 200, calls: 2, waits: [1] });
  assert.deepEqual(await run([new Error("reset"), 200]), { result: 200, calls: 2, waits: [1] });
});

test("a page that stays down still fails the check", async () => {
  assert.deepEqual(await run([503]), { result: 503, calls: 4, waits: [1, 2, 3] });
  assert.deepEqual(await run([new Error("reset")]), { result: "reset", calls: 4, waits: [1, 2, 3] });
});

test("a 404 or a redirect is a real answer and is never retried", async () => {
  for (const status of [200, 301, 404]) assert.deepEqual(await run([status]), { result: status, calls: 1, waits: [] });
});

test("each attempt gets fresh options", async () => {
  let made = 0;
  await fetchWithRetry("https://example.com/", () => ({ n: (made += 1) }), { state: { exhausted: 0 }, log: () => {}, fetchImpl: async (_, o) => ({ status: o.n < 3 ? 500 : 200 }), delaysMs: [1, 1, 1], wait: async () => {} });
  assert.equal(made, 3);
});

test("in a real outage later URLs are asked once, and retries are logged", async () => {
  const state = { exhausted: 0 };
  const lines = [];
  const calls = [];
  const ask = (url, status) => fetchWithRetry(url, {}, { state, log: (line) => lines.push(line), fetchImpl: async (u) => { calls.push(u); return { status }; }, delaysMs: [1000], wait: async () => {} });
  for (const url of ["a", "b", "c", "d", "e"]) assert.equal((await ask(url, 503)).status, 503);
  assert.deepEqual(calls, ["a", "a", "b", "b", "c", "c", "d", "e"]);
  assert.deepEqual(lines, ["a", "b", "c"].map((url) => `Retrying ${url} in 1 s: HTTP 503`));
});
