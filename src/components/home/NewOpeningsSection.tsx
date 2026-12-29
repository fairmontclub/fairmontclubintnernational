"use client";

import React, { useEffect, useRef, useState } from "react";
import Link from "next/link";
import { Pause, Play } from "lucide-react";
import { ResilientImage } from "@/components/ResilientImage";
import { getUnsplashAsset } from "@/lib/unsplashMedia";

const SHOWCASE_POSTER = getUnsplashAsset("showcase-banner");

export function NewOpeningsSection() {
  const videoRef = useRef<HTMLVideoElement>(null);
  const [playing, setPlaying] = useState(true);
  const [failed, setFailed] = useState(false);
  const [videoReady, setVideoReady] = useState(false);
  const [shouldLoadVideo, setShouldLoadVideo] = useState(false);

  useEffect(() => {
    const mq = window.matchMedia("(prefers-reduced-motion: reduce)");
    if (mq.matches) {
      setPlaying(false);
      videoRef.current?.pause();
    }
    const handleChange = (e: MediaQueryListEvent) => {
      if (e.matches) {
        setPlaying(false);
        videoRef.current?.pause();
      }
    };
    mq.addEventListener("change", handleChange);
    return () => mq.removeEventListener("change", handleChange);
  }, []);

  useEffect(() => {
    const el = videoRef.current;
    if (!el) return;
    if (!playing) {
      el.pause();
      return;
    }
    const observer = new IntersectionObserver(
      (entries) => {
        if (entries[0]?.isIntersecting && playing) {
          setShouldLoadVideo(true);
          el.play().catch(() => {});
        }
      },
      { rootMargin: "350px", threshold: 0.05 }
    );
    observer.observe(el);
    return () => observer.disconnect();
  }, [playing]);

  const toggleVideo = () => {
    if (!videoRef.current) return;
    if (playing) {
      videoRef.current.pause();
      setPlaying(false);
    } else {
      videoRef.current.play().catch(() => {});
      setPlaying(true);
    }
  };

  return (
    <section aria-labelledby="design-heading" className="bg-white pt-16 lg:pt-24">
      {/* Centered Editorial Manifesto */}
      <div className="max-w-3xl mx-auto px-5 sm:px-8 text-center pb-14 lg:pb-16">
        <p className="text-[11px] sm:text-xs font-medium uppercase tracking-[0.26em] text-[#8e795e] mb-3">
          Experience the Extraordinary, Explore the World with
        </p>
        <h2
          id="design-heading"
          className="display-serif-upper text-[2.1rem] sm:text-[2.9rem] lg:text-[3.4rem] text-[#0f0f0f] mb-6"
        >
          Fairmont Club International
        </h2>
        <p className="text-sm sm:text-[15px] text-[#333333] leading-relaxed mb-6">
          Discover a world of exceptional luxury and unforgettable experiences with Fairmont Club International. From elegant hotels and exquisite resorts to magnificent cruise voyages and breathtaking destinations, we bring you the finest in global hospitality and leisure travel. Whether you dream of tranquil escapes, exciting adventures, or extraordinary journeys with your loved ones, immerse yourself in a world of refined comfort, timeless elegance, and endless possibilities.
        </p>
        <p className="font-serif italic text-lg sm:text-xl text-[#0f0f0f] tracking-[0.02em] mb-8">
          A World of Luxury. A Lifetime of Memories.
        </p>
        <div className="flex flex-wrap items-center justify-center gap-8 sm:gap-12">
          <Link href="/destinations/amalfi-ravello" className="link-underline text-[#0f0f0f]">
            Explore Ravello Sanctuary
          </Link>
          <Link href="/destinations/kyoto-higashiyama" className="link-underline text-[#0f0f0f]">
            Explore Kyoto Sanctuary
          </Link>
        </div>
      </div>

      {/* Edge-to-Edge Full-Width Video Showcase */}
      <div className="relative w-full h-[64vh] min-h-[420px] max-h-[780px] overflow-hidden bg-[#0a0a0a]">
        <ResilientImage
          slot="showcase-banner"
          alt={SHOWCASE_POSTER.alt}
          fill
          sizes="100vw"
          className="object-cover object-center"
        />
        {!failed && (
          <video
            ref={videoRef}
            src={shouldLoadVideo ? "/videos/design-architectural.mp4" : undefined}
            poster={SHOWCASE_POSTER.url}
            autoPlay={shouldLoadVideo}
            muted
            loop
            playsInline
            preload="none"
            onCanPlay={() => setVideoReady(true)}
            onError={() => setFailed(true)}
            className={`relative h-full w-full object-cover object-center transition-opacity duration-700 ${
              videoReady ? "opacity-100" : "opacity-0"
            }`}
          />
        )}
        <div className="absolute inset-0 bg-gradient-to-t from-black/35 via-transparent to-black/10 pointer-events-none" />

        <button
          type="button"
          onClick={toggleVideo}
          aria-label={playing ? "Pause architectural film" : "Play architectural film"}
          className="absolute bottom-6 left-6 sm:left-10 z-20 w-10 h-10 flex items-center justify-center text-white/90 hover:text-white transition-opacity cursor-pointer"
        >
          {playing ? (
            <Pause className="w-4 h-4 stroke-[1.75]" />
          ) : (
            <Play className="w-4 h-4 stroke-[1.75]" />
          )}
        </button>
      </div>
    </section>
  );
}
