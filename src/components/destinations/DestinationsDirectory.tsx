"use client";

import React, { useEffect, useMemo, useRef, useState } from "react";
import Link from "next/link";
import {
  ArrowRight,
  ChevronLeft,
  ChevronRight,
  MapPin,
  RotateCcw,
  Search,
  X,
} from "lucide-react";
import {
  ALL_CATALOG_HOTELS,
  CatalogHotel,
  CatalogTheme,
  DestinationSetting,
  getHotelCityLabel,
  getHotelDetailHref,
  getHotelRegionGroup,
  getHotelSetting,
  getHotelThemes,
  getNormalizedAmenities,
} from "@/data/destinationsCatalog";
import type { DestinationScope } from "@/types/domain";

const PER_PAGE = 18;

const ALL_REGIONS = [
  "All",
  "India",
  "Asia",
  "Europe",
  "America",
  "Middle East",
  "Africa",
  "Oceania",
] as const;

const SETTINGS: ("All" | DestinationSetting)[] = [
  "All",
  "Coastal Sanctuary",
  "Hill & Alpine Retreat",
  "Heritage & Palace",
  "Wildlife & Nature",
  "Urban Luxury & Business",
];

const THEMES: { value: "All" | CatalogTheme; label: string }[] = [
  { value: "All", label: "All Travel Themes" },
  { value: "family", label: "Family Holidays" },
  { value: "honeymoon", label: "Honeymoon & Romance" },
  { value: "coastal", label: "Beach & Island" },
  { value: "hill-station", label: "Hill Stations & Mountain" },
  { value: "safari", label: "Wildlife & Safari" },
  { value: "urban", label: "Heritage & Capitals" },
  { value: "cruise", label: "Cruise & Harbour Gateways" },
  { value: "wellness", label: "Spa & Wellness" },
];

const AMENITY_FILTERS = ["All", "Swimming pool", "Spa", "Wifi", "Parking"] as const;

type EnrichedHotel = CatalogHotel & {
  setting: DestinationSetting;
  regionGroup: string;
  cityLabel: string;
  themes: CatalogTheme[];
  normalizedAmenities: string[];
};

const ENRICHED_HOTELS: EnrichedHotel[] = ALL_CATALOG_HOTELS.map((h) => ({
  ...h,
  setting: getHotelSetting(h),
  regionGroup: getHotelRegionGroup(h),
  cityLabel: getHotelCityLabel(h),
  themes: getHotelThemes(h),
  normalizedAmenities: getNormalizedAmenities(h),
}));

function normalizeRegionInput(raw?: string): string {
  if (!raw || raw === "All") return "All";
  const low = raw.trim().toLowerCase();
  if (low === "india") return "India";
  if (low === "asia" || low === "asia-pacific") return "Asia";
  if (low === "europe") return "Europe";
  if (low === "america" || low === "americas") return "America";
  if (low === "middle east" || low === "middle east & africa") return "Middle East";
  if (low === "africa") return "Africa";
  if (low === "oceania") return "Oceania";
  return "All";
}

function normalizeSettingInput(raw?: string): "All" | DestinationSetting {
  if (!raw || raw === "All") return "All";
  const low = raw.trim().toLowerCase();
  if (low.includes("coastal") || low.includes("island")) return "Coastal Sanctuary";
  if (low.includes("hill") || low.includes("alpine")) return "Hill & Alpine Retreat";
  if (low.includes("heritage") || low.includes("palace")) return "Heritage & Palace";
  if (low.includes("wildlife") || low.includes("wilderness")) return "Wildlife & Nature";
  if (low.includes("urban") || low.includes("business")) return "Urban Luxury & Business";
  return SETTINGS.includes(raw as "All" | DestinationSetting)
    ? (raw as "All" | DestinationSetting)
    : "All";
}

function normalizeThemeInput(raw?: string): "All" | CatalogTheme {
  if (!raw || raw === "All") return "All";
  const low = raw.trim().toLowerCase();
  if (low === "alpine") return "hill-station";
  return THEMES.some((t) => t.value === low) ? (low as CatalogTheme) : "All";
}

function matchesHotel(
  h: EnrichedHotel,
  opts: {
    scope: "All" | DestinationScope;
    region: string;
    city: string;
    theme: "All" | CatalogTheme;
    setting: "All" | DestinationSetting;
    amenity: string;
    query: string;
  }
): boolean {
  if (opts.scope !== "All" && h.scope !== opts.scope) return false;
  if (opts.region !== "All" && h.regionGroup !== opts.region) return false;
  if (opts.city !== "All" && h.cityLabel.toLowerCase() !== opts.city.toLowerCase()) return false;
  if (opts.theme !== "All" && !h.themes.includes(opts.theme)) return false;
  if (opts.setting !== "All" && h.setting !== opts.setting) return false;
  if (opts.amenity !== "All" && !h.normalizedAmenities.includes(opts.amenity)) return false;
  if (opts.query.trim()) {
    const q = opts.query.trim().toLowerCase();
    const hay = `${h.name} ${h.cityLabel} ${h.state} ${h.country} ${h.regionGroup} ${h.setting} ${h.address}`.toLowerCase();
    if (!hay.includes(q)) return false;
  }
  return true;
}

export function DestinationsDirectory({
  fixedScope,
  initialScope = "All",
  initialRegion = "All",
  initialCity = "All",
  initialTheme = "All",
  initialSetting = "All",
  initialQuery = "",
  initialAmenity = "All",
}: {
  fixedScope?: DestinationScope;
  initialScope?: string;
  initialRegion?: string;
  initialCity?: string;
  initialTheme?: string;
  initialSetting?: string;
  initialQuery?: string;
  initialAmenity?: string;
}) {
  const resultsTopRef = useRef<HTMLDivElement>(null);

  const initialNormalizedRegion = normalizeRegionInput(initialRegion);
  const initialScopeVal: "All" | DestinationScope =
    fixedScope ||
    (initialScope === "domestic" || initialScope === "international"
      ? initialScope
      : initialNormalizedRegion === "India"
      ? "domestic"
      : "All");

  const [scope, setScope] = useState<"All" | DestinationScope>(initialScopeVal);
  const [region, setRegion] = useState<string>(initialNormalizedRegion);
  const [city, setCity] = useState<string>(initialCity && initialCity !== "All" ? initialCity : "All");
  const [theme, setTheme] = useState<"All" | CatalogTheme>(normalizeThemeInput(initialTheme));
  const [setting, setSetting] = useState<"All" | DestinationSetting>(
    normalizeSettingInput(initialSetting)
  );
  const [amenity, setAmenity] = useState<string>(
    AMENITY_FILTERS.includes(initialAmenity as (typeof AMENITY_FILTERS)[number])
      ? initialAmenity
      : "All"
  );
  const [query, setQuery] = useState<string>(initialQuery || "");
  const [sortBy, setSortBy] = useState<"default" | "az" | "za">("default");
  const [page, setPage] = useState<number>(1);

  const effectiveScope = fixedScope || scope;

  // Keep URL query params synchronized without triggering Next.js reload
  useEffect(() => {
    if (typeof window === "undefined" || fixedScope) return;
    const params = new URLSearchParams();
    if (scope !== "All") params.set("scope", scope);
    if (region !== "All") params.set("region", region);
    if (city !== "All") params.set("city", city);
    if (theme !== "All") params.set("theme", theme);
    if (setting !== "All") params.set("setting", setting);
    if (amenity !== "All") params.set("amenity", amenity);
    if (query.trim()) params.set("q", query.trim());
    const qs = params.toString();
    const nextUrl = qs ? `/destinations?${qs}` : "/destinations";
    window.history.replaceState(null, "", nextUrl);
  }, [fixedScope, scope, region, city, theme, setting, amenity, query]);

  // Visible Regions linked to active Scope
  const visibleRegions = useMemo(() => {
    if (effectiveScope === "domestic") {
      return ["All", "India"];
    }
    if (effectiveScope === "international") {
      return ALL_REGIONS.filter((r) => r !== "India");
    }
    return [...ALL_REGIONS];
  }, [effectiveScope]);

  // Live counts per Region given current filters (except Region & City)
  const regionCounts = useMemo(() => {
    const map: Record<string, number> = {};
    for (const r of visibleRegions) {
      map[r] = ENRICHED_HOTELS.filter((h) =>
        matchesHotel(h, {
          scope: effectiveScope,
          region: r,
          city: "All",
          theme,
          setting,
          amenity,
          query,
        })
      ).length;
    }
    return map;
  }, [visibleRegions, effectiveScope, theme, setting, amenity, query]);

  // Dynamically linked Cities/Countries for active Scope + Region + Theme + Setting + Amenity + Query
  const cityOptions = useMemo(() => {
    const pool = ENRICHED_HOTELS.filter((h) =>
      matchesHotel(h, {
        scope: effectiveScope,
        region,
        city: "All",
        theme,
        setting,
        amenity,
        query,
      })
    );
    const counts = new Map<string, number>();
    for (const h of pool) {
      counts.set(h.cityLabel, (counts.get(h.cityLabel) || 0) + 1);
    }
    return Array.from(counts.entries())
      .sort((a, b) => a[0].localeCompare(b[0]))
      .map(([name, count]) => ({ name, count }));
  }, [effectiveScope, region, theme, setting, amenity, query]);

  // Dynamically linked Travel Theme options + live counts
  const themeOptions = useMemo(() => {
    return THEMES.map((t) => ({
      ...t,
      count: ENRICHED_HOTELS.filter((h) =>
        matchesHotel(h, {
          scope: effectiveScope,
          region,
          city,
          theme: t.value,
          setting,
          amenity,
          query,
        })
      ).length,
    }));
  }, [effectiveScope, region, city, setting, amenity, query]);

  // Dynamically linked Setting options + live counts
  const settingOptions = useMemo(() => {
    return SETTINGS.map((s) => ({
      value: s,
      label: s === "All" ? "All Settings" : s,
      count: ENRICHED_HOTELS.filter((h) =>
        matchesHotel(h, {
          scope: effectiveScope,
          region,
          city,
          theme,
          setting: s,
          amenity,
          query,
        })
      ).length,
    }));
  }, [effectiveScope, region, city, theme, amenity, query]);

  // Dynamically linked Amenity options + live counts
  const amenityOptions = useMemo(() => {
    return AMENITY_FILTERS.map((a) => ({
      value: a,
      label: a === "All" ? "All Amenities" : a,
      count: ENRICHED_HOTELS.filter((h) =>
        matchesHotel(h, {
          scope: effectiveScope,
          region,
          city,
          theme,
          setting,
          amenity: a,
          query,
        })
      ).length,
    }));
  }, [effectiveScope, region, city, theme, setting, query]);

  // Auto-link resets so incompatible child options never trap the user at 0
  useEffect(() => {
    if (city !== "All" && !cityOptions.some((c) => c.name.toLowerCase() === city.toLowerCase())) {
      setCity("All");
    }
  }, [city, cityOptions]);

  useEffect(() => {
    if (setting !== "All") {
      const sOpt = settingOptions.find((o) => o.value === setting);
      if (sOpt && sOpt.count === 0) setSetting("All");
    }
  }, [setting, settingOptions]);

  useEffect(() => {
    if (theme !== "All") {
      const tOpt = themeOptions.find((o) => o.value === theme);
      if (tOpt && tOpt.count === 0) setTheme("All");
    }
  }, [theme, themeOptions]);

  // Final filtered & sorted results
  const filtered = useMemo(() => {
    const base = ENRICHED_HOTELS.filter((h) =>
      matchesHotel(h, {
        scope: effectiveScope,
        region,
        city,
        theme,
        setting,
        amenity,
        query,
      })
    );
    if (sortBy === "az") return [...base].sort((a, b) => a.name.localeCompare(b.name));
    if (sortBy === "za") return [...base].sort((a, b) => b.name.localeCompare(a.name));
    return base;
  }, [effectiveScope, region, city, theme, setting, amenity, query, sortBy]);

  const totalPages = Math.max(1, Math.ceil(filtered.length / PER_PAGE));
  const safePage = Math.min(page, totalPages);
  const paginated = useMemo(() => {
    const start = (safePage - 1) * PER_PAGE;
    return filtered.slice(start, start + PER_PAGE);
  }, [filtered, safePage]);

  const handleScopeChange = (nextScope: "All" | DestinationScope) => {
    setScope(nextScope);
    setPage(1);
    if (nextScope === "domestic" && region !== "All" && region !== "India") {
      setRegion("India");
    } else if (nextScope === "international" && region === "India") {
      setRegion("All");
    }
  };

  const handleRegionChange = (nextRegion: string) => {
    setRegion(nextRegion);
    setCity("All");
    setPage(1);
    if (!fixedScope) {
      if (nextRegion === "India") setScope("domestic");
      else if (nextRegion !== "All") setScope("international");
    }
  };

  const handleCitySelect = (nextCity: string) => {
    setCity(nextCity);
    setPage(1);
    if (nextCity !== "All") {
      const match = ENRICHED_HOTELS.find(
        (h) => h.cityLabel.toLowerCase() === nextCity.toLowerCase()
      );
      if (match && !fixedScope) {
        if (scope === "All") setScope(match.scope);
        if (region === "All") setRegion(match.regionGroup);
      }
    }
  };

  const resetAll = () => {
    if (!fixedScope) setScope("All");
    setRegion("All");
    setCity("All");
    setTheme("All");
    setSetting("All");
    setAmenity("All");
    setQuery("");
    setSortBy("default");
    setPage(1);
  };

  const hasActiveFilters =
    effectiveScope !== (fixedScope || "All") ||
    region !== "All" ||
    city !== "All" ||
    theme !== "All" ||
    setting !== "All" ||
    amenity !== "All" ||
    query.trim() !== "";

  const goToPage = (p: number) => {
    const clamped = Math.max(1, Math.min(totalPages, p));
    setPage(clamped);
    resultsTopRef.current?.scrollIntoView({ behavior: "smooth", block: "start" });
  };

  return (
    <div
      ref={resultsTopRef}
      className="max-w-[1440px] mx-auto px-4 sm:px-8 lg:px-12 pb-28 scroll-mt-24"
    >
      {/* Scope & Linked Controls Bar */}
      <div className="border-t border-b border-[#e5e2dc] py-7 mb-10 space-y-6">
        {!fixedScope && (
          <div className="flex flex-wrap items-center justify-between gap-4 pb-5 border-b border-[#ece9e4]">
            <div
              role="tablist"
              aria-label="Filter by destination scope"
              className="flex flex-wrap items-center gap-5 sm:gap-7"
            >
              {[
                {
                  value: "All" as const,
                  label: `All Destinations (${ENRICHED_HOTELS.length})`,
                },
                {
                  value: "domestic" as const,
                  label: `Domestic · India (${ENRICHED_HOTELS.filter((h) => h.scope === "domestic").length})`,
                },
                {
                  value: "international" as const,
                  label: `International (${ENRICHED_HOTELS.filter((h) => h.scope === "international").length})`,
                },
              ].map((item) => {
                const active = scope === item.value;
                return (
                  <button
                    key={item.value}
                    type="button"
                    role="tab"
                    aria-selected={active}
                    onClick={() => handleScopeChange(item.value)}
                    className={`text-[11px] uppercase tracking-[0.2em] pb-1.5 border-b-2 transition-colors cursor-pointer ${
                      active
                        ? "border-[#0f0f0f] text-[#0f0f0f] font-semibold"
                        : "border-transparent text-[#6b6b6b] hover:text-[#0f0f0f]"
                    }`}
                  >
                    {item.label}
                  </button>
                );
              })}
            </div>

            {/* Search Input */}
            <div className="relative w-full sm:w-72">
              <Search className="w-3.5 h-3.5 text-[#666666] absolute left-0 top-1/2 -translate-y-1/2 pointer-events-none" />
              <input
                type="text"
                aria-label="Search hotel, city, or country"
                value={query}
                onChange={(e) => {
                  setQuery(e.target.value);
                  setPage(1);
                }}
                placeholder="Search city, country, or resort..."
                className="w-full border-b border-[#0f0f0f] bg-transparent pl-6 pr-6 py-2 text-xs text-[#0f0f0f] placeholder:text-[#888888] focus:outline-none"
              />
              {query && (
                <button
                  type="button"
                  aria-label="Clear search"
                  onClick={() => {
                    setQuery("");
                    setPage(1);
                  }}
                  className="absolute right-0 top-1/2 -translate-y-1/2 text-[#666666] hover:text-[#0f0f0f] cursor-pointer"
                >
                  <X className="w-3.5 h-3.5" />
                </button>
              )}
            </div>
          </div>
        )}

        {/* Linked Region / Continent Bar */}
        <div className="flex items-center gap-5 overflow-x-auto no-scrollbar pb-1">
          {visibleRegions.map((r) => {
            const count = regionCounts[r] ?? 0;
            const disabled = count === 0 && r !== "All";
            return (
              <button
                key={r}
                type="button"
                disabled={disabled}
                onClick={() => handleRegionChange(r)}
                className={`text-[11px] uppercase tracking-[0.18em] pb-1.5 border-b transition-colors whitespace-nowrap cursor-pointer disabled:opacity-35 disabled:cursor-not-allowed ${
                  region === r
                    ? "border-[#0f0f0f] text-[#0f0f0f] font-semibold"
                    : "border-transparent text-[#6b6b6b] hover:text-[#0f0f0f]"
                }`}
              >
                {r === "All" ? `All Regions (${count})` : `${r} (${count})`}
              </button>
            );
          })}
        </div>

        {/* Linked Dropdown Selectors: City/Country + Travel Theme + Setting + Sort */}
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-5">
          <div>
            <label
              htmlFor="city-filter"
              className="block text-[9px] uppercase tracking-[0.22em] text-[#666666] mb-1.5"
            >
              City / Country ({cityOptions.length})
            </label>
            <select
              id="city-filter"
              value={city}
              onChange={(e) => handleCitySelect(e.target.value)}
              className="w-full border-b border-[#0f0f0f] bg-transparent py-2 text-xs text-[#0f0f0f] focus:outline-none cursor-pointer"
            >
              <option value="All">
                All Cities &amp; Countries ({filtered.length})
              </option>
              {cityOptions.map((c) => (
                <option key={c.name} value={c.name}>
                  {c.name} ({c.count})
                </option>
              ))}
            </select>
          </div>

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
              onChange={(e) => {
                setTheme(e.target.value as "All" | CatalogTheme);
                setPage(1);
              }}
              className="w-full border-b border-[#0f0f0f] bg-transparent py-2 text-xs text-[#0f0f0f] focus:outline-none cursor-pointer"
            >
              {themeOptions.map((t) => (
                <option key={t.value} value={t.value} disabled={t.value !== "All" && t.count === 0}>
                  {t.label} ({t.count})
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
              value={setting}
              onChange={(e) => {
                setSetting(e.target.value as "All" | DestinationSetting);
                setPage(1);
              }}
              className="w-full border-b border-[#0f0f0f] bg-transparent py-2 text-xs text-[#0f0f0f] focus:outline-none cursor-pointer"
            >
              {settingOptions.map((s) => (
                <option key={s.value} value={s.value} disabled={s.value !== "All" && s.count === 0}>
                  {s.label} ({s.count})
                </option>
              ))}
            </select>
          </div>

          <div>
            <label
              htmlFor="sort-filter"
              className="block text-[9px] uppercase tracking-[0.22em] text-[#666666] mb-1.5"
            >
              Sort Order
            </label>
            <select
              id="sort-filter"
              value={sortBy}
              onChange={(e) => {
                setSortBy(e.target.value as "default" | "az" | "za");
                setPage(1);
              }}
              className="w-full border-b border-[#0f0f0f] bg-transparent py-2 text-xs text-[#0f0f0f] focus:outline-none cursor-pointer"
            >
              <option value="default">Featured Portfolio Order</option>
              <option value="az">Resort Name: A to Z</option>
              <option value="za">Resort Name: Z to A</option>
            </select>
          </div>
        </div>

        {/* Linked Amenity Pills */}
        <div className="flex flex-wrap items-center justify-between gap-4 pt-3 border-t border-[#ece9e4]">
          <div className="flex flex-wrap items-center gap-2" role="group" aria-label="Filter by amenity">
            {amenityOptions.map((a) => {
              const active = amenity === a.value;
              const disabled = a.value !== "All" && a.count === 0;
              return (
                <button
                  key={a.value}
                  type="button"
                  disabled={disabled}
                  onClick={() => {
                    setAmenity(a.value);
                    setPage(1);
                  }}
                  className={`px-3.5 py-1.5 border text-[10px] uppercase tracking-[0.16em] transition-colors cursor-pointer disabled:opacity-35 disabled:cursor-not-allowed ${
                    active
                      ? "bg-[#0f0f0f] text-white border-[#0f0f0f]"
                      : "bg-white text-[#0f0f0f] border-[#d8d4cd] hover:border-[#0f0f0f]"
                  }`}
                >
                  {a.label} ({a.count})
                </button>
              );
            })}
          </div>

          {hasActiveFilters && (
            <button
              type="button"
              onClick={resetAll}
              className="inline-flex items-center gap-1.5 text-[10px] uppercase tracking-[0.18em] text-[#0f0f0f] border-b border-[#0f0f0f] pb-0.5 cursor-pointer"
            >
              <RotateCcw className="w-3 h-3" />
              Reset All Filters
            </button>
          )}
        </div>
      </div>

      {/* Results Count */}
      <div className="flex flex-wrap items-center justify-between gap-4 text-[11px] uppercase tracking-[0.2em] text-[#6b6b6b] mb-8">
        <span>
          Showing{" "}
          {filtered.length === 0
            ? 0
            : `${(safePage - 1) * PER_PAGE + 1}–${Math.min(
                safePage * PER_PAGE,
                filtered.length
              )}`}{" "}
          of {filtered.length} {filtered.length === 1 ? "Location" : "Locations"}
        </span>
        <span>
          Page {safePage} of {totalPages}
        </span>
      </div>

      {/* Results Grid */}
      {paginated.length === 0 ? (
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
        <>
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-x-8 gap-y-12">
            {paginated.map((hotel, idx) => {
              const detailHref = getHotelDetailHref(hotel);
              return (
                <article
                  key={`${hotel.scope}-${hotel.slug}`}
                  className="group flex flex-col bg-[#f8f7f5] border border-[#ece9e4]"
                >
                  <Link
                    href={detailHref}
                    className="relative aspect-[16/11] w-full overflow-hidden bg-[#e5e2dc] block"
                  >
                    <img
                      src={hotel.primaryImage}
                      alt={hotel.name}
                      loading={idx < 3 ? "eager" : "lazy"}
                      fetchPriority={idx < 3 ? "high" : "auto"}
                      decoding="async"
                      onError={(e) => {
                        const img = e.currentTarget;
                        if (img.dataset.fallbackApplied) return;
                        img.dataset.fallbackApplied = "1";
                        img.src = "/images/dest-udaipur.jpg";
                      }}
                      className="w-full h-full object-cover transition-transform duration-700 ease-out group-hover:scale-[1.05]"
                    />
                    <span className="absolute top-4 left-4 rounded-full bg-white/95 text-[#0f0f0f] px-3.5 py-1 text-[9px] uppercase tracking-[0.2em] font-medium">
                      {hotel.scope === "domestic"
                        ? "Domestic · India"
                        : `International · ${hotel.regionGroup}`}
                    </span>
                    <button
                      type="button"
                      onClick={(e) => {
                        e.preventDefault();
                        setSetting(hotel.setting);
                        setPage(1);
                      }}
                      className="absolute top-4 right-4 bg-[#041126] text-white px-3 py-1 text-[9px] uppercase tracking-[0.16em] font-medium hover:bg-[#0b2347] transition-colors cursor-pointer"
                      title={`Filter by ${hotel.setting}`}
                    >
                      {hotel.setting}
                    </button>
                  </Link>

                  <div className="p-6 sm:p-7 flex flex-col flex-1">
                    <div className="flex items-center justify-between gap-2 text-[10px] uppercase tracking-[0.18em] text-[#6b6b6b] mb-2">
                      <button
                        type="button"
                        onClick={() => handleCitySelect(hotel.cityLabel)}
                        className="hover:text-[#0f0f0f] transition-colors text-left cursor-pointer"
                        title={`Filter all stays in ${hotel.cityLabel}`}
                      >
                        {hotel.cityLabel}
                      </button>
                      <span>{hotel.scope === "domestic" ? hotel.state || "India" : hotel.country}</span>
                    </div>

                    <h2 className="font-serif text-2xl font-normal text-[#0f0f0f] mb-2.5 leading-snug">
                      <Link
                        href={detailHref}
                        className="hover:text-[#8e795e] transition-colors"
                      >
                        {hotel.name}
                      </Link>
                    </h2>

                    <p className="text-sm text-[#555555] leading-relaxed mb-5 flex-1 line-clamp-3">
                      {hotel.excerpt}
                    </p>

                    <div className="space-y-2 text-xs text-[#444444] border-t border-[#e5e2dc] pt-4 mb-5">
                      <p className="flex items-start gap-2">
                        <MapPin className="w-3.5 h-3.5 text-[#8e795e] shrink-0 mt-0.5" />
                        <span className="line-clamp-1">{hotel.fullLocation || hotel.location}</span>
                      </p>
                      <div className="flex flex-wrap gap-1.5 pt-1">
                        {hotel.normalizedAmenities.slice(0, 4).map((am) => (
                          <span
                            key={am}
                            className="text-[10px] uppercase tracking-[0.12em] px-2 py-0.5 bg-white border border-[#e5e2dc] text-[#555555]"
                          >
                            {am}
                          </span>
                        ))}
                      </div>
                    </div>

                    <div className="flex items-center justify-between pt-3 border-t border-[#e5e2dc]">
                      <Link
                        href={detailHref}
                        className="link-underline text-[#0f0f0f]"
                      >
                        View Detail <ArrowRight className="w-3.5 h-3.5" />
                      </Link>
                      <Link
                        href={`/stays?destination=${hotel.slug}`}
                        className="text-[10px] uppercase tracking-[0.18em] text-[#6b6b6b] hover:text-[#0f0f0f]"
                      >
                        Inquire
                      </Link>
                    </div>
                  </div>
                </article>
              );
            })}
          </div>

          {/* Pagination */}
          {totalPages > 1 && (
            <nav
              aria-label="Destinations pagination"
              className="mt-14 pt-8 border-t border-[#e5e2dc] flex flex-wrap items-center justify-center gap-2"
            >
              <button
                type="button"
                disabled={safePage <= 1}
                onClick={() => goToPage(safePage - 1)}
                aria-label="Previous page"
                className="w-10 h-10 border border-[#d8d4cd] flex items-center justify-center text-[#0f0f0f] disabled:opacity-35 disabled:cursor-not-allowed hover:border-[#0f0f0f] cursor-pointer"
              >
                <ChevronLeft className="w-4 h-4" />
              </button>

              {Array.from({ length: totalPages }, (_, i) => i + 1).map((p) => {
                const isNear =
                  p === 1 || p === totalPages || Math.abs(p - safePage) <= 2;
                if (!isNear) {
                  if (p === 2 || p === totalPages - 1) {
                    return (
                      <span key={p} className="px-2 text-xs text-[#6b6b6b]">
                        …
                      </span>
                    );
                  }
                  return null;
                }
                const active = p === safePage;
                return (
                  <button
                    key={p}
                    type="button"
                    onClick={() => goToPage(p)}
                    aria-current={active ? "page" : undefined}
                    className={`min-w-10 h-10 px-3 border text-xs font-medium transition-colors cursor-pointer ${
                      active
                        ? "bg-[#041126] text-white border-[#041126]"
                        : "bg-white text-[#0f0f0f] border-[#d8d4cd] hover:border-[#0f0f0f]"
                    }`}
                  >
                    {p}
                  </button>
                );
              })}

              <button
                type="button"
                disabled={safePage >= totalPages}
                onClick={() => goToPage(safePage + 1)}
                aria-label="Next page"
                className="w-10 h-10 border border-[#d8d4cd] flex items-center justify-center text-[#0f0f0f] disabled:opacity-35 disabled:cursor-not-allowed hover:border-[#0f0f0f] cursor-pointer"
              >
                <ChevronRight className="w-4 h-4" />
              </button>
            </nav>
          )}
        </>
      )}
    </div>
  );
}
