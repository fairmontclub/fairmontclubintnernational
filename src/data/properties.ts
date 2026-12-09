export type Region =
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
  imageAlt: string;
}

export interface Property {
  slug: string;
  name: string;
  location: string;
  country: string;
  region: Region;
  category: "Coastal Sanctuary" | "Urban Palace" | "Alpine Retreat" | "Island Atoll" | "Wilderness Camp";
  eyebrow: string;
  tagline: string;
  description: string;
  editorialNote: string;
  image: string;
  heroImage?: string;
  startingRateUsd: number;
  seasonWindow: string;
  isNewOpening?: boolean;
  openingSeason?: string;
  highlights: string[];
  suitesCount: number;
  diningCount: number;
  nearestAirport: string;
}

export const HERO_SLIDES: HeroSlide[] = [
  {
    id: "season-invitation",
    eyebrow: "MEDITERRANEAN · SEASON 2027",
    title: "Your Invitation To the Season",
    subtitle:
      "From terraced cliffs above the Amalfi Coast to secluded Mediterranean coves, our 2027 sanctuaries place you at the heart of the world's rarest horizons.",
    ctaLabel: "Discover More",
    ctaHref: "/destinations/amalfi-ravello",
    video: "/videos/hero-coast.mp4",
    image: "/images/hero-amalfi.jpg",
    imageAlt: "Crystal Mediterranean sea and rugged coastline at morning light",
  },
  {
    id: "yachts-horizon",
    eyebrow: "AURELIA YACHTS & PRIVATE AIR",
    title: "Voyages of Quiet Horizon",
    subtitle:
      "Ninety-five residential suites at sea and private long-range air journeys engineered around unhurried coastal access.",
    ctaLabel: "Explore Voyages",
    ctaHref: "/voyages",
    video: "/videos/hero-yacht.mp4",
    image: "/images/voyage-yacht.jpg",
    imageAlt: "Luxury yacht anchored in turquoise Aegean waters at golden hour",
  },
  {
    id: "kyoto-sanctuary",
    eyebrow: "SANCTUARIES & RESIDENCES",
    title: "Architecture Shaped by Stillness",
    subtitle:
      "Restored Kyoto cedar pavilions, cliffside estates, and private island villas designed to dissolve quietly into nature.",
    ctaLabel: "View Residences",
    ctaHref: "/residences",
    video: "/videos/design-architectural.mp4",
    image: "/images/hero-kyoto.jpg",
    imageAlt: "Serene architectural villa and infinity pool framed by Mediterranean foliage",
  },
  {
    id: "alpine-heights",
    eyebrow: "ENGADIN · ST. MORITZ, SWITZERLAND",
    title: "Elevated Above the Snowline",
    subtitle:
      "High-altitude stone and larch retreats with ski-in access, thermal baths, and crisp alpine composure year-round.",
    ctaLabel: "Explore Alpine Stays",
    ctaHref: "/destinations/st-moritz-suvretta",
    video: "/videos/hero-alps.mp4",
    image: "/images/hero-alps.jpg",
    imageAlt: "High alpine peaks and misty mountain ridges in morning light",
  },
];

export const PROPERTIES: Property[] = [
  {
    slug: "amalfi-ravello",
    name: "Aurelia Ravello Cliffside",
    location: "Ravello, Amalfi Coast",
    country: "Italy",
    region: "Europe",
    category: "Coastal Sanctuary",
    eyebrow: "AMALFI COAST · ITALY",
    tagline: "Limestone terraces suspended three hundred meters above the sea.",
    description:
      "Set within restored sixteenth-century monastic gardens, Aurelia Ravello pairs sun-bleached stone architecture with private boat coves and lemon-grove dining.",
    editorialNote:
      "Designed to disappear into the cliff face, every suite opens onto an unbroken expanse of horizon and sea air.",
    image: "/images/dest-amalfi.jpg",
    heroImage: "/images/hero-amalfi.jpg",
    startingRateUsd: 1650,
    seasonWindow: "May 14 – Oct 18, 2027",
    isNewOpening: true,
    openingSeason: "Opening May 2027",
    highlights: [
      "Private Riva tender transfers from Naples & Capri",
      "Clifftop saltwater infinity pool & subterranean thermal grotto",
      "Two-Michelin-key seasonal coastal kitchen",
    ],
    suitesCount: 54,
    diningCount: 3,
    nearestAirport: "Naples International (NAP) · 75 min",
  },
  {
    slug: "kyoto-higashiyama",
    name: "Aurelia Kyoto Higashiyama",
    location: "Higashiyama Ward, Kyoto",
    country: "Japan",
    region: "Asia-Pacific",
    category: "Urban Palace",
    eyebrow: "KYOTO · JAPAN",
    tagline: "An intimate cedar-and-stone enclave bordering a thousand-year-old temple grove.",
    description:
      "Hand-planed hinoki timber, tatami salons, and private mineral soaking tubs reflect centuries of Kyoto craftsmanship through a contemporary lens.",
    editorialNote:
      "Dawn walks through silent bamboo paths give way to private tea ceremonies in a restored Meiji-era pavilion.",
    image: "/images/dest-kyoto.jpg",
    heroImage: "/images/hero-kyoto.jpg",
    startingRateUsd: 1480,
    seasonWindow: "Year-Round Sanctuary",
    isNewOpening: true,
    openingSeason: "Now Welcoming Guests",
    highlights: [
      "Private geothermal hinoki onsen in every garden suite",
      "Eight-seat chef's counter celebrating Kyoto heirloom produce",
      "Curated access to private temple gardens after hours",
    ],
    suitesCount: 42,
    diningCount: 3,
    nearestAirport: "Kansai International (KIX) · 85 min",
  },
  {
    slug: "maldives-noonu",
    name: "Aurelia Noonu Atoll",
    location: "Noonu Atoll",
    country: "Maldives",
    region: "Asia-Pacific",
    category: "Island Atoll",
    eyebrow: "NOONU ATOLL · MALDIVES",
    tagline: "Overwater pavilions set across a private coral lagoon of rare clarity.",
    description:
      "Reached by private seaplane, each thatched teak residence sits above tranquil reefs with private lap pools, marine biologists on call, and open-air cinema decks.",
    editorialNote:
      "Uninterrupted horizon lines where architecture yields entirely to wind, tide, and starlight.",
    image: "/images/dest-maldives.jpg",
    startingRateUsd: 2450,
    seasonWindow: "Nov – Apr · Dry Monsoon",
    highlights: [
      "Overwater & beachfront villas starting at 320 square meters",
      "Resident marine conservationist & private yacht charters",
      "Open-flame reef dining beneath the southern sky",
    ],
    suitesCount: 36,
    diningCount: 4,
    nearestAirport: "Malé International (MLE) · 40 min Seaplane",
  },
  {
    slug: "paris-vendome",
    name: "Aurelia Paris Place Vendôme",
    location: "1st Arrondissement, Paris",
    country: "France",
    region: "Europe",
    category: "Urban Palace",
    eyebrow: "PARIS · FRANCE",
    tagline: "Haussmannian grace and quiet residential calm steps from the Tuileries.",
    description:
      "Housed inside an eighteenth-century limestone hôtel particulier, offering sunlit winter gardens, bespoke tailoring salons, and discreet Parisian hospitality.",
    editorialNote:
      "Tailored alabaster linens, herringbone oak, and courtyard silence offer rare composure in the heart of Paris.",
    image: "/images/dest-paris.jpg",
    startingRateUsd: 1890,
    seasonWindow: "Year-Round Flagship",
    highlights: [
      "Private courtyard Orangerie & historic wine cellar",
      "Bespoke apothecary & subterranean limestone lap pool",
      "Dedicated maison concierge for private gallery viewings",
    ],
    suitesCount: 68,
    diningCount: 4,
    nearestAirport: "Paris Charles de Gaulle (CDG) · 40 min",
  },
  {
    slug: "st-moritz-suvretta",
    name: "Aurelia St. Moritz Suvretta",
    location: "Engadin Valley, St. Moritz",
    country: "Switzerland",
    region: "Europe",
    category: "Alpine Retreat",
    eyebrow: "ST. MORITZ · SWITZERLAND",
    tagline: "High-altitude grandeur where winter light meets timber warmth.",
    description:
      "Direct piste access, an indoor-outdoor heated limestone pool overlooking snow-laden pines, and candlelit alpine dining in the upper Engadin.",
    editorialNote:
      "Crafted in local gneiss stone and Swiss larch, uniting century-old mountain poise with effortless modern comfort.",
    image: "/images/dest-stmoritz.jpg",
    heroImage: "/images/hero-alps.jpg",
    startingRateUsd: 1920,
    seasonWindow: "Dec 1 – Apr 10, 2027",
    isNewOpening: true,
    openingSeason: "Winter Season 2026–2027",
    highlights: [
      "Private ski concierge & bespoke mountain guiding",
      "Outdoor mineral thermal basin heated year-round",
      "Private chalets for families up to twelve guests",
    ],
    suitesCount: 60,
    diningCount: 3,
    nearestAirport: "Samedan Engadin (SMV) · 15 min",
  },
  {
    slug: "serengeti-plains",
    name: "Aurelia Serengeti Escarpment",
    location: "Central Serengeti",
    country: "Tanzania",
    region: "Middle East & Africa",
    category: "Wilderness Camp",
    eyebrow: "SERENGETI · TANZANIA",
    tagline: "Architectural canvas pavilions poised above the annual Great Migration.",
    description:
      "Elevated timber decks, outdoor copper soaking tubs, and private conservation drives led by master naturalists across untouched acacia savanna.",
    editorialNote:
      "Minimal environmental footprint paired with uncompromising warmth and uninterrupted stillness at dawn.",
    image: "/images/dest-serengeti.jpg",
    startingRateUsd: 2150,
    seasonWindow: "Jun – Oct · Migration Season",
    highlights: [
      "Private open-top Land Cruisers & dawn hot-air ballooning",
      "Zero-impact solar microgrid & local community conservation fund",
      "Elevated star-watching decks with telescope concierge",
    ],
    suitesCount: 18,
    diningCount: 2,
    nearestAirport: "Seronera Airstrip (SEU) · 25 min",
  },
  {
    slug: "marrakech-palmeraie",
    name: "Aurelia Marrakech Palmeraie",
    location: "Palmeraie Oasis, Marrakech",
    country: "Morocco",
    region: "Middle East & Africa",
    category: "Coastal Sanctuary",
    eyebrow: "MARRAKECH · MOROCCO",
    tagline: "Carved limestone arches and silent reflecting pools beneath Atlas views.",
    description:
      "Forty acres of fragrant citrus orchards, traditional tadelakt hammams, and secluded courtyard riads steeped in Moroccan artisanal heritage.",
    editorialNote:
      "Light moves across geometric courtyards from rose dawn to amber dusk in meditative cadence.",
    image: "/images/dest-marrakech.jpg",
    startingRateUsd: 1180,
    seasonWindow: "Year-Round Oasis",
    highlights: [
      "Private walled riads with heated courtyard plunge pools",
      "Authentic marble hammam & desert Atlas helicopter excursions",
      "Saffron & cedarwood culinary conservatory",
    ],
    suitesCount: 48,
    diningCount: 3,
    nearestAirport: "Marrakech Menara (RAK) · 20 min",
  },
  {
    slug: "big-sur-headlands",
    name: "Aurelia Big Sur Headlands",
    location: "Big Sur Coast, California",
    country: "United States",
    region: "Americas",
    category: "Coastal Sanctuary",
    eyebrow: "BIG SUR · CALIFORNIA",
    tagline: "Redwood-framed cliffside villas facing the wild Pacific horizon.",
    description:
      "Architectural cantilevered glass, private coastal trails through ancient redwoods, and Pacific farm-to-table tasting menus above the fog line.",
    editorialNote:
      "Weathered cypress and raw travertine anchor every residence softly into the dramatic California headland.",
    image: "/images/residence-villa.jpg",
    startingRateUsd: 1790,
    seasonWindow: "Apr – Nov · Coastal Season",
    highlights: [
      "Cantilevered redwood suites with private Pacific hot tubs",
      "Botanical coastal foraging & biodynamic wine cellar",
      "Private coastal wellness pavilion in the canopy",
    ],
    suitesCount: 32,
    diningCount: 2,
    nearestAirport: "Monterey Regional (MRY) · 45 min",
  },
];
