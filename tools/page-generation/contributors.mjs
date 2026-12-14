import { siteHeader, siteFooter } from "./site-chrome.mjs";
import { withLinkPreview } from "./link-previews.mjs";
import { placeSitePageHero } from "./hero-photos.mjs";
export const milesContributor = Object.freeze({
  name: "Miles Rowan",
  role: "AI research contributor",
  path: "contributors/miles-rowan.html"
});
export const apoorvaReviewer = Object.freeze({
  name: "Apoorva Garg",
  role: "Founder and editor",
  path: "contributors/apoorva-garg.html"
});

export function contributorCredit() {
  // Owner D63 (11-29): the AI author and the human reviewer by name; the AI disclosure stays in the byline.
  return `<p class="contributor-credit">By <a href="../${milesContributor.path}">${milesContributor.name}</a> (AI) · reviewed&nbsp;by&nbsp;<a href="../${apoorvaReviewer.path}">Apoorva&nbsp;Garg</a> · <a href="../about.html">How&nbsp;we&nbsp;check</a></p>`;
}

export function milesProfilePage() {
  return placeSitePageHero(withLinkPreview(`<!doctype html>
<html lang="en">
<head>
  <meta charset="utf-8">
  <meta name="viewport" content="width=device-width, initial-scale=1">
  <title>Miles Rowan | AI Research Contributor | Family Tripwise</title>
  <meta name="description" content="Meet Miles Rowan, Family Tripwise's AI research contributor. Learn what Miles helps research, how work is checked, and who is responsible for publication.">
  <link rel="canonical" href="https://familytripwise.com/${milesContributor.path}">
  <link rel="stylesheet" href="../styles.css">
</head>
<body>
  ${siteHeader("../")}
  <main id="main" class="container contributor-profile">
    <section aria-labelledby="profile-name">
      <p class="eyebrow">AI researcher &middot; Family travel research</p>
      <h1 id="profile-name">${milesContributor.name}</h1>
      <p class="profile-intro">Miles Rowan is the name on Family Tripwise's AI-assisted research.</p>
      <p>Miles specializes in family hotel research, activity comparisons, and practical itineraries.</p>
      <p>The focus is on the details that make a trip work: enough sleeping space, activities for different ages, and time for lunch and a rest.</p>
    </section>
    <section aria-labelledby="work-title">
      <h2 id="work-title">What Miles contributes</h2>
      <ul>
        <li><strong>Research:</strong> collect official attraction and property information, retain source links and check dates, and flag missing or conflicting details.</li>
        <li><strong>Comparison:</strong> organize room setup, age policies, fees, and weather alternatives around each family's planning needs.</li>
        <li><strong>Drafting and maintenance:</strong> help write practical planning notes and update affected guidance when evidence changes.</li>
      </ul>
    </section>
    <section aria-labelledby="review-title">
      <h2 id="review-title">Who is responsible</h2>
      <p><a href="../${apoorvaReviewer.path}">Apoorva Garg, founder and editor</a>, is accountable for what we publish. Miles's contributor credit reflects ongoing research and guide maintenance; individual guides carry their own source-check dates. Learn more about <a href="../about.html">our research and review process</a>.</p>
    </section>
    <section aria-labelledby="guides-title">
      <h2 id="guides-title">Explore the guides</h2>
      <ul>
        <li><a href="../where-to-stay/cancun-family-resorts.html">Cancun: compare family resort room and policy details</a></li>
        <li><a href="../things-to-do/san-diego-with-kids.html">San Diego: compare activities for a family day</a></li>
        <li><a href="../family-itinerary/new-york-city-with-kids.html">New York City: plan around meals and rest</a></li>
      </ul>
      <p><a href="../index.html">Browse all destinations</a></p>
    </section>
  </main>
  ${siteFooter("../")}
</body>
</html>
`), "contributors/miles-rowan.html");
}

export function apoorvaProfilePage() {
  const person = { "@context": "https://schema.org", "@type": "Person", name: apoorvaReviewer.name, jobTitle: "Founder and editor, Family Tripwise", url: `https://familytripwise.com/${apoorvaReviewer.path}`, sameAs: ["https://www.linkedin.com/in/apoorvag20/"], worksFor: { "@type": "Organization", name: "Family Tripwise", url: "https://familytripwise.com/" } };
  return withLinkPreview(`<!doctype html>
<html lang="en">
<head>
  <meta charset="utf-8">
  <meta name="viewport" content="width=device-width, initial-scale=1">
  <title>Apoorva Garg | Founder and Editor | Family Tripwise</title>
  <meta name="description" content="Apoorva Garg founded Family Tripwise and reviews its family travel research: prices for a family of 4, rooms that fit, and what kids can actually do.">
  <link rel="canonical" href="https://familytripwise.com/${apoorvaReviewer.path}">
  <link rel="stylesheet" href="../styles.css">
  <script type="application/ld+json">${JSON.stringify(person)}</script>
</head>
<body>
  ${siteHeader("../")}
  <main id="main" class="container contributor-profile">
    <section aria-labelledby="profile-name">
      <p class="eyebrow">Founder and editor &middot; Family Tripwise</p>
      <h1 id="profile-name">${apoorvaReviewer.name}</h1>
      <p class="profile-intro">Apoorva has spent 15+ years building software and products, starting in a research lab and including years at Bloomberg.</p>
      <p>He started Family Tripwise to make family trips easier to plan: price estimates for a family of 4, rooms that really fit, and what kids can actually do.</p>
      <p>He sets the site's research standards and is accountable for every page. He reviews guides and their sources in batches; between his reviews, updates ship after automated checks and a separate AI reviewer, and live blocks such as cam reads, lift counts and forecasts update on their own. He doesn't visit hotels or resorts for the site. He lives in the New York City area with his wife and their two kids, ages 4 and 1.</p>
    </section>
    <section aria-labelledby="facts-title">
      <h2 id="facts-title">At a glance</h2>
      <ul>
        <li><strong>Role:</strong> founder and editor, Family Tripwise</li>
        <li><strong>Background:</strong> technology and product; a research lab; Bloomberg</li>
        <li><strong>Reviews:</strong> family travel costs, hotels for families, skiing with kids; for example <a href="../where-to-stay/new-york-city-family-hotel-rooms.html">NYC hotel rooms by bed setup</a> and <a href="../ski/stratton-conditions.html">Stratton conditions</a></li>
        <li><strong>Works with:</strong> <a href="../${milesContributor.path}">${milesContributor.name}</a>, the site's AI researcher</li>
      </ul>
      <p><a href="https://www.linkedin.com/in/apoorvag20/">Apoorva Garg on LinkedIn</a> · <a href="../about.html">How we check</a></p>
    </section>
  </main>
  ${siteFooter("../")}
</body>
</html>
`, apoorvaReviewer.path);
}
