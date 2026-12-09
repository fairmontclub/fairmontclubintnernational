import React from "react";
import type { Metadata } from "next";
import { DestinationsDirectory } from "@/components/destinations/DestinationsDirectory";

export const metadata: Metadata = {
  title: "Hotels, Resorts & Global Destinations",
  description:
    "Explore Aurelia sanctuaries across Europe, Asia-Pacific, the Middle East & Africa, and the Americas.",
};

export default async function DestinationsPage({
  searchParams,
}: {
  searchParams: Promise<{ region?: string }>;
}) {
  const params = await searchParams;

  return (
    <div className="pt-28 lg:pt-36 bg-white">
      <div className="max-w-[1440px] mx-auto px-5 sm:px-8 lg:px-12 pb-14">
        <p className="eyebrow text-[#9a8468] mb-4">Global Collection</p>
        <h1 className="font-serif text-4xl sm:text-5xl lg:text-6xl font-light text-[#1a1a1a] max-w-3xl leading-[1.1] mb-5">
          Sanctuaries Defined by Landscape &amp; Stillness
        </h1>
        <p className="text-base text-[#555555] max-w-2xl leading-relaxed">
          Each Aurelia destination is an individual architectural expression—shaped by local limestone, mountain timber, or coral lagoon—united by intuitive, unhurried care.
        </p>
      </div>

      <DestinationsDirectory initialRegion={params.region} />
    </div>
  );
}
