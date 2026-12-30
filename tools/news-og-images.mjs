// Renders the 1200x630 link-preview image for each news story (owner D88): the story's own credited photo with its
// topic and headline. Text that does not fit is refused, not cropped. Existing files are kept unless --force.
// Usage: node tools/news-og-images.mjs [--force] [--only=<slug>]
import { createRequire } from "node:module";
import { existsSync, mkdirSync, readFileSync } from "node:fs";
import { dirname, join } from "node:path";
import { fileURLToPath } from "node:url";
import { newsOgPath, readNewsStories } from "./page-generation/news-pages.mjs";

const root = join(dirname(fileURLToPath(import.meta.url)), "..");
const e = (v) => String(v ?? "").replaceAll("&", "&amp;").replaceAll("<", "&lt;").replaceAll(">", "&gt;").replaceAll('"', "&quot;");

export function newsOgHtml(s) {
  const photo = JSON.parse(readFileSync(join(root, "tools/images/commons-images.lock.json"), "utf8"))[s.photo.slug];
  const data = readFileSync(join(root, "site", photo.path)).toString("base64");
  return `<!doctype html><html><head><meta charset="utf-8"><style>
  * { box-sizing: border-box; margin: 0; }
  body { width: 1200px; height: 630px; overflow: hidden; font-family: "DejaVu Sans", Arial, sans-serif; background: url(data:image/webp;base64,${data}) ${s.photo.card_position ?? s.photo.focus ?? "center"} / cover no-repeat; position: relative; }
  .panel { position: absolute; left: 0; right: 0; bottom: 0; max-height: 400px; background: rgba(11,73,70,${s.photo.card_position ? 1 : 0.94}); color: #fffaf2; padding: 30px 48px 28px; }
  .topic { font-size: 26px; font-weight: 800; color: #f0bd56; }
  h1 { font-size: ${s.headline.length > 70 ? 44 : 54}px; line-height: 1.16; margin-top: 10px; }
  .site { font-size: 24px; font-weight: 800; margin-top: 18px; }
  .site b { color: #f0bd56; }
  .credit { position: absolute; right: 0; top: 0; background: rgba(0,0,0,0.6); color: #fff; font-size: 16px; padding: 6px 12px; border-bottom-left-radius: 8px; white-space: nowrap; }
  </style></head><body><div class="credit">Photo: ${e(photo.artist.split(" from ")[0])}, ${e(photo.license)}, cropped</div>
  <div class="panel" data-fit><p class="topic">Family travel news · ${e(s.topic)}</p><h1>${e(s.headline)}</h1><p class="site">family<b>tripwise</b>.com</p></div>
  <script>{ const p = document.querySelector("[data-fit]"); document.body.dataset.fits = p.scrollHeight <= p.clientHeight + 1 && p.scrollWidth <= p.clientWidth + 1 ? "yes" : "no"; }</script></body></html>`;
}

async function main(argv) {
  const only = argv.find((a) => a.startsWith("--only="))?.slice(7);
  const todo = readNewsStories().filter((s) => (!only || s.slug === only) && (argv.includes("--force") || !existsSync(join(root, "site", newsOgPath(s)))));
  if (!todo.length) { console.log("news og images: nothing to render"); return; }
  mkdirSync(join(root, "site/images/og/news"), { recursive: true });
  const require = createRequire(import.meta.url);
  const { chromium } = require("playwright");
  const browser = await chromium.launch();
  try {
    const page = await browser.newPage({ viewport: { width: 1200, height: 630 } });
    for (const s of todo) {
      await page.setContent(newsOgHtml(s));
      if ((await page.evaluate(() => document.body.dataset.fits)) !== "yes") throw new Error(`${s.slug}: headline does not fit the card`);
      await page.screenshot({ path: join(root, "site", newsOgPath(s)), type: "jpeg", quality: 82 });
      console.log(`rendered ${newsOgPath(s)}`);
    }
  } finally {
    await browser.close();
  }
}

if (process.argv[1] && import.meta.url.endsWith(process.argv[1].split("/").pop())) await main(process.argv.slice(2));
