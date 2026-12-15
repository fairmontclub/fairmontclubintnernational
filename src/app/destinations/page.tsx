import React from "react";
import type { Metadata } from "next";
import Link from "next/link";
import { DestinationsDirectory } from "@/components/destinations/DestinationsDirectory";

export const metadata: Metadata = {
  title: "Domestic & International Destinations",
  description:
    "Explore Fairmont Club International destinations across India and global capitals, coasts, alpine valleys, and islands.",
};

export default async function DestinationsPage({
  searchParams,
}: {
  searchParams: Promise<{
    scope?: string;
    region?: string;
    theme?: string;
    setting?: string;
  }>;
}) {
  const params = await searchParams;

  return (
    <div className="pt-28 lg:pt-36 bg-white">
      <div className="max-w-[1440px] mx-auto px-5 sm:px-8 lg:px-12 pb-12">
        <p className="eyebrow text-[#8e795e] mb-4">Global Collection</p>
        <h1 className="display-serif-upper text-4xl sm:text-5xl lg:text-6xl text-[#0f0f0f] max-w-3xl mb-5">
          Sanctuaries Defined by Landscape &amp; Stillness
        </h1>
        <p className="text-base text-[#555555] max-w-2xl leading-relaxed mb-8">
          Browse our illustrative domestic and international destination guides across heritage cities, coastal sanctuaries, mountain retreats, and island atolls.
        </p>

        <div className="flex flex-wrap items-center gap-4">
          <Link href="/destinations/domestic" className="btn-luxury-outline py-3 px-6">
            Domestic Destinations (India)
          </Link>
          <Link href="/destinations/international" className="btn-luxury-dark py-3 px-6">
            International Destinations
          </Link>
        </div>
      </div>

      <DestinationsDirectory
        initialScope={params.scope}
        initialRegion={params.region}
        initialTheme={params.theme}
        initialSetting={params.setting}
      />
    </div>
  );
}
