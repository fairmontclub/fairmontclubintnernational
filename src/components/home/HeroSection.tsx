"use client";

import React, { useEffect, useRef, useState } from "react";
import Link from "next/link";
import { Pause, Play } from "lucide-react";
import { HERO_SLIDES } from "@/data/properties";
import { ResilientImage } from "@/components/ResilientImage";

const SLIDE_DURATION_MS = 7500;

export function HeroSection() {
  const [activeIndex, setActiveIndex] = useState(0);
  const [isPlaying, setIsPlaying] = useState(true);
  const [progress, setProgress] = useState(0);
  const [videoFailed, setVideoFailed] = useState<Record<string, boolean>>({});
  const [videoReady, setVideoReady] = useState<Record<string, boolean>>({});
  const [hydrated, setHydrated] = useState(false);
  const [activeCanPlay, setActiveCanPlay] = useState(false);

  const videoRefs = useRef<(HTMLVideoElement | null)[]>([]);
  const current = HERO_SLIDES[activeIndex];

  useEffect(() => {
    const id = requestAnimationFrame(() => setHydrated(true));
    return () => cancelAnimationFrame(id);
  }, []);

  // Respect user reduced-motion preferences by pausing automatic transitions and playback
  useEffect(() => {
    const mq = window.matchMedia("(prefers-reduced-motion: reduce)");
    if (mq.matches) {
      setIsPlaying(false);
    }
    const handleChange = (e: MediaQueryListEvent) => {
      setIsPlaying(!e.matches);
    };
    mq.addEventListener("change", handleChange);
    return () => mq.removeEventListener("change", handleChange);
  }, []);

  // Control video playback cleanly when switching slides or toggling pause/play
  useEffect(() => {
    videoRefs.current.forEach((video, idx) => {
      if (!video) return;
      if (idx === activeIndex && isPlaying) {
        video.currentTime = 0;
        const playPromise = video.play();
        if (playPromise) {
          playPromise.catch(() => {
            // Browser policy blocked autoplay; poster fallback remains visible
          });
        }
      } else {
        video.pause();
      }
    });
  }, [activeIndex, isPlaying]);

  // Smooth progress timer synchronized with pause/play control
  useEffect(() => {
    if (!isPlaying) return;
    setProgress(0);
    const start = performance.now();
    const interval = setInterval(() => {
      const elapsed = performance.now() - start;
      const pct = Math.min(100, (elapsed / SLIDE_DURATION_MS) * 100);
      setProgress(pct);
      if (elapsed >= SLIDE_DURATION_MS) {
        setActiveIndex((prev) => (prev + 1) % HERO_SLIDES.length);
      }
    }, 60);
    return () => clearInterval(interval);
  }, [activeIndex, isPlaying]);

  const handleSelectSlide = (idx: number) => {
    setActiveIndex(idx);
    setProgress(0);
  };

  const togglePlayback = () => {
    setIsPlaying((prev) => !prev);
  };

  return (
    <section
      aria-label="Cinematic seasonal showcase"
      className="relative h-screen min-h-[660px] max-h-[1040px] w-full overflow-hidden bg-[#0a0a0a]"
    >
      {/* Full-Bleed Multi-Scene Video Layer with Fallback Photography */}
      {HERO_SLIDES.map((slide, idx) => {
        const isActive = idx === activeIndex;
        const useFallbackImg = videoFailed[slide.id];
        const nextIdx = (activeIndex + 1) % HERO_SLIDES.length;
        const shouldAttachVideo =
          hydrated &&
          !useFallbackImg &&
          (idx === activeIndex || (activeCanPlay && idx === nextIdx));
        const isVideoShown = Boolean(videoReady[slide.id]) && !useFallbackImg;

        return (
          <div
            key={slide.id}
            aria-hidden={!isActive}
            className={`absolute inset-0 transition-opacity duration-1000 ease-out ${
              isActive ? "opacity-100 z-10" : "opacity-0 z-0 pointer-events-none"
            }`}
          >
            {/* Instant Unsplash HD Backdrop (guarantees ~0.2s LCP & zero black flash) */}
            <ResilientImage
              src={slide.image}
              fallbackSrc={slide.fallbackImage}
              alt={slide.imageAlt}
              fill
              priority={idx === 0}
              sizes="100vw"
              className={`object-cover object-center ${
                isActive && !isVideoShown ? "animate-slow-zoom" : ""
              }`}
            />

            {!useFallbackImg && (
              <video
                ref={(el) => {
                  videoRefs.current[idx] = el;
                }}
                src={shouldAttachVideo ? slide.video : undefined}
                poster={slide.image}
                autoPlay={shouldAttachVideo && isActive}
                muted
                loop
                playsInline
                preload={shouldAttachVideo ? "auto" : "none"}
                onCanPlay={() => {
                  if (idx === activeIndex) setActiveCanPlay(true);
                  setVideoReady((prev) =>
                    prev[slide.id] ? prev : { ...prev, [slide.id]: true }
                  );
                }}
                onError={() =>
                  setVideoFailed((prev) => ({ ...prev, [slide.id]: true }))
                }
                className={`relative h-full w-full object-cover object-center transition-opacity duration-700 ${
                  isVideoShown ? "opacity-100" : "opacity-0"
                }`}
              />
            )}

            {/* Balanced dark vignette overlay ensuring crisp white typography readability */}
            <div className="absolute inset-0 bg-black/28" />
            <div className="absolute inset-0 bg-gradient-to-b from-black/50 via-transparent to-black/60" />
          </div>
        );
      })}

      {/* Centered Editorial Lockup */}
      <div className="relative z-20 h-full max-w-[1200px] mx-auto px-6 sm:px-10 flex flex-col items-center justify-center text-center text-white pt-10">
        <p className="eyebrow text-white/80 mb-4 tracking-[0.28em]">
          {current.eyebrow}
        </p>
        <h1 className="display-serif-upper text-[2.45rem] sm:text-[3.4rem] lg:text-[4.15rem] max-w-4xl mb-5 drop-shadow-[0_2px_18px_rgba(0,0,0,0.28)]">
          {current.title}
        </h1>
        <p className="text-sm sm:text-[15px] text-white/90 font-light leading-relaxed max-w-[540px] mb-8">
          {current.subtitle}
        </p>
        <Link
          href={current.ctaHref}
          className="text-[11px] font-medium uppercase tracking-[0.24em] text-white border-b border-white pb-1.5 hover:opacity-75 transition-opacity"
        >
          {current.ctaLabel}
        </Link>
      </div>

      {/* Thin Multi-Segment Progress Bars positioned above the Floating Menu Pill */}
      <div
        aria-label="Hero video scenes"
        className="absolute bottom-24 left-1/2 -translate-x-1/2 z-30 flex items-center gap-2.5 w-[220px] sm:w-[280px]"
      >
        {HERO_SLIDES.map((slide, idx) => {
          const filled =
            idx < activeIndex ? 100 : idx === activeIndex ? progress : 0;
          return (
            <button
              key={slide.id}
              type="button"
              onClick={() => handleSelectSlide(idx)}
              aria-label={`Play scene ${idx + 1}: ${slide.title}`}
              className="group flex-1 py-2 cursor-pointer"
            >
              <span className="block h-[2px] w-full bg-white/35 overflow-hidden">
                <span
                  className="block h-full bg-white transition-[width] duration-75"
                  style={{ width: `${filled}%` }}
                />
              </span>
            </button>
          );
        })}
      </div>

      {/* Bottom-Left Minimalist Pause / Play Toggle */}
      <button
        type="button"
        onClick={togglePlayback}
        aria-label={isPlaying ? "Pause background video" : "Play background video"}
        className="absolute bottom-7 left-6 sm:left-10 z-30 w-10 h-10 flex items-center justify-center text-white/90 hover:text-white transition-opacity hover:opacity-75 cursor-pointer"
      >
        {isPlaying ? (
          <Pause className="w-4 h-4 stroke-[1.75]" />
        ) : (
          <Play className="w-4 h-4 stroke-[1.75]" />
        )}
      </button>
    </section>
  );
}
