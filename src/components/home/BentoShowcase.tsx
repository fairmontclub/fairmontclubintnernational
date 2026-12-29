import React from "react";
import Link from "next/link";
import { ResilientImage } from "@/components/ResilientImage";
import { getUnsplashAsset, type UnsplashSlotId } from "@/lib/unsplashMedia";

interface BentoTile {
  id: string;
  eyebrow: string;
  title: string;
  href: string;
  image: string;
  slot?: UnsplashSlotId;
  span: string;
}

const BENTO_TILES: BentoTile[] = [
  {
    id: "safari",
    eyebrow: "Safari",
    title: "Unparalleled Access",
    href: "/safari",
    image: "/images/dest-serengeti.jpg",
    span: "lg:col-span-4 lg:row-span-2 min-h-[420px] lg:min-h-[600px]",
  },
  {
    id: "suites",
    eyebrow: "Hotels & Suites",
    title: "Welcome Home",
    href: "/destinations/paris-vendome",
    image: getUnsplashAsset("bento-suites").url,
    slot: "bento-suites",
    span: "lg:col-span-4 min-h-[280px] lg:min-h-[288px]",
  },
  {
    id: "voyages",
    eyebrow: "Private Voyages",
    title: "Cruises & Private Air",
    href: "/voyages",
    image: getUnsplashAsset("bento-voyages").url,
    slot: "bento-voyages",
    span: "lg:col-span-4 min-h-[280px] lg:min-h-[288px]",
  },
  {
    id: "experiences",
    eyebrow: "Experiences",
    title: "Inspired For You",
    href: "/experiences",
    image: getUnsplashAsset("bento-experiences").url,
    slot: "bento-experiences",
    span: "lg:col-span-5 min-h-[280px] lg:min-h-[288px]",
  },
  {
    id: "adventures",
    eyebrow: "Outdoor & Leisure",
    title: "Adventures & Activities",
    href: "/experiences",
    image: getUnsplashAsset("bento-adventures").url,
    slot: "bento-adventures",
    span: "lg:col-span-3 min-h-[280px] lg:min-h-[288px]",
  },
];

export function BentoShowcase() {
  return (
    <section
      aria-labelledby="bento-heading"
      className="bg-white py-24 lg:py-32"
    >
      <div className="max-w-[1440px] mx-auto px-5 sm:px-8 lg:px-12">
        <h2
          id="bento-heading"
          className="display-serif-upper text-[2.2rem] sm:text-[3rem] lg:text-[3.5rem] text-[#0f0f0f] max-w-2xl mb-14"
        >
          Modern <em className="italic font-light">Hospitality</em> With Fairmont Club
        </h2>

        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-12 gap-5 lg:gap-6">
          {BENTO_TILES.map((tile) => (
            <Link
              key={tile.id}
              href={tile.href}
              className={`group relative overflow-hidden bg-[#141414] block ${tile.span}`}
            >
              <ResilientImage
                slot={tile.slot}
                src={tile.image}
                alt={tile.title}
                fill
                sizes="(max-width: 768px) 100vw, (max-width: 1024px) 50vw, 40vw"
                className="object-cover transition-transform duration-1000 ease-out group-hover:scale-[1.06]"
              />
              {/* Subtle top vignette for crisp typography placement */}
              <div className="absolute inset-0 bg-gradient-to-b from-black/72 via-black/22 to-black/20 transition-opacity duration-500 group-hover:opacity-90" />

              <div className="relative z-10 p-6 sm:p-7 text-white">
                <p className="text-[9px] sm:text-[10px] font-medium uppercase tracking-[0.22em] text-white/85 mb-1.5">
                  {tile.eyebrow}
                </p>
                <h3 className="font-serif text-xl sm:text-2xl font-normal tracking-wide transition-transform duration-500 group-hover:translate-x-1">
                  {tile.title}
                </h3>
              </div>
            </Link>
          ))}
        </div>
      </div>
    </section>
  );
}
