// Google Analytics 4 for familytripwise.com (owner D69, 2026-12-24; docs/plan/analytics-2026-12.md).
// Loads only on the production host and never under automation (navigator.webdriver), so local builds and
// our Playwright checks do not count. Privacy page: site/privacy.html#analytics. Sends page views and
// enhanced-measurement events (scrolls, outbound links, file downloads) plus two custom events: visit_app
// (once per page, carrying page_type and in_app) and
// section_time: seconds a page section was in the middle half of the screen. Events carry page_type and
// in_app (which app's own browser opened the page, by name only), sent on one visit_app event after config.
// It reads nothing typed into the planning forms.
(function () {
  "use strict";
  var ID = "G-NVMNHWJNWL";
  var HOST = "familytripwise.com";
  if (location.hostname !== HOST || navigator.webdriver) return;

  // Page kind from the path (GA custom dimension page_type).
  function pageType(path) {
    if (path === "/" || path === "/index.html") return "home";
    if (/^\/this-week\//.test(path)) return "this-week";
    if (/^\/deals\//.test(path)) return "deal";
    if (/^\/ski\/.+-conditions\.html$/.test(path)) return "resort";
    if (/^\/ski\//.test(path)) return "ski";
    if (/family-hotel-rooms/.test(path)) return "rooms";
    if (/^\/holidays\/.*christmas/.test(path)) return "christmas";
    if (/^\/holidays\//.test(path)) return "holiday";
    if (/^\/where-to-stay\//.test(path)) return "hotel";
    if (/^\/(things-to-do|family-itinerary)\//.test(path)) return "guide";
    return "other";
  }
  var pt = pageType(location.pathname);
  window.FT_PT = pt;

  // In-app browser (owner D70, 2026-12-26; GA custom dimension in_app): the app's name only, never the user agent.
  // Instagram's agent can also carry FBAV, so it is tested before Facebook.
  function inApp(ua) {
    ua = String(ua || "");
    if (/Instagram/.test(ua)) return "instagram";
    if (/FBAN|FBAV/.test(ua)) return "facebook";
    if (/Reddit/i.test(ua)) return "reddit";
    if (/ Line\//.test(ua)) return "line";
    if (/Snapchat/.test(ua)) return "snapchat";
    if (/GSA\//.test(ua)) return "google_app";
    if (/WhatsApp/.test(ua)) return "whatsapp";
    return "none";
  }
  var app = inApp(navigator.userAgent);
  window.FT_IN_APP = app;

  window.dataLayer = window.dataLayer || [];
  function gtag() { window.dataLayer.push(arguments); }
  window.gtag = gtag;
  // Consent Mode defaults (owner 2026-12-25, spec step 2a): no analytics cookies for visitors in the EU, EEA, UK and
  // Switzerland (cookieless pings only, no banner anywhere); ads storage denied everywhere (we run no ads).
  // Both defaults must run before config.
  var NO_COOKIES = ["AT", "BE", "BG", "HR", "CY", "CZ", "DK", "EE", "FI", "FR", "DE", "GR", "HU", "IE", "IT", "LV", "LT", "LU", "MT",
    "NL", "PL", "PT", "RO", "SK", "SI", "ES", "SE", "IS", "LI", "NO", "GB", "CH"];
  gtag("consent", "default", { analytics_storage: "denied", ad_storage: "denied", ad_user_data: "denied", ad_personalization: "denied", region: NO_COOKIES });
  gtag("consent", "default", { analytics_storage: "granted", ad_storage: "denied", ad_user_data: "denied", ad_personalization: "denied" });
  gtag("js", new Date());
  gtag("config", ID, { page_type: pt, in_app: app });
  // Live defect (owner session 12-29, docs/plan/analytics-2026-12.md 2c): page_type and in_app given to config never
  // reach the automatic page_view request (no ep. parameters), so Direct sessions all read "not set". One event right
  // after config carries them; it adds no second page_view (send_page_view: false + a manual one would count twice).
  gtag("event", "visit_app", { page_type: pt, in_app: app });
  var s = document.createElement("script");
  s.async = true;
  s.src = "https://www.googletagmanager.com/gtag/js?id=" + ID;
  document.head.appendChild(s);

  // Section names: the answer box, sources panel and hero by role; other sections by their id or heading id,
  // with the city slug and "-title" removed so the same section reads alike across cities.
  var CITY = /^(new-york-city|nyc|chicago|orlando|san-diego|san-antonio|las-vegas|washington-dc|dc|boston|london|cancun|puerto-vallarta)-/;
  function sectionName(el, i) {
    var c = " " + (el.className || "") + " ";
    if (/ answer-box /.test(c)) return "answer";
    if (/ trust-panel /.test(c)) return "sources";
    if (/ page-hero /.test(c)) return "hero";
    var key = el.id || el.getAttribute("aria-labelledby") || el.getAttribute("aria-label") || "";
    key = String(key).toLowerCase().replace(/[^a-z0-9]+/g, "-").replace(/^-+|-+$/g, "").replace(CITY, "").replace(/-title$/, "");
    return (key || "section-" + (i + 1)).slice(0, 40);
  }

  function track() {
    if (!("IntersectionObserver" in window)) return;
    var items = [];
    var list = document.querySelectorAll("main > section");
    for (var i = 0; i < list.length; i++) {
      if (/(^| )media-section( |$)/.test(list[i].className || "")) continue;
      items.push({ el: list[i], name: sectionName(list[i], i), on: false, since: 0, ms: 0, sent: 0 });
    }
    if (!items.length) return;
    function now() { return Date.now(); }
    function stop(it, t) { if (it.on && it.since) it.ms += t - it.since; it.since = 0; }
    var io = new IntersectionObserver(function (entries) {
      var t = now();
      entries.forEach(function (e) {
        var it = null;
        for (var j = 0; j < items.length; j++) if (items[j].el === e.target) it = items[j];
        if (!it) return;
        // On screen = any part of the section is in the middle half of the viewport (the rootMargin band below),
        // so a section many screens tall counts while you read it; neighbours can overlap briefly at the band's edges.
        var vis = e.isIntersecting;
        if (vis && !it.on) { it.on = true; it.since = document.visibilityState === "visible" ? t : 0; }
        else if (!vis && it.on) { stop(it, t); it.on = false; }
      });
    }, { rootMargin: "-25% 0px -25% 0px", threshold: 0 });
    items.forEach(function (it) { io.observe(it.el); });

    function flush() {
      var t = now();
      items.forEach(function (it) {
        stop(it, t);
        var secs = Math.round((it.ms - it.sent) / 1000);
        if (secs >= 2) {
          it.sent += secs * 1000;
          gtag("event", "section_time", { section: it.name, seconds: secs, page_type: pt, transport_type: "beacon" });
        }
      });
    }
    document.addEventListener("visibilitychange", function () {
      if (document.visibilityState === "hidden") flush();
      else { var t = now(); items.forEach(function (it) { if (it.on && !it.since) it.since = t; }); }
    });
    window.addEventListener("pagehide", flush);
  }
  if (document.readyState === "loading") document.addEventListener("DOMContentLoaded", track);
  else track();
})();
