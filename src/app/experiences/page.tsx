import React from "react";
import type { Metadata } from "next";
import Link from "next/link";
import { ArrowRight } from "lucide-react";
import { EXPERIENCES } from "@/data/editorial";
import { ResilientImage } from "@/components/ResilientImage";

export const metadata: Metadata = {
  title: "Signature Experiences & Culinary Arts",
  description:
    "Explore private culinary tastings, thermal longevity rituals, cultural access, and conservation expeditions.",
};

export default function ExperiencesPage() {
  return (
    <div className="pt-28 lg:pt-36 bg-white">
      <div className="max-w-[1440px] mx-auto px-5 sm:px-8 lg:px-12 pb-16 border-b border-[#e5e2dc]">
        <p className="eyebrow text-[#9a8468] mb-4">Signature Experiences</p>
        <h1 className="font-serif text-4xl sm:text-5xl lg:text-6xl font-light text-[#1a1a1a] max-w-3xl leading-[1.1] mb-5">
          Rare Access, Shaped by Local Mastery
        </h1>
        <p className="text-base text-[#555555] max-w-2xl leading-relaxed mb-6">
          Every Fairmont Club International sanctuary opens doors normally closed to travelers—from private dawn viewings with temple curators to open-fire coastal harvests and mineral hydrotherapy.
        </p>
        <Link href="/activities" className="btn-luxury-dark inline-flex items-center gap-2">
          <span>Book Adventures &amp; Activities</span>
          <ArrowRight className="w-3.5 h-3.5" />
        </Link>
      </div>

      <div className="max-w-[1440px] mx-auto px-5 sm:px-8 lg:px-12 py-20 space-y-24">
        {EXPERIENCES.map((exp, idx) => (
          <section
            key={exp.id}
            id={exp.pillar.toLowerCase()}
            className="grid grid-cols-1 lg:grid-cols-12 gap-12 items-center"
          >
            <div
              className={`lg:col-span-7 relative aspect-[16/10] bg-[#f4f2ef] overflow-hidden ${
                idx % 2 === 1 ? "lg:order-2" : ""
              }`}
            >
              <ResilientImage
                src={exp.image}
                alt={exp.title}
                fill
                sizes="(max-width: 1024px) 100vw, 56vw"
                className="object-cover"
              />
            </div>
            <div className={`lg:col-span-5 ${idx % 2 === 1 ? "lg:order-1" : ""}`}>
              <p className="eyebrow text-[#9a8468] mb-3">{exp.eyebrow}</p>
              <h2 className="font-serif text-3xl sm:text-4xl font-light text-[#1a1a1a] mb-3">
                {exp.title}
              </h2>
              <p className="text-xs uppercase tracking-[0.18em] text-[#6b6b6b] mb-5">
                {exp.location}
              </p>
              <p className="text-base text-[#4a4a4a] leading-relaxed mb-8">
                {exp.summary}
              </p>
              <Link href="/stays" className="btn-luxury-outline inline-flex items-center gap-2">
                Arrange with Concierge <ArrowRight className="w-3.5 h-3.5" />
              </Link>
            </div>
          </section>
        ))}
      </div>
    </div>
  );
}
