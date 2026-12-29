import React from "react";
import type { Metadata } from "next";
import Link from "next/link";
import { ResilientImage } from "@/components/ResilientImage";

export const metadata: Metadata = {
  title: "Private Residences & Villa Rentals",
  description:
    "Discover multi-bedroom private villas, ski chalets, and turnkey residential stays with Fairmont Club estate care.",
};

export default function ResidencesPage() {
  return (
    <div className="pt-28 lg:pt-36 bg-[#f4f2ef]">
      <div className="max-w-[1440px] mx-auto px-5 sm:px-8 lg:px-12 pb-16 border-b border-[#d8d4cd]">
        <p className="eyebrow text-[#9a8468] mb-4">Private Residences</p>
        <h1 className="font-serif text-4xl sm:text-5xl lg:text-6xl font-light text-[#1a1a1a] max-w-3xl leading-[1.1] mb-5">
          Architectural Estates in Solitude
        </h1>
        <p className="text-base text-[#4a4a4a] max-w-2xl leading-relaxed">
          Available for seasonal villa rentals or turnkey private stays—every residence grants seamless access to Fairmont Club chefs, thermal sanctuaries, and twenty-four-hour estate stewardship.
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
            <p className="eyebrow text-[#9a8468]">Extended Villa Rentals</p>
            <h2 className="font-serif text-3xl sm:text-4xl font-light text-[#1a1a1a]">
              Private Retreats for Families &amp; Gatherings
            </h2>
            <p className="text-sm sm:text-base text-[#4a4a4a] leading-relaxed">
              Reserve three- to seven-bedroom coastal villas and alpine chalets pre-stocked to your preferences, accompanied by a dedicated house manager and private chef.
            </p>
            <Link href="/stays" className="btn-luxury-dark inline-block">
              Inquire for Dates
            </Link>
          </div>
        </section>

        <section id="ownership" className="grid grid-cols-1 lg:grid-cols-12 gap-12 items-center pt-12 border-t border-[#d8d4cd]">
          <div className="lg:col-span-5 space-y-5 order-2 lg:order-1">
            <p className="eyebrow text-[#9a8468]">Residential Ownership</p>
            <h2 className="font-serif text-3xl sm:text-4xl font-light text-[#1a1a1a]">
              Turnkey Stewardship Year-Round
            </h2>
            <p className="text-sm sm:text-base text-[#4a4a4a] leading-relaxed">
              Owners enjoy effortless arrival preparation, bespoke interior conservation, and reciprocal privileges across our global hotel and yacht portfolio.
            </p>
            <Link href="/stays" className="btn-luxury-outline inline-block">
              Request Ownership Portfolio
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
