"use client";

import React, { useEffect, useMemo, useRef, useState } from "react";
import Link from "next/link";
import { ArrowRightIcon, ChevronRightIcon, RegionIcon } from "./SafariIcons";
import type { SafariProperty, SafariRegion } from "./types";

interface SafariNavbarProps {
  regions: SafariRegion[];
  properties: SafariProperty[];
  navHidden: boolean;
  navScrolled: boolean;
  megaOpen: boolean;
  drawerOpen: boolean;
  onOpenMega: () => void;
  onCloseMega: () => void;
  onToggleDrawer: () => void;
  onCloseAll: () => void;
  onSelectProperty: (propId: string) => void;
  onSelectRegion: (regionId: string) => void;
  onBrowseAll: () => void;
  onScrollToSection: (selector: string) => void;
}

export function SafariNavbar({
  regions,
  properties,
  navHidden,
  navScrolled,
  megaOpen,
  drawerOpen,
  onOpenMega,
  onCloseMega,
  onToggleDrawer,
  onCloseAll,
  onSelectProperty,
  onSelectRegion,
  onBrowseAll,
  onScrollToSection,
}: SafariNavbarProps) {
  const [activeRegion, setActiveRegion] = useState<string>(regions[0]?.id ?? "kenya");
  const [megaSearch, setMegaSearch] = useState("");
  const [drawerSearch, setDrawerSearch] = useState("");
  const [indStyle, setIndStyle] = useState<{ height: number; top: number }>({
    height: 0,
    top: 0,
  });

  const navRef = useRef<HTMLElement>(null);
  const tabsRef = useRef<HTMLDivElement>(null);
  const hoverTimerRef = useRef<ReturnType<typeof setTimeout> | null>(null);

  const updateIndicator = () => {
    const container = tabsRef.current;
    if (!container) return;
    const activeTab = container.querySelector<HTMLButtonElement>('[aria-selected="true"]');
    if (!activeTab) return;
    setIndStyle({ height: activeTab.offsetHeight, top: activeTab.offsetTop });
  };

  useEffect(() => {
    const raf = requestAnimationFrame(updateIndicator);
    window.addEventListener("resize", updateIndicator);
    return () => {
      cancelAnimationFrame(raf);
      window.removeEventListener("resize", updateIndicator);
    };
  }, [activeRegion, megaOpen, regions]);

  useEffect(() => {
    if (!megaOpen) setMegaSearch("");
  }, [megaOpen]);

  useEffect(() => {
    if (!drawerOpen) setDrawerSearch("");
  }, [drawerOpen]);

  const activeRegionObj = useMemo(
    () => regions.find((r) => r.id === activeRegion) || regions[0],
    [regions, activeRegion]
  );

  const regionProperties = useMemo(
    () => properties.filter((p) => p.region === activeRegion),
    [properties, activeRegion]
  );

  const featuredProperty = useMemo(
    () => regionProperties.find((p) => p.featured) || regionProperties[0],
    [regionProperties]
  );

  const megaSearchHits = useMemo(() => {
    const q = megaSearch.trim().toLowerCase();
    if (!q) return [];
    return properties.filter((p) =>
      `${p.name} ${p.location} ${p.state} ${p.country}`.toLowerCase().includes(q)
    );
  }, [megaSearch, properties]);

  const drawerQuery = drawerSearch.trim().toLowerCase();
  const drawerMatchesCount = useMemo(() => {
    if (!drawerQuery) return properties.length;
    return properties.filter((p) =>
      `${p.name} ${p.location} ${p.country}`.toLowerCase().includes(drawerQuery)
    ).length;
  }, [drawerQuery, properties]);

  const canHoverFine = () =>
    typeof window !== "undefined" &&
    window.matchMedia("(hover: hover) and (pointer: fine)").matches;

  return (
    <>
      <header
        ref={navRef}
        className={`nav${navScrolled ? " scrolled" : ""}${navHidden ? " hide" : ""}`}
        onPointerLeave={() => {
          if (!canHoverFine()) return;
          if (hoverTimerRef.current) clearTimeout(hoverTimerRef.current);
          hoverTimerRef.current = setTimeout(onCloseMega, 280);
        }}
      >
        <div className="nav-bar">
          <div className="nav-brand">
            <a
              href="#top"
              className="logo"
              aria-label="Fairmont Club International Safari Home"
              onClick={(e) => {
                e.preventDefault();
                onCloseAll();
                onScrollToSection("#top");
              }}
            >
              <img
                src="/safari/images/fairmont-logo-dark.png"
                alt="Fairmont Club International"
                width={553}
                height={139}
              />
            </a>
            <Link href="/" className="home-pill" aria-label="Return to Fairmont Club Home">
              <span>← Club Home</span>
            </Link>
          </div>

          <div className="nav-act">
            <button
              type="button"
              className="props-btn"
              aria-expanded={megaOpen}
              aria-controls="safari-mega"
              aria-haspopup="true"
              onClick={() => (megaOpen ? onCloseMega() : onOpenMega())}
              onPointerEnter={() => {
                if (!canHoverFine()) return;
                if (hoverTimerRef.current) clearTimeout(hoverTimerRef.current);
                hoverTimerRef.current = setTimeout(onOpenMega, 120);
              }}
              onPointerLeave={() => {
                if (!megaOpen && hoverTimerRef.current) {
                  clearTimeout(hoverTimerRef.current);
                }
              }}
            >
              Safari Properties
              <svg className="chev" viewBox="0 0 10 6" fill="none" stroke="currentColor" strokeWidth={1.5} aria-hidden="true">
                <path d="M1 1l4 4 4-4" />
              </svg>
            </button>

            <Link href="/stays?safari=Wildlife+Safari" className="btn btn--sm mag">
              Book Now{" "}
              <span className="bi">
                <ChevronRightIcon />
              </span>
            </Link>

            <button
              type="button"
              className="burger"
              aria-label={drawerOpen ? "Close menu" : "Open menu"}
              aria-expanded={drawerOpen}
              aria-controls="safari-drawer"
              onClick={onToggleDrawer}
            >
              <span />
              <span />
              <span />
            </button>
          </div>
        </div>

        {/* Desktop Mega Menu */}
        <div
          id="safari-mega"
          className={`mega${megaOpen ? " open" : ""}`}
          role="region"
          aria-label="Safari properties"
          data-lenis-prevent
          onPointerEnter={() => {
            if (hoverTimerRef.current) clearTimeout(hoverTimerRef.current);
          }}
        >
          <div className="mega-body">
            <aside className="mega-side">
              <label className="search-box">
                <span className="sr-only">Search properties</span>
                <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth={2}>
                  <circle cx="11" cy="11" r="7" />
                  <path d="M20 20l-3.5-3.5" />
                </svg>
                <input
                  type="search"
                  placeholder="Search lodge or park"
                  autoComplete="off"
                  value={megaSearch}
                  onChange={(e) => setMegaSearch(e.target.value)}
                />
              </label>

              <span className="side-label">Regions</span>
              <div className="tabs" ref={tabsRef} role="tablist" aria-orientation="vertical">
                <span
                  className="tab-ind"
                  style={{
                    height: `${indStyle.height}px`,
                    transform: `translateY(${indStyle.top}px)`,
                  }}
                />
                {regions.map((r, idx) => (
                  <button
                    key={r.id}
                    type="button"
                    className="tab"
                    role="tab"
                    aria-selected={!megaSearch && activeRegion === r.id}
                    onClick={() => {
                      setMegaSearch("");
                      setActiveRegion(r.id);
                    }}
                    onPointerEnter={(e) => {
                      if (e.pointerType === "mouse" && !megaSearch && activeRegion !== r.id) {
                        setActiveRegion(r.id);
                      }
                    }}
                    onKeyDown={(e) => {
                      if (e.key === "ArrowDown" || e.key === "ArrowUp") {
                        e.preventDefault();
                        const nextIdx =
                          (idx + (e.key === "ArrowDown" ? 1 : -1) + regions.length) %
                          regions.length;
                        setMegaSearch("");
                        setActiveRegion(regions[nextIdx].id);
                      }
                    }}
                  >
                    <span className="ti">
                      <RegionIcon regionId={r.id} />
                    </span>
                    <span>
                      <b>{r.name}</b>
                      <small>{r.tagline}</small>
                    </span>
                    <svg className="arr" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth={2}>
                      <path d="M9 6l6 6-6 6" />
                    </svg>
                  </button>
                ))}
              </div>

              <div className="side-help">
                <b>Need help choosing?</b>
                Fairmont Club International safari experts match you to the right camp.
                <br />
                <Link href="/stays?safari=Wildlife+Safari">
                  Talk to a specialist <ArrowRightIcon />
                </Link>
              </div>
            </aside>

            <div className={`mega-main${megaSearch.trim() ? " search" : " swap"}`} key={megaSearch.trim() ? "search" : activeRegion}>
              {megaSearch.trim() ? (
                <>
                  <div className="mm-head">
                    <div>
                      <h3>Results for “{megaSearch.trim()}”</h3>
                      <p>
                        {megaSearchHits.length
                          ? "Select a property to see its stays"
                          : "Try a park, lodge or country name"}
                      </p>
                    </div>
                  </div>
                  {megaSearchHits.length ? (
                    <div className="prop-grid">
                      {megaSearchHits.map((pr, n) => (
                        <button
                          key={pr.id}
                          type="button"
                          className="prop"
                          style={{ "--n": n } as React.CSSProperties}
                          onClick={() => onSelectProperty(pr.id)}
                        >
                          <span className="pt">
                            <span className="frame">
                              <img src={pr.image} alt="" loading="lazy" draggable={false} />
                            </span>
                          </span>
                          <span>
                            <b>{pr.name}</b>
                            <small>
                              {pr.location}, {pr.country}
                            </small>
                          </span>
                          <ArrowRightIcon className="go" />
                        </button>
                      ))}
                    </div>
                  ) : (
                    <p className="no-match">No properties match your search.</p>
                  )}
                </>
              ) : (
                activeRegionObj && (
                  <>
                    <div className="mm-head">
                      <div>
                        <h3>{activeRegionObj.name}</h3>
                        <p>{activeRegionObj.tagline}</p>
                      </div>
                      <button
                        type="button"
                        className="view-all"
                        onClick={() => onSelectRegion(activeRegionObj.id)}
                      >
                        View all {activeRegionObj.name} stays <ArrowRightIcon />
                      </button>
                    </div>

                    <div className="prop-grid">
                      {regionProperties.map((pr, n) => (
                        <button
                          key={pr.id}
                          type="button"
                          className="prop"
                          style={{ "--n": n } as React.CSSProperties}
                          onClick={() => onSelectProperty(pr.id)}
                        >
                          <span className="pt">
                            <span className="frame">
                              <img src={pr.image} alt="" loading="lazy" draggable={false} />
                            </span>
                          </span>
                          <span>
                            <b>{pr.name}</b>
                            <small>
                              {pr.location}, {pr.country}
                            </small>
                          </span>
                          <ArrowRightIcon className="go" />
                        </button>
                      ))}
                    </div>

                    {featuredProperty && (
                      <button
                        type="button"
                        className="mega-feature"
                        style={{ "--n": regionProperties.length } as React.CSSProperties}
                        onClick={() => onSelectProperty(featuredProperty.id)}
                      >
                        <div className="frame">
                          <img src={featuredProperty.image} alt="" loading="lazy" draggable={false} />
                        </div>
                        <span className="tag">Featured stay</span>
                        <b>{featuredProperty.name}</b>
                        <small>
                          {featuredProperty.location}, {featuredProperty.country}
                        </small>
                        <span className="ex">
                          Explore stays <ArrowRightIcon />
                        </span>
                      </button>
                    )}
                  </>
                )
              )}
            </div>
          </div>

          <div className="mega-trust">
            <span>
              <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth={1.8}>
                <path d="M12 2l8 3.5V11c0 5-3.4 9.3-8 11-4.6-1.7-8-6-8-11V5.5z" />
                <path d="M8.5 12l2.5 2.5 4.5-5" />
              </svg>
              Hand-inspected properties
            </span>
            <span>
              <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth={1.8}>
                <circle cx="12" cy="12" r="9" />
                <path d="M8 12h8M12 8v8" />
              </svg>
              Best rate guarantee
            </span>
            <span>
              <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth={1.8}>
                <path d="M4 14v-2a8 8 0 0 1 16 0v2" />
                <rect x="2.5" y="14" width="5" height="6" rx="1.5" />
                <rect x="16.5" y="14" width="5" height="6" rx="1.5" />
              </svg>
              24/7 on-ground support
            </span>
            <a
              href="#rooms"
              className="view-all"
              onClick={(e) => {
                e.preventDefault();
                onBrowseAll();
              }}
            >
              Browse all stays <ArrowRightIcon />
            </a>
          </div>
        </div>
      </header>

      {/* Mobile Drawer */}
      <div
        id="safari-drawer"
        className={`drawer${drawerOpen ? " open" : ""}`}
        role="dialog"
        aria-modal="true"
        aria-label="Safari properties"
      >
        <div className="drawer-head">
          <span className="eyebrow">Safari Properties</span>
          <label className="search-box">
            <span className="sr-only">Search properties</span>
            <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth={2} aria-hidden="true">
              <circle cx="11" cy="11" r="7" />
              <path d="M20 20l-3.5-3.5" />
            </svg>
            <input
              type="search"
              placeholder="Search lodge, park or country…"
              autoComplete="off"
              value={drawerSearch}
              onChange={(e) => setDrawerSearch(e.target.value)}
            />
          </label>
        </div>

        <div className="drawer-list">
          {regions.map((r, i) => {
            const list = properties.filter((p) => {
              if (p.region !== r.id) return false;
              if (!drawerQuery) return true;
              return `${p.name} ${p.location} ${p.country}`.toLowerCase().includes(drawerQuery);
            });
            if (drawerQuery && list.length === 0) return null;
            return (
              <details key={r.id} open={drawerQuery ? true : i === 0}>
                <summary>
                  {r.name}
                  <span>
                    <svg viewBox="0 0 10 6" fill="none" stroke="currentColor" strokeWidth={1.5}>
                      <path d="M1 1l4 4 4-4" />
                    </svg>
                  </span>
                </summary>
                {list.map((pr, n) => (
                  <button
                    key={pr.id}
                    type="button"
                    className="prop"
                    style={{ "--n": n } as React.CSSProperties}
                    onClick={() => onSelectProperty(pr.id)}
                  >
                    <span className="pt">
                      <span className="frame">
                        <img src={pr.image} alt="" loading="lazy" draggable={false} />
                      </span>
                    </span>
                    <span>
                      <b>{pr.name}</b>
                      <small>
                        {pr.location}, {pr.country}
                      </small>
                    </span>
                    <ArrowRightIcon className="go" />
                  </button>
                ))}
              </details>
            );
          })}
        </div>

        {drawerMatchesCount === 0 && (
          <p className="no-match">No properties match your search.</p>
        )}

        <div className="drawer-foot">
          <a
            href="#faq"
            className="btn btn--sm btn--ghost"
            onClick={(e) => {
              e.preventDefault();
              onCloseAll();
              onScrollToSection("#faq");
            }}
          >
            FAQ{" "}
            <span className="bi">
              <ChevronRightIcon />
            </span>
          </a>
          <Link href="/stays?safari=Wildlife+Safari" className="btn btn--sm" onClick={onCloseAll}>
            Book Now{" "}
            <span className="bi">
              <ChevronRightIcon />
            </span>
          </Link>
        </div>
      </div>
    </>
  );
}
