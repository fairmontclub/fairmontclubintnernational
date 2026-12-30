import React from "react";
import type { Metadata } from "next";
import Link from "next/link";
import { ResilientImage } from "@/components/ResilientImage";

export const metadata: Metadata = {
  title: "Holiday Villas & Chalet Stay Arrangements",
  description:
    "Discover multi-bedroom holiday villas, ski chalets, and resort suite stays arranged through Fairmont Club International's travel desk.",
};

export default function ResidencesPage() {
  return (
    <div className="pt-28 lg:pt-36 bg-[#f4f2ef]">
      <div className="max-w-[1440px] mx-auto px-5 sm:px-8 lg:px-12 pb-16 border-b border-[#d8d4cd]">
        <p className="eyebrow text-[#9a8468] mb-4">Villa &amp; Resort Arrangements</p>
        <h1 className="font-serif text-4xl sm:text-5xl lg:text-6xl font-light text-[#1a1a1a] max-w-3xl leading-[1.1] mb-5">
          Curated Villas &amp; Holiday Retreats
        </h1>
        <p className="text-base text-[#4a4a4a] max-w-2xl leading-relaxed">
          Book multi-bedroom coastal villas, mountain chalets, and spacious family resort suites arranged through our central travel desk with coordinated transfers and guest concierge support.
        </p>
      </div>

      <div className="max-w-[1440px] mx-auto px-5 sm:px-8 lg:px-12 py-20 space-y-20">
        <section id="rentals" className="grid grid-cols-1 lg:grid-cols-12 gap-12 items-center">
          <div className="lg:col-span-7 relative aspect-[16/10] bg-[#d8d4cd] overflow-hidden">
            <ResilientImage
              slot="residences-hero"
              alt="Cliffside private coastal villa"
              fill
              priority
              sizes="(max-width: 1024px) 100vw, 56vw"
              className="object-cover"
            />
          </div>
          <div className="lg:col-span-5 space-y-5">
            <p className="eyebrow text-[#9a8468]">Seasonal Villa Bookings</p>
            <h2 className="font-serif text-3xl sm:text-4xl font-light text-[#1a1a1a]">
              Private Retreats for Families &amp; Gatherings
            </h2>
            <p className="text-sm sm:text-base text-[#4a4a4a] leading-relaxed">
              Reserve multi-bedroom coastal villas and alpine chalets tailored to your travel dates and group size, coordinated end-to-end by our holiday desk.
            </p>
            <Link href="/stays" className="btn-luxury-dark inline-block">
              Inquire for Dates
            </Link>
          </div>
        </section>

        <section id="ownership" className="grid grid-cols-1 lg:grid-cols-12 gap-12 items-center pt-12 border-t border-[#d8d4cd]">
          <div className="lg:col-span-5 space-y-5 order-2 lg:order-1">
            <p className="eyebrow text-[#9a8468]">Family Holiday Privileges</p>
            <h2 className="font-serif text-3xl sm:text-4xl font-light text-[#1a1a1a]">
              Seamless Year-Round Stay Planning
            </h2>
            <p className="text-sm sm:text-base text-[#4a4a4a] leading-relaxed">
              Fairmont Club International acts exclusively as a travel &amp; holiday reservation desk, assisting members and guests with pre-arranged rooms, resort stays, and cruise bookings across destinations worldwide.
            </p>
            <Link href="/membership" className="btn-luxury-outline inline-block">
              Explore Holiday Membership
            </Link>
          </div>
          <div className="lg:col-span-7 relative aspect-[16/10] bg-[#d8d4cd] overflow-hidden order-1 lg:order-2">
            <ResilientImage
              slot="residences-urban"
              alt="Private residence salon interior"
              fill
              sizes="(max-width: 1024px) 100vw, 56vw"
              className="object-cover"
            />
          </div>
        </section>
      </div>
    </div>
  );
}
