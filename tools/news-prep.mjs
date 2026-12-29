// News lane, before testing a story (owner D88): renders missing link-preview images, adds the news URLs to
// ops/gsc-monitor.json (every sitemap URL must be monitored), then runs both site builds in the deploy's order.
// Usage: node tools/news-prep.mjs [--force]   (--force re-renders every news card, e.g. after a headline change)
import { execFileSync } from "node:child_process";
import { readFileSync, writeFileSync } from "node:fs";
import { fileURLToPath } from "node:url";
import { newsUrls } from "./page-generation/news-pages.mjs";

const root = fileURLToPath(new URL("../", import.meta.url));
const run = (...args) => execFileSync(process.execPath, args, { cwd: root, stdio: "inherit" });
const monitorPath = new URL("../ops/gsc-monitor.json", import.meta.url);

run("tools/news-og-images.mjs", ...process.argv.slice(2));
const raw = readFileSync(monitorPath, "utf8");
const missing = newsUrls().filter((url) => !JSON.parse(raw).urls.includes(url));
if (missing.length) {
  // Text insert right after the first URL, so the rest of the operator's file keeps its exact bytes.
  const next = raw.replace(/("urls": \[\n\s*"[^"]+",\n)/, (m) => m + missing.map((url) => `    ${JSON.stringify(url)},\n`).join(""));
  if (missing.some((url) => !JSON.parse(next).urls.includes(url))) throw new Error("ops/gsc-monitor.json: could not add the news URLs");
  writeFileSync(monitorPath, next);
  console.log(`monitoring ${missing.length} new URL(s)`);
}
run("tools/generate-pages.mjs");
run("tools/this-week.mjs");
