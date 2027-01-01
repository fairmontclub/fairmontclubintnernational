import React from "react";
import type { Metadata } from "next";
import Link from "next/link";
import { Anchor, ArrowRight, Check, Compass, ShieldCheck, Sparkles } from "lucide-react";
import { VOYAGES } from "@/data/editorial";
import { ResilientImage } from "@/components/ResilientImage";

export const metadata: Metadata = {
  title: "Luxury Ocean Cruises — Fjord & Sea Holidays",
  description:
    "Explore ocean cruise holidays, balcony cabins, onboard dining, and guided shore excursions arranged through Fairmont Club International.",
};

const CRUISE_INCLUSIONS = [
  "Ocean-view & private balcony suite accommodations",
  "All-day gourmet dining & specialty deck restaurants",
  "Shore excursions, port shuttles & guided coastal walks",
  "Onboard thermal spa, infinity deck pool & live evenings",
];

export default function VoyagesPage() {
  return (
    <div className="bg-[#0a0a0a] text-white">
      {/* Full-Width Autoplay Cruise Video Showcase Hero */}
      <section className="relative min-h-[78vh] w-full overflow-hidden flex items-end pt-28 pb-16 lg:pb-24 border-b border-[#242424]">
        <video
          src="/videos/cruise-voyage.mp4"
          autoPlay
          muted
          loop
          playsInline
          preload="auto"
          className="absolute inset-0 h-full w-full object-cover object-center"
        />
        <div
          aria-hidden="true"
          className="absolute inset-0 bg-gradient-to-t from-[#0a0a0a] via-[#0a0a0a]/45 to-black/30"
        />

        <div className="relative z-10 max-w-[1440px] w-full mx-auto px-5 sm:px-8 lg:px-12">
          <div className="inline-flex items-center gap-2 rounded-full border border-[#d6b884]/45 bg-black/45 backdrop-blur-md px-4 py-1.5 text-[10px] font-semibold uppercase tracking-[0.22em] text-[#f0dfc2] mb-5">
            <Anchor className="w-3.5 h-3.5 text-[#d6b884]" />
            <span>Signature Ocean Cruises</span>
          </div>
          <h1 className="font-serif text-4xl sm:text-5xl lg:text-6xl font-light max-w-3xl leading-[1.08] mb-5 text-white">
            Luxury Ocean Cruises
          </h1>
          <p className="text-sm sm:text-base text-[#d8d4cd] max-w-2xl leading-relaxed mb-8">
            Sail past dramatic Norwegian fjords, azure Mediterranean bays, Indian Ocean atolls, and Arabian Gulf skylines aboard curated all-suite ocean vessels.
          </p>

          <div className="flex flex-wrap items-center gap-4">
            <Link
              href="/stays?package=Fairmont+Club+Luxury+Cruise&type=Cruise"
              className="btn-luxury-light inline-flex items-center gap-2"
            >
              <span>Book Your Cruise</span>
              <ArrowRight className="w-4 h-4" />
            </Link>
            <a
              href="#itineraries"
              className="rounded-full border border-white/35 bg-black/35 backdrop-blur-sm px-6 py-3 text-[11px] font-medium uppercase tracking-[0.2em] text-white hover:bg-white hover:text-black transition-colors"
            >
              Explore Cruise Routes
            </a>
          </div>
        </div>
      </section>

      {/* Onboard Cruise Highlights Strip */}
      <section className="max-w-[1440px] mx-auto px-5 sm:px-8 lg:px-12 py-12 border-b border-[#242424]">
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-6">
          {CRUISE_INCLUSIONS.map((item) => (
            <div
              key={item}
              className="flex items-start gap-3 rounded-xl border border-[#242424] bg-[#121212] p-5"
            >
              <Check className="w-4 h-4 text-[#d6b884] shrink-0 mt-0.5" />
              <span className="text-xs sm:text-sm text-[#d8d4cd] leading-relaxed">
                {item}
              </span>
            </div>
          ))}
        </div>
      </section>

      {/* Curated Cruise Itineraries */}
      <div
        id="itineraries"
        className="max-w-[1440px] mx-auto px-5 sm:px-8 lg:px-12 py-20 space-y-24"
      >
        {VOYAGES.map((voyage, idx) => (
          <section
            key={voyage.id}
            id={voyage.id}
            className="grid grid-cols-1 lg:grid-cols-12 gap-12 lg:gap-14 items-center"
          >
            <div
              className={`lg:col-span-7 relative aspect-[16/10] bg-[#171717] overflow-hidden rounded-xl border border-[#262626] ${
                idx % 2 === 1 ? "lg:order-2" : ""
              }`}
            >
              {idx === 0 && voyage.video ? (
                <video
                  src={voyage.video}
                  autoPlay
                  muted
                  loop
                  playsInline
                  preload="metadata"
                  className="h-full w-full object-cover"
                />
              ) : (
                <ResilientImage
                  src={voyage.image}
                  alt={voyage.title}
                  fill
                  sizes="(max-width: 1024px) 100vw, 56vw"
                  className="object-cover"
                />
              )}
            </div>

            <div className={`lg:col-span-5 ${idx % 2 === 1 ? "lg:order-1" : ""}`}>
              <p className="eyebrow text-[#9a8468] mb-3">{voyage.eyebrow}</p>
              <h2 className="font-serif text-3xl sm:text-4xl font-light mb-3">
                {voyage.title}
              </h2>
              <p className="font-serif italic text-lg text-[#d8d4cd] mb-5">
                {voyage.subtitle}
              </p>
              <p className="text-sm text-[#b5b5b5] leading-relaxed mb-6">
                {voyage.description}
              </p>

              {voyage.highlights && voyage.highlights.length > 0 && (
                <ul className="space-y-2 mb-7">
                  {voyage.highlights.map((hl) => (
                    <li
                      key={hl}
                      className="flex items-center gap-2.5 text-xs sm:text-sm text-[#d8d4cd]"
                    >
                      <Sparkles className="w-3.5 h-3.5 text-[#d6b884] shrink-0" />
                      <span>{hl}</span>
                    </li>
                  ))}
                </ul>
              )}

              <div className="grid grid-cols-3 gap-4 border-t border-b border-[#242424] py-5 mb-7">
                {voyage.stats.map((s) => (
                  <div key={s.label}>
                    <span className="block font-serif text-xl">{s.value}</span>
                    <span className="block text-[10px] uppercase tracking-[0.18em] text-[#8c8c8c] mt-1">
                      {s.label}
                    </span>
                  </div>
                ))}
              </div>

              <div className="border border-[#262626] bg-[#121212] p-6 mb-7 rounded-xl">
                <p className="text-[10px] uppercase tracking-[0.2em] text-[#9a8468] mb-1">
                  Featured Cruise Route
                </p>
                <p className="font-serif text-xl mb-1">
                  {voyage.featuredItinerary.name}
                </p>
                <p className="text-xs text-[#a3a3a3] mb-2">
                  {voyage.featuredItinerary.dates} ·{" "}
                  {voyage.featuredItinerary.route}
                </p>
                <p className="text-xs text-white flex items-center gap-1.5">
                  <ShieldCheck className="w-3.5 h-3.5 text-[#d6b884]" />
                  <span>{voyage.featuredItinerary.rate}</span>
                </p>
              </div>

              <div className="flex flex-wrap items-center gap-3">
                <Link
                  href={`/stays?package=${encodeURIComponent(
                    voyage.featuredItinerary.name
                  )}&type=Cruise`}
                  className="btn-luxury-light inline-flex items-center gap-2"
                >
                  <span>Book This Cruise</span>
                  <ArrowRight className="w-4 h-4" />
                </Link>
                <Link
                  href="/activities"
                  className="inline-flex items-center gap-1.5 text-xs uppercase tracking-[0.16em] text-[#d6b884] hover:text-white px-3 py-2 transition-colors"
                >
                  <Compass className="w-3.5 h-3.5" />
                  <span>Shore Activities</span>
                </Link>
              </div>
            </div>
          </section>
        ))}
      </div>

      {/* Cruise Cabin & Onboard Experience Details */}
      <section className="max-w-[1440px] mx-auto px-5 sm:px-8 lg:px-12 pb-20">
        <div className="rounded-2xl border border-[#262626] bg-[#121212] p-8 sm:p-10">
          <p className="eyebrow text-[#9a8468] mb-2">Onboard Cruise Specifications</p>
          <h2 className="font-serif text-3xl sm:text-4xl font-light text-white mb-6">
            Suite Categories, Dining &amp; Embarkation Details
          </h2>
          <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
            <div className="rounded-xl border border-[#242424] bg-[#0a0a0a] p-6">
              <p className="text-[11px] uppercase tracking-[0.18em] text-[#d6b884] mb-2">
                01 · Suites &amp; Staterooms
              </p>
              <h3 className="font-serif text-xl text-white mb-2">
                Ocean Balcony &amp; Family Cabins
              </h3>
              <p className="text-xs sm:text-sm text-[#b5b5b5] leading-relaxed">
                Panoramic sea-view verandahs, private ocean suites, connecting family staterooms, and dedicated cabin concierge service throughout your sailing.
              </p>
            </div>
            <div className="rounded-xl border border-[#242424] bg-[#0a0a0a] p-6">
              <p className="text-[11px] uppercase tracking-[0.18em] text-[#d6b884] mb-2">
                02 · Culinary &amp; Evening Decks
              </p>
              <h3 className="font-serif text-xl text-white mb-2">
                All-Inclusive Global Dining
              </h3>
              <p className="text-xs sm:text-sm text-[#b5b5b5] leading-relaxed">
                Specialty multi-cuisine oceanfront dining, Indian &amp; Continental curated menus, live acoustic deck lounges, thermal spa suites, and infinity pools.
              </p>
            </div>
            <div className="rounded-xl border border-[#242424] bg-[#0a0a0a] p-6">
              <p className="text-[11px] uppercase tracking-[0.18em] text-[#d6b884] mb-2">
                03 · Shore Excursions
              </p>
              <h3 className="font-serif text-xl text-white mb-2">
                Port Transfers &amp; Guided Walks
              </h3>
              <p className="text-xs sm:text-sm text-[#b5b5b5] leading-relaxed">
                Pre-arranged airport-to-port chauffeur transfers, priority cruise boarding assistance, and guided island &amp; harbour excursions at every port of call.
              </p>
            </div>
          </div>
        </div>
      </section>
    </div>
  );
}
