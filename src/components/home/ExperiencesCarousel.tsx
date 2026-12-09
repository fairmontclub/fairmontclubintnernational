"use client";

import React, { useState } from "react";
import Link from "next/link";
import Image from "next/image";
import { ArrowLeft, ArrowRight } from "lucide-react";
import { EXPERIENCES } from "@/data/editorial";

export function ExperiencesCarousel() {
  const [activeIndex, setActiveIndex] = useState(0);

  const current = EXPERIENCES[activeIndex];

  const prev = () => {
    setActiveIndex((i) => (i === 0 ? EXPERIENCES.length - 1 : i - 1));
  };

  const next = () => {
    setActiveIndex((i) => (i === EXPERIENCES.length - 1 ? 0 : i + 1));
  };

  return (
    <section
      aria-labelledby="unparalleled-heading"
      className="bg-white py-20 lg:py-28 overflow-hidden"
    >
      <div className="max-w-[1440px] mx-auto px-5 sm:px-8 lg:px-12">
        {/* Centered Oversized Light-Serif Heading */}
        <h2
          id="unparalleled-heading"
          className="display-serif-upper text-center text-[2.2rem] sm:text-[3rem] lg:text-[3.5rem] text-[#0f0f0f] max-w-2xl mx-auto mb-14"
        >
          Unparalleled, On Land And At Sea
        </h2>
      </div>

      {/* Wide Centered Stage with Edge-Peeking Neighboring Frame */}
      <div className="max-w-[1320px] mx-auto px-5 sm:px-8">
        <div className="relative aspect-[16/9] max-h-[620px] w-full overflow-hidden bg-[#141414]">
          {EXPERIENCES.map((exp, idx) => {
            const isActive = idx === activeIndex;
            return (
              <div
                key={exp.id}
                aria-hidden={!isActive}
                className={`absolute inset-0 transition-opacity duration-700 ease-out ${
                  isActive ? "opacity-100 z-10" : "opacity-0 z-0 pointer-events-none"
                }`}
              >
                <Image
                  src={exp.image}
                  alt={exp.title}
                  fill
                  sizes="(max-width: 1320px) 100vw, 1320px"
                  className="object-cover"
                />
                <div className="absolute inset-0 bg-gradient-to-t from-black/25 via-transparent to-transparent" />
              </div>
            );
          })}
        </div>

        {/* Bottom Caption & Controls Bar (exact Four Seasons Yachts split rhythm) */}
        <div className="grid grid-cols-1 md:grid-cols-12 gap-8 items-start pt-8">
          <div className="md:col-span-5 flex items-center gap-6">
            <div className="flex items-center gap-2.5">
              <button
                type="button"
                onClick={prev}
                aria-label="Previous experience"
                className="w-10 h-10 rounded-full border border-[#c9c5bd] flex items-center justify-center text-[#0f0f0f] hover:border-[#0f0f0f] transition-colors cursor-pointer"
              >
                <ArrowLeft className="w-4 h-4 stroke-[1.35]" />
              </button>
              <button
                type="button"
                onClick={next}
                aria-label="Next experience"
                className="w-10 h-10 rounded-full border border-[#0f0f0f] flex items-center justify-center text-[#0f0f0f] hover:bg-[#0f0f0f] hover:text-white transition-colors cursor-pointer"
              >
                <ArrowRight className="w-4 h-4 stroke-[1.35]" />
              </button>
            </div>
            <div>
              <p className="text-[10px] uppercase tracking-[0.2em] text-[#8e795e] mb-0.5">
                0{activeIndex + 1} / 0{EXPERIENCES.length} · {current.pillar}
              </p>
              <h3 className="font-serif text-2xl font-normal text-[#0f0f0f]">
                {current.title}
              </h3>
            </div>
          </div>

          <div className="md:col-span-7 space-y-4">
            <p className="text-sm sm:text-[15px] text-[#333333] leading-relaxed max-w-2xl">
              {current.summary}
            </p>
            <div className="flex flex-wrap items-center gap-6">
              <Link href={current.href} className="link-underline text-[#0f0f0f]">
                Explore {current.pillar}
              </Link>
              <Link href="/experiences" className="link-underline text-[#666666] hover:text-[#0f0f0f]">
                All Experiences
              </Link>
            </div>
          </div>
        </div>
      </div>
    </section>
  );
}
