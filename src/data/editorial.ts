export interface ExperienceItem {
  id: string;
  pillar: "Culinary" | "Wellness" | "Culture" | "Expedition";
  eyebrow: string;
  title: string;
  location: string;
  summary: string;
  image: string;
  href: string;
}

export interface VoyageOption {
  id: "private-jet" | "yachts";
  label: string;
  eyebrow: string;
  title: string;
  subtitle: string;
  description: string;
  image: string;
  stats: { label: string; value: string }[];
  featuredItinerary: {
    name: string;
    dates: string;
    route: string;
    rate: string;
  };
}

export interface OfferItem {
  id: string;
  eyebrow: string;
  title: string;
  property: string;
  description: string;
  terms: string;
  image: string;
  href: string;
}

export interface JournalArticle {
  slug: string;
  category: string;
  title: string;
  excerpt: string;
  readTime: string;
  date: string;
  author: string;
  image: string;
  body: string[];
}

export const EXPERIENCES: ExperienceItem[] = [
  {
    id: "coastal-gastronomy",
    pillar: "Culinary",
    eyebrow: "CULINARY & CELLAR",
    title: "Candlelit Harvests Above the Harbor",
    location: "Amalfi Coast · Paris · Kyoto",
    summary:
      "Intimate chef-led tasting menus rooted in heirloom provenance, coastal fisheries, and rare grower champagnes.",
    image: "/images/exp-dining.jpg",
    href: "/experiences#culinary",
  },
  {
    id: "thermal-sanctuaries",
    pillar: "Wellness",
    eyebrow: "THERMAL & LONGEVITY",
    title: "Monolithic Stone Baths & Silence",
    location: "St. Moritz · Kyoto · Marrakech",
    summary:
      "Geothermal mineral circuits, breathwork mastery, and unhurried restorative rituals shaped by natural stone and light.",
    image: "/images/exp-wellness.jpg",
    href: "/experiences#wellness",
  },
  {
    id: "savanna-dawn",
    pillar: "Expedition",
    eyebrow: "PRIVATE EXPEDITIONS",
    title: "Dawn Over the Acacia Plains",
    location: "Serengeti · Tanzania",
    summary:
      "Conservation-first safaris led by veteran trackers, followed by starlit bush dinners far from established routes.",
    image: "/images/dest-serengeti.jpg",
    href: "/destinations/serengeti-plains",
  },
  {
    id: "tea-rituals",
    pillar: "Culture",
    eyebrow: "CULTURAL ACCESS",
    title: "After-Hours Temple Gardens",
    location: "Higashiyama · Kyoto",
    summary:
      "Private curator walks through heritage gardens, ceramicists' kilns, and quiet architectural landmarks.",
    image: "/images/dest-kyoto.jpg",
    href: "/destinations/kyoto-higashiyama",
  },
];

export const VOYAGES: VoyageOption[] = [
  {
    id: "private-jet",
    label: "Aurelia Private Jet",
    eyebrow: "AROUND-THE-WORLD AIR EXPEDITIONS",
    title: "Timeless Horizons by Private Air",
    subtitle: "Forty-eight hand-stitched seats. One dedicated journey crew.",
    description:
      "Step directly from tarmac to sanctuary aboard our custom-configured long-range aircraft. Every departure includes an onboard expedition physician, culinary director, and seamless private ground logistics across continents.",
    image: "/images/voyage-jet.jpg",
    stats: [
      { label: "Cabin Capacity", value: "48 Guests" },
      { label: "Destinations", value: "7 Sanctuaries" },
      { label: "Duration", value: "21 Nights" },
    ],
    featuredItinerary: {
      name: "Grand Cultural Odyssey: Kyoto to Marrakech",
      dates: "October 12 – November 2, 2027",
      route: "Kyoto · Samarkand · Istanbul · Ravello · Marrakech",
      rate: "From $185,000 per guest (double occupancy)",
    },
  },
  {
    id: "yachts",
    label: "Aurelia Yachts",
    eyebrow: "INTIMATE OCEAN VOYAGES",
    title: "Floating Suites Across Quiet Bays",
    subtitle: "Ninety-five residential suites designed for coastal access.",
    description:
      "Purpose-built to anchor in secluded Mediterranean coves and Caribbean cays unreachable by large vessels, offering a generous beach club marina, open-air sea lounges, and zero-rush coastal pacing.",
    image: "/images/voyage-yacht.jpg",
    stats: [
      { label: "All-Suite Vessels", value: "95 Suites" },
      { label: "Guest-to-Crew", value: "1 : 1.2" },
      { label: "Sailings", value: "7 – 14 Nights" },
    ],
    featuredItinerary: {
      name: "Aegean & Tyrrhenian Passage",
      dates: "June 14 – June 24, 2027",
      route: "Hydra · Milos · Taormina · Amalfi · Capri",
      rate: "From $24,800 per suite",
    },
  },
];

export const SEASONAL_OFFERS: OfferItem[] = [
  {
    id: "fourth-night",
    eyebrow: "EXTENDED STAY",
    title: "Stay Longer — Fourth Night Complimentary",
    property: "Selected European & Coastal Sanctuaries",
    description:
      "Reserve three consecutive nights in any suite or villa and enjoy a complimentary fourth night with daily breakfast for two.",
    terms: "Valid on stays through November 2027 · Subject to seasonal availability",
    image: "/images/dest-amalfi.jpg",
    href: "/offers#fourth-night",
  },
  {
    id: "alpine-wellness",
    eyebrow: "RESTORATIVE RETREAT",
    title: "Alpine Thermal & Ski Sanctuary",
    property: "Aurelia St. Moritz Suvretta",
    description:
      "Includes private mountain guiding, daily hydrotherapy suite access, and an intimate fireside tasting dinner.",
    terms: "Minimum 4 nights · Winter & Spring alpine seasons",
    image: "/images/dest-stmoritz.jpg",
    href: "/offers#alpine-wellness",
  },
  {
    id: "island-seclusion",
    eyebrow: "PRIVATE ISLAND",
    title: "Seaplane & Overwater Privilege",
    property: "Aurelia Noonu Atoll, Maldives",
    description:
      "Complimentary round-trip private seaplane transfers and a twilight reef cruise when reserving five nights or more.",
    terms: "Available on Water Pool Villas & Multi-Bedroom Estates",
    image: "/images/dest-maldives.jpg",
    href: "/offers#island-seclusion",
  },
];

export const JOURNAL_ARTICLES: JournalArticle[] = [
  {
    slug: "architecture-of-stillness",
    category: "ARCHITECTURE & DESIGN",
    title: "The Architecture of Stillness: Building with Local Limestone & Light",
    excerpt:
      "How quiet materials, hand-dressed stone, and restrained proportions create sanctuaries that age gracefully with their landscape.",
    readTime: "6 min read",
    date: "Autumn / Winter Issue",
    author: "Elena Rostova, Architectural Correspondent",
    image: "/images/residence-villa.jpg",
    body: [
      "True luxury in contemporary hospitality rarely announces itself through ornament. Instead, it resides in the weight of a cedar door, the acoustic hush of thick limestone walls, and the deliberate framing of morning light across a still basin of water.",
      "Across our newest coastal and mountain sanctuaries, our collaborating architects begin every commission with a geological and botanical survey—ensuring every roofline follows natural ridge contours rather than competing with them.",
      "By sourcing stone from historic regional quarries and partnering with multi-generational craft workshops in Kyoto, Ravello, and the Engadin Valley, each building belongs unmistakably to its coordinates.",
    ],
  },
  {
    slug: "kyoto-autumn-table",
    category: "GASTRONOMY",
    title: "Micro-Seasons at the Kyoto Counter",
    excerpt:
      "Inside an eight-seat dining room where menus shift every seventy-two hours alongside mountain foraging and coastal tides.",
    readTime: "4 min read",
    date: "Culinary Dispatch",
    author: "Kenji Takahashi",
    image: "/images/exp-dining.jpg",
    body: [
      "Japanese culinary tradition recognizes seventy-two micro-seasons across the calendar year—each marked by subtle shifts in mist, blossom, and river catch.",
      "In Higashiyama, our culinary atelier works directly with three family-tended farms in Ohara, allowing dinner service to reflect harvests gathered less than four hours earlier.",
    ],
  },
  {
    slug: "thermal-rituals-winter",
    category: "WELLNESS",
    title: "Stone, Steam & Cold Mountain Air",
    excerpt:
      "Why Nordic and Japanese bathing philosophies are converging inside high-altitude alpine mineral sanctuaries.",
    readTime: "5 min read",
    date: "Wellness Study",
    author: "Dr. Clara Lindqvist",
    image: "/images/exp-wellness.jpg",
    body: [
      "Alternating immersion between mineral-rich thermal water and crisp mountain air engages the nervous system in a way no indoor treatment room can replicate.",
      "Our thermal chambers in St. Moritz pair raw gneiss stone with silent open-air plunge terraces overlooking snow-covered larch forests.",
    ],
  },
  {
    slug: "conservation-serengeti",
    category: "CONSERVATION",
    title: "Silent Footprints Across the Serengeti Escarpment",
    excerpt:
      "Designing an eighteen-pavilion wilderness camp powered entirely by solar microgrids and seasonal rainwater harvesting.",
    readTime: "5 min read",
    date: "Field Notes",
    author: "Samuel Okafor",
    image: "/images/dest-serengeti.jpg",
    body: [
      "To build beside the Great Migration carries an obligation of invisibility. Every timber deck in our Serengeti sanctuary rests on reversible stone piers rather than poured concrete.",
      "Guest stays directly fund anti-poaching ranger patrols and wildlife corridor preservation across 45,000 hectares of eastern savanna.",
    ],
  },
];
