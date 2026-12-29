import React from "react";
import Link from "next/link";
import { ArrowRight, Check } from "lucide-react";
import { ABOUT_FAIRMONT } from "@/data/editorial";
import { ResilientImage } from "@/components/ResilientImage";

export function AboutSection() {
  return (
    <section
      aria-labelledby="about-fairmont-heading"
      className="bg-white py-24 lg:py-32 border-b border-[#e5e2dc]"
    >
      <div className="max-w-[1440px] mx-auto px-5 sm:px-8 lg:px-12">
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-12 lg:gap-16 items-start">
          {/* Left Column: About Narrative */}
          <div className="lg:col-span-7">
            <p className="eyebrow text-[#8e795e] mb-3">{ABOUT_FAIRMONT.eyebrow}</p>
            <h2
              id="about-fairmont-heading"
              className="font-serif text-3xl sm:text-4xl lg:text-[2.9rem] font-light text-[#0f0f0f] leading-[1.14] mb-3"
            >
              {ABOUT_FAIRMONT.title}
            </h2>
            <p className="text-[11px] uppercase tracking-[0.2em] text-[#666666] mb-8">
              {ABOUT_FAIRMONT.unitLine}
            </p>

            <div className="space-y-4 text-sm sm:text-[15px] text-[#4a4a4a] leading-relaxed">
              {ABOUT_FAIRMONT.paragraphs.map((paragraph, idx) => (
                <p key={idx}>{paragraph}</p>
              ))}
            </div>

            <blockquote className="mt-8 pt-6 border-t border-[#e5e2dc] font-serif italic text-xl sm:text-2xl text-[#0f0f0f] leading-snug">
              {ABOUT_FAIRMONT.closingLine}
            </blockquote>

            <div className="mt-8 flex flex-wrap items-center gap-6">
              <Link
                href="/about"
                className="btn-luxury-outline inline-flex items-center gap-2.5"
              >
                <span>About Our Company</span>
                <ArrowRight className="w-3.5 h-3.5" />
              </Link>
              <Link href="/stays" className="btn-luxury-dark">
                Plan Your Journey
              </Link>
            </div>
          </div>

          {/* Right Column: What Makes Us Different Panel + Visual Accent */}
          <div className="lg:col-span-5 space-y-6">
            <div className="border border-[#e5e2dc] bg-[#f8f7f5] p-8 sm:p-10">
              <p className="eyebrow text-[#8e795e] mb-2">Our Distinction</p>
              <h3 className="font-serif text-2xl sm:text-3xl font-light text-[#0f0f0f] mb-6">
                {ABOUT_FAIRMONT.differentiatorsHeading}
              </h3>

              <ul className="divide-y divide-[#e5e2dc] border-t border-[#e5e2dc]">
                {ABOUT_FAIRMONT.differentiators.map((item) => (
                  <li
                    key={item}
                    className="py-3.5 flex items-start gap-3.5 text-sm text-[#1a1a1a] leading-relaxed"
                  >
                    <span className="w-5 h-5 border border-[#8e795e]/45 bg-white flex items-center justify-center text-[#8e795e] shrink-0 mt-0.5">
                      <Check className="w-3 h-3 stroke-[2]" />
                    </span>
                    <span>{item}</span>
                  </li>
                ))}
              </ul>
            </div>

            <div className="group relative aspect-[16/10] w-full overflow-hidden bg-[#e5e2dc] border border-[#e5e2dc]">
              <ResilientImage
                src={ABOUT_FAIRMONT.image}
                fallbackSrc={ABOUT_FAIRMONT.fallbackImage}
                alt={ABOUT_FAIRMONT.imageAlt}
                fill
                sizes="(max-width: 1024px) 100vw, 40vw"
                className="object-cover transition-transform duration-1000 ease-out group-hover:scale-[1.04]"
              />
              <div className="absolute inset-0 bg-gradient-to-t from-black/55 via-transparent to-transparent" />
              <div className="absolute inset-x-0 bottom-0 p-5 sm:p-6 text-white">
                <p className="text-[10px] uppercase tracking-[0.22em] text-white/80">
                  Where Luxury Meets Leisure
                </p>
              </div>
            </div>
          </div>
        </div>
      </div>
    </section>
  );
}
