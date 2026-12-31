// The privacy policy makes factual claims about the built site; these tests keep them true.
import test from "node:test";
import assert from "node:assert/strict";
import { readFileSync, readdirSync, statSync } from "node:fs";
import { join, relative } from "node:path";
import { analyticsHosts, embeddedHosts, fetchedHosts, privacyPage, termsPage, contactEmail } from "./page-generation/legal-pages.mjs";
import vm from "node:vm";

const site = new URL("../site/", import.meta.url).pathname;
function files(dir, out = []) {
  for (const name of readdirSync(dir)) {
    const full = join(dir, name);
    if (statSync(full).isDirectory()) files(full, out);
    else if (/\.(html|js|mjs|css)$/.test(name)) out.push(full);
  }
  return out;
}
const all = Object.fromEntries(files(site).map((f) => [relative(site, f).split("\\").join("/"), readFileSync(f, "utf8")]));
const html = Object.entries(all).filter(([p]) => p.endsWith(".html"));
const code = Object.entries(all).filter(([p]) => /\.(m?js)$/.test(p)).concat(html.map(([p, h]) => [p, [...h.matchAll(/<script\b[^>]*>([\s\S]*?)<\/script>/g)].map((m) => m[1]).join("\n")]));

test("committed legal pages match the generator", () => {
  assert.equal(all["privacy.html"], privacyPage());
  assert.equal(all["terms.html"], termsPage());
});

test("both pages are in the sitemap, canonical, indexable and linked from every page's footer", () => {
  const sitemap = readFileSync(join(site, "sitemap.xml"), "utf8");
  for (const page of ["privacy.html", "terms.html"]) {
    assert.match(sitemap, new RegExp(`<loc>https://familytripwise\\.com/${page.replace(".", "\\.")}</loc>`));
    assert.match(all[page], new RegExp(`rel="canonical" href="https://familytripwise\\.com/${page.replace(".", "\\.")}"`));
    assert.doesNotMatch(all[page], /noindex/);
    assert.match(all[page], new RegExp(contactEmail.replace(".", "\\.")));
  }
  for (const [path, page] of html) {
    const footer = page.match(/<footer class="site-footer">[\s\S]*?<\/footer>/);
    if (!footer) continue;
    assert.match(footer[0], /href="(\.\/|\.\.\/)*privacy\.html"/, `${path} footer lacks Privacy`);
    assert.match(footer[0], /href="(\.\/|\.\.\/)*terms\.html"/, `${path} footer lacks Terms`);
  }
});

test("privacy claim: the site's own code sets no cookies or browser storage; only site/analytics.js sets up analytics", () => {
  const fetchers = new Set(Object.values(fetchedHosts).flatMap((h) => h.scripts));
  const analytics = new Set(Object.values(analyticsHosts).map((h) => h.script));
  for (const [path, source] of code) {
    assert.doesNotMatch(source, /document\.cookie|localStorage|sessionStorage|indexedDB|sendBeacon|XMLHttpRequest|google-analytics|plausible\.io|fbq\(|connect\.facebook\.net/, path);
    if (!analytics.has(path)) assert.doesNotMatch(source, /gtag\(|googletagmanager/, `${path} sets up analytics outside analytics.js`);
    if (!fetchers.has(path)) assert.doesNotMatch(source, /\bfetch\s*\(/, `${path} makes a request the privacy policy does not name`);
  }
  for (const [path, page] of html) {
    assert.doesNotMatch(page, /<script\b[^>]*src="https?:\/\//, `${path} loads a third-party script`);
  }
});

test("privacy claim: every script that requests data names only hosts the policy covers, without cookies or referrer", () => {
  const privacy = all["privacy.html"];
  for (const [host, { anchor, scripts }] of Object.entries(fetchedHosts)) {
    assert.match(privacy, new RegExp(`id="${anchor}"[^>]*>[^<]*(?:<[^>]+>[^<]*)*?${host.replaceAll(".", "\\.")}`), `policy paragraph ${anchor} names ${host}`);
    for (const path of scripts) {
      const source = all[path];
      assert.ok(source, `${path} exists`);
      const urls = [...source.matchAll(/https?:\/\/[^"'\s`]+/g)].map((m) => new URL(m[0]).host);
      assert.deepEqual([...new Set(urls)], [host], `${path} requests only ${host}`);
      assert.match(source, /credentials: "omit"/);
      assert.match(source, /referrerPolicy: "no-referrer"/);
      assert.match(source, /cache: "no-store"/);
    }
  }
});

test("privacy claim: analytics loads one named host, only on familytripwise.com and never under automation", () => {
  const privacy = all["privacy.html"];
  for (const [host, { anchor, script }] of Object.entries(analyticsHosts)) {
    assert.match(privacy, new RegExp(`id="${anchor}"[^>]*>[^<]*(?:<[^>]+>[^<]*)*?${host.replaceAll(".", "\\.")}`), `policy paragraph ${anchor} names ${host}`);
    const source = all[script];
    assert.ok(source, `${script} exists`);
    const hosts = [...new Set([...source.matchAll(/https?:\/\/[^"'\s`]+/g)].map((m) => new URL(m[0]).host))];
    assert.deepEqual(hosts, [host]);
    // Run the script against fake browsers: gtag loads only for the production host without webdriver.
    const run = (hostname, webdriver, pathname = "/where-to-stay/chicago-family-hotels.html") => {
      const appended = [];
      const ctx = { location: { hostname, pathname }, navigator: { webdriver }, document: { readyState: "loading", head: { appendChild: (el) => appended.push(el) }, createElement: () => ({}), addEventListener() {} }, Date };
      ctx.window = ctx;
      vm.runInNewContext(source, ctx);
      return { appended, ctx };
    };
    // Sections many screens tall must still count (integrity P2 12-24): "on screen" is the middle half of the
    // viewport, not a visible share of the section, which a 6-screen table never reaches.
    assert.match(source, /rootMargin: "-25% 0px -25% 0px", threshold: 0/);
    assert.doesNotMatch(source, /intersectionRatio/);
    const prod = run("familytripwise.com", false);
    assert.equal(prod.appended.length, 1);
    assert.equal(prod.appended[0].src, `https://${host}/gtag/js?id=G-NVMNHWJNWL`);
    assert.equal(prod.ctx.FT_PT, "hotel");
    assert.ok(prod.ctx.dataLayer.some((a) => a[0] === "config" && a[1] === "G-NVMNHWJNWL"));
    // Owner 12-25 (spec step 2a): consent defaults run before config; EU/EEA/UK/CH get no analytics cookies,
    // everyone else analytics only; ads storage denied everywhere.
    const calls = prod.ctx.dataLayer.map((a) => Array.from(a));
    const cfg = calls.findIndex((a) => a[0] === "config");
    const consent = calls.map((a, i) => [a, i]).filter(([a]) => a[0] === "consent" && a[1] === "default");
    assert.equal(consent.length, 2);
    for (const [, i] of consent) assert.ok(i < cfg, "consent default before config");
    const [eu, rest] = consent.map(([a]) => a[2]);
    const EEA_UK_CH = "AT BE BG HR CY CZ DK EE FI FR DE GR HU IE IT LV LT LU MT NL PL PT RO SK SI ES SE IS LI NO GB CH".split(" ");
    assert.deepEqual([...eu.region].sort(), [...EEA_UK_CH].sort());
    assert.equal(eu.analytics_storage, "denied");
    assert.equal(rest.region, undefined);
    assert.equal(rest.analytics_storage, "granted");
    for (const c of [eu, rest]) for (const k of ["ad_storage", "ad_user_data", "ad_personalization"]) assert.equal(c[k], "denied", k);
    assert.match(privacy, /id="analytics-eu-uk"[^>]*>In the EU, the UK, Iceland, Liechtenstein, Norway and Switzerland it sets no Google Analytics cookies/);
    for (const [h, w] of [["familytripwise.com", true], ["localhost", false], ["127.0.0.1", false], ["agarg21.github.io", false]]) {
      const r = run(h, w);
      assert.equal(r.appended.length, 0, `${h} webdriver=${w} must not load analytics`);
      assert.equal(r.ctx.dataLayer, undefined);
    }
    // Owner D70 (12-26): page views carry in_app, the app's name only (Instagram before Facebook), never the user agent.
    const runUA = (ua) => {
      const ctx = { location: { hostname: "familytripwise.com", pathname: "/" }, navigator: { webdriver: false, userAgent: ua }, document: { readyState: "loading", head: { appendChild() {} }, createElement: () => ({}), addEventListener() {} }, Date };
      ctx.window = ctx;
      vm.runInNewContext(source, ctx);
      return ctx;
    };
    for (const [ua, app] of [
      ["Mozilla/5.0 (iPhone; CPU iPhone OS 17_0 like Mac OS X) Mobile/15E148 Instagram 300.0.0 (iPhone14,2; FBAV/1.0)", "instagram"],
      ["Mozilla/5.0 (iPhone) Mobile/15E148 [FBAN/FBIOS;FBAV/440.0.0]", "facebook"],
      ["Mozilla/5.0 (Linux; Android 14; wv) Chrome/120 Mobile Safari/537.36 [FB_IAB/FB4A;FBAV/440.0]", "facebook"],
      ["Mozilla/5.0 (iPhone) Mobile/15E148 Reddit/Version 2024.1/Build 1", "reddit"],
      ["Mozilla/5.0 (iPhone) Mobile/15E148 Safari Line/13.0.0", "line"],
      ["Mozilla/5.0 (iPhone) Mobile/15E148 Snapchat/12.0", "snapchat"],
      ["Mozilla/5.0 (iPhone) AppleWebKit/605.1.15 GSA/300.0 Mobile/15E148 Safari/604.1", "google_app"],
      ["Mozilla/5.0 (iPhone) Mobile/15E148 WhatsApp/2.24", "whatsapp"],
      ["Mozilla/5.0 (Macintosh) AppleWebKit/605.1.15 Version/17.0 Safari/605.1.15", "none"],
      [undefined, "none"],
    ]) {
      const ctx = runUA(ua);
      assert.equal(ctx.FT_IN_APP, app, String(ua));
      const cfgCall = ctx.dataLayer.map((a) => Array.from(a)).find((a) => a[0] === "config");
      assert.deepEqual(Object.keys(cfgCall[2]).sort(), ["in_app", "page_type"]);
      assert.equal(cfgCall[2].in_app, app);
      // The automatic page_view drops config parameters (live defect 12-29): one visit_app event right after config
      // carries them, and nothing asks for a second page_view.
      const calls = ctx.dataLayer.map((a) => Array.from(a));
      const ci = calls.findIndex((a) => a[0] === "config");
      assert.deepEqual(JSON.parse(JSON.stringify(calls[ci + 1])), ["event", "visit_app", { page_type: ctx.FT_PT, in_app: app }], String(ua));
      assert.equal(calls.filter((a) => a[0] === "event" && a[1] === "visit_app").length, 1);
      assert.ok(!calls.some((a) => a[0] === "event" && a[1] === "page_view") && !("send_page_view" in cfgCall[2]));
    }
    assert.match(privacy, /id="analytics-in-app"[^>]*>It also notes whether a page opened inside an app's own browser/);
    for (const [p, kind] of [["/", "home"], ["/ski/okemo-conditions.html", "resort"], ["/ski/index.html", "ski"], ["/where-to-stay/chicago-family-hotel-rooms.html", "rooms"], ["/holidays/orlando-christmas-with-kids.html", "christmas"], ["/deals/", "deal"], ["/this-week/", "this-week"], ["/things-to-do/chicago-with-kids.html", "guide"], ["/about.html", "other"]]) {
      assert.equal(run("familytripwise.com", false, p).ctx.FT_PT, kind, p);
    }
  }
  // Every page except redirect stubs links the script once, from <head>, relative to the page.
  for (const [path, page] of html) {
    const tags = page.match(/<script [^>]*data-site-analytics><\/script>/g) || [];
    if (/http-equiv="refresh"/i.test(page)) { assert.equal(tags.length, 0, path); continue; }
    assert.equal(tags.length, 1, `${path} analytics tag`);
    const up = "../".repeat(path.split("/").length - 1) || "./";
    assert.equal(tags[0], `<script src="${up}analytics.js" defer data-site-analytics></script>`, path);
    assert.ok(page.indexOf(tags[0]) < page.indexOf("</head>"), `${path} tag in head`);
  }
});

test("privacy claim: planning forms are client-side only (no action, no POST)", () => {
  for (const [path, page] of html) {
    for (const form of page.match(/<form\b[^>]*>/g) || []) {
      assert.doesNotMatch(form, /\baction=|method="post"/i, `${path}: ${form}`);
    }
  }
});

test("privacy claim: every third-party host the site embeds content from is named in the policy", () => {
  const embedded = new Map();
  for (const [path, page] of html) {
    for (const m of page.matchAll(/<(?:img|iframe|script|source|video|audio|link)\b[^>]*\b(?:src|srcset|href)="(https?:\/\/[^"/]+)/g)) {
      const tag = m[0].match(/^<(\w+)/)[1];
      if (tag === "link" && !/rel="(stylesheet|preload|icon)"/.test(m[0])) continue;
      const host = new URL(m[1]).host;
      if (host === "familytripwise.com") continue;
      if (!embedded.has(host)) embedded.set(host, new Set());
      embedded.get(host).add(path);
    }
  }
  for (const [path, css] of Object.entries(all).filter(([p]) => p.endsWith(".css"))) {
    for (const m of css.matchAll(/url\(\s*["']?(https?:\/\/[^"')/]+)/g)) {
      const host = new URL(m[1]).host;
      if (host === "familytripwise.com") continue;
      if (!embedded.has(host)) embedded.set(host, new Set());
      embedded.get(host).add(path);
    }
  }
  const privacy = all["privacy.html"];
  for (const [host, pages] of embedded) {
    const anchor = embeddedHosts[host];
    assert.ok(anchor, `${host} is embedded on ${[...pages].join(", ")} but not covered by the privacy policy`);
    assert.match(privacy, new RegExp(`id="${anchor}"`));
  }
  // O49 (2026-11-06): no page embeds a Google map; the policy says so.
  assert.equal(embedded.has("www.google.com"), false);
  assert.match(privacy, /No page embeds a map\./);
  assert.doesNotMatch(privacy, /embedded map/i);
});

test("terms make no booking, commission or firsthand claims the site contradicts", () => {
  const terms = all["terms.html"];
  assert.match(terms, /do not sell travel, take bookings or payments/);
  assert.match(terms, /not based on firsthand visits/);
  for (const [path, page] of html) {
    assert.doesNotMatch(page, /rel="[^"]*sponsored|affiliate/i, `${path} has an affiliate or sponsored link; update the terms`);
  }
});
