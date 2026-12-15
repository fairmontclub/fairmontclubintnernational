export interface SafariFeatureItem {
  deg: number;
  coordLabel: string;
  title: string;
  description: string;
  lensImage: string;
  lensAlt: string;
}

export const SAFARI_FEATURES: SafariFeatureItem[] = [
  {
    deg: -38,
    coordLabel: "29°32'N 79°07'E · WI-FI IN EVERY CAMP",
    title: "Wi-Fi in Every Camp",
    description: "Stay connected even in the bush, then switch off when the lions call.",
    lensImage: "/safari/images/animals/safari12.webp",
    lensAlt: "Camp overlooking forest hills",
  },
  {
    deg: -84,
    coordLabel: "1°29'S 35°08'E · PRIVATE GAME DRIVES",
    title: "Private Game Drives",
    description: "Your own open 4×4 and guide, setting off whenever the wildlife does.",
    lensImage: "/safari/images/animals/safari9.webp",
    lensAlt: "Private open 4x4 safari drive",
  },
  {
    deg: -132,
    coordLabel: "2°20'S 34°50'E · BUSH BREAKFASTS",
    title: "Bush Breakfasts",
    description: "Champagne and fresh pastries served beneath an acacia at sunrise.",
    lensImage: "/safari/images/animals/safari11.webp",
    lensAlt: "Sunrise bush breakfast setting",
  },
  {
    deg: 42,
    coordLabel: "26°01'N 76°30'E · FARM-TO-TABLE DINING",
    title: "Farm-to-Table Dining",
    description: "Seasonal menus from local growers, served under lantern light.",
    lensImage: "/safari/images/animals/safari17.webp",
    lensAlt: "Lantern-lit safari dining",
  },
  {
    deg: 88,
    coordLabel: "3°10'S 35°35'E · STARGAZING DECKS",
    title: "Stargazing Decks",
    description: "Telescopes and sky guides on raised decks far from any city glow.",
    lensImage: "/safari/images/animals/safari15.webp",
    lensAlt: "Evening sky over the savannah",
  },
  {
    deg: 140,
    coordLabel: "1°16'S 34°48'E · LUXURY TENTED SUITES",
    title: "Luxury Tented Suites",
    description: "Four-poster beds, copper tubs and canvas walls that open to the plains.",
    lensImage: "/safari/images/animals/safari5.webp",
    lensAlt: "Luxury tented suite riverfront view",
  },
];

export const ARC_GALLERY = [
  { src: "/safari/images/animals/safari9.webp", alt: "Travellers photographing elephants on a game drive" },
  { src: "/safari/images/animals/safari5.webp", alt: "Elephant spraying water in a river" },
  { src: "/safari/images/animals/safari3.webp", alt: "Lioness walking through the grass" },
  { src: "/safari/images/animals/safari14.webp", alt: "Lions climbing a tree" },
  { src: "/safari/images/animals/safari2.webp", alt: "Giraffes crossing the savannah" },
  { src: "/safari/images/animals/safari13.webp", alt: "Jackals running through tall grass" },
];

export const RESIDENTS = [
  {
    num: "01",
    name: "Lion",
    latin: "Panthera leo",
    image: "/safari/images/animals/safari3.webp",
    alt: "Lion in the Masai Mara",
    description:
      "A lion’s roar can carry up to 8 km across the open savanna — a nightly soundtrack at our Mara camps.",
    bestSeen: "Masai Mara · Serengeti",
    iucn: "Vulnerable",
    filterProp: "mara-river-tented-camp",
  },
  {
    num: "02",
    name: "Tiger",
    latin: "Panthera tigris",
    image: "/safari/images/animals/safari1.webp",
    alt: "Bengal tiger in Ranthambore",
    description:
      "No two tigers share the same stripes — guides in Ranthambore know individual cats by their markings.",
    bestSeen: "Ranthambore · Bandhavgarh",
    iucn: "Endangered",
    filterRegion: "india",
  },
  {
    num: "03",
    name: "Elephant",
    latin: "Loxodonta africana",
    image: "/safari/images/animals/safari6.webp",
    alt: "Elephant in Amboseli",
    description:
      "An adult elephant can eat around 150 kg of vegetation a day, shaping the landscape as it goes.",
    bestSeen: "Amboseli · Chobe",
    iucn: "Endangered",
    filterProp: "kilima-elephant-camp",
  },
  {
    num: "04",
    name: "Giraffe",
    latin: "Giraffa camelopardalis",
    image: "/safari/images/animals/safari2.webp",
    alt: "Giraffes browsing acacia",
    description:
      "The tallest animal on Earth — males can stand over 5 metres, browsing acacia tops no one else can reach.",
    bestSeen: "Samburu · Serengeti",
    iucn: "Vulnerable",
    filterProp: "ewaso-riverside-lodge",
  },
  {
    num: "05",
    name: "Zebra",
    latin: "Equus quagga",
    image: "/safari/images/animals/safari4.webp",
    alt: "Zebra herd on the plains",
    description:
      "Hundreds of thousands of zebra travel alongside the wildebeest on the Great Migration each year.",
    bestSeen: "Serengeti · Masai Mara",
    iucn: "Near Threatened",
    filterProp: "serengeti-sky-lodge",
  },
];

export const STORY_ROWS = [
  {
    num: "01 / 03",
    eyebrow: "Unleash your spirit of adventure",
    title: "Your Safari Awaits Exploring",
    image: "/safari/images/animals/safari9.webp",
    alt: "Travellers photographing wildlife on safari",
    description:
      "Every journey begins with curiosity, and every game drive opens the door to discovery. Whether it’s tracking a leopard at dawn, crossing the Mara River or sharing stories around the fire, adventure waits just beyond the tent.",
  },
  {
    num: "02 / 03",
    eyebrow: "Adventure stays explorer",
    title: "Serenity Riverside Lodge",
    image: "/safari/images/animals/safari11.webp",
    alt: "Serenity Riverside Lodge in the bush",
    description:
      "Wilderness meets elegance at every turn. Stay in comfort, dine in style and wake to hippos in the river below — each morning brings something new.",
  },
  {
    num: "03 / 03",
    eyebrow: "Step into a wild journey",
    title: "The Regal Sunset Royal Retreat",
    image: "/safari/images/animals/safari17.webp",
    alt: "Regal Sunset Royal Retreat in the wild",
    description:
      "Safari is more than moving from one camp to another — it’s an exploration of the land and of yourself. A chance to break from routine and embrace the unknown.",
  },
];

export const DAY_STAGES = [
  {
    label: "Dawn",
    time: "05:45",
    title: "Wake-up call",
    text: "Coffee and rusks arrive at your tent as the bush wakes. Somewhere out in the dark, the lions are still calling.",
  },
  {
    label: "Morning",
    time: "06:30",
    title: "Morning game drive",
    text: "The best light and the most active predators. Your guide reads the fresh tracks left in the night.",
  },
  {
    label: "Midday",
    time: "13:00",
    title: "Siesta by the pool",
    text: "The heat sends the animals into the shade — and you to a lounger, a long lunch and a slow afternoon.",
  },
  {
    label: "Sunset",
    time: "18:15",
    title: "Sundowners on the plains",
    text: "A drink on a rocky outcrop as the sky turns copper and the savanna falls quiet.",
  },
  {
    label: "Night",
    time: "21:00",
    title: "Dinner under the stars",
    text: "Lanterns, a crackling fire and the Milky Way overhead, with the distant whoop of a hyena.",
  },
];

export const MIGRATION_MONTHS = [
  { short: "Jan", full: "January", season: "Calving Season", where: "Southern Serengeti & Ndutu", head: "Herds gather on the short-grass plains", text: "The herds settle on the nutrient-rich plains of the south as calving season begins.", prop: "crater-rim-house", u: 0.0 },
  { short: "Feb", full: "February", season: "Calving Season", where: "Southern Serengeti & Ndutu", head: "Peak calving season", text: "Around 8,000 calves can be born in a single day — and the big cats are never far away.", prop: "crater-rim-house", u: 0.04 },
  { short: "Mar", full: "March", season: "Calving Season", where: "Southern Serengeti & Ndutu", head: "Calves grow strong", text: "Young calves build strength on the southern grasses before the long rains arrive.", prop: "crater-rim-house", u: 0.1 },
  { short: "Apr", full: "April", season: "Green Migration", where: "Central Serengeti", head: "The long rains", text: "Green plains and dramatic skies as the herds begin drifting north-west.", prop: "serengeti-sky-lodge", u: 0.2 },
  { short: "May", full: "May", season: "Northward March", where: "Central & Western Serengeti", head: "Columns on the move", text: "Long lines of wildebeest stream towards the Western Corridor.", prop: "serengeti-sky-lodge", u: 0.3 },
  { short: "Jun", full: "June", season: "Grumeti Crossings", where: "Western Corridor", head: "Grumeti River crossings", text: "Herds gather to cross the Grumeti River, home to some of Africa’s largest crocodiles.", prop: "serengeti-sky-lodge", u: 0.4 },
  { short: "Jul", full: "July", season: "Mara Arrivals", where: "Northern Serengeti", head: "First Mara crossings", text: "The first herds reach the Mara River and the dramatic crossings begin.", prop: "mara-river-tented-camp", u: 0.53 },
  { short: "Aug", full: "August", season: "River Crossings", where: "Masai Mara", head: "Peak river crossings", text: "The herds pour into Kenya’s Masai Mara — the classic migration spectacle.", prop: "mara-river-tented-camp", u: 0.6 },
  { short: "Sep", full: "September", season: "Mara Grazing", where: "Masai Mara", head: "Life on the Mara plains", text: "Herds graze the Mara, crossing back and forth across the river.", prop: "olare-treehouse-lodge", u: 0.66 },
  { short: "Oct", full: "October", season: "Southward Turn", where: "Masai Mara & Northern Serengeti", head: "Turning south", text: "As the short rains approach, the herds begin to drift south again.", prop: "mara-river-tented-camp", u: 0.72 },
  { short: "Nov", full: "November", season: "Short Rains", where: "Eastern Serengeti", head: "The short rains", text: "Fresh grass draws the herds back south through the eastern Serengeti.", prop: "serengeti-sky-lodge", u: 0.83 },
  { short: "Dec", full: "December", season: "Homeward Cycle", where: "Southern Serengeti", head: "Home for calving", text: "The herds return to the southern plains, and the cycle starts again.", prop: "crater-rim-house", u: 0.93 },
];

export const NIGHT_ANIMALS = [
  { name: "Owl", left: "60%", top: "47%", w: "8vw", image: "/safari/images/night/owl.png" },
  { name: "Leopard", left: "74%", top: "30%", w: "9vw", image: "/safari/images/night/leopard.png" },
  { name: "Bat", left: "52%", top: "14%", w: "6vw", image: "/safari/images/night/bat.png" },
  { name: "Elephant", left: "44%", top: "72%", w: "11vw", image: "/safari/images/night/elephant.png" },
  { name: "Rhino", left: "86%", top: "76%", w: "10vw", image: "/safari/images/night/rhino.png" },
  { name: "Hippo", left: "13%", top: "82%", w: "10vw", image: "/safari/images/night/hippo.png" },
];

export const MARQUEE_PLACES = [
  "Masai Mara",
  "Serengeti",
  "Ranthambore",
  "Jim Corbett",
  "Ngorongoro",
  "Amboseli",
];

export const BOOKING_STEPS = [
  {
    no: "STEP 01",
    title: "Choose Destination",
    description: "Pick the reserve that calls to you, from the Mara to Ranthambore.",
  },
  {
    no: "STEP 02",
    title: "Select Your Lodge",
    description: "Tented suites, treehouses or riverside villas, each personally vetted.",
  },
  {
    no: "STEP 03",
    title: "Customize Your Itinerary",
    description: "Add balloon flights, walking safaris or a bush dinner under the stars.",
  },
  {
    no: "STEP 04",
    title: "Book & Get Ready to Go",
    description: "Confirm in minutes and receive your packing guide and field notes.",
  },
];

export const SAFARI_FAQS = [
  {
    q: "When is the best time to go on safari?",
    a: "In East Africa the long dry season, roughly June to October, brings the easiest game viewing, and the Mara River crossings of the Great Migration usually happen between July and October. India’s national parks are typically open from October to June, with tigers easiest to spot in the hotter months from March to May.",
    defaultOpen: true,
  },
  {
    q: "Are your properties suitable for families?",
    a: "Most of our lodges welcome children, and many offer family tents or interconnecting suites. Some activities, such as walking safaris, have minimum ages — we’ll flag these when you enquire.",
  },
  {
    q: "What is included in the nightly rate?",
    a: "Inclusions vary by property. Most rates cover full board and shared game drives; park fees, flights and transfers are usually quoted separately. Every quote lists exactly what is and isn’t included.",
  },
  {
    q: "Do I need a visa or vaccinations?",
    a: "Entry and health requirements depend on your nationality and change from time to time. Once you book we send up-to-date guidance for each country, and we recommend visiting a travel clinic six to eight weeks before you travel.",
  },
  {
    q: "How safe is a safari with Fairmont Club International?",
    a: "Every property is personally inspected, guides are licensed and experienced, and vehicles are checked regularly. You also have a 24/7 on-ground support number for the whole trip.",
  },
  {
    q: "How do I book a safari with Fairmont Club International?",
    a: "Submit a bespoke safari inquiry through our Reservations & Travel Desk or contact our Fairmont Club International concierge team. Club members can also apply their membership privileges toward eligible safari lodge stays.",
  },
  {
    q: "Can I change or cancel my booking?",
    a: "Yes. Change and cancellation terms depend on the property and season, and they are shown clearly before you pay. Contact us as early as possible and we’ll help you find the best option.",
  },
];
