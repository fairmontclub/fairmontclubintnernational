"use client";

import React, { useEffect, useRef, useState } from "react";
import Image from "next/image";
import { ArrowLeft, ArrowRight, Expand, X } from "lucide-react";
import type { DestinationGalleryImage } from "@/data/properties";
import { useFocusTrap } from "@/lib/useFocusTrap";

export function DestinationGallery({
  destinationName,
  images,
}: {
  destinationName: string;
  images: DestinationGalleryImage[];
}) {
  const [activeIndex, setActiveIndex] = useState(0);
  const [lightboxOpen, setLightboxOpen] = useState(false);
  const lightboxRef = useRef<HTMLDivElement>(null);

  useFocusTrap(lightboxRef, lightboxOpen);

  useEffect(() => {
    if (!lightboxOpen) return;
    const prevOverflow = document.body.style.overflow;
    document.body.style.overflow = "hidden";

    const handleKey = (e: KeyboardEvent) => {
      if (e.key === "Escape") {
        setLightboxOpen(false);
      } else if (e.key === "ArrowLeft") {
        setActiveIndex((prev) => (prev - 1 + images.length) % images.length);
      } else if (e.key === "ArrowRight") {
        setActiveIndex((prev) => (prev + 1) % images.length);
      }
    };

    window.addEventListener("keydown", handleKey);
    return () => {
      document.body.style.overflow = prevOverflow;
      window.removeEventListener("keydown", handleKey);
    };
  }, [lightboxOpen, images.length]);

  if (!images.length) return null;

  const active = images[activeIndex] ?? images[0];
  const prev = () =>
    setActiveIndex((i) => (i - 1 + images.length) % images.length);
  const next = () => setActiveIndex((i) => (i + 1) % images.length);

  return (
    <div className="pt-6 border-t border-[#e5e2dc]">
      <div className="flex flex-wrap items-end justify-between gap-4 mb-5">
        <div>
          <p className="eyebrow text-[#666666] mb-1.5">Destination Gallery</p>
          <p className="text-xs text-[#666666]">
            Illustrative atmosphere &amp; architectural vignettes — {activeIndex + 1} of{" "}
            {images.length}
          </p>
        </div>
        <div className="flex items-center gap-2">
          <button
            type="button"
            onClick={prev}
            aria-label="Previous gallery photograph"
            className="w-9 h-9 border border-[#d8d4cd] flex items-center justify-center text-[#0f0f0f] hover:border-[#0f0f0f] transition-colors cursor-pointer"
          >
            <ArrowLeft className="w-4 h-4 stroke-[1.5]" />
          </button>
          <button
            type="button"
            onClick={next}
            aria-label="Next gallery photograph"
            className="w-9 h-9 border border-[#d8d4cd] flex items-center justify-center text-[#0f0f0f] hover:border-[#0f0f0f] transition-colors cursor-pointer"
          >
            <ArrowRight className="w-4 h-4 stroke-[1.5]" />
          </button>
          <button
            type="button"
            onClick={() => setLightboxOpen(true)}
            aria-label={`Open fullscreen gallery for ${destinationName}`}
            className="inline-flex items-center gap-2 h-9 px-3.5 border border-[#0f0f0f] text-[10px] uppercase tracking-[0.18em] text-[#0f0f0f] hover:bg-[#0f0f0f] hover:text-white transition-colors cursor-pointer"
          >
            <Expand className="w-3.5 h-3.5" /> Enlarge
          </button>
        </div>
      </div>

      {/* Primary Frame */}
      <div className="group relative aspect-[16/10] w-full overflow-hidden bg-[#f4f2ef] border border-[#e5e2dc] mb-3">
        <Image
          src={active.src}
          alt={active.alt}
          fill
          sizes="(max-width: 1024px) 100vw, 56vw"
          className="object-cover transition-transform duration-700 group-hover:scale-[1.02]"
        />
        <div className="absolute inset-x-0 bottom-0 bg-gradient-to-t from-black/70 via-black/20 to-transparent px-5 py-4 text-white">
          <p className="text-xs font-light tracking-wide">{active.caption}</p>
        </div>
      </div>

      {/* Thumbnail Strip */}
      <div
        role="tablist"
        aria-label={`${destinationName} gallery thumbnails`}
        className="grid grid-cols-3 sm:grid-cols-4 gap-3"
      >
        {images.map((img, idx) => {
          const isCurrent = idx === activeIndex;
          return (
            <button
              key={img.src + idx}
              type="button"
              role="tab"
              aria-selected={isCurrent}
              aria-label={`View image ${idx + 1}: ${img.caption}`}
              onClick={() => setActiveIndex(idx)}
              className={`relative aspect-[16/10] overflow-hidden border transition-opacity cursor-pointer ${
                isCurrent
                  ? "border-[#0f0f0f] ring-1 ring-[#0f0f0f]"
                  : "border-[#d8d4cd] opacity-70 hover:opacity-100"
              }`}
            >
              <Image
                src={img.src}
                alt={img.alt}
                fill
                sizes="180px"
                className="object-cover"
              />
            </button>
          );
        })}
      </div>

      {/* Accessible Fullscreen Lightbox */}
      {lightboxOpen && (
        <div
          ref={lightboxRef}
          tabIndex={-1}
          role="dialog"
          aria-modal="true"
          aria-label={`${destinationName} enlarged photograph`}
          className="fixed inset-0 z-50 bg-[#0d100f]/95 backdrop-blur-md text-white flex flex-col justify-between p-6 sm:p-10 focus:outline-none"
        >
          <div className="flex items-center justify-between gap-4">
            <p className="text-[11px] uppercase tracking-[0.22em] text-white/75">
              {destinationName} — {activeIndex + 1} / {images.length}
            </p>
            <button
              type="button"
              onClick={() => setLightboxOpen(false)}
              aria-label="Close enlarged gallery"
              className="w-10 h-10 border border-white/30 flex items-center justify-center text-white hover:bg-white hover:text-[#0f0f0f] transition-colors cursor-pointer"
            >
              <X className="w-5 h-5" />
            </button>
          </div>

          <div className="relative flex-1 my-6 max-w-5xl w-full mx-auto min-h-[300px]">
            <Image
              src={active.src}
              alt={active.alt}
              fill
              sizes="90vw"
              className="object-contain"
            />
          </div>

          <div className="max-w-5xl w-full mx-auto flex flex-wrap items-center justify-between gap-4 border-t border-white/15 pt-5">
            <p className="text-sm text-white/85 font-light">{active.caption}</p>
            <div className="flex items-center gap-3">
              <button
                type="button"
                onClick={prev}
                aria-label="Previous photograph"
                className="w-10 h-10 border border-white/35 flex items-center justify-center text-white hover:bg-white hover:text-[#0f0f0f] transition-colors cursor-pointer"
              >
                <ArrowLeft className="w-4 h-4" />
              </button>
              <button
                type="button"
                onClick={next}
                aria-label="Next photograph"
                className="w-10 h-10 border border-white/35 flex items-center justify-center text-white hover:bg-white hover:text-[#0f0f0f] transition-colors cursor-pointer"
              >
                <ArrowRight className="w-4 h-4" />
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
