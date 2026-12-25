import { NextRequest, NextResponse } from "next/server";
import { getGooglePlacesApiKey } from "@/lib/places-photos";
import hotelPlacesIndex from "@/data/hotelPlacesIndex.json";

export const runtime = "nodejs";

const VALID_PHOTO_REF = /^places\/[A-Za-z0-9_=-]+\/photos\/[A-Za-z0-9_=-]+$/;
const PLACES_INDEX = hotelPlacesIndex as Record<string, string[]>;

// Cache resolved Google Edge CDN photoUri (no API key in URL) so browsers stream images directly from lh3.googleusercontent.com
const URI_CACHE = new Map<string, { uri: string; expiresAt: number }>();
const URI_TTL_MS = 45 * 60 * 1000;
const URI_CACHE_MAX = 4000;

function rememberUri(key: string, uri: string) {
  if (URI_CACHE.size >= URI_CACHE_MAX) {
    const first = URI_CACHE.keys().next().value;
    if (first) URI_CACHE.delete(first);
  }
  URI_CACHE.set(key, { uri, expiresAt: Date.now() + URI_TTL_MS });
}

export async function GET(request: NextRequest) {
  const apiKey = getGooglePlacesApiKey();
  if (!apiKey) {
    return new NextResponse("Places API not configured", { status: 503 });
  }

  const { searchParams } = new URL(request.url);
  const hotelKey = searchParams.get("h")?.trim() || "";
  const idxParam = Number(searchParams.get("i") || "0");
  let ref = searchParams.get("ref")?.trim() || "";

  if (!ref && hotelKey) {
    const list = PLACES_INDEX[hotelKey];
    const safeIdx = Number.isInteger(idxParam) && idxParam >= 0 ? idxParam : 0;
    ref = list?.[safeIdx] || list?.[0] || "";
  }

  const rawWidth = Number(searchParams.get("w") || "1200");
  const width = Math.min(
    1600,
    Math.max(400, Number.isFinite(rawWidth) ? Math.round(rawWidth) : 1200)
  );

  if (!VALID_PHOTO_REF.test(ref)) {
    return new NextResponse("Invalid photo reference", { status: 400 });
  }

  const cacheKey = `${ref}:${width}`;
  const cached = URI_CACHE.get(cacheKey);
  if (cached && cached.expiresAt > Date.now()) {
    return NextResponse.redirect(cached.uri, {
      status: 307,
      headers: {
        "Cache-Control": "public, max-age=1800, s-maxage=1800, stale-while-revalidate=86400",
      },
    });
  }

  try {
    const metaUrl = `https://places.googleapis.com/v1/${ref}/media?maxWidthPx=${width}&skipHttpRedirect=true`;
    const metaRes = await fetch(metaUrl, {
      headers: {
        "X-Goog-Api-Key": apiKey,
      },
      cache: "no-store",
    });

    if (metaRes.ok) {
      const meta = (await metaRes.json()) as { photoUri?: string };
      if (meta.photoUri && meta.photoUri.startsWith("https://")) {
        rememberUri(cacheKey, meta.photoUri);
        return NextResponse.redirect(meta.photoUri, {
          status: 307,
          headers: {
            "Cache-Control": "public, max-age=1800, s-maxage=1800, stale-while-revalidate=86400",
          },
        });
      }
    }

    // Fallback direct proxy stream if skipHttpRedirect did not return photoUri
    const upstream = await fetch(
      `https://places.googleapis.com/v1/${ref}/media?maxWidthPx=${width}`,
      {
        headers: { "X-Goog-Api-Key": apiKey },
        redirect: "follow",
        cache: "force-cache",
      }
    );
    if (!upstream.ok) {
      return new NextResponse("Photo unavailable", { status: upstream.status });
    }
    const contentType = upstream.headers.get("content-type") || "image/jpeg";
    if (!contentType.startsWith("image/")) {
      return new NextResponse("Invalid media type", { status: 502 });
    }
    const bytes = await upstream.arrayBuffer();
    return new NextResponse(bytes, {
      status: 200,
      headers: {
        "Content-Type": contentType,
        "Cache-Control": "public, max-age=86400, s-maxage=604800, stale-while-revalidate=2592000",
      },
    });
  } catch {
    return new NextResponse("Upstream error", { status: 502 });
  }
}
