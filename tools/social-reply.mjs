// Owner-approved replies under our own posts (OWNER D91: one reply under the Dec 22 Sunset Walk
// Threads post). Run by .github/workflows/social-post.yml after the post step, with the same
// ZERNIO_API_KEY secret; the operator never handles tokens.
//
// Usage:
//   node tools/social-reply.mjs              live: post due replies, receipts committed to main
//   node tools/social-reply.mjs --dry-run    simulated Zernio; prints what would be sent
//
// Each reply in ops/social-replies.json names: id, approval (an OWNER.md D-row that must read
// "Approved"), receipt (the original post's receipt, which must be status "posted" via Zernio, on the
// same platform, with a Zernio post id), platform, message and not_after (ISO time; never after).
// Zernio: POST /v1/inbox/comments/{postId} with { accountId, message } and no commentId (a
// top-level reply to the post itself), docs.zernio.com/comments/reply-to-inbox-post, read 2026-12-30.
// Safety: the D12 kill switch applies; a reply receipt (ops/social-receipts/replies/<id>.json) is
// claimed on main before the request and never retried after "attempting" or "failed"; Threads text
// holds no URL; at most 500 characters; credentials only in headers; errors are redacted.

import { readFileSync, mkdtempSync } from "node:fs";
import { tmpdir } from "node:os";
import { join } from "node:path";
import { fileURLToPath } from "node:url";
import { DirStore, GitStore, RECEIPTS, SIMULATED_ZERNIO_ENV, ZERNIO_API, idempotencyKey, killSwitchOpen, sanitize, usesZernio, zernioAccounts } from "./social-post.mjs";
import { root } from "./social-queue.mjs";

export const REPLIES_FILE = "ops/social-replies.json";
export const REPLY_MAX = 500;
export const replyKey = (id) => `${RECEIPTS}/replies/${id}.json`;

export function approvalOpen(ownerText, d) {
  if (!/^D\d+$/.test(d ?? "")) return false;
  const row = (ownerText ?? "").split("\n").find((l) => new RegExp(`^- ${d}\\b`).test(l));
  return Boolean(row) && new RegExp(`^- ${d}\\b[^—:]*(?:—|:)\\s*Approved\\b`).test(row);
}

// Problems that stop one reply before anything is claimed (empty list = may post).
export function replyProblems(reply, { now, ownerText, readReceipt }) {
  const p = [];
  if (!/^[a-z0-9-]+$/.test(reply.id ?? "")) p.push("bad id");
  if (!approvalOpen(ownerText, reply.approval)) p.push(`approval ${reply.approval ?? "(none)"} is not an Approved OWNER.md row`);
  const until = Date.parse(reply.not_after ?? "");
  if (Number.isNaN(until)) p.push("not_after missing");
  else if (now.getTime() > until) p.push(`past not_after ${reply.not_after}`);
  const msg = String(reply.message ?? "");
  if (!msg.trim()) p.push("empty message");
  if (msg.length > REPLY_MAX) p.push(`message over ${REPLY_MAX} characters`);
  if (reply.platform === "threads" && /https?:\/\/|www\.|\.(com|org|net)\b/i.test(msg)) p.push("Threads reply holds a URL");
  let orig = null;
  try { orig = readReceipt(reply.receipt); } catch { /* missing */ }
  if (!orig) p.push(`original receipt ${reply.receipt} not found`);
  else {
    if (orig.status !== "posted") p.push(`original post status ${orig.status}`);
    if (orig.via !== "zernio") p.push("original post not made through Zernio");
    if (orig.platform !== reply.platform) p.push(`original platform ${orig.platform} differs from ${reply.platform}`);
    if (!/^[0-9a-f]{24}$/.test(orig.remote_id ?? "")) p.push("original post has no Zernio post id");
  }
  return { problems: p, original: orig };
}

export async function runReplies({ now = new Date(), env = process.env, store, fetch = globalThis.fetch, replies, readReceipt, log = console.log }) {
  const report = { posted: [], failed: [], skipped: [] };
  const due = (replies ?? []).filter((r) => r && r.id);
  if (!due.length) return report;
  if (!usesZernio(env)) { log("No ZERNIO_API_KEY; no replies sent."); return report; }
  const ownerText = store.ownerText();
  if (!killSwitchOpen(ownerText)) { log("OWNER.md D12 is not Approved (kill switch); no replies sent."); return report; }
  let accounts = null;
  for (const reply of due) {
    const key = replyKey(reply.id);
    if (store.exists(key)) { report.skipped.push({ id: reply.id, reason: "receipt exists" }); continue; }
    const { problems, original } = replyProblems(reply, { now, ownerText, readReceipt });
    if (problems.length) { report.skipped.push({ id: reply.id, reason: problems.join("; ") }); log(`Reply ${reply.id} skipped: ${problems.join("; ")}`); continue; }
    if (!accounts) {
      try { accounts = (await zernioAccounts({ env, fetch })).accounts; } catch (err) {
        report.failed.push({ id: reply.id, error: sanitize(err.message, env) }); return report;
      }
    }
    const accountId = accounts[reply.platform];
    if (!accountId) { report.skipped.push({ id: reply.id, reason: `no single connected ${reply.platform} account` }); continue; }
    const base = { entry_id: reply.id, platform: reply.platform, kind: "reply", approval: reply.approval, reply_to: { receipt: reply.receipt, remote_id: original.remote_id, url: original.url ?? null }, message: reply.message };
    if (!store.write(key, { ...base, status: "attempting", claimed_at: new Date().toISOString() }, "claim")) { report.skipped.push({ id: reply.id, reason: "claimed by another run" }); continue; }
    try {
      const res = await fetch(`${ZERNIO_API}/inbox/comments/${encodeURIComponent(original.remote_id)}`, {
        method: "POST",
        headers: { authorization: `Bearer ${env.ZERNIO_API_KEY}`, "content-type": "application/json", "idempotency-key": idempotencyKey(key) },
        body: JSON.stringify({ accountId, message: reply.message }),
        signal: AbortSignal.timeout(30000),
      });
      const text = await res.text();
      let data = null; try { data = JSON.parse(text); } catch { /* not JSON */ }
      if (!res.ok || data?.success === false) throw new Error(`zernio reply: HTTP ${res.status} ${String(data?.error?.message ?? data?.error ?? data?.message ?? text).slice(0, 200)}`);
      store.write(key, { ...base, status: "posted", posted_at: new Date().toISOString(), via: "zernio", comment_id: data?.data?.commentId ?? null }, "finish");
      report.posted.push({ id: reply.id });
      log(`Replied ${reply.id}`);
    } catch (err) {
      const error = sanitize(err.message, env);
      store.write(key, { ...base, status: "failed", failed_at: new Date().toISOString(), error, note: "Not retried automatically: the reply may or may not exist. Check the platform before any manual action." }, "finish");
      report.failed.push({ id: reply.id, error });
    }
  }
  return report;
}

// GitStore/DirStore have no exists(); add one that reads the same place they write.
GitStore.prototype.exists ??= function exists(key) { this.fetch(); try { this.git("cat-file", "-e", `${this.ref()}:${key}`); return true; } catch { return false; } };
DirStore.prototype.exists ??= function exists(key) { try { readFileSync(join(this.dir, key)); return true; } catch { return false; } };

export function simulatedReplyFetch(calls = []) {
  return async (url, init = {}) => {
    const u = new URL(url);
    const body = init.body ? JSON.parse(init.body) : null;
    calls.push({ method: init.method ?? "GET", path: u.pathname, search: u.search, headers: init.headers ?? {}, body });
    const ok = init.headers?.authorization === `Bearer ${SIMULATED_ZERNIO_ENV.ZERNIO_API_KEY}`;
    if (!ok) return new Response(JSON.stringify({ error: "Unauthorized" }), { status: 401 });
    if (u.pathname === "/api/v1/accounts") return Response.json({ accounts: [{ _id: "simaccthreads", platform: "threads", isActive: true }, { _id: "simaccfacebook", platform: "facebook", isActive: true }] });
    if (/^\/api\/v1\/inbox\/comments\/[0-9a-f]{24}$/.test(u.pathname) && body?.accountId && body?.message && !("commentId" in body)) return Response.json({ success: true, data: { commentId: "simcomment1", isReply: false, cid: null } });
    return new Response(JSON.stringify({ error: "bad simulated reply" }), { status: 400 });
  };
}

if (process.argv[1] && fileURLToPath(import.meta.url) === process.argv[1]) {
  const args = process.argv.slice(2);
  const replies = JSON.parse(readFileSync(join(root, REPLIES_FILE), "utf8")).replies ?? [];
  const readReceipt = (p) => JSON.parse(readFileSync(join(root, p), "utf8"));
  let report;
  if (args.includes("--dry-run")) {
    const calls = [];
    report = await runReplies({ env: SIMULATED_ZERNIO_ENV, store: new DirStore(mkdtempSync(join(tmpdir(), "reply-dry-")), readFileSync(join(root, "ops/OWNER.md"), "utf8")), fetch: simulatedReplyFetch(calls), replies, readReceipt });
    for (const c of calls.filter((c) => c.method === "POST")) console.log(`would POST ${c.path} ${JSON.stringify(c.body)}`);
  } else {
    report = await runReplies({ store: new GitStore(root), replies, readReceipt });
  }
  console.log(JSON.stringify({ posted: report.posted.length, failed: report.failed.length, skipped: report.skipped }));
  if (report.failed.length) process.exit(1);
}
