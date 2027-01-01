import React from "react";
import type { Metadata } from "next";
import Link from "next/link";
import { ResilientImage } from "@/components/ResilientImage";
import { DestinationsDirectory } from "@/components/destinations/DestinationsDirectory";
import {
  DOMESTIC_CITY_COUNT,
  DOMESTIC_HOTEL_COUNT,
  INTL_COUNTRY_COUNT,
  INTL_HOTEL_COUNT,
  TOTAL_CATALOG_COUNT,
} from "@/data/destinationsCatalog";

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
    city?: string;
    theme?: string;
    setting?: string;
    q?: string;
    amenity?: string;
  }>;
}) {
  const params = await searchParams;

  return (
    <div className="pt-28 lg:pt-36 bg-white">
      <div className="max-w-[1440px] mx-auto px-5 sm:px-8 lg:px-12 pb-12">
        <p className="eyebrow text-[#8e795e] mb-4">
          Global Holiday Collection · {TOTAL_CATALOG_COUNT} Curated Stays
        </p>
        <h1 className="display-serif-upper text-4xl sm:text-5xl lg:text-6xl text-[#0f0f0f] max-w-4xl mb-5">
          All Domestic &amp; International Destinations
        </h1>
        <p className="text-base text-[#555555] max-w-2xl leading-relaxed mb-8">
          Explore all {TOTAL_CATALOG_COUNT} curated hotels and resorts across {DOMESTIC_CITY_COUNT} Indian cities and {INTL_COUNTRY_COUNT} international destinations across 6 continents — dynamically linked by scope, region, city, travel theme, setting, and amenities.
        </p>

        <div className="grid grid-cols-1 md:grid-cols-2 gap-6 mt-4">
          <Link
            href="/india"
            className="group border border-[#e5e2dc] bg-[#f8f7f5] p-8 hover:border-[#0f0f0f] transition-colors flex flex-col justify-between"
          >
            <div>
              <p className="eyebrow text-[#8e795e] mb-2">
                {DOMESTIC_HOTEL_COUNT} Hotels · {DOMESTIC_CITY_COUNT} Cities
              </p>
              <h2 className="font-serif text-3xl font-light text-[#0f0f0f] mb-2">
                India / Domestic Hotels &amp; Resorts
              </h2>
              <p className="text-sm text-[#555555] leading-relaxed mb-6">
                Explore all {DOMESTIC_HOTEL_COUNT} curated hotels city by city across {DOMESTIC_CITY_COUNT} Indian destinations with interactive city filters, sorting, galleries, and dedicated detail pages.
              </p>
            </div>
            <span className="btn-luxury-dark self-start">
              Browse Domestic Portfolio
            </span>
          </Link>

          <Link
            href="/international"
            className="group relative overflow-hidden border border-[#0f0f0f] bg-[#041126] text-white p-8 transition-colors flex flex-col justify-between"
          >
            <ResilientImage
              src="/images/destinations/international-hero.jpg"
              alt="International Hotels & Resorts"
              fill
              sizes="(max-width: 768px) 100vw, 50vw"
              className="object-cover opacity-45 transition-transform duration-700 group-hover:scale-105"
            />
            <div
              aria-hidden="true"
              className="absolute inset-0 bg-gradient-to-t from-[#041126]/92 via-[#041126]/75 to-[#041126]/60"
            />
            <div className="relative z-10">
              <p className="eyebrow text-white/80 mb-2">
                {INTL_HOTEL_COUNT} Hotels · {INTL_COUNTRY_COUNT} Countries · 6 Continents
              </p>
              <h2 className="font-serif text-3xl font-light text-white mb-2">
                International Hotels &amp; Resorts
              </h2>
              <p className="text-sm text-white/85 leading-relaxed mb-6">
                Browse all {INTL_HOTEL_COUNT} global resorts and city hotels filtered by continent and country across Asia, Europe, America, Africa, Oceania, and the Middle East.
              </p>
            </div>
            <span className="btn-luxury-light self-start relative z-10">
              Browse International Portfolio
            </span>
          </Link>
        </div>
      </div>

      <DestinationsDirectory
        initialScope={params.scope}
        initialRegion={params.region}
        initialCity={params.city}
        initialTheme={params.theme}
        initialSetting={params.setting}
        initialQuery={params.q}
        initialAmenity={params.amenity}
      />
    </div>
  );
}
