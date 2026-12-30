import React from "react";
import Link from "next/link";
import {
  ArrowRight,
  Building2,
  CalendarCheck2,
  HeartHandshake,
  Ship,
} from "lucide-react";
import { BRAND_COMMITMENT, type CommitmentPillar } from "@/data/editorial";
import { ResilientImage } from "@/components/ResilientImage";

const PILLAR_ICONS: Record<CommitmentPillar["id"], React.ReactNode> = {
  hospitality: <Building2 className="w-4 h-4 stroke-[1.5]" />,
  planning: <CalendarCheck2 className="w-4 h-4 stroke-[1.5]" />,
  cruises: <Ship className="w-4 h-4 stroke-[1.5]" />,
  "customer-centric": <HeartHandshake className="w-4 h-4 stroke-[1.5]" />,
};

export function CommitmentSection() {
  return (
    <section
      aria-labelledby="commitment-heading"
      className="bg-[#f8f7f5] py-24 lg:py-32 border-t border-b border-[#e5e2dc]"
    >
      <div className="max-w-[1440px] mx-auto px-5 sm:px-8 lg:px-12 grid grid-cols-1 lg:grid-cols-12 gap-12 lg:gap-16 items-center">
        {/* Left Column: Brand Commitment & Four Pillars */}
        <div className="lg:col-span-7">
          <p className="eyebrow text-[#8e795e] mb-3">
            {BRAND_COMMITMENT.eyebrow}
          </p>
          <h2
            id="commitment-heading"
            className="font-serif text-3xl sm:text-4xl lg:text-[2.85rem] font-light text-[#0f0f0f] leading-[1.14] mb-6"
          >
            {BRAND_COMMITMENT.title}
          </h2>
          <p className="text-sm sm:text-[15px] text-[#4a4a4a] leading-relaxed mb-10 max-w-2xl">
            {BRAND_COMMITMENT.description}
          </p>

          {/* 4 Structured Pillars */}
          <div className="divide-y divide-[#e5e2dc] border-t border-b border-[#e5e2dc] mb-10">
            {BRAND_COMMITMENT.pillars.map((pillar) => (
              <div
                key={pillar.id}
                className="py-5 sm:py-6 flex items-start gap-5 group"
              >
                <div className="w-11 h-11 border border-[#d8d4cd] bg-white flex items-center justify-center text-[#8e795e] shrink-0 transition-colors duration-300 group-hover:border-[#0f0f0f] group-hover:text-[#0f0f0f]">
                  {PILLAR_ICONS[pillar.id]}
                </div>
                <div>
                  <h3 className="font-serif text-xl sm:text-[1.35rem] font-normal text-[#0f0f0f] mb-1">
                    {pillar.title}
                  </h3>
                  <p className="text-sm text-[#555555] leading-relaxed">
                    {pillar.description}
                  </p>
                </div>
              </div>
            ))}
          </div>

          <div className="flex flex-wrap items-center gap-6">
            <Link
              href={BRAND_COMMITMENT.ctaHref}
              className="btn-luxury-dark inline-flex items-center gap-2.5"
            >
              <span>{BRAND_COMMITMENT.ctaLabel}</span>
              <ArrowRight className="w-3.5 h-3.5" />
            </Link>
            <Link href="/voyages" className="link-underline text-[#0f0f0f]">
              Explore Cruise &amp; Travel Experiences
            </Link>
          </div>
        </div>

        {/* Right Column: Editorial Imagery Frame */}
        <div className="lg:col-span-5">
          <div className="group relative aspect-[4/3] lg:aspect-[4/5] w-full overflow-hidden bg-[#e5e2dc] border border-[#e5e2dc]">
            <ResilientImage
              src={BRAND_COMMITMENT.image}
              fallbackSrc={BRAND_COMMITMENT.fallbackImage}
              alt={BRAND_COMMITMENT.imageAlt}
              fill
              sizes="(max-width: 1024px) 100vw, 40vw"
              className="object-cover transition-transform duration-1000 ease-out group-hover:scale-[1.04]"
            />
            <div className="absolute inset-0 bg-gradient-to-t from-black/55 via-black/10 to-transparent" />
            <div className="absolute inset-x-0 bottom-0 p-6 sm:p-8 text-white">
              <p className="text-[10px] uppercase tracking-[0.22em] text-white/80 mb-1.5">
                Holiday Travel Commitment
              </p>
              <p className="font-serif text-xl sm:text-2xl font-light leading-snug">
                Carefully Selected Sanctuaries &amp; Personalised Journeys
              </p>
            </div>
          </div>
        </div>
      </div>
    </section>
  );
}
