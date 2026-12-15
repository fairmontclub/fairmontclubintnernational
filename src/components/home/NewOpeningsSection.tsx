"use client";

import React, { useEffect, useRef, useState } from "react";
import Link from "next/link";
import Image from "next/image";
import { Pause, Play } from "lucide-react";

export function NewOpeningsSection() {
  const videoRef = useRef<HTMLVideoElement>(null);
  const [playing, setPlaying] = useState(true);
  const [failed, setFailed] = useState(false);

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
          el.play().catch(() => {});
        }
      },
      { threshold: 0.2 }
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
        <h2
          id="design-heading"
          className="display-serif-upper text-[2.2rem] sm:text-[3rem] lg:text-[3.5rem] text-[#0f0f0f] mb-6"
        >
          Exceptional Design
        </h2>
        <p className="text-sm sm:text-[15px] text-[#333333] leading-relaxed mb-8">
          Across our coastal sanctuaries, Kyoto cedar pavilions, and alpine chalets, a singular architectural vision is defined by openness, natural stone, and unhurried stillness. Expansive terraces, floor-to-ceiling framing, and considered local materials invite both quiet connection and complete retreat.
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
        {!failed ? (
          <video
            ref={videoRef}
            src="/videos/design-architectural.mp4"
            poster="/images/residence-villa.jpg"
            autoPlay
            muted
            loop
            playsInline
            onError={() => setFailed(true)}
            className="h-full w-full object-cover object-center"
          />
        ) : (
          <Image
            src="/images/residence-villa.jpg"
            alt="Architectural cliffside sanctuary terrace and infinity pool"
            fill
            sizes="100vw"
            className="object-cover object-center"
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
