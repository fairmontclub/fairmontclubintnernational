"use client";

import React, { useEffect, useRef, useState } from "react";
import Link from "next/link";
import { ResilientImage } from "@/components/ResilientImage";
import "./explore-world.css";

interface CounterSpec {
  id: string;
  target: number;
  decimals: number;
  suffix: string;
  label: string;
}

const STATS: CounterSpec[] = [
  { id: "clients", target: 29, decimals: 0, suffix: "K", label: "Happy Clients" },
  { id: "countries", target: 120, decimals: 0, suffix: "+", label: "Countries" },
  { id: "destinations", target: 6, decimals: 0, suffix: "K", label: "Destinations" },
  { id: "vacations", target: 1.2, decimals: 1, suffix: "K", label: "Vacation Options" },
  { id: "airlines", target: 10, decimals: 0, suffix: "+", label: "Airlines" },
];

function formatCounter(value: number, decimals: number, suffix: string): string {
  const num = decimals > 0 ? value.toFixed(decimals) : Math.round(value).toString();
  return `${num}${suffix}`;
}

export function ExploreWorldSection() {
  const counterSectionRef = useRef<HTMLElement | null>(null);
  const [progress, setProgress] = useState(0);
  const [started, setStarted] = useState(false);

  useEffect(() => {
    const mq = window.matchMedia("(prefers-reduced-motion: reduce)");
    if (mq.matches) {
      setProgress(1);
      setStarted(true);
      return;
    }

    const node = counterSectionRef.current;
    if (!node) return;

    const triggerIfVisible = () => {
      const rect = node.getBoundingClientRect();
      if (rect.top < window.innerHeight * 0.95 && rect.bottom > 0) {
        setStarted(true);
        return true;
      }
      return false;
    };

    if (triggerIfVisible()) return;

    const observer = new IntersectionObserver(
      (entries) => {
        if (entries[0]?.isIntersecting) {
          setStarted(true);
          observer.disconnect();
        }
      },
      { threshold: 0.1 }
    );
    observer.observe(node);
    return () => observer.disconnect();
  }, []);

  useEffect(() => {
    if (!started) return;
    let rafId = 0;
    const duration = 1200;
    const startTime = performance.now();

    const tick = (now: number) => {
      const elapsed = now - startTime;
      const t = Math.min(1, elapsed / duration);
      // Smooth ease-out cubic curve from 0 up to each target without resetting startTime
      const eased = 1 - Math.pow(1 - t, 3);
      setProgress(eased);
      if (t < 1) {
        rafId = requestAnimationFrame(tick);
      } else {
        setProgress(1);
      }
    };

    rafId = requestAnimationFrame(tick);
    return () => cancelAnimationFrame(rafId);
  }, [started]);

  const values = STATS.map((s) => formatCounter(s.target * progress, s.decimals, s.suffix));

  return (
    <>
      {/* 1. EXPLORE THE WORLD MEMBERSHIP CTA BANNER */}
      <section className="fm-explore-banner" aria-label="Explore the World Membership">
        <div className="fm-explore-bg">
          <ResilientImage
            slot="explore-world"
            alt="Luxury waterfront palace resort reflecting golden twilight waters"
            sizes="100vw"
            className="h-full w-full object-cover"
          />
        </div>

        <div className="fm-explore-top-fade" aria-hidden="true" />
        <div className="fm-explore-overlay" aria-hidden="true" />

        <div className="fm-explore-content">
          <span className="fm-explore-script">Next Adventure Destination</span>
          <h2 className="fm-explore-heading">
            Premium Holiday Membership
            <br />
            Choose T1 or T2 Plan
          </h2>
          <Link href="/membership" className="fm-explore-btn">
            BOOK YOUR TRIP NOW
            <svg
              viewBox="0 0 24 24"
              fill="none"
              stroke="currentColor"
              strokeWidth="2.5"
              strokeLinecap="round"
              strokeLinejoin="round"
              aria-hidden="true"
            >
              <path d="M5 12h14M12 5l7 7-7 7" />
            </svg>
          </Link>
        </div>

        <div className="fm-explore-watermark" aria-hidden="true">
          EXPLORE THE WORLD
        </div>
      </section>

      {/* 2. FIVE-COLUMN OUTLINED COUNTER STATS STRIP */}
      <section
        ref={counterSectionRef}
        className="fm-counter-section"
        aria-label="Fairmont Club International Reach"
      >
        <div className="fm-counter-inner">
          {/* 1. Happy Clients */}
          <div className="fm-counter-item">
            <div className="fm-counter-icon" aria-hidden="true">
              <svg
                viewBox="0 0 64 64"
                fill="none"
                stroke="currentColor"
                strokeWidth="1.6"
                strokeLinecap="round"
                strokeLinejoin="round"
              >
                <polygon
                  points="12,6 13.5,10.5 18,10.5 14.5,13.5 16,18 12,15 8,18 9.5,13.5 6,10.5 10.5,10.5"
                  strokeWidth="1.4"
                />
                <polygon
                  points="22,4 23.2,7.8 27,7.8 24,10 25.2,14 22,11.8 18.8,14 20,10 17,7.8 20.8,7.8"
                  strokeWidth="1.4"
                />
                <polygon
                  points="32,6 33.5,10.5 38,10.5 34.5,13.5 36,18 32,15 28,18 29.5,13.5 26,10.5 30.5,10.5"
                  strokeWidth="1.4"
                />
                <circle cx="18" cy="34" r="6" />
                <path d="M6,52 Q6,42 18,42 Q30,42 30,52" />
                <circle cx="38" cy="32" r="5" />
                <path d="M28,50 Q28,40 38,40 Q48,40 48,50" />
                <circle cx="50" cy="36" r="4" />
                <path d="M42,52 Q42,45 50,45 Q58,45 58,52" />
              </svg>
            </div>
            <div className="fm-counter-text">
              <span className="fm-counter-watermark">{values[0]}</span>
              <span className="fm-counter-label">{STATS[0].label}</span>
            </div>
          </div>

          {/* 2. Countries */}
          <div className="fm-counter-item">
            <div className="fm-counter-icon" aria-hidden="true">
              <svg
                viewBox="0 0 64 64"
                fill="none"
                stroke="currentColor"
                strokeWidth="1.6"
                strokeLinecap="round"
                strokeLinejoin="round"
              >
                <circle cx="28" cy="32" r="22" />
                <path d="M6,32 Q28,24 50,32" />
                <path d="M8,22 Q28,16 48,22" />
                <path d="M8,42 Q28,48 48,42" />
                <path d="M28,10 Q20,32 28,54" />
                <path d="M28,10 Q36,32 28,54" />
                <circle cx="48" cy="16" r="8" fill="rgba(4,17,38,0.08)" />
                <path d="M48,8 C44,8 41,11 41,15 C41,20 48,26 48,26 C48,26 55,20 55,15 C55,11 52,8 48,8Z" />
                <circle cx="48" cy="15" r="2.5" stroke="white" strokeWidth="1.2" fill="#041126" />
                <path d="M54,10 L60,4 M57,4 L60,4 L60,7" strokeWidth="1.8" />
              </svg>
            </div>
            <div className="fm-counter-text">
              <span className="fm-counter-watermark">{values[1]}</span>
              <span className="fm-counter-label">{STATS[1].label}</span>
            </div>
          </div>

          {/* 3. Destinations */}
          <div className="fm-counter-item">
            <div className="fm-counter-icon" aria-hidden="true">
              <svg
                viewBox="0 0 64 64"
                fill="none"
                stroke="currentColor"
                strokeWidth="1.6"
                strokeLinecap="round"
                strokeLinejoin="round"
              >
                <circle cx="24" cy="34" r="14" />
                <path d="M10,34 H38" />
                <path d="M24,20 C19,24 19,44 24,48" />
                <path d="M24,20 C29,24 29,44 24,48" />
                <path d="M13,27 C19,30 29,30 35,27" />
                <path d="M13,41 C19,38 29,38 35,41" />
                <path d="M46,10 C41,10 37,14 37,19 C37,27 46,35 46,35 C46,35 55,27 55,19 C55,14 51,10 46,10Z" />
                <circle cx="46" cy="19" r="3" />
              </svg>
            </div>
            <div className="fm-counter-text">
              <span className="fm-counter-watermark">{values[2]}</span>
              <span className="fm-counter-label">{STATS[2].label}</span>
            </div>
          </div>

          {/* 4. Vacation Options */}
          <div className="fm-counter-item">
            <div className="fm-counter-icon" aria-hidden="true">
              <svg
                viewBox="0 0 64 64"
                fill="none"
                stroke="currentColor"
                strokeWidth="1.6"
                strokeLinecap="round"
                strokeLinejoin="round"
              >
                <rect x="14" y="16" width="36" height="34" rx="6" />
                <path d="M24,16 V12 C24,8.7 26.7,6 30,6 H34 C37.3,6 40,8.7 40,12 V16" />
                <line x1="14" y1="29" x2="50" y2="29" />
                <line x1="24" y1="23" x2="24" y2="43" />
                <line x1="40" y1="23" x2="40" y2="43" />
                <rect x="28" y="27" width="8" height="4" rx="1.5" fill="rgba(4,17,38,0.12)" />
              </svg>
            </div>
            <div className="fm-counter-text">
              <span className="fm-counter-watermark">{values[3]}</span>
              <span className="fm-counter-label">{STATS[3].label}</span>
            </div>
          </div>

          {/* 5. Airlines */}
          <a
            href="#airline-partners"
            className="fm-counter-item fm-counter-link"
            aria-label="10+ Airlines — view trusted airline arrangements"
          >
            <div className="fm-counter-icon" aria-hidden="true">
              <svg
                viewBox="0 0 64 64"
                fill="none"
                stroke="currentColor"
                strokeWidth="1.6"
                strokeLinecap="round"
                strokeLinejoin="round"
              >
                <path d="M54 14L44 24L50 48L44 52L34 34L22 44L24 52L18 56L14 44L4 40L8 34L16 36L26 24L8 14L12 8L36 14L46 4C49 1 54 1 57 4C60 7 60 12 57 15Z" />
              </svg>
            </div>
            <div className="fm-counter-text">
              <span className="fm-counter-watermark">{values[4]}</span>
              <span className="fm-counter-label">{STATS[4].label}</span>
            </div>
          </a>
        </div>
      </section>
    </>
  );
}
