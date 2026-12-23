"use client";

import React, { useEffect, useMemo, useRef, useState } from "react";
import Link from "next/link";
import Image from "next/image";
import { usePathname, useRouter } from "next/navigation";
import {
  ArrowRight,
  Building2,
  ChevronDown,
  ChevronRight,
  Compass,
  Globe,
  Menu,
  Phone,
  Search,
  X,
} from "lucide-react";
import { BrandMark } from "./BrandMark";
import { CURRENCIES, PRIMARY_NAV, NavItem, SITE_BRAND } from "@/data/siteConfig";
import { PROPERTIES, Region } from "@/data/properties";
import {
  ALL_CATALOG_HOTELS,
  DOMESTIC_CITY_COUNT,
  DOMESTIC_HOTEL_COUNT,
  getHotelDetailHref,
  INTL_COUNTRY_COUNT,
  INTL_HOTEL_COUNT,
} from "@/data/destinationsCatalog";
import { useFocusTrap } from "@/lib/useFocusTrap";

export function Header() {
  const pathname = usePathname();
  const router = useRouter();
  const isHome = pathname === "/";
  const isSafari = pathname.startsWith("/safari");

  const [scrolled, setScrolled] = useState(false);
  const [menuOpen, setMenuOpen] = useState(false);
  const [finderOpen, setFinderOpen] = useState(false);
  const [expandedNavId, setExpandedNavId] = useState<string | null>("hotels");
  const [selectedCurrency, setSelectedCurrency] = useState<string>("INR");
  const [currencyOpen, setCurrencyOpen] = useState(false);
  const [destDropdownOpen, setDestDropdownOpen] = useState(false);

  const menuDialogRef = useRef<HTMLDivElement>(null);
  const finderDialogRef = useRef<HTMLDivElement>(null);
  const destDropdownRef = useRef<HTMLDivElement>(null);
  useFocusTrap(menuDialogRef, menuOpen);
  useFocusTrap(finderDialogRef, finderOpen);

  useEffect(() => {
    if (!destDropdownOpen) return;
    const handleOutside = (e: MouseEvent) => {
      if (destDropdownRef.current && !destDropdownRef.current.contains(e.target as Node)) {
        setDestDropdownOpen(false);
      }
    };
    document.addEventListener("mousedown", handleOutside);
    return () => document.removeEventListener("mousedown", handleOutside);
  }, [destDropdownOpen]);

  // Discovery / Search state
  const [query, setQuery] = useState("");
  const [regionFilter, setRegionFilter] = useState<"All" | Region>("All");
  const [checkIn, setCheckIn] = useState("2027-06-12");
  const [checkOut, setCheckOut] = useState("2027-06-16");
  const [guests, setGuests] = useState(2);

  useEffect(() => {
    const onScroll = () => setScrolled(window.scrollY > 360);
    onScroll();
    window.addEventListener("scroll", onScroll, { passive: true });
    return () => window.removeEventListener("scroll", onScroll);
  }, []);

  useEffect(() => {
    setMenuOpen(false);
    setFinderOpen(false);
    setCurrencyOpen(false);
    setDestDropdownOpen(false);
  }, [pathname]);

  useEffect(() => {
    const onKeyDown = (e: KeyboardEvent) => {
      if (e.key === "Escape") {
        setMenuOpen(false);
        setFinderOpen(false);
        setCurrencyOpen(false);
        setDestDropdownOpen(false);
      }
    };
    window.addEventListener("keydown", onKeyDown);
    return () => window.removeEventListener("keydown", onKeyDown);
  }, []);

  useEffect(() => {
    if (menuOpen || finderOpen) {
      document.documentElement.style.overflow = "hidden";
      document.documentElement.style.overscrollBehavior = "none";
      document.body.style.overflow = "hidden";
      document.body.style.overscrollBehavior = "none";
      document.documentElement.dataset.headerModal = "open";
    } else {
      document.documentElement.style.overflow = "";
      document.documentElement.style.overscrollBehavior = "";
      document.body.style.overflow = "";
      document.body.style.overscrollBehavior = "";
      delete document.documentElement.dataset.headerModal;
    }
    return () => {
      document.documentElement.style.overflow = "";
      document.documentElement.style.overscrollBehavior = "";
      document.body.style.overflow = "";
      document.body.style.overscrollBehavior = "";
      delete document.documentElement.dataset.headerModal;
    };
  }, [menuOpen, finderOpen]);

  const activeCategory: NavItem | undefined = useMemo(
    () => PRIMARY_NAV.find((n) => n.id === expandedNavId),
    [expandedNavId]
  );

  const filteredFinder = useMemo(() => {
    const q = query.trim().toLowerCase();
    return PROPERTIES.filter((p) => {
      const matchRegion = regionFilter === "All" || p.region === regionFilter;
      const matchQuery =
        !q ||
        p.name.toLowerCase().includes(q) ||
        p.location.toLowerCase().includes(q) ||
        p.country.toLowerCase().includes(q) ||
        p.category.toLowerCase().includes(q);
      return matchRegion && matchQuery;
    });
  }, [query, regionFilter]);

  const filteredCatalogHotels = useMemo(() => {
    const q = query.trim().toLowerCase();
    return ALL_CATALOG_HOTELS.filter((h) => {
      if (regionFilter === "India" && h.scope !== "domestic") return false;
      if (regionFilter === "Europe" && h.continent !== "Europe") return false;
      if (regionFilter === "Asia-Pacific" && h.continent !== "Asia" && h.continent !== "Oceania") return false;
      if (regionFilter === "Middle East & Africa" && h.continent !== "Middle East" && h.continent !== "Africa") return false;
      if (regionFilter === "Americas" && h.continent !== "America") return false;
      if (!q) return true;
      return `${h.name} ${h.city} ${h.state} ${h.country} ${h.location}`
        .toLowerCase()
        .includes(q);
    }).slice(0, 9);
  }, [query, regionFilter]);

  const handleGoToStays = (slug?: string) => {
    const params = new URLSearchParams();
    if (slug) params.set("destination", slug);
    if (checkIn) params.set("checkIn", checkIn);
    if (checkOut) params.set("checkOut", checkOut);
    params.set("adults", String(guests));
    params.set("suites", "1");
    setFinderOpen(false);
    setMenuOpen(false);
    router.push(`/stays?${params.toString()}`);
  };

  return (
    <>
      {/* Top Brand Wordmark — Centered over Hero on Home (scrolls with hero), clean white bar on Subpages (omitted on /safari which uses its own pill navbar) */}
      {isHome ? (
        <header className="pointer-events-none absolute top-0 left-0 right-0 z-30 flex justify-center pt-6 sm:pt-8">
          <Link
            href="/"
            aria-label="Fairmont Club International Home"
            className="pointer-events-auto inline-flex flex-col items-center"
          >
            <BrandMark light showSubtitle />
          </Link>
        </header>
      ) : !isSafari ? (
        <header className="fixed top-0 left-0 right-0 z-30 h-20 bg-white/95 backdrop-blur-md border-b border-[#e5e2dc]">
          <div className="max-w-[1440px] mx-auto h-full px-4 sm:px-6 lg:px-12 flex items-center justify-between gap-2 sm:gap-4">
            <div className="hidden sm:flex items-center gap-3 md:gap-6">
              <Link
                href="/"
                className="text-[10px] uppercase tracking-[0.22em] text-[#6b6b6b] hover:text-[#0f0f0f] transition-colors"
              >
                Club Home
              </Link>

              {/* Destinations Dropdown (India / Domestic & International) */}
              <div
                ref={destDropdownRef}
                className="relative"
                onMouseEnter={() => setDestDropdownOpen(true)}
                onMouseLeave={() => setDestDropdownOpen(false)}
              >
                <button
                  type="button"
                  onClick={(e) => {
                    if (e.detail === 0) {
                      setDestDropdownOpen((v) => !v);
                    } else {
                      setDestDropdownOpen(true);
                    }
                  }}
                  aria-expanded={destDropdownOpen}
                  aria-haspopup="menu"
                  className="inline-flex items-center gap-1.5 text-[10px] uppercase tracking-[0.22em] text-[#0f0f0f] hover:opacity-70 transition-opacity cursor-pointer py-2"
                >
                  <span>Destinations</span>
                  <ChevronDown className="w-3.5 h-3.5" />
                </button>

                {destDropdownOpen && (
                  <div
                    role="menu"
                    className="absolute left-0 top-full w-60 bg-white border border-[#e5e2dc] shadow-xl py-2 z-50"
                  >
                    <Link
                      href="/india"
                      role="menuitem"
                      onClick={() => setDestDropdownOpen(false)}
                      className="flex items-center gap-3 px-4 py-3 text-xs font-medium text-[#0f0f0f] hover:bg-[#f7f8fa] transition-colors"
                    >
                      <Building2 className="w-4 h-4 text-[#041126] shrink-0" />
                      <div>
                        <span className="block font-semibold">India / Domestic</span>
                        <span className="text-[10px] text-[#6b6b6b]">
                          {DOMESTIC_HOTEL_COUNT} Hotels · {DOMESTIC_CITY_COUNT} Cities
                        </span>
                      </div>
                    </Link>
                    <Link
                      href="/international"
                      role="menuitem"
                      onClick={() => setDestDropdownOpen(false)}
                      className="flex items-center gap-3 px-4 py-3 text-xs font-medium text-[#0f0f0f] hover:bg-[#f7f8fa] transition-colors border-t border-[#f1efe9]"
                    >
                      <Globe className="w-4 h-4 text-[#041126] shrink-0" />
                      <div>
                        <span className="block font-semibold">International</span>
                        <span className="text-[10px] text-[#6b6b6b]">
                          {INTL_HOTEL_COUNT} Hotels · {INTL_COUNTRY_COUNT} Countries
                        </span>
                      </div>
                    </Link>
                  </div>
                )}
              </div>

              <Link
                href="/membership"
                className="text-[10px] uppercase tracking-[0.22em] text-[#6b6b6b] hover:text-[#0f0f0f] transition-colors"
              >
                Membership
              </Link>
            </div>

            <Link href="/" aria-label="Fairmont Club International Home" className="mx-auto sm:mx-0">
              <BrandMark />
            </Link>
            <button
              type="button"
              onClick={() => setFinderOpen(true)}
              className="hidden sm:inline-flex items-center gap-2 text-[10px] uppercase tracking-[0.22em] border border-[#0f0f0f] px-4 py-2 hover:bg-[#0f0f0f] hover:text-white transition-colors cursor-pointer"
            >
              <Search className="w-3.5 h-3.5" /> Find Stay
            </button>
          </div>
        </header>
      ) : null}

      {/* Signature Floating Pill Dock (full-width bottom bar on mobile, floating pill on sm+) */}
      <div className="fixed bottom-0 inset-x-0 sm:bottom-6 sm:inset-x-auto sm:left-1/2 sm:-translate-x-1/2 z-40">
        <div className="flex items-center justify-between sm:justify-center gap-1 sm:gap-1.5 sm:rounded-full bg-[#161818]/94 sm:bg-[#161818]/78 backdrop-blur-md border-t sm:border border-white/15 px-2 pt-2 pb-[max(0.6rem,env(safe-area-inset-bottom))] sm:p-1.5 shadow-[0_-8px_30px_rgba(0,0,0,0.28)] sm:shadow-[0_14px_40px_rgba(0,0,0,0.38)] transition-all duration-500">
          <button
            type="button"
            onClick={() => {
              setMenuOpen(true);
              setFinderOpen(false);
            }}
            aria-label="Open navigation menu"
            className="flex-1 sm:flex-none inline-flex items-center justify-center gap-1 sm:gap-2.5 rounded-full px-2 sm:px-5 py-2.5 text-[9px] sm:text-[10px] font-medium uppercase tracking-[0.1em] sm:tracking-[0.22em] text-white bg-white/[0.04] border border-white/25 hover:bg-white/15 transition-colors cursor-pointer whitespace-nowrap"
          >
            <Menu className="w-3.5 h-3.5 shrink-0" />
            <span>Menu</span>
          </button>

          <Link
            href="/safari"
            aria-label="Explore Wildlife Safari"
            className={`flex-1 sm:flex-none inline-flex items-center justify-center gap-1 sm:gap-2 rounded-full px-2 sm:px-4 py-2.5 text-[9px] sm:text-[10px] font-medium uppercase tracking-[0.1em] sm:tracking-[0.22em] border transition-colors whitespace-nowrap ${
              isSafari
                ? "bg-[#A8714F] text-white border-[#C79A73]/60"
                : "text-[#f2d6be] bg-[#A8714F]/22 border-[#C79A73]/35 hover:bg-[#A8714F] hover:text-white"
            }`}
          >
            <Compass className="w-3.5 h-3.5 shrink-0" />
            <span>Safari</span>
          </Link>

          {(scrolled || !isHome) && (
            <button
              type="button"
              onClick={() => {
                setFinderOpen(true);
                setMenuOpen(false);
              }}
              aria-label="Find my stay or voyage"
              className="flex-1 sm:flex-none inline-flex items-center justify-center gap-1 sm:gap-2 rounded-full px-2 sm:px-5 py-2.5 text-[9px] sm:text-[10px] font-medium uppercase tracking-[0.1em] sm:tracking-[0.22em] text-white bg-white/[0.12] border border-white/15 hover:bg-white hover:text-black transition-colors cursor-pointer whitespace-nowrap"
            >
              <Search className="w-3.5 h-3.5 shrink-0" />
              <span>Find My Stay</span>
            </button>
          )}
        </div>
      </div>

      {/* Full-Screen Atmospheric Navigation Overlay */}
      {menuOpen && (
        <div
          ref={menuDialogRef}
          tabIndex={-1}
          role="dialog"
          aria-modal="true"
          aria-label="Site navigation"
          data-lenis-prevent
          className="fixed inset-0 z-[600] bg-[#0d100f]/96 backdrop-blur-xl text-white overflow-y-auto overscroll-contain animate-overlay-in flex flex-col justify-between focus:outline-none"
        >
          {/* Overlay Top Bar */}
          <div className="max-w-[1440px] w-full mx-auto px-4 sm:px-10 lg:px-14 pt-5 sm:pt-7 pb-4 sm:pb-6 flex flex-wrap items-center justify-between gap-2.5 sm:gap-4">
            <button
              type="button"
              onClick={() => setMenuOpen(false)}
              aria-label="Close navigation menu"
              className="w-10 h-10 sm:w-11 sm:h-11 shrink-0 flex items-center justify-center text-white/85 hover:text-white transition-colors cursor-pointer"
            >
              <X className="w-6 h-6 stroke-[1.25]" />
            </button>

            <div className="flex flex-wrap items-center justify-end gap-1.5 sm:gap-3 min-w-0">
              <a
                href="/admin-login"
                onClick={() => setMenuOpen(false)}
                className="rounded-full border border-white/30 px-2.5 sm:px-5 py-2 sm:py-2.5 text-[9px] sm:text-[10px] font-medium uppercase tracking-[0.1em] sm:tracking-[0.18em] text-white/90 hover:bg-white/15 transition-colors whitespace-nowrap"
              >
                Office CRM
              </a>
              <a
                href="/member/login"
                onClick={() => setMenuOpen(false)}
                className="rounded-full border border-[#8e795e]/70 px-2.5 sm:px-5 py-2 sm:py-2.5 text-[9px] sm:text-[10px] font-medium uppercase tracking-[0.1em] sm:tracking-[0.2em] text-[#e4d5bd] hover:bg-[#8e795e] hover:text-white transition-colors whitespace-nowrap"
              >
                Member Login
              </a>
              <Link
                href="/stays"
                onClick={() => setMenuOpen(false)}
                className="hidden sm:inline-flex rounded-full border border-white/45 px-6 py-2.5 text-[10px] font-medium uppercase tracking-[0.22em] text-white hover:bg-white hover:text-black transition-colors whitespace-nowrap"
              >
                Inquire Now
              </Link>
              <button
                type="button"
                onClick={() => {
                  setMenuOpen(false);
                  setFinderOpen(true);
                }}
                className="rounded-full bg-white text-[#0d100f] px-3 sm:px-6 py-2 sm:py-2.5 text-[9px] sm:text-[10px] font-medium uppercase tracking-[0.1em] sm:tracking-[0.22em] hover:bg-[#e5e2dc] transition-colors cursor-pointer whitespace-nowrap"
              >
                Stay Finder
              </button>
            </div>
          </div>

          {/* Overlay Center 2-Column Content */}
          <div className="max-w-[1440px] w-full mx-auto px-4 sm:px-10 lg:px-14 py-6 sm:py-8 grid grid-cols-1 lg:grid-cols-12 gap-8 lg:gap-12 items-center flex-1">
            {/* Left Primary Navigation List */}
            <nav
              aria-label="Full screen menu"
              className="lg:col-span-5 space-y-3 sm:space-y-4"
            >
              <Link
                href="/"
                onClick={() => setMenuOpen(false)}
                className={`group flex items-center gap-3 text-xl sm:text-2xl font-light uppercase tracking-[0.12em] transition-opacity ${
                  isHome ? "text-white" : "text-white/70 hover:text-white"
                }`}
              >
                <span
                  className={`w-1.5 h-1.5 rounded-full bg-white transition-opacity ${
                    isHome ? "opacity-100" : "opacity-0 group-hover:opacity-60"
                  }`}
                />
                <span>Home</span>
              </Link>

              {PRIMARY_NAV.map((item) => {
                const isActive = expandedNavId === item.id;
                const isRouteActive = pathname.startsWith(item.href) && item.href !== "/";
                return (
                  <div key={item.id} className="space-y-2">
                    <div className="flex items-center gap-3">
                      <span
                        className={`w-1.5 h-1.5 rounded-full bg-white transition-opacity ${
                          isRouteActive || isActive ? "opacity-100" : "opacity-0"
                        }`}
                      />
                      {item.columns ? (
                        <button
                          type="button"
                          onMouseEnter={() => setExpandedNavId(item.id)}
                          onClick={() =>
                            setExpandedNavId(isActive ? null : item.id)
                          }
                          className={`flex items-center gap-2.5 text-xl sm:text-2xl font-light uppercase tracking-[0.12em] transition-colors cursor-pointer ${
                            isActive ? "text-white" : "text-white/75 hover:text-white"
                          }`}
                        >
                          <span>{item.label}</span>
                          <ChevronRight
                            className={`w-4 h-4 transition-transform duration-300 ${
                              isActive ? "translate-x-1 text-white" : "text-white/50"
                            }`}
                          />
                        </button>
                      ) : (
                        <Link
                          href={item.href}
                          onClick={() => setMenuOpen(false)}
                          className="text-xl sm:text-2xl font-light uppercase tracking-[0.12em] text-white/75 hover:text-white transition-colors"
                        >
                          {item.label}
                        </Link>
                      )}
                    </div>

                    {/* Mobile / Accordion Sublinks */}
                    {item.columns && isActive && (
                      <div className="lg:hidden pl-6 py-2 space-y-3 border-l border-white/15 ml-0.5">
                        {item.columns.map((col) => (
                          <div key={col.heading} className="space-y-1.5">
                            <p className="text-[10px] uppercase tracking-[0.2em] text-white/45">
                              {col.heading}
                            </p>
                            {col.links.map((link) => (
                              <Link
                                key={link.label}
                                href={link.href}
                                onClick={() => setMenuOpen(false)}
                                className="block text-sm text-white/80 hover:text-white py-0.5"
                              >
                                {link.label}
                              </Link>
                            ))}
                          </div>
                        ))}
                      </div>
                    )}
                  </div>
                );
              })}
            </nav>

            {/* Right Desktop Subcategory + Featured Editorial Cards */}
            <div className="hidden lg:grid lg:col-span-7 grid-cols-12 gap-8 items-start">
              {/* Subcategory Links */}
              <div className="col-span-5 space-y-6 border-l border-white/12 pl-8">
                {activeCategory?.columns ? (
                  activeCategory.columns.map((col) => (
                    <div key={col.heading}>
                      <p className="text-[10px] uppercase tracking-[0.22em] text-white/45 mb-3">
                        {col.heading}
                      </p>
                      <ul className="space-y-2.5">
                        {col.links.map((sub) => (
                          <li key={sub.label}>
                            <Link
                              href={sub.href}
                              onClick={() => setMenuOpen(false)}
                              className="text-sm text-white/80 hover:text-white transition-colors block"
                            >
                              {sub.label}
                            </Link>
                          </li>
                        ))}
                      </ul>
                    </div>
                  ))
                ) : (
                  <div>
                    <p className="text-[10px] uppercase tracking-[0.22em] text-white/45 mb-3">
                      Partner Collections
                    </p>
                    <ul className="space-y-2.5">
                      <li>
                        <Link
                          href="/india"
                          onClick={() => setMenuOpen(false)}
                          className="text-sm text-white/80 hover:text-white transition-colors block"
                        >
                          India / Domestic ({DOMESTIC_HOTEL_COUNT} Hotels)
                        </Link>
                      </li>
                      <li>
                        <Link
                          href="/international"
                          onClick={() => setMenuOpen(false)}
                          className="text-sm text-white/80 hover:text-white transition-colors block"
                        >
                          International ({INTL_HOTEL_COUNT} Hotels)
                        </Link>
                      </li>
                      <li>
                        <Link
                          href="/#partner-associates"
                          onClick={() => setMenuOpen(false)}
                          className="text-sm text-white/80 hover:text-white transition-colors block"
                        >
                          Partner Associates
                        </Link>
                      </li>
                      <li>
                        <Link
                          href="/membership"
                          onClick={() => setMenuOpen(false)}
                          className="text-sm text-white/80 hover:text-white transition-colors block"
                        >
                          Membership Plans
                        </Link>
                      </li>
                    </ul>
                  </div>
                )}
              </div>

              {/* Two Featured Visual Cards */}
              <div className="col-span-7 grid grid-cols-2 gap-5">
                <Link
                  href="/destinations/amalfi-ravello"
                  onClick={() => setMenuOpen(false)}
                  className="group block"
                >
                  <div className="relative aspect-square w-full overflow-hidden bg-white/5 mb-3">
                    <Image
                      src="/images/dest-amalfi.jpg"
                      alt="Fairmont Club Ravello Cliffside"
                      fill
                      sizes="260px"
                      className="object-cover transition-transform duration-700 group-hover:scale-105"
                    />
                  </div>
                  <p className="text-[10px] uppercase tracking-[0.2em] text-white/55 mb-1">
                    Featured Sanctuary
                  </p>
                  <p className="font-serif text-lg text-white group-hover:text-[#dff3fb] transition-colors">
                    Fairmont Club Ravello Cliffside
                  </p>
                </Link>

                <Link
                  href="/voyages"
                  onClick={() => setMenuOpen(false)}
                  className="group block"
                >
                  <div className="relative aspect-square w-full overflow-hidden bg-white/5 mb-3">
                    <Image
                      src="/images/voyage-yacht.jpg"
                      alt="Fairmont Club Cruises & Private Air"
                      fill
                      sizes="260px"
                      className="object-cover transition-transform duration-700 group-hover:scale-105"
                    />
                  </div>
                  <p className="text-[10px] uppercase tracking-[0.2em] text-white/55 mb-1">
                    2027 Horizons
                  </p>
                  <p className="font-serif text-lg text-white group-hover:text-[#dff3fb] transition-colors">
                    Cruises &amp; Private Air
                  </p>
                </Link>
              </div>
            </div>
          </div>

          {/* Overlay Bottom Utility Strip */}
          <div className="max-w-[1440px] w-full mx-auto px-4 sm:px-10 lg:px-14 pb-8 pt-6 border-t border-white/15 flex flex-wrap items-center justify-between gap-3 sm:gap-4 text-[10px] sm:text-[11px] uppercase tracking-[0.14em] sm:tracking-[0.2em] text-white/80">
            <div className="flex flex-wrap items-center gap-4 sm:gap-6">
              <button
                type="button"
                onClick={() => {
                  setMenuOpen(false);
                  setFinderOpen(true);
                }}
                className="inline-flex items-center gap-2 hover:text-white transition-colors cursor-pointer"
              >
                <Search className="w-3.5 h-3.5" />
                <span>Search Portfolio</span>
              </button>

              <div className="relative">
                <button
                  type="button"
                  onClick={() => setCurrencyOpen((prev) => !prev)}
                  className="inline-flex items-center gap-1.5 hover:text-white transition-colors cursor-pointer"
                >
                  <Globe className="w-3.5 h-3.5" />
                  <span>{selectedCurrency}</span>
                </button>
                {currencyOpen && (
                  <div className="absolute left-0 bottom-full mb-2 w-48 bg-[#161818] border border-white/20 py-1.5">
                    {CURRENCIES.map((c) => (
                      <button
                        key={c.code}
                        type="button"
                        onClick={() => {
                          setSelectedCurrency(c.code);
                          setCurrencyOpen(false);
                        }}
                        className="w-full text-left px-4 py-2 text-[11px] hover:bg-white/10 flex justify-between cursor-pointer"
                      >
                        <span>{c.code}</span>
                        <span className="text-white/55">{c.symbol}</span>
                      </button>
                    ))}
                  </div>
                )}
              </div>
            </div>

            <div className="flex items-center gap-6">
              <Link
                href="/stays"
                onClick={() => setMenuOpen(false)}
                className="border-b border-white/50 pb-0.5 hover:text-white transition-colors"
              >
                Contact Us
              </Link>
              <span className="inline-flex items-center gap-2 text-white/85">
                <Phone className="w-3.5 h-3.5" />
                <span>{SITE_BRAND.conciergePhone}</span>
              </span>
            </div>
          </div>
        </div>
      )}

      {/* Full-Screen Stay & Voyage Discovery Overlay */}
      {finderOpen && (
        <div
          ref={finderDialogRef}
          tabIndex={-1}
          role="dialog"
          aria-modal="true"
          aria-label="Search for your sanctuary"
          data-lenis-prevent
          className="fixed inset-0 z-[600] bg-white text-[#0f0f0f] overflow-y-auto overscroll-contain animate-overlay-in focus:outline-none"
        >
          <div className="max-w-[1440px] mx-auto px-4 sm:px-8 lg:px-12 py-6 sm:py-8">
            <div className="flex flex-wrap items-center justify-between gap-2 sm:gap-4 pb-6 border-b border-[#e5e2dc]">
              <button
                type="button"
                onClick={() => setFinderOpen(false)}
                aria-label="Close stay finder"
                className="w-9 h-9 sm:w-10 sm:h-10 shrink-0 flex items-center justify-center hover:opacity-60 transition-opacity cursor-pointer"
              >
                <X className="w-5 h-5" />
              </button>
              <div className="hidden min-[400px]:block">
                <BrandMark />
              </div>
              <button
                type="button"
                onClick={() => handleGoToStays()}
                className="btn-luxury-dark py-2 px-3.5 sm:py-2.5 sm:px-5 text-[9px] sm:text-[10px] tracking-[0.14em] sm:tracking-[0.22em] cursor-pointer whitespace-nowrap"
              >
                Full Availability
              </button>
            </div>

            <div className="text-center py-10">
              <p className="eyebrow text-[#8e795e] mb-2">Bespoke Discovery</p>
              <h2 className="font-serif text-3xl sm:text-5xl font-light text-[#0f0f0f]">
                Search For Your Perfect Sanctuary
              </h2>
            </div>

            {/* Underline Filter Bar */}
            <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-5 gap-6 pb-10 border-b border-[#e5e2dc]">
              <div>
                <label className="block text-[10px] uppercase tracking-[0.2em] text-[#666666] mb-1.5">
                  Region
                </label>
                <select
                  value={regionFilter}
                  onChange={(e) => setRegionFilter(e.target.value as "All" | Region)}
                  className="w-full border-b border-[#0f0f0f] bg-transparent py-2.5 text-xs uppercase tracking-[0.14em] focus:outline-none"
                >
                  <option value="All">All Regions</option>
                  <option value="India">India (Domestic)</option>
                  <option value="Europe">Europe</option>
                  <option value="Asia-Pacific">Asia-Pacific</option>
                  <option value="Middle East & Africa">Middle East &amp; Africa</option>
                  <option value="Americas">Americas</option>
                </select>
              </div>

              <div>
                <label className="block text-[10px] uppercase tracking-[0.2em] text-[#666666] mb-1.5">
                  Search Destination
                </label>
                <input
                  type="text"
                  value={query}
                  onChange={(e) => setQuery(e.target.value)}
                  placeholder="Ravello, Kyoto, Maldives..."
                  className="w-full border-b border-[#0f0f0f] bg-transparent py-2.5 text-sm focus:outline-none placeholder:text-[#999999]"
                />
              </div>

              <div>
                <label className="block text-[10px] uppercase tracking-[0.2em] text-[#666666] mb-1.5">
                  Check-In
                </label>
                <input
                  type="date"
                  value={checkIn}
                  onChange={(e) => setCheckIn(e.target.value)}
                  className="w-full border-b border-[#0f0f0f] bg-transparent py-2.5 text-xs focus:outline-none"
                />
              </div>

              <div>
                <label className="block text-[10px] uppercase tracking-[0.2em] text-[#666666] mb-1.5">
                  Check-Out
                </label>
                <input
                  type="date"
                  value={checkOut}
                  min={checkIn}
                  onChange={(e) => setCheckOut(e.target.value)}
                  className="w-full border-b border-[#0f0f0f] bg-transparent py-2.5 text-xs focus:outline-none"
                />
              </div>

              <div>
                <label className="block text-[10px] uppercase tracking-[0.2em] text-[#666666] mb-1.5">
                  Guests
                </label>
                <select
                  value={guests}
                  onChange={(e) => setGuests(Number(e.target.value))}
                  className="w-full border-b border-[#0f0f0f] bg-transparent py-2.5 text-xs uppercase tracking-[0.14em] focus:outline-none"
                >
                  {[1, 2, 3, 4, 6, 8].map((n) => (
                    <option key={n} value={n}>
                      {n} {n === 1 ? "Guest" : "Guests"}
                    </option>
                  ))}
                </select>
              </div>
            </div>

            <div className="py-6 flex flex-wrap items-center justify-between gap-4 text-[11px] uppercase tracking-[0.2em] text-[#666666]">
              <div className="flex flex-wrap items-center gap-4">
                <span>
                  {filteredFinder.length} Sanctuaries &amp; {ALL_CATALOG_HOTELS.length} Partner Hotels
                </span>
                <Link
                  href="/india"
                  onClick={() => setFinderOpen(false)}
                  className="text-[#0f0f0f] border-b border-[#0f0f0f] pb-0.5 hover:opacity-70"
                >
                  India / Domestic ({DOMESTIC_HOTEL_COUNT})
                </Link>
                <Link
                  href="/international"
                  onClick={() => setFinderOpen(false)}
                  className="text-[#0f0f0f] border-b border-[#0f0f0f] pb-0.5 hover:opacity-70"
                >
                  International ({INTL_HOTEL_COUNT})
                </Link>
              </div>
              <button
                type="button"
                onClick={() => {
                  setQuery("");
                  setRegionFilter("All");
                }}
                className="hover:text-[#0f0f0f] cursor-pointer"
              >
                Reset Filters
              </button>
            </div>

            {filteredCatalogHotels.length > 0 && (
              <div className="pb-10">
                <p className="text-[10px] uppercase tracking-[0.22em] text-[#8e795e] mb-4">
                  Partner Hotels &amp; Resorts Directory Matches
                </p>
                <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
                  {filteredCatalogHotels.map((hotel) => (
                    <Link
                      key={hotel.slug}
                      href={getHotelDetailHref(hotel)}
                      onClick={() => setFinderOpen(false)}
                      className="group flex items-center gap-4 border border-[#ece9e4] bg-[#f8f7f5] p-3 hover:border-[#0f0f0f] transition-colors"
                    >
                      <div className="relative w-20 h-20 shrink-0 overflow-hidden bg-[#e5e2dc]">
                        <img
                          src={hotel.primaryImage}
                          alt={hotel.name}
                          className="w-full h-full object-cover"
                        />
                      </div>
                      <div className="min-w-0 flex-1">
                        <p className="text-[9px] uppercase tracking-[0.18em] text-[#666666] truncate">
                          {hotel.location}
                        </p>
                        <p className="font-serif text-lg text-[#0f0f0f] leading-snug line-clamp-1">
                          {hotel.name}
                        </p>
                        <p className="text-[10px] uppercase tracking-[0.16em] text-[#8e795e] mt-1 inline-flex items-center gap-1">
                          View Detail <ArrowRight className="w-3 h-3" />
                        </p>
                      </div>
                    </Link>
                  ))}
                </div>
              </div>
            )}

            <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-8 pb-12">
              {filteredFinder.map((prop) => (
                <article
                  key={prop.slug}
                  className="group bg-[#f8f7f5] flex flex-col border border-[#ece9e4]"
                >
                  <div className="relative aspect-[16/10] overflow-hidden bg-[#e5e2dc]">
                    <Image
                      src={prop.image}
                      alt={prop.name}
                      fill
                      sizes="(max-width: 768px) 100vw, 31vw"
                      className="object-cover transition-transform duration-700 group-hover:scale-105"
                    />
                    {prop.isNewOpening && (
                      <span className="absolute top-3.5 left-3.5 rounded-full bg-white px-3.5 py-1 text-[9px] font-medium uppercase tracking-[0.2em] text-[#0f0f0f]">
                        New Opening
                      </span>
                    )}
                  </div>
                  <div className="p-6 flex flex-col flex-1">
                    <p className="text-[10px] uppercase tracking-[0.2em] text-[#666666] mb-1">
                      {prop.eyebrow}
                    </p>
                    <h3 className="font-serif text-2xl font-light text-[#0f0f0f] mb-2">
                      {prop.name}
                    </h3>
                    <p className="text-xs text-[#555555] mb-5 flex-1">
                      {prop.tagline}
                    </p>
                    <div className="flex items-center justify-between border border-[#d8d4cd] bg-white px-3.5 py-2.5 text-xs mb-4">
                      <span>{prop.seasonWindow}</span>
                      <span className="font-medium text-right">
                        {prop.rateDisplay}
                      </span>
                    </div>
                    <div className="grid grid-cols-2 gap-2.5">
                      <Link
                        href={`/destinations/${prop.slug}`}
                        onClick={() => setFinderOpen(false)}
                        className="btn-luxury-outline py-3 text-center"
                      >
                        Explore
                      </Link>
                      <button
                        type="button"
                        onClick={() => handleGoToStays(prop.slug)}
                        className="btn-luxury-dark py-3 cursor-pointer inline-flex items-center justify-center gap-1.5"
                      >
                        Inquire <ArrowRight className="w-3 h-3" />
                      </button>
                    </div>
                  </div>
                </article>
              ))}
            </div>
          </div>
        </div>
      )}
    </>
  );
}
