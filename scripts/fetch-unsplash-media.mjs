import fs from "node:fs";
import path from "node:path";

const ROOT = process.cwd();
const ENV_PATH = path.join(ROOT, ".env.local");
const OUT_JSON = path.join(ROOT, "src/data/unsplashMedia.json");
const OUT_DIR = path.join(ROOT, "public/images/unsplash");

function loadAccessKey() {
  if (process.env.UNSPLASH_ACCESS_KEY) {
    return process.env.UNSPLASH_ACCESS_KEY.trim();
  }
  if (fs.existsSync(ENV_PATH)) {
    const raw = fs.readFileSync(ENV_PATH, "utf8");
    const match = raw.match(/^UNSPLASH_ACCESS_KEY=(.+)$/m);
    if (match) return match[1].trim().replace(/^["']|["']$/g, "");
  }
  throw new Error("UNSPLASH_ACCESS_KEY is missing in environment or .env.local");
}

const ACCESS_KEY = loadAccessKey();

// Grouped searches keep API usage around ~14 requests (well under 50 req/hr demo quota)
const SLOT_GROUPS = [
  {
    query: "luxury tropical beach resort infinity pool aerial sunset",
    orientation: "landscape",
    slots: [
      { id: "hero-1", alt: "Aerial view of luxury coastal resort sanctuary with infinity pool" },
      { id: "hero-2", alt: "Luxury beachfront infinity pool framed by palm cabanas at golden hour" },
      { id: "showcase-banner", alt: "Cliffside resort terrace and infinity swimming pool overlooking the sea" },
      { id: "membership-banner", alt: "Sunlit tropical resort garden terrace and lagoon swimming pool" },
      { id: "membership-hero", alt: "Panoramic oceanfront infinity pool resort twilight vista" },
    ],
  },
  {
    query: "luxury architectural villa modern courtyard pool",
    orientation: "landscape",
    slots: [
      { id: "hero-3", alt: "Contemporary architectural villa courtyard with reflective water feature" },
      { id: "residences-hero", alt: "Private cliffside architectural villa estate with ocean horizon" },
      { id: "res-villa-1", alt: "Oceanfront modern luxury villa terrace at dusk" },
      { id: "header-featured-1", alt: "Mediterranean coastal sanctuary terrace overlooking tranquil waters" },
    ],
  },
  {
    query: "swiss alps luxury chalet snow mountain resort",
    orientation: "landscape",
    slots: [
      { id: "hero-4", alt: "Elevated alpine mountain retreat overlooking snow-capped peaks" },
      { id: "res-villa-2", alt: "Timber alpine mountain chalet framed by pine forests and snow peaks" },
      { id: "bento-adventures", alt: "Scenic mountain valley expedition retreat in crisp morning light" },
    ],
  },
  {
    query: "amalfi coast sea",
    orientation: "landscape",
    slots: [
      { id: "res-suite-1", alt: "Amalfi cliffside sea terrace framed by coastal sunlight" },
      { id: "res-suite-2", alt: "Elegant European luxury salon suite interior" },
      { id: "bento-suites", alt: "Refined Parisian boutique hotel suite living salon" },
      { id: "exp-culture", alt: "Peaceful Kyoto heritage temple garden courtyard" },
    ],
  },
  {
    query: "maldives overwater villa",
    orientation: "landscape",
    slots: [
      { id: "res-suite-4", alt: "Overwater sanctuary villa above crystal-clear island lagoon" },
      { id: "bento-experiences", alt: "Turquoise island lagoon and timber pier overwater suite" },
      { id: "membership-extra-deco", alt: "Tropical island palm boardwalk and turquoise resort lagoon" },
    ],
  },
  {
    query: "luxury hotel bedroom",
    orientation: "landscape",
    slots: [
      { id: "membership-room-deluxe", alt: "Warm luxury deluxe guest bedroom with curated timber furnishings" },
      { id: "membership-room-double", alt: "Spacious double deluxe suite overlooking scenic resort gardens" },
      { id: "membership-room-standard", alt: "Modern boutique resort room with natural linen bedding" },
      { id: "membership-room-suite", alt: "Presidential suite lounge with panoramic resort skyline windows" },
      { id: "membership-cat-t1", alt: "Classic king sanctuary suite tailored for couple retreats" },
      { id: "membership-cat-t2", alt: "Expansive two-bedroom family holiday villa living area" },
      { id: "residences-urban", alt: "High-floor city penthouse salon with soft evening skyline view" },
    ],
  },
  {
    query: "private jet",
    orientation: "landscape",
    slots: [
      { id: "voyage-private-jet", alt: "Long-range private aircraft ready at tarmac at golden dusk" },
      { id: "res-voyage-1", alt: "Bespoke leather private air cabin lounge prepared for departure" },
    ],
  },
  {
    query: "luxury yacht",
    orientation: "landscape",
    slots: [
      { id: "voyage-cruise-ship", alt: "Boutique luxury yacht cruising calm turquoise coastal waters" },
      { id: "res-voyage-2", alt: "All-suite ocean yacht anchored inside a quiet Mediterranean cove" },
      { id: "bento-voyages", alt: "Sleek luxury sailing yacht crossing open cerulean sea" },
      { id: "header-featured-2", alt: "Open-air yacht sun deck framed by evening sea horizon" },
    ],
  },
  {
    query: "kyoto temple garden",
    orientation: "landscape",
    slots: [
      { id: "res-suite-3", alt: "Japanese hinoki wooden pavilion overlooking tranquil moss garden" },
      { id: "res-villa-3", alt: "Serene courtyard sanctuary surrounded by warm stone arches" },
    ],
  },
  {
    query: "luxury spa dinner",
    orientation: "landscape",
    fallbackQuery: "fine dining resort",
    slots: [
      { id: "exp-dining", alt: "Candlelit coastal gastronomy terrace set for sunset dinner" },
      { id: "exp-wellness", alt: "Restorative stone thermal sanctuary bath in tranquil lighting" },
      { id: "membership-contact", alt: "Warm evening resort lounge illuminated by golden ambient light" },
    ],
  },
  {
    query: "palace lake sunset",
    orientation: "landscape",
    slots: [
      { id: "explore-world", alt: "Grand waterfront heritage palace reflecting sunset colors across calm lake" },
      { id: "res-voyage-3", alt: "Sunrise expedition horizon across golden open plains" },
      { id: "exp-expedition", alt: "Luxury tented expedition sanctuary beneath twilight dunes" },
    ],
  },
  {
    query: "luxury resort vacation",
    orientation: "landscape",
    slots: [
      { id: "membership-narrative-1", alt: "Couple enjoying morning espresso on a private Mediterranean resort terrace" },
      { id: "membership-narrative-2", alt: "Family relaxing beside palm-lined resort pool on summer holiday" },
      { id: "membership-extra-top", alt: "Oceanfront resort gourmet breakfast table overlooking serene waves" },
      { id: "membership-extra-bottom", alt: "Sunset coastal dining celebration with lantern ambiance" },
    ],
  },
  {
    query: "luxury resort architecture",
    orientation: "portrait",
    slots: [
      { id: "about-hero", alt: "Architectural sanctuary pavilion framed by calm reflective infinity pool" },
      { id: "commitment-estate", alt: "Timeless heritage colonnade overlooking manicured resort courtyards" },
    ],
  },
];

const usedIds = new Set();
const mediaMap = {};

async function searchUnsplash(query, orientation, perPage = 18) {
  const url = new URL("https://api.unsplash.com/search/photos");
  url.searchParams.set("query", query);
  url.searchParams.set("per_page", String(perPage));
  url.searchParams.set("content_filter", "high");
  if (orientation) url.searchParams.set("orientation", orientation);

  const res = await fetch(url, {
    headers: {
      Authorization: `Client-ID ${ACCESS_KEY}`,
      "Accept-Version": "v1",
    },
  });
  if (!res.ok) {
    const text = await res.text();
    throw new Error(`Unsplash search failed (${res.status}) for "${query}": ${text}`);
  }
  const data = await res.json();
  return data.results || [];
}

async function downloadBackup(rawUrl, destPath) {
  const cleanUrl = `${rawUrl}&auto=format&fit=crop&w=1400&q=80&fm=jpg`;
  const res = await fetch(cleanUrl);
  if (!res.ok) throw new Error(`Download failed (${res.status}) for ${cleanUrl}`);
  const buf = Buffer.from(await res.arrayBuffer());
  fs.writeFileSync(destPath, buf);
  return buf.length;
}

async function main() {
  fs.mkdirSync(OUT_DIR, { recursive: true });
  fs.mkdirSync(path.dirname(OUT_JSON), { recursive: true });

  // Reserve already fetched slots if re-running incrementally? Full fresh curated map:
  let apiCalls = 0;
  for (const group of SLOT_GROUPS) {
    apiCalls++;
    console.log(`[${apiCalls}/${SLOT_GROUPS.length}] Searching Unsplash: "${group.query}" (${group.orientation})`);
    let results = await searchUnsplash(group.query, group.orientation, 20);
    if (results.length < group.slots.length && group.fallbackQuery) {
      results = results.concat(await searchUnsplash(group.fallbackQuery, group.orientation, 15));
    }
    const eligible = results.filter(
      (p) => p && p.id && p.urls?.raw && p.width >= 1000 && !usedIds.has(p.id)
    );

    for (const slot of group.slots) {
      let pick = eligible.shift();
      if (!pick) {
        // Fallback within full result pool avoiding duplicates where possible
        pick = results.find((p) => p && p.urls?.raw && !usedIds.has(p.id)) || results[0];
      }
      if (!pick) {
        throw new Error(`No Unsplash result available for slot ${slot.id}`);
      }
      usedIds.add(pick.id);

      const fallbackRel = `/images/unsplash/${slot.id}.jpg`;
      const destFile = path.join(OUT_DIR, `${slot.id}.jpg`);
      const bytes = await downloadBackup(pick.urls.raw, destFile);

      mediaMap[slot.id] = {
        id: pick.id,
        url: `${pick.urls.raw}&auto=format&fit=crop&w=1400&q=82`,
        mobileUrl: `${pick.urls.raw}&auto=format&fit=crop&w=800&q=78`,
        fallback: fallbackRel,
        width: pick.width,
        height: pick.height,
        alt: slot.alt || pick.alt_description || "Fairmont Club International luxury holiday scene",
        photographer: pick.user?.name || "Unsplash Contributor",
        creditUrl: pick.links?.html || "https://unsplash.com",
      };
      console.log(`  ✓ ${slot.id} -> ${pick.id} (${Math.round(bytes / 1024)} KB backup)`);
    }
  }

  fs.writeFileSync(OUT_JSON, JSON.stringify(mediaMap, null, 2) + "\n");
  console.log(`\nSaved ${Object.keys(mediaMap).length} unique Unsplash assets to src/data/unsplashMedia.json (API calls: ${apiCalls})`);
}

main().catch((err) => {
  console.error(err);
  process.exit(1);
});
