import React from "react";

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
  const strokeColor = light ? "#FFFFFF" : "#1A1A1A";

  return (
    <span className={`inline-flex items-center gap-3 select-none ${className}`}>
      {/* Original minimalist architectural arch & compass emblem */}
      <svg
        width="26"
        height="26"
        viewBox="0 0 28 28"
        fill="none"
        xmlns="http://www.w3.org/2000/svg"
        aria-hidden="true"
        className="shrink-0"
      >
        <rect
          x="2"
          y="2"
          width="24"
          height="24"
          stroke={strokeColor}
          strokeWidth="1"
        />
        <path
          d="M8 22V13.5C8 10.1863 10.6863 7.5 14 7.5C17.3137 7.5 20 10.1863 20 13.5V22"
          stroke={strokeColor}
          strokeWidth="1"
        />
        <line x1="14" y1="5" x2="14" y2="22" stroke={strokeColor} strokeWidth="0.9" />
        <line x1="6" y1="15" x2="22" y2="15" stroke={strokeColor} strokeWidth="0.8" />
      </svg>
      <span className="flex flex-col leading-none">
        <span
          className={`font-serif text-[1.28rem] md:text-[1.42rem] tracking-[0.26em] font-normal uppercase ${
            light ? "text-white" : "text-[#1A1A1A]"
          }`}
        >
          AURELIA
        </span>
        {showSubtitle && (
          <span
            className={`text-[0.55rem] tracking-[0.3em] uppercase mt-1 ${
              light ? "text-white/75" : "text-[#6B6B6B]"
            }`}
          >
            Hotels · Resorts · Voyages
          </span>
        )}
      </span>
    </span>
  );
}
