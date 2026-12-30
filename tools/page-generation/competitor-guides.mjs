// Owner D90 (2026-12-29): never link a competing travel guide (docs/plan/no-competitor-links-2026-12-29.md, rule 3).
// Records may still name such a site as the source of a fact; the page shows that name in plain text, without a link,
// so no fact loses its source and no competitor gets a free link. tools/competitor-links.test.mjs blocks these domains
// (and any added there) on every page. Add a domain here with the name parents see; the name is added after the link
// text when the text does not already say it.
export const COMPETITOR_GUIDES = {
  "deeparrival.com": "Deep Arrival",
  "thrill-data.com": "Thrill Data",
  "blogmickey.com": "BlogMickey",
  "wdwnt.com": "WDW News Today",
  "disneydining.com": "Disney Dining",
  "thewdwexpert.com": "The WDW Expert",
  "ropedropplanner.com": "Rope Drop Planner",
  "ropedropnews.com": "Rope Drop News",
  "attractionsmagazine.com": "Attractions Magazine",
  "hauntedattractionnetwork.com": "Haunted Attraction Network",
  "favoritegrampytravels.com": "Favorite Grampy Travels",
  "orlandotripplanner.com": "Orlando Trip Planner",
  "orlandodatenightguide.com": "Orlando Date Night Guide",
  "gottagoorlando.com": "Gotta Go Orlando",
  "dismornings.com": "DisMornings",
  "mommypoppins.com": "Mommy Poppins",
  "touringplans.com": "TouringPlans",
  "park.fan": "park.fan",
  "savingupfordisney.com": "Saving Up for Disney",
  "kennythepirate.com": "KennythePirate",
  "disneyfoodblog.com": "Disney Food Blog",
  "themeparkiq.com": "Theme Park IQ",
  "orlandoonthecheap.com": "Orlando on the Cheap",
  "fantasylandnews.com": "Fantasy Land News",
  "whistlewhileyouwork.com": "Whistle While You Work",
  "secretnyc.co": "Secret NYC",
  "secretsandiego.com": "Secret San Diego",
  "secretdc.com": "Secret DC",
  "secretboston.co": "Secret Boston",
  "timeout.com": "Time Out",
  "mykidlist.com": "MyKidList",
  "thenovaguide.com": "The NOVA Guide",
  "abttown.com": "About Town",
  "bostoncentral.com": "BostonCentral",
  "thebostoncalendar.com": "The Boston Calendar",
  "sandiegomoms.com": "San Diego Moms",
  "houseberry.com": "Houseberry",
  "fun4alamokids.com": "Fun 4 Alamo Kids",
  "bestoftexasguides.com": "Best of Texas Guides",
  "incredibletexas.com": "Incredible Texas",
  "sanantoniothingstodo.com": "San Antonio Things To Do",
  "nycwithneko.com": "New York with Neko",
  "nycguestguide.com": "NYC Guest Guide",
  "horizonwesthappenings.com": "Horizon West Happenings",
  "goparkday.com": "GoParkDay",
  "onthesnow.com": "OnTheSnow",
  "wdwinfo.com": "WDW Info",
  "localadventurer.com": "Local Adventurer",
  "familyfun.vegas": "FamilyFun Vegas",
  "vegasalways.com": "Vegas Always",
  "lasvegasparentsclub.com": "Las Vegas Parents Club",
  "thousandhillsvacations.com": "Thousand Hills Vacations",
  "vegasunzipped.com": "Vegas Unzipped",
  "vegas-guide.pro": "Vegas Guide",
  "thebettervacation.com": "The Better Vacation",
  "casinocompassapp.com": "Casino Compass",
  "vegasdailydrop.com": "Vegas Daily Drop",
  "lasvegasthenandnow.com": "Las Vegas Then and Now",
  "getout.com": "GetOut",
  "planetwhitley.com": "Planet Whitley",
  "sandiegoville.com": "San Diego Ville",
  "chulavistaliving.com": "Chula Vista Living",
  "washingtonparent.com": "Washington Parent",
  "vegasdailywire.com": "Vegas Daily Wire",
  "exploreboston.com": "ExploreBoston",
  // A ticket seller's own ticket pages may stay linked (rule 4); its trip-planning blog may not.
  "undercovertourist.com/blog/": "Undercover Tourist"
};

export const COMPETITOR_GUIDE_DOMAINS = Object.keys(COMPETITOR_GUIDES);

// An entry is a domain ("example.com", subdomains included) or a domain plus a path prefix ("example.com/blog/").
export function matchesGuideEntry(href, entry) {
  let url;
  try { url = new URL(href, "https://familytripwise.com/"); } catch { return false; }
  const host = url.hostname.toLowerCase();
  const slash = entry.indexOf("/");
  const domain = slash === -1 ? entry : entry.slice(0, slash);
  if (host !== domain && !host.endsWith(`.${domain}`)) return false;
  return slash === -1 || url.pathname.toLowerCase().startsWith(entry.slice(slash));
}

function guideName(href) {
  const entry = COMPETITOR_GUIDE_DOMAINS.find((d) => matchesGuideEntry(href, d));
  return entry ? COMPETITOR_GUIDES[entry] : null;
}

const squash = (s) => s.toLowerCase().replace(/&#39;|&amp;|<[^>]*>/g, "").replace(/[^a-z0-9]/g, "");

// Turns each link to a competing guide into its text, naming the guide when the text does not.
export function unlinkCompetitorGuides(html) {
  return html.replace(/<a\b([^>]*)>([\s\S]*?)<\/a>/gi, (whole, attrs, text) => {
    const href = attrs.match(/\shref\s*=\s*["']([^"']+)["']/i)?.[1];
    const name = href && guideName(href);
    if (!name) return whole;
    const named = squash(text).includes(squash(name)) ? text : `${text} (${name})`;
    return `<span class="source-named">${named}</span>`;
  });
}
