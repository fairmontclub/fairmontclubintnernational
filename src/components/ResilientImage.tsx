"use client";
/* eslint-disable @next/next/no-img-element */

import React, { useEffect, useState } from "react";
import {
  getFallbackForUrl,
  getUnsplashAsset,
  type UnsplashSlotId,
} from "@/lib/unsplashMedia";

interface ResilientImageProps {
  slot?: UnsplashSlotId;
  src?: string;
  fallbackSrc?: string;
  mobileSrc?: string;
  alt: string;
  fill?: boolean;
  priority?: boolean;
  sizes?: string;
  className?: string;
  style?: React.CSSProperties;
}

export function ResilientImage({
  slot,
  src,
  fallbackSrc,
  mobileSrc,
  alt,
  fill = false,
  priority = false,
  sizes,
  className = "",
  style,
}: ResilientImageProps) {
  const slotAsset = slot ? getUnsplashAsset(slot) : undefined;
  const primarySrc = slotAsset?.url ?? src ?? "";
  const resolvedFallback =
    slotAsset?.fallback ?? fallbackSrc ?? (primarySrc ? getFallbackForUrl(primarySrc) : undefined);
  const resolvedMobile = slotAsset?.mobileUrl ?? mobileSrc;

  const [currentSrc, setCurrentSrc] = useState(primarySrc);
  const [didFallback, setDidFallback] = useState(false);

  useEffect(() => {
    setCurrentSrc(primarySrc);
    setDidFallback(false);
  }, [primarySrc]);

  const handleError = () => {
    if (!didFallback && resolvedFallback && currentSrc !== resolvedFallback) {
      setDidFallback(true);
      setCurrentSrc(resolvedFallback);
    }
  };

  const baseClass = fill ? `absolute inset-0 h-full w-full ${className}` : className;

  return (
    <img
      src={currentSrc}
      srcSet={!didFallback && resolvedMobile ? `${resolvedMobile} 800w, ${primarySrc} 1400w` : undefined}
      sizes={!didFallback && resolvedMobile ? sizes || "100vw" : undefined}
      alt={alt}
      loading={priority ? "eager" : "lazy"}
      decoding="async"
      fetchPriority={priority ? "high" : "auto"}
      onError={handleError}
      className={baseClass}
      style={style}
    />
  );
}
