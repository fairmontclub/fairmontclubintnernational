import React from "react";
import type { Metadata } from "next";
import Link from "next/link";
import { ArrowRight, Check, MapPin } from "lucide-react";
import { ABOUT_FAIRMONT, BRAND_COMMITMENT } from "@/data/editorial";
import { SITE_BRAND } from "@/data/siteConfig";
import { ResilientImage } from "@/components/ResilientImage";

export const metadata: Metadata = {
  title: "About Fairmont Club International",
  description:
    "Fairmont Club International (A Unit of Accor Club and Fivestar Alliance Private Limited) — luxury holiday planning, curated hotels, resorts, and cruise experiences.",
};

export default function AboutPage() {
  return (
    <div className="pt-28 lg:pt-36 bg-white">
      {/* Page Hero */}
      <section className="max-w-[1440px] mx-auto px-5 sm:px-8 lg:px-12 pb-16 border-b border-[#e5e2dc]">
        <p className="eyebrow text-[#8e795e] mb-4">{ABOUT_FAIRMONT.eyebrow}</p>
        <h1 className="font-serif text-4xl sm:text-5xl lg:text-6xl font-light text-[#0f0f0f] max-w-4xl leading-[1.08] mb-4">
          {ABOUT_FAIRMONT.title}
        </h1>
        <p className="text-xs sm:text-sm uppercase tracking-[0.2em] text-[#666666] mb-3">
          {ABOUT_FAIRMONT.unitLine}
        </p>
        <p className="inline-flex items-start gap-2 text-xs sm:text-sm text-[#555555] mb-6">
          <MapPin className="w-4 h-4 text-[#8e795e] shrink-0 mt-0.5" />
          <span>
            <strong className="font-medium text-[#0f0f0f]">Registered Office:</strong>{" "}
            {SITE_BRAND.registeredOffice}
          </span>
        </p>
        <p className="text-base sm:text-lg text-[#4a4a4a] max-w-3xl leading-relaxed font-light">
          {ABOUT_FAIRMONT.paragraphs[0]}
        </p>
      </section>

      {/* Main Story + Visual */}
      <section className="max-w-[1440px] mx-auto px-5 sm:px-8 lg:px-12 py-20 grid grid-cols-1 lg:grid-cols-12 gap-14 items-start">
        <div className="lg:col-span-7 space-y-6 text-base text-[#3d3d3d] leading-relaxed">
          {ABOUT_FAIRMONT.paragraphs.slice(1).map((paragraph, idx) => (
            <p key={idx}>{paragraph}</p>
          ))}

          <blockquote className="pt-8 border-t border-[#e5e2dc] font-serif italic text-2xl sm:text-3xl text-[#0f0f0f] leading-snug">
            {ABOUT_FAIRMONT.closingLine}
          </blockquote>
        </div>

        <div className="lg:col-span-5">
          <div className="relative aspect-[4/5] w-full overflow-hidden bg-[#f4f2ef] border border-[#e5e2dc]">
            <ResilientImage
              src={ABOUT_FAIRMONT.image}
              fallbackSrc={ABOUT_FAIRMONT.fallbackImage}
              alt={ABOUT_FAIRMONT.imageAlt}
              fill
              priority
              sizes="(max-width: 1024px) 100vw, 40vw"
              className="object-cover"
            />
          </div>
        </div>
      </section>

      {/* What Makes Us Different */}
      <section className="bg-[#f8f7f5] py-20 border-t border-b border-[#e5e2dc]">
        <div className="max-w-[1440px] mx-auto px-5 sm:px-8 lg:px-12">
          <div className="max-w-2xl mb-12">
            <p className="eyebrow text-[#8e795e] mb-3">Our Standards</p>
            <h2 className="font-serif text-3xl sm:text-4xl font-light text-[#0f0f0f]">
              {ABOUT_FAIRMONT.differentiatorsHeading}
            </h2>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-5">
            {ABOUT_FAIRMONT.differentiators.map((item) => (
              <div
                key={item}
                className="bg-white border border-[#e5e2dc] p-6 flex items-start gap-3.5"
              >
                <span className="w-6 h-6 border border-[#8e795e]/45 bg-[#f8f7f5] flex items-center justify-center text-[#8e795e] shrink-0 mt-0.5">
                  <Check className="w-3.5 h-3.5 stroke-[2]" />
                </span>
                <p className="text-sm text-[#1a1a1a] leading-relaxed">{item}</p>
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* Commitment Pillars Summary + CTA */}
      <section className="max-w-[1440px] mx-auto px-5 sm:px-8 lg:px-12 py-20 pb-28">
        <div className="flex flex-col lg:flex-row lg:items-end justify-between gap-6 pb-10 border-b border-[#e5e2dc] mb-10">
          <div>
            <p className="eyebrow text-[#8e795e] mb-2">{BRAND_COMMITMENT.eyebrow}</p>
            <h2 className="font-serif text-3xl font-light text-[#0f0f0f]">
              {BRAND_COMMITMENT.title}
            </h2>
          </div>
          <div className="flex flex-wrap gap-4">
            <Link href="/destinations" className="btn-luxury-outline inline-flex items-center gap-2">
              Explore Destinations <ArrowRight className="w-3.5 h-3.5" />
            </Link>
            <Link href="/stays" className="btn-luxury-dark">
              Connect With Concierge
            </Link>
          </div>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6">
          {BRAND_COMMITMENT.pillars.map((pillar) => (
            <div key={pillar.id} className="border border-[#e5e2dc] p-6 bg-[#f8f7f5]">
              <h3 className="font-serif text-xl text-[#0f0f0f] mb-2">{pillar.title}</h3>
              <p className="text-sm text-[#555555] leading-relaxed">{pillar.description}</p>
            </div>
          ))}
        </div>
      </section>
    </div>
  );
}
