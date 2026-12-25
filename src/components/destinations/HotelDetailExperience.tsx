"use client";

import React, { useEffect, useRef, useState } from "react";
import Link from "next/link";
import {
  ArrowLeft,
  ArrowRight,
  Building2,
  Check,
  ChevronLeft,
  ChevronRight,
  Copy,
  Expand,
  Globe,
  MapPin,
  ParkingCircle,
  Phone,
  Share2,
  Sparkles,
  Waves,
  Wifi,
  X,
} from "lucide-react";
import "./fern-destinations.css";
import {
  getHotelDetailHref,
  type CatalogHotel,
} from "@/data/destinationsCatalog";
import { useFocusTrap } from "@/lib/useFocusTrap";

function DetailAmenityIcon({ label }: { label: string }) {
  const lower = label.toLowerCase();
  if (lower.includes("wifi") || lower.includes("wi-fi")) {
    return <Wifi className="w-5 h-5 text-[#041126]" />;
  }
  if (lower.includes("spa")) {
    return <Sparkles className="w-5 h-5 text-[#041126]" />;
  }
  if (lower.includes("park")) {
    return <ParkingCircle className="w-5 h-5 text-[#041126]" />;
  }
  if (lower.includes("pool") || lower.includes("swim")) {
    return <Waves className="w-5 h-5 text-[#041126]" />;
  }
  return <MapPin className="w-5 h-5 text-[#041126]" />;
}

export function HotelDetailExperience({
  hotel,
  nearbyHotels,
  connectedCount,
}: {
  hotel: CatalogHotel;
  nearbyHotels: CatalogHotel[];
  connectedCount: number;
}) {
  const isDomestic = hotel.scope === "domestic";
  const hubHref = isDomestic ? "/india" : "/international";
  const hubLabel = isDomestic
    ? "Domestic Hotels & Resorts"
    : "International Hotels & Resorts";

  const fallbackSlides = hotel.galleryImages.length
    ? hotel.galleryImages
    : [hotel.primaryImage];

  const [officialPhotos, setOfficialPhotos] = useState<
    Array<{ url: string; thumbUrl?: string; attribution: string }>
  >([]);
  const [failedImages, setFailedImages] = useState<Record<string, boolean>>({});

  const slides = officialPhotos.length
    ? officialPhotos.map((p) => (failedImages[p.url] ? hotel.primaryImage : p.url))
    : fallbackSlides;
  const heroPrimaryImage = slides[0] || hotel.primaryImage;

  const [activeSlide, setActiveSlide] = useState(0);
  const [lightboxOpen, setLightboxOpen] = useState(false);
  const [copied, setCopied] = useState(false);
  const lightboxRef = useRef<HTMLDivElement>(null);

  useFocusTrap(lightboxRef, lightboxOpen);

  useEffect(() => {
    // Catalog already stores verified Google Places photos when primaryImage starts with /api/places/photo
    if (hotel.primaryImage.startsWith("/api/places/photo")) {
      return;
    }
    let cancelled = false;
    fetch(
      `/api/places/hotel-photos?scope=${encodeURIComponent(
        hotel.scope
      )}&slug=${encodeURIComponent(hotel.slug)}`
    )
      .then((res) => (res.ok ? res.json() : null))
      .then((data) => {
        if (
          cancelled ||
          !data?.ok ||
          data.source !== "google-places-official" ||
          !Array.isArray(data.photos) ||
          data.photos.length === 0
        ) {
          return;
        }
        setOfficialPhotos(data.photos);
        setActiveSlide(0);
      })
      .catch(() => {
        // Keep curated catalog images seamlessly on network failure
      });
    return () => {
      cancelled = true;
    };
  }, [hotel.scope, hotel.slug, hotel.primaryImage]);

  useEffect(() => {
    if (!lightboxOpen) return;
    const prev = document.body.style.overflow;
    document.body.style.overflow = "hidden";

    const onKey = (e: KeyboardEvent) => {
      if (e.key === "Escape") setLightboxOpen(false);
      else if (e.key === "ArrowLeft")
        setActiveSlide((i) => (i - 1 + slides.length) % slides.length);
      else if (e.key === "ArrowRight")
        setActiveSlide((i) => (i + 1) % slides.length);
    };

    window.addEventListener("keydown", onKey);
    return () => {
      document.body.style.overflow = prev;
      window.removeEventListener("keydown", onKey);
    };
  }, [lightboxOpen, slides.length]);

  const handleCopyLink = async () => {
    try {
      await navigator.clipboard.writeText(window.location.href);
      setCopied(true);
      setTimeout(() => setCopied(false), 2500);
    } catch {
      setCopied(false);
    }
  };

  const enquireHref = `/stays?package=${encodeURIComponent(
    hotel.name
  )}&type=${hotel.scope}&destination=${encodeURIComponent(hotel.slug)}`;

  const whatsappText = encodeURIComponent(
    `${hotel.name} (${hotel.location}) — Fairmont Club International`
  );

  return (
    <div className="fd-detail-scope">
      {/* Hero Banner */}
      <section className="fd-detail-hero">
        <div
          className="fd-hero-bg"
          style={{ backgroundImage: `url('${heroPrimaryImage}')` }}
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

        <div className="fd-detail-content">
          <div>
            <nav aria-label="Breadcrumb" className="fd-h-bc">
              <Link href="/">Home</Link>
              <ChevronRight className="w-3 h-3 opacity-50" />
              <Link href={hubHref}>{hubLabel}</Link>
              <ChevronRight className="w-3 h-3 opacity-50" />
              <span className="text-white truncate max-w-[260px] sm:max-w-md">
                {hotel.name}
              </span>
            </nav>

            <span className="fd-h-type">
              <span className="fd-type-dot" />
              {isDomestic
                ? "HOTEL DETAIL · INDIA"
                : `HOTEL DETAIL · ${hotel.continent.toUpperCase()}`}
            </span>
          </div>

          <span className="fd-script">Stay Here</span>
          <h1 className="fd-h-title">{hotel.name}</h1>

          <p className="fd-h-loc">
            <MapPin className="w-4 h-4 text-white/80 shrink-0" />
            <span>{hotel.address || hotel.location}</span>
          </p>

          <div className="fd-chips" style={{ marginTop: 4 }}>
            <span className="fd-chip">
              <Globe className="w-3.5 h-3.5" />
              {isDomestic ? "India" : hotel.countryTag || hotel.country}
            </span>
            {!isDomestic && (
              <span className="fd-chip">
                <Globe className="w-3.5 h-3.5" />
                {hotel.continent}
              </span>
            )}
            {hotel.city && isDomestic && (
              <span className="fd-chip">
                <MapPin className="w-3.5 h-3.5" />
                {hotel.city}
              </span>
            )}
          </div>
        </div>

        <div className="fd-h-scroll" aria-hidden="true">
          <span>Scroll</span>
          <div className="fd-h-scroll-line" />
        </div>
      </section>

      {/* Full-Width Interactive Photo Slider + Thumbnail Bar */}
      <section aria-label="Hotel photo gallery" className="fd-slider-section">
        <div className="fd-slide">
          <img
            src={slides[activeSlide] || heroPrimaryImage}
            alt={`${hotel.name} photograph ${activeSlide + 1}`}
            onError={() => {
              const bad = slides[activeSlide];
              if (bad && bad !== hotel.primaryImage) {
                setFailedImages((prev) => ({ ...prev, [bad]: true }));
              }
            }}
          />

          <div className="fd-sl-count">
            {activeSlide + 1} / {slides.length}
          </div>

          <button
            type="button"
            onClick={() =>
              setLightboxOpen(true)
            }
            aria-label="Open enlarged photo gallery"
            className="absolute bottom-5 right-5 z-10 inline-flex items-center gap-2 rounded-full bg-[#041126]/75 backdrop-blur-md border border-white/25 px-4 py-2 text-xs font-bold text-white hover:bg-[#041126] transition-colors cursor-pointer"
          >
            <Expand className="w-3.5 h-3.5" />
            <span>Enlarge</span>
          </button>

          {slides.length > 1 && (
            <>
              <button
                type="button"
                onClick={() =>
                  setActiveSlide(
                    (prev) => (prev - 1 + slides.length) % slides.length
                  )
                }
                aria-label="Previous photo"
                className="fd-sl-arr left-5"
              >
                <ChevronLeft className="w-5 h-5" />
              </button>
              <button
                type="button"
                onClick={() =>
                  setActiveSlide((prev) => (prev + 1) % slides.length)
                }
                aria-label="Next photo"
                className="fd-sl-arr right-5"
              >
                <ChevronRight className="w-5 h-5" />
              </button>
            </>
          )}
        </div>

        {/* Dots & Thumbnails */}
        <div className="fd-sl-bar">
          <div className="flex items-center gap-2">
            {slides.map((_, idx) => (
              <button
                key={idx}
                type="button"
                aria-label={`Go to slide ${idx + 1}`}
                onClick={() => setActiveSlide(idx)}
                className={`h-2 rounded-full transition-all cursor-pointer ${
                  idx === activeSlide
                    ? "w-6 bg-white"
                    : "w-2 bg-white/30 hover:bg-white/55"
                }`}
              />
            ))}
          </div>

          {slides.length > 1 && (
            <div className="flex items-center justify-center gap-2 flex-wrap">
              {slides.map((src, idx) => {
                const thumbSrc =
                  officialPhotos[idx]?.thumbUrl ||
                  (src.includes("/api/places/photo")
                    ? src.replace(/&w=\d+/, "&w=400")
                    : src);
                return (
                  <button
                    key={src + idx}
                    type="button"
                    onClick={() => setActiveSlide(idx)}
                    aria-label={`View photo ${idx + 1}`}
                    className={`fd-sl-thumb ${idx === activeSlide ? "on" : ""}`}
                  >
                    <img
                      src={failedImages[src] ? hotel.primaryImage : thumbSrc}
                      alt={`${hotel.name} thumbnail ${idx + 1}`}
                      loading="lazy"
                      decoding="async"
                    />
                  </button>
                );
              })}
            </div>
          )}

          {officialPhotos.length > 0 && (
            <p className="text-[11px] text-white/65 tracking-wide text-center mt-2">
              Photos via Google Places · Credit:{" "}
              {officialPhotos[activeSlide]?.attribution || officialPhotos[0].attribution}
            </p>
          )}
        </div>
      </section>

      {/* Main Content + Sidebar */}
      <section className="fd-main-wrap">
        <div className="fd-main-grid">
          {/* Left Column */}
          <div>
            {/* About This Hotel */}
            <div className="fd-sec-head">
              <div className="fd-sec-bar" />
              <h2 className="fd-sec-title">About This Hotel</h2>
            </div>

            <div className="fd-rich-text">
              {hotel.aboutParagraphs.map((para, idx) => (
                <p key={idx}>{para}</p>
              ))}
            </div>

            {/* Address */}
            <div className="mb-10">
              <div className="fd-sec-head">
                <div className="fd-sec-bar" />
                <h2 className="fd-sec-title">Address</h2>
              </div>
              <p className="flex items-start gap-2.5 text-[15px] text-[#4a4a5c] leading-relaxed">
                <MapPin className="w-4 h-4 text-[#041126] mt-1 shrink-0" />
                <span>{hotel.address || hotel.location}</span>
              </p>
            </div>

            {/* Facilities & Amenities */}
            {hotel.amenities.length > 0 && (
              <div>
                <div className="fd-sec-head">
                  <div className="fd-sec-bar" />
                  <h2 className="fd-sec-title">Facilities &amp; Amenities</h2>
                </div>
                <div className="fd-am-grid">
                  {hotel.amenities.map((am) => (
                    <div key={am} className="fd-am-tile">
                      <DetailAmenityIcon label={am} />
                      <span>{am}</span>
                    </div>
                  ))}
                </div>
              </div>
            )}
          </div>

          {/* Right Sticky Sidebar */}
          <aside className="fd-detail-sidebar">
            {/* Dark Navy Property Card */}
            <div className="fd-dest-card">
              <div className="fd-dc-img">
                <img
                  src={slides[1] || heroPrimaryImage}
                  alt={hotel.name}
                  loading="lazy"
                  decoding="async"
                />
              </div>
              <div className="fd-dc-body">
                <div className="fd-dc-badge">
                  <Building2 className="w-3 h-3" />
                  <span>Hotel</span>
                </div>
                <h3 className="text-[18px] font-extrabold text-white leading-snug mb-2">
                  {hotel.name}
                </h3>
                <p className="flex items-start gap-1.5 text-xs text-white/60 mb-4 leading-relaxed">
                  <MapPin className="w-3.5 h-3.5 text-white/70 shrink-0 mt-0.5" />
                  <span>{hotel.address || hotel.location}</span>
                </p>

                <div className="fd-dc-rows">
                  <div className="fd-dc-row">
                    <span className="fd-dc-rl">Address</span>
                    <span className="fd-dc-rv">
                      {hotel.address || hotel.location}
                    </span>
                  </div>
                  <div className="fd-dc-row">
                    <span className="fd-dc-rl">Location</span>
                    <span className="fd-dc-rv">{hotel.fullLocation}</span>
                  </div>
                  <div className="fd-dc-row">
                    <span className="fd-dc-rl">Country</span>
                    <span className="fd-dc-rv">
                      {isDomestic ? "India" : hotel.country || hotel.countryTag}
                    </span>
                  </div>
                  <div className="fd-dc-row">
                    <span className="fd-dc-rl">Destination</span>
                    <span className="fd-dc-rv">
                      {isDomestic ? hotel.city : hotel.countryTag || hotel.city}
                    </span>
                  </div>
                  <div className="fd-dc-row">
                    <span className="fd-dc-rl">Nearby Hotels</span>
                    <span className="fd-dc-rv">
                      {connectedCount} Connected
                    </span>
                  </div>
                  <div className="fd-dc-row">
                    <span className="fd-dc-rl">Amenities</span>
                    <span className="fd-dc-rv">
                      {hotel.amenities.length} Included
                    </span>
                  </div>
                </div>

                <Link href={enquireHref} className="fd-dc-btn">
                  <span>Enquire Now</span>
                  <ArrowRight className="w-4 h-4" />
                </Link>
              </div>
            </div>

            {/* Talk to an Expert Card */}
            <div className="fd-exp-card">
              <div className="flex items-center gap-3 mb-3.5">
                <div className="w-10 h-10 rounded-xl bg-[#041126] flex items-center justify-center text-white shrink-0">
                  <Phone className="w-4 h-4" />
                </div>
                <div>
                  <p className="text-sm font-extrabold text-[#041126]">
                    Talk to an Expert
                  </p>
                  <p className="text-xs text-gray-500">
                    24/7 travel &amp; membership assistance
                  </p>
                </div>
              </div>
              <Link href={enquireHref} className="fd-exp-btn">
                <Phone className="w-3.5 h-3.5" />
                <span>Connect With Concierge</span>
              </Link>
            </div>

            {/* Share This Hotel Card */}
            <div className="fd-share-card">
              <p className="text-[10.5px] font-extrabold uppercase tracking-[1.4px] text-gray-400 mb-3 flex items-center gap-1.5">
                <Share2 className="w-3.5 h-3.5" />
                <span>Share This Hotel</span>
              </p>
              <div className="flex gap-2.5 flex-wrap">
                <a
                  href={`https://wa.me/?text=${whatsappText}`}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="fd-share-btn"
                >
                  WhatsApp
                </a>
                <button
                  type="button"
                  onClick={handleCopyLink}
                  className="fd-share-btn"
                >
                  {copied ? (
                    <>
                      <Check className="w-3.5 h-3.5 text-emerald-600" />
                      <span>Copied!</span>
                    </>
                  ) : (
                    <>
                      <Copy className="w-3.5 h-3.5" />
                      <span>Copy Link</span>
                    </>
                  )}
                </button>
              </div>
            </div>
          </aside>
        </div>
      </section>

      {/* Connected / Nearby Properties Section */}
      {nearbyHotels.length > 0 && (
        <section className="fd-more-section">
          <div className="max-w-[1320px] mx-auto">
            <div className="flex flex-wrap items-end justify-between gap-4 mb-9">
              <div>
                <span className="font-['Great_Vibes',cursive] text-xl text-[#041126] block mb-0.5">
                  Continue Exploring
                </span>
                <h2 className="text-2xl sm:text-4xl font-black text-[#041126] tracking-tight">
                  More Hotels in{" "}
                  {isDomestic
                    ? hotel.city
                    : hotel.countryTag || hotel.continent}
                </h2>
              </div>
              <Link
                href={hubHref}
                className="inline-flex items-center gap-2 px-5 py-2.5 rounded-full border border-[#041126]/20 text-xs font-bold text-[#041126] hover:bg-[#041126] hover:text-white transition-colors"
              >
                <span>View All {isDomestic ? "Domestic" : "International"}</span>
                <ArrowRight className="w-3.5 h-3.5" />
              </Link>
            </div>

            <div className="fd-rel-grid">
              {nearbyHotels.map((item) => (
                <Link
                  key={item.slug}
                  href={getHotelDetailHref(item)}
                  className="group rounded-2xl overflow-hidden bg-white border border-[#041126]/10 shadow-sm hover:shadow-xl hover:-translate-y-1 transition-all flex flex-col"
                >
                  <div className="relative aspect-[16/10] bg-gray-100 overflow-hidden">
                    <img
                      src={item.primaryImage}
                      alt={item.name}
                      loading="lazy"
                      className="w-full h-full object-cover transition-transform duration-500 group-hover:scale-105"
                    />
                  </div>
                  <div className="p-4 flex-1 flex flex-col justify-between">
                    <div>
                      <p className="text-[11px] font-semibold text-gray-400 flex items-center gap-1 mb-1">
                        <MapPin className="w-3 h-3 text-[#041126] shrink-0" />
                        <span className="truncate">{item.location}</span>
                      </p>
                      <h3 className="text-sm font-extrabold text-[#041126] leading-snug line-clamp-2">
                        {item.name}
                      </h3>
                    </div>
                    <p className="text-xs font-bold text-[#041126] mt-3 inline-flex items-center gap-1">
                      View Detail <ArrowRight className="w-3 h-3" />
                    </p>
                  </div>
                </Link>
              ))}
            </div>
          </div>
        </section>
      )}

      {/* Fullscreen Lightbox Modal */}
      {lightboxOpen && (
        <div
          ref={lightboxRef}
          tabIndex={-1}
          role="dialog"
          aria-modal="true"
          aria-label={`${hotel.name} photo gallery`}
          className="fixed inset-0 z-[700] bg-[#041126]/95 backdrop-blur-md text-white flex flex-col justify-between p-5 sm:p-10 focus:outline-none"
        >
          <div className="flex items-center justify-between gap-4">
            <p className="text-xs font-bold uppercase tracking-wider text-white/80">
              {hotel.name} — {activeSlide + 1} / {slides.length}
            </p>
            <button
              type="button"
              onClick={() => setLightboxOpen(false)}
              aria-label="Close enlarged gallery"
              className="w-10 h-10 rounded-full border border-white/25 flex items-center justify-center hover:bg-white hover:text-[#041126] transition-colors cursor-pointer"
            >
              <X className="w-5 h-5" />
            </button>
          </div>

          <div className="relative flex-1 my-4 flex items-center justify-center max-h-[75vh]">
            <img
              src={slides[activeSlide] || hotel.primaryImage}
              alt={`${hotel.name} enlarged photograph ${activeSlide + 1}`}
              className="max-h-full max-w-full object-contain rounded-xl"
            />
          </div>

          <div className="flex items-center justify-between gap-4 border-t border-white/15 pt-4">
            <Link
              href={hubHref}
              className="inline-flex items-center gap-2 text-xs font-semibold text-white/80 hover:text-white"
            >
              <ArrowLeft className="w-3.5 h-3.5" /> Back to {hubLabel}
            </Link>
            {slides.length > 1 && (
              <div className="flex items-center gap-3">
                <button
                  type="button"
                  onClick={() =>
                    setActiveSlide(
                      (i) => (i - 1 + slides.length) % slides.length
                    )
                  }
                  aria-label="Previous photo"
                  className="w-10 h-10 rounded-full border border-white/30 flex items-center justify-center hover:bg-white hover:text-[#041126] cursor-pointer"
                >
                  <ChevronLeft className="w-4 h-4" />
                </button>
                <button
                  type="button"
                  onClick={() =>
                    setActiveSlide((i) => (i + 1) % slides.length)
                  }
                  aria-label="Next photo"
                  className="w-10 h-10 rounded-full border border-white/30 flex items-center justify-center hover:bg-white hover:text-[#041126] cursor-pointer"
                >
                  <ChevronRight className="w-4 h-4" />
                </button>
              </div>
            )}
          </div>
        </div>
      )}
    </div>
  );
}
