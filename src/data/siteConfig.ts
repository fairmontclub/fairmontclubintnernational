import {
  DOMESTIC_CITY_COUNT,
  DOMESTIC_HOTEL_COUNT,
  INTL_COUNTRY_COUNT,
  INTL_HOTEL_COUNT,
  TOTAL_CATALOG_COUNT,
} from "./destinationsCatalog";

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

export interface PlannedRouteSpec {
  path: string;
  label: string;
  phase: 2 | 3 | 4 | 5 | 6 | 7 | 8;
  category: "core" | "destinations" | "services" | "explore" | "transactional" | "member" | "legal";
}

export const SITE_BRAND = {
  name: "FAIRMONT CLUB",
  subtitle: "INTERNATIONAL",
  fullName: "Fairmont Club International",
  legalName: "Fairmont Club International (A Unit of Accor Club and Fivestar Alliance Private Limited)",
  tagline:
    "Curated global holidays, private club privileges, resort arrangements, and bespoke voyages.",
  // Official registered office & corporate contact configuration.
  conciergeEmail: "sales@fairmontclub.com",
  conciergePhone: "Client Helpline — Pending Confirmation",
  registeredOffice:
    "LG01, Lower Ground Floor, Triangles Business Park, Plot No. D-233, Sector-63, Noida, Gautam Buddh Nagar, UP-201301",
  headquartersPlaceholder:
    "LG01, Lower Ground Floor, Triangles Business Park, Plot No. D-233, Sector-63, Noida, Gautam Buddh Nagar, UP-201301",
  copyrightYear: 2026,
};

export const CURRENCIES = [
  { code: "INR", symbol: "₹", label: "INR — Indian Rupee" },
  { code: "EUR", symbol: "€", label: "EUR — Euro" },
  { code: "GBP", symbol: "£", label: "GBP — British Pound" },
  { code: "AED", symbol: "AED", label: "AED — UAE Dirham" },
] as const;

export const LANGUAGES = [
  { code: "EN", label: "English" },
  { code: "FR", label: "Français" },
  { code: "IT", label: "Italiano" },
  { code: "HI", label: "हिन्दी" },
] as const;

export const PRIMARY_NAV: NavItem[] = [
  {
    id: "destinations",
    label: "Destinations",
    href: "/destinations",
    columns: [
      {
        heading: "Browse By Scope",
        links: [
          {
            label: `India / Domestic (${DOMESTIC_HOTEL_COUNT} Hotels · ${DOMESTIC_CITY_COUNT} Cities)`,
            href: "/india",
            description: `Explore all ${DOMESTIC_HOTEL_COUNT} partner hotels & resorts across ${DOMESTIC_CITY_COUNT} Indian cities`,
          },
          {
            label: `International (${INTL_HOTEL_COUNT} Hotels · ${INTL_COUNTRY_COUNT} Countries)`,
            href: "/international",
            description: "Explore global resorts across Asia, Europe, America, Africa, Oceania & Middle East",
          },
          { label: "All Destinations Hub", href: "/destinations" },
        ],
      },
      {
        heading: "Popular Cities & Gateways",
        links: [
          { label: "Ahmedabad & Gujarat", href: "/india?city[]=Ahmedabad" },
          { label: "Goa & Coastal Retreats", href: "/india?city[]=Goa" },
          { label: "Jaipur & Udaipur, Rajasthan", href: "/india?city[]=Jaipur&city[]=Udaipur" },
          { label: "Bali, Dubai & Thailand", href: "/international?continent=Asia" },
          { label: "Paris, London & Amsterdam", href: "/international?continent=Europe" },
        ],
      },
    ],
    featured: {
      eyebrow: "Complete Portfolio",
      title: `${TOTAL_CATALOG_COUNT} Partner Hotels Worldwide`,
      description: "Browse every domestic city and international resort with dedicated property detail pages.",
      image: "/images/destinations/india-hero.jpg",
      href: "/india",
    },
  },
  {
    id: "residences",
    label: "Resorts & Properties",
    href: "/residences",
    columns: [
      {
        heading: "Property Arrangements",
        links: [
          { label: "Villas & Resort Stays", href: "/residences#rentals", description: "Serviced resort suites & private villas" },
          { label: "Club Estate Privileges", href: "/residences#ownership", description: "Long-term architectural retreats" },
          { label: "Island Sanctuary Estates", href: "/destinations/maldives-noonu", description: "Overwater & beachfront villas" },
        ],
      },
      {
        heading: "Member Services",
        links: [
          { label: "Curated Experiences", href: "/experiences" },
          { label: "Check Suite Availability", href: "/stays" },
        ],
      },
    ],
    featured: {
      eyebrow: "Private Retreats",
      title: "Architecture in Solitude",
      description: "Multi-bedroom coastal villas and alpine chalets arranged for family holidays.",
      image: "/images/residence-villa.jpg",
      href: "/residences",
    },
  },
  {
    id: "voyages",
    label: "Cruises & Voyages",
    href: "/voyages",
    columns: [
      {
        heading: "Air & Sea Journeys",
        links: [
          { label: "Private Air Journeys", href: "/voyages#private-jet", description: "Bespoke multi-destination air itineraries" },
          { label: "Cruise & Yacht Holidays", href: "/voyages#yachts", description: "Mediterranean & Caribbean sailings" },
          { label: "Request Voyage Dossier", href: "/stays" },
        ],
      },
    ],
    featured: {
      eyebrow: "Signature Sailings",
      title: "Horizons by Air & Sea",
      description: "Multi-destination voyages curated with dedicated concierge coordination.",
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
          { label: "Culinary & Dining", href: "/experiences#culinary" },
          { label: "Wellness Sanctuaries", href: "/experiences#wellness" },
          { label: "Safari & Wildlife Expeditions", href: "/safari" },
          { label: "Holiday Membership Privileges", href: "/membership" },
        ],
      },
    ],
    featured: {
      eyebrow: "Holistic Rituals",
      title: "The Mineral Sanctuaries",
      description: "Architectural thermal baths and restorative retreats tailored to the season.",
      image: "/images/exp-wellness.jpg",
      href: "/experiences",
    },
  },
  {
    id: "safari",
    label: "Wildlife Safari",
    href: "/safari",
    columns: [
      {
        heading: "Safari Collections",
        links: [
          { label: "Explore Wildlife Safari", href: "/safari", description: "India tiger reserves & African savannah lodges" },
          { label: "Meet the Residents", href: "/safari#wildlife", description: "Lion, Bengal tiger, elephant, giraffe & zebra" },
          { label: "Safari Lodges & Camps", href: "/safari#rooms", description: "25 handpicked properties across Kenya, Tanzania, India & Southern Africa" },
        ],
      },
      {
        heading: "Signature Experiences",
        links: [
          { label: "Follow the Great Migration", href: "/safari#migration" },
          { label: "A Day in the Wild", href: "/safari#day" },
          { label: "Night Safari Torchlight", href: "/safari#night" },
        ],
      },
    ],
    featured: {
      eyebrow: "Exclusively Curated",
      title: "Wildlife Safari Holidays",
      description: "Private game drives, bush breakfasts, and luxury tented suites across India and Africa.",
      image: "/safari/images/animals/safari1.webp",
      href: "/safari",
    },
  },
  {
    id: "membership",
    label: "Membership",
    href: "/membership",
  },
  {
    id: "partner-associates",
    label: "Partner Associates",
    href: "/#partner-associates",
  },
  {
    id: "airline-partners",
    label: "Airline Partners",
    href: "/#airline-partners",
  },
  {
    id: "about",
    label: "About Us",
    href: "/about",
  },
];

export const FOOTER_COLUMNS = [
  {
    title: "Fairmont Club",
    links: [
      { label: "About Us", href: "/about" },
      { label: "Partner Associates", href: "/#partner-associates" },
      { label: "Membership Plans", href: "/membership" },
      { label: "Check Availability", href: "/stays" },
    ],
  },
  {
    title: "Destinations & Stays",
    links: [
      { label: `India / Domestic (${DOMESTIC_CITY_COUNT} Cities)`, href: "/india" },
      { label: `International (${INTL_COUNTRY_COUNT} Countries)`, href: "/international" },
      { label: "All Destinations Hub", href: "/destinations" },
      { label: "Resorts & Properties", href: "/residences" },
    ],
  },
  {
    title: "Voyages & Lifestyle",
    links: [
      { label: "Private Air Journeys", href: "/voyages#private-jet" },
      { label: "Cruise Holidays", href: "/voyages#yachts" },
      { label: "Wildlife Safari", href: "/safari" },
      { label: "Culinary & Dining", href: "/experiences#culinary" },
      { label: "Wellness Sanctuaries", href: "/experiences#wellness" },
    ],
  },
  {
    title: "Client Services",
    links: [
      { label: "Holiday Membership", href: "/membership" },
      { label: "Member Portal & Login", href: "/member/login" },
      { label: "Staff & CRM Login", href: "/admin-login" },
      { label: "Bespoke Travel Desk", href: "/stays" },
      { label: "Explore Portfolio", href: "/destinations" },
    ],
  },
];

// Roadmap target registry for Phases 3-8 (used by architecture specs and future nav rollouts).
export const PLANNED_ROUTES: PlannedRouteSpec[] = [
  { path: "/services/hotels", label: "Hotels & Property Arrangements", phase: 3, category: "services" },
  { path: "/about", label: "About Us", phase: 4, category: "core" },
  { path: "/contact", label: "Contact Us", phase: 4, category: "core" },
  { path: "/services", label: "Services", phase: 4, category: "services" },
  { path: "/services/airlines", label: "Airline Arrangements", phase: 4, category: "services" },
  { path: "/services/cruises", label: "Cruise Holidays", phase: 4, category: "services" },
  { path: "/services/packages", label: "Family, Honeymoon & Safari Packages", phase: 4, category: "services" },
  { path: "/membership", label: "Holiday & VIP Membership", phase: 4, category: "core" },
  { path: "/reviews", label: "Member Reviews & Video Feedback", phase: 4, category: "explore" },
  { path: "/entertainment", label: "Entertainment", phase: 4, category: "explore" },
  { path: "/gallery", label: "Gallery", phase: 4, category: "explore" },
  { path: "/press", label: "Media & Press", phase: 4, category: "explore" },
  { path: "/faq", label: "FAQs", phase: 4, category: "legal" },
  { path: "/legal/privacy-policy", label: "Privacy Policy", phase: 4, category: "legal" },
  { path: "/legal/terms-and-conditions", label: "Terms & Conditions", phase: 4, category: "legal" },
  { path: "/legal/refund-policy", label: "Refund Policy", phase: 4, category: "legal" },
  { path: "/vouchers", label: "Voucher Lookup & Redemption", phase: 6, category: "transactional" },
  { path: "/pay-now", label: "Pay Now", phase: 6, category: "transactional" },
  { path: "/member/login", label: "Member Login", phase: 7, category: "member" },
  { path: "/member/portal", label: "Member Portal", phase: 7, category: "member" },
];
