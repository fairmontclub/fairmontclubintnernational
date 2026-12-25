import rawCatalog from "./fernDestinationsData.json";

export type HotelScope = "domestic" | "international";

export type IntlContinent =
  | "All"
  | "Asia"
  | "Europe"
  | "America"
  | "Africa"
  | "Oceania"
  | "Middle East";

export interface CatalogHotel {
  id: number;
  scope: HotelScope;
  slug: string;
  name: string;
  city: string;
  state: string;
  country: string;
  continent: string;
  filterCountry: string;
  countryTag: string;
  location: string;
  fullLocation: string;
  address: string;
  excerpt: string;
  aboutParagraphs: string[];
  amenities: string[];
  cardAmenities: string[];
  primaryImage: string;
  galleryImages: string[];
  googlePlaceId?: string;
  lat?: number;
  lng?: number;
  verifiedAddress?: string;
}

interface RawCatalogShape {
  domesticCities: string[];
  intlCountries: string[];
  intlContinents: IntlContinent[];
  hotels: CatalogHotel[];
}

const CATALOG = rawCatalog as RawCatalogShape;

export const DOMESTIC_CITIES: string[] = CATALOG.domesticCities;
export const INTL_COUNTRIES: string[] = CATALOG.intlCountries;
export const INTL_CONTINENTS: IntlContinent[] = CATALOG.intlContinents;
export const ALL_CATALOG_HOTELS: CatalogHotel[] = CATALOG.hotels;

export const DOMESTIC_HOTEL_COUNT = ALL_CATALOG_HOTELS.filter((h) => h.scope === "domestic").length;
export const DOMESTIC_CITY_COUNT = DOMESTIC_CITIES.length;
export const INTL_HOTEL_COUNT = ALL_CATALOG_HOTELS.filter((h) => h.scope === "international").length;
export const INTL_COUNTRY_COUNT = INTL_COUNTRIES.length;
export const TOTAL_CATALOG_COUNT = ALL_CATALOG_HOTELS.length;

export function getDomesticHotels(): CatalogHotel[] {
  return ALL_CATALOG_HOTELS.filter((h) => h.scope === "domestic");
}

export function getInternationalHotels(): CatalogHotel[] {
  return ALL_CATALOG_HOTELS.filter((h) => h.scope === "international");
}

export function getHotelBySlug(
  scope: HotelScope,
  slug: string
): CatalogHotel | undefined {
  return ALL_CATALOG_HOTELS.find(
    (h) => h.scope === scope && h.slug === slug
  );
}

export function getHotelDetailHref(hotel: CatalogHotel): string {
  return hotel.scope === "domestic"
    ? `/domestic-destinations/resort/${hotel.slug}`
    : `/international-destinations/resort/${hotel.slug}`;
}

export function getNearbyHotels(
  hotel: CatalogHotel,
  limit = 4
): CatalogHotel[] {
  const pool = ALL_CATALOG_HOTELS.filter(
    (h) => h.scope === hotel.scope && h.slug !== hotel.slug
  );

  const sameCity = pool.filter(
    (h) =>
      (hotel.city && h.city.toLowerCase() === hotel.city.toLowerCase()) ||
      (hotel.filterCountry &&
        h.filterCountry.toLowerCase() === hotel.filterCountry.toLowerCase())
  );

  if (sameCity.length >= limit) {
    return sameCity.slice(0, limit);
  }

  const sameGroup = pool.filter(
    (h) =>
      !sameCity.some((s) => s.slug === h.slug) &&
      (hotel.scope === "domestic"
        ? h.state.toLowerCase() === hotel.state.toLowerCase()
        : h.continent.toLowerCase() === hotel.continent.toLowerCase())
  );

  return [...sameCity, ...sameGroup].slice(0, limit);
}

export function getConnectedCityCount(hotel: CatalogHotel): number {
  return ALL_CATALOG_HOTELS.filter(
    (h) =>
      h.scope === hotel.scope &&
      h.slug !== hotel.slug &&
      ((hotel.city && h.city.toLowerCase() === hotel.city.toLowerCase()) ||
        (hotel.scope === "international" &&
          hotel.filterCountry &&
          h.filterCountry.toLowerCase() === hotel.filterCountry.toLowerCase()))
  ).length;
}

export type DestinationSetting =
  | "Coastal Sanctuary"
  | "Hill & Alpine Retreat"
  | "Heritage & Palace"
  | "Wildlife & Nature"
  | "Urban Luxury & Business";

export type CatalogTheme =
  | "family"
  | "honeymoon"
  | "coastal"
  | "hill-station"
  | "safari"
  | "urban"
  | "cruise"
  | "wellness";

const COASTAL_LOCATIONS = new Set([
  "alleppey",
  "goa",
  "alibaug",
  "chennai",
  "cochin",
  "daman",
  "dapoli",
  "mauritius",
  "indonesia",
  "philippines",
  "da nang",
  "colombo",
  "greece",
]);

const HILL_LOCATIONS = new Set([
  "auli",
  "bhimtal",
  "dalhousie",
  "darjeeling",
  "dehradun",
  "shimla",
  "mussoorie",
  "nainital",
  "mahabaleshwar",
  "panchgani",
  "lonavala",
  "matheran",
  "igatpuri",
  "karjat",
  "khopoli",
  "saputara",
  "ranikhet",
  "harsil",
  "rudraprayag",
  "rishikesh",
  "haridwar",
  "uttarkashi",
  "katra",
  "kandy",
  "nepal",
  "new zealand",
]);

const WILDLIFE_LOCATIONS = new Set([
  "gir national park",
  "tadoba national park",
  "south africa",
]);

const HERITAGE_LOCATIONS = new Set([
  "agra",
  "ajmer",
  "alwar",
  "bhopal",
  "jaipur",
  "udaipur",
  "neemrana",
  "tijara",
  "amritsar",
  "aurangabad",
  "chhatrapati sambhajinagar",
  "dwarka",
  "somnath",
  "vrindavan",
  "egypt",
  "cambodia",
]);

const CRUISE_GATEWAYS = new Set([
  "goa",
  "mumbai",
  "colombo",
  "dubai",
  "uae",
  "greece",
  "mauritius",
  "australia",
  "amsterdam",
  "indonesia",
  "philippines",
  "thailand",
  "da nang",
  "ho chi minh",
  "vietnam",
]);

export function getHotelSetting(hotel: CatalogHotel): DestinationSetting {
  const cityKey = (hotel.city || hotel.country || "").toLowerCase();
  const fcKey = (hotel.filterCountry || "").toLowerCase();
  const txt = `${hotel.name} ${hotel.excerpt}`.toLowerCase();

  if (
    WILDLIFE_LOCATIONS.has(cityKey) ||
    WILDLIFE_LOCATIONS.has(fcKey) ||
    /\b(safari|wildlife|jungle|tiger reserve|national park)\b/.test(txt)
  ) {
    return "Wildlife & Nature";
  }

  if (
    COASTAL_LOCATIONS.has(cityKey) ||
    COASTAL_LOCATIONS.has(fcKey) ||
    /\b(beach|beachfront|island|coast|coastal|seaside|ocean|lagoon)\b/.test(txt) ||
    hotel.amenities.some((a) => a.toLowerCase().includes("beach"))
  ) {
    return "Coastal Sanctuary";
  }

  if (
    HILL_LOCATIONS.has(cityKey) ||
    HILL_LOCATIONS.has(fcKey) ||
    /\b(hill station|hills|mountain|valley|himalaya|alpine|ghats)\b/.test(txt)
  ) {
    return "Hill & Alpine Retreat";
  }

  if (
    HERITAGE_LOCATIONS.has(cityKey) ||
    HERITAGE_LOCATIONS.has(fcKey) ||
    /\b(palace|heritage|haveli|mahal|fort|royal|historic|ancient)\b/.test(txt)
  ) {
    return "Heritage & Palace";
  }

  return "Urban Luxury & Business";
}

export function getHotelRegionGroup(hotel: CatalogHotel): string {
  return hotel.scope === "domestic" ? "India" : hotel.continent || "International";
}

export function getHotelCityLabel(hotel: CatalogHotel): string {
  return hotel.scope === "domestic"
    ? hotel.city
    : hotel.filterCountry || hotel.country;
}

export function getHotelThemes(hotel: CatalogHotel): CatalogTheme[] {
  const themes = new Set<CatalogTheme>(["family"]);
  const setting = getHotelSetting(hotel);
  const cityKey = getHotelCityLabel(hotel).toLowerCase();
  const txt = `${hotel.name} ${hotel.excerpt}`.toLowerCase();
  const amenitiesLower = hotel.amenities.map((a) => a.toLowerCase());

  if (setting === "Coastal Sanctuary") {
    themes.add("coastal");
    themes.add("honeymoon");
  }
  if (setting === "Hill & Alpine Retreat") {
    themes.add("hill-station");
    themes.add("honeymoon");
  }
  if (setting === "Heritage & Palace") {
    themes.add("urban");
    themes.add("honeymoon");
  }
  if (setting === "Wildlife & Nature") {
    themes.add("safari");
  }
  if (setting === "Urban Luxury & Business") {
    themes.add("urban");
  }
  if (CRUISE_GATEWAYS.has(cityKey) || /\b(cruise|harbour|harbor|marina|port)\b/.test(txt)) {
    themes.add("cruise");
  }
  if (
    amenitiesLower.includes("spa") ||
    /\b(spa|wellness|ayurveda|retreat|thermal|yoga)\b/.test(txt)
  ) {
    themes.add("wellness");
  }
  if (/\b(honeymoon|romantic|couple|private villa)\b/.test(txt)) {
    themes.add("honeymoon");
  }

  return Array.from(themes);
}

export function getNormalizedAmenities(hotel: CatalogHotel): string[] {
  const set = new Set<string>();
  for (const a of hotel.amenities) {
    const low = a.toLowerCase();
    if (low === "pool" || low === "swimming pool") set.add("Swimming pool");
    else if (low === "wifi") set.add("Wifi");
    else set.add(a);
  }
  return Array.from(set);
}
