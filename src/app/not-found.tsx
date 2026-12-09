import React from "react";
import Link from "next/link";

export default function NotFound() {
  return (
    <div className="min-h-[75vh] pt-36 pb-24 px-5 flex flex-col items-center justify-center text-center bg-white">
      <p className="eyebrow text-[#9a8468] mb-3">404 · Sanctuary Not Found</p>
      <h1 className="font-serif text-4xl sm:text-5xl font-light text-[#1a1a1a] mb-4">
        This Destination Is Off Our Map
      </h1>
      <p className="text-sm text-[#555555] max-w-md mb-8 leading-relaxed">
        The page you requested may have moved or belongs to an upcoming phase of our digital portfolio.
      </p>
      <div className="flex flex-wrap items-center justify-center gap-4">
        <Link href="/" className="btn-luxury-dark">
          Return Home
        </Link>
        <Link href="/destinations" className="btn-luxury-outline">
          Explore Destinations
        </Link>
      </div>
    </div>
  );
}
