import React from "react";
import type { Metadata } from "next";
import Link from "next/link";
import { VOYAGES } from "@/data/editorial";
import { ResilientImage } from "@/components/ResilientImage";

export const metadata: Metadata = {
  title: "Private Jet & Yacht Voyages",
  description:
    "Explore bespoke around-the-world private air expeditions and intimate Mediterranean & Caribbean superyacht sailings.",
};

export default function VoyagesPage() {
  return (
    <div className="pt-28 lg:pt-36 bg-[#0a0a0a] text-white">
      <div className="max-w-[1440px] mx-auto px-5 sm:px-8 lg:px-12 pb-16 border-b border-[#242424]">
        <p className="eyebrow text-[#9a8468] mb-4">Bespoke Air &amp; Sea</p>
        <h1 className="font-serif text-4xl sm:text-5xl lg:text-6xl font-light max-w-3xl leading-[1.1] mb-5">
          Fairmont Club Voyages
        </h1>
        <p className="text-base text-[#b5b5b5] max-w-2xl leading-relaxed">
          Seamless multi-destination travel aboard custom long-range aircraft and ninety-five-suite ocean vessels—extending Fairmont Club International hospitality to sky and sea.
        </p>
      </div>

      <div className="max-w-[1440px] mx-auto px-5 sm:px-8 lg:px-12 py-20 space-y-28">
        {VOYAGES.map((voyage) => (
          <section
            key={voyage.id}
            id={voyage.id}
            className="grid grid-cols-1 lg:grid-cols-12 gap-14 items-center"
          >
            <div className="lg:col-span-7 relative aspect-[16/10] bg-[#171717] overflow-hidden">
              <ResilientImage
                src={voyage.image}
                alt={voyage.title}
                fill
                priority
                sizes="(max-width: 1024px) 100vw, 56vw"
                className="object-cover"
              />
            </div>
            <div className="lg:col-span-5">
              <p className="eyebrow text-[#9a8468] mb-3">{voyage.eyebrow}</p>
              <h2 className="font-serif text-3xl sm:text-4xl font-light mb-3">
                {voyage.title}
              </h2>
              <p className="font-serif italic text-lg text-[#d8d4cd] mb-5">
                {voyage.subtitle}
              </p>
              <p className="text-sm text-[#b5b5b5] leading-relaxed mb-8">
                {voyage.description}
              </p>

              <div className="grid grid-cols-3 gap-4 border-t border-b border-[#242424] py-5 mb-8">
                {voyage.stats.map((s) => (
                  <div key={s.label}>
                    <span className="block font-serif text-xl">{s.value}</span>
                    <span className="block text-[10px] uppercase tracking-[0.18em] text-[#8c8c8c] mt-1">
                      {s.label}
                    </span>
                  </div>
                ))}
              </div>

              <div className="border border-[#262626] bg-[#121212] p-6 mb-8">
                <p className="text-[10px] uppercase tracking-[0.2em] text-[#9a8468] mb-1">
                  2027 Flagship Departure
                </p>
                <p className="font-serif text-xl mb-1">{voyage.featuredItinerary.name}</p>
                <p className="text-xs text-[#a3a3a3] mb-2">
                  {voyage.featuredItinerary.dates} · {voyage.featuredItinerary.route}
                </p>
                <p className="text-xs text-white">{voyage.featuredItinerary.rate}</p>
              </div>

              <Link href="/stays" className="btn-luxury-light">
                Request Voyage Dossier
              </Link>
            </div>
          </section>
        ))}
      </div>
    </div>
  );
}
