import React from "react";
import type { Metadata } from "next";
import Link from "next/link";
import { ArrowRight } from "lucide-react";
import { DestinationsDirectory } from "@/components/destinations/DestinationsDirectory";

export const metadata: Metadata = {
  title: "International Destinations — Global Portfolio",
  description:
    "Explore international destinations across Europe, Asia-Pacific, Middle East & Africa, and the Americas with Fairmont Club International.",
};

export default async function InternationalDestinationsPage({
  searchParams,
}: {
  searchParams: Promise<{ region?: string; theme?: string; setting?: string }>;
}) {
  const params = await searchParams;

  return (
    <div className="pt-28 lg:pt-36 bg-white">
      <div className="max-w-[1440px] mx-auto px-5 sm:px-8 lg:px-12 pb-12">
        <div className="flex flex-wrap items-center justify-between gap-4 mb-4">
          <p className="eyebrow text-[#8e795e]">International Portfolio</p>
          <Link
            href="/destinations/domestic"
            className="link-underline text-[#0f0f0f]"
          >
            Switch to Domestic (India) <ArrowRight className="w-3.5 h-3.5" />
          </Link>
        </div>

        <h1 className="display-serif-upper text-4xl sm:text-5xl lg:text-6xl text-[#0f0f0f] max-w-3xl mb-5">
          Global Sanctuaries &amp; Horizons
        </h1>
        <p className="text-base text-[#555555] max-w-2xl leading-relaxed">
          Curated international destinations spanning Mediterranean cliffs, Kyoto temple wards, Maldives atolls, Swiss alpine peaks, and Serengeti conservation camps.
        </p>
      </div>

      <DestinationsDirectory
        fixedScope="international"
        initialRegion={params.region}
        initialTheme={params.theme}
        initialSetting={params.setting}
      />
    </div>
  );
}
