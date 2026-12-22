"use client";

import React, { useMemo, useRef, useState } from "react";
import Link from "next/link";
import Image from "next/image";
import {
  ArrowLeft,
  ArrowRight,
  BedDouble,
  Compass,
  Heart,
  MapPin,
} from "lucide-react";
import { PROPERTIES, Property, Region } from "@/data/properties";

const REGIONS: ("All" | Region)[] = [
  "All",
  "India",
  "Europe",
  "Asia-Pacific",
  "Middle East & Africa",
  "Americas",
];

const CATEGORIES: ("All" | Property["category"])[] = [
  "All",
  "Coastal Sanctuary",
  "Urban Palace",
  "Alpine Retreat",
  "Island Atoll",
  "Wilderness Camp",
];

export function DestinationExplorer() {
  const [selectedRegion, setSelectedRegion] = useState<"All" | Region>("All");
  const [selectedCategory, setSelectedCategory] = useState<"All" | Property["category"]>("All");
  const [savedSlugs, setSavedSlugs] = useState<Record<string, boolean>>({});
  const railRef = useRef<HTMLDivElement>(null);

  const categoryCounts = useMemo(() => {
    const map: Record<string, number> = { All: 0 };
    for (const c of CATEGORIES) {
      map[c] = PROPERTIES.filter((p) => {
        const rOk = selectedRegion === "All" || p.region === selectedRegion;
        const cOk = c === "All" || p.category === c;
        return rOk && cOk;
      }).length;
    }
    return map;
  }, [selectedRegion]);

  const filtered = useMemo(() => {
    return PROPERTIES.filter((p) => {
      const rOk = selectedRegion === "All" || p.region === selectedRegion;
      const cOk = selectedCategory === "All" || p.category === selectedCategory;
      return rOk && cOk;
    });
  }, [selectedRegion, selectedCategory]);

  const allDestinationsHref = useMemo(() => {
    const params = new URLSearchParams();
    if (selectedRegion !== "All") params.set("region", selectedRegion);
    if (selectedCategory !== "All") params.set("setting", selectedCategory);
    const qs = params.toString();
    return qs ? `/destinations?${qs}` : "/destinations";
  }, [selectedRegion, selectedCategory]);

  const scrollRail = (direction: "prev" | "next") => {
    if (!railRef.current) return;
    const step = Math.min(railRef.current.clientWidth * 0.72, 480);
    railRef.current.scrollBy({
      left: direction === "next" ? step : -step,
      behavior: "smooth",
    });
  };

  const toggleSave = (slug: string) => {
    setSavedSlugs((prev) => ({ ...prev, [slug]: !prev[slug] }));
  };

  return (
    <section
      aria-labelledby="destinations-heading"
      className="bg-white py-20 lg:py-28"
    >
      <div className="max-w-[1440px] mx-auto px-5 sm:px-8 lg:px-12">
        {/* Centered Oversized Light-Serif Heading */}
        <h2
          id="destinations-heading"
          className="display-serif-upper text-center text-[2.1rem] sm:text-[2.9rem] lg:text-[3.4rem] text-[#0f0f0f] max-w-2xl mx-auto mb-14"
        >
          Explore Upcoming Stays &amp; Sanctuaries
        </h2>

        {/* Minimalist Underline Filter Bar */}
        <div className="max-w-5xl mx-auto grid grid-cols-1 sm:grid-cols-12 gap-6 items-end mb-10">
          <div className="sm:col-span-4">
            <label
              htmlFor="explorer-region"
              className="block text-[9px] uppercase tracking-[0.22em] text-[#666666] mb-1.5"
            >
              Region
            </label>
            <select
              id="explorer-region"
              value={selectedRegion}
              onChange={(e) => {
                const nextRegion = e.target.value as "All" | Region;
                setSelectedRegion(nextRegion);
                if (selectedCategory !== "All") {
                  const hasMatch = PROPERTIES.some(
                    (p) =>
                      (nextRegion === "All" || p.region === nextRegion) &&
                      p.category === selectedCategory
                  );
                  if (!hasMatch) setSelectedCategory("All");
                }
                railRef.current?.scrollTo({ left: 0, behavior: "smooth" });
              }}
              className="w-full border-b border-[#0f0f0f] bg-transparent py-2.5 text-sm text-[#0f0f0f] focus:outline-none cursor-pointer"
            >
              {REGIONS.map((r) => (
                <option key={r} value={r}>
                  {r === "All" ? "All Regions" : r}
                </option>
              ))}
            </select>
          </div>

          <div className="sm:col-span-4">
            <label
              htmlFor="explorer-setting"
              className="block text-[9px] uppercase tracking-[0.22em] text-[#666666] mb-1.5"
            >
              Setting
            </label>
            <select
              id="explorer-setting"
              value={selectedCategory}
              onChange={(e) => {
                setSelectedCategory(e.target.value as "All" | Property["category"]);
                railRef.current?.scrollTo({ left: 0, behavior: "smooth" });
              }}
              className="w-full border-b border-[#0f0f0f] bg-transparent py-2.5 text-sm text-[#0f0f0f] focus:outline-none cursor-pointer"
            >
              {CATEGORIES.map((c) => {
                const count = categoryCounts[c] ?? 0;
                return (
                  <option key={c} value={c} disabled={c !== "All" && count === 0}>
                    {c === "All" ? `All Sanctuaries (${count})` : `${c} (${count})`}
                  </option>
                );
              })}
            </select>
          </div>

          <div className="sm:col-span-4 flex items-center justify-between sm:justify-end gap-4">
            <Link
              href={allDestinationsHref}
              className="btn-luxury-outline w-full sm:w-auto px-7 py-3.5 text-center whitespace-nowrap"
            >
              View All Destinations (179)
            </Link>
          </div>
        </div>

        {/* Circular Rail Arrows Row */}
        <div className="flex items-center justify-end gap-3 mb-6">
          <button
            type="button"
            onClick={() => scrollRail("prev")}
            aria-label="Previous sanctuaries"
            className="w-10 h-10 rounded-full border border-[#c9c5bd] flex items-center justify-center text-[#0f0f0f] hover:border-[#0f0f0f] transition-colors cursor-pointer"
          >
            <ArrowLeft className="w-4 h-4 stroke-[1.35]" />
          </button>
          <button
            type="button"
            onClick={() => scrollRail("next")}
            aria-label="Next sanctuaries"
            className="w-10 h-10 rounded-full border border-[#0f0f0f] flex items-center justify-center text-[#0f0f0f] hover:bg-[#0f0f0f] hover:text-white transition-colors cursor-pointer"
          >
            <ArrowRight className="w-4 h-4 stroke-[1.35]" />
          </button>
        </div>

        {/* 3-Column Architectural Sanctuary Cards */}
        {filtered.length === 0 ? (
          <div className="py-16 text-center bg-[#f8f7f5] border border-[#e5e2dc]">
            <p className="font-serif text-2xl text-[#0f0f0f] mb-4">
              No sanctuaries match this selection.
            </p>
            <button
              type="button"
              onClick={() => {
                setSelectedRegion("All");
                setSelectedCategory("All");
              }}
              className="btn-luxury-outline cursor-pointer"
            >
              Show All Sanctuaries
            </button>
          </div>
        ) : (
          <div
            ref={railRef}
            className="flex gap-7 overflow-x-auto no-scrollbar snap-x snap-mandatory pb-2"
          >
            {filtered.map((property) => {
              const isSaved = !!savedSlugs[property.slug];
              return (
                <article
                  key={property.slug}
                  className="group shrink-0 w-[86vw] sm:w-[48%] lg:w-[31.8%] snap-start bg-[#f8f7f5] flex flex-col"
                >
                  {/* Top Photo with Pill Badge & Save Icon */}
                  <div className="relative aspect-[16/10] w-full overflow-hidden bg-[#e5e2dc]">
                    <Link href={`/destinations/${property.slug}`} className="block h-full w-full">
                      <Image
                        src={property.image}
                        alt={property.name}
                        fill
                        sizes="(max-width: 640px) 86vw, (max-width: 1024px) 48vw, 32vw"
                        className="object-cover transition-transform duration-1000 ease-out group-hover:scale-[1.05]"
                      />
                    </Link>

                    <span className="absolute top-4 left-4 rounded-full bg-white px-4 py-1.5 text-[9px] font-medium uppercase tracking-[0.2em] text-[#0f0f0f]">
                      {property.isNewOpening ? "New Opening" : "Exclusive Sanctuary"}
                    </span>

                    <button
                      type="button"
                      onClick={() => toggleSave(property.slug)}
                      aria-label={isSaved ? "Remove from saved" : "Save sanctuary"}
                      className="absolute top-0 right-0 w-11 h-11 bg-black/25 backdrop-blur-xs text-white flex items-center justify-center hover:bg-black/45 transition-colors cursor-pointer"
                    >
                      <Heart
                        className={`w-4 h-4 ${isSaved ? "fill-white text-white" : ""}`}
                      />
                    </button>
                  </div>

                  {/* Card Body */}
                  <div className="p-7 sm:p-8 flex flex-col flex-1">
                    <h3 className="font-serif text-[1.45rem] font-normal text-[#0f0f0f] leading-snug mb-5">
                      <Link
                        href={`/destinations/${property.slug}`}
                        className="hover:text-[#8e795e] transition-colors"
                      >
                        {property.name}
                      </Link>
                    </h3>

                    <ul className="space-y-2.5 text-xs text-[#333333] mb-6">
                      <li className="flex items-center gap-2.5">
                        <MapPin className="w-3.5 h-3.5 text-[#666666] shrink-0" />
                        <span>
                          {property.location}, {property.country}
                        </span>
                      </li>
                      <li className="flex items-center gap-2.5">
                        <BedDouble className="w-3.5 h-3.5 text-[#666666] shrink-0" />
                        <span>{property.suitesCount} Suites &amp; Villas</span>
                      </li>
                      <li className="flex items-center gap-2.5">
                        <Compass className="w-3.5 h-3.5 text-[#666666] shrink-0" />
                        <span>{property.category}</span>
                      </li>
                    </ul>

                    <div className="mt-auto">
                      <p className="text-[9px] font-medium uppercase tracking-[0.22em] text-[#666666] mb-2">
                        Available Season
                      </p>
                      <div className="border border-[#0f0f0f]/75 bg-white px-4 py-3 flex items-center justify-between gap-2 text-xs mb-5">
                        <span className="text-[#0f0f0f]">{property.seasonWindow}</span>
                        <span className="text-[11px] font-medium text-[#0f0f0f] text-right">
                          {property.rateDisplay}
                        </span>
                      </div>

                      <div className="space-y-2.5">
                        <Link
                          href={`/destinations/${property.slug}`}
                          className="btn-luxury-outline w-full py-3.5 text-center"
                        >
                          Explore
                        </Link>
                        <Link
                          href={`/stays?destination=${property.slug}`}
                          className="btn-luxury-dark w-full py-3.5 text-center"
                        >
                          Reserve Now
                        </Link>
                      </div>

                      <div className="text-center pt-4">
                        <Link
                          href={`/stays?destination=${property.slug}`}
                          className="link-underline text-[#0f0f0f]"
                        >
                          Inquire Now
                        </Link>
                      </div>
                    </div>
                  </div>
                </article>
              );
            })}
          </div>
        )}
      </div>
    </section>
  );
}
