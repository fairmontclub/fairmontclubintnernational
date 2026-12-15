"use client";

import React, { useMemo, useState } from "react";
import Link from "next/link";
import Image from "next/image";
import { ArrowRight, Calendar, MapPin } from "lucide-react";
import { PROPERTIES, Property, Region } from "@/data/properties";
import type { DestinationScope, TravelTheme } from "@/types/domain";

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

const THEMES: { value: "All" | TravelTheme; label: string }[] = [
  { value: "All", label: "All Travel Themes" },
  { value: "family", label: "Family Holidays" },
  { value: "honeymoon", label: "Honeymoon & Romance" },
  { value: "safari", label: "Safari & Wildlife" },
  { value: "cruise", label: "Cruise & Coastal Access" },
  { value: "coastal", label: "Beach & Island" },
  { value: "hill-station", label: "Hill Stations" },
  { value: "alpine", label: "Mountain & Wellness" },
  { value: "urban", label: "Heritage & Capitals" },
];

export function DestinationsDirectory({
  fixedScope,
  initialScope = "All",
  initialRegion = "All",
  initialTheme = "All",
  initialSetting = "All",
}: {
  fixedScope?: DestinationScope;
  initialScope?: string;
  initialRegion?: string;
  initialTheme?: string;
  initialSetting?: string;
}) {
  const validRegion = REGIONS.includes(initialRegion as "All" | Region)
    ? (initialRegion as "All" | Region)
    : "All";
  const validScope: "All" | DestinationScope =
    fixedScope ||
    (initialScope === "domestic" || initialScope === "international"
      ? initialScope
      : "All");
  const validTheme = THEMES.some((t) => t.value === initialTheme)
    ? (initialTheme as "All" | TravelTheme)
    : "All";
  const validCategory = CATEGORIES.includes(initialSetting as "All" | Property["category"])
    ? (initialSetting as "All" | Property["category"])
    : "All";

  const [scope, setScope] = useState<"All" | DestinationScope>(validScope);
  const [region, setRegion] = useState<"All" | Region>(validRegion);
  const [theme, setTheme] = useState<"All" | TravelTheme>(validTheme);
  const [category, setCategory] = useState<"All" | Property["category"]>(validCategory);
  const [featuredOnly, setFeaturedOnly] = useState(false);

  const visibleRegions = useMemo(() => {
    if (fixedScope === "domestic" || scope === "domestic") {
      return REGIONS.filter((r) => r === "All" || r === "India");
    }
    if (fixedScope === "international" || scope === "international") {
      return REGIONS.filter((r) => r !== "India");
    }
    return REGIONS;
  }, [fixedScope, scope]);

  const filtered = useMemo(() => {
    return PROPERTIES.filter((p) => {
      const effectiveScope = fixedScope || scope;
      const matchScope = effectiveScope === "All" || p.scope === effectiveScope;
      const matchRegion = region === "All" || p.region === region;
      const matchTheme = theme === "All" || p.themes.includes(theme);
      const matchCat = category === "All" || p.category === category;
      const matchFeatured = !featuredOnly || Boolean(p.featured || p.isNewOpening);
      return matchScope && matchRegion && matchTheme && matchCat && matchFeatured;
    });
  }, [fixedScope, scope, region, theme, category, featuredOnly]);

  const resetAll = () => {
    if (!fixedScope) setScope("All");
    setRegion("All");
    setTheme("All");
    setCategory("All");
    setFeaturedOnly(false);
  };

  return (
    <div className="max-w-[1440px] mx-auto px-5 sm:px-8 lg:px-12 pb-28">
      {/* Scope & Region Tabs */}
      <div className="border-t border-b border-[#e5e2dc] py-7 mb-12 space-y-6">
        {!fixedScope && (
          <div
            role="tablist"
            aria-label="Filter by destination scope"
            className="flex flex-wrap items-center gap-6 pb-5 border-b border-[#ece9e4]"
          >
            {[
              { value: "All" as const, label: "All Destinations" },
              { value: "domestic" as const, label: "Domestic (India)" },
              { value: "international" as const, label: "International" },
            ].map((item) => {
              const active = scope === item.value;
              return (
                <button
                  key={item.value}
                  type="button"
                  role="tab"
                  aria-selected={active}
                  onClick={() => {
                    setScope(item.value);
                    setRegion("All");
                  }}
                  className={`text-[11px] uppercase tracking-[0.22em] pb-1.5 border-b-2 transition-colors cursor-pointer ${
                    active
                      ? "border-[#0f0f0f] text-[#0f0f0f] font-medium"
                      : "border-transparent text-[#6b6b6b] hover:text-[#0f0f0f]"
                  }`}
                >
                  {item.label}
                </button>
              );
            })}
          </div>
        )}

        <div className="flex flex-col lg:flex-row lg:items-end justify-between gap-6">
          {/* Region Bar */}
          <div className="flex items-center gap-6 overflow-x-auto no-scrollbar pb-1">
            {visibleRegions.map((r) => (
              <button
                key={r}
                type="button"
                onClick={() => setRegion(r)}
                className={`text-[11px] uppercase tracking-[0.2em] pb-1.5 border-b transition-colors whitespace-nowrap cursor-pointer ${
                  region === r
                    ? "border-[#0f0f0f] text-[#0f0f0f] font-medium"
                    : "border-transparent text-[#6b6b6b] hover:text-[#0f0f0f]"
                }`}
              >
                {r === "All" ? "All Regions" : r}
              </button>
            ))}
          </div>

          {/* Theme & Setting Dropdowns */}
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-5 lg:w-[440px]">
            <div>
              <label
                htmlFor="theme-filter"
                className="block text-[9px] uppercase tracking-[0.22em] text-[#666666] mb-1.5"
              >
                Travel Theme
              </label>
              <select
                id="theme-filter"
                value={theme}
                onChange={(e) => setTheme(e.target.value as "All" | TravelTheme)}
                className="w-full border-b border-[#0f0f0f] bg-transparent py-2 text-xs text-[#0f0f0f] focus:outline-none cursor-pointer"
              >
                {THEMES.map((t) => (
                  <option key={t.value} value={t.value}>
                    {t.label}
                  </option>
                ))}
              </select>
            </div>

            <div>
              <label
                htmlFor="category-filter"
                className="block text-[9px] uppercase tracking-[0.22em] text-[#666666] mb-1.5"
              >
                Setting
              </label>
              <select
                id="category-filter"
                value={category}
                onChange={(e) =>
                  setCategory(e.target.value as "All" | Property["category"])
                }
                className="w-full border-b border-[#0f0f0f] bg-transparent py-2 text-xs text-[#0f0f0f] focus:outline-none cursor-pointer"
              >
                {CATEGORIES.map((c) => (
                  <option key={c} value={c}>
                    {c === "All" ? "All Settings" : c}
                  </option>
                ))}
              </select>
            </div>
          </div>
        </div>

        <div className="flex flex-wrap items-center justify-between gap-4 pt-2 border-t border-[#ece9e4]">
          <button
            type="button"
            aria-pressed={featuredOnly}
            onClick={() => setFeaturedOnly((prev) => !prev)}
            className={`px-4 py-2 border text-[10px] uppercase tracking-[0.2em] transition-colors cursor-pointer ${
              featuredOnly
                ? "bg-[#0f0f0f] text-white border-[#0f0f0f]"
                : "bg-white text-[#0f0f0f] border-[#d8d4cd] hover:border-[#0f0f0f]"
            }`}
          >
            {featuredOnly ? "Showing Featured Portfolio" : "Featured Destinations Only"}
          </button>
          <span className="text-[11px] uppercase tracking-[0.2em] text-[#6b6b6b]">
            {THEMES.find((t) => t.value === theme)?.label ?? "All Travel Themes"}
          </span>
        </div>
      </div>

      {/* Results Count */}
      <div className="flex items-center justify-between text-[11px] uppercase tracking-[0.2em] text-[#6b6b6b] mb-8">
        <span>
          Showing {filtered.length} {filtered.length === 1 ? "Destination" : "Destinations"}
        </span>
        {(scope !== (fixedScope || "All") ||
          region !== "All" ||
          theme !== "All" ||
          category !== "All" ||
          featuredOnly) && (
          <button
            type="button"
            onClick={resetAll}
            className="text-[#0f0f0f] border-b border-[#0f0f0f] pb-0.5 cursor-pointer"
          >
            Reset Filters
          </button>
        )}
      </div>

      {/* Results Grid */}
      {filtered.length === 0 ? (
        <div className="py-20 text-center border border-[#e5e2dc] bg-[#f8f7f5]">
          <p className="font-serif text-2xl text-[#0f0f0f] mb-3">
            No destinations match this combination.
          </p>
          <button
            type="button"
            onClick={resetAll}
            className="btn-luxury-outline mt-2 cursor-pointer"
          >
            Reset Filters
          </button>
        </div>
      ) : (
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-x-9 gap-y-14">
          {filtered.map((property) => (
            <article
              key={property.slug}
              className="group flex flex-col bg-[#f8f7f5] border border-[#ece9e4]"
            >
              <Link
                href={`/destinations/${property.slug}`}
                className="relative aspect-[16/11] w-full overflow-hidden bg-[#e5e2dc] block"
              >
                <Image
                  src={property.image}
                  alt={property.name}
                  fill
                  sizes="(max-width: 768px) 100vw, (max-width: 1024px) 50vw, 31vw"
                  className="object-cover transition-transform duration-1000 ease-out group-hover:scale-[1.05]"
                />
                <span className="absolute top-4 left-4 rounded-full bg-white/95 text-[#0f0f0f] px-3.5 py-1 text-[9px] uppercase tracking-[0.2em] font-medium">
                  {property.scope === "domestic" ? "Domestic · India" : "International"}
                </span>
                {(property.featured || property.isNewOpening) && (
                  <span className="absolute top-4 right-4 bg-[#0f0f0f] text-white px-3 py-1 text-[9px] uppercase tracking-[0.2em] font-medium">
                    Featured
                  </span>
                )}
              </Link>

              <div className="p-7 flex flex-col flex-1">
                <div className="flex items-center justify-between text-[10px] uppercase tracking-[0.2em] text-[#6b6b6b] mb-2">
                  <span>{property.eyebrow}</span>
                  <span>{property.category}</span>
                </div>
                <h2 className="font-serif text-2xl font-normal text-[#0f0f0f] mb-2.5">
                  <Link
                    href={`/destinations/${property.slug}`}
                    className="hover:text-[#8e795e] transition-colors"
                  >
                    {property.name}
                  </Link>
                </h2>
                <p className="text-sm text-[#555555] leading-relaxed mb-5 flex-1">
                  {property.tagline}
                </p>

                <div className="space-y-1.5 text-xs text-[#444444] border-t border-[#e5e2dc] pt-4 mb-5">
                  <p className="flex items-center gap-2">
                    <MapPin className="w-3.5 h-3.5 text-[#8e795e] shrink-0" />
                    <span>{property.location}</span>
                  </p>
                  <p className="flex items-center gap-2">
                    <Calendar className="w-3.5 h-3.5 text-[#8e795e] shrink-0" />
                    <span>Best Season: {property.bestMonths}</span>
                  </p>
                </div>

                <div className="flex items-center justify-between pt-3 border-t border-[#e5e2dc]">
                  <Link
                    href={`/destinations/${property.slug}`}
                    className="link-underline text-[#0f0f0f]"
                  >
                    Explore Destination <ArrowRight className="w-3.5 h-3.5" />
                  </Link>
                  <Link
                    href={`/stays?destination=${property.slug}`}
                    className="text-[10px] uppercase tracking-[0.18em] text-[#6b6b6b] hover:text-[#0f0f0f]"
                  >
                    Inquire
                  </Link>
                </div>
              </div>
            </article>
          ))}
        </div>
      )}
    </div>
  );
}
