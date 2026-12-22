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
