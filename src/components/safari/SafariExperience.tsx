"use client";

import React, { useCallback, useEffect, useMemo, useRef, useState } from "react";
import Link from "next/link";
import Lenis from "lenis";
import { animate, inView, scroll, stagger } from "motion";
import "./safari.css";
import { SafariNavbar } from "./SafariNavbar";
import { SafariDetailModal } from "./SafariDetailModal";
import { ArrowRightIcon, ChevronRightIcon, GoogleBadgeIcon, PinIcon } from "./SafariIcons";
import {
  DayLandSvg,
  HorizonSvg,
  NightSceneSvg,
  SafariFrondSvg,
  SafariTrailSvg,
} from "./SafariSvgArtwork";
import {
  ARC_GALLERY,
  BOOKING_STEPS,
  DAY_STAGES,
  MARQUEE_PLACES,
  MIGRATION_MONTHS,
  NIGHT_ANIMALS,
  RESIDENTS,
  SAFARI_FAQS,
  SAFARI_FEATURES,
  STORY_ROWS,
} from "./safariStaticData";
import type { SafariAccommodation, SafariDataset, SafariProperty } from "./types";

const EASE: [number, number, number, number] = [0.22, 1, 0.36, 1];

const NIGHT_EYES: [number, number][] = [
  [8, 22],
  [20, 58],
  [36, 46],
  [58, 64],
  [66, 20],
  [82, 52],
  [92, 30],
  [48, 40],
  [30, 78],
  [72, 84],
  [6, 48],
  [96, 70],
];

const HERO_WORDS = ["Your", "Wild", "Awaits,", "Go", "Explore", "It"];

interface FilterState {
  type: "all" | "region" | "property";
  id: string | null;
}

export function SafariExperience({ initialData }: { initialData: SafariDataset }) {
  const rootRef = useRef<HTMLDivElement>(null);
  const lenisRef = useRef<Lenis | null>(null);

  // Intro & Motion flags
  const [introVisible, setIntroVisible] = useState(true);
  const [introOpening, setIntroOpening] = useState(false);
  const [motionEnabled, setMotionEnabled] = useState(true);

  // Navbar & overlays
  const [navScrolled, setNavScrolled] = useState(false);
  const [navHidden, setNavHidden] = useState(false);
  const [showToTop, setShowToTop] = useState(false);
  const [megaOpen, setMegaOpen] = useState(false);
  const [drawerOpen, setDrawerOpen] = useState(false);

  // Interactive sections state
  const [activeFeat, setActiveFeat] = useState(0);
  const [featPulseKey, setFeatPulseKey] = useState(0);
  const [compassWarp, setCompassWarp] = useState(false);
  const [activeResident, setActiveResident] = useState(0);
  const [activeDayIdx, setActiveDayIdx] = useState(0);
  const [dayLight, setDayLight] = useState(false);
  const [filterState, setFilterState] = useState<FilterState>({ type: "all", id: null });
  const [selectedStay, setSelectedStay] = useState<{
    acc: SafariAccommodation;
    prop: SafariProperty;
  } | null>(null);
  const [migMonth, setMigMonth] = useState(() => new Date().getMonth());
  const [migPaused, setMigPaused] = useState(false);
  const [migSwapKey, setMigSwapKey] = useState(0);
  const [nightFound, setNightFound] = useState<string[]>([]);
  const [nightPing, setNightPing] = useState(false);
  const [rvColsCount, setRvColsCount] = useState(3);

  // Newsletter & Toast
  const [nlEmail, setNlEmail] = useState("");
  const [nlMsg, setNlMsg] = useState<{ text: string; kind: "" | "err" | "ok" }>({
    text: "",
    kind: "",
  });
  const [toastMsg, setToastMsg] = useState("");
  const [toastShow, setToastShow] = useState(false);
  const toastTimerRef = useRef<ReturnType<typeof setTimeout> | null>(null);

  // DOM Refs for animations & canvas
  const progRef = useRef<HTMLDivElement>(null);
  const heroRef = useRef<HTMLElement>(null);
  const heroSporesRef = useRef<HTMLCanvasElement>(null);
  const arcRef = useRef<HTMLDivElement>(null);
  const featSecRef = useRef<HTMLElement>(null);
  const featGridRef = useRef<HTMLDivElement>(null);
  const compassStageRef = useRef<HTMLDivElement>(null);
  const beamBgRef = useRef<SVGPathElement>(null);
  const beamPulseRef = useRef<SVGPathElement>(null);
  const daySecRef = useRef<HTMLElement>(null);
  const daySkyRef = useRef<HTMLDivElement>(null);
  const daySunRef = useRef<HTMLDivElement>(null);
  const dayMoonRef = useRef<HTMLDivElement>(null);
  const dayStarsRef = useRef<HTMLDivElement>(null);
  const dayLandRef = useRef<HTMLDivElement>(null);
  const accTrackRef = useRef<HTMLUListElement>(null);
  const accRailRef = useRef<HTMLDivElement>(null);
  const accFillRef = useRef<HTMLDivElement>(null);
  const accKnobRef = useRef<HTMLDivElement>(null);
  const dragCursorRef = useRef<HTMLDivElement>(null);
  const migSecRef = useRef<HTMLElement>(null);
  const migMapBoxRef = useRef<HTMLDivElement>(null);
  const migPathRef = useRef<SVGPathElement>(null);
  const migPathDrawRef = useRef<SVGPathElement>(null);
  const migHerdRef = useRef<SVGGElement>(null);
  const migSwarm1Ref = useRef<SVGCircleElement>(null);
  const migSwarm2Ref = useRef<SVGCircleElement>(null);
  const migParticlesRef = useRef<HTMLCanvasElement>(null);
  const nightSecRef = useRef<HTMLElement>(null);
  const nightSceneRef = useRef<HTMLDivElement>(null);

  // Refs for mutable state inside RAF/observers
  const featHoldRef = useRef(0);
  const featVisibleRef = useRef(false);
  const activeFeatRef = useRef(0);
  const migUserHoldRef = useRef(0);
  const migInViewRef = useRef(false);
  const migTargetURef = useRef(MIGRATION_MONTHS[new Date().getMonth()].u);
  const migSurgeRef = useRef(0);
  const trackMovedRef = useRef(false);

  const { regions, properties, amenityLabels, testimonials = [] } = initialData;

  const propById = useMemo(() => {
    const map: Record<string, SafariProperty> = {};
    properties.forEach((p) => {
      map[p.id] = p;
    });
    return map;
  }, [properties]);

  const showToast = useCallback((msg: string) => {
    setToastMsg(msg);
    setToastShow(true);
    if (toastTimerRef.current) clearTimeout(toastTimerRef.current);
    toastTimerRef.current = setTimeout(() => setToastShow(false), 3200);
  }, []);

  const closeAllMenus = useCallback(() => {
    setMegaOpen(false);
    setDrawerOpen(false);
  }, []);

  const scrollToSection = useCallback((selector: string) => {
    const root = rootRef.current;
    if (!root) return;
    const el = root.querySelector<HTMLElement>(selector);
    if (!el) return;
    const reduce = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
    if (lenisRef.current) {
      lenisRef.current.scrollTo(el, { offset: -90, duration: 0.75 });
    } else {
      window.scrollTo({
        top: el.getBoundingClientRect().top + window.scrollY - 90,
        behavior: reduce ? "auto" : "smooth",
      });
    }
  }, []);

  const applyFilter = useCallback(
    (type: FilterState["type"], id: string | null = null, shouldScroll = true) => {
      setFilterState({ type, id });
      closeAllMenus();
      if (shouldScroll) {
        setTimeout(() => scrollToSection("#rooms"), 60);
      }
    },
    [closeAllMenus, scrollToSection]
  );

  // Filtered accommodations list
  const displayedStays = useMemo(() => {
    if (filterState.type === "property" && filterState.id && propById[filterState.id]) {
      const p = propById[filterState.id];
      return p.accommodations.map((acc) => ({ acc, prop: p }));
    }
    if (filterState.type === "region" && filterState.id) {
      return properties
        .filter((p) => p.region === filterState.id)
        .flatMap((p) => p.accommodations.map((acc) => ({ acc, prop: p })));
    }
    return properties.map((p) => ({ acc: p.accommodations[0], prop: p }));
  }, [filterState, propById, properties]);

  const accHeaderMeta = useMemo(() => {
    if (filterState.type === "property" && filterState.id && propById[filterState.id]) {
      const p = propById[filterState.id];
      return {
        eyebrow: `${p.location} · ${p.country}`,
        sub: `Showing ${displayedStays.length} stays at ${p.name}.`,
        chipProp: p,
      };
    }
    if (filterState.type === "region" && filterState.id) {
      const r = regions.find((x) => x.id === filterState.id);
      return {
        eyebrow: r?.name || "Region",
        sub: `Showing ${displayedStays.length} stays across our ${r?.name || ""} properties.`,
        chipProp: null,
      };
    }
    return {
      eyebrow: "Recommended for you",
      sub: "Handpicked stays from every Fairmont Club International safari property.",
      chipProp: null,
    };
  }, [filterState, propById, regions, displayedStays.length]);

  // Intro shutter timer
  useEffect(() => {
    const reduce = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
    if (reduce) {
      setMotionEnabled(false);
      setIntroVisible(false);
      return;
    }
    const openT = setTimeout(() => setIntroOpening(true), 750);
    const hideT = setTimeout(() => setIntroVisible(false), 2250);
    return () => {
      clearTimeout(openT);
      clearTimeout(hideT);
    };
  }, []);

  // Track whether a global Header modal (Menu / Find My Stay) is open
  const [headerModalOpen, setHeaderModalOpen] = useState(false);
  const menuOpenRef = useRef(false);

  useEffect(() => {
    menuOpenRef.current = megaOpen || drawerOpen;
  }, [megaOpen, drawerOpen]);

  useEffect(() => {
    const syncHeaderModal = () => {
      setHeaderModalOpen(document.documentElement.dataset.headerModal === "open");
    };
    syncHeaderModal();
    const obs = new MutationObserver(syncHeaderModal);
    obs.observe(document.documentElement, {
      attributes: true,
      attributeFilter: ["data-header-modal"],
    });
    return () => obs.disconnect();
  }, []);

  // Lock Lenis while modal, safari drawer, or global header overlay is open
  useEffect(() => {
    const locked = megaOpen || drawerOpen || !!selectedStay || headerModalOpen;
    if (lenisRef.current) {
      if (locked) lenisRef.current.stop();
      else lenisRef.current.start();
    }
  }, [megaOpen, drawerOpen, selectedStay, headerModalOpen]);

  // Escape & resize cleanup for menus
  useEffect(() => {
    const onKeyDown = (e: KeyboardEvent) => {
      if (e.key === "Escape" && (megaOpen || drawerOpen) && !selectedStay) {
        closeAllMenus();
      }
    };
    const onResize = () => {
      if (window.innerWidth > 900) setDrawerOpen(false);
      else setMegaOpen(false);
      const n = window.innerWidth <= 600 ? 1 : window.innerWidth <= 900 ? 2 : 3;
      setRvColsCount(n);
    };
    onResize();
    window.addEventListener("keydown", onKeyDown);
    window.addEventListener("resize", onResize);
    return () => {
      window.removeEventListener("keydown", onKeyDown);
      window.removeEventListener("resize", onResize);
    };
  }, [megaOpen, drawerOpen, selectedStay, closeAllMenus]);

  // Lenis (desktop fine-pointer only for native mobile 60/120fps scroll) + Nav scroll state
  useEffect(() => {
    const reduce = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
    const isCoarse = window.matchMedia("(pointer: coarse)").matches || window.innerWidth <= 900;
    let rafId = 0;
    if (!reduce && !isCoarse) {
      const lenis = new Lenis({
        lerp: 0.18,
        wheelMultiplier: 1.5,
        touchMultiplier: 1.4,
        smoothWheel: true,
      });
      lenisRef.current = lenis;
      const raf = (t: number) => {
        lenis.raf(t);
        rafId = requestAnimationFrame(raf);
      };
      rafId = requestAnimationFrame(raf);
    }

    let lastY = 0;
    const onScroll = () => {
      const y = window.scrollY;
      setNavScrolled(y > 30);
      if (y > 400 && y > lastY + 6 && !menuOpenRef.current) {
        setNavHidden(true);
      } else if (y < lastY - 6 || y < 400) {
        setNavHidden(false);
      }
      setShowToTop(y > 700);
      lastY = y;
    };
    window.addEventListener("scroll", onScroll, { passive: true });
    onScroll();

    return () => {
      window.removeEventListener("scroll", onScroll);
      if (rafId) cancelAnimationFrame(rafId);
      if (lenisRef.current) {
        lenisRef.current.destroy();
        lenisRef.current = null;
      }
    };
  }, []);

  // Hero embers canvas + mouse parallax tiles
  useEffect(() => {
    const c = heroSporesRef.current;
    const hero = heroRef.current;
    const reduce = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
    if (!c || !hero || reduce) return;
    const ctx = c.getContext("2d");
    if (!ctx) return;

    const makeSprite = (rgb: string) => {
      const s = document.createElement("canvas");
      s.width = s.height = 32;
      const g = s.getContext("2d");
      if (g) {
        const gr = g.createRadialGradient(16, 16, 0, 16, 16, 16);
        gr.addColorStop(0, `rgba(${rgb},.9)`);
        gr.addColorStop(1, `rgba(${rgb},0)`);
        g.fillStyle = gr;
        g.fillRect(0, 0, 32, 32);
      }
      return s;
    };

    const sprites = [makeSprite("199,154,115"), makeSprite("168,113,79")];
    let w = 0;
    let h = 0;
    let vis = true;
    let raf = 0;
    let mx = -999;
    let my = -999;
    const N = window.innerWidth <= 600 ? 10 : 28;
    const pts = Array.from({ length: N }, (_, i) => ({
      x: Math.random(),
      y: Math.random(),
      r: 5 + (i % 4) * 3.5,
      vx: (Math.random() - 0.5) * 0.00022,
      vy: -(0.00025 + Math.random() * 0.00045),
      a: 0.3 + Math.random() * 0.45,
      sp: sprites[i % 3 ? 0 : 1],
      ph: Math.random() * 6.28,
    }));

    const size = () => {
      const r = hero.getBoundingClientRect();
      const dpr = Math.min(window.devicePixelRatio || 1, 1.5);
      w = r.width;
      h = r.height;
      c.width = Math.max(1, w * dpr);
      c.height = Math.max(1, h * dpr);
      ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
    };

    const onPointerMove = (e: PointerEvent) => {
      const r = hero.getBoundingClientRect();
      mx = e.clientX - r.left;
      my = e.clientY - r.top;
      if (window.matchMedia("(hover: hover) and (pointer: fine)").matches) {
        const cx = e.clientX / window.innerWidth - 0.5;
        const cy = e.clientY / window.innerHeight - 0.5;
        hero.querySelectorAll<HTMLElement>(".tile-wrap").forEach((t) => {
          const d = Number(t.dataset.depth || 0);
          t.style.transform = `translate(${cx * d}px, ${cy * d}px)`;
        });
      }
    };
    const onPointerLeave = () => {
      mx = -999;
      my = -999;
    };

    const draw = (now: number) => {
      if (!vis) {
        raf = 0;
        return;
      }
      ctx.clearRect(0, 0, w, h);
      const t = now * 0.0012;
      for (const p of pts) {
        p.x += p.vx + Math.sin(t + p.ph) * 0.00018;
        p.y += p.vy;
        if (p.y < -0.05) {
          p.y = 1.04;
          p.x = Math.random();
        }
        if (p.x < -0.05) p.x = 1.05;
        if (p.x > 1.05) p.x = -0.05;
        let px = p.x * w;
        let py = p.y * h;
        const dx = px - mx;
        const dy = py - my;
        const dist = Math.hypot(dx, dy);
        if (dist < 130 && dist > 1) {
          const f = (130 - dist) / 130;
          px += (dx / dist) * f * 22;
          py += (dy / dist) * f * 22;
        }
        ctx.globalAlpha = p.a;
        ctx.drawImage(p.sp, px - p.r, py - p.r, p.r * 2, p.r * 2);
      }
      ctx.globalAlpha = 1;
      raf = requestAnimationFrame(draw);
    };

    window.addEventListener("resize", size);
    hero.addEventListener("pointermove", onPointerMove);
    hero.addEventListener("pointerleave", onPointerLeave);
    size();

    const obs = new IntersectionObserver(
      (es) => {
        vis = es[0].isIntersecting;
        if (vis && !raf) raf = requestAnimationFrame(draw);
      },
      { threshold: 0.05 }
    );
    obs.observe(hero);
    raf = requestAnimationFrame(draw);

    return () => {
      window.removeEventListener("resize", size);
      hero.removeEventListener("pointermove", onPointerMove);
      hero.removeEventListener("pointerleave", onPointerLeave);
      obs.disconnect();
      if (raf) cancelAnimationFrame(raf);
    };
  }, []);

  // Telemetry beam + gyroscope astrolabe
  const drawFeatureBeam = useCallback((idx: number) => {
    const grid = featGridRef.current;
    const stage = compassStageRef.current;
    const beamBg = beamBgRef.current;
    const beamPulse = beamPulseRef.current;
    if (!grid || !stage || !beamBg || !beamPulse || window.innerWidth <= 900) return;
    const feats = grid.querySelectorAll<HTMLElement>(".feat");
    const target = feats[idx];
    if (!target) return;
    const g = grid.getBoundingClientRect();
    const sr = stage.getBoundingClientRect();
    const fr = target.getBoundingClientRect();
    const leftSide = idx < 3;
    const x1 = (leftSide ? fr.right - 12 : fr.left + 12) - g.left;
    const y1 = fr.top + fr.height * 0.5 - g.top;
    const x2 = sr.left + sr.width * 0.5 - g.left;
    const y2 = sr.top + sr.height * 0.5 - g.top;
    const cx = (x1 + x2) * 0.5;
    const cy = y1 + (y2 - y1) * 0.25;
    const d = `M ${x1.toFixed(1)} ${y1.toFixed(1)} Q ${cx.toFixed(1)} ${cy.toFixed(1)} ${x2.toFixed(1)} ${y2.toFixed(1)}`;
    beamBg.setAttribute("d", d);
    beamPulse.setAttribute("d", d);
  }, []);

  const selectFeature = useCallback(
    (idx: number, userTriggered = false) => {
      const next = ((idx % SAFARI_FEATURES.length) + SAFARI_FEATURES.length) % SAFARI_FEATURES.length;
      if (userTriggered) featHoldRef.current = Date.now() + 8000;
      activeFeatRef.current = next;
      setActiveFeat(next);
      drawFeatureBeam(next);
      if (featVisibleRef.current) {
        setFeatPulseKey((k) => k + 1);
        setCompassWarp(true);
        setTimeout(() => setCompassWarp(false), 650);
      }
    },
    [drawFeatureBeam]
  );

  useEffect(() => {
    const sec = featSecRef.current;
    const grid = featGridRef.current;
    const stage = compassStageRef.current;
    if (!sec || !grid || !stage) return;

    const reduce = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
    const onResize = () => drawFeatureBeam(activeFeatRef.current);
    const obs = new IntersectionObserver(
      (es) => {
        featVisibleRef.current = es[0].isIntersecting;
        if (featVisibleRef.current) drawFeatureBeam(activeFeatRef.current);
      },
      { threshold: 0.2 }
    );
    obs.observe(sec);
    window.addEventListener("resize", onResize);
    drawFeatureBeam(0);

    const onGridMove = (e: PointerEvent) => {
      if (window.matchMedia("(pointer: coarse)").matches) return;
      const r = stage.getBoundingClientRect();
      const x = Math.max(-1, Math.min(1, (e.clientX - (r.left + r.width / 2)) / 360));
      const y = Math.max(-1, Math.min(1, (e.clientY - (r.top + r.height / 2)) / 360));
      stage.style.setProperty("--ry", `${(x * 13).toFixed(2)}deg`);
      stage.style.setProperty("--rx", `${(-y * 13).toFixed(2)}deg`);
    };
    const onGridLeave = () => {
      stage.style.setProperty("--ry", "0deg");
      stage.style.setProperty("--rx", "0deg");
    };
    grid.addEventListener("pointermove", onGridMove);
    grid.addEventListener("pointerleave", onGridLeave);

    const interval = !reduce
      ? setInterval(() => {
          if (featVisibleRef.current && Date.now() > featHoldRef.current) {
            selectFeature(activeFeatRef.current + 1, false);
          }
        }, 3400)
      : null;

    return () => {
      obs.disconnect();
      window.removeEventListener("resize", onResize);
      grid.removeEventListener("pointermove", onGridMove);
      grid.removeEventListener("pointerleave", onGridLeave);
      if (interval) clearInterval(interval);
    };
  }, [drawFeatureBeam, selectFeature]);

  // Day in the wild — scroll-driven sky & stars
  useEffect(() => {
    const sec = daySecRef.current;
    const sky = daySkyRef.current;
    const sun = daySunRef.current;
    const moon = dayMoonRef.current;
    const stars = dayStarsRef.current;
    const land = dayLandRef.current;
    if (!sec || !sky || !sun || !moon || !stars || !land) return;

    if (!stars.children.length) {
      for (let i = 0; i < 90; i++) {
        const s = document.createElement("i");
        s.style.cssText = `left:${Math.random() * 100}%;top:${Math.random() * 100}%;--d:${2 + Math.random() * 3}s;--dl:${-Math.random() * 4}s;transform:scale(${0.5 + Math.random() * 1.2})`;
        stars.appendChild(s);
      }
    }

    const P = [
      ["#2d3655", "#f0a979", "#241a16"],
      ["#9cc4dd", "#f7e9d2", "#3c3a28"],
      ["#7fb4dc", "#eef2ea", "#4a4730"],
      ["#3a2f55", "#ef8f55", "#1f130d"],
      ["#060a16", "#1b2640", "#04060a"],
    ];
    const hx = (h: string) => [1, 3, 5].map((i) => parseInt(h.slice(i, i + 2), 16));
    const mix = (a: string, b: string, t: number) => {
      const A = hx(a);
      const B = hx(b);
      return `rgb(${A.map((v, i) => Math.round(v + (B[i] - v) * t)).join(",")})`;
    };
    const clamp = (v: number, a = 0, b = 1) => Math.max(a, Math.min(b, v));

    let cur = -1;
    let ticking = false;
    let lastP = -1;
    let rafId = 0;

    const render = () => {
      ticking = false;
      const r = sec.getBoundingClientRect();
      const total = sec.offsetHeight - window.innerHeight;
      const p = total > 0 ? clamp(-r.top / total) : 0;
      if (p === lastP) return;
      lastP = p;
      const f = p * 4;
      const i = Math.min(3, Math.floor(f));
      const t = f - i;
      sky.style.setProperty("--t", mix(P[i][0], P[i + 1][0], t));
      sky.style.setProperty("--b", mix(P[i][1], P[i + 1][1], t));
      land.style.setProperty("--land", mix(P[i][2], P[i + 1][2], t));
      const st = clamp(p / 0.8);
      sun.style.left = `${8 + st * 84}%`;
      sun.style.top = `${72 - Math.sin(Math.PI * st) * 58}%`;
      sun.style.opacity = String(p < 0.8 ? 1 : clamp(1 - (p - 0.8) / 0.06));
      const m = clamp((p - 0.82) / 0.18);
      moon.style.opacity = String(m);
      moon.style.left = "78%";
      moon.style.top = `${58 - m * 36}%`;
      stars.style.opacity = String(clamp((p - 0.66) / 0.26));
      setDayLight(p > 0.14 && p < 0.62);
      const idx = Math.round(p * 4);
      if (idx !== cur) {
        cur = idx;
        setActiveDayIdx(idx);
      }
    };

    const onScroll = () => {
      if (!ticking) {
        ticking = true;
        rafId = requestAnimationFrame(render);
      }
    };
    const onResize = () => {
      lastP = -1;
      render();
    };

    window.addEventListener("scroll", onScroll, { passive: true });
    window.addEventListener("resize", onResize);
    render();

    return () => {
      window.removeEventListener("scroll", onScroll);
      window.removeEventListener("resize", onResize);
      if (rafId) cancelAnimationFrame(rafId);
    };
  }, []);

  // Accommodations track: drag, inertia, custom DRAG cursor, rail scrubber
  const syncRail = useCallback(() => {
    const track = accTrackRef.current;
    const knob = accKnobRef.current;
    const fill = accFillRef.current;
    const rail = accRailRef.current;
    if (!track || !knob || !fill || !rail) return;
    const max = track.scrollWidth - track.clientWidth;
    const p = max > 0 ? track.scrollLeft / max : 0;
    knob.style.left = `${p * 100}%`;
    fill.style.transform = `scaleX(${p})`;
    rail.setAttribute("aria-valuenow", String(Math.round(p * 100)));
  }, []);

  useEffect(() => {
    const track = accTrackRef.current;
    if (track) {
      track.scrollLeft = 0;
      syncRail();
    }
  }, [displayedStays, syncRail]);

  useEffect(() => {
    const track = accTrackRef.current;
    const rail = accRailRef.current;
    const dc = dragCursorRef.current;
    if (!track || !rail) return;

    const reduce = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
    const fine = window.matchMedia("(hover: hover) and (pointer: fine)").matches;
    const max = () => track.scrollWidth - track.clientWidth;

    let down = false;
    let sx = 0;
    let sl = 0;
    let vel = 0;
    let lastX = 0;
    let lastT = 0;
    let glideRaf = 0;

    const onTrackDown = (e: PointerEvent) => {
      if (e.pointerType !== "mouse") return;
      down = true;
      trackMovedRef.current = false;
      sx = lastX = e.clientX;
      sl = track.scrollLeft;
      vel = 0;
      lastT = performance.now();
    };
    const onWinMove = (e: PointerEvent) => {
      if (!down) return;
      const dx = e.clientX - sx;
      if (Math.abs(dx) > 5) {
        trackMovedRef.current = true;
        track.classList.add("drag");
      }
      const now = performance.now();
      vel = (e.clientX - lastX) / Math.max(1, now - lastT);
      lastX = e.clientX;
      lastT = now;
      track.scrollLeft = sl - dx;
    };
    const onWinUp = () => {
      if (dc) dc.classList.remove("down");
      if (!down) return;
      down = false;
      track.classList.remove("drag");
      let v = -vel * 16;
      const glide = () => {
        if (Math.abs(v) < 0.4) return;
        track.scrollLeft += v;
        v *= 0.94;
        glideRaf = requestAnimationFrame(glide);
      };
      if (!reduce) glide();
    };
    const onTrackClick = (e: MouseEvent) => {
      if (trackMovedRef.current) {
        e.preventDefault();
        e.stopPropagation();
        trackMovedRef.current = false;
      }
    };

    const railTo = (x: number) => {
      const r = rail.getBoundingClientRect();
      track.scrollLeft = Math.max(0, Math.min(1, (x - r.left) / r.width)) * max();
    };
    let rDown = false;
    const onRailDown = (e: PointerEvent) => {
      rDown = true;
      rail.setPointerCapture(e.pointerId);
      railTo(e.clientX);
    };
    const onRailMove = (e: PointerEvent) => {
      if (rDown) railTo(e.clientX);
    };
    const onRailUp = () => {
      rDown = false;
    };

    track.addEventListener("scroll", syncRail, { passive: true });
    window.addEventListener("resize", syncRail);
    track.addEventListener("pointerdown", onTrackDown);
    window.addEventListener("pointermove", onWinMove);
    window.addEventListener("pointerup", onWinUp);
    track.addEventListener("click", onTrackClick, true);
    rail.addEventListener("pointerdown", onRailDown);
    rail.addEventListener("pointermove", onRailMove);
    rail.addEventListener("pointerup", onRailUp);

    // Custom DRAG cursor
    let cx = 0;
    let cy = 0;
    let tx = 0;
    let ty = 0;
    let dcRunning = false;
    let dcRaf = 0;

    const dcLoop = () => {
      if (!dc) return;
      cx += (tx - cx) * 0.2;
      cy += (ty - cy) * 0.2;
      dc.style.transform = `translate3d(${cx}px,${cy}px,0)`;
      if (dc.classList.contains("on") || Math.abs(tx - cx) > 0.5) {
        dcRaf = requestAnimationFrame(dcLoop);
      } else {
        dcRunning = false;
      }
    };
    const onDcEnter = (e: PointerEvent) => {
      if (!dc || e.pointerType !== "mouse") return;
      tx = cx = e.clientX;
      ty = cy = e.clientY;
      dc.classList.add("on");
      if (!dcRunning) {
        dcRunning = true;
        dcRaf = requestAnimationFrame(dcLoop);
      }
    };
    const onDcMove = (e: PointerEvent) => {
      tx = e.clientX;
      ty = e.clientY;
    };
    const onDcLeave = () => {
      dc?.classList.remove("on", "down");
    };
    const onDcDown = () => {
      dc?.classList.add("down");
    };

    if (fine && !reduce && dc) {
      track.classList.add("has-cursor");
      track.addEventListener("pointerenter", onDcEnter);
      track.addEventListener("pointermove", onDcMove);
      track.addEventListener("pointerleave", onDcLeave);
      track.addEventListener("pointerdown", onDcDown);
    }

    syncRail();

    return () => {
      track.removeEventListener("scroll", syncRail);
      window.removeEventListener("resize", syncRail);
      track.removeEventListener("pointerdown", onTrackDown);
      window.removeEventListener("pointermove", onWinMove);
      window.removeEventListener("pointerup", onWinUp);
      track.removeEventListener("click", onTrackClick, true);
      rail.removeEventListener("pointerdown", onRailDown);
      rail.removeEventListener("pointermove", onRailMove);
      rail.removeEventListener("pointerup", onRailUp);
      if (glideRaf) cancelAnimationFrame(glideRaf);
      if (dcRaf) cancelAnimationFrame(dcRaf);
      track.removeEventListener("pointerenter", onDcEnter);
      track.removeEventListener("pointermove", onDcMove);
      track.removeEventListener("pointerleave", onDcLeave);
      track.removeEventListener("pointerdown", onDcDown);
    };
  }, [syncRail]);

  // Great Migration map + 140-particle flow
  const updateMigrationSvg = useCallback((monthIdx: number) => {
    const path = migPathRef.current;
    const pathDraw = migPathDrawRef.current;
    const herd = migHerdRef.current;
    const s1 = migSwarm1Ref.current;
    const s2 = migSwarm2Ref.current;
    if (!path) return;
    const len = path.getTotalLength();
    const u = MIGRATION_MONTHS[monthIdx].u;
    migTargetURef.current = u;
    migSurgeRef.current = 1;
    const pt = path.getPointAtLength(len * u);
    herd?.setAttribute("transform", `translate(${pt.x} ${pt.y})`);
    if (s1) {
      const p1 = path.getPointAtLength(len * ((u - 0.032 + 1) % 1));
      s1.setAttribute("transform", `translate(${p1.x} ${p1.y})`);
    }
    if (s2) {
      const p2 = path.getPointAtLength(len * ((u - 0.065 + 1) % 1));
      s2.setAttribute("transform", `translate(${p2.x} ${p2.y})`);
    }
    if (pathDraw) {
      pathDraw.style.strokeDasharray = `${len.toFixed(1)}`;
      pathDraw.style.strokeDashoffset = `${(len * (1 - Math.max(0.025, u))).toFixed(1)}`;
    }
  }, []);

  useEffect(() => {
    updateMigrationSvg(migMonth);
    setMigSwapKey((k) => k + 1);
  }, [migMonth, updateMigrationSvg]);

  useEffect(() => {
    const sec = migSecRef.current;
    const path = migPathRef.current;
    const pCan = migParticlesRef.current;
    const box = migMapBoxRef.current;
    if (!sec || !path) return;

    const reduce = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
    const len = path.getTotalLength();
    const LUT = Array.from({ length: 120 }, (_, i) => {
      const pt = path.getPointAtLength(len * (i / 119));
      return { x: pt.x / 600, y: pt.y / 470 };
    });
    const ptAt = (u: number) => {
      const v = ((u % 1) + 1) % 1;
      const f = v * (LUT.length - 1);
      const i = Math.floor(f);
      const k = f - i;
      const n = (i + 1) % LUT.length;
      return {
        x: LUT[i].x + (LUT[n].x - LUT[i].x) * k,
        y: LUT[i].y + (LUT[n].y - LUT[i].y) * k,
      };
    };

    let pw = 0;
    let ph = 0;
    let pVis = false;
    let pRaf = 0;
    const flock = Array.from(
      { length: window.innerWidth <= 600 ? 40 : 140 },
      (_, i) => ({
        off: (Math.random() - 0.5) * 0.14,
        ox: (Math.random() - 0.5) * 18,
        oy: (Math.random() - 0.5) * 18,
        u: Math.random(),
        r: 1.1 + (i % 3) * 0.75,
        c: i % 5 === 0 ? "47,34,25" : i % 2 ? "199,154,115" : "168,113,79",
        lx: 0,
        ly: 0,
        init: false,
      })
    );

    const ctx = pCan && !reduce ? pCan.getContext("2d") : null;
    const sizeP = () => {
      if (!pCan || !ctx) return;
      const r = pCan.getBoundingClientRect();
      const dpr = Math.min(window.devicePixelRatio || 1, 2);
      pw = r.width;
      ph = r.height;
      pCan.width = Math.max(1, pw * dpr);
      pCan.height = Math.max(1, ph * dpr);
      ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
    };
    if (ctx) {
      window.addEventListener("resize", sizeP);
      sizeP();
    }

    const loopP = () => {
      if (!pVis || !ctx) {
        pRaf = 0;
        return;
      }
      ctx.clearRect(0, 0, pw, ph);
      migSurgeRef.current *= 0.94;
      for (const f of flock) {
        const goal = (((migTargetURef.current + f.off) % 1) + 1) % 1;
        let diff = goal - f.u;
        if (diff > 0.5) diff -= 1;
        if (diff < -0.5) diff += 1;
        f.u =
          (((f.u +
            diff * (0.03 + migSurgeRef.current * 0.08) +
            Math.sin(performance.now() * 0.002 + f.ox) * 0.0004) %
            1) +
            1) %
          1;
        const p = ptAt(f.u);
        const cx = p.x * pw + f.ox * (pw / 600);
        const cy = p.y * ph + f.oy * (ph / 470);
        if (f.init && Math.hypot(cx - f.lx, cy - f.ly) < 40) {
          ctx.strokeStyle = `rgba(${f.c},0.48)`;
          ctx.lineWidth = f.r * 1.1;
          ctx.lineCap = "round";
          ctx.beginPath();
          ctx.moveTo(f.lx, f.ly);
          ctx.lineTo(cx, cy);
          ctx.stroke();
        }
        ctx.fillStyle = `rgba(${f.c},0.85)`;
        ctx.beginPath();
        ctx.arc(cx, cy, f.r, 0, Math.PI * 2);
        ctx.fill();
        f.lx = cx;
        f.ly = cy;
        f.init = true;
      }
      pRaf = requestAnimationFrame(loopP);
    };

    const onBoxMove = (e: PointerEvent) => {
      if (!box || window.matchMedia("(pointer: coarse)").matches) return;
      const r = box.getBoundingClientRect();
      const x = (e.clientX - r.left) / r.width - 0.5;
      const y = (e.clientY - r.top) / r.height - 0.5;
      box.style.setProperty("--ry", `${(x * 8).toFixed(2)}deg`);
      box.style.setProperty("--rx", `${(-y * 8).toFixed(2)}deg`);
    };
    const onBoxLeave = () => {
      box?.style.setProperty("--ry", "0deg");
      box?.style.setProperty("--rx", "0deg");
    };
    box?.addEventListener("pointermove", onBoxMove);
    box?.addEventListener("pointerleave", onBoxLeave);

    const obs = new IntersectionObserver(
      (es) => {
        migInViewRef.current = es[0].isIntersecting;
        pVis = es[0].isIntersecting;
        if (pVis && ctx) {
          sizeP();
          if (!pRaf) pRaf = requestAnimationFrame(loopP);
        }
      },
      { threshold: 0.2 }
    );
    obs.observe(sec);

    const autoTimer = !reduce
      ? setInterval(() => {
          if (migInViewRef.current && Date.now() > migUserHoldRef.current) {
            setMigMonth((m) => (m + 1) % 12);
          }
        }, 3200)
      : null;

    return () => {
      obs.disconnect();
      window.removeEventListener("resize", sizeP);
      box?.removeEventListener("pointermove", onBoxMove);
      box?.removeEventListener("pointerleave", onBoxLeave);
      if (pRaf) cancelAnimationFrame(pRaf);
      if (autoTimer) clearInterval(autoTimer);
    };
  }, []);

  // Night Safari torchlight discovery
  useEffect(() => {
    const sec = nightSecRef.current;
    const scene = nightSceneRef.current;
    if (!sec || !scene) return;

    const fliesEl = scene.querySelector<HTMLDivElement>(".ns-flies");
    if (fliesEl && !fliesEl.children.length) {
      for (let i = 0; i < 26; i++) {
        const f = document.createElement("i");
        f.style.cssText = `left:${Math.random() * 100}%;top:${20 + Math.random() * 75}%;--tx:${(Math.random() - 0.5) * 120}px;--ty:${(Math.random() - 0.5) * 90}px;--d:${4 + Math.random() * 5}s;--dl:${-Math.random() * 5}s`;
        fliesEl.appendChild(f);
      }
    }

    const animals = Array.from(scene.querySelectorAll<HTMLElement>(".ns-animal"));
    let tx = 0.62;
    let ty = 0.55;
    let x = tx;
    let y = ty;
    let last = 0;
    let running = false;
    let visible = false;
    let raf = 0;
    const t0 = performance.now();

    const setPos = (px: number, py: number) => {
      tx = px;
      ty = py;
      last = performance.now();
    };
    const onMove = (e: PointerEvent) => {
      const r = scene.getBoundingClientRect();
      setPos((e.clientX - r.left) / r.width, (e.clientY - r.top) / r.height);
    };
    const onDown = (e: PointerEvent) => {
      const r = scene.getBoundingClientRect();
      setPos((e.clientX - r.left) / r.width, (e.clientY - r.top) / r.height);
      setNightPing(false);
      requestAnimationFrame(() => setNightPing(true));
    };

    scene.addEventListener("pointermove", onMove);
    scene.addEventListener("pointerdown", onDown);

    const spottedSet = new Set<string>();
    const loop = (now: number) => {
      if (!visible) {
        running = false;
        return;
      }
      if (now - last > 2200) {
        const t = (now - t0) / 1000;
        tx = 0.5 + Math.sin(t * 0.45) * 0.38;
        ty = 0.55 + Math.sin(t * 0.8 + 1) * 0.25;
      }
      x += (tx - x) * 0.12;
      y += (ty - y) * 0.12;
      sec.style.setProperty("--x", `${(x * 100).toFixed(2)}%`);
      sec.style.setProperty("--y", `${(y * 100).toFixed(2)}%`);
      const r = scene.getBoundingClientRect();
      const px = x * r.width;
      const py = y * r.height;
      const rad =
        (parseFloat(getComputedStyle(sec).getPropertyValue("--r")) || 190) * 0.55;

      animals.forEach((a) => {
        const name = a.dataset.name;
        if (!name || spottedSet.has(name)) return;
        const b = a.getBoundingClientRect();
        const cx = b.left - r.left + b.width / 2;
        const cy = b.top - r.top + b.height / 2;
        if (Math.hypot(cx - px, cy - py) < rad + b.width * 0.25) {
          spottedSet.add(name);
          setNightFound(Array.from(spottedSet));
        }
      });
      raf = requestAnimationFrame(loop);
    };

    const obs = new IntersectionObserver(
      (es) => {
        visible = es[0].isIntersecting;
        if (visible && !running) {
          running = true;
          raf = requestAnimationFrame(loop);
        }
      },
      { threshold: 0.1 }
    );
    obs.observe(sec);

    return () => {
      obs.disconnect();
      scene.removeEventListener("pointermove", onMove);
      scene.removeEventListener("pointerdown", onDown);
      if (raf) cancelAnimationFrame(raf);
    };
  }, []);

  // Motion.dev scroll & reveal orchestrations
  useEffect(() => {
    const root = rootRef.current;
    if (!root) return;
    const reduce = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
    if (reduce) {
      setMotionEnabled(false);
      return;
    }

    const cleanups: (() => void)[] = [];
    const prog01 = (p: unknown) => {
      if (typeof p === "number") return p;
      const obj = p as { y?: { progress?: number } } | null;
      return obj?.y?.progress ?? 0;
    };

    try {
      // Scroll progress bar
      if (progRef.current) {
        const stopScroll = scroll((p) => {
          if (progRef.current) {
            progRef.current.style.transform = `scaleX(${prog01(p)})`;
          }
        });
        cleanups.push(stopScroll);
      }

      const D = 1.05;
      const isMobile = window.innerWidth <= 900;
      animate(
        root.querySelectorAll("#heroTitle .w"),
        isMobile
          ? { opacity: [0, 1], y: [24, 0] }
          : { opacity: [0, 1], y: [40, 0], filter: ["blur(12px)", "blur(0px)"] },
        { duration: isMobile ? 0.7 : 1, delay: stagger(0.07, { startDelay: 0.2 + D }), ease: EASE }
      );
      animate(
        root.querySelectorAll("[data-hero]"),
        { opacity: [0, 1], y: [24, 0] },
        { duration: 0.9, delay: stagger(0.15, { startDelay: 0.1 + D }), ease: EASE }
      );
      animate(
        root.querySelectorAll(".tile"),
        { opacity: [0, 1], scale: [0.3, 1] },
        {
          duration: 0.9,
          delay: stagger(0.08, { startDelay: 0.6 + D }),
          ease: [0.34, 1.56, 0.64, 1],
        }
      );
      animate(
        root.querySelectorAll(".nav-bar"),
        { opacity: [0, 1], y: [-30, 0] },
        { duration: 0.9, delay: D, ease: EASE }
      );

      // 3D curved perspective fan deck
      const arcWrap = arcRef.current;
      if (arcWrap) {
        const panels = Array.from(arcWrap.querySelectorAll<HTMLElement>(".arc-panel"));
        const mid = (panels.length - 1) / 2;
        let arcP = 0;
        let arcHoverX = 0;
        const renderArc = () => {
          const mobile = window.innerWidth <= 768;
          const flat = Math.max(0, Math.min(1, 1 - Math.abs(arcP - 0.5) * 1.45));
          panels.forEach((panel, k) => {
            const off = k - mid;
            const dir = k % 2 ? -1 : 1;
            const ry = mobile ? 0 : (off * -6.5 * (1 - flat * 0.55) + arcHoverX * 8).toFixed(2);
            const tz = mobile ? 0 : (-Math.abs(off) * 32 * (1 - flat * 0.5)).toFixed(1);
            const ty = ((arcP - 0.5) * dir * (mobile ? 18 : 34)).toFixed(2);
            const rot = mobile ? 0 : (off * 1.4 * (1 - flat)).toFixed(2);
            panel.style.transform = `translateY(${ty}px) translateZ(${tz}px) rotateY(${ry}deg) rotate(${rot}deg)`;
          });
        };
        panels.forEach((p, i) => {
          const d = Math.abs(i - mid);
          p.animate(
            [
              { transform: "translateY(80px) translateZ(-90px) scale(.86)", opacity: 0 },
              { transform: "translateY(0) translateZ(0) scale(1)", opacity: 1 },
            ],
            {
              duration: 1200,
              delay: 420 + D * 1000 + d * 120,
              easing: "cubic-bezier(.22,1,.36,1)",
              fill: "both",
            }
          );
        });
        const arcImgs = panels.map((p) => p.querySelector("img"));
        const stopArc = scroll(
          (p) => {
            arcP = prog01(p);
            renderArc();
            if (window.innerWidth > 768) {
              arcImgs.forEach((img, k) => {
                if (img) {
                  img.style.transform = `scale(1.12) translateY(${((arcP - 0.5) * (k % 2 ? 8 : -8)).toFixed(2)}%)`;
                }
              });
            }
          },
          { target: arcWrap, offset: ["start end", "end start"] }
        );
        cleanups.push(stopArc);

        const onArcMove = (e: PointerEvent) => {
          if (window.matchMedia("(pointer: coarse)").matches) return;
          const r = arcWrap.getBoundingClientRect();
          arcHoverX = ((e.clientX - r.left) / r.width - 0.5) * 2;
          renderArc();
        };
        const onArcLeave = () => {
          arcHoverX = 0;
          renderArc();
        };
        arcWrap.addEventListener("pointermove", onArcMove);
        arcWrap.addEventListener("pointerleave", onArcLeave);
        cleanups.push(() => {
          arcWrap.removeEventListener("pointermove", onArcMove);
          arcWrap.removeEventListener("pointerleave", onArcLeave);
        });
      }

      // Generic reveals
      const stopRev = inView(
        root.querySelectorAll("[data-reveal]"),
        (el) => {
          animate(el, { opacity: [0, 1], y: [28, 0] }, { duration: 0.7, ease: EASE });
        },
        { amount: 0.2 }
      );
      cleanups.push(stopRev);

      const stopStag = inView(
        root.querySelectorAll("[data-stagger]"),
        (el) => {
          animate(
            Array.from(el.children),
            { opacity: [0, 1], y: [24, 0] },
            { duration: 0.65, delay: stagger(0.08), ease: EASE }
          );
        },
        { amount: 0.15 }
      );
      cleanups.push(stopStag);

      // Clip reveal + parallax on story rows
      root.querySelectorAll<HTMLElement>("[data-clip]").forEach((fr) => {
        const img = fr.querySelector("img");
        fr.style.clipPath = "inset(0 100% 0 0 round 0px)";
        if (fr.parentElement) {
          const stopClip = inView(
            fr.parentElement,
            () => {
              const a = fr.animate(
                [
                  { clipPath: "inset(0 100% 0 0 round 0px)" },
                  { clipPath: "inset(0 0% 0 0 round 0px)" },
                ],
                { duration: 1300, easing: "cubic-bezier(.77,0,.18,1)", fill: "forwards" }
              );
              a.onfinish = () => {
                fr.style.clipPath = "";
                a.cancel();
              };
            },
            { amount: 0.3 }
          );
          cleanups.push(stopClip);
        }
        if (img) {
          const stopPar = scroll(
            (p) => {
              img.style.transform = `scale(1.15) translateY(${(prog01(p) - 0.5) * -12}%)`;
            },
            { target: fr, offset: ["start end", "end start"] }
          );
          cleanups.push(stopPar);
        }
      });

      // Stacking cards
      const stackCards = Array.from(root.querySelectorAll<HTMLElement>("#stack .row"));
      const covered = new Array(stackCards.length).fill(0);
      const applyStack = () => {
        if (window.innerWidth <= 900) {
          stackCards.forEach((card) => {
            card.style.transform = "";
          });
          return;
        }
        stackCards.forEach((card, i) => {
          let over = 0;
          for (let k = i + 1; k < stackCards.length; k++) over += covered[k];
          card.style.transform = `scale(${(1 - over * 0.03).toFixed(4)})`;
        });
      };
      window.addEventListener("resize", applyStack);
      cleanups.push(() => window.removeEventListener("resize", applyStack));
      stackCards.forEach((card, k) => {
        if (k === 0) return;
        const stopCard = scroll(
          (p) => {
            const nv = Math.min(1, prog01(p) / 0.85);
            if (Math.abs(nv - covered[k]) > 0.001) {
              covered[k] = nv;
              applyStack();
            }
          },
          { target: card, offset: ["start end", "start start"] }
        );
        cleanups.push(stopCard);
      });

      // Process line draw + steps pop
      const stepsEl = root.querySelector<HTMLElement>("#steps");
      const lineEl = root.querySelector<HTMLElement>("#stepsLine");
      const stepItems = root.querySelectorAll<HTMLElement>(".step");
      if (stepsEl && lineEl) {
        lineEl.style.transform = "scaleX(0)";
        stepItems.forEach((s) => {
          s.style.opacity = "0";
        });
        const stopSteps = inView(
          stepsEl,
          () => {
            animate(lineEl, { transform: ["scaleX(0)", "scaleX(1)"] }, { duration: 1.4, ease: EASE });
            animate(
              stepItems,
              { opacity: [0, 1], scale: [0.85, 1], y: [20, 0] },
              {
                duration: 0.8,
                delay: stagger(0.18, { startDelay: 0.2 }),
                ease: [0.34, 1.56, 0.64, 1],
              }
            );
          },
          { amount: 0.3 }
        );
        cleanups.push(stopSteps);
      }

      // Expedition compass scroll float
      const cw = root.querySelector<HTMLElement>(".compass-wrap");
      if (cw) {
        const stopCw = scroll(
          (p) => {
            cw.style.translate = `0 ${((prog01(p) - 0.5) * -28).toFixed(2)}px`;
          },
          { target: cw, offset: ["start end", "end start"] }
        );
        cleanups.push(stopCw);
      }

      // Footer giant word rise
      const fGiant = root.querySelector<HTMLElement>(".f-giant");
      if (fGiant) {
        const stopFg = inView(fGiant, () => {
          animate(fGiant, { opacity: [0, 1], y: [80, 0] }, { duration: 1.4, ease: EASE });
        });
        cleanups.push(stopFg);
      }
    } catch {
      setMotionEnabled(false);
    }

    return () => {
      cleanups.forEach((fn) => fn());
    };
  }, []);

  // Testimonials grouping for scrolling columns
  const testimonialColumns = useMemo(() => {
    const groups: typeof testimonials[] = Array.from({ length: rvColsCount }, () => []);
    testimonials.forEach((t, i) => {
      groups[i % rvColsCount].push(t);
    });
    return groups;
  }, [testimonials, rvColsCount]);

  const getInitials = (name: string) => {
    const parts = name
      .split("&")
      .map((x) => x.trim())
      .filter(Boolean);
    const chars =
      parts.length > 1
        ? parts.map((x) => x[0])
        : name
            .trim()
            .split(/\s+/)
            .map((w) => w[0]);
    return chars.slice(0, 2).join("").toUpperCase();
  };

  const currentMig = MIGRATION_MONTHS[migMonth];

  const handleNewsletterSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    const v = nlEmail.trim();
    if (!/^[^\s@]+@[^\s@]+\.[^\s@]{2,}$/.test(v)) {
      setNlMsg({
        text: v ? "That email doesn’t look quite right." : "Please enter your email.",
        kind: "err",
      });
      return;
    }
    setNlMsg({ text: "Subscribing…", kind: "" });
    setTimeout(() => {
      setNlMsg({
        text: "Welcome aboard — your first field notes arrive soon.",
        kind: "ok",
      });
      setNlEmail("");
      showToast("Subscribed to Field Notes");
    }, 500);
  };

  const applyMagEffect = (e: React.PointerEvent<HTMLElement>) => {
    if (!window.matchMedia("(hover: hover) and (pointer: fine)").matches) return;
    const b = e.currentTarget;
    const r = b.getBoundingClientRect();
    const x = e.clientX - r.left;
    const y = e.clientY - r.top;
    b.style.setProperty("--ox", `${x}px`);
    b.style.setProperty("--oy", `${y}px`);
    b.style.transform = `translate(${(x - r.width / 2) * 0.18}px, ${(y - r.height / 2) * 0.3}px)`;
  };
  const resetMagEffect = (e: React.PointerEvent<HTMLElement>) => {
    e.currentTarget.style.transform = "";
  };

  return (
    <div
      ref={rootRef}
      className="safari-root"
      data-motion={motionEnabled ? "on" : "off"}
    >
      <a href="#top" className="skip">
        Skip to content
      </a>

      {/* Fairmont Gold Aperture & Shutter Entrance */}
      {introVisible && (
        <div
          className={`intro${introOpening ? " open" : ""}`}
          aria-hidden="true"
          onClick={() => setIntroOpening(true)}
        >
          <div className="intro-half t" />
          <div className="intro-half b" />
          <div className="intro-iris" />
          <div className="intro-flare" />
          <div className="intro-seam" />
          <div className="intro-c">
            <img
              src="/safari/images/fairmont-logo-light.png"
              alt="Fairmont Club International"
              width={553}
              height={139}
            />
            <span>Exclusively Curated Safaris</span>
            <i />
          </div>
        </div>
      )}

      <div className="progress" ref={progRef} aria-hidden="true" />
      <div
        className={`nav-dim${megaOpen || drawerOpen ? " on" : ""}`}
        aria-hidden="true"
        onClick={closeAllMenus}
      />

      <SafariNavbar
        regions={regions}
        properties={properties}
        navHidden={navHidden}
        navScrolled={navScrolled}
        megaOpen={megaOpen}
        drawerOpen={drawerOpen}
        onOpenMega={() => {
          setNavHidden(false);
          setDrawerOpen(false);
          setMegaOpen(true);
        }}
        onCloseMega={() => setMegaOpen(false)}
        onToggleDrawer={() => {
          setNavHidden(false);
          setMegaOpen(false);
          setDrawerOpen((prev) => !prev);
        }}
        onCloseAll={closeAllMenus}
        onSelectProperty={(propId) => applyFilter("property", propId)}
        onSelectRegion={(regionId) => applyFilter("region", regionId)}
        onBrowseAll={() => applyFilter("all")}
        onScrollToSection={scrollToSection}
      />

      {/* 1. HERO */}
      <section className="hero" id="top" ref={heroRef} aria-labelledby="heroTitle">
        <canvas className="hero-spores" ref={heroSporesRef} aria-hidden="true" />

        <div className="deco frond" style={{ left: -70, top: 70, transform: "rotate(-25deg)", "--fd": "10s" } as React.CSSProperties} aria-hidden="true">
          <SafariFrondSvg />
        </div>
        <div className="deco frond" style={{ right: -70, top: 60, transform: "scaleX(-1) rotate(-25deg)", "--fd": "11s" } as React.CSSProperties} aria-hidden="true">
          <SafariFrondSvg />
        </div>

        <div className="tiles" aria-hidden="true">
          <div className="tile-wrap t1" data-depth="28">
            <div className="tile sage">
              <svg viewBox="0 0 24 24" fill="currentColor">
                <path d="M21 15.5v-2l-8-5V3.5a1.5 1.5 0 0 0-3 0V8.5l-8 5v2l8-2.5V18l-2 1.5V21l3.5-1 3.5 1v-1.5L13 18v-5z" />
              </svg>
            </div>
          </div>
          <div className="tile-wrap t2" data-depth="18">
            <div className="tile white">
              <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth={2}>
                <rect x="3" y="7" width="18" height="13" rx="3" />
                <path d="M8.5 7l1.5-3h4l1.5 3" />
                <circle cx="12" cy="13.5" r="3.5" />
              </svg>
            </div>
          </div>
          <div className="tile-wrap t3" data-depth="36">
            <div className="tile dark">
              <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth={2}>
                <path d="M3 18V9a2 2 0 0 1 2-2h14a2 2 0 0 1 2 2v9M3 14h18M3 18h18M7 11h3" />
              </svg>
            </div>
          </div>
          <div className="tile-wrap t4" data-depth="24">
            <div className="tile cal">31</div>
          </div>
          <div className="tile-wrap t5" data-depth="16">
            <div className="tile dark">
              <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth={2}>
                <circle cx="6.5" cy="15" r="3.5" />
                <circle cx="17.5" cy="15" r="3.5" />
                <path d="M10 15h4M5 11.5L7 5h3l1 6M19 11.5L17 5h-3l-1 6" />
              </svg>
            </div>
          </div>
          <div className="tile-wrap t6" data-depth="32">
            <div className="tile copper">
              <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth={2}>
                <rect x="4" y="7" width="16" height="13" rx="3" />
                <path d="M9 7V5a2 2 0 0 1 2-2h2a2 2 0 0 1 2 2v2M9 12h6" />
              </svg>
            </div>
          </div>
        </div>

        <div className="wrap" style={{ position: "relative", zIndex: 2 }}>
          <span className="pill-tag" data-hero>
            <i />
            Adventure begins with us
          </span>
          <h1 id="heroTitle">
            {HERO_WORDS.map((w, idx) => (
              <React.Fragment key={w}>
                <span className="w">{w}</span>
                {idx === 2 ? <br /> : " "}
              </React.Fragment>
            ))}
          </h1>
          <p className="hero-sub" data-hero>
            Wildlife safaris by Fairmont Club International: tiger trails in India, the Great Migration in Africa, and handpicked jungle lodges with expert naturalists.
          </p>
        </div>

        <div className="arc" ref={arcRef} aria-label="Lodge gallery">
          <div className="arc-row">
            {ARC_GALLERY.map((item) => (
              <div className="arc-panel" key={item.src}>
                <div className="frame">
                  <img src={item.src} alt={item.alt} />
                </div>
              </div>
            ))}
          </div>
        </div>

        <a
          href="#features"
          className="scroll-cue"
          onClick={(e) => {
            e.preventDefault();
            scrollToSection("#features");
          }}
        >
          ( SCROLL ){" "}
          <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth={2}>
            <path d="M12 5v14M6 13l6 6 6-6" />
          </svg>
        </a>
      </section>

      {/* 2. CORE FEATURES */}
      <section className="has-deco tex-leaves sec features" id="features" ref={featSecRef} aria-labelledby="featTitle">
        <div className="deco frond" style={{ left: -80, bottom: -40, transform: "rotate(-8deg)", "--fd": "9s" } as React.CSSProperties} aria-hidden="true">
          <SafariFrondSvg />
        </div>
        <div className="deco trail" style={{ right: -40, bottom: -40, transform: "rotate(-8deg)" }} aria-hidden="true">
          <SafariTrailSvg />
        </div>

        <div className="wrap">
          <div className="kicker" data-reveal>
            <svg viewBox="0 0 24 24" fill="none" stroke="currentColor">
              <rect x="5" y="7" width="14" height="13" rx="2" />
              <path d="M9 7V5a3 3 0 0 1 6 0v2" />
            </svg>
            <span className="eyebrow">Our core features</span>
            <h2 className="h2" id="featTitle">
              We’re Always Special
            </h2>
          </div>

          <div className="feat-grid" ref={featGridRef}>
            <svg className="feat-beams" aria-hidden="true">
              <path className="beam-bg" ref={beamBgRef} d="" />
              <path className="beam-pulse" ref={beamPulseRef} d="" />
            </svg>

            <div className="feat-col" data-stagger>
              {SAFARI_FEATURES.slice(0, 3).map((feat, idx) => (
                <article
                  key={feat.title}
                  className={`feat${activeFeat === idx ? " on" : ""}`}
                  tabIndex={0}
                  onMouseEnter={() => selectFeature(idx, true)}
                  onFocus={() => selectFeature(idx, true)}
                  onClick={() => selectFeature(idx, true)}
                  onPointerMove={(e) => {
                    const r = e.currentTarget.getBoundingClientRect();
                    e.currentTarget.style.setProperty("--mx", `${e.clientX - r.left}px`);
                    e.currentTarget.style.setProperty("--my", `${e.clientY - r.top}px`);
                  }}
                >
                  <div className="fi">
                    {idx === 0 && (
                      <svg viewBox="0 0 32 32" fill="none" stroke="currentColor">
                        <path d="M4 12a17 17 0 0 1 24 0M8 16.5a11 11 0 0 1 16 0M12 21a5 5 0 0 1 8 0" />
                        <circle cx="16" cy="25" r="1.4" />
                      </svg>
                    )}
                    {idx === 1 && (
                      <svg viewBox="0 0 32 32" fill="none" stroke="currentColor">
                        <path d="M3 21h26v-5l-4-1.5-3-5H10L8 14.5 3 16z" />
                        <circle cx="9" cy="22" r="3" />
                        <circle cx="23" cy="22" r="3" />
                      </svg>
                    )}
                    {idx === 2 && (
                      <svg viewBox="0 0 32 32" fill="none" stroke="currentColor">
                        <path d="M16 4v6M12 6l4 4 4-4" />
                        <path d="M5 18c0-4 5-7 11-7s11 3 11 7" />
                        <path d="M3 18h26M7 18v8h18v-8" />
                      </svg>
                    )}
                  </div>
                  <h3>{feat.title}</h3>
                  <p>{feat.description}</p>
                </article>
              ))}
            </div>

            <div className="compass-wrap" data-reveal>
              <div className={`compass-stage${compassWarp ? " warp" : ""}`} ref={compassStageRef}>
                <div className="gyro-ring r1" aria-hidden="true">
                  <span />
                </div>
                <div className="gyro-ring r2" aria-hidden="true">
                  <span />
                </div>
                <div className="gyro-ring r3" aria-hidden="true">
                  <span />
                </div>
                <div key={`wave-${featPulseKey}`} className={`compass-wave${featPulseKey > 0 ? " pulse-go" : ""}`} aria-hidden="true" />
                <div className="compass-ring outer" aria-hidden="true">
                  <svg viewBox="0 0 360 360" fill="none">
                    <circle cx="180" cy="180" r="172" stroke="currentColor" strokeOpacity=".24" strokeWidth="1" />
                    <circle cx="180" cy="180" r="154" stroke="currentColor" strokeOpacity=".42" strokeWidth="1.2" strokeDasharray="3 9" />
                    <text x="180" y="18" textAnchor="middle">N</text>
                    <text x="345" y="184" textAnchor="middle">E</text>
                    <text x="180" y="352" textAnchor="middle">S</text>
                    <text x="15" y="184" textAnchor="middle">W</text>
                  </svg>
                </div>
                <div
                  className="compass-ring inner"
                  style={{ "--deg": `${SAFARI_FEATURES[activeFeat].deg}deg` } as React.CSSProperties}
                  aria-hidden="true"
                >
                  <svg viewBox="0 0 360 360" fill="none">
                    <circle cx="180" cy="180" r="138" stroke="currentColor" strokeOpacity=".28" strokeWidth="1.2" />
                    <circle cx="180" cy="42" r="5" fill="#A8714F" />
                    <path d="M180 24 L185 42 L175 42 Z" fill="#A8714F" />
                  </svg>
                </div>
                <div className="compass-lens">
                  {SAFARI_FEATURES.map((feat, idx) => (
                    <img
                      key={feat.lensImage}
                      src={feat.lensImage}
                      className={activeFeat === idx ? "on" : ""}
                      alt={feat.lensAlt}
                    />
                  ))}
                  <div key={`sheen-${featPulseKey}`} className={`compass-sheen${featPulseKey > 0 ? " go" : ""}`} aria-hidden="true" />
                  <div className="compass-vignette" aria-hidden="true" />
                </div>
                <div className="compass-badge" aria-live="polite">
                  <i />
                  <span>{SAFARI_FEATURES[activeFeat].coordLabel}</span>
                </div>
              </div>
            </div>

            <div className="feat-col" data-stagger>
              {SAFARI_FEATURES.slice(3, 6).map((feat, offset) => {
                const idx = offset + 3;
                return (
                  <article
                    key={feat.title}
                    className={`feat${activeFeat === idx ? " on" : ""}`}
                    tabIndex={0}
                    onMouseEnter={() => selectFeature(idx, true)}
                    onFocus={() => selectFeature(idx, true)}
                    onClick={() => selectFeature(idx, true)}
                    onPointerMove={(e) => {
                      const r = e.currentTarget.getBoundingClientRect();
                      e.currentTarget.style.setProperty("--mx", `${e.clientX - r.left}px`);
                      e.currentTarget.style.setProperty("--my", `${e.clientY - r.top}px`);
                    }}
                  >
                    <div className="fi">
                      {idx === 3 && (
                        <svg viewBox="0 0 32 32" fill="none" stroke="currentColor">
                          <path d="M6 20h20a10 10 0 0 1-20 0z" />
                          <path d="M16 10v4M11 12l1.5 2M21 12l-1.5 2M3 26h26" />
                        </svg>
                      )}
                      {idx === 4 && (
                        <svg viewBox="0 0 32 32" fill="none" stroke="currentColor">
                          <path d="M16 3l2 5 5 .5-4 3.5 1.2 5L16 14.5 11.8 17l1.2-5-4-3.5 5-.5z" />
                          <path d="M4 28l7-7M28 28l-7-7M16 22v6" />
                        </svg>
                      )}
                      {idx === 5 && (
                        <svg viewBox="0 0 32 32" fill="none" stroke="currentColor">
                          <path d="M3 27h26M16 5L4 27M16 5l12 22M16 5v22M12 27l4-8 4 8" />
                        </svg>
                      )}
                    </div>
                    <h3>{feat.title}</h3>
                    <p>{feat.description}</p>
                  </article>
                );
              })}
            </div>
          </div>
        </div>
      </section>

      {/* 3. MEET THE RESIDENTS */}
      <section className="has-deco tex-leaves sec icons" id="wildlife" aria-labelledby="wildTitle">
        <div className="wrap">
          <div className="kicker" data-reveal>
            <svg viewBox="0 0 24 24" fill="none" stroke="currentColor">
              <path d="M8 6c-1.5 0-2.5 1.3-2.5 3S6.5 12 8 12s2.5-1.3 2.5-3S9.5 6 8 6zM16 6c-1.5 0-2.5 1.3-2.5 3s1 3 2.5 3 2.5-1.3 2.5-3S17.5 6 16 6zM4 13c-1.2 0-2 1-2 2.3S2.8 18 4 18s2-1.2 2-2.5S5.2 13 4 13zM20 13c-1.2 0-2 1-2 2.3s.8 2.7 2 2.7 2-1.2 2-2.5-.8-2.5-2-2.5zM12 13c-3 0-5 3.5-5 5.5 0 1.5 1.2 2 2.5 2 1 0 1.6-.6 2.5-.6s1.5.6 2.5.6c1.3 0 2.5-.5 2.5-2 0-2-2-5.5-5-5.5z" />
            </svg>
            <span className="eyebrow">Icons of the wild</span>
            <h2 className="h2" id="wildTitle">
              Meet the Residents
            </h2>
          </div>
          <p className="ic-sub" data-reveal>
            Hover or tap to meet the animals that make every game drive unforgettable.
          </p>

          <div className="ic-row" data-stagger>
            {RESIDENTS.map((res, idx) => {
              const isOn = activeResident === idx;
              return (
                <article
                  key={res.num}
                  className={`ic-panel${isOn ? " on" : ""}`}
                  tabIndex={0}
                  onClick={(e) => {
                    if (!(e.target as HTMLElement).closest(".ic-cta")) {
                      setActiveResident(idx);
                    }
                  }}
                  onFocus={() => setActiveResident(idx)}
                  onPointerEnter={(e) => {
                    if (e.pointerType === "mouse" && window.innerWidth > 900) {
                      setActiveResident(idx);
                    }
                  }}
                  onKeyDown={(e) => {
                    if (e.key === "Enter" || e.key === " ") {
                      e.preventDefault();
                      setActiveResident(idx);
                    }
                    if (e.key === "ArrowRight" || e.key === "ArrowDown") {
                      e.preventDefault();
                      const next = (idx + 1) % RESIDENTS.length;
                      setActiveResident(next);
                      const panels = e.currentTarget.parentElement?.querySelectorAll<HTMLElement>(".ic-panel");
                      panels?.[next]?.focus();
                    }
                    if (e.key === "ArrowLeft" || e.key === "ArrowUp") {
                      e.preventDefault();
                      const prev = (idx - 1 + RESIDENTS.length) % RESIDENTS.length;
                      setActiveResident(prev);
                      const panels = e.currentTarget.parentElement?.querySelectorAll<HTMLElement>(".ic-panel");
                      panels?.[prev]?.focus();
                    }
                  }}
                >
                  <div className="frame">
                    <img src={res.image} alt={res.alt} loading="lazy" />
                  </div>
                  <span className="ic-num">{res.num}</span>
                  <span className="ic-vert" aria-hidden="true">
                    {res.name}
                  </span>
                  <div className="ic-body">
                    <span className="ic-latin">{res.latin}</span>
                    <h3>{res.name}</h3>
                    <p>{res.description}</p>
                    <div className="ic-meta">
                      <span>
                        <b>Best seen</b>
                        {res.bestSeen}
                      </span>
                      <span>
                        <b>IUCN status</b>
                        {res.iucn}
                      </span>
                    </div>
                    <button
                      type="button"
                      className="ic-cta"
                      onClick={() => {
                        if (res.filterProp) applyFilter("property", res.filterProp);
                        else if (res.filterRegion) applyFilter("region", res.filterRegion);
                      }}
                    >
                      Find stays nearby{" "}
                      <span>
                        <ChevronRightIcon />
                      </span>
                    </button>
                  </div>
                </article>
              );
            })}
          </div>
        </div>
      </section>

      {/* 4. SIGNATURE JOURNEYS */}
      <section className="has-deco tex-topo sec rows" id="stories" aria-labelledby="storyTitle">
        <div className="deco frond" style={{ right: -90, top: 40, transform: "scaleX(-1) rotate(-20deg)", "--fd": "10s" } as React.CSSProperties} aria-hidden="true">
          <SafariFrondSvg />
        </div>

        <div className="wrap">
          <div className="kicker" data-reveal>
            <svg viewBox="0 0 24 24" fill="none" stroke="currentColor">
              <path d="M2 15h20v-3.5l-2.5-1-2-3.5H7.5L6 10.5l-4 1z" />
              <circle cx="7" cy="16" r="2" />
              <circle cx="17" cy="16" r="2" />
            </svg>
            <span className="eyebrow">Signature journeys</span>
            <h2 className="h2" id="storyTitle">
              Stories Waiting to Be Lived
            </h2>
          </div>

          <div className="stack" id="stack">
            {STORY_ROWS.map((row, idx) => (
              <article key={row.num} className="row" style={{ "--i": idx } as React.CSSProperties}>
                <div className="shade" aria-hidden="true" />
                <div className="frame" data-clip>
                  <img src={row.image} alt={row.alt} loading="lazy" />
                </div>
                <div data-stagger>
                  <span className="row-num">{row.num}</span>
                  {idx === 0 && (
                    <svg className="row-ic" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth={1.3}>
                      <rect x="5" y="7" width="14" height="13" rx="2" />
                      <path d="M9 7V5a3 3 0 0 1 6 0v2" />
                    </svg>
                  )}
                  {idx === 1 && (
                    <svg className="row-ic" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth={1.3}>
                      <path d="M4 20l6-9 4 5 2-3 4 7z" />
                      <circle cx="16" cy="6" r="2" />
                    </svg>
                  )}
                  {idx === 2 && (
                    <svg className="row-ic" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth={1.3}>
                      <path d="M2 15h20v-3.5l-2.5-1-2-3.5H7.5L6 10.5l-4 1z" />
                      <circle cx="7" cy="16" r="2" />
                      <circle cx="17" cy="16" r="2" />
                    </svg>
                  )}
                  <span className="eyebrow">{row.eyebrow}</span>
                  <h3>{row.title}</h3>
                  <p>{row.description}</p>
                  <a
                    href="#rooms"
                    className="btn btn--sm mag"
                    onPointerMove={applyMagEffect}
                    onPointerLeave={resetMagEffect}
                    onClick={(e) => {
                      e.preventDefault();
                      scrollToSection("#rooms");
                    }}
                  >
                    Discover Trip{" "}
                    <span className="bi">
                      <ChevronRightIcon />
                    </span>
                  </a>
                </div>
              </article>
            ))}
          </div>
          <div className="stack-end" aria-hidden="true" />
        </div>
      </section>

      {/* 5. A DAY IN THE WILD */}
      <section className="day" id="day" ref={daySecRef} aria-labelledby="dayTitle">
        <div className={`day-stage${dayLight ? " light" : ""}`}>
          <div className="day-sky" ref={daySkyRef} />
          <div className="day-stars" ref={dayStarsRef} aria-hidden="true" />
          <div className="day-sun" ref={daySunRef} aria-hidden="true" />
          <div className="day-moon" ref={dayMoonRef} aria-hidden="true" />
          <div className="day-land" ref={dayLandRef} aria-hidden="true">
            <DayLandSvg />
          </div>

          <div className="day-ui wrap">
            <div className="day-head">
              <span className="eyebrow">A day in the wild</span>
              <h2 className="h2" id="dayTitle">
                From First Light to Starlight
              </h2>
            </div>

            <div className="day-cards">
              {DAY_STAGES.map((stage, idx) => (
                <article key={stage.time} className={`day-card${activeDayIdx === idx ? " on" : ""}`}>
                  <span className="day-time">{stage.time}</span>
                  <h3>{stage.title}</h3>
                  <p>{stage.text}</p>
                </article>
              ))}
            </div>

            <ol className="day-nav" aria-label="Times of day">
              {DAY_STAGES.map((stage, idx) => (
                <li key={stage.label}>
                  <button
                    type="button"
                    aria-current={activeDayIdx === idx}
                    onClick={() => {
                      const sec = daySecRef.current;
                      if (!sec) return;
                      const y =
                        sec.getBoundingClientRect().top +
                        window.scrollY +
                        (sec.offsetHeight - window.innerHeight) * (idx / 4) +
                        2;
                      const reduce = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
                      if (lenisRef.current) lenisRef.current.scrollTo(y);
                      else window.scrollTo({ top: y, behavior: reduce ? "auto" : "smooth" });
                    }}
                  >
                    <span>{stage.label}</span>
                    <b>{stage.time}</b>
                  </button>
                </li>
              ))}
            </ol>
          </div>
        </div>
      </section>

      {/* 6. EXPLORE BEST ACCOMMODATIONS */}
      <section className="has-deco tex-leaves acc" id="rooms" aria-labelledby="accTitle">
        <div className="deco frond" style={{ left: -90, top: 30, transform: "rotate(-30deg)", "--fd": "12s" } as React.CSSProperties} aria-hidden="true">
          <SafariFrondSvg />
        </div>

        <div className="wrap">
          <div className="kicker" data-reveal>
            <svg viewBox="0 0 24 24" fill="none" stroke="currentColor">
              <path d="M4 20L20 4M8 4l12 12M4 8l4-4M16 20l4-4" />
            </svg>
            <span className="eyebrow">{accHeaderMeta.eyebrow}</span>
            <h2 className="h2" id="accTitle">
              Explore Best Accommodations
            </h2>
            <p className="acc-sub" aria-live="polite">
              {accHeaderMeta.sub}
            </p>
          </div>

          <div className="acc-filters" role="toolbar" aria-label="Filter accommodations">
            <button
              type="button"
              className="chip"
              aria-pressed={filterState.type === "all"}
              onClick={() => applyFilter("all", null, false)}
            >
              All properties
            </button>
            {regions.map((r) => (
              <button
                key={r.id}
                type="button"
                className="chip"
                aria-pressed={filterState.type === "region" && filterState.id === r.id}
                onClick={() => applyFilter("region", r.id, false)}
              >
                {r.name}
              </button>
            ))}
            {accHeaderMeta.chipProp && (
              <button
                type="button"
                className="chip prop-chip"
                aria-label={`Clear ${accHeaderMeta.chipProp.name} filter`}
                onClick={() => applyFilter("all", null, false)}
              >
                {accHeaderMeta.chipProp.name} <i aria-hidden="true">×</i>
              </button>
            )}
          </div>
        </div>

        <ul
          className="acc-track"
          ref={accTrackRef}
          tabIndex={0}
          aria-label="Safari accommodations"
          onKeyDown={(e) => {
            if (e.key === "ArrowRight" || e.key === "ArrowLeft") {
              e.preventDefault();
              accTrackRef.current?.scrollBy({
                left: (e.key === "ArrowRight" ? 1 : -1) * 340,
                behavior: "smooth",
              });
            }
          }}
        >
          {displayedStays.map(({ acc, prop }) => (
            <li key={acc.id} className="room">
              <div className="room-in">
                <div className="frame">
                  <img
                    src={acc.images[0]}
                    alt={`${acc.name} at ${prop.name}`}
                    loading="lazy"
                    draggable={false}
                  />
                </div>
                <div className="room-body">
                  <span className="room-loc">
                    <PinIcon />
                    {prop.location}, {prop.country}
                  </span>
                  <h3>{acc.name}</h3>
                  <small style={{ display: "block", fontSize: "12.5px" }}>{prop.name}</small>
                  <button
                    type="button"
                    className="view-btn"
                    onClick={() => {
                      if (!trackMovedRef.current) setSelectedStay({ acc, prop });
                    }}
                  >
                    View Detail{" "}
                    <span>
                      <ArrowRightIcon />
                    </span>
                  </button>
                </div>
              </div>
            </li>
          ))}
        </ul>

        {displayedStays.length === 0 && <p className="acc-empty">No stays match that filter.</p>}

        <div
          className="acc-rail"
          ref={accRailRef}
          role="slider"
          tabIndex={0}
          aria-label="Scroll accommodations"
          aria-valuemin={0}
          aria-valuemax={100}
          aria-valuenow={0}
          onKeyDown={(e) => {
            if (e.key === "ArrowRight") accTrackRef.current?.scrollBy({ left: 340, behavior: "smooth" });
            if (e.key === "ArrowLeft") accTrackRef.current?.scrollBy({ left: -340, behavior: "smooth" });
          }}
        >
          <div className="acc-fill" ref={accFillRef} />
          <div className="acc-knob" ref={accKnobRef}>
            <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth={1.6}>
              <path d="M8 8l-4 4 4 4M16 8l4 4-4 4" />
            </svg>
          </div>
        </div>
        <div className="drag-cursor" ref={dragCursorRef} aria-hidden="true">
          <span>DRAG</span>
        </div>
      </section>

      {/* DESTINATION MARQUEE */}
      <div className="marquee" aria-hidden="true">
        <div className="mq-in">
          {[0, 1].map((dup) =>
            MARQUEE_PLACES.map((place) => (
              <span key={`${dup}-${place}`}>
                {place}
                <i />
              </span>
            ))
          )}
        </div>
      </div>

      {/* 7. FOLLOW THE GREAT MIGRATION */}
      <section
        className={`sec mig has-deco tex-topo${migPaused ? " paused" : ""}`}
        id="migration"
        ref={migSecRef}
        aria-labelledby="mgTitle"
      >
        <div className="wrap">
          <div className="kicker" data-reveal>
            <svg viewBox="0 0 24 24" fill="none" stroke="currentColor">
              <circle cx="12" cy="12" r="9" />
              <path d="M15.5 8.5l-2 5-5 2 2-5z" />
            </svg>
            <span className="eyebrow">Nature’s greatest show</span>
            <h2 className="h2" id="mgTitle">
              Follow the Great Migration
            </h2>
          </div>
          <p className="mg-sub" data-reveal>
            Over a million wildebeest, with zebra and gazelle, follow the rains in a year-long loop through the Serengeti and Masai Mara. Pick a month to see where the herds are.
          </p>

          <div className="mg-grid">
            <div className="mg-mapbox" ref={migMapBoxRef} data-reveal>
              <div className="mg-canvas-wrap">
                <svg
                  viewBox="0 0 600 470"
                  className="mg-map"
                  role="img"
                  aria-label="Map of the Great Migration loop through the Serengeti and Masai Mara"
                  xmlns="http://www.w3.org/2000/svg"
                >
                  <defs>
                    <radialGradient id="mgLand" cx="50%" cy="55%" r="60%">
                      <stop offset="0" stopColor="#efe3cf" />
                      <stop offset="1" stopColor="#e6d6bc" />
                    </radialGradient>
                    <linearGradient id="mgRadarGrad" x1="0" y1="0" x2="1" y2="0">
                      <stop offset="0" stopColor="#C79A73" stopOpacity=".42" />
                      <stop offset="1" stopColor="#C79A73" stopOpacity="0" />
                    </linearGradient>
                  </defs>
                  <path d="M0 120Q40 90 60 160T30 330Q10 380 0 400Z" fill="#cfdde0" opacity=".9" />
                  <text x="14" y="250" className="mg-lbl water">
                    L. Victoria
                  </text>
                  <path d="M120 40Q300 10 470 60Q560 110 540 260Q520 420 380 450Q220 470 140 380Q80 300 100 160Q105 80 120 40Z" fill="url(#mgLand)" />
                  <path d="M300 70Q370 60 430 95Q440 120 420 140Q360 150 300 135Q270 110 300 70Z" fill="#d9c4a2" opacity=".75" />
                  <path d="M200 160Q300 150 400 170Q470 220 460 320Q430 410 340 420Q260 410 220 340Q160 260 200 160Z" fill="#d9c4a2" opacity=".55" />
                  <circle cx="455" cy="400" r="24" fill="#cbb48f" opacity=".7" />
                  <path d="M110 142Q300 128 560 150" fill="none" stroke="#8b7a64" strokeWidth="1.2" strokeDasharray="6 5" />
                  <text x="470" y="132" className="mg-lbl ctry">
                    KENYA
                  </text>
                  <text x="470" y="170" className="mg-lbl ctry">
                    TANZANIA
                  </text>
                  <path d="M230 70Q280 90 320 120T420 150" fill="none" stroke="#88a7b3" strokeWidth="3" strokeLinecap="round" />
                  <path d="M140 250Q200 236 250 240T310 232" fill="none" stroke="#88a7b3" strokeWidth="2.5" strokeLinecap="round" />
                  <path
                    ref={migPathRef}
                    d="M360 405C330 380 315 350 300 322C270 300 215 285 172 258C150 230 190 190 238 166C270 140 300 120 322 108C360 96 405 112 422 148C440 190 446 232 432 268C420 315 395 360 360 405Z"
                    fill="none"
                    stroke="#C79A73"
                    strokeOpacity=".45"
                    strokeWidth="2"
                    strokeDasharray="3 7"
                    strokeLinecap="round"
                  />
                  <path
                    ref={migPathDrawRef}
                    d="M360 405C330 380 315 350 300 322C270 300 215 285 172 258C150 230 190 190 238 166C270 140 300 120 322 108C360 96 405 112 422 148C440 190 446 232 432 268C420 315 395 360 360 405Z"
                    fill="none"
                    stroke="#A8714F"
                    strokeWidth="3.2"
                    strokeLinecap="round"
                    className="mg-route-draw"
                  />
                  <g className="mg-stops">
                    <g><circle cx="360" cy="398" r="5" /><text x="372" y="420" className="mg-lbl">Ndutu &amp; south</text></g>
                    <g><circle cx="300" cy="300" r="5" /><text x="312" y="304" className="mg-lbl">Central Serengeti</text></g>
                    <g><circle cx="175" cy="255" r="5" /><text x="112" y="282" className="mg-lbl">Western Corridor</text></g>
                    <g><circle cx="330" cy="110" r="5" /><text x="262" y="78" className="mg-lbl">Masai Mara</text></g>
                    <g><circle cx="430" cy="262" r="5" /><text x="442" y="266" className="mg-lbl">Eastern Serengeti</text></g>
                    <g><circle cx="455" cy="400" r="3" /><text x="470" y="404" className="mg-lbl">Ngorongoro</text></g>
                  </g>
                  <g className="mg-swarm" aria-hidden="true">
                    <circle ref={migSwarm1Ref} r="4.5" fill="#C79A73" opacity=".75" />
                    <circle ref={migSwarm2Ref} r="3.5" fill="#A8714F" opacity=".5" />
                  </g>
                  <g ref={migHerdRef} className="mg-herd">
                    <path className="mg-radar" d="M0,0 L64,-28 A70,70 0 0,1 64,28 Z" fill="url(#mgRadarGrad)" />
                    <circle r="24" className="pulse" />
                    <circle r="17" className="pulse d2" />
                    <circle r="13" fill="#2F2219" stroke="#C79A73" strokeWidth="2" />
                    <circle r="4.5" fill="#fff" />
                  </g>
                </svg>
                <canvas className="mg-particles" ref={migParticlesRef} aria-hidden="true" />
              </div>
            </div>

            <div key={migSwapKey} className="mg-panel swap" aria-live="polite">
              <div className="mg-topmeta">
                <span className="mg-month">{currentMig.full}</span>
                <span className="mg-season">{currentMig.season}</span>
              </div>
              <span className="mg-where">{currentMig.where}</span>
              <h3>{currentMig.head}</h3>
              <p>{currentMig.text}</p>
              <button
                type="button"
                className="ic-cta dark"
                onClick={() => applyFilter("property", currentMig.prop)}
              >
                Stay nearby{" "}
                <span>
                  <ChevronRightIcon />
                </span>
              </button>
              <small className="mg-note">Timings shift a little each year with the rains.</small>
            </div>
          </div>

          <div className="mg-months" role="tablist" aria-label="Months">
            {MIGRATION_MONTHS.map((m, idx) => (
              <button
                key={m.short}
                type="button"
                role="tab"
                aria-selected={migMonth === idx}
                onClick={() => {
                  migUserHoldRef.current = Date.now() + 9000;
                  setMigPaused(true);
                  setMigMonth(idx);
                  setTimeout(() => setMigPaused(false), 9000);
                }}
              >
                {m.short}
                <i />
              </button>
            ))}
          </div>
        </div>
        <div className="deco mg-dust" aria-hidden="true">
          {Array.from({ length: 18 }, (_, i) => {
            const sz = 2 + (i % 4) * 1.4;
            return (
              <i
                key={i}
                style={
                  {
                    left: `${(4 + i * 5.4) % 96}%`,
                    width: `${sz}px`,
                    height: `${sz}px`,
                    "--dx": `${(i % 2 ? 1 : -1) * (16 + (i % 5) * 9)}px`,
                    "--dur": `${7 + (i % 5) * 1.6}s`,
                    "--dl": `${-(i * 0.85)}s`,
                  } as React.CSSProperties
                }
              />
            );
          })}
        </div>
      </section>

      {/* 8. OUR BOOKING PROCESS */}
      <section className="has-deco tex-topo sec process" id="process" aria-labelledby="procTitle">
        <div className="deco trail" style={{ left: "4%", top: 24, transform: "rotate(3deg)" }} aria-hidden="true">
          <SafariTrailSvg />
        </div>
        <div className="wrap">
          <div className="kicker" data-reveal>
            <svg viewBox="0 0 24 24" fill="none" stroke="currentColor">
              <circle cx="6.5" cy="15" r="3.5" />
              <circle cx="17.5" cy="15" r="3.5" />
              <path d="M10 15h4M5 11.5L7 5h3l1 6M19 11.5L17 5h-3l-1 6" />
            </svg>
            <span className="eyebrow">How we work</span>
            <h2 className="h2" id="procTitle">
              Our Booking Process
            </h2>
          </div>

          <div className="steps" id="steps">
            <div className="steps-line" id="stepsLine" aria-hidden="true" />
            {BOOKING_STEPS.map((st, idx) => (
              <div key={st.no} className="step">
                <span className="step-no">{st.no}</span>
                <div className="si">
                  {idx === 0 && (
                    <svg viewBox="0 0 32 32" fill="none" stroke="currentColor">
                      <path d="M4 8l8-3 8 3 8-3v19l-8 3-8-3-8 3z" />
                      <path d="M12 5v19M20 8v19" />
                    </svg>
                  )}
                  {idx === 1 && (
                    <svg viewBox="0 0 32 32" fill="none" stroke="currentColor">
                      <rect x="7" y="10" width="18" height="17" rx="3" />
                      <path d="M12 10V7a4 4 0 0 1 8 0v3M7 17h18" />
                    </svg>
                  )}
                  {idx === 2 && (
                    <svg viewBox="0 0 32 32" fill="none" stroke="currentColor">
                      <circle cx="16" cy="16" r="12" />
                      <path d="M20.5 11.5l-2.5 6.5-6.5 2.5 2.5-6.5z" />
                    </svg>
                  )}
                  {idx === 3 && (
                    <svg viewBox="0 0 32 32" fill="none" stroke="currentColor">
                      <path d="M19 5c5 0 8 3 8 8l-9 9-5-5zM13 17l-6 1-3 4 6 1M15 19l-1 6 4 3 1-6" />
                      <circle cx="20.5" cy="11.5" r="2" />
                    </svg>
                  )}
                </div>
                <h3>{st.title}</h3>
                <p>{st.description}</p>
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* 9. NIGHT SAFARI */}
      <section className={`night${nightPing ? " ping" : ""}`} id="night" ref={nightSecRef} aria-labelledby="nsTitle">
        <div className="ns-scene" ref={nightSceneRef}>
          <div className="ns-dark" aria-hidden="true">
            <NightSceneSvg />
          </div>
          <div className="ns-eyes" aria-hidden="true">
            {NIGHT_EYES.map(([x, y], i) => {
              const s = 3 + (i % 3) * 1.5;
              return (
                <span
                  key={i}
                  style={
                    {
                      left: `${x}%`,
                      top: `${y}%`,
                      "--s": `${s}px`,
                      "--g": `${s * 1.4}px`,
                      "--d": `${3 + (i % 5)}s`,
                      "--dl": `${-i * 0.7}s`,
                    } as React.CSSProperties
                  }
                />
              );
            })}
          </div>
          <div className="ns-lit">
            <NightSceneSvg lit />
            {NIGHT_ANIMALS.map((a) => {
              const found = nightFound.includes(a.name);
              return (
                <figure
                  key={a.name}
                  className={`ns-animal${found ? " found" : ""}`}
                  data-name={a.name}
                  style={{ left: a.left, top: a.top, "--w": a.w } as React.CSSProperties}
                >
                  <img src={a.image} alt={a.name} />
                  <figcaption>{a.name}</figcaption>
                </figure>
              );
            })}
          </div>
          <div className="ns-flies" aria-hidden="true" />
          <div className="ns-torch" aria-hidden="true" />
          <div className="ns-reticle" aria-hidden="true">
            <i />
            <b />
          </div>
        </div>

        <div className="ns-panel">
          <span className="eyebrow">After dark</span>
          <h2 className="h2" id="nsTitle">
            Night Safari
          </h2>
          <p>
            The bush comes alive when the sun goes down. Move your torch through the darkness and see who’s watching you.
          </p>
          <div className={`ns-found${nightFound.length === NIGHT_ANIMALS.length ? " done" : ""}`} aria-live="polite">
            <span className="ns-count">
              {nightFound.length === NIGHT_ANIMALS.length ? (
                <>
                  You spotted them all — <b>bravo!</b>
                </>
              ) : (
                <>
                  <b>{nightFound.length}</b> / 6 spotted
                </>
              )}
            </span>
            <ul>
              {NIGHT_ANIMALS.map((a) => (
                <li key={a.name} className={nightFound.includes(a.name) ? "on" : ""}>
                  {a.name}
                </li>
              ))}
            </ul>
          </div>
          <button
            type="button"
            className="ic-cta"
            onClick={() => applyFilter("property", "olare-treehouse-lodge")}
          >
            Book a night drive{" "}
            <span>
              <ChevronRightIcon />
            </span>
          </button>
        </div>
      </section>

      {/* 10. GUEST FEEDBACK */}
      <section className="has-deco tex-leaves sec reviews" id="reviews" aria-labelledby="rvTitle">
        <div className="deco frond" style={{ right: -80, bottom: -30, transform: "scaleX(-1) rotate(-6deg)", "--fd": "10s" } as React.CSSProperties} aria-hidden="true">
          <SafariFrondSvg />
        </div>
        <div className="deco frond" style={{ left: -100, top: 20, transform: "rotate(-35deg)", "--fd": "12s" } as React.CSSProperties} aria-hidden="true">
          <SafariFrondSvg />
        </div>

        <div className="wrap">
          <div className="kicker" data-reveal>
            <svg viewBox="0 0 24 24" fill="none" stroke="currentColor">
              <path d="M21 12a8 8 0 0 1-11.6 7.1L4 20l1.1-4.6A8 8 0 1 1 21 12z" />
              <path d="M8.5 10.5h7M8.5 13.5h4" />
            </svg>
            <span className="eyebrow">Guest feedback</span>
            <h2 className="h2" id="rvTitle">
              What Our Guests Say
            </h2>
          </div>
          <p className="rv-sub" data-reveal>
            Stories from travellers who have explored the wild with us.
          </p>

          <div
            className="rv-cols"
            onPointerMove={(e) => {
              const card = (e.target as HTMLElement).closest<HTMLElement>(".rv-card");
              if (!card) return;
              const r = card.getBoundingClientRect();
              card.style.setProperty("--mx", `${e.clientX - r.left}px`);
              card.style.setProperty("--my", `${e.clientY - r.top}px`);
            }}
          >
            {testimonialColumns.map((group, colIdx) => (
              <div key={colIdx} className="rv-col">
                <div className="rv-move">
                  {[0, 1].map((dup) => (
                    <div
                      key={dup}
                      aria-hidden={dup === 1 || undefined}
                      style={{ display: "contents" }}
                    >
                      {group.map((t, i) => (
                        <a
                          key={`${dup}-${t.name}-${i}`}
                          className={`rv-card${i % 3 === 1 ? " dark" : ""}`}
                          href={t.link || "https://share.google/KBZQv3YohAHCSkDyh"}
                          target="_blank"
                          rel="noopener noreferrer"
                          aria-label={`Read ${t.name}’s review on Google`}
                        >
                          <div className="rv-top">
                            <div className="rv-stars" aria-label={`Rated ${t.rating} out of 5`}>
                              {[1, 2, 3, 4, 5].map((n) => (
                                <svg
                                  key={n}
                                  className={n <= t.rating ? "" : "off"}
                                  viewBox="0 0 24 24"
                                  fill="currentColor"
                                >
                                  <path d="M12 2l2.9 6.1 6.6.9-4.8 4.6 1.2 6.6L12 17l-5.9 3.2 1.2-6.6L2.5 9l6.6-.9z" />
                                </svg>
                              ))}
                            </div>
                            <span className="rv-q" aria-hidden="true">
                              <svg viewBox="0 0 24 24" fill="currentColor">
                                <path d="M10 7H6a3 3 0 0 0-3 3v4h4v4h3zM21 7h-4a3 3 0 0 0-3 3v4h4v4h3z" />
                              </svg>
                            </span>
                          </div>
                          {t.title && <h3>{t.title}</h3>}
                          <p>{t.text}</p>
                          <div className="rv-who">
                            <span className="rv-av">
                              <span aria-hidden="true">{getInitials(t.name)}</span>
                              {t.avatar && (
                                <img src={t.avatar} alt={t.name} loading="lazy" />
                              )}
                            </span>
                            <span className="rv-name">
                              <b>{t.name}</b>
                              <small>
                                <GoogleBadgeIcon /> Google review{t.when ? ` · ${t.when}` : ""}
                              </small>
                            </span>
                            <span className="rv-line" aria-hidden="true" />
                          </div>
                        </a>
                      ))}
                    </div>
                  ))}
                </div>
              </div>
            ))}
          </div>

          <div className="rv-more">
            <a
              href="https://share.google/KBZQv3YohAHCSkDyh"
              target="_blank"
              rel="noopener noreferrer"
              className="btn btn--accent mag"
              onPointerMove={applyMagEffect}
              onPointerLeave={resetMagEffect}
            >
              Read all reviews on Google{" "}
              <span className="bi">
                <ChevronRightIcon />
              </span>
            </a>
          </div>
        </div>
      </section>

      {/* 11. FAQ */}
      <section className="has-deco tex-topo sec faq" id="faq" aria-labelledby="faqTitle">
        <div className="deco horizon" aria-hidden="true">
          <HorizonSvg />
        </div>
        <div className="wrap">
          <div className="faq-grid">
            <div className="faq-intro" data-stagger>
              <div className="kicker left">
                <svg className="row-ic" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth={1.3}>
                  <circle cx="12" cy="12" r="9" />
                  <path d="M9.5 9.5a2.5 2.5 0 1 1 3.5 2.3c-.7.3-1 .9-1 1.7M12 17h.01" />
                </svg>
                <span className="eyebrow">Good to know</span>
                <h2 className="h2" id="faqTitle">
                  Frequently Asked Questions
                </h2>
              </div>
              <p>
                Everything you need to know before setting off. Still unsure? Connect directly with our Fairmont Club International Safari Desk.
              </p>
              <Link
                href="/stays?safari=Wildlife+Safari"
                className="btn btn--sm mag"
                onPointerMove={applyMagEffect}
                onPointerLeave={resetMagEffect}
              >
                Ask a Specialist{" "}
                <span className="bi">
                  <ChevronRightIcon />
                </span>
              </Link>
            </div>

            <div className="faq-list" data-stagger>
              {SAFARI_FAQS.map((item) => (
                <details key={item.q} className="qa" open={item.defaultOpen}>
                  <summary>
                    {item.q}
                    <i />
                  </summary>
                  <div className="qa-a">{item.a}</div>
                </details>
              ))}
            </div>
          </div>
        </div>
      </section>

      {/* 12. SAFARI FOOTER */}
      <footer className="footer" id="contact">
        <div className="wrap">
          <div className="f-cta">
            <h2 data-reveal>
              Ready to write your <em>wild chapter?</em>
            </h2>
            <Link
              href="/stays?safari=Wildlife+Safari"
              className="btn btn--accent mag"
              onPointerMove={applyMagEffect}
              onPointerLeave={resetMagEffect}
            >
              Plan My Safari{" "}
              <span className="bi">
                <ChevronRightIcon />
              </span>
            </Link>
          </div>

          <div className="f-grid">
            <div className="f-about">
              <a
                href="#top"
                className="logo"
                aria-label="Fairmont Club International"
                onClick={(e) => {
                  e.preventDefault();
                  scrollToSection("#top");
                }}
              >
                <img
                  src="/safari/images/fairmont-logo-light.png"
                  alt="Fairmont Club International"
                  width={553}
                  height={139}
                />
              </a>
              <p>
                Fairmont Club International brings you handpicked safari lodges and guided wildlife holidays across India and Africa, with travel-desk support from first call to final game drive.
              </p>
            </div>

            <div>
              <h3>Quick Links</h3>
              <ul>
                <li>
                  <Link href="/">Club Home</Link>
                </li>
                <li>
                  <a
                    href="#rooms"
                    onClick={(e) => {
                      e.preventDefault();
                      setMegaOpen(true);
                    }}
                  >
                    Safari Properties
                  </a>
                </li>
                <li>
                  <Link href="/destinations">Destinations</Link>
                </li>
                <li>
                  <Link href="/experiences">Experiences</Link>
                </li>
                <li>
                  <Link href="/stays">Reservations &amp; Desk</Link>
                </li>
                <li>
                  <a
                    href="#faq"
                    onClick={(e) => {
                      e.preventDefault();
                      scrollToSection("#faq");
                    }}
                  >
                    FAQ
                  </a>
                </li>
              </ul>
            </div>

            <div>
              <h3>Explore Club</h3>
              <ul>
                <li>
                  <Link href="/residences">Resorts &amp; Properties</Link>
                </li>
                <li>
                  <Link href="/voyages">Cruises &amp; Private Air</Link>
                </li>
                <li>
                  <Link href="/offers">Seasonal Privileges</Link>
                </li>
                <li>
                  <Link href="/journal">Editorial Journal</Link>
                </li>
              </ul>
            </div>

            <div className="nl">
              <h3>Field Notes</h3>
              <p>Migration updates and members-only rates, once a month.</p>
              <form className="nl-row" onSubmit={handleNewsletterSubmit} noValidate>
                <label htmlFor="nlEmail" className="sr-only">
                  Email address
                </label>
                <input
                  type="email"
                  id="nlEmail"
                  placeholder="you@example.com"
                  autoComplete="email"
                  value={nlEmail}
                  onChange={(e) => setNlEmail(e.target.value)}
                  required
                />
                <button type="submit" aria-label="Subscribe">
                  <ArrowRightIcon />
                </button>
              </form>
              <div className={`nl-msg${nlMsg.kind ? ` ${nlMsg.kind}` : ""}`} role="status" aria-live="polite">
                {nlMsg.text}
              </div>
            </div>
          </div>

          <div className="f-bottom">
            <span>© {new Date().getFullYear()} Fairmont Club International. All rights reserved.</span>
            <nav aria-label="Legal">
              <Link href="/stays">Privacy Notice</Link>
              <Link href="/stays">Terms of Use</Link>
              <Link href="/stays">Concierge Policy</Link>
            </nav>
          </div>
        </div>
        <div className="f-giant" aria-hidden="true">
          Fairmont Club
        </div>
      </footer>

      <SafariDetailModal
        stay={selectedStay}
        allProperties={properties}
        amenityLabels={amenityLabels}
        onClose={() => setSelectedStay(null)}
        onSelectProperty={(propId) => applyFilter("property", propId)}
      />

      <button
        type="button"
        className={`totop${showToTop ? " show" : ""}`}
        aria-label="Back to top"
        onClick={() => {
          if (lenisRef.current) lenisRef.current.scrollTo(0, { duration: 0.7 });
          else window.scrollTo({ top: 0, behavior: "smooth" });
        }}
      >
        <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth={2.2}>
          <path d="M12 19V5M6 11l6-6 6 6" />
        </svg>
      </button>

      <div className={`toast${toastShow ? " show" : ""}`} role="status" aria-live="polite">
        {toastMsg}
      </div>
    </div>
  );
}
