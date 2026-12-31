"use client";

import React, { useEffect, useMemo, useRef, useState } from "react";
import Link from "next/link";
import Image from "next/image";
import { usePathname, useRouter } from "next/navigation";
import { ResilientImage } from "@/components/ResilientImage";
import {
  ArrowRight,
  Building2,
  ChevronDown,
  ChevronRight,
  Compass,
  CreditCard,
  Globe,
  Home,
  Info,
  Mail,
  MapPin,
  Menu,
  Phone,
  Plane,
  Search,
  Sparkles,
  Ticket,
  User,
  X,
} from "lucide-react";
import { BrandMark } from "./BrandMark";
import { CURRENCIES, PRIMARY_NAV, NavItem, SITE_BRAND } from "@/data/siteConfig";
import { PROPERTIES, Region } from "@/data/properties";
import {
  ALL_CATALOG_HOTELS,
  getHotelDetailHref,
} from "@/data/destinationsCatalog";
import { useFocusTrap } from "@/lib/useFocusTrap";

export function Header() {
  const pathname = usePathname();
  const router = useRouter();
  const isHome = pathname === "/";
  const isSafari = pathname.startsWith("/safari");

  const [scrolled, setScrolled] = useState(false);
  const [menuOpen, setMenuOpen] = useState(false);
  const [menuClosing, setMenuClosing] = useState(false);
  const [finderOpen, setFinderOpen] = useState(false);
  const [expandedNavId, setExpandedNavId] = useState<string | null>("hotels");
  const [selectedCurrency, setSelectedCurrency] = useState<string>("INR");
  const [currencyOpen, setCurrencyOpen] = useState(false);
  const [destDropdownOpen, setDestDropdownOpen] = useState(false);

  const menuDialogRef = useRef<HTMLDivElement>(null);
  const finderDialogRef = useRef<HTMLDivElement>(null);
  const destDropdownRef = useRef<HTMLDivElement>(null);
  const closeTimerRef = useRef<number | null>(null);
  useFocusTrap(menuDialogRef, menuOpen && !menuClosing);
  useFocusTrap(finderDialogRef, finderOpen);

  const openMenu = () => {
    if (closeTimerRef.current) {
      window.clearTimeout(closeTimerRef.current);
      closeTimerRef.current = null;
    }
    setMenuClosing(false);
    setMenuOpen(true);
    setFinderOpen(false);
  };

  const closeMenuSmooth = () => {
    if (!menuOpen || menuClosing) return;
    setMenuClosing(true);
    closeTimerRef.current = window.setTimeout(() => {
      setMenuOpen(false);
      setMenuClosing(false);
      closeTimerRef.current = null;
    }, 230);
  };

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
    if (closeTimerRef.current) {
      window.clearTimeout(closeTimerRef.current);
      closeTimerRef.current = null;
    }
    setMenuOpen(false);
    setMenuClosing(false);
    setFinderOpen(false);
    setCurrencyOpen(false);
    setDestDropdownOpen(false);
  }, [pathname]);

  useEffect(() => {
    const onKeyDown = (e: KeyboardEvent) => {
      if (e.key === "Escape") {
        setMenuOpen(false);
        setMenuClosing(false);
        setFinderOpen(false);
        setCurrencyOpen(false);
        setDestDropdownOpen(false);
      }
    };
    window.addEventListener("keydown", onKeyDown);
    return () => {
      window.removeEventListener("keydown", onKeyDown);
      if (closeTimerRef.current) window.clearTimeout(closeTimerRef.current);
    };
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
                          Hotels &amp; Resorts Across India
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
                          Global Resorts &amp; City Stays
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
            onClick={openMenu}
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

      {/* Redesigned Luxury Split Menu Drawer (Frosted Crystal Glass Glide Animation) */}
      {menuOpen && (
        <div
          ref={menuDialogRef}
          tabIndex={-1}
          role="dialog"
          aria-modal="true"
          aria-label="Site navigation"
          data-lenis-prevent
          className={`drawer-frosted-backdrop fixed inset-0 z-[600] bg-[#141b2d]/62 flex justify-end lg:justify-stretch focus:outline-none ${
            menuClosing ? "animate-drawer-backdrop-out" : "animate-drawer-backdrop-in"
          }`}
        >
          {/* Backdrop click-to-close on mobile/tablet left sliver */}
          <button
            type="button"
            aria-label="Close navigation backdrop"
            onClick={closeMenuSmooth}
            className="flex-1 lg:hidden cursor-pointer bg-transparent"
          />

          {/* Primary Menu Drawer Column (Warm Ivory Frosted Glass surface on phone & desktop) */}
          <div
            className={`drawer-frosted-panel drawer-crystal-sheen w-[90vw] max-w-[430px] lg:w-[440px] lg:max-w-none h-full bg-[#faf8f4]/90 text-[#141b2d] flex flex-col shadow-[0_25px_70px_rgba(10,16,32,0.45)] border-l lg:border-l-0 lg:border-r border-white/50 overflow-hidden ${
              menuClosing ? "animate-drawer-panel-out" : "animate-drawer-panel-in"
            }`}
          >
            {/* Drawer Header Band */}
            <div className="bg-[#141b2d] text-white px-5 py-4 flex items-center justify-between gap-3 border-b border-[#b08d57]/35 shrink-0">
              <Link
                href="/"
                onClick={() => setMenuOpen(false)}
                className="flex items-center gap-2.5 min-w-0"
              >
                <div className="w-8 h-8 rounded-lg bg-[#b08d57]/20 border border-[#d6b884]/50 flex items-center justify-center font-serif text-base text-[#f0dfc2] shrink-0">
                  F
                </div>
                <div className="min-w-0">
                  <span className="block font-serif text-sm tracking-[0.14em] uppercase text-white truncate">
                    Fairmont Club
                  </span>
                  <span className="block text-[9px] uppercase tracking-[0.26em] text-[#d6b884]">
                    International
                  </span>
                </div>
              </Link>

              <button
                type="button"
                onClick={closeMenuSmooth}
                aria-label="Close navigation menu"
                className="w-9 h-9 rounded-xl bg-white/10 hover:bg-white/20 hover:rotate-90 border border-white/15 flex items-center justify-center text-white transition-all duration-200 cursor-pointer shrink-0"
              >
                <X className="w-4.5 h-4.5" />
              </button>
            </div>

            {/* Welcome / Traveller Strip */}
            <div className="bg-white px-5 py-4 border-b border-[#e6dfd3] flex items-center justify-between gap-3 shrink-0">
              <div className="flex items-center gap-3 min-w-0">
                <div className="w-10 h-10 rounded-full bg-[#141b2d] text-[#f0dfc2] flex items-center justify-center shrink-0">
                  <User className="w-5 h-5" />
                </div>
                <div className="min-w-0">
                  <p className="text-sm font-semibold text-[#141b2d] leading-tight">
                    Welcome, Traveller
                  </p>
                  <p className="text-[11px] text-[#64748b] truncate">
                    Access your trips &amp; club privileges
                  </p>
                </div>
              </div>

              <div className="flex flex-col items-end gap-1 shrink-0">
                <a
                  href="/member/login"
                  onClick={() => setMenuOpen(false)}
                  className="inline-flex items-center gap-1.5 rounded-xl bg-[#141b2d] hover:bg-[#1e2942] text-white px-3.5 py-2 text-[11px] font-semibold tracking-wide transition-colors whitespace-nowrap"
                >
                  <ArrowRight className="w-3.5 h-3.5 text-[#d6b884]" />
                  <span>Member Login</span>
                </a>
                <a
                  href="/admin-login"
                  onClick={() => setMenuOpen(false)}
                  className="text-[10px] font-semibold uppercase tracking-[0.14em] text-[#0f6b5e] hover:underline"
                >
                  Office CRM Login
                </a>
              </div>
            </div>

            {/* Scrollable Navigation Links */}
            <nav
              aria-label="Primary drawer menu"
              className="flex-1 overflow-y-auto overscroll-contain px-5 py-5 space-y-1.5"
            >
              <div className="flex items-center justify-between px-1 mb-2">
                <span className="text-[10px] font-bold uppercase tracking-[0.22em] text-[#94a3b8]">
                  Main Navigation
                </span>
                <button
                  type="button"
                  onClick={() => {
                    setMenuOpen(false);
                    setFinderOpen(true);
                  }}
                  className="inline-flex items-center gap-1 text-[10px] font-semibold uppercase tracking-[0.14em] text-[#0f6b5e] hover:underline cursor-pointer"
                >
                  <Search className="w-3 h-3" />
                  <span>Stay Finder</span>
                </button>
              </div>

              <Link
                href="/"
                onClick={() => setMenuOpen(false)}
                style={{ animationDelay: "50ms" }}
                className={`animate-drawer-item group flex items-center gap-3.5 px-2.5 py-2.5 rounded-xl transition-all duration-200 hover:translate-x-1 ${
                  isHome
                    ? "bg-[#eef6f4] text-[#0f6b5e] font-semibold"
                    : "text-[#141b2d] hover:bg-white/90"
                }`}
              >
                <span className="w-9 h-9 rounded-lg bg-[#f1ede5] border border-[#e6dfd3] group-hover:bg-[#141b2d] group-hover:text-[#f0dfc2] flex items-center justify-center text-[#141b2d] transition-colors shrink-0">
                  <Home className="w-4 h-4" />
                </span>
                <span className="text-sm font-medium">Home</span>
              </Link>

              {PRIMARY_NAV.map((item, idx) => {
                const isActive = expandedNavId === item.id;
                const isRouteActive = pathname.startsWith(item.href) && item.href !== "/";

                const iconMap: Record<string, React.ReactNode> = {
                  destinations: <MapPin className="w-4 h-4" />,
                  experiences: <Compass className="w-4 h-4" />,
                  residences: <Building2 className="w-4 h-4" />,
                  voyages: <Plane className="w-4 h-4" />,
                  membership: <Sparkles className="w-4 h-4" />,
                  about: <Info className="w-4 h-4" />,
                };

                return (
                  <div
                    key={item.id}
                    style={{ animationDelay: `${85 + idx * 38}ms` }}
                    className="animate-drawer-item space-y-1"
                  >
                    {item.columns ? (
                      <button
                        type="button"
                        onMouseEnter={() => setExpandedNavId(item.id)}
                        onClick={() => setExpandedNavId(isActive ? null : item.id)}
                        className={`group w-full flex items-center justify-between gap-3 px-2.5 py-2.5 rounded-xl transition-all duration-200 hover:translate-x-1 cursor-pointer ${
                          isActive || isRouteActive
                            ? "bg-[#eef6f4] text-[#0f6b5e] font-semibold"
                            : "text-[#141b2d] hover:bg-white/90"
                        }`}
                      >
                        <div className="flex items-center gap-3.5 min-w-0">
                          <span className="w-9 h-9 rounded-lg bg-[#f1ede5] border border-[#e6dfd3] group-hover:bg-[#141b2d] group-hover:text-[#f0dfc2] flex items-center justify-center text-[#141b2d] transition-colors shrink-0">
                            {iconMap[item.id] || <Globe className="w-4 h-4" />}
                          </span>
                          <span className="text-sm font-medium truncate">
                            {item.label}
                          </span>
                        </div>
                        <ChevronRight
                          className={`w-4 h-4 shrink-0 transition-transform duration-200 ${
                            isActive ? "rotate-90 text-[#0f6b5e]" : "text-[#94a3b8]"
                          }`}
                        />
                      </button>
                    ) : (
                      <Link
                        href={item.href}
                        onClick={() => setMenuOpen(false)}
                        className={`group flex items-center justify-between gap-3 px-2.5 py-2.5 rounded-xl transition-all duration-200 hover:translate-x-1 ${
                          isRouteActive
                            ? "bg-[#eef6f4] text-[#0f6b5e] font-semibold"
                            : "text-[#141b2d] hover:bg-white/90"
                        }`}
                      >
                        <div className="flex items-center gap-3.5 min-w-0">
                          <span className="w-9 h-9 rounded-lg bg-[#f1ede5] border border-[#e6dfd3] group-hover:bg-[#141b2d] group-hover:text-[#f0dfc2] flex items-center justify-center text-[#141b2d] transition-colors shrink-0">
                            {iconMap[item.id] || <Sparkles className="w-4 h-4" />}
                          </span>
                          <span className="text-sm font-medium truncate">
                            {item.label}
                          </span>
                        </div>
                        {item.id === "membership" && (
                          <span className="rounded-full bg-[#141b2d] text-[#f0dfc2] px-2.5 py-0.5 text-[10px] font-bold uppercase tracking-wider">
                            VIP
                          </span>
                        )}
                      </Link>
                    )}

                    {/* Accordion Sublinks for expandable sections */}
                    {item.columns && isActive && (
                      <div className="animate-accordion-unfold lg:hidden ml-11 pl-3 py-1.5 space-y-2 border-l-2 border-[#b08d57]/45">
                        {item.columns.map((col) => (
                          <div key={col.heading} className="space-y-1">
                            <p className="text-[10px] font-semibold uppercase tracking-[0.16em] text-[#94a3b8]">
                              {col.heading}
                            </p>
                            {col.links.map((link) => (
                              <Link
                                key={link.label}
                                href={link.href}
                                onClick={() => setMenuOpen(false)}
                                className="block text-xs font-medium text-[#334155] hover:text-[#0f6b5e] active:scale-[0.98] transition-all py-1"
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

              {/* Direct Quick Links matching screenshot flow */}
              <Link
                href="/activities"
                onClick={() => setMenuOpen(false)}
                style={{ animationDelay: "340ms" }}
                className="animate-drawer-item group flex items-center gap-3.5 px-2.5 py-2.5 rounded-xl text-[#141b2d] hover:bg-white/90 hover:translate-x-1 transition-all duration-200"
              >
                <span className="w-9 h-9 rounded-lg bg-[#f8f3ec] border border-[#d6b884]/60 group-hover:bg-[#b08d57] group-hover:text-white flex items-center justify-center text-[#8e6426] transition-colors shrink-0">
                  <Compass className="w-4 h-4" />
                </span>
                <span className="text-sm font-medium">Adventures &amp; Activities</span>
              </Link>

              <Link
                href="/travel-desk"
                onClick={() => setMenuOpen(false)}
                style={{ animationDelay: "380ms" }}
                className="animate-drawer-item group flex items-center gap-3.5 px-2.5 py-2.5 rounded-xl text-[#141b2d] hover:bg-white/90 hover:translate-x-1 transition-all duration-200"
              >
                <span className="w-9 h-9 rounded-lg bg-[#f1ede5] border border-[#e6dfd3] group-hover:bg-[#141b2d] group-hover:text-[#f0dfc2] flex items-center justify-center text-[#141b2d] transition-colors shrink-0">
                  <Plane className="w-4 h-4" />
                </span>
                <span className="text-sm font-medium">Travel Desk</span>
              </Link>
            </nav>

            {/* Drawer Footer: Concierge Contact + Voucher & Pay Now Buttons */}
            <div className="bg-white border-t border-[#e6dfd3] px-5 pt-4 pb-[max(1rem,env(safe-area-inset-bottom))] space-y-3.5 shrink-0">
              <div className="space-y-1.5 text-xs text-[#475569]">
                <a
                  href={`mailto:${SITE_BRAND.conciergeEmail}`}
                  className="flex items-center gap-2.5 hover:text-[#0f6b5e] transition-colors"
                >
                  <Mail className="w-4 h-4 text-[#0f6b5e] shrink-0" />
                  <span className="font-medium truncate">
                    {SITE_BRAND.conciergeEmail}
                  </span>
                </a>
                <div className="flex items-center gap-2.5 text-[11px] text-[#64748b]">
                  <MapPin className="w-4 h-4 text-[#b08d57] shrink-0" />
                  <span className="truncate">
                    LG01, Triangles Business Park, Sector-63, Noida
                  </span>
                </div>
              </div>

              <div className="grid grid-cols-2 gap-3">
                <Link
                  href="/vouchers"
                  onClick={() => setMenuOpen(false)}
                  className="inline-flex items-center justify-center gap-2 rounded-xl bg-[#141b2d] hover:bg-[#1e2942] active:scale-[0.97] text-white py-3 px-4 text-xs font-semibold tracking-wide transition-all duration-200 shadow-sm hover:-translate-y-0.5 hover:shadow-md"
                >
                  <Ticket className="w-4 h-4 text-[#d6b884]" />
                  <span>Voucher</span>
                </Link>
                <Link
                  href="/pay-now"
                  onClick={() => setMenuOpen(false)}
                  className="inline-flex items-center justify-center gap-2 rounded-xl bg-[#0f6b5e] hover:bg-[#0b5248] active:scale-[0.97] text-white py-3 px-4 text-xs font-semibold tracking-wide transition-all duration-200 shadow-sm hover:-translate-y-0.5 hover:shadow-md"
                >
                  <CreditCard className="w-4 h-4 text-[#8be0d2]" />
                  <span>Pay Now</span>
                </Link>
              </div>
            </div>
          </div>

          {/* Desktop Right Showcase Panel (Deep Midnight Slate) */}
          <div className="animate-drawer-stage-in hidden lg:flex flex-1 flex-col justify-between bg-[#141b2d]/95 backdrop-blur-xl text-white px-12 xl:px-16 py-10 overflow-y-auto">
            <div className="flex items-center justify-between gap-4 border-b border-white/12 pb-6">
              <div>
                <p className="text-[10px] uppercase tracking-[0.26em] text-[#d6b884] font-semibold">
                  Curated Privileges &amp; Direct Settlement
                </p>
                <p className="font-serif text-2xl text-white mt-1">
                  Explore Resorts, Safaris, Vouchers &amp; Member Benefits
                </p>
              </div>
              <button
                type="button"
                onClick={() => {
                  setMenuOpen(false);
                  setFinderOpen(true);
                }}
                className="rounded-full bg-[#0f6b5e] hover:bg-[#0b5248] text-white px-6 py-2.5 text-[11px] font-semibold uppercase tracking-[0.18em] transition-colors cursor-pointer"
              >
                Open Stay Finder
              </button>
            </div>

            {/* Subcategory + Visual Cards */}
            <div className="grid grid-cols-12 gap-8 items-start my-auto py-8">
              <div className="col-span-5 space-y-6 border-r border-white/12 pr-8">
                {activeCategory?.columns ? (
                  activeCategory.columns.map((col) => (
                    <div key={col.heading}>
                      <p className="text-[10px] uppercase tracking-[0.22em] text-[#d6b884] mb-3">
                        {col.heading}
                      </p>
                      <ul className="space-y-2.5">
                        {col.links.map((sub) => (
                          <li key={sub.label}>
                            <Link
                              href={sub.href}
                              onClick={() => setMenuOpen(false)}
                              className="text-sm text-white/85 hover:text-[#8be0d2] transition-colors block"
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
                    <p className="text-[10px] uppercase tracking-[0.22em] text-[#d6b884] mb-3">
                      Quick Guest Services
                    </p>
                    <ul className="space-y-3">
                      <li>
                        <Link
                          href="/vouchers"
                          onClick={() => setMenuOpen(false)}
                          className="text-sm text-white/85 hover:text-[#8be0d2] transition-colors block"
                        >
                          Check Issued Voucher by Phone or Code →
                        </Link>
                      </li>
                      <li>
                        <Link
                          href="/pay-now"
                          onClick={() => setMenuOpen(false)}
                          className="text-sm text-white/85 hover:text-[#8be0d2] transition-colors block"
                        >
                          Pay Membership / ASF / Holiday Balance →
                        </Link>
                      </li>
                      <li>
                        <Link
                          href="/india"
                          onClick={() => setMenuOpen(false)}
                          className="text-sm text-white/85 hover:text-[#8be0d2] transition-colors block"
                        >
                          India / Domestic Collection →
                        </Link>
                      </li>
                      <li>
                        <Link
                          href="/international"
                          onClick={() => setMenuOpen(false)}
                          className="text-sm text-white/85 hover:text-[#8be0d2] transition-colors block"
                        >
                          International Resorts →
                        </Link>
                      </li>
                    </ul>
                  </div>
                )}
              </div>

              <div className="col-span-7 grid grid-cols-2 gap-6">
                <Link
                  href="/destinations/amalfi-ravello"
                  onClick={() => setMenuOpen(false)}
                  className="group block"
                >
                  <div className="relative aspect-square w-full overflow-hidden rounded-xl bg-white/5 mb-3">
                    <ResilientImage
                      slot="header-featured-1"
                      alt="Amalfi Ravello Cliffside Sanctuary"
                      fill
                      sizes="260px"
                      className="object-cover transition-transform duration-700 group-hover:scale-105"
                    />
                  </div>
                  <p className="text-[10px] uppercase tracking-[0.2em] text-[#d6b884] mb-1">
                    Featured Destination
                  </p>
                  <p className="font-serif text-lg text-white group-hover:text-[#8be0d2] transition-colors">
                    Amalfi Ravello Cliffside
                  </p>
                </Link>

                <Link
                  href="/voyages"
                  onClick={() => setMenuOpen(false)}
                  className="group block"
                >
                  <div className="relative aspect-square w-full overflow-hidden rounded-xl bg-white/5 mb-3">
                    <ResilientImage
                      slot="header-featured-2"
                      alt="Luxury Ocean Cruises"
                      fill
                      sizes="260px"
                      className="object-cover transition-transform duration-700 group-hover:scale-105"
                    />
                  </div>
                  <p className="text-[10px] uppercase tracking-[0.2em] text-[#d6b884] mb-1">
                    2027 Horizons
                  </p>
                  <p className="font-serif text-lg text-white group-hover:text-[#8be0d2] transition-colors">
                    Luxury Ocean Cruises
                  </p>
                </Link>
              </div>
            </div>

            {/* Bottom Utility Strip */}
            <div className="border-t border-white/15 pt-5 flex items-center justify-between gap-4 text-[11px] uppercase tracking-[0.18em] text-white/80">
              <div className="flex items-center gap-6">
                <div className="relative">
                  <button
                    type="button"
                    onClick={() => setCurrencyOpen((prev) => !prev)}
                    className="inline-flex items-center gap-1.5 hover:text-white transition-colors cursor-pointer"
                  >
                    <Globe className="w-3.5 h-3.5 text-[#8be0d2]" />
                    <span>{selectedCurrency}</span>
                  </button>
                  {currencyOpen && (
                    <div className="absolute left-0 bottom-full mb-2 w-48 bg-[#1e2942] border border-white/20 rounded-xl py-1.5 shadow-xl">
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
                          <span className="text-white/60">{c.symbol}</span>
                        </button>
                      ))}
                    </div>
                  )}
                </div>

                <Link
                  href="/vouchers"
                  onClick={() => setMenuOpen(false)}
                  className="hover:text-[#d6b884] transition-colors"
                >
                  Voucher Desk
                </Link>
                <Link
                  href="/pay-now"
                  onClick={() => setMenuOpen(false)}
                  className="hover:text-[#8be0d2] transition-colors"
                >
                  Pay Now
                </Link>
              </div>

              <span className="inline-flex items-center gap-2 text-white/85">
                <Phone className="w-3.5 h-3.5 text-[#d6b884]" />
                <span>{SITE_BRAND.conciergeEmail}</span>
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
                  {filteredFinder.length} Curated Sanctuaries
                </span>
                <Link
                  href="/india"
                  onClick={() => setFinderOpen(false)}
                  className="text-[#0f0f0f] border-b border-[#0f0f0f] pb-0.5 hover:opacity-70"
                >
                  India / Domestic
                </Link>
                <Link
                  href="/international"
                  onClick={() => setFinderOpen(false)}
                  className="text-[#0f0f0f] border-b border-[#0f0f0f] pb-0.5 hover:opacity-70"
                >
                  International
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
