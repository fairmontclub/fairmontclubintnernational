import { NextRequest, NextResponse } from "next/server";
import { getGooglePlacesApiKey } from "@/lib/places-photos";

export const runtime = "nodejs";

const VALID_PHOTO_REF = /^places\/[A-Za-z0-9_=-]+\/photos\/[A-Za-z0-9_=-]+$/;

export async function GET(request: NextRequest) {
  const apiKey = getGooglePlacesApiKey();
  if (!apiKey) {
    return new NextResponse("Places API not configured", { status: 503 });
  }

  const { searchParams } = new URL(request.url);
  const ref = searchParams.get("ref")?.trim() || "";
  const rawWidth = Number(searchParams.get("w") || "1200");
  const width = Math.min(1600, Math.max(400, Number.isFinite(rawWidth) ? Math.round(rawWidth) : 1200));

  if (!VALID_PHOTO_REF.test(ref)) {
    return new NextResponse("Invalid photo reference", { status: 400 });
  }

  try {
    const mediaUrl = `https://places.googleapis.com/v1/${ref}/media?maxWidthPx=${width}`;
    const upstream = await fetch(mediaUrl, {
      headers: {
        "X-Goog-Api-Key": apiKey,
      },
      redirect: "follow",
      cache: "force-cache",
    });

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
        "Cache-Control": "public, s-maxage=86400, max-age=86400, stale-while-revalidate=604800",
      },
    });
  } catch {
    return new NextResponse("Upstream error", { status: 502 });
  }
}
