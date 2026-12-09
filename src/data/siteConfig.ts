export interface NavSubLink {
  label: string;
  href: string;
  description?: string;
}

export interface NavColumn {
  heading: string;
  links: NavSubLink[];
}

export interface NavItem {
  id: string;
  label: string;
  href: string;
  columns?: NavColumn[];
  featured?: {
    eyebrow: string;
    title: string;
    description: string;
    image: string;
    href: string;
  };
}

export const SITE_BRAND = {
  // Temporary client demonstration brand; replace with finalized client brand assets in Phase 2.
  name: "AURELIA",
  legalName: "Aurelia Hotels, Resorts & Voyages",
  tagline: "Sanctuaries of quiet architecture, timeless hospitality, and bespoke journeys.",
  conciergeEmail: "concierge@client-hospitality-placeholder.com",
  conciergePhone: "+1 (800) 555-0194",
  headquartersPlaceholder: "Client Corporate Address — Pending Final Details",
  copyrightYear: 2026,
};

export const CURRENCIES = [
  { code: "USD", symbol: "$", label: "USD — US Dollar" },
  { code: "EUR", symbol: "€", label: "EUR — Euro" },
  { code: "GBP", symbol: "£", label: "GBP — British Pound" },
  { code: "CHF", symbol: "CHF", label: "CHF — Swiss Franc" },
  { code: "JPY", symbol: "¥", label: "JPY — Japanese Yen" },
] as const;

export const LANGUAGES = [
  { code: "EN", label: "English" },
  { code: "FR", label: "Français" },
  { code: "IT", label: "Italiano" },
  { code: "JP", label: "日本語" },
] as const;

export const PRIMARY_NAV: NavItem[] = [
  {
    id: "hotels",
    label: "Hotels & Resorts",
    href: "/destinations",
    columns: [
      {
        heading: "By Region",
        links: [
          { label: "Europe & Mediterranean", href: "/destinations?region=Europe", description: "Coastal cliffs, grand capitals & alpine peaks" },
          { label: "Asia-Pacific", href: "/destinations?region=Asia-Pacific", description: "Kyoto sanctuaries & Indian Ocean atolls" },
          { label: "Middle East & Africa", href: "/destinations?region=Middle+East+%26+Africa", description: "Savanna camps & historic riads" },
          { label: "The Americas", href: "/destinations?region=Americas", description: "Desert canyons, islands & metropolitan icons" },
        ],
      },
      {
        heading: "Flagship Properties",
        links: [
          { label: "Aurelia Ravello Cliffside", href: "/destinations/amalfi-ravello" },
          { label: "Aurelia Kyoto Higashiyama", href: "/destinations/kyoto-higashiyama" },
          { label: "Aurelia Paris Place Vendôme", href: "/destinations/paris-vendome" },
          { label: "Aurelia Noonu Atoll", href: "/destinations/maldives-noonu" },
          { label: "Aurelia St. Moritz Suvretta", href: "/destinations/st-moritz-suvretta" },
          { label: "View All Sanctuaries", href: "/destinations" },
        ],
      },
    ],
    featured: {
      eyebrow: "New Opening",
      title: "Aurelia Ravello Cliffside",
      description: "Terraced limestone suites suspended above the Tyrrhenian Sea, opening for the Mediterranean season.",
      image: "/images/dest-amalfi.jpg",
      href: "/destinations/amalfi-ravello",
    },
  },
  {
    id: "residences",
    label: "Private Residences",
    href: "/residences",
    columns: [
      {
        heading: "Residential Portfolio",
        links: [
          { label: "Villa & Chalet Rentals", href: "/residences#rentals", description: "Fully serviced private homes for extended stays" },
          { label: "Residential Ownership", href: "/residences#ownership", description: "Turnkey architectural estates with hotel privileges" },
          { label: "Island Sanctuary Estates", href: "/destinations/maldives-noonu", description: "Secluded beachfront compounds" },
        ],
      },
      {
        heading: "Owner Privileges",
        links: [
          { label: "Dedicated Estate Management", href: "/residences#management" },
          { label: "Private Chef & Sommelier", href: "/experiences" },
          { label: "Request a Private Dossier", href: "/stays" },
        ],
      },
    ],
    featured: {
      eyebrow: "Private Retreats",
      title: "Architecture in Solitude",
      description: "Multi-bedroom cliffside villas and alpine chalets curated for unhurried family gatherings.",
      image: "/images/residence-villa.jpg",
      href: "/residences",
    },
  },
  {
    id: "voyages",
    label: "Jet & Yachts",
    href: "/voyages",
    columns: [
      {
        heading: "Signature Voyages",
        links: [
          { label: "Aurelia Private Jet", href: "/voyages#private-jet", description: "Custom-configured global air itineraries" },
          { label: "Aurelia Yachts", href: "/voyages#yachts", description: "Intimate Mediterranean & Caribbean sailings" },
          { label: "2027 Departure Calendar", href: "/voyages#itineraries", description: "Reserve bespoke multi-stop journeys" },
        ],
      },
    ],
    featured: {
      eyebrow: "2027 Around-The-World",
      title: "Timeless Horizons by Air",
      description: "Twenty-one days across seven cultural capitals aboard our custom long-range aircraft.",
      image: "/images/voyage-jet.jpg",
      href: "/voyages",
    },
  },
  {
    id: "experiences",
    label: "Experiences",
    href: "/experiences",
    columns: [
      {
        heading: "Curated Pillars",
        links: [
          { label: "Culinary & Cellar Arts", href: "/experiences#culinary" },
          { label: "Thermal & Holistic Wellness", href: "/experiences#wellness" },
          { label: "Cultural Immersion", href: "/experiences#culture" },
          { label: "Seasonal Offers & Retreats", href: "/offers" },
        ],
      },
    ],
    featured: {
      eyebrow: "Holistic Rituals",
      title: "The Mineral Sanctuaries",
      description: "Architectural thermal baths and restorative longevity programmes tailored to the individual.",
      image: "/images/exp-wellness.jpg",
      href: "/experiences",
    },
  },
  {
    id: "offers",
    label: "Offers",
    href: "/offers",
  },
  {
    id: "journal",
    label: "Journal",
    href: "/journal",
  },
];

export const FOOTER_COLUMNS = [
  {
    title: "About",
    links: [
      { label: "Our Philosophy", href: "/journal" },
      { label: "New Openings", href: "/destinations" },
      { label: "Sustainability & Craft", href: "/journal/architecture-of-stillness" },
      { label: "Press Room (Placeholder)", href: "/journal" },
      { label: "Careers (Placeholder)", href: "/stays" },
    ],
  },
  {
    title: "Destinations & Stays",
    links: [
      { label: "Hotels & Resorts", href: "/destinations" },
      { label: "Private Residences", href: "/residences" },
      { label: "Seasonal Offers", href: "/offers" },
      { label: "Check Availability", href: "/stays" },
    ],
  },
  {
    title: "Voyages & Lifestyle",
    links: [
      { label: "Private Jet Journeys", href: "/voyages#private-jet" },
      { label: "Superyacht Voyages", href: "/voyages#yachts" },
      { label: "Culinary & Dining", href: "/experiences#culinary" },
      { label: "Wellness Sanctuaries", href: "/experiences#wellness" },
    ],
  },
  {
    title: "Client Services",
    links: [
      { label: "Bespoke Travel Desk", href: "/stays" },
      { label: "Modify Reservation", href: "/stays" },
      { label: "Travel Advisor Portal", href: "/stays" },
      { label: "Gift Experiences", href: "/offers" },
    ],
  },
];
