"use client";

import React, { useCallback, useEffect, useRef, useState } from "react";
import Link from "next/link";
import { AmenityIcon, ChevronRightIcon } from "./SafariIcons";
import type { SafariAccommodation, SafariProperty } from "./types";

interface SafariDetailModalProps {
  stay: { acc: SafariAccommodation; prop: SafariProperty } | null;
  allProperties: SafariProperty[];
  amenityLabels: Record<string, string>;
  onClose: () => void;
  onSelectProperty: (propId: string) => void;
}

export function SafariDetailModal({
  stay,
  allProperties,
  amenityLabels,
  onClose,
  onSelectProperty,
}: SafariDetailModalProps) {
  const [slide, setSlide] = useState(0);
  const panelRef = useRef<HTMLDivElement>(null);
  const closeBtnRef = useRef<HTMLButtonElement>(null);
  const swipeStartX = useRef<number | null>(null);

  const images = stay?.acc.images ?? [];
  const totalSlides = images.length || 1;

  const goSlide = useCallback(
    (n: number) => {
      setSlide(((n % totalSlides) + totalSlides) % totalSlides);
    },
    [totalSlides]
  );

  useEffect(() => {
    setSlide(0);
    if (stay && panelRef.current) {
      panelRef.current.scrollTop = 0;
      const t = setTimeout(() => {
        closeBtnRef.current?.focus({ preventScroll: true });
      }, 60);
      return () => clearTimeout(t);
    }
  }, [stay]);

  useEffect(() => {
    if (!stay) return;
    const prevOverflow = document.body.style.overflow;
    document.body.style.overflow = "hidden";

    const onKeyDown = (e: KeyboardEvent) => {
      if (e.key === "Escape") {
        onClose();
        return;
      }
      if (e.key === "ArrowRight") goSlide(slide + 1);
      if (e.key === "ArrowLeft") goSlide(slide - 1);
      if (e.key === "Tab" && panelRef.current) {
        const focusables = Array.from(
          panelRef.current.querySelectorAll<HTMLElement>("button, a[href], input")
        ).filter((el) => el.offsetParent !== null);
        if (!focusables.length) return;
        if (e.shiftKey && document.activeElement === focusables[0]) {
          e.preventDefault();
          focusables[focusables.length - 1].focus();
        } else if (
          !e.shiftKey &&
          document.activeElement === focusables[focusables.length - 1]
        ) {
          e.preventDefault();
          focusables[0].focus();
        }
      }
    };

    window.addEventListener("keydown", onKeyDown);
    return () => {
      document.body.style.overflow = prevOverflow;
      window.removeEventListener("keydown", onKeyDown);
    };
  }, [stay, slide, goSlide, onClose]);

  if (!stay) return null;

  const { acc, prop } = stay;
  const related = allProperties
    .filter((x) => x.id !== prop.id && x.region === prop.region)
    .slice(0, 3);
  while (related.length < 3) {
    const extra = allProperties.find((x) => x.id !== prop.id && !related.includes(x));
    if (!extra) break;
    related.push(extra);
  }

  const bookingHref = `/stays?safari=${encodeURIComponent(prop.name)}&stay=${encodeURIComponent(acc.name)}`;

  return (
    <div
      className="dm open"
      role="dialog"
      aria-modal="true"
      aria-labelledby="dmTitle"
    >
      <div className="dm-backdrop" onClick={onClose} />
      <div className="dm-panel" ref={panelRef} data-lenis-prevent>
        <div
          className="dm-media"
          onPointerDown={(e) => {
            if (!(e.target as HTMLElement).closest("button")) {
              swipeStartX.current = e.clientX;
            }
          }}
          onPointerUp={(e) => {
            if (swipeStartX.current === null) return;
            const dx = e.clientX - swipeStartX.current;
            swipeStartX.current = null;
            if (Math.abs(dx) > 40) goSlide(slide + (dx < 0 ? 1 : -1));
          }}
        >
          <div
            className="dm-track"
            style={{ transform: `translateX(${-slide * 100}%)` }}
          >
            {images.map((src, i) => (
              <div key={src + i} className={`frame ${i === slide ? "on" : ""}`}>
                <img
                  src={src}
                  alt={`${acc.name} at ${prop.name} — photo ${i + 1}`}
                  loading="lazy"
                  draggable={false}
                />
              </div>
            ))}
          </div>

          <button
            type="button"
            className="dm-arrow prev"
            onClick={() => goSlide(slide - 1)}
            aria-label="Previous photo"
          >
            <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth={2.4}>
              <path d="M15 18l-6-6 6-6" />
            </svg>
          </button>

          <button
            type="button"
            className="dm-arrow next"
            onClick={() => goSlide(slide + 1)}
            aria-label="Next photo"
          >
            <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth={2.4}>
              <path d="M9 18l6-6-6-6" />
            </svg>
          </button>

          <span className="dm-count" aria-live="polite">
            {slide + 1} / {totalSlides}
          </span>

          <div className="dm-dots">
            {images.map((_, i) => (
              <button
                key={i}
                type="button"
                aria-label={`Photo ${i + 1}`}
                aria-current={i === slide}
                onClick={() => goSlide(i)}
              />
            ))}
          </div>

          <div className="dm-top">
            <div className="dm-tools">
              <span title="Lodge stay" aria-label="Lodge stay">
                <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth={1.8}>
                  <path d="M3 18V7M3 14h18v4M21 14v-2a3 3 0 0 0-3-3h-7v5" />
                  <circle cx="7" cy="11" r="2" />
                </svg>
              </span>
              <span title="Game drives" aria-label="Game drives">
                <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth={1.8}>
                  <path d="M2 15h20v-3.5l-2.5-1-2-3.5H7.5L6 10.5l-4 1z" />
                  <circle cx="7" cy="16" r="2" />
                  <circle cx="17" cy="16" r="2" />
                </svg>
              </span>
              <span title="Safari package" aria-label="Safari package">
                <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth={1.8}>
                  <rect x="3" y="7" width="18" height="13" rx="2" />
                  <path d="M8 7V5a2 2 0 0 1 2-2h4a2 2 0 0 1 2 2v2M3 12h18" />
                </svg>
              </span>
            </div>

            <button
              ref={closeBtnRef}
              type="button"
              className="dm-close"
              onClick={onClose}
              aria-label="Close details"
            >
              <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth={2.4}>
                <path d="M6 6l12 12M18 6L6 18" />
              </svg>
            </button>
          </div>
        </div>

        <div className="dm-body">
          <p className="dm-eyebrow">
            {prop.location} — {prop.state}, {prop.country}
          </p>
          <div className="dm-titlerow">
            <h2 id="dmTitle">
              {acc.name}
              <small>{prop.name}</small>
            </h2>
          </div>
          <p className="dm-addr">
            <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth={1.8}>
              <path d="M12 21s-7-6.2-7-11.5A7 7 0 0 1 19 9.5C19 14.8 12 21 12 21z" />
              <circle cx="12" cy="9.5" r="2.5" />
            </svg>
            <span>{prop.address}</span>
          </p>
          <p className="dm-desc">{acc.description}</p>
          <ul className="dm-amen">
            {acc.amenities.map((k) => (
              <li key={k}>
                <AmenityIcon amenityKey={k} />
                {amenityLabels[k] || k}
              </li>
            ))}
          </ul>

          <Link href={bookingHref} className="btn dm-book">
            Book This Stay{" "}
            <span className="bi">
              <ChevronRightIcon />
            </span>
          </Link>

          <hr className="dm-hr" />
          <h3 className="dm-h3">Explore Related Destinations</h3>
          <div className="dm-related">
            {related.map((r) => (
              <button
                key={r.id}
                type="button"
                className="rel"
                onClick={() => {
                  onClose();
                  onSelectProperty(r.id);
                }}
              >
                <div className="frame">
                  <img src={r.image} alt={r.name} loading="lazy" draggable={false} />
                  <span className="badge">{r.location}</span>
                </div>
                <span className="rel-body">
                  <b>{r.name}</b>
                  <span>
                    Explore <ChevronRightIcon strokeWidth={2.2} />
                  </span>
                </span>
              </button>
            ))}
          </div>
        </div>
      </div>
    </div>
  );
}
