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
      {/* Minimalist architectural arch & club monogram emblem */}
      <svg
        width="28"
        height="28"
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
          d="M8.5 22V13.5C8.5 10.4624 10.9624 8 14 8C17.0376 8 19.5 10.4624 19.5 13.5V22"
          stroke={strokeColor}
          strokeWidth="1"
        />
        <line x1="14" y1="5.5" x2="14" y2="22" stroke={strokeColor} strokeWidth="0.9" />
        <line x1="6.5" y1="14.5" x2="21.5" y2="14.5" stroke={strokeColor} strokeWidth="0.8" />
      </svg>
      <span className="flex flex-col leading-none text-left">
        <span
          className={`font-serif text-[1.15rem] sm:text-[1.32rem] tracking-[0.24em] font-normal uppercase whitespace-nowrap ${
            light ? "text-white" : "text-[#1A1A1A]"
          }`}
        >
          FAIRMONT CLUB
        </span>
        {showSubtitle && (
          <span
            className={`text-[0.55rem] tracking-[0.38em] uppercase mt-1 ${
              light ? "text-white/75" : "text-[#6B6B6B]"
            }`}
          >
            International
          </span>
        )}
      </span>
    </span>
  );
}
