import React from "react";
import Image from "next/image";

interface BrandMarkProps {
  className?: string;
  light?: boolean;
  showSubtitle?: boolean;
}

export function BrandMark({
  className = "",
  light = false,
  showSubtitle = false,
}: BrandMarkProps) {
  const src = light
    ? "/images/fairmont-logo-light.png"
    : "/images/fairmont-logo-dark.png";

  return (
    <span className={`inline-flex items-center select-none ${className}`}>
      <Image
        src={src}
        alt="Fairmont Club International"
        width={1612}
        height={385}
        priority={light}
        className={`w-auto object-contain ${
          showSubtitle ? "h-12 sm:h-14" : "h-9 sm:h-11"
        }`}
      />
    </span>
  );
}
