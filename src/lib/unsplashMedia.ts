import rawMedia from "@/data/unsplashMedia.json";

export type UnsplashSlotId = keyof typeof rawMedia;

export interface UnsplashAsset {
  id: string;
  url: string;
  mobileUrl: string;
  fallback: string;
  width: number;
  height: number;
  alt: string;
  photographer: string;
  creditUrl: string;
}

const mediaMap = rawMedia as Record<UnsplashSlotId, UnsplashAsset>;

export function getUnsplashAsset(slot: UnsplashSlotId): UnsplashAsset {
  return mediaMap[slot];
}

export function getFallbackForUrl(url: string): string | undefined {
  for (const key of Object.keys(mediaMap) as UnsplashSlotId[]) {
    if (mediaMap[key].url === url || mediaMap[key].mobileUrl === url) {
      return mediaMap[key].fallback;
    }
  }
  return undefined;
}
