import React from "react";
import type { Metadata } from "next";
import Link from "next/link";
import Image from "next/image";
import { ArrowRight } from "lucide-react";
import { PROPERTIES } from "@/data/properties";
import {
  ALL_CATALOG_HOTELS,
  getHotelDetailHref,
} from "@/data/destinationsCatalog";
import { StaysInquiryForm } from "@/components/stays/StaysInquiryForm";

export const metadata: Metadata = {
  title: "Check Availability & Bespoke Reservations",
  description:
    "Explore suite rates and submit a bespoke stay request with our Fairmont Club International Travel Curators.",
};

export default async function StaysPage({
  searchParams,
}: {
  searchParams: Promise<{
    destination?: string;
    checkIn?: string;
    checkOut?: string;
    adults?: string;
    children?: string;
    suites?: string;
    safari?: string;
    stay?: string;
    package?: string;
    activity?: string;
    type?: string;
  }>;
}) {
  const params = await searchParams;
  const selectedSlug = params.destination || "";
  const packageName = params.package || "";
  const activityName = params.activity || "";
  const packageType = params.type || "";

  const matchedCatalogHotel = ALL_CATALOG_HOTELS.find(
    (h) =>
      (selectedSlug && h.slug === selectedSlug) ||
      (packageName && h.name.toLowerCase() === packageName.toLowerCase())
  );

  const safariPref = params.safari
    ? params.stay
      ? `Wildlife Safari Inquiry: ${params.safari} — ${params.stay}`
      : `Wildlife Safari Inquiry: ${params.safari}`
    : activityName
      ? `Activity Booking Inquiry: ${activityName}`
      : packageName
        ? `${packageType || "Curated"} Booking Inquiry: ${packageName}`
        : "";
  const matchingProperties = selectedSlug
    ? PROPERTIES.filter((p) => p.slug === selectedSlug)
    : matchedCatalogHotel
      ? []
      : PROPERTIES;

  const checkIn = params.checkIn || "2027-06-12";
  const checkOut = params.checkOut || "2027-06-16";
  const adults = Number(params.adults || 2);
  const children = Number(params.children || 0);
  const suites = Number(params.suites || 1);

  return (
    <div className="pt-28 lg:pt-36 bg-white">
      <div className="max-w-[1440px] mx-auto px-5 sm:px-8 lg:px-12 pb-12 border-b border-[#e5e2dc]">
        <p className="eyebrow text-[#9a8468] mb-4">
          Reservations &amp; Curated Stays
        </p>
        <h1 className="font-serif text-4xl sm:text-5xl font-light text-[#1a1a1a] mb-4">
          Availability &amp; Bespoke Inquiry
        </h1>
        <p className="text-sm sm:text-base text-[#555555] max-w-2xl">
          Showing indicative seasonal rates for{" "}
          <span className="text-[#1a1a1a] font-medium">
            {adults + children} {adults + children === 1 ? "guest" : "guests"}
          </span>{" "}
          across{" "}
          <span className="text-[#1a1a1a] font-medium">
            {suites} {suites === 1 ? "suite" : "suites"}
          </span>{" "}
          ({checkIn} to {checkOut}). Submit your request below for direct concierge confirmation via{" "}
          <span className="text-[#1a1a1a] font-medium">sales@fairmontclub.com</span>.
        </p>
      </div>

      <div className="max-w-[1440px] mx-auto px-5 sm:px-8 lg:px-12 py-16 grid grid-cols-1 lg:grid-cols-12 gap-14">
        {/* Matching Sanctuaries */}
        <div className="lg:col-span-7 space-y-8">
          <div className="flex items-center justify-between">
            <h2 className="font-serif text-2xl font-light text-[#1a1a1a]">
              {matchedCatalogHotel || selectedSlug
                ? "Selected Property"
                : "Available Portfolio"}
            </h2>
            {(selectedSlug || matchedCatalogHotel) && (
              <Link href="/stays" className="link-underline text-[#1a1a1a]">
                Show All Sanctuaries
              </Link>
            )}
          </div>

          {matchedCatalogHotel && (
            <div className="grid grid-cols-1 sm:grid-cols-12 border border-[#e5e2dc] bg-white">
              <div className="sm:col-span-5 relative aspect-[4/3] sm:aspect-auto min-h-[220px] bg-[#f4f2ef]">
                <img
                  src={matchedCatalogHotel.primaryImage}
                  alt={matchedCatalogHotel.name}
                  className="w-full h-full object-cover"
                />
              </div>
              <div className="sm:col-span-7 p-6 sm:p-8 flex flex-col justify-between">
                <div>
                  <p className="text-[10px] uppercase tracking-[0.2em] text-[#9a8468] mb-1.5">
                    {matchedCatalogHotel.location} ·{" "}
                    {matchedCatalogHotel.scope === "domestic"
                      ? "India"
                      : matchedCatalogHotel.continent}
                  </p>
                  <h3 className="font-serif text-2xl font-light text-[#1a1a1a] mb-2">
                    {matchedCatalogHotel.name}
                  </h3>
                  <p className="text-sm text-[#555555] leading-relaxed mb-4 line-clamp-3">
                    {matchedCatalogHotel.excerpt}
                  </p>
                </div>
                <div className="pt-4 border-t border-[#e5e2dc] flex items-center justify-between gap-4">
                  <span className="text-xs text-[#6b6b6b]">
                    {matchedCatalogHotel.address}
                  </span>
                  <Link
                    href={getHotelDetailHref(matchedCatalogHotel)}
                    className="link-underline text-[#1a1a1a] shrink-0"
                  >
                    View Property <ArrowRight className="w-3.5 h-3.5" />
                  </Link>
                </div>
              </div>
            </div>
          )}

          {matchingProperties.map((prop) => (
            <div
              key={prop.slug}
              className="grid grid-cols-1 sm:grid-cols-12 border border-[#e5e2dc] bg-white"
            >
              <div className="sm:col-span-5 relative aspect-[4/3] sm:aspect-auto min-h-[220px] bg-[#f4f2ef]">
                <Image
                  src={prop.image}
                  alt={prop.name}
                  fill
                  sizes="(max-width: 640px) 100vw, 280px"
                  className="object-cover"
                />
              </div>
              <div className="sm:col-span-7 p-6 sm:p-8 flex flex-col justify-between">
                <div>
                  <p className="text-[10px] uppercase tracking-[0.2em] text-[#9a8468] mb-1.5">
                    {prop.eyebrow}
                  </p>
                  <h3 className="font-serif text-2xl font-light text-[#1a1a1a] mb-2">
                    {prop.name}
                  </h3>
                  <p className="text-sm text-[#555555] leading-relaxed mb-4">
                    {prop.tagline}
                  </p>
                </div>
                <div className="pt-4 border-t border-[#e5e2dc] flex items-center justify-between gap-4">
                  <div>
                    <span className="block text-[10px] uppercase tracking-[0.18em] text-[#6b6b6b]">
                      Rates &amp; Availability
                    </span>
                    <span className="font-serif text-lg text-[#1a1a1a]">
                      {prop.rateDisplay}
                    </span>
                  </div>
                  <Link
                    href={`/destinations/${prop.slug}`}
                    className="link-underline text-[#1a1a1a]"
                  >
                    View Sanctuary <ArrowRight className="w-3.5 h-3.5" />
                  </Link>
                </div>
              </div>
            </div>
          ))}
        </div>

        {/* Concierge Request Form */}
        <div className="lg:col-span-5">
          <StaysInquiryForm
            initialDestination={selectedSlug}
            initialCheckIn={checkIn}
            initialCheckOut={checkOut}
            initialNotes={safariPref}
          />
        </div>
      </div>
    </div>
  );
}
