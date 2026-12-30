import { getUnsplashAsset } from "@/lib/unsplashMedia";

export interface CommitmentPillar {
  id: "hospitality" | "planning" | "cruises" | "customer-centric";
  title: string;
  description: string;
}

export const BRAND_COMMITMENT: {
  eyebrow: string;
  title: string;
  description: string;
  ctaLabel: string;
  ctaHref: string;
  image: string;
  fallbackImage?: string;
  imageAlt: string;
  pillars: CommitmentPillar[];
} = {
  eyebrow: "Excellence in Hospitality, Passion for Travel",
  title: "Fairmont Club International – A Commitment to Exceptional Holidays",
  description:
    "At Fairmont Club International, we believe that a perfect holiday is about more than just visiting a destination. It is about exceptional service, effortless travel, and meaningful experiences. Our commitment is to deliver thoughtfully planned holidays, combining premium hospitality, remarkable destinations, and personalised services to make every journey truly rewarding.",
  ctaLabel: "Plan Your Holiday",
  ctaHref: "/stays",
  image: getUnsplashAsset("commitment-estate").url,
  fallbackImage: getUnsplashAsset("commitment-estate").fallback,
  imageAlt: "Private cliffside luxury resort terrace overlooking tranquil azure waters",
  pillars: [
    {
      id: "hospitality",
      title: "Premium Hospitality",
      description:
        "Experience carefully selected luxury hotels and resorts that combine elegance, comfort, and exceptional hospitality.",
    },
    {
      id: "planning",
      title: "Seamless Holiday Planning",
      description:
        "Enjoy thoughtfully organised travel experiences designed around your comfort, convenience, and preferences.",
    },
    {
      id: "cruises",
      title: "Exclusive Cruise Experiences",
      description:
        "Explore spectacular destinations while discovering the elegance and excitement of ocean travel.",
    },
    {
      id: "customer-centric",
      title: "Customer-Centric Approach",
      description:
        "Your satisfaction is at the heart of everything we do, with a commitment to quality, transparency, and personalised assistance.",
    },
  ],
};

export const ABOUT_FAIRMONT = {
  eyebrow: "About Us",
  title: "About Fairmont Club International",
  unitLine: "(A Unit of Accor Club and Fivestar Alliance Private Limited)",
  paragraphs: [
    "Fairmont Club International, (A Unit of Accor Club and Fivestar Alliance Private Limited), is a luxury holiday planning and lifestyle hospitality company dedicated to creating exceptional travel experiences for individuals, couples, and families across the world.",
    "With a vision to redefine modern vacationing, we bring together the elegance of premium hotels, luxurious resorts, spectacular cruise experiences, and carefully curated domestic and international holidays. Our philosophy is built on the foundation of trust, transparency, reliability, and exceptional customer service.",
    "As a company operating in the leisure, travel, and hospitality sector, we aim to make luxury holidays more accessible through thoughtfully designed vacation programmes and personalised travel solutions. Whether it is a relaxing beachside escape, a breathtaking mountain retreat, an international adventure, or an unforgettable luxury cruise, we strive to make every journey seamless, comfortable, and extraordinary.",
    "At Fairmont Club International, we believe that our people are the foundation of our success. Our commitment to professionalism, teamwork, innovation, and customer satisfaction drives us to build lasting relationships with our valued members and guests.",
    "From destination selection and premium accommodation to personalised holiday planning and travel assistance, our approach is focused on delivering convenience, comfort, and peace of mind throughout your journey.",
    "Our ambition is to set new standards in leisure and lifestyle hospitality, where luxury meets affordability, and every holiday becomes a cherished memory.",
  ],
  differentiatorsHeading: "What Makes Us Different",
  differentiators: [
    "Premium hotels, luxury resorts and cruise experiences.",
    "Handpicked domestic and international holiday destinations.",
    "Luxury travel experiences with exceptional value.",
    "Seamless booking and personalised holiday planning.",
    "Comfortable, safe and memorable family vacations.",
    "Discover exquisite cuisines and diverse cultures.",
    "Dedicated customer service and travel assistance.",
    "Commitment to quality, transparency and customer satisfaction.",
  ],
  closingLine:
    "Fairmont Club International — Where Luxury Meets Leisure, and Every Journey Becomes a Lifetime Memory.",
  image: getUnsplashAsset("about-hero").url,
  fallbackImage: getUnsplashAsset("about-hero").fallback,
  imageAlt: "Lakeside heritage architecture reflecting golden twilight waters",
} as const;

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
  id: "ocean-cruises" | "yachts";
  label: string;
  eyebrow: string;
  title: string;
  subtitle: string;
  description: string;
  video?: string;
  image: string;
  highlights?: string[];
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
    image: getUnsplashAsset("exp-dining").url,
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
    image: getUnsplashAsset("exp-wellness").url,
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
    image: getUnsplashAsset("exp-culture").url,
    href: "/destinations/kyoto-higashiyama",
  },
];

export const VOYAGES: VoyageOption[] = [
  {
    id: "ocean-cruises",
    label: "Mediterranean & Fjord Cruises",
    eyebrow: "LUXURY OCEAN CRUISE LINERS",
    title: "Scenic Horizon Cruises & Sea Suites",
    subtitle: "Private ocean-balcony suites with gourmet dining & shore excursions.",
    description:
      "Sail past dramatic Norwegian fjords, azure Mediterranean bays, and historic coastal harbors aboard Fairmont Club curated cruise vessels featuring all-inclusive dining, spa decks, entertainment lounges, and guided port excursions.",
    video: "/videos/cruise-voyage.mp4",
    image: getUnsplashAsset("voyage-cruise-ship").url,
    highlights: [
      "Private ocean-view balcony & suite staterooms",
      "Multi-cuisine specialty restaurants & twilight deck lounges",
      "Curated shore excursions & priority port embarkation",
    ],
    stats: [
      { label: "Cabin Class", value: "Ocean Suite" },
      { label: "Sailings", value: "3 to 14 Nights" },
      { label: "Dining & Spa", value: "All-Inclusive" },
    ],
    featuredItinerary: {
      name: "Norwegian Fjords & Coastal Passage",
      dates: "Year-Round & Summer Sailings",
      route: "Bergen · Geiranger · Flåm · Copenhagen",
      rate: "Member & Guest Rates — On Request",
    },
  },
  {
    id: "yachts",
    label: "Arabian Gulf & Island Cruises",
    eyebrow: "INTIMATE COASTAL & ISLAND CRUISES",
    title: "Floating Suites Across Quiet Bays",
    subtitle: "Boutique residential cruise cabins built for island hopping.",
    description:
      "Explore Singapore islands, Arabian Gulf skylines, Aegean coves, and tropical Lakshadweep/Maldives waters with unhurried family pacing, water-sports decks, and dedicated hospitality.",
    video: "/videos/cruise-voyage.mp4",
    image: getUnsplashAsset("voyage-cruise-ship").url,
    highlights: [
      "Family & couple panoramic sea cabins",
      "Live evening entertainment, infinity deck pools & wellness",
      "Seamless airport-to-port transfer coordination",
    ],
    stats: [
      { label: "Suite Class", value: "All-Suite" },
      { label: "Service", value: "24/7 Crew" },
      { label: "Routes", value: "Asia · Gulf · Med" },
    ],
    featuredItinerary: {
      name: "Dubai · Muscat · Sir Bani Yas Island Cruise",
      dates: "October to April Seasonal Sailings",
      route: "Dubai · Khasab · Muscat · Abu Dhabi",
      rate: "Member & Guest Rates — On Request",
    },
  },
];

export const SEASONAL_OFFERS: OfferItem[] = [
  {
    id: "extended-stay",
    eyebrow: "EXTENDED STAY",
    title: "Extended Sanctuary Escape",
    property: "Selected Domestic & International Sanctuaries",
    description:
      "Tailored multi-night stay privileges and seasonal booking windows arranged in accordance with approved membership tier terms.",
    terms: "Terms, inclusions & validity pending client confirmation",
    image: getUnsplashAsset("res-suite-1").url,
    href: "/membership",
  },
  {
    id: "alpine-wellness",
    eyebrow: "RESTORATIVE RETREAT",
    title: "Alpine Thermal & Mountain Sanctuary",
    property: "Highland & Alpine Portfolio",
    description:
      "Curated wellness immersion, regional mountain guiding access, and seasonal culinary experiences arranged per confirmed itinerary.",
    terms: "Seasonal availability · Final inclusions pending client confirmation",
    image: getUnsplashAsset("res-villa-2").url,
    href: "/membership",
  },
  {
    id: "island-seclusion",
    eyebrow: "ISLAND SANCTUARY",
    title: "Coastal & Atoll Seasonal Privilege",
    property: "Selected Island & Coastal Retreats",
    description:
      "Bespoke seaside transfers and curated sunset maritime experiences prepared upon inquiry once seasonal calendars open.",
    terms: "Eligibility governed by membership tier & partner confirmation",
    image: getUnsplashAsset("res-suite-4").url,
    href: "/membership",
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
    date: "Editorial Issue (Sample)",
    author: "Fairmont Club Editorial Desk (Placeholder)",
    image: getUnsplashAsset("res-villa-1").url,
    body: [
      "True luxury in contemporary hospitality rarely announces itself through ornament. Instead, it resides in the weight of a cedar door, the acoustic hush of thick limestone walls, and the deliberate framing of morning light across a still basin of water.",
      "Across our curated coastal and mountain destinations, architectural harmony begins with a geological and botanical survey—ensuring every roofline follows natural ridge contours rather than competing with them.",
      "By valuing natural regional stone and historic craft traditions, sanctuaries feel unmistakably rooted in their coordinates.",
    ],
  },
  {
    slug: "kyoto-autumn-table",
    category: "GASTRONOMY",
    title: "Micro-Seasons at the Kyoto Table",
    excerpt:
      "Exploring seasonal culinary rhythms shaped by mountain foraging, regional harvests, and coastal tides.",
    readTime: "4 min read",
    date: "Culinary Dispatch (Sample)",
    author: "Fairmont Club Editorial Desk (Placeholder)",
    image: getUnsplashAsset("exp-dining").url,
    body: [
      "Japanese culinary tradition recognizes seventy-two micro-seasons across the calendar year—each marked by subtle shifts in mist, blossom, and river catch.",
      "Across Higashiyama and surrounding valleys, seasonal menus celebrate hyper-local harvests prepared in quiet dialogue with the time of year.",
    ],
  },
  {
    slug: "thermal-rituals-winter",
    category: "WELLNESS",
    title: "Stone, Steam & Cold Mountain Air",
    excerpt:
      "Why Nordic and Japanese bathing philosophies are converging inside high-altitude alpine mineral sanctuaries.",
    readTime: "5 min read",
    date: "Wellness Study (Sample)",
    author: "Fairmont Club Editorial Desk (Placeholder)",
    image: getUnsplashAsset("exp-wellness").url,
    body: [
      "Alternating immersion between mineral-rich thermal water and crisp mountain air engages the senses in a way few indoor treatments can replicate.",
      "Mountain mineral bathhouses pair natural gneiss stone with open-air plunge terraces overlooking quiet pine forests.",
    ],
  },
  {
    slug: "conservation-serengeti",
    category: "CONSERVATION",
    title: "Silent Footprints Across the Serengeti Escarpment",
    excerpt:
      "Considering low-impact wilderness retreats shaped around seasonal wildlife corridors and environmental stewardship.",
    readTime: "5 min read",
    date: "Field Notes (Sample)",
    author: "Fairmont Club Editorial Desk (Placeholder)",
    image: "/images/dest-serengeti.jpg",
    body: [
      "Travelling beside the Great Migration carries a responsibility toward light-touch design and preservation of natural open landscapes.",
      "Low-impact camps rely on elevated timber construction and seasonal water management to protect local ecosystems.",
    ],
  },
];
