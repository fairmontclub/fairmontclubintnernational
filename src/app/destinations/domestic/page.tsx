import React from "react";
import type { Metadata } from "next";
import Link from "next/link";
import { ArrowRight } from "lucide-react";
import { DestinationsDirectory } from "@/components/destinations/DestinationsDirectory";

export const metadata: Metadata = {
  title: "Domestic Destinations — India Portfolio",
  description:
    "Explore domestic Indian sanctuaries across Udaipur, South Goa, Rishikesh, and Munnar with Fairmont Club International.",
};

export default async function DomesticDestinationsPage({
  searchParams,
}: {
  searchParams: Promise<{ theme?: string; setting?: string }>;
}) {
  const params = await searchParams;

  return (
    <div className="pt-28 lg:pt-36 bg-white">
      <div className="max-w-[1440px] mx-auto px-5 sm:px-8 lg:px-12 pb-12">
        <div className="flex flex-wrap items-center justify-between gap-4 mb-4">
          <p className="eyebrow text-[#8e795e]">Domestic Portfolio · India</p>
          <Link
            href="/destinations/international"
            className="link-underline text-[#0f0f0f]"
          >
            Switch to International <ArrowRight className="w-3.5 h-3.5" />
          </Link>
        </div>

        <h1 className="display-serif-upper text-4xl sm:text-5xl lg:text-6xl text-[#0f0f0f] max-w-3xl mb-5">
          Domestic Retreats Across India
        </h1>
        <p className="text-base text-[#555555] max-w-2xl leading-relaxed">
          From lakeside heritage palaces in Rajasthan and palm-fringed Arabian Sea beaches in Goa to Himalayan river valleys and misty tea highlands, explore sample domestic club destinations.
        </p>
      </div>

      <DestinationsDirectory
        fixedScope="domestic"
        initialTheme={params.theme}
        initialSetting={params.setting}
      />
    </div>
  );
}
