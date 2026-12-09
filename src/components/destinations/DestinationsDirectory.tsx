"use client";

import React, { useMemo, useState } from "react";
import Link from "next/link";
import Image from "next/image";
import { ArrowRight } from "lucide-react";
import { PROPERTIES, Property, Region } from "@/data/properties";

const REGIONS: ("All" | Region)[] = [
  "All",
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

export function DestinationsDirectory({
  initialRegion = "All",
}: {
  initialRegion?: string;
}) {
  const validInitial = REGIONS.includes(initialRegion as "All" | Region)
    ? (initialRegion as "All" | Region)
    : "All";

  const [region, setRegion] = useState<"All" | Region>(validInitial);
  const [category, setCategory] = useState<"All" | Property["category"]>("All");

  const filtered = useMemo(() => {
    return PROPERTIES.filter((p) => {
      const matchRegion = region === "All" || p.region === region;
      const matchCat = category === "All" || p.category === category;
      return matchRegion && matchCat;
    });
  }, [region, category]);

  return (
    <div className="max-w-[1440px] mx-auto px-5 sm:px-8 lg:px-12 pb-24">
      {/* Filters */}
      <div className="flex flex-col lg:flex-row lg:items-center justify-between gap-6 py-8 border-t border-b border-[#e5e2dc] mb-14">
        <div className="flex items-center gap-6 overflow-x-auto no-scrollbar">
          {REGIONS.map((r) => (
            <button
              key={r}
              type="button"
              onClick={() => setRegion(r)}
              className={`text-[11px] uppercase tracking-[0.2em] pb-1.5 border-b transition-colors whitespace-nowrap cursor-pointer ${
                region === r
                  ? "border-[#1a1a1a] text-[#1a1a1a] font-medium"
                  : "border-transparent text-[#6b6b6b] hover:text-[#1a1a1a]"
              }`}
            >
              {r === "All" ? "All Regions" : r}
            </button>
          ))}
        </div>

        <div className="flex items-center gap-3">
          <label
            htmlFor="category-filter"
            className="text-[10px] uppercase tracking-[0.2em] text-[#6b6b6b]"
          >
            Setting
          </label>
          <select
            id="category-filter"
            value={category}
            onChange={(e) =>
              setCategory(e.target.value as "All" | Property["category"])
            }
            className="border border-[#d8d4cd] bg-white px-4 py-2 text-xs text-[#1a1a1a] focus:outline-none"
          >
            {CATEGORIES.map((c) => (
              <option key={c} value={c}>
                {c === "All" ? "All Settings" : c}
              </option>
            ))}
          </select>
        </div>
      </div>

      {/* Results Grid */}
      {filtered.length === 0 ? (
        <div className="py-20 text-center border border-[#e5e2dc] bg-[#f4f2ef]">
          <p className="font-serif text-2xl text-[#1a1a1a] mb-3">
            No sanctuaries match this combination.
          </p>
          <button
            type="button"
            onClick={() => {
              setRegion("All");
              setCategory("All");
            }}
            className="btn-luxury-outline mt-2"
          >
            Reset Filters
          </button>
        </div>
      ) : (
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-x-9 gap-y-14">
          {filtered.map((property) => (
            <article key={property.slug} className="group flex flex-col">
              <Link
                href={`/destinations/${property.slug}`}
                className="relative aspect-[4/5] w-full overflow-hidden bg-[#f4f2ef] mb-5 block"
              >
                <Image
                  src={property.image}
                  alt={property.name}
                  fill
                  sizes="(max-width: 768px) 100vw, (max-width: 1024px) 50vw, 31vw"
                  className="object-cover transition-transform duration-700 ease-out group-hover:scale-[1.04]"
                />
                {property.isNewOpening && (
                  <span className="absolute top-4 left-4 bg-white/95 text-[#1a1a1a] px-3 py-1 text-[9px] uppercase tracking-[0.22em] font-medium">
                    New Opening
                  </span>
                )}
              </Link>
              <div className="flex items-center justify-between text-[10px] uppercase tracking-[0.22em] text-[#6b6b6b] mb-2">
                <span>{property.eyebrow}</span>
                <span>{property.category}</span>
              </div>
              <h2 className="font-serif text-2xl sm:text-3xl font-light text-[#1a1a1a] mb-2">
                <Link
                  href={`/destinations/${property.slug}`}
                  className="hover:text-[#9a8468] transition-colors"
                >
                  {property.name}
                </Link>
              </h2>
              <p className="text-sm text-[#555555] leading-relaxed mb-5 flex-1">
                {property.tagline}
              </p>
              <div className="flex items-center justify-between pt-4 border-t border-[#e5e2dc]">
                <Link
                  href={`/destinations/${property.slug}`}
                  className="link-underline text-[#1a1a1a]"
                >
                  Explore Sanctuary <ArrowRight className="w-3.5 h-3.5" />
                </Link>
                <span className="text-xs text-[#6b6b6b]">
                  From ${property.startingRateUsd.toLocaleString()}
                </span>
              </div>
            </article>
          ))}
        </div>
      )}
    </div>
  );
}
