import { getUnsplashAsset } from "@/lib/unsplashMedia";

export interface MembershipRoomType {
  id: string;
  badge: string;
  name: string;
  description: string;
  image: string;
}

export interface MembershipBenefitCard {
  id: string;
  title: string;
  description: string;
  icon: "hotel" | "savings" | "family" | "calendar" | "crown" | "headset" | "compass" | "sparkles" | "users" | "award";
}

export interface SeasonAvailabilityRow {
  criterion: string;
  highPeak: boolean;
  peak: boolean;
  mid: boolean;
  off: boolean;
}

export interface PackagePriceRow {
  tierLabel: string;
  highPeak: string;
  peak: string;
  mid: string;
  off: string;
}

export interface MembershipStep {
  number: string;
  title: string;
  description: string;
}

export interface MembershipDestinationCategory {
  id: string;
  title: string;
  places: string;
  href: string;
  icon: "beach" | "mountain" | "wildlife" | "heritage" | "globe";
}

export interface MembershipFaqItem {
  id: string;
  question: string;
  answer: string;
}

export const MEMBERSHIP_BANNER = {
  subtitle: "Membership Plans",
  heading: "T1 & T2 Categories Available",
  ctaLabel: "SEE DETAILS",
  ctaHref: "/membership",
  scriptLine1: "Let's Discover",
  scriptLine2: "The Whole World !",
  image: getUnsplashAsset("membership-banner").url,
  fallbackImage: getUnsplashAsset("membership-banner").fallback,
  video: "/videos/hero-resort-garden.mp4",
};

export const MEMBERSHIP_HERO = {
  breadcrumbCurrent: "Membership",
  pill: "Membership",
  script: "Exclusive Privileges",
  title: "Fairmont Club International Holiday Membership Plans",
  description:
    "Affordable holiday membership plans for luxury vacations across India and international destinations. Unlock a lifetime of curated holidays with flexible, inflation-conscious vacation credits that grant exclusive access to premier resorts worldwide, backed by 24/7 personalised concierge support.",
  chips: ["Priority Booking", "Exclusive Upgrades", "500+ Destinations"],
  image: getUnsplashAsset("membership-hero").url,
  fallbackImage: getUnsplashAsset("membership-hero").fallback,
};

export const MEMBERSHIP_WELCOME = {
  script: "Welcome",
  title: "Affordable Holiday Membership Plans for Luxury Vacations Across India & International Destinations",
  paragraphs: [
    "Imagine enjoying premium holidays every year without worrying about expensive hotel bookings, peak-season price hikes, or searching endlessly for the perfect accommodation.",
    "With Fairmont Club International (A Unit of Accor Club and Fivestar Alliance Private Limited), your dream vacations become a reality through thoughtfully designed holiday membership plans offering luxury stays, flexible travel options, exclusive member privileges, and exceptional long-term value.",
  ],
  highlightsHeading: "Trusted by Thousands of Happy Travellers",
  highlights: [
    "Premium Leisure & Lifestyle Expertise",
    "500+ Holiday Destinations",
    "Premium Resorts & Partner Hotels",
    "Dedicated Holiday Experts",
    "Flexible Membership Plans",
    "Family-Friendly Travel Experiences",
  ],
  ctaHeadline: "Start Your Journey Today",
  ctaLabel: "Apply for a Holiday Membership",
};

export const WHY_CHOOSE_FEATURES: MembershipBenefitCard[] = [
  {
    id: "destinations",
    title: "Premium Holiday Destinations",
    description:
      "Discover an extensive collection of destinations across India and international locations — from peaceful hill stations and pristine beaches to vibrant cities, heritage cities, wildlife retreats, and luxury resorts.",
    icon: "compass",
  },
  {
    id: "affordable",
    title: "Affordable Holiday Membership Plans",
    description:
      "Luxury travel shouldn't be reserved for a few. Our membership plans are designed for couples, families, professionals, and frequent travellers seeking exceptional holidays without rising room rates.",
    icon: "savings",
  },
  {
    id: "families",
    title: "Luxury Travel Membership Designed for Families",
    description:
      "Family holidays create memories that last forever. Enjoy spacious accommodations, refined hospitality, family-friendly destinations, and personalised travel support on every getaway.",
    icon: "family",
  },
  {
    id: "flexible",
    title: "Flexible Holiday Planning",
    description:
      "No two travellers are alike. Whether you prefer spontaneous weekend escapes or annual holidays planned well in advance, flexible scheduling adapts around your calendar.",
    icon: "calendar",
  },
  {
    id: "experts",
    title: "Dedicated Holiday Experts",
    description:
      "Our experienced travel advisors assist members with destination selection, curated itineraries, resort reservations, and end-to-end travel guidance.",
    icon: "headset",
  },
];

export const STANDS_APART_CARD = {
  title: "Why Fairmont Club International Stands Apart",
  description:
    "Unlike ordinary booking portals that only reserve hotel rooms transaction by transaction, Fairmont Club International builds lasting relationships — helping every member enjoy finer stays, richer experiences, and greater value year after year.",
};

export const MEMBER_PERKS_CARDS: MembershipBenefitCard[] = [
  {
    id: "access",
    title: "Access Premium Hotels & Resorts",
    description:
      "Enjoy curated stays at carefully vetted hotels and resorts across India and coveted international destinations.",
    icon: "hotel",
  },
  {
    id: "save",
    title: "Save on Future Holidays",
    description:
      "Shield your holiday budget from rising year-on-year accommodation rates while locking in consistent long-term value.",
    icon: "savings",
  },
  {
    id: "family-exp",
    title: "Family-Friendly Experiences",
    description:
      "Properties and destinations thoughtfully matched to couples, families with children, and multi-generational travellers.",
    icon: "users",
  },
  {
    id: "flex-opts",
    title: "Flexible Travel Options",
    description:
      "Select dates and destinations tailored to your schedule with multiple seasonal categories to match how you travel.",
    icon: "calendar",
  },
  {
    id: "privileges",
    title: "Exclusive Member Privileges",
    description:
      "Receive seasonal offers, preferred room upgrades, curated resort experiences, and member-only hospitality benefits.",
    icon: "crown",
  },
  {
    id: "support",
    title: "Dedicated Customer Support",
    description:
      "Responsive member concierge specialists guide your reservations and travel logistics smoothly from enquiry to check-in.",
    icon: "headset",
  },
];

export const MEMBER_EXCLUSIVE_NARRATIVE = {
  script: "Member Exclusive",
  title: "Holiday Membership Benefits of Fairmont Club International",
  statNum: "500+",
  statLabel: "DESTINATIONS",
  paragraphs: [
    "As a valued member of Fairmont Club International, you unlock a world of exclusive benefits designed to elevate every holiday experience. Enjoy priority booking and early access to sought-after resorts across India and worldwide.",
    "Our dedicated holiday concierge team guides you with personalised recommendations, seamless reservation support, and tailored itinerary planning — whether you seek a coastal retreat, family vacation, or mountain escape.",
    "Members also enjoy curated member privileges, complimentary room upgrades where available, and attentive hospitality designed for exceptional comfort and lasting memories.",
  ],
  imageMain: getUnsplashAsset("membership-narrative-1").url,
  imageSecondary: getUnsplashAsset("membership-narrative-2").url,
};

export const SPACIOUS_ROOMS: MembershipRoomType[] = [
  {
    id: "deluxe",
    badge: "STANDARD",
    name: "Deluxe Room",
    description:
      "Elegantly appointed room with refined amenities crafted for a comfortable two-person escape.",
    image: getUnsplashAsset("membership-room-deluxe").url,
  },
  {
    id: "double-deluxe",
    badge: "POPULAR",
    name: "Double Deluxe Room",
    description:
      "Generously proportioned dual-area accommodation with elevated interiors and enhanced space for families.",
    image: getUnsplashAsset("membership-room-double").url,
  },
  {
    id: "standard",
    badge: "VALUE",
    name: "Standard Room",
    description:
      "Warm, thoughtfully equipped room offering every essential for a restful and memorable stay.",
    image: getUnsplashAsset("membership-room-standard").url,
  },
  {
    id: "suite",
    badge: "LUXURY",
    name: "Suite Room",
    description:
      "Our flagship residence tier — expansive living areas, signature furnishings, and elevated personalised service.",
    image: getUnsplashAsset("membership-room-suite").url,
  },
];

export const ADDITIONAL_FEATURES: string[] = [
  "30 Years of luxurious holiday packages accessible",
  "6 Nights / 7 Days at 500+ destinations worldwide",
  "Wide range of diverse activities",
  "Rs 10k+ discounts on international flights",
  "Complimentary movie tickets, flight assistance & holiday vouchers",
  "Hassle-free concierge at no extra cost",
  "Luscious cuisines at partner resorts",
];

export const ADDITIONAL_FEATURES_IMAGES = {
  top: getUnsplashAsset("membership-extra-top").url,
  bottom: getUnsplashAsset("membership-extra-bottom").url,
  deco: getUnsplashAsset("membership-extra-deco").url,
  badgeIcon: "/images/membership/10.png",
};

export const ROOM_CATEGORIES_SEASONS = [
  {
    id: "t1",
    name: "T1 Standard Room",
    description:
      "This room type is equivalent to 1 room and can accommodate 2 adults and 2 kids below 6 years.",
    capacity: "2 Adults + 2 Kids (below 6)",
    image: getUnsplashAsset("membership-cat-t1").url,
  },
  {
    id: "t2",
    name: "Double Deluxe Room",
    description:
      "This room type is significantly larger — equivalent to 2 rooms and can accommodate 4 adults and 2 kids below 6 years.",
    capacity: "4 Adults + 2 Kids (below 6)",
    image: getUnsplashAsset("membership-cat-t2").url,
  },
];

export const SEASON_LEGENDS = [
  { key: "hp", label: "High-Peak — Full Year" },
  { key: "pk", label: "Peak" },
  { key: "md", label: "Mid Season" },
  { key: "of", label: "Off Season" },
] as const;

export const SEASON_MATRIX_ROWS: SeasonAvailabilityRow[] = [
  { criterion: "When the resorts are not packed", highPeak: true, peak: true, mid: true, off: true },
  { criterion: "If you love the Monsoon season", highPeak: true, peak: true, mid: true, off: true },
  { criterion: "During the work week", highPeak: true, peak: true, mid: true, off: false },
  { criterion: "During Non-Peak Season", highPeak: true, peak: true, mid: true, off: false },
  { criterion: "During School / College Vacations", highPeak: true, peak: true, mid: false, off: false },
  { criterion: "On National Holidays", highPeak: true, peak: true, mid: false, off: false },
  { criterion: "During Festival", highPeak: true, peak: true, mid: false, off: false },
  { criterion: "Any time of the year", highPeak: true, peak: false, mid: false, off: false },
  { criterion: "On Special Days i.e. New Year's Eve", highPeak: true, peak: false, mid: false, off: false },
];

export interface SeasonPlanCard {
  key: "of" | "md" | "pk" | "hp";
  field: "off" | "mid" | "peak" | "highPeak";
  title: string;
  badge: string;
  tagline: string;
  t1Price: string;
  t2Price: string;
  featured?: boolean;
}

export const SEASON_PLAN_CARDS: SeasonPlanCard[] = [
  {
    key: "of",
    field: "off",
    title: "Off Season",
    badge: "Value Escape",
    tagline: "Peaceful uncrowded retreats & lush monsoon getaways",
    t1Price: "₹5.25 Lakhs",
    t2Price: "₹7.25 Lakhs",
  },
  {
    key: "md",
    field: "mid",
    title: "Mid Season",
    badge: "Balanced Travel",
    tagline: "Flexible weekday & non-peak escapes across India & abroad",
    t1Price: "₹6.61 Lakhs",
    t2Price: "₹8.61 Lakhs",
  },
  {
    key: "pk",
    field: "peak",
    title: "Peak Season",
    badge: "Family Holidays",
    tagline: "School vacations, major festivals & national holiday windows",
    t1Price: "₹9.02 Lakhs",
    t2Price: "₹11.02 Lakhs",
  },
  {
    key: "hp",
    field: "highPeak",
    title: "High-Peak",
    badge: "Signature 365 Access",
    tagline: "Unrestricted full-year privileges including New Year's Eve",
    t1Price: "₹10.78 Lakhs",
    t2Price: "₹12.78 Lakhs",
    featured: true,
  },
];

export const PACKAGE_PRICE_ROWS: PackagePriceRow[] = [
  {
    tierLabel: "Package Price (30 Yrs T1 Standard Room)",
    highPeak: "Rs : 10.78 Lakhs",
    peak: "Rs : 9.02 Lakhs",
    mid: "Rs : 6.61 Lakhs",
    off: "Rs : 5.25 Lakhs",
  },
  {
    tierLabel: "Package Price (30 Yrs T2 Suite Room)",
    highPeak: "Rs : 12.78 Lakhs",
    peak: "Rs : 11.02 Lakhs",
    mid: "Rs : 8.61 Lakhs",
    off: "Rs : 7.25 Lakhs",
  },
];

export const PAYMENT_AND_NOTES = {
  paymentTitle: "Payment",
  paymentBody:
    "Flexible payment options are available for all membership plans. Our team will guide you through the complete payment process and help you choose the best plan suited to your travel lifestyle and budget preferences.",
  summaryTitle: "Membership Benefits Summary",
  summaryBody:
    "All packages include dedicated concierge support, complimentary upgrades wherever available, early access to new resort additions, and exclusive member-only events throughout the year at no additional charge.",
  noteTitle: "Note",
  noteBody:
    "In addition to the prices mentioned above, the member would have to pay an Annual Subscription Fee every year (irrespective of the usage). The Annual Subscription Fee T2 Apartment is Rs. 27,700/- and T1 Apartment is Rs. 18,800/-. Refund Policy: Kindly note that in case of any valid point of dissatisfaction, the member can cancel their ownership within 7 days of availing their 1st holiday by writing to us at sales@fairmontclub.com, refund will be processed after deducting administration charges, ASF & GST.",
  noteFine: "* Terms and Conditions apply.",
};

export const COMPARISON_DATA = {
  membershipTitle: "Holiday Membership",
  membershipItems: [
    "Predictable long-term travel value",
    "Access to premium resorts and hotels",
    "Exclusive member-only offers",
    "Dedicated holiday planning assistance",
    "Flexible travel options",
    "Better value for frequent travellers",
    "Hassle-free vacation planning",
  ],
  hotelTitle: "Hotel Booking",
  hotelItems: [
    "Prices change daily",
    "Expensive during weekends and holidays",
    "Limited availability during peak seasons",
    "No long-term travel benefits",
    "Time-consuming price comparisons",
    "No exclusive member privileges",
  ],
  closingLine:
    "If you love travelling with your family, taking annual vacations, or exploring new destinations throughout the year, a holiday membership plan can provide greater convenience, better planning, and long-term savings compared to repeatedly booking hotels online.",
};

export const HOW_IT_WORKS_STEPS: MembershipStep[] = [
  {
    number: "1",
    title: "Choose Your Membership Plan",
    description:
      "Our travel experts help you select the holiday membership plan that best suits your travel frequency, family size, and budget.",
  },
  {
    number: "2",
    title: "Complete Your Membership",
    description:
      "Once enrolled, you become part of the Fairmont Club International family and gain access to exclusive travel privileges.",
  },
  {
    number: "3",
    title: "Plan Your Vacation",
    description:
      "Select your preferred destination, travel dates, and accommodation type. Our dedicated holiday experts assist with bookings and travel planning.",
  },
  {
    number: "4",
    title: "Enjoy Your Holiday",
    description:
      "Relax and enjoy premium accommodations while we ensure a seamless holiday experience from beginning to end.",
  },
];

export const TRAVELLER_AUDIENCE_TAGS: string[] = [
  "Couples planning romantic vacations",
  "Families with children",
  "Newly married couples",
  "Working professionals",
  "Senior citizens",
  "Frequent domestic travellers",
  "International holiday enthusiasts",
];

export const DISCOVER_DESTINATIONS: MembershipDestinationCategory[] = [
  {
    id: "beach",
    title: "Beach Destinations",
    places: "Goa • Andaman • Pondicherry • Phuket • Maldives • Bali",
    href: "/india?q=Goa",
    icon: "beach",
  },
  {
    id: "hills",
    title: "Hill Stations",
    places: "Shimla • Manali • Mussoorie • Nainital • Ooty • Munnar",
    href: "/india?q=Shimla",
    icon: "mountain",
  },
  {
    id: "wildlife",
    title: "Wildlife & Nature",
    places: "Jim Corbett • Ranthambore • Kabini • Coorg",
    href: "/india?q=Corbett",
    icon: "wildlife",
  },
  {
    id: "heritage",
    title: "Heritage Cities",
    places: "Jaipur • Udaipur • Agra • Varanasi • Mysore",
    href: "/india?q=Jaipur",
    icon: "heritage",
  },
  {
    id: "international",
    title: "International Destinations",
    places: "Dubai • Singapore • Thailand • Bali • Malaysia • Sri Lanka • Nepal",
    href: "/international",
    icon: "globe",
  },
];

export const INVESTMENT_PILLARS = [
  {
    id: "lifetime",
    title: "Why Invest in a Lifetime Holiday Membership?",
    body: "Travel is one of life's greatest investments. A long-term holiday membership lets you enjoy years of memorable vacations while shielding yourself from escalating accommodation rates — backed by a dedicated concierge partner for couples and families alike.",
  },
  {
    id: "today",
    title: "Why Invest in a Holiday Membership Today?",
    body: "Hospitality tariffs, airfare, and peak-season demand rise year after year. Securing a structured holiday membership lets you plan smarter with predictable privileges, spacious rooms, and priority assistance for your annual family escapes.",
  },
];

export const MEMBERSHIP_FAQS: MembershipFaqItem[] = [
  {
    id: "faq-1",
    question: "What is a holiday membership?",
    answer:
      "A holiday membership is a structured long-term travel programme that gives members access to quality resorts, hotels, and exclusive hospitality privileges, designed to make vacations more predictable, comfortable, and rewarding.",
  },
  {
    id: "faq-2",
    question: "How much does a holiday membership cost in India?",
    answer:
      "Pricing varies by room category (T1 Standard Room or T2 Suite Room) and chosen season plan (Off Season, Mid Season, Peak, or High-Peak). Plans range from Rs : 5.25 Lakhs to Rs : 12.78 Lakhs over a 30-year tenure, plus an annual subscription fee.",
  },
  {
    id: "faq-3",
    question: "Is a holiday membership better than booking hotels?",
    answer:
      "For frequent and family travellers, yes. Rather than paying fluctuating peak-season room rates on every trip, a holiday membership delivers long-term value, dedicated holiday planning, spacious accommodation categories, and exclusive member privileges.",
  },
  {
    id: "faq-4",
    question: "What is the difference between a holiday membership and a timeshare?",
    answer:
      "A traditional timeshare typically ties you to fixed usage at a single property. Fairmont Club International offers a flexible holiday membership providing access across a broad domestic and international partner network without limiting you to one location.",
  },
  {
    id: "faq-5",
    question: "Can I travel to different destinations?",
    answer:
      "Yes. Members can explore partner hotels and resorts across India (57+ cities and 395+ domestic hotels) as well as international destinations (27 countries and 77 global hotels) subject to plan season and availability.",
  },
  {
    id: "faq-6",
    question: "How do I book my holidays?",
    answer:
      "Simply reach out to our holiday concierge desk or apply via your membership portal. Our advisors assist with destination selection, travel dates, accommodation preferences, and reservation confirmation.",
  },
  {
    id: "faq-7",
    question: "Can I upgrade my holiday membership?",
    answer:
      "Yes. Members may consult our relationship managers at any time to explore season or apartment-category upgrade options as their family and travel preferences evolve.",
  },
  {
    id: "faq-8",
    question: "Is the annual subscription included in the membership?",
    answer:
      "No, an Annual Subscription Fee applies each year irrespective of usage: Rs. 18,800/- for T1 Apartment and Rs. 27,700/- for T2 Apartment. Full terms and applicable conditions are explained transparently before enrolment.",
  },
];

export const CLOSING_CTA = {
  script: "Your Next Chapter",
  title: "Start Creating Memories That Last a Lifetime",
  subtitle:
    "Every journey begins with a single decision. Whether you're dreaming of relaxing on a beach, exploring scenic mountains, discovering vibrant cities, or planning your next family vacation, Fairmont Club International is here to make every holiday unforgettable.",
  buttonLabel: "Apply for a Holiday Membership",
};
