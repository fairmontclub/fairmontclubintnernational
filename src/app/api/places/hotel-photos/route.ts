import { NextRequest, NextResponse } from "next/server";
import { getHotelBySlug, type HotelScope } from "@/data/destinationsCatalog";
import { getOfficialHotelPhotos } from "@/lib/places-photos";

export const runtime = "nodejs";
export const dynamic = "force-dynamic";

export async function GET(request: NextRequest) {
  const { searchParams } = new URL(request.url);
  const scopeRaw = searchParams.get("scope")?.trim() || "";
  const slug = searchParams.get("slug")?.trim() || "";

  if ((scopeRaw !== "domestic" && scopeRaw !== "international") || !slug) {
    return NextResponse.json(
      { ok: false, error: "Valid scope and slug are required." },
      { status: 400 }
    );
  }

  const scope = scopeRaw as HotelScope;
  const hotel = getHotelBySlug(scope, slug);
  if (!hotel) {
    return NextResponse.json(
      { ok: false, error: "Hotel not found in catalog." },
      { status: 404 }
    );
  }

  const result = await getOfficialHotelPhotos(hotel);

  const photos = result.photos.map((p) => ({
    url: `/api/places/photo?ref=${encodeURIComponent(p.name)}&w=1200`,
    thumbUrl: `/api/places/photo?ref=${encodeURIComponent(p.name)}&w=480`,
    widthPx: p.widthPx,
    heightPx: p.heightPx,
    attribution: p.attribution,
  }));

  return NextResponse.json(
    {
      ok: true,
      source: photos.length > 0 ? "google-places-official" : "fallback",
      placeId: result.placeId,
      placeName: result.placeName,
      photos,
    },
    {
      headers: {
        "Cache-Control": "public, s-maxage=3600, stale-while-revalidate=86400",
      },
    }
  );
}
