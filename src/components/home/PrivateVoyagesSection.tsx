"use client";

import React, { useState } from "react";
import Link from "next/link";
import { ArrowRight } from "lucide-react";
import { VOYAGES } from "@/data/editorial";
import { ResilientImage } from "@/components/ResilientImage";

export function PrivateVoyagesSection() {
  const [activeId, setActiveId] = useState<"ocean-cruises" | "yachts">(
    "ocean-cruises"
  );
  const current = VOYAGES.find((v) => v.id === activeId) || VOYAGES[0];

  return (
    <section
      aria-labelledby="voyages-heading"
      className="bg-[#0a0a0a] text-white py-24 lg:py-32"
    >
      <div className="max-w-[1440px] mx-auto px-5 sm:px-8 lg:px-12">
        {/* Header & Mode Switcher */}
        <div className="flex flex-col lg:flex-row lg:items-end justify-between gap-8 pb-12 border-b border-[#242424]">
          <div className="max-w-2xl">
            <p className="eyebrow text-[#9a8468] mb-3">
              Signature Ocean Expeditions
            </p>
            <h2
              id="voyages-heading"
              className="font-serif text-3xl sm:text-4xl lg:text-[3.2rem] font-light leading-[1.12] text-white"
            >
              Curated Luxury Cruises
            </h2>
          </div>

          <div
            role="tablist"
            aria-label="Select voyage mode"
            className="flex items-center border border-[#2f2f2f]"
          >
            {VOYAGES.map((voyage) => {
              const active = voyage.id === activeId;
              return (
                <button
                  key={voyage.id}
                  type="button"
                  role="tab"
                  aria-selected={active}
                  onClick={() => setActiveId(voyage.id)}
                  className={`px-6 py-3.5 text-[11px] uppercase tracking-[0.2em] transition-colors cursor-pointer ${
                    active
                      ? "bg-white text-[#0a0a0a] font-medium"
                      : "bg-transparent text-[#a3a3a3] hover:text-white"
                  }`}
                >
                  {voyage.label}
                </button>
              );
            })}
          </div>
        </div>

        {/* Active Voyage Showcase */}
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-12 lg:gap-16 pt-14 items-center">
          <div className="lg:col-span-7 relative aspect-[16/10] w-full overflow-hidden bg-[#171717]">
            {current.video ? (
              <video
                src={current.video}
                poster={current.image}
                autoPlay
                muted
                loop
                playsInline
                preload="metadata"
                className="h-full w-full object-cover"
              />
            ) : (
              <ResilientImage
                src={current.image}
                alt={current.title}
                fill
                sizes="(max-width: 1024px) 100vw, 58vw"
                className="object-cover transition-opacity duration-700"
              />
            )}
          </div>

          <div className="lg:col-span-5">
            <p className="eyebrow text-[#9a8468] mb-3">{current.eyebrow}</p>
            <h3 className="font-serif text-3xl sm:text-4xl font-light leading-[1.14] text-white mb-3">
              {current.title}
            </h3>
            <p className="font-serif italic text-lg text-[#d8d4cd] mb-5">
              {current.subtitle}
            </p>
            <p className="text-sm text-[#b5b5b5] leading-relaxed mb-8">
              {current.description}
            </p>

            {/* 3-Column Architectural Stat Strip */}
            <div className="grid grid-cols-3 gap-4 border-t border-b border-[#242424] py-6 mb-8">
              {current.stats.map((stat) => (
                <div key={stat.label}>
                  <span className="block font-serif text-xl sm:text-2xl text-white">
                    {stat.value}
                  </span>
                  <span className="block text-[10px] uppercase tracking-[0.18em] text-[#8c8c8c] mt-1">
                    {stat.label}
                  </span>
                </div>
              ))}
            </div>

            {/* Featured Itinerary Box */}
            <div className="border border-[#262626] bg-[#121212] p-5 mb-8">
              <p className="text-[10px] uppercase tracking-[0.2em] text-[#9a8468] mb-1">
                Featured 2027 Departure
              </p>
              <p className="font-serif text-xl text-white mb-1">
                {current.featuredItinerary.name}
              </p>
              <p className="text-xs text-[#a3a3a3] mb-2">
                {current.featuredItinerary.dates} · {current.featuredItinerary.route}
              </p>
              <p className="text-xs text-[#d8d4cd]">
                {current.featuredItinerary.rate}
              </p>
            </div>

            <div className="flex flex-wrap items-center gap-4">
              <Link href={`/voyages#${current.id}`} className="btn-luxury-light">
                Explore {current.label}
              </Link>
              <Link
                href="/stays"
                className="link-underline text-white/85 hover:text-white"
              >
                Request Dossier <ArrowRight className="w-3.5 h-3.5" />
              </Link>
            </div>
          </div>
        </div>
      </div>
    </section>
  );
}
