import { test } from "node:test";
import assert from "node:assert/strict";
import { existsSync, mkdtempSync, readFileSync } from "node:fs";
import { tmpdir } from "node:os";
import { join } from "node:path";
import { DirStore, SIMULATED_ZERNIO_ENV, idempotencyKey } from "./social-post.mjs";
import { REPLIES_FILE, approvalOpen, replyKey, replyProblems, runReplies, simulatedReplyFetch } from "./social-reply.mjs";
import { root } from "./social-queue.mjs";

const OWNER = "- D12 Social (10-28): Approved: posts\n- D91 (12-30): Approved: A8 replies\n- D92 (12-31): Paused: nothing\n";
const ORIG = { "r/orig.json": { status: "posted", via: "zernio", platform: "threads", remote_id: "6b2abbb37d8414bffbbce2b0", url: "https://www.threads.com/x" } };
const readReceipt = (p) => { if (!ORIG[p]) throw new Error("missing"); return ORIG[p]; };
const reply = (o = {}) => ({ id: "r1", approval: "D91", platform: "threads", receipt: "r/orig.json", message: "Update: RSVP before you go.", not_after: "2026-12-31T10:00:00-05:00", ...o });
const now = new Date("2026-12-30T17:00:00Z");
const store = (owner = OWNER) => new DirStore(mkdtempSync(join(tmpdir(), "reply-test-")), owner);

test("approval: only an Approved D-row counts", () => {
  assert.equal(approvalOpen(OWNER, "D91"), true);
  assert.equal(approvalOpen(OWNER, "D92"), false);
  assert.equal(approvalOpen(OWNER, "D9"), false);
  assert.equal(approvalOpen(OWNER, "x"), false);
});

test("problems: deadline, URL in Threads text, length, original receipt", () => {
  const p = (r, t = now) => replyProblems(r, { now: t, ownerText: OWNER, readReceipt }).problems;
  assert.deepEqual(p(reply()), []);
  assert.match(p(reply(), new Date("2026-12-31T15:01:00Z")).join(), /past not_after/);
  assert.match(p(reply({ message: "see familytripwise.com" })).join(), /URL/);
  assert.match(p(reply({ message: "x".repeat(501) })).join(), /500/);
  assert.match(p(reply({ receipt: "nope" })).join(), /not found/);
  assert.match(p(reply({ platform: "facebook" })).join(), /differs/);
  assert.match(p(reply({ approval: "D92" })).join(), /not an Approved/);
});

test("run: posts once to Zernio's comment endpoint as a top-level reply, then never again", async () => {
  const s = store(); const calls = [];
  const r1 = await runReplies({ now, env: SIMULATED_ZERNIO_ENV, store: s, fetch: simulatedReplyFetch(calls), replies: [reply()], readReceipt, log: () => {} });
  assert.equal(r1.posted.length, 1);
  const post = calls.find((c) => c.method === "POST");
  assert.equal(post.path, "/api/v1/inbox/comments/6b2abbb37d8414bffbbce2b0");
  assert.deepEqual(post.body, { accountId: "simaccthreads", message: "Update: RSVP before you go." });
  assert.equal(post.headers["idempotency-key"], idempotencyKey(replyKey("r1")));
  assert.ok(!post.search.includes(SIMULATED_ZERNIO_ENV.ZERNIO_API_KEY));
  const rec = JSON.parse(readFileSync(join(s.dir, replyKey("r1")), "utf8"));
  assert.equal(rec.status, "posted"); assert.equal(rec.comment_id, "simcomment1");
  const calls2 = [];
  const r2 = await runReplies({ now, env: SIMULATED_ZERNIO_ENV, store: s, fetch: simulatedReplyFetch(calls2), replies: [reply()], readReceipt, log: () => {} });
  assert.equal(r2.posted.length, 0); assert.equal(calls2.length, 0);
});

test("run: kill switch, no key and past deadline send nothing", async () => {
  for (const [owner, env, t] of [["- D12 Social: Paused\n- D91 (12-30): Approved\n", SIMULATED_ZERNIO_ENV, now], [OWNER, {}, now], [OWNER, SIMULATED_ZERNIO_ENV, new Date("2027-01-01T00:00:00Z")]]) {
    const calls = [];
    const r = await runReplies({ now: t, env, store: store(owner), fetch: simulatedReplyFetch(calls), replies: [reply()], readReceipt, log: () => {} });
    assert.equal(r.posted.length, 0); assert.equal(calls.filter((c) => c.method === "POST").length, 0);
  }
});

test("run: a failed request leaves a failed receipt that is never retried", async () => {
  const s = store();
  const bad = async (url) => (new URL(url).pathname === "/api/v1/accounts" ? Response.json({ accounts: [{ _id: "a", platform: "threads", isActive: true }] }) : new Response("{\"error\":\"nope\"}", { status: 500 }));
  const r = await runReplies({ now, env: SIMULATED_ZERNIO_ENV, store: s, fetch: bad, replies: [reply()], readReceipt, log: () => {} });
  assert.equal(r.failed.length, 1);
  assert.equal(JSON.parse(readFileSync(join(s.dir, replyKey("r1")), "utf8")).status, "failed");
  const r2 = await runReplies({ now, env: SIMULATED_ZERNIO_ENV, store: s, fetch: bad, replies: [reply()], readReceipt, log: () => {} });
  assert.equal(r2.failed.length, 0);
});

test("repo replies file: every entry passes its checks except an elapsed deadline", () => {
  const { replies } = JSON.parse(readFileSync(join(root, REPLIES_FILE), "utf8"));
  const owner = readFileSync(join(root, "ops/OWNER.md"), "utf8");
  const rr = (p) => JSON.parse(readFileSync(join(root, p), "utf8"));
  for (const r of replies) {
    if (existsSync(join(root, replyKey(r.id)))) continue; // sent: the receipt is final
    if (Date.now() > Date.parse(r.not_after)) continue; // lapsed: the tool skips it; only relaxes the check
    const probs = replyProblems(r, { now: new Date(0), ownerText: owner, readReceipt: rr }).problems;
    assert.deepEqual(probs, [], r.id);
  }
});
