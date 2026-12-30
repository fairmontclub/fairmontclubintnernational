import type { DestinationScope, TravelTheme } from "@/types/domain";

import { getUnsplashAsset } from "@/lib/unsplashMedia";

export type Region =
  | "India"
  | "Europe"
  | "Asia-Pacific"
  | "Middle East & Africa"
  | "Americas";

export interface HeroSlide {
  id: string;
  eyebrow: string;
  title: string;
  subtitle: string;
  ctaLabel: string;
  ctaHref: string;
  video: string;
  image: string;
  fallbackImage?: string;
  imageAlt: string;
}

export interface DestinationGalleryImage {
  src: string;
  alt: string;
  caption: string;
}

export interface DestinationActivity {
  title: string;
  category: string;
  description: string;
}

export interface Property {
  slug: string;
  name: string;
  location: string;
  country: string;
  region: Region;
  scope: DestinationScope;
  themes: TravelTheme[];
  category:
    | "Coastal Sanctuary"
    | "Urban Palace"
    | "Alpine Retreat"
    | "Island Atoll"
    | "Wilderness Camp";
  eyebrow: string;
  tagline: string;
  description: string;
  editorialNote: string;
  image: string;
  heroImage?: string;
  gallery: DestinationGalleryImage[];
  rateDisplay: string;
  seasonWindow: string;
  bestMonths: string;
  seasonalityNotes: string;
  featured?: boolean;
  isNewOpening?: boolean;
  openingSeason?: string;
  highlights: string[];
  activities: DestinationActivity[];
  nearbyHighlights: string[];
  membershipAccessNote: string;
  suitesCount: number;
  diningCount: number;
  nearestAirport: string;
}

const HERO_1 = getUnsplashAsset("hero-1");
const HERO_2 = getUnsplashAsset("hero-2");
const HERO_3 = getUnsplashAsset("hero-3");
const HERO_4 = getUnsplashAsset("hero-4");

export const HERO_SLIDES: HeroSlide[] = [
  {
    id: "season-invitation",
    eyebrow: "COASTAL RESORTS · SEASONAL PORTFOLIO",
    title: "Your Invitation To the Season",
    subtitle:
      "From beachfront resort sanctuaries to sun-drenched infinity pools, our curated hotels place you at the heart of the world's finest holidays.",
    ctaLabel: "Discover More",
    ctaHref: "/destinations",
    video: "/videos/hero-coastal-sanctuary.mp4",
    image: HERO_1.url,
    fallbackImage: HERO_1.fallback,
    imageAlt: HERO_1.alt,
  },
  {
    id: "resort-sanctuaries",
    eyebrow: "FAIRMONT CLUB HOTELS & RESORTS",
    title: "Refined Stays Across Every Horizon",
    subtitle:
      "Five-star partner resorts, private poolside cabanas, and bespoke holiday stays curated across India and worldwide destinations.",
    ctaLabel: "Explore Destinations",
    ctaHref: "/destinations",
    video: "/videos/hero-luxury-suite.mp4",
    image: HERO_2.url,
    fallbackImage: HERO_2.fallback,
    imageAlt: HERO_2.alt,
  },
  {
    id: "kyoto-sanctuary",
    eyebrow: "VILLAS & ARCHITECTURAL SUITES",
    title: "Architecture Shaped by Stillness",
    subtitle:
      "Private holiday villas, scenic courtyards, and luxury hotel suites crafted for unhurried family escapes.",
    ctaLabel: "Explore Stays",
    ctaHref: "/stays",
    video: "/videos/design-architectural.mp4",
    image: HERO_3.url,
    fallbackImage: HERO_3.fallback,
    imageAlt: HERO_3.alt,
  },
  {
    id: "alpine-heights",
    eyebrow: "MOUNTAIN & ALPINE RETREATS",
    title: "Elevated Above the Snowline",
    subtitle:
      "High-altitude mountain retreats and scenic valley resorts offering crisp panoramas and four-season luxury stays.",
    ctaLabel: "Explore Alpine Stays",
    ctaHref: "/destinations/st-moritz-suvretta",
    video: "/videos/hero-alps.mp4",
    image: HERO_4.url,
    fallbackImage: HERO_4.fallback,
    imageAlt: HERO_4.alt,
  },
];

export const PROPERTIES: Property[] = [
  {
    slug: "udaipur-lake-pichola",
    name: "Fairmont Club Lake Pichola Sanctuary",
    location: "Udaipur, Rajasthan",
    country: "India",
    region: "India",
    scope: "domestic",
    themes: ["family", "honeymoon", "urban"],
    category: "Urban Palace",
    eyebrow: "UDAIPUR · INDIA",
    tagline: "Marble courtyards and quiet lakeside pavilions framed by the Aravalli hills.",
    description:
      "Anchored along the serene shores of Lake Pichola, this illustrative domestic destination highlights lakeside boat landings, heritage stonework, and twilight courtyard dining.",
    editorialNote:
      "Twilight reflections across Aravalli waters bring centuries of Mewar architectural poise to family and honeymoon stays.",
    image: "/images/dest-udaipur.jpg",
    gallery: [
      {
        src: "/images/dest-udaipur.jpg",
        alt: "Lake Pichola illuminated heritage pavilion at twilight",
        caption: "Lakefront heritage facade & twilight waters (illustrative)",
      },
      {
        src: "/images/exp-dining.jpg",
        alt: "Candlelit regional dining table setting",
        caption: "Evening Rajasthani courtyard dining atmosphere (illustrative)",
      },
      {
        src: "/images/exp-wellness.jpg",
        alt: "Warm limestone courtyard bath and wellness chamber",
        caption: "Restorative stone wellness & bathing suite (illustrative)",
      },
    ],
    rateDisplay: "Rates & Eligibility On Request",
    seasonWindow: "Oct – Mar · Heritage Season",
    bestMonths: "October to March",
    seasonalityNotes:
      "Crisp desert evenings and calm lakeside mornings make autumn through early spring ideal; monsoon months bring lush Aravalli greenery.",
    featured: true,
    isNewOpening: true,
    openingSeason: "Domestic Flagship Portfolio",
    highlights: [
      "Lakeside jetty embarkation & twilight heritage boat crossings",
      "Regional Mewar culinary courtyard & family gathering terraces",
      "Concierge-coordinated visits to historic palace museums & craft ateliers",
    ],
    activities: [
      {
        title: "Twilight Lake Pichola Boat Crossing",
        category: "Heritage & Water",
        description:
          "Unhurried evening waterside circuit overlooking the Aravalli ridge and historic palace silhouettes.",
      },
      {
        title: "Old City Artisan & Miniature Walk",
        category: "Culture",
        description:
          "Guided introduction to Mewar stonework, textile dyeing, and quiet lanes away from main thoroughfares.",
      },
      {
        title: "Aravalli Courtyard Culinary Evening",
        category: "Dining",
        description:
          "Seasonal tasting menu exploring heirloom Rajasthani spice traditions under the stars.",
      },
    ],
    nearbyHighlights: [
      "City Palace Museum & Crystal Gallery (short boat/car transfer)",
      "Sajjangarh Monsoon Palace Ridge Overlook",
      "Eklingji & Nagda Heritage Temple Circuit",
    ],
    membershipAccessNote:
      "Availability, suite categories, and peak seasonal allocation in Udaipur depend on confirmed Fairmont Club International membership tier, advance booking windows, and approved partner hotel inventory (Phase 3).",
    suitesCount: 44,
    diningCount: 3,
    nearestAirport: "Maharana Pratap Airport (UDR)",
  },
  {
    slug: "goa-south-coast",
    name: "Fairmont Club South Goa Retreat",
    location: "Palolem & Canacona, South Goa",
    country: "India",
    region: "India",
    scope: "domestic",
    themes: ["family", "honeymoon", "coastal"],
    category: "Coastal Sanctuary",
    eyebrow: "SOUTH GOA · INDIA",
    tagline: "Palm-shaded Arabian Sea coves and unhurried coastal villas.",
    description:
      "Set along tranquil southern beaches framed by coconut palms and forested headlands, blending indoor-outdoor veranda living with Konkan coastal gastronomy.",
    editorialNote:
      "Golden Arabian Sea sunsets and quiet crescent bays offer effortless balance for multi-generational retreats.",
    image: "/images/dest-goa.jpg",
    gallery: [
      {
        src: "/images/dest-goa.jpg",
        alt: "South Goa palm-lined beach shore at golden hour",
        caption: "Quiet southern Konkan coastline & palms (illustrative)",
      },
      {
        src: "/images/residence-villa.jpg",
        alt: "Private coastal terrace villa and pool",
        caption: "Indoor-outdoor veranda living & pool terrace (illustrative)",
      },
      {
        src: "/images/voyage-yacht.jpg",
        alt: "Coastal sailing vessel off clear coastal bay",
        caption: "Sunset Arabian Sea coastal excursions (illustrative)",
      },
    ],
    rateDisplay: "Rates & Eligibility On Request",
    seasonWindow: "Nov – Apr · Coastal Season",
    bestMonths: "November to April",
    seasonalityNotes:
      "Clear sunny skies and gentle sea breezes dominate winter and spring; June to September brings quiet emerald monsoon greenery.",
    featured: true,
    highlights: [
      "Direct crescent beach orientation & coastal veranda living",
      "Ayurvedic wellness conservatory & calm coastal sailing access",
      "Connecting garden pavilion layouts suited to multi-generational travel",
    ],
    activities: [
      {
        title: "Konkan Coastal Catamaran Drift",
        category: "Marine & Leisure",
        description:
          "Calm late-afternoon Arabian Sea sail along hidden southern coves and limestone headlands.",
      },
      {
        title: "Sahyadri Spice Estate & River Walk",
        category: "Nature & Gastronomy",
        description:
          "Morning excursion into inland pepper, cardamom, and cashew orchards with regional lunch.",
      },
      {
        title: "Ayurvedic Thermal & Breathwork Ritual",
        category: "Wellness",
        description:
          "Restorative herbal treatments designed around seasonal coastal humidity and rest.",
      },
    ],
    nearbyHighlights: [
      "Cabo de Rama Historic Coastal Fort",
      "Cotigao Wildlife Sanctuary Forest Trails",
      "Fontainhas & Margao Heritage Quarter Walks",
    ],
    membershipAccessNote:
      "South Goa access varies by membership plan, peak winter holiday calendars, and partner resort room allocations to be finalized in Phase 3.",
    suitesCount: 52,
    diningCount: 3,
    nearestAirport: "Goa Dabolim (GOI) / Mopa (GOX)",
  },
  {
    slug: "rishikesh-himalayan-foothills",
    name: "Fairmont Club Rishikesh Foothills",
    location: "Rishikesh, Uttarakhand",
    country: "India",
    region: "India",
    scope: "domestic",
    themes: ["family", "alpine", "hill-station"],
    category: "Alpine Retreat",
    eyebrow: "UTTARAKHAND · INDIA",
    tagline: "Himalayan river bluffs shaped by emerald waters and mountain stillness.",
    description:
      "Overlooking the upper Ganges valley amidst sal forests, pairing restorative breathwork and hydrotherapy with guided Himalayan foothill trails.",
    editorialNote:
      "Morning mist rising above river bends invites unhurried wellness rituals and family nature immersion.",
    image: "/images/dest-rishikesh.jpg",
    gallery: [
      {
        src: "/images/dest-rishikesh.jpg",
        alt: "Himalayan river bend and lush green forested hills",
        caption: "Upper Ganges valley & forested ridges (illustrative)",
      },
      {
        src: "/images/hero-alps.jpg",
        alt: "Misty mountain layers at dawn",
        caption: "Crisp high-valley morning light (illustrative)",
      },
      {
        src: "/images/exp-wellness.jpg",
        alt: "Still stone thermal bathing chamber",
        caption: "Hydrotherapy & restorative wellness room (illustrative)",
      },
    ],
    rateDisplay: "Rates & Eligibility On Request",
    seasonWindow: "Sep – Jun · Hill & River Season",
    bestMonths: "September to November & February to May",
    seasonalityNotes:
      "Autumn and spring offer clear Himalayan foothill air; winter evenings bring crisp starlit skies and hearth gatherings.",
    highlights: [
      "River-facing meditation terraces & tranquil thermal suites",
      "Guided Himalayan foothill ridge walks & riverside picnics",
      "Regional Garhwali & plant-forward wellness kitchen",
    ],
    activities: [
      {
        title: "Dawn Himalayan Sal Forest Walk",
        category: "Hill Station & Nature",
        description:
          "Guided ridge walk through mist-draped woodland trails overlooking the river bend.",
      },
      {
        title: "Private Riverbank Meditation & Sound",
        category: "Wellness",
        description:
          "Quiet morning breathwork and restorative relaxation framed by rushing glacial waters.",
      },
      {
        title: "Garhwali Seasonal Table",
        category: "Culinary",
        description:
          "Local mountain grains, wild greens, and pure Himalayan spring infusions.",
      },
    ],
    nearbyHighlights: [
      "Rajaji National Park Foothill Safari Gate",
      "Evening Ganga Aarti Viewing Terrace",
      "Devprayag Confluence Scenic Mountain Drive",
    ],
    membershipAccessNote:
      "Hill-station and wellness suite eligibility in Uttarakhand is subject to seasonal retreat calendars, group capacity rules, and confirmed Phase 3 partner arrangements.",
    suitesCount: 34,
    diningCount: 2,
    nearestAirport: "Jolly Grant Dehradun (DED)",
  },
  {
    slug: "munnar-tea-highlands",
    name: "Fairmont Club Munnar Tea Highlands",
    location: "Munnar, Western Ghats, Kerala",
    country: "India",
    region: "India",
    scope: "domestic",
    themes: ["family", "honeymoon", "safari", "hill-station"],
    category: "Wilderness Camp",
    eyebrow: "KERALA · INDIA",
    tagline: "Emerald tea-estate ridges high in the misty Western Ghats.",
    description:
      "Nestled amidst high-elevation tea gardens and cloud forests, offering timber-and-stone estate bungalows, spice trails, and cool hill-station valley views.",
    editorialNote:
      "Cool highland mist drifting across terraced tea slopes creates a deeply restorative southern hill-station retreat.",
    image: "/images/dest-coorg.jpg",
    gallery: [
      {
        src: "/images/dest-coorg.jpg",
        alt: "Rolling green tea and coffee highland slopes in mist",
        caption: "High-elevation Western Ghats tea estates (illustrative)",
      },
      {
        src: "/images/exp-dining.jpg",
        alt: "Warm indoor dining setting",
        caption: "Estate conservatory evening table (illustrative)",
      },
      {
        src: "/images/hero-alps.jpg",
        alt: "Misty green mountain ridges at sunrise",
        caption: "Highland cloud-forest ridge line (illustrative)",
      },
    ],
    rateDisplay: "Rates & Eligibility On Request",
    seasonWindow: "Sep – May · Highland Hill Station",
    bestMonths: "September to May",
    seasonalityNotes:
      "Cool mountain air prevails across most of the year; post-monsoon autumn reveals vivid emerald hills and waterfall vistas.",
    featured: true,
    highlights: [
      "Estate tea-tasting sessions & heritage plantation trails",
      "Naturalist-led Western Ghats shola forest birding",
      "Hearth-warmed hillside bungalows for honeymoon & family stays",
    ],
    activities: [
      {
        title: "Single-Origin Tea Estate Walk & Tasting",
        category: "Hill Station & Heritage",
        description:
          "Morning trail alongside misted picking slopes followed by small-batch orthodox tea brewing.",
      },
      {
        title: "Shola Cloud Forest Birding Trail",
        category: "Wildlife & Nature",
        description:
          "Naturalist-led walk spotting endemic Western Ghats flora, hornbills, and highland butterflies.",
      },
      {
        title: "Fireside Kerala Estate Supper",
        category: "Culinary",
        description:
          "Warm hearthside dishes shaped by black pepper, cardamom, and coconut milk.",
      },
    ],
    nearbyHighlights: [
      "Eravikulam National Park High-Altitude Grasslands",
      "Kundala Lake & Top Station Ridge Overlook",
      "Historic Tea Museum & Botanical Spice Reserve",
    ],
    membershipAccessNote:
      "Munnar hill-station inventory is curated seasonally; applicable room nights, blackouts, and multi-bedroom bungalow upgrades depend on member tier rules.",
    suitesCount: 28,
    diningCount: 2,
    nearestAirport: "Cochin International (COK)",
  },
  {
    slug: "amalfi-ravello",
    name: "Fairmont Club Ravello Cliffside",
    location: "Ravello, Amalfi Coast",
    country: "Italy",
    region: "Europe",
    scope: "international",
    themes: ["honeymoon", "coastal", "cruise"],
    category: "Coastal Sanctuary",
    eyebrow: "AMALFI COAST · ITALY",
    tagline: "Limestone terraces suspended three hundred meters above the sea.",
    description:
      "Set beside historic hillside gardens, this Amalfi concept pairs sun-bleached stone architecture with secluded coastal coves and lemon-grove dining.",
    editorialNote:
      "Designed to disappear into the cliff face, terraces open onto an unbroken expanse of Mediterranean horizon and sea air.",
    image: "/images/dest-amalfi.jpg",
    heroImage: "/images/hero-amalfi.jpg",
    gallery: [
      {
        src: "/images/hero-amalfi.jpg",
        alt: "Amalfi cliffs plunging into crystalline Mediterranean waters",
        caption: "Tyrrhenian cliffside vista & coastal light (illustrative)",
      },
      {
        src: "/images/dest-amalfi.jpg",
        alt: "Terraced limestone villas overlooking the Amalfi Sea",
        caption: "Restored hillside garden terraces (illustrative)",
      },
      {
        src: "/images/residence-villa.jpg",
        alt: "Minimalist infinity pool pavilion framing blue sea",
        caption: "Clifftop saltwater pool & terrace suite (illustrative)",
      },
      {
        src: "/images/voyage-yacht.jpg",
        alt: "Private boat moored in Mediterranean cove",
        caption: "Coastal day sailing along Amalfi & Capri (illustrative)",
      },
    ],
    rateDisplay: "Rates & Eligibility On Request",
    seasonWindow: "May – Oct · Mediterranean Season",
    bestMonths: "May to October",
    seasonalityNotes:
      "Late spring and early autumn deliver warm Tyrrhenian waters with serene village pace; peak summer brings vibrant coastal regattas.",
    featured: true,
    isNewOpening: true,
    openingSeason: "European Coastal Collection",
    highlights: [
      "Coastal launch transfers along Naples, Amalfi & Capri upon arrangement",
      "Clifftop saltwater infinity terrace & limestone grotto",
      "Seasonal Mediterranean kitchen beside lemon groves",
    ],
    activities: [
      {
        title: "Amalfi & Li Galli Cove Day Voyage",
        category: "Cruise & Marine",
        description:
          "Private coastal boat charter skimming sea grottos between Ravello, Positano, and Capri.",
      },
      {
        title: "Lemon Terrace Harvest & Aperitivo",
        category: "Culinary & Culture",
        description:
          "Guided stroll through fragrant coastal pergolas overlooking the Tyrrhenian gulf.",
      },
      {
        title: "Ancient Path of the Lemons Walk",
        category: "Scenic Hiking",
        description:
          "Historic mule stone footpaths connecting Ravello and coastal villages high above the water.",
      },
    ],
    nearbyHighlights: [
      "Villa Cimbrone & Villa Rufolo Belvedere Gardens",
      "Capri & Positano Private Sea Charter Circuit",
      "Pompeii & Herculaneum Guided Archaeological Excursion",
    ],
    membershipAccessNote:
      "European high-season Mediterranean dates require early reservation priority per membership tier and partner property availability.",
    suitesCount: 54,
    diningCount: 3,
    nearestAirport: "Naples International (NAP)",
  },
  {
    slug: "kyoto-higashiyama",
    name: "Fairmont Club Kyoto Higashiyama",
    location: "Higashiyama Ward, Kyoto",
    country: "Japan",
    region: "Asia-Pacific",
    scope: "international",
    themes: ["honeymoon", "family", "urban"],
    category: "Urban Palace",
    eyebrow: "KYOTO · JAPAN",
    tagline: "An intimate cedar-and-stone enclave bordering historic temple groves.",
    description:
      "Hand-planed hinoki timber, tatami salons, and private soaking baths reflect centuries of Kyoto craftsmanship through a quiet contemporary lens.",
    editorialNote:
      "Dawn walks through silent bamboo paths give way to unhurried tea rituals in an intimate timber pavilion.",
    image: "/images/dest-kyoto.jpg",
    heroImage: "/images/hero-kyoto.jpg",
    gallery: [
      {
        src: "/images/hero-kyoto.jpg",
        alt: "Serene architectural cedar pavilion and landscaped garden",
        caption: "Cedar courtyard architecture & water reflection (illustrative)",
      },
      {
        src: "/images/dest-kyoto.jpg",
        alt: "Kyoto Higashiyama pagoda & autumn maple foliage",
        caption: "Historic Higashiyama neighborhood lanes (illustrative)",
      },
      {
        src: "/images/exp-dining.jpg",
        alt: "Intimate seasonal kaiseki dining setting",
        caption: "Seasonal culinary counter presentation (illustrative)",
      },
    ],
    rateDisplay: "Rates & Eligibility On Request",
    seasonWindow: "Year-Round Sanctuary",
    bestMonths: "March to May & October to December",
    seasonalityNotes:
      "Cherry blossom spring and crimson maple autumn mark peak cultural seasons; winter snow brings serene stillness to cedar temple gardens.",
    featured: true,
    isNewOpening: true,
    openingSeason: "Asia-Pacific Collection",
    highlights: [
      "Warm cedar bathing chambers in garden pavilion layouts",
      "Intimate seasonal culinary experiences celebrating local produce",
      "Concierge access to artisan workshops and historic temples",
    ],
    activities: [
      {
        title: "Dawn Walk Across Quiet Temple Lanes",
        category: "Culture & Architecture",
        description:
          "Early-morning walk through stone-paved Higashiyama alleys before daytime visitors arrive.",
      },
      {
        title: "Uji Tea Ceremony & Ceramic Kiln Visit",
        category: "Crafts & Tradition",
        description:
          "Private introduction to shaded-leaf matcha cultivation and multi-generational pottery kilns.",
      },
      {
        title: "Seventy-Two Micro-Seasons Dining",
        category: "Culinary",
        description:
          "Ingredient-driven menu shaped by local Kyoto farm harvests and coastal catches.",
      },
    ],
    nearbyHighlights: [
      "Kiyomizu-dera & Yasaka Pagoda Historic Lanes",
      "Arashiyama Bamboo Grove Morning Walk",
      "Uji Heritage Tea Gardens & Ceramicists",
    ],
    membershipAccessNote:
      "Peak sakura (March–April) and autumn foliage (November) exchange windows in Kyoto are governed by advance member release schedules.",
    suitesCount: 42,
    diningCount: 3,
    nearestAirport: "Kansai International (KIX)",
  },
  {
    slug: "maldives-noonu",
    name: "Fairmont Club Noonu Atoll",
    location: "Noonu Atoll",
    country: "Maldives",
    region: "Asia-Pacific",
    scope: "international",
    themes: ["honeymoon", "family", "coastal", "cruise"],
    category: "Island Atoll",
    eyebrow: "NOONU ATOLL · MALDIVES",
    tagline: "Overwater pavilions set across a private coral lagoon of rare clarity.",
    description:
      "Reached by short atoll flight or seaplane transfer, tranquil thatched residences rest above clear reef lagoons with private pools and marine excursions.",
    editorialNote:
      "Uninterrupted horizon lines where architecture yields entirely to wind, tide, and starlight.",
    image: "/images/dest-maldives.jpg",
    gallery: [
      {
        src: "/images/dest-maldives.jpg",
        alt: "Overwater island villas over clear turquoise coral lagoon",
        caption: "Lagoon horizon & overwater pavilions (illustrative)",
      },
      {
        src: "/images/voyage-yacht.jpg",
        alt: "Private boat moored beside clear reef water",
        caption: "Atoll yacht charters & reef snorkeling (illustrative)",
      },
      {
        src: "/images/residence-villa.jpg",
        alt: "Sunlit ocean-facing villa terrace",
        caption: "Open-air island terrace & plunge deck (illustrative)",
      },
    ],
    rateDisplay: "Rates & Eligibility On Request",
    seasonWindow: "Nov – Apr · Dry Monsoon",
    bestMonths: "November to April",
    seasonalityNotes:
      "Northeast dry monsoon brings glassy turquoise lagoons and prime underwater visibility; May–October offers serene island wellness stays.",
    featured: true,
    highlights: [
      "Overwater & beachfront villa layouts (illustrative)",
      "Marine naturalist excursions & private reef charters",
      "Open-sky beach dining beneath equatorial starlight",
    ],
    activities: [
      {
        title: "Coral Reef Marine Biologist Dive",
        category: "Marine & Snorkeling",
        description:
          "Guided snorkeling across vibrant outer-atoll coral gardens and sea-turtle channels.",
      },
      {
        title: "Private Sandbank Sunset Picnic",
        category: "Romance & Seclusion",
        description:
          "Evening boat drop-off on a shifting coral sandbar surrounded by calm Indian Ocean swells.",
      },
      {
        title: "Night Sky Astronomy Deck",
        category: "Nature",
        description:
          "Stargazing from dark-sky equatorial reef waters free of city light glow.",
      },
    ],
    nearbyHighlights: [
      "Protected Manta Ray & Dolphin Atoll Reefs",
      "Uninhabited Sandbank Private Sunset Picnic",
      "Noonu Deep-Channel Reef Exploration",
    ],
    membershipAccessNote:
      "Seaplane transfers, all-inclusive meal supplements, and overwater suite upgrades follow approved resort partner rules and membership tier terms.",
    suitesCount: 36,
    diningCount: 4,
    nearestAirport: "Malé International (MLE)",
  },
  {
    slug: "paris-vendome",
    name: "Fairmont Club Paris Place Vendôme",
    location: "1st Arrondissement, Paris",
    country: "France",
    region: "Europe",
    scope: "international",
    themes: ["honeymoon", "family", "urban"],
    category: "Urban Palace",
    eyebrow: "PARIS · FRANCE",
    tagline: "Haussmannian grace and quiet residential calm steps from the Tuileries.",
    description:
      "Environs of eighteenth-century limestone architecture, sunlit winter gardens, cultural salons, and discreet Parisian hospitality.",
    editorialNote:
      "Tailored pale linens, oak parquet, and courtyard silence offer rare composure in the heart of Paris.",
    image: "/images/dest-paris.jpg",
    gallery: [
      {
        src: "/images/dest-paris.jpg",
        alt: "Classic Parisian stone boulevard architecture at dusk",
        caption: "1st Arrondissement architectural enclave (illustrative)",
      },
      {
        src: "/images/exp-dining.jpg",
        alt: "Refined European evening dining table",
        caption: "Private courtyard gastronomy salon (illustrative)",
      },
      {
        src: "/images/exp-wellness.jpg",
        alt: "Limestone subterranean bathhouse",
        caption: "Subterranean limestone lap pool & spa (illustrative)",
      },
    ],
    rateDisplay: "Rates & Eligibility On Request",
    seasonWindow: "Year-Round City Sanctuary",
    bestMonths: "April to June & September to November",
    seasonalityNotes:
      "Spring salon openings and crisp golden autumn boulevards create effortless walking weather year-round.",
    highlights: [
      "Quiet courtyard Orangerie & historic tasting salon",
      "Limestone subterranean lap pool & apothecary spa",
      "Neighborhood access to Place Vendôme & Louvre galleries",
    ],
    activities: [
      {
        title: "After-Hours Museum & Gallery Curations",
        category: "Art & Culture",
        description:
          "Private specialist walks focusing on decorative arts, architecture, and impressionist collections.",
      },
      {
        title: "Champagne Estate Day Excursion",
        category: "Culinary & Wine",
        description:
          "Day journey to historic chalk cellars and grand cru vineyards in Reims and Épernay.",
      },
      {
        title: "Morning Walk Across Jardin des Tuileries",
        category: "Urban Heritage",
        description:
          "Quiet sunrise stroll from the Vendôme colonnade along the Seine bridges.",
      },
    ],
    nearbyHighlights: [
      "Jardin des Tuileries & Musée du Louvre",
      "Palais Garnier & Rue Saint-Honoré Ateliers",
      "Champagne Cellar Day Excursion to Reims",
    ],
    membershipAccessNote:
      "European city property stays are arranged via reciprocal city collections and confirmed per active member eligibility rules.",
    suitesCount: 68,
    diningCount: 4,
    nearestAirport: "Paris Charles de Gaulle (CDG)",
  },
  {
    slug: "st-moritz-suvretta",
    name: "Fairmont Club St. Moritz Suvretta",
    location: "Engadin Valley, St. Moritz",
    country: "Switzerland",
    region: "Europe",
    scope: "international",
    themes: ["family", "alpine"],
    category: "Alpine Retreat",
    eyebrow: "ST. MORITZ · SWITZERLAND",
    tagline: "High-altitude grandeur where winter light meets timber warmth.",
    description:
      "Alpine slope access, indoor-outdoor heated limestone pools overlooking snow-laden pines, and candlelit mountain dining in the upper Engadin.",
    editorialNote:
      "Crafted in local gneiss stone and Swiss larch, uniting century-old mountain poise with quiet modern comfort.",
    image: "/images/dest-stmoritz.jpg",
    heroImage: "/images/hero-alps.jpg",
    gallery: [
      {
        src: "/images/hero-alps.jpg",
        alt: "Engadin high alpine mountain ridges at sunrise",
        caption: "Upper Engadin snowline peaks (illustrative)",
      },
      {
        src: "/images/dest-stmoritz.jpg",
        alt: "Timber alpine chalet overlooking snow-covered pines",
        caption: "Suvretta hillside timber architecture (illustrative)",
      },
      {
        src: "/images/exp-wellness.jpg",
        alt: "Steaming limestone mineral bathing pool",
        caption: "Heated alpine mineral hydrotherapy (illustrative)",
      },
    ],
    rateDisplay: "Rates & Eligibility On Request",
    seasonWindow: "Dec – Apr & Jul – Sep · Alpine",
    bestMonths: "December to March & July to September",
    seasonalityNotes:
      "Bright Engadin sunshine powers crisp winter ski seasons and clear summer high-altitude lake trekking.",
    featured: true,
    isNewOpening: true,
    openingSeason: "Alpine Signature Collection",
    highlights: [
      "Alpine mountain guiding & winter slope convenience",
      "Heated outdoor mineral bath overlooking spruce valleys",
      "Multi-bedroom family chalet wings for extended alpine stays",
    ],
    activities: [
      {
        title: "Guided Corviglia Ski & Snowshoeing",
        category: "Alpine Sport",
        description:
          "Tailored piste and backcountry outings matched to skill level with mountain lunch halts.",
      },
      {
        title: "Bernina Pass Glacier Panoramic Rail",
        category: "Scenic Excursion",
        description:
          "Iconic high-alpine rail crossing past emerald glacial lakes toward Poschiavo.",
      },
      {
        title: "Lake Sils Horse-Drawn Val Fex Drive",
        category: "Winter Tradition",
        description:
          "Traffic-free valley excursion through snow-draped Engadin larch forest.",
      },
    ],
    nearbyHighlights: [
      "Corviglia Ski Slopes & Mountain Overlooks",
      "Bernina Express Scenic Glacier Route",
      "Lake Sils & Val Fex Valley Trails",
    ],
    membershipAccessNote:
      "Peak European ski holiday weeks carry distinct allotment rules and advance reservation windows confirmed during Phase 3 setup.",
    suitesCount: 60,
    diningCount: 3,
    nearestAirport: "Samedan Engadin (SMV) / Zurich (ZRH)",
  },
  {
    slug: "serengeti-plains",
    name: "Fairmont Club Serengeti Escarpment",
    location: "Central Serengeti",
    country: "Tanzania",
    region: "Middle East & Africa",
    scope: "international",
    themes: ["safari", "family", "honeymoon"],
    category: "Wilderness Camp",
    eyebrow: "SERENGETI · TANZANIA",
    tagline: "Architectural canvas pavilions poised above savanna wildlife corridors.",
    description:
      "Elevated timber decks, outdoor soaking tubs, and naturalist-led conservation drives across untouched acacia savanna.",
    editorialNote:
      "Low environmental footprint paired with warm hospitality and uninterrupted stillness at African dawn.",
    image: "/images/dest-serengeti.jpg",
    gallery: [
      {
        src: "/images/dest-serengeti.jpg",
        alt: "Canvas safari pavilions poised over savanna grasses at dawn",
        caption: "Elevated timber & canvas escarpment decks (illustrative)",
      },
      {
        src: "/images/exp-dining.jpg",
        alt: "Lantern-lit evening dining table",
        caption: "Boma firelight savanna supper (illustrative)",
      },
      {
        src: "/images/voyage-jet.jpg",
        alt: "Executive safari transfer aircraft on sunlit airstrip",
        caption: "Regional bush-flight arrival access (illustrative)",
      },
    ],
    rateDisplay: "Rates & Eligibility On Request",
    seasonWindow: "Jun – Oct & Jan – Mar · Safari",
    bestMonths: "June to October & January to March",
    seasonalityNotes:
      "Dry-season wildlife concentrations peak June–October; green calving season in southern plains peaks January–March.",
    featured: true,
    highlights: [
      "Open-vehicle game drives & seasonal hot-air balloon flights",
      "Low-impact solar architecture integrated into granite kopjes",
      "Elevated star-watching decks far from urban light",
    ],
    activities: [
      {
        title: "Dawn Great Migration Safari Drive",
        category: "Safari & Wildlife",
        description:
          "Early departure with experienced field trackers following river valley wildlife corridors.",
      },
      {
        title: "Sunrise Hot-Air Balloon Drift",
        category: "Aerial Expedition",
        description:
          "Silent flight floating above acacia plains at first light followed by bush breakfast.",
      },
      {
        title: "Guided Savanna Botany & Track Walk",
        category: "Conservation",
        description:
          "Short foot exploration interpreting medicinal flora and wildlife tracks with local rangers.",
      },
    ],
    nearbyHighlights: [
      "Seronera River Valley Wildlife Corridors",
      "Dawn Acacia Plains Balloon Launch Zone",
      "Ngorongoro Crater Rim Fly-In Extension",
    ],
    membershipAccessNote:
      "Park conservation fees, internal bush flights, and seasonal camp closures are excluded or scheduled separately per client membership policy.",
    suitesCount: 18,
    diningCount: 2,
    nearestAirport: "Seronera Airstrip (SEU) / Kilimanjaro (JRO)",
  },
  {
    slug: "marrakech-palmeraie",
    name: "Fairmont Club Marrakech Palmeraie",
    location: "Palmeraie Oasis, Marrakech",
    country: "Morocco",
    region: "Middle East & Africa",
    scope: "international",
    themes: ["honeymoon", "family", "urban"],
    category: "Coastal Sanctuary",
    eyebrow: "MARRAKECH · MOROCCO",
    tagline: "Carved limestone arches and silent reflecting pools beneath Atlas views.",
    description:
      "Fragrant citrus orchards, traditional tadelakt hammams, and secluded courtyard riads steeped in North African artisanal heritage.",
    editorialNote:
      "Light moves across geometric courtyards from rose dawn to amber dusk in meditative cadence.",
    image: "/images/dest-marrakech.jpg",
    gallery: [
      {
        src: "/images/dest-marrakech.jpg",
        alt: "Carved Moroccan limestone archway looking out toward reflecting pool",
        caption: "Limestone courtyard & Atlas oasis palms (illustrative)",
      },
      {
        src: "/images/exp-wellness.jpg",
        alt: "Quiet marble thermal hammam room",
        caption: "Traditional tadelakt & marble hammam (illustrative)",
      },
      {
        src: "/images/exp-dining.jpg",
        alt: "Spiced North African courtyard table",
        caption: "Citrus orchard evening dining (illustrative)",
      },
    ],
    rateDisplay: "Rates & Eligibility On Request",
    seasonWindow: "Year-Round Oasis",
    bestMonths: "March to May & September to November",
    seasonalityNotes:
      "Spring orange-blossom air and autumn sunlight frame mild courtyard afternoons and snow-dusted Atlas horizons.",
    highlights: [
      "Walled courtyard riads with shaded plunge pools",
      "Traditional marble hammam & botanical oil treatments",
      "Gateway access to Marrakech medina crafts & Atlas foothills",
    ],
    activities: [
      {
        title: "High Atlas Foothills Private Excursion",
        category: "Mountain & Culture",
        description:
          "Scenic drive into Berber terraced valleys overlooking juniper ridges and stone villages.",
      },
      {
        title: "Medina Artisan Souk & Courtyard Tour",
        category: "Architecture & Craft",
        description:
          "Led walk through zellige tile makers, brass workshops, and historic riads.",
      },
      {
        title: "Citrus-Grove Hammam & Mint Ritual",
        category: "Wellness",
        description:
          "Restorative black-soap steam and ghassoul mineral clay wrap.",
      },
    ],
    nearbyHighlights: [
      "Jardin Majorelle & Yves Saint Laurent Museum",
      "Medina Artisan Souks & Ben Youssef Courtyard",
      "High Atlas Berber Valley Scenic Excursion",
    ],
    membershipAccessNote:
      "Riad unit configurations and holiday supplement periods follow member tier terms once official resort agreements are loaded in Phase 3.",
    suitesCount: 48,
    diningCount: 3,
    nearestAirport: "Marrakech Menara (RAK)",
  },
  {
    slug: "big-sur-headlands",
    name: "Fairmont Club Big Sur Headlands",
    location: "Big Sur Coast, California",
    country: "United States",
    region: "Americas",
    scope: "international",
    themes: ["honeymoon", "coastal", "alpine"],
    category: "Coastal Sanctuary",
    eyebrow: "BIG SUR · CALIFORNIA",
    tagline: "Redwood-framed cliffside villas facing the wild Pacific horizon.",
    description:
      "Cantilevered timber and stone architecture, private coastal trails through ancient redwoods, and farm-to-table dining above Pacific headlands.",
    editorialNote:
      "Weathered cypress and raw travertine anchor residences softly into dramatic coastal terrain.",
    image: "/images/residence-villa.jpg",
    gallery: [
      {
        src: "/images/residence-villa.jpg",
        alt: "Cliffside terrace suite overlooking ocean horizon",
        caption: "Pacific headland timber & stone terrace (illustrative)",
      },
      {
        src: "/images/hero-alps.jpg",
        alt: "Coastal mountain ridges emerging above ocean mist",
        caption: "Santa Lucia coastal ridge & redwoods (illustrative)",
      },
      {
        src: "/images/exp-dining.jpg",
        alt: "Organic Californian coastal harvest dinner",
        caption: "Regional Sonoma & central coast cellar dining (illustrative)",
      },
    ],
    rateDisplay: "Rates & Eligibility On Request",
    seasonWindow: "Apr – Nov · Coastal Season",
    bestMonths: "May to November",
    seasonalityNotes:
      "Late summer and autumn clear marine fog along the Big Sur cliffs, unveiling crisp Pacific horizons.",
    highlights: [
      "Cantilevered redwood suites overlooking Pacific coves",
      "Botanical coastal foraging & Central Coast cellar pairings",
      "Canopy wellness pavilion surrounded by old-growth forest",
    ],
    activities: [
      {
        title: "Old-Growth Redwood Canyon Walk",
        category: "Nature & Trails",
        description:
          "Guided morning exploration beneath towering coastal redwoods and fern gullies.",
      },
      {
        title: "Monterey Bay Marine Horizon Watch",
        category: "Wildlife & Coast",
        description:
          "Seasonal cliffside observation of migrating grey whales and coastal sea otters.",
      },
      {
        title: "Carmel Valley Vineyard Tasting",
        category: "Culinary",
        description:
          "Afternoon cellar visit celebrating organic pinot noir and cool-climate whites.",
      },
    ],
    nearbyHighlights: [
      "Pfeiffer Big Sur Ancient Redwood Trails",
      "Carmel-by-the-Sea Galleries & Valley Vineyards",
      "Bixby Creek Coastal Scenic Drive",
    ],
    membershipAccessNote:
      "Americas partner allocations, minimum stay nights, and seasonal rate adjustments apply according to approved Club rules.",
    suitesCount: 32,
    diningCount: 2,
    nearestAirport: "Monterey Regional (MRY) / San Francisco (SFO)",
  },
];
