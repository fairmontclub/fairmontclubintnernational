import React from "react";
import type { Metadata } from "next";
import Link from "next/link";
import Image from "next/image";
import { ArrowRight, Compass, Globe, Hotel, MapPin } from "lucide-react";
import { ResilientImage } from "@/components/ResilientImage";
import { PROPERTIES } from "@/data/properties";
import {
  ALL_CATALOG_HOTELS,
  TOTAL_CATALOG_COUNT,
  getHotelDetailHref,
} from "@/data/destinationsCatalog";
import { StaysInquiryForm } from "@/components/stays/StaysInquiryForm";

export const metadata: Metadata = {
  title: "Check Stay Availability & Reservations | Fairmont Club International",
  description:
    "Check hotel & resort availability and submit a stay booking request with Fairmont Club International's travel desk.",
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

  // If a curated destination slug was passed, show that single hotel; otherwise show a crisp 6-card grid (no 12-card vertical overflow!)
  const matchedCurated = selectedSlug
    ? PROPERTIES.filter((p) => p.slug === selectedSlug)
    : [];
  const featuredDestinations =
    matchedCurated.length > 0 ? matchedCurated : PROPERTIES.slice(0, 6);

  const hasExplicitSearch = Boolean(
    selectedSlug || params.checkIn || params.checkOut || activityName || packageName || params.safari
  );

  const checkIn = params.checkIn || "";
  const checkOut = params.checkOut || "";
  const adults = Number(params.adults || 2);
  const children = Number(params.children || 0);
  const suites = Number(params.suites || 1);

  return (
    <div className="min-h-screen bg-[#faf8f4] text-[#141b2d] pt-24 lg:pt-28 pb-24">
      {/* Header Band with Resort Background Photo */}
      <section className="relative overflow-hidden bg-[#141b2d] text-white border-b border-[#b08d57]/30">
        <ResilientImage
          slot="hero-2"
          alt="Luxury coastal resort infinity pool and cabanas"
          fill
          priority
          sizes="100vw"
          className="object-cover opacity-50"
        />
        <div
          aria-hidden="true"
          className="absolute inset-0 bg-gradient-to-r from-[#0d1322]/92 via-[#141b2d]/80 to-[#141b2d]/62"
        />
        <div className="relative z-10 max-w-[1320px] mx-auto px-5 sm:px-8 lg:px-12 py-12 sm:py-16">
          <p className="text-[11px] uppercase tracking-[0.22em] text-[#d6b884] font-semibold mb-2">
            Reservations &amp; Curated Stays
          </p>
          <h1 className="font-serif text-3xl sm:text-5xl font-light text-white leading-[1.1] mb-3">
            Check Availability &amp; Reserve Your Stay
          </h1>
          {hasExplicitSearch ? (
            <p className="text-sm sm:text-base text-[#cbd5e1] max-w-2xl leading-relaxed">
              Prepared for{" "}
              <strong className="text-white">
                {adults + children} {adults + children === 1 ? "guest" : "guests"}
              </strong>{" "}
              across{" "}
              <strong className="text-white">
                {suites} {suites === 1 ? "room" : "rooms"}
              </strong>
              {checkIn && checkOut ? ` (${checkIn} to ${checkOut})` : ""}. Submit the form alongside to receive confirmed options from{" "}
              <span className="text-[#8be0d2] font-medium">sales@fairmontclub.com</span>.
            </p>
          ) : (
            <p className="text-sm sm:text-base text-[#cbd5e1] max-w-2xl leading-relaxed">
              Select a destination or share your travel dates below. Our central travel desk confirms hotel &amp; resort availability across India and 120+ countries via{" "}
              <span className="text-[#8be0d2] font-medium">sales@fairmontclub.com</span>.
            </p>
          )}
        </div>
      </section>

      {/* Balanced 2-Column Content: Left Compact Grid + Right Sticky Form */}
      <div className="max-w-[1320px] mx-auto px-5 sm:px-8 lg:px-12 mt-10 grid grid-cols-1 lg:grid-cols-12 gap-8 lg:gap-10 items-start">
        {/* Left Side: Selected Property OR Compact 2-Column Destinations Grid */}
        <div className="lg:col-span-7 space-y-6">
          <div className="flex flex-wrap items-center justify-between gap-3">
            <h2 className="font-serif text-2xl sm:text-3xl font-light text-[#141b2d]">
              {matchedCatalogHotel || matchedCurated.length > 0
                ? "Selected Hotel / Destination"
                : "Popular Holiday Destinations"}
            </h2>
            {selectedSlug || matchedCatalogHotel ? (
              <Link
                href="/stays"
                className="text-xs font-semibold uppercase tracking-[0.14em] text-[#0f6b5e] hover:underline"
              >
                Show All Featured Stays →
              </Link>
            ) : (
              <Link
                href="/destinations"
                className="text-xs font-semibold uppercase tracking-[0.14em] text-[#0f6b5e] hover:underline"
              >
                Browse All {TOTAL_CATALOG_COUNT}+ Hotels →
              </Link>
            )}
          </div>

          {matchedCatalogHotel ? (
            <div className="rounded-2xl overflow-hidden border border-[#e6dfd3] bg-white shadow-sm grid grid-cols-1 sm:grid-cols-12">
              <div className="sm:col-span-5 relative aspect-[4/3] sm:aspect-auto min-h-[220px] bg-[#141b2d]">
                <img
                  src={matchedCatalogHotel.primaryImage}
                  alt={matchedCatalogHotel.name}
                  className="w-full h-full object-cover"
                />
              </div>
              <div className="sm:col-span-7 p-6 flex flex-col justify-between">
                <div>
                  <p className="text-[10px] uppercase tracking-[0.2em] text-[#0f6b5e] font-semibold mb-1.5">
                    {matchedCatalogHotel.location} ·{" "}
                    {matchedCatalogHotel.scope === "domestic"
                      ? "India"
                      : matchedCatalogHotel.continent}
                  </p>
                  <h3 className="font-serif text-2xl text-[#141b2d] mb-2">
                    {matchedCatalogHotel.name}
                  </h3>
                  <p className="text-sm text-[#475569] leading-relaxed mb-4 line-clamp-3">
                    {matchedCatalogHotel.excerpt}
                  </p>
                </div>
                <div className="pt-4 border-t border-[#efe9de] flex items-center justify-between gap-4">
                  <span className="text-xs text-[#64748b] truncate">
                    {matchedCatalogHotel.address}
                  </span>
                  <Link
                    href={getHotelDetailHref(matchedCatalogHotel)}
                    className="inline-flex items-center gap-1.5 text-xs font-semibold uppercase tracking-[0.12em] text-[#0f6b5e] hover:underline shrink-0"
                  >
                    <span>View Hotel</span>
                    <ArrowRight className="w-3.5 h-3.5" />
                  </Link>
                </div>
              </div>
            </div>
          ) : (
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-5">
              {featuredDestinations.map((prop) => (
                <article
                  key={prop.slug}
                  className={`group rounded-2xl border border-[#e6dfd3] bg-white overflow-hidden shadow-sm hover:shadow-md transition-all flex flex-col justify-between ${
                    featuredDestinations.length === 1 ? "sm:col-span-2" : ""
                  }`}
                >
                  <div>
                    <div className="relative aspect-[16/10] bg-[#141b2d] overflow-hidden">
                      <Image
                        src={prop.image}
                        alt={prop.name}
                        fill
                        sizes="(max-width: 640px) 100vw, 360px"
                        className="object-cover transition-transform duration-700 group-hover:scale-105"
                      />
                    </div>
                    <div className="p-5">
                      <p className="text-[10px] uppercase tracking-[0.18em] text-[#0f6b5e] font-semibold mb-1 flex items-center gap-1">
                        <MapPin className="w-3 h-3 shrink-0" />
                        <span>{prop.location} · {prop.country}</span>
                      </p>
                      <h3 className="font-serif text-xl text-[#141b2d] mb-1.5">
                        {prop.name}
                      </h3>
                      <p className="text-xs text-[#475569] leading-relaxed line-clamp-2">
                        {prop.tagline}
                      </p>
                    </div>
                  </div>
                  <div className="px-5 pb-4 pt-3 border-t border-[#efe9de] flex items-center justify-between">
                    <span className="text-[11px] font-medium text-[#64748b]">
                      {prop.seasonWindow}
                    </span>
                    <Link
                      href={`/destinations/${prop.slug}`}
                      className="inline-flex items-center gap-1 text-xs font-semibold text-[#141b2d] hover:text-[#0f6b5e]"
                    >
                      <span>View Hotel</span>
                      <ArrowRight className="w-3.5 h-3.5" />
                    </Link>
                  </div>
                </article>
              ))}
            </div>
          )}

          {/* Quick Directory & Service Cards so Left & Right columns balance naturally */}
          <div className="grid grid-cols-1 sm:grid-cols-3 gap-4 pt-2">
            <Link
              href="/india"
              className="rounded-xl border border-[#e6dfd3] bg-white p-4 hover:border-[#0f6b5e] transition-colors flex items-center gap-3"
            >
              <Hotel className="w-5 h-5 text-[#0f6b5e] shrink-0" />
              <div>
                <span className="block text-xs font-bold text-[#141b2d]">India Hotels</span>
                <span className="text-[11px] text-[#64748b]">Domestic resorts</span>
              </div>
            </Link>
            <Link
              href="/international"
              className="rounded-xl border border-[#e6dfd3] bg-white p-4 hover:border-[#0f6b5e] transition-colors flex items-center gap-3"
            >
              <Globe className="w-5 h-5 text-[#b08d57] shrink-0" />
              <div>
                <span className="block text-xs font-bold text-[#141b2d]">Global Resorts</span>
                <span className="text-[11px] text-[#64748b]">Worldwide hotels</span>
              </div>
            </Link>
            <Link
              href="/travel-desk"
              className="rounded-xl border border-[#e6dfd3] bg-white p-4 hover:border-[#0f6b5e] transition-colors flex items-center gap-3"
            >
              <Compass className="w-5 h-5 text-[#141b2d] shrink-0" />
              <div>
                <span className="block text-xs font-bold text-[#141b2d]">Travel Desk</span>
                <span className="text-[11px] text-[#64748b]">Flights &amp; packages</span>
              </div>
            </Link>
          </div>
        </div>

        {/* Right Side: Sticky Booking Inquiry Form (zero empty bottom space) */}
        <div className="lg:col-span-5 lg:sticky lg:top-28">
          <StaysInquiryForm
            initialDestination={selectedSlug}
            initialCheckIn={checkIn}
            initialCheckOut={checkOut}
            initialAdults={adults}
            initialChildren={children}
            initialSuites={suites}
            initialNotes={safariPref}
          />
        </div>
      </div>
    </div>
  );
}
