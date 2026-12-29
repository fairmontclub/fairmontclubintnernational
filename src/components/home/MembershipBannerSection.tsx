"use client";

import React, { useEffect, useRef, useState } from "react";
import Link from "next/link";
import { MEMBERSHIP_BANNER } from "@/data/membershipCatalog";
import { ResilientImage } from "@/components/ResilientImage";
import "@/components/membership/membership-fern.css";

export function MembershipBannerSection() {
  const [videoFailed, setVideoFailed] = useState(false);
  const [videoReady, setVideoReady] = useState(false);
  const [shouldLoadVideo, setShouldLoadVideo] = useState(false);
  const sectionRef = useRef<HTMLElement>(null);
  const videoRef = useRef<HTMLVideoElement>(null);

  useEffect(() => {
    const node = sectionRef.current;
    if (!node) return;
    const observer = new IntersectionObserver(
      (entries) => {
        if (entries[0]?.isIntersecting) {
          setShouldLoadVideo(true);
          observer.disconnect();
        }
      },
      { rootMargin: "350px" }
    );
    observer.observe(node);
    return () => observer.disconnect();
  }, []);

  useEffect(() => {
    if (!shouldLoadVideo || !videoRef.current) return;
    videoRef.current.load();
    videoRef.current.play().catch(() => {});
  }, [shouldLoadVideo]);

  return (
    <section ref={sectionRef} className="fm-home-banner" aria-label="Membership Plans Overview">
      <div className="fm-home-banner-wrap">
        <div className="fm-deal-banner">
          <div className="fm-deal-left">
            <div className="fm-deal-deco" aria-hidden="true">
              <svg viewBox="0 0 200 200" fill="white">
                <circle cx="100" cy="100" r="95" stroke="white" strokeWidth="2" fill="none" />
                <circle cx="100" cy="100" r="70" stroke="white" strokeWidth="1" fill="none" />
                <circle cx="100" cy="100" r="45" stroke="white" strokeWidth="1" fill="none" />
                <polygon points="100,5 107,95 100,100 93,95" fill="white" opacity="0.8" />
                <polygon points="100,195 107,105 100,100 93,105" fill="white" opacity="0.5" />
                <polygon points="5,100 95,107 100,100 95,93" fill="white" opacity="0.5" />
                <polygon points="195,100 105,107 100,100 105,93" fill="white" opacity="0.8" />
              </svg>
            </div>

            <span className="fm-deal-sub">{MEMBERSHIP_BANNER.subtitle}</span>
            <h2 className="fm-deal-heading">{MEMBERSHIP_BANNER.heading}</h2>
            <Link href={MEMBERSHIP_BANNER.ctaHref} className="fm-deal-btn">
              {MEMBERSHIP_BANNER.ctaLabel}
              <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.5">
                <path d="M5 12h14M12 5l7 7-7 7" />
              </svg>
            </Link>
          </div>

          <div className="fm-deal-right">
            <ResilientImage
              src={MEMBERSHIP_BANNER.image}
              fallbackSrc={MEMBERSHIP_BANNER.fallbackImage}
              alt="Scenic horizon highlighting global holiday membership access"
              fill
              sizes="(max-width: 1024px) 100vw, 55vw"
              className="object-cover object-center"
            />
            {!videoFailed && (
              <video
                ref={videoRef}
                src={shouldLoadVideo ? MEMBERSHIP_BANNER.video : undefined}
                poster={MEMBERSHIP_BANNER.image}
                autoPlay={shouldLoadVideo}
                muted
                loop
                playsInline
                preload="none"
                onCanPlay={() => setVideoReady(true)}
                onError={() => setVideoFailed(true)}
                aria-label="Live travel destination video showcasing global holiday membership access"
                style={{
                  position: "relative",
                  zIndex: 1,
                  opacity: videoReady ? 1 : 0,
                  transition: "opacity 0.6s ease",
                }}
              />
            )}
            <div className="fm-deal-script-overlay">
              <div className="fm-deal-script-line">{MEMBERSHIP_BANNER.scriptLine1}</div>
              <div className="fm-deal-script-line">{MEMBERSHIP_BANNER.scriptLine2}</div>
              <div className="fm-deal-script-underline" />
            </div>
          </div>
        </div>
      </div>
    </section>
  );
}
