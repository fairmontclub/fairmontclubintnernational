"use client";

import React, { useEffect, useMemo, useRef, useState } from "react";
import Link from "next/link";
import { useSearchParams } from "next/navigation";
import {
  ArrowRight,
  ChevronLeft,
  ChevronRight,
  Compass,
  Globe,
  MapPin,
  ParkingCircle,
  RotateCcw,
  Search,
  SlidersHorizontal,
  Sparkles,
  Waves,
  Wifi,
  X,
} from "lucide-react";
import "./fern-destinations.css";
import {
  ALL_CATALOG_HOTELS,
  DOMESTIC_CITIES,
  DOMESTIC_CITY_COUNT,
  getDomesticHotels,
  getHotelDetailHref,
  getInternationalHotels,
  INTL_CONTINENTS,
  INTL_COUNTRIES,
  INTL_COUNTRY_COUNT,
  TOTAL_CATALOG_COUNT,
  type CatalogHotel,
  type HotelScope,
  type IntlContinent,
} from "@/data/destinationsCatalog";
import { useFocusTrap } from "@/lib/useFocusTrap";

const PER_PAGE = 21;

const CONTINENT_META: Record<IntlContinent, string> = {
  All: "All",
  Asia: "Asia",
  Europe: "Europe",
  America: "America",
  Africa: "Africa",
  Oceania: "Oceania",
  "Middle East": "Middle East",
};

function AmenityIcon({ label }: { label: string }) {
  const lower = label.toLowerCase();
  if (lower.includes("wifi") || lower.includes("wi-fi")) {
    return <Wifi className="w-3.5 h-3.5 text-[#041126] shrink-0" />;
  }
  if (lower.includes("spa")) {
    return <Sparkles className="w-3.5 h-3.5 text-[#041126] shrink-0" />;
  }
  if (lower.includes("park")) {
    return <ParkingCircle className="w-3.5 h-3.5 text-[#041126] shrink-0" />;
  }
  if (lower.includes("pool") || lower.includes("swim")) {
    return <Waves className="w-3.5 h-3.5 text-[#041126] shrink-0" />;
  }
  return <MapPin className="w-3.5 h-3.5 text-[#041126] shrink-0" />;
}

export function HotelsDirectoryExperience({
  scope,
}: {
  scope: HotelScope | "all";
}) {
  const searchParams = useSearchParams();
  const isAllMode = scope === "all";
  const [selectedScope, setSelectedScope] = useState<"all" | HotelScope>(() => {
    if (!isAllMode) return scope;
    const urlScope = searchParams.get("scope");
    return urlScope === "domestic" || urlScope === "international" ? urlScope : "all";
  });

  const isDomestic = isAllMode ? selectedScope === "domestic" : scope === "domestic";
  const isInternational = isAllMode ? selectedScope === "international" : scope === "international";

  const allHotels = useMemo(() => {
    if (isDomestic) return getDomesticHotels();
    if (isInternational) return getInternationalHotels();
    return ALL_CATALOG_HOTELS;
  }, [isDomestic, isInternational]);

  const sidebarOptions = useMemo(() => {
    if (isDomestic) return DOMESTIC_CITIES;
    if (isInternational) return INTL_COUNTRIES;
    return Array.from(new Set([...DOMESTIC_CITIES, ...INTL_COUNTRIES]));
  }, [isDomestic, isInternational]);

  // Initialize from URL parameters when present
  const [selectedItems, setSelectedItems] = useState<string[]>(() => {
    const fromArr = searchParams.getAll(isDomestic ? "city[]" : "country[]");
    const single = searchParams.get(isDomestic ? "city" : "country");
    const raw = [...fromArr, ...(single ? [single] : [])].filter(Boolean);
    return raw.filter((v) => sidebarOptions.includes(v));
  });

  const [selectedContinent, setSelectedContinent] = useState<IntlContinent>(() => {
    if (isDomestic) return "All";
    const c = searchParams.get("continent") || "All";
    return (INTL_CONTINENTS.includes(c as IntlContinent) ? c : "All") as IntlContinent;
  });

  const [searchTerm, setSearchTerm] = useState(() => searchParams.get("search") || "");
  const [sortBy, setSortBy] = useState<"default" | "name" | "state">(() => {
    const s = searchParams.get("sort");
    return s === "name" || s === "state" ? s : "default";
  });

  const [page, setPage] = useState<number>(() => {
    const p = Number(searchParams.get("page") || "1");
    return Number.isFinite(p) && p >= 1 ? p : 1;
  });

  const [drawerOpen, setDrawerOpen] = useState(false);
  const drawerRef = useRef<HTMLDivElement>(null);
  const resultsRef = useRef<HTMLDivElement>(null);

  useFocusTrap(drawerRef, drawerOpen);

  useEffect(() => {
    if (!drawerOpen) return;
    const onKey = (e: KeyboardEvent) => {
      if (e.key === "Escape") setDrawerOpen(false);
    };
    window.addEventListener("keydown", onKey);
    return () => window.removeEventListener("keydown", onKey);
  }, [drawerOpen]);

  // Filter + Sort
  const filteredHotels = useMemo(() => {
    const q = searchTerm.trim().toLowerCase();
    let list = allHotels.filter((h) => {
      if (!isDomestic && selectedContinent !== "All" && h.continent !== selectedContinent) {
        return false;
      }
      if (selectedItems.length > 0) {
        const key = h.scope === "domestic" ? h.city : h.filterCountry;
        if (!selectedItems.includes(key)) return false;
      }
      if (q) {
        const hay = `${h.name} ${h.city} ${h.state} ${h.country} ${h.location}`.toLowerCase();
        if (!hay.includes(q)) return false;
      }
      return true;
    });

    if (sortBy === "name") {
      list = [...list].sort((a, b) => a.name.localeCompare(b.name));
    } else if (sortBy === "state") {
      list = [...list].sort((a, b) => {
        const aGroup = a.scope === "domestic" ? a.state : a.country;
        const bGroup = b.scope === "domestic" ? b.state : b.country;
        return aGroup.localeCompare(bGroup) || a.name.localeCompare(b.name);
      });
    }

    return list;
  }, [allHotels, isDomestic, searchTerm, selectedContinent, selectedItems, sortBy]);

  const totalPages = Math.max(1, Math.ceil(filteredHotels.length / PER_PAGE));
  const safePage = Math.min(page, totalPages);

  const pagedHotels = useMemo(() => {
    const start = (safePage - 1) * PER_PAGE;
    return filteredHotels.slice(start, start + PER_PAGE);
  }, [filteredHotels, safePage]);

  const toggleItem = (val: string) => {
    setSelectedItems((prev) =>
      prev.includes(val) ? prev.filter((x) => x !== val) : [...prev, val]
    );
    setPage(1);
  };

  const resetAll = () => {
    if (isAllMode) setSelectedScope("all");
    setSelectedItems([]);
    setSelectedContinent("All");
    setSearchTerm("");
    setSortBy("default");
    setPage(1);
  };

  const handlePageChange = (nextPage: number) => {
    if (nextPage < 1 || nextPage > totalPages) return;
    setPage(nextPage);
    resultsRef.current?.scrollIntoView({ behavior: "smooth", block: "start" });
  };

  const hasActiveFilters =
    (isAllMode && selectedScope !== "all") ||
    selectedItems.length > 0 ||
    selectedContinent !== "All" ||
    searchTerm.trim().length > 0;

  return (
    <div className="fd-scope">
      {/* Hero Banner matching reference experience */}
      <section className="fd-hero">
        <div
          className="fd-hero-bg"
          style={{
            backgroundImage: `url('${
              isDomestic
                ? "/images/destinations/india-hero.jpg"
                : "/images/destinations/international-hero.jpg"
            }')`,
          }}
        />
        <div className="fd-hero-ov" />
        <div className="fd-ring fd-ring-1" />
        <div className="fd-ring fd-ring-2" />
        <div className="fd-dot fd-dot-1" />
        <div className="fd-dot fd-dot-2" />
        <svg
          className="fd-plane"
          viewBox="0 0 80 32"
          fill="none"
          xmlns="http://www.w3.org/2000/svg"
          aria-hidden="true"
        >
          <path d="M0 18L60 8L80 16L60 18L55 28L45 20L0 18Z" fill="white" />
          <path d="M50 18L48 24L55 20Z" fill="white" opacity="0.6" />
        </svg>

        <div className="fd-hero-content">
          <div>
            <nav aria-label="Breadcrumb" className="fd-bc">
              <Link href="/">Home</Link>
              <ChevronRight className="w-3.5 h-3.5 text-white/70 shrink-0" />
              <span style={{ color: "#ffffff" }}>
                {isAllMode && selectedScope === "all"
                  ? "Hotels & Resorts"
                  : isDomestic
                    ? "Domestic Hotels & Resorts"
                    : "International Hotels & Resorts"}
              </span>
            </nav>
            <span className="fd-type">
              <span className="fd-type-dot" />
              {isAllMode && selectedScope === "all"
                ? "Hotels & Suites"
                : isDomestic
                  ? "Domestic Stays"
                  : "Global Stays"}
            </span>
          </div>

          <span className="fd-script">
            {isAllMode && selectedScope === "all"
              ? "Welcome Home"
              : isDomestic
                ? "Explore India"
                : "Around the World"}
          </span>

          <h1 className="fd-title">
            {isAllMode && selectedScope === "all" ? (
              <>Hotels &amp; Resorts</>
            ) : isDomestic ? (
              <>Domestic Hotels &amp; Resorts</>
            ) : (
              <>International Hotels &amp; Resorts</>
            )}
          </h1>

          <p className="fd-desc">
            {isAllMode && selectedScope === "all"
              ? `Browse all ${TOTAL_CATALOG_COUNT} partner hotels and resorts across ${DOMESTIC_CITY_COUNT} Indian cities and ${INTL_COUNTRY_COUNT} international destinations — with dedicated property galleries and concierge booking.`
              : isDomestic
                ? `Browse luxury hotels and partner resorts connected to your domestic destinations, city by city across ${DOMESTIC_CITY_COUNT} Indian destinations, with dedicated detail pages for every property.`
                : `Browse our global partner hotel portfolio across ${INTL_COUNTRY_COUNT} international destinations and 6 continents, each opening into a dedicated gallery and concierge inquiry experience.`}
          </p>

          <div className="fd-chips">
            {isAllMode && selectedScope === "all" ? (
              <>
                <span className="fd-chip">{TOTAL_CATALOG_COUNT} Hotels &amp; Resorts</span>
                <span className="fd-chip">{DOMESTIC_CITY_COUNT} Indian Cities</span>
                <span className="fd-chip">{INTL_COUNTRY_COUNT} Countries</span>
              </>
            ) : (
              <>
                <span className="fd-chip">
                  {isDomestic ? `${DOMESTIC_CITY_COUNT} Cities` : `${INTL_COUNTRY_COUNT} Countries`}
                </span>
                {!isDomestic && <span className="fd-chip">6 Continents</span>}
                <Link
                  href={isDomestic ? "/international" : "/india"}
                  className="fd-chip hover:bg-white hover:text-[#041126] transition-colors"
                >
                  <span>
                    {isDomestic
                      ? "Switch to International →"
                      : "Switch to Domestic (India) →"}
                  </span>
                </Link>
              </>
            )}
          </div>
        </div>
      </section>

      {/* Navy Stats Bar */}
      <div className="fd-sbar">
        <div className="fd-sbar-in">
          {isAllMode && selectedScope === "all" ? (
            <>
              <div className="fd-sp">
                <span className="fd-sp-n">{TOTAL_CATALOG_COUNT}</span>
                <span className="fd-sp-l">Hotels &amp; Resorts</span>
              </div>
              <div className="fd-sp-d" />
              <div className="fd-sp">
                <span className="fd-sp-n">{DOMESTIC_CITIES.length}</span>
                <span className="fd-sp-l">Indian Cities</span>
              </div>
              <div className="fd-sp-d" />
              <div className="fd-sp">
                <span className="fd-sp-n">{INTL_COUNTRIES.length}</span>
                <span className="fd-sp-l">Countries</span>
              </div>
            </>
          ) : !isDomestic ? (
            <>
              <div className="fd-sp">
                <span className="fd-sp-n">6</span>
                <span className="fd-sp-l">Continents</span>
              </div>
              <div className="fd-sp-d" />
              <div className="fd-sp">
                <span className="fd-sp-n">{INTL_COUNTRIES.length}</span>
                <span className="fd-sp-l">Countries</span>
              </div>
            </>
          ) : (
            <div className="fd-sp">
              <span className="fd-sp-n">{DOMESTIC_CITIES.length}</span>
              <span className="fd-sp-l">Cities</span>
            </div>
          )}
        </div>
      </div>

      {/* Scope / Continent Pill Strip */}
      {(isAllMode || !isDomestic) && (
        <nav className="fd-cont-bar" aria-label="Filter hotels by region">
          <div className="fd-cont-inner">
            {isAllMode && (
              <>
                {(
                  [
                    { id: "all", label: "All Hotels & Resorts" },
                    { id: "domestic", label: "India (Domestic)" },
                    { id: "international", label: "International" },
                  ] as const
                ).map((item) => {
                  const active = selectedScope === item.id;
                  return (
                    <button
                      key={item.id}
                      type="button"
                      onClick={() => {
                        setSelectedScope(item.id);
                        setSelectedItems([]);
                        if (item.id === "domestic") setSelectedContinent("All");
                        setPage(1);
                      }}
                      aria-pressed={active}
                      className={`fd-cont-pill ${active ? "active" : ""}`}
                    >
                      <span>{item.label}</span>
                    </button>
                  );
                })}
                {!isDomestic && <span className="mx-1 h-4 w-px bg-gray-300 self-center" aria-hidden="true" />}
              </>
            )}
            {!isDomestic &&
              INTL_CONTINENTS.map((cont) => {
                const active = selectedContinent === cont;
                return (
                  <button
                    key={cont}
                    type="button"
                    onClick={() => {
                      setSelectedContinent(cont);
                      setPage(1);
                    }}
                    aria-pressed={active}
                    className={`fd-cont-pill ${active ? "active" : ""}`}
                  >
                    <Globe className="w-3.5 h-3.5 shrink-0" />
                    <span>{CONTINENT_META[cont]}</span>
                  </button>
                );
              })}
          </div>
        </nav>
      )}

      {/* Mobile Sticky Filter Bar */}
      <div className="fd-mob-bar">
        <button
          type="button"
          onClick={() => setDrawerOpen(true)}
          className="fd-mob-btn"
        >
          <SlidersHorizontal className="w-4 h-4" />
          <span>Filter</span>
          {hasActiveFilters && (
            <span className="ml-1 bg-white text-[#041126] rounded-full px-1.5 py-0.5 text-[10px]">
              {selectedItems.length + (selectedContinent !== "All" ? 1 : 0)}
            </span>
          )}
        </button>
        <span className="text-xs font-semibold text-gray-600">
          {isAllMode && selectedScope === "all"
            ? "Hotels & Resorts"
            : isDomestic
              ? "Domestic Stays"
              : "Global Stays"}{" "}
          · Page <strong className="text-[#041126]">{safePage}</strong> of{" "}
          {totalPages}
        </span>
      </div>

      {/* Mobile Filter Drawer */}
      {drawerOpen && (
        <div className="fixed inset-0 z-[500] flex">
          <div
            className="fixed inset-0 bg-black/50 backdrop-blur-xs"
            onClick={() => setDrawerOpen(false)}
          />
          <div
            ref={drawerRef}
            tabIndex={-1}
            role="dialog"
            aria-modal="true"
            aria-label="Filter hotels"
            className="relative z-10 w-[88%] max-w-[360px] h-full bg-white shadow-2xl flex flex-col overflow-hidden focus:outline-none"
          >
            <div className="bg-[#041126] text-white px-5 py-4 flex items-center justify-between">
              <h2 className="text-sm font-extrabold uppercase tracking-wider">
                Filter Hotels
              </h2>
              <button
                type="button"
                onClick={() => setDrawerOpen(false)}
                aria-label="Close filter drawer"
                className="w-8 h-8 rounded-full bg-white/10 flex items-center justify-center hover:bg-white/20 cursor-pointer"
              >
                <X className="w-4 h-4" />
              </button>
            </div>

            <div className="flex-1 overflow-y-auto p-4 space-y-5">
              {!isDomestic && (
                <div>
                  <p className="text-[11px] font-extrabold uppercase tracking-wider text-[#041126] mb-2.5">
                    Continent
                  </p>
                  <div className="flex flex-wrap gap-2">
                    {INTL_CONTINENTS.map((cont) => (
                      <button
                        key={cont}
                        type="button"
                        onClick={() => {
                          setSelectedContinent(cont);
                          setPage(1);
                        }}
                        className={`px-3 py-1.5 rounded-full text-xs font-semibold border cursor-pointer ${
                          selectedContinent === cont
                            ? "bg-[#041126] text-white border-[#041126]"
                            : "bg-white text-gray-700 border-gray-200"
                        }`}
                      >
                        {cont}
                      </button>
                    ))}
                  </div>
                </div>
              )}

              <div>
                <label
                  htmlFor="mobile-hotel-search"
                  className="block text-[11px] font-extrabold uppercase tracking-wider text-[#041126] mb-2"
                >
                  Search Property or {isDomestic ? "City" : "Country"}
                </label>
                <div className="fd-sb-wrap">
                  <input
                    id="mobile-hotel-search"
                    type="text"
                    value={searchTerm}
                    onChange={(e) => {
                      setSearchTerm(e.target.value);
                      setPage(1);
                    }}
                    placeholder={
                      isDomestic ? "e.g., Goa, Udaipur, Marriott..." : "e.g., Dubai, Paris, Bali..."
                    }
                  />
                </div>
              </div>

              <div>
                <p className="text-[11px] font-extrabold uppercase tracking-wider text-[#041126] mb-2">
                  {isAllMode && selectedScope === "all"
                    ? "City / Country"
                    : isDomestic
                      ? "City"
                      : "Country"}
                </p>
                <ul className="fd-city-list max-h-[340px]">
                  {sidebarOptions.map((opt) => (
                    <li key={opt} className="fd-city-li">
                      <label>
                        <span className="flex items-center gap-2.5 min-w-0">
                          <input
                            type="checkbox"
                            checked={selectedItems.includes(opt)}
                            onChange={() => toggleItem(opt)}
                          />
                          <span className="truncate">{opt}</span>
                        </span>
                      </label>
                    </li>
                  ))}
                </ul>
              </div>
            </div>

            <div className="p-4 border-t border-gray-100 flex items-center gap-3 bg-gray-50">
              <button
                type="button"
                onClick={resetAll}
                className="flex-1 py-2.5 rounded-full border border-gray-300 text-xs font-bold text-gray-700 bg-white cursor-pointer"
              >
                Clear All
              </button>
              <button
                type="button"
                onClick={() => setDrawerOpen(false)}
                className="flex-1 py-2.5 rounded-full bg-[#041126] text-white text-xs font-bold cursor-pointer"
              >
                Show {filteredHotels.length} Hotels
              </button>
            </div>
          </div>
        </div>
      )}

      {/* Main Two-Column Directory */}
      <section className="fd-ws" id="hotel-results" ref={resultsRef}>
        <div className="fd-ws-in">
          <div className="fd-layout">
            {/* Desktop Sticky Sidebar */}
            <aside className="fd-sidebar" aria-label="Hotel filters">
              {!isDomestic && (
                <div className="fd-callout-card">
                  <svg
                    className="w-7 h-5 text-white shrink-0"
                    viewBox="0 0 80 32"
                    fill="none"
                    xmlns="http://www.w3.org/2000/svg"
                    aria-hidden="true"
                  >
                    <path d="M0 18L60 8L80 16L60 18L55 28L45 20L0 18Z" fill="white" />
                    <path d="M50 18L48 24L55 20Z" fill="white" opacity="0.6" />
                  </svg>
                  <h4>Plan Your International Getaway</h4>
                  <p>
                    Discover top destinations, luxury resorts, and handpicked
                    hotels around the world — curated by Fairmont Club
                    International.
                  </p>
                </div>
              )}

              {/* Quick Search Box */}
              <div className="fd-s-card">
                <div className="fd-s-head">
                  <div className="fd-s-head-left">
                    <Search className="w-3.5 h-3.5 text-white" />
                    <h3>Search</h3>
                  </div>
                </div>
                <div className="fd-s-body">
                  <div className="fd-sb-wrap">
                    <input
                      type="text"
                      aria-label="Search hotel name, city, or destination"
                      value={searchTerm}
                      onChange={(e) => {
                        setSearchTerm(e.target.value);
                        setPage(1);
                      }}
                      placeholder={
                        isDomestic
                          ? "City, state, hotel..."
                          : "Destination, country, hotel..."
                      }
                    />
                  </div>
                </div>
              </div>

              {/* City / Country Checkbox List */}
              <div className="fd-s-card">
                <div className="fd-s-head">
                  <div className="fd-s-head-left">
                    <MapPin className="w-3.5 h-3.5 text-white" />
                    <h3>{isAllMode && selectedScope === "all" ? "City / Country" : isDomestic ? "City" : "Country"}</h3>
                  </div>
                </div>
                <div className="fd-s-body">
                  <ul className="fd-city-list">
                    {sidebarOptions.map((opt) => (
                      <li key={opt} className="fd-city-li">
                        <label>
                          <span className="flex items-center gap-2.5 min-w-0">
                            <input
                              type="checkbox"
                              name={isDomestic ? "city[]" : "country[]"}
                              value={opt}
                              checked={selectedItems.includes(opt)}
                              onChange={() => toggleItem(opt)}
                            />
                            <span className="truncate">{opt}</span>
                          </span>
                        </label>
                      </li>
                    ))}
                  </ul>

                  {hasActiveFilters && (
                    <button
                      type="button"
                      onClick={resetAll}
                      className="fd-reset-btn"
                    >
                      <RotateCcw className="w-3.5 h-3.5" />
                      <span>Clear Filters</span>
                    </button>
                  )}
                </div>
              </div>
            </aside>

            {/* Catalog Results Column */}
            <div>
              {/* Top Count & Sort Strip */}
              <div className="fd-ct">
                <div className="fd-ct-info">
                  Page <strong>{safePage}</strong> of{" "}
                  <strong>{totalPages}</strong> &nbsp;·&nbsp;{" "}
                  <span>
                    {isAllMode && selectedScope === "all"
                      ? "All Hotels & Resorts"
                      : isDomestic
                        ? "Domestic Collection"
                        : "Global Collection"}
                  </span>
                </div>

                <div className="fd-ct-sort">
                  <label htmlFor="sortSel">Sort:</label>
                  <select
                    id="sortSel"
                    value={sortBy}
                    onChange={(e) => {
                      setSortBy(e.target.value as "default" | "name" | "state");
                      setPage(1);
                    }}
                  >
                    <option value="default">Latest</option>
                    <option value="name">Name A–Z</option>
                    <option value="state">
                      {isAllMode && selectedScope === "all"
                        ? "By State / Country"
                        : isDomestic
                          ? "By State"
                          : "By Country"}
                    </option>
                  </select>
                </div>
              </div>

              {/* Active Filter Chips */}
              {hasActiveFilters && (
                <div className="fd-afc">
                  <span className="text-[10.5px] font-bold uppercase tracking-wider text-gray-400">
                    Active:
                  </span>
                  {selectedContinent !== "All" && (
                    <button
                      type="button"
                      onClick={() => {
                        setSelectedContinent("All");
                        setPage(1);
                      }}
                      className="fd-afc-chip"
                    >
                      <span>{selectedContinent}</span>
                      <X className="w-3 h-3" />
                    </button>
                  )}
                  {selectedItems.map((item) => (
                    <button
                      key={item}
                      type="button"
                      onClick={() => toggleItem(item)}
                      className="fd-afc-chip"
                    >
                      <span>{item}</span>
                      <X className="w-3 h-3" />
                    </button>
                  ))}
                  {searchTerm.trim() && (
                    <button
                      type="button"
                      onClick={() => {
                        setSearchTerm("");
                        setPage(1);
                      }}
                      className="fd-afc-chip"
                    >
                      <span>&ldquo;{searchTerm.trim()}&rdquo;</span>
                      <X className="w-3 h-3" />
                    </button>
                  )}
                  <button
                    type="button"
                    onClick={resetAll}
                    className="text-xs font-bold text-[#041126] underline ml-2 cursor-pointer"
                  >
                    Reset all
                  </button>
                </div>
              )}

              {/* Results Grid */}
              {pagedHotels.length === 0 ? (
                <div className="text-center py-16 px-6 bg-[#f8fafc] rounded-3xl border border-dashed border-[#041126]/20">
                  <Compass className="w-12 h-12 text-[#041126]/30 mx-auto mb-4" />
                  <h3 className="text-xl font-extrabold text-[#041126] mb-2">
                    No hotels match these filters
                  </h3>
                  <p className="text-sm text-gray-500 mb-6">
                    Try clearing one or more selected{" "}
                    {isDomestic ? "cities" : "countries or continents"} to view
                    more sanctuaries.
                  </p>
                  <button
                    type="button"
                    onClick={resetAll}
                    className="inline-flex items-center gap-2 px-6 py-3 bg-[#041126] text-white rounded-full text-xs font-bold cursor-pointer"
                  >
                    Reset Filters
                  </button>
                </div>
              ) : (
                <div className="fd-grid" id="cardsGrid">
                  {pagedHotels.map((hotel: CatalogHotel, idx: number) => {
                    const detailHref = getHotelDetailHref(hotel);
                    const previewAmenities = (
                      hotel.cardAmenities.length
                        ? hotel.cardAmenities
                        : hotel.amenities
                    ).slice(0, 4);

                    return (
                      <article key={hotel.slug} className="fd-card">
                        <Link href={detailHref} className="fd-card-img block">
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
                          />
                          {hotel.scope === "international" && hotel.continent && (
                            <span className="fd-card-cont">
                              <Globe className="w-3 h-3" />
                              {hotel.continent}
                            </span>
                          )}
                        </Link>

                        <div className="fd-card-body">
                          <div className="fd-card-loc">
                            <MapPin className="w-3.5 h-3.5 text-[#041126] shrink-0" />
                            <span className="truncate">{hotel.location}</span>
                          </div>

                          <h2 className="fd-card-name">
                            <Link
                              href={detailHref}
                              className="hover:underline"
                            >
                              {hotel.name}
                            </Link>
                          </h2>

                          <p className="fd-card-desc">
                            {hotel.excerpt || hotel.aboutParagraphs[0]}
                          </p>

                          <div className="fd-amenities">
                            {previewAmenities.map((am) => (
                              <div key={am} className="fd-am">
                                <AmenityIcon label={am} />
                                <span className="truncate">{am}</span>
                              </div>
                            ))}
                          </div>

                          <div className="fd-card-foot">
                            <span className="fd-card-state">
                              {hotel.countryTag || hotel.city}
                            </span>
                            <Link href={detailHref} className="fd-card-btn">
                              <span>View Detail</span>
                              <ArrowRight className="w-3.5 h-3.5" />
                            </Link>
                          </div>
                        </div>
                      </article>
                    );
                  })}
                </div>
              )}

              {/* Pagination Controls */}
              {totalPages > 1 && (
                <nav aria-label="Hotel pagination" className="fd-pag-wrap">
                  <button
                    type="button"
                    disabled={safePage <= 1}
                    onClick={() => handlePageChange(safePage - 1)}
                    className="fd-pg"
                    aria-label="Previous page"
                  >
                    <ChevronLeft className="w-4 h-4" />
                  </button>

                  {Array.from({ length: totalPages }, (_, i) => i + 1).map(
                    (num) => (
                      <button
                        key={num}
                        type="button"
                        onClick={() => handlePageChange(num)}
                        aria-current={num === safePage ? "page" : undefined}
                        className={`fd-pg ${num === safePage ? "on" : ""}`}
                      >
                        {num}
                      </button>
                    )
                  )}

                  <button
                    type="button"
                    disabled={safePage >= totalPages}
                    onClick={() => handlePageChange(safePage + 1)}
                    className="fd-pg"
                    aria-label="Next page"
                  >
                    <ChevronRight className="w-4 h-4" />
                  </button>
                </nav>
              )}
            </div>
          </div>
        </div>
      </section>
    </div>
  );
}
