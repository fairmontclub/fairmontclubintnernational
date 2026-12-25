import {
  extractFirestoreString,
  extractFirestoreTimestampMs,
  firestoreGetDoc,
  firestoreSetDoc,
  getGoogleAccessToken,
  getServiceAccount,
} from "@/lib/crm-server";
import type { CatalogHotel } from "@/data/destinationsCatalog";

export interface OfficialPlacePhotoRef {
  name: string;
  widthPx: number;
  heightPx: number;
  attribution: string;
}

export interface PlacePhotosCacheResult {
  status: "ok" | "none" | "unconfigured";
  placeId: string;
  placeName: string;
  photos: OfficialPlacePhotoRef[];
}

const CACHE_COLLECTION = "place_photos_cache";
const OK_TTL_MS = 30 * 24 * 60 * 60 * 1000; // 30 days
const NONE_TTL_MS = 14 * 24 * 60 * 60 * 1000; // 14 days
const MAX_OFFICIAL_PHOTOS = 8;

const memoryCache = new Map<string, { expiresAt: number; data: PlacePhotosCacheResult }>();

let cachedToken: { token: string; expiresAt: number } | null = null;

async function getAccessTokenCached(): Promise<{ projectId: string; token: string } | null> {
  const sa = getServiceAccount();
  if (!sa) return null;
  const now = Date.now();
  if (cachedToken && cachedToken.expiresAt > now + 60_000) {
    return { projectId: sa.project_id, token: cachedToken.token };
  }
  const token = await getGoogleAccessToken(sa);
  cachedToken = { token, expiresAt: now + 50 * 60 * 1000 };
  return { projectId: sa.project_id, token };
}

function normalizeLabel(input: string): string {
  return input
    .toLowerCase()
    .normalize("NFKD")
    .replace(/[\u0300-\u036f]/g, "")
    .replace(/&/g, " and ")
    .replace(/[^a-z0-9 ]/g, " ")
    .replace(/\s+/g, " ")
    .trim();
}

const STOP_WORDS = new Set([
  "the",
  "hotel",
  "hotels",
  "resort",
  "resorts",
  "spa",
  "and",
  "by",
  "of",
  "in",
  "at",
  "a",
  "an",
  "inn",
  "suites",
  "club",
  "palace",
  "grand",
]);

function significantTokens(input: string): string[] {
  return normalizeLabel(input)
    .split(" ")
    .filter((w) => w.length >= 2 && !STOP_WORDS.has(w));
}

/**
 * Accepts only photos whose contributor attribution belongs to the property/brand itself,
 * filtering out individual guest / visitor uploads.
 */
export function isOfficialPropertyAttribution(
  authorDisplayName: string,
  placeDisplayName: string,
  hotelName: string
): boolean {
  const authorNorm = normalizeLabel(authorDisplayName);
  if (!authorNorm || authorNorm.length < 3) return false;

  const targets = [placeDisplayName, hotelName]
    .map(normalizeLabel)
    .filter(Boolean);

  for (const targetNorm of targets) {
    if (authorNorm === targetNorm) return true;
    if (
      authorNorm.length >= 8 &&
      targetNorm.length >= 8 &&
      (targetNorm.includes(authorNorm) || authorNorm.includes(targetNorm))
    ) {
      return true;
    }
  }

  const authorTokens = significantTokens(authorDisplayName);
  if (authorTokens.length < 2) return false;

  for (const rawTarget of [placeDisplayName, hotelName]) {
    const targetTokens = new Set(significantTokens(rawTarget));
    if (targetTokens.size === 0) continue;
    const matched = authorTokens.filter((tok) => targetTokens.has(tok));
    const coverage = matched.length / authorTokens.length;
    if (matched.length >= 2 && coverage >= 0.6) {
      return true;
    }
  }

  return false;
}

interface PlacesTextSearchResponse {
  places?: Array<{
    id?: string;
    displayName?: { text?: string };
    formattedAddress?: string;
    photos?: Array<{
      name?: string;
      widthPx?: number;
      heightPx?: number;
      authorAttributions?: Array<{ displayName?: string }>;
    }>;
  }>;
}

export function getGooglePlacesApiKey(): string {
  return process.env.GOOGLE_PLACES_API_KEY?.trim() || "";
}

export async function getOfficialHotelPhotos(
  hotel: CatalogHotel
): Promise<PlacePhotosCacheResult> {
  const apiKey = getGooglePlacesApiKey();
  if (!apiKey) {
    return { status: "unconfigured", placeId: "", placeName: "", photos: [] };
  }

  const cacheKey = `${hotel.scope}__${hotel.slug}__v2`;
  const now = Date.now();
  const memHit = memoryCache.get(cacheKey);
  if (memHit && memHit.expiresAt > now) {
    return memHit.data;
  }

  // 1. Check Firestore cache first to keep Places API calls near zero on repeat views
  let auth: { projectId: string; token: string } | null = null;
  try {
    auth = await getAccessTokenCached();
    if (auth) {
      const doc = await firestoreGetDoc(
        auth.projectId,
        auth.token,
        `${CACHE_COLLECTION}/${encodeURIComponent(cacheKey)}`
      );
      if (doc) {
        const status = extractFirestoreString(doc, "status") as "ok" | "none" | "";
        const updatedMs = extractFirestoreTimestampMs(doc, "updatedAt");
        const ttl = status === "ok" ? OK_TTL_MS : NONE_TTL_MS;
        if ((status === "ok" || status === "none") && updatedMs > 0 && now - updatedMs < ttl) {
          const rawJson = extractFirestoreString(doc, "photoRefsJson");
          let parsed: OfficialPlacePhotoRef[] = [];
          try {
            const arr = JSON.parse(rawJson || "[]");
            if (Array.isArray(arr)) parsed = arr;
          } catch {
            parsed = [];
          }
          const result: PlacePhotosCacheResult = {
            status,
            placeId: extractFirestoreString(doc, "placeId"),
            placeName: extractFirestoreString(doc, "placeName"),
            photos: parsed,
          };
          rememberInMemory(cacheKey, result, now + 60 * 60 * 1000);
          return result;
        }
      }
    }
  } catch {
    // Non-fatal: continue to live Google Places lookup
  }

  // 2. Cache miss/expired -> query Google Places API (New) once with city + state + country verification
  try {
    const cityClean = (hotel.city || "").split("(")[0].trim();
    const stateClean =
      hotel.scope === "domestic" && hotel.state && hotel.state !== hotel.city
        ? hotel.state
        : "";
    const countryClean = hotel.country === "UAE" ? "United Arab Emirates" : hotel.country;
    const query = [hotel.name, cityClean, stateClean, countryClean].filter(Boolean).join(", ");
    const res = await fetch("https://places.googleapis.com/v1/places:searchText", {
      method: "POST",
      headers: {
        "Content-Type": "application/json",
        "X-Goog-Api-Key": apiKey,
        "X-Goog-FieldMask":
          "places.id,places.displayName,places.formattedAddress,places.photos.name,places.photos.widthPx,places.photos.heightPx,places.photos.authorAttributions.displayName",
      },
      body: JSON.stringify({
        textQuery: query,
        maxResultCount: 5,
      }),
      cache: "no-store",
    });

    if (!res.ok) {
      return { status: "none", placeId: "", placeName: "", photos: [] };
    }

    const payload = (await res.json()) as PlacesTextSearchResponse & {
      places?: Array<{ formattedAddress?: string }>;
    };
    const cityToken = normalizeLabel(cityClean).split(" ")[0];
    const countryToken = normalizeLabel(countryClean);
    const place =
      (payload.places || []).find((cand) => {
        const addr = normalizeLabel(cand.formattedAddress || "");
        const hasPhotos = Array.isArray(cand.photos) && cand.photos.length > 0;
        if (!hasPhotos) return false;
        if (hotel.scope === "domestic") {
          return (
            (addr.includes("india") || /\b\d{6}\b/.test(addr)) &&
            (!cityToken || addr.includes(cityToken) || (stateClean && addr.includes(normalizeLabel(stateClean))))
          );
        }
        return !countryToken || addr.includes(countryToken);
      }) || payload.places?.[0];
    const placeId = place?.id || "";
    const placeName = place?.displayName?.text || hotel.name;
    const rawPhotos = Array.isArray(place?.photos) ? place.photos : [];

    // Collect all crisp high-res Google Places photos (both official property and user-uploaded),
    // prioritizing landscape HD frames and owner uploads first.
    const candidates: Array<OfficialPlacePhotoRef & { isOwner: boolean }> = [];
    for (const p of rawPhotos) {
      if (!p.name) continue;
      const w = Number(p.widthPx || 0);
      const h = Number(p.heightPx || 0);
      if (w < 600 || h < 400) continue;

      const authors = (p.authorAttributions || [])
        .map((a) => a.displayName?.trim() || "")
        .filter(Boolean);

      const ownerAuthor = authors.find((author) =>
        isOfficialPropertyAttribution(author, placeName, hotel.name)
      );
      const attribution = ownerAuthor || authors[0] || "Google Maps Contributor";

      candidates.push({
        name: p.name,
        widthPx: w,
        heightPx: h,
        attribution,
        isOwner: Boolean(ownerAuthor),
      });
    }

    // Prefer horizontal/landscape frames first, then HD width (>=1000px), then owner uploads, then resolution
    candidates.sort((a, b) => {
      const aLand = a.widthPx >= a.heightPx ? 1 : 0;
      const bLand = b.widthPx >= b.heightPx ? 1 : 0;
      if (aLand !== bLand) return bLand - aLand;

      const aHd = a.widthPx >= 1000 ? 1 : 0;
      const bHd = b.widthPx >= 1000 ? 1 : 0;
      if (aHd !== bHd) return bHd - aHd;

      if (a.isOwner !== b.isOwner) return a.isOwner ? -1 : 1;
      return b.widthPx - a.widthPx;
    });

    const trimmed: OfficialPlacePhotoRef[] = candidates
      .slice(0, MAX_OFFICIAL_PHOTOS)
      .map(({ name, widthPx, heightPx, attribution }) => ({
        name,
        widthPx,
        heightPx,
        attribution,
      }));
    const result: PlacePhotosCacheResult = {
      status: trimmed.length > 0 ? "ok" : "none",
      placeId,
      placeName,
      photos: trimmed,
    };

    rememberInMemory(cacheKey, result, now + 60 * 60 * 1000);

    // 3. Persist reference cache in existing Firestore (no binary images stored)
    if (auth) {
      await firestoreSetDoc(
        auth.projectId,
        auth.token,
        `${CACHE_COLLECTION}/${encodeURIComponent(cacheKey)}`,
        {
          slug: hotel.slug,
          scope: hotel.scope,
          hotelName: hotel.name,
          city: hotel.city,
          country: hotel.country,
          status: result.status,
          placeId: result.placeId,
          placeName: result.placeName,
          photoRefsJson: JSON.stringify(result.photos),
          photoCount: result.photos.length,
          updatedAt: "SERVER_TIMESTAMP",
        }
      ).catch(() => {});
    }

    return result;
  } catch {
    return { status: "none", placeId: "", placeName: "", photos: [] };
  }
}

function rememberInMemory(
  key: string,
  data: PlacePhotosCacheResult,
  expiresAt: number
) {
  if (memoryCache.size >= 500) {
    const firstKey = memoryCache.keys().next().value;
    if (firstKey) memoryCache.delete(firstKey);
  }
  memoryCache.set(key, { data, expiresAt });
}
