"use client";

import React, { useEffect, useRef, useState } from "react";
import { useRouter } from "next/navigation";
import { Calendar, ChevronDown, MapPin, Users } from "lucide-react";
import { PROPERTIES } from "@/data/properties";

export function BookingSearchBar() {
  const router = useRouter();
  const [destination, setDestination] = useState<string>("");
  const [checkIn, setCheckIn] = useState<string>("2027-06-12");
  const [checkOut, setCheckOut] = useState<string>("2027-06-16");
  const [adults, setAdults] = useState<number>(2);
  const [children, setChildren] = useState<number>(0);
  const [suites, setSuites] = useState<number>(1);

  const [destOpen, setDestOpen] = useState(false);
  const [guestsOpen, setGuestsOpen] = useState(false);

  const containerRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    const handleOutside = (e: MouseEvent) => {
      if (containerRef.current && !containerRef.current.contains(e.target as Node)) {
        setDestOpen(false);
        setGuestsOpen(false);
      }
    };
    document.addEventListener("mousedown", handleOutside);
    return () => document.removeEventListener("mousedown", handleOutside);
  }, []);

  const selectedProperty = PROPERTIES.find((p) => p.slug === destination);

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    const params = new URLSearchParams();
    if (destination) params.set("destination", destination);
    if (checkIn) params.set("checkIn", checkIn);
    if (checkOut) params.set("checkOut", checkOut);
    params.set("adults", String(adults));
    params.set("children", String(children));
    params.set("suites", String(suites));
    router.push(`/stays?${params.toString()}`);
  };

  return (
    <div ref={containerRef} className="w-full max-w-[1200px] mx-auto">
      <form
        onSubmit={handleSubmit}
        className="bg-white text-[#1a1a1a] border border-[#d8d4cd] grid grid-cols-1 md:grid-cols-12 divide-y md:divide-y-0 md:divide-x divide-[#e5e2dc] shadow-sm"
      >
        {/* Destination Selector */}
        <div className="md:col-span-4 relative">
          <button
            type="button"
            onClick={() => {
              setDestOpen((prev) => !prev);
              setGuestsOpen(false);
            }}
            className="w-full h-full px-5 py-4 text-left flex items-center justify-between gap-3 hover:bg-[#faf9f7] transition-colors"
          >
            <div className="min-w-0">
              <span className="block text-[10px] uppercase tracking-[0.2em] text-[#6b6b6b] mb-1">
                Destination or Sanctuary
              </span>
              <span className="flex items-center gap-2 font-serif text-lg text-[#1a1a1a] truncate">
                <MapPin className="w-3.5 h-3.5 text-[#9a8468] shrink-0" />
                <span className="truncate">
                  {selectedProperty ? selectedProperty.name : "All Global Sanctuaries"}
                </span>
              </span>
            </div>
            <ChevronDown
              className={`w-4 h-4 text-[#6b6b6b] shrink-0 transition-transform ${
                destOpen ? "rotate-180" : ""
              }`}
            />
          </button>

          {destOpen && (
            <div className="absolute left-0 right-0 bottom-full mb-1 md:bottom-auto md:top-full md:mt-1 bg-white border border-[#d8d4cd] max-h-72 overflow-y-auto z-40 shadow-md">
              <button
                type="button"
                onClick={() => {
                  setDestination("");
                  setDestOpen(false);
                }}
                className={`w-full text-left px-5 py-3 text-sm hover:bg-[#f4f2ef] transition-colors border-b border-[#e5e2dc] ${
                  destination === "" ? "bg-[#f4f2ef] font-medium" : ""
                }`}
              >
                All Global Sanctuaries
              </button>
              {PROPERTIES.map((prop) => (
                <button
                  key={prop.slug}
                  type="button"
                  onClick={() => {
                    setDestination(prop.slug);
                    setDestOpen(false);
                  }}
                  className={`w-full text-left px-5 py-3 hover:bg-[#f4f2ef] transition-colors flex items-center justify-between gap-3 ${
                    destination === prop.slug ? "bg-[#f4f2ef]" : ""
                  }`}
                >
                  <div>
                    <span className="block font-serif text-base text-[#1a1a1a]">
                      {prop.name}
                    </span>
                    <span className="block text-[11px] text-[#6b6b6b]">
                      {prop.location}, {prop.country}
                    </span>
                  </div>
                  <span className="text-[10px] uppercase tracking-[0.16em] text-[#9a8468] shrink-0">
                    ${prop.startingRateUsd.toLocaleString()}+
                  </span>
                </button>
              ))}
            </div>
          )}
        </div>

        {/* Dates */}
        <div className="md:col-span-4 grid grid-cols-2 divide-x divide-[#e5e2dc]">
          <div className="px-4 py-3.5 hover:bg-[#faf9f7] transition-colors">
            <label
              htmlFor="hero-checkin"
              className="block text-[10px] uppercase tracking-[0.2em] text-[#6b6b6b] mb-1"
            >
              Check-In
            </label>
            <div className="flex items-center gap-2">
              <Calendar className="w-3.5 h-3.5 text-[#9a8468] shrink-0 hidden sm:block" />
              <input
                id="hero-checkin"
                type="date"
                value={checkIn}
                onChange={(e) => setCheckIn(e.target.value)}
                className="w-full bg-transparent text-xs sm:text-sm font-medium text-[#1a1a1a] focus:outline-none cursor-pointer"
              />
            </div>
          </div>

          <div className="px-4 py-3.5 hover:bg-[#faf9f7] transition-colors">
            <label
              htmlFor="hero-checkout"
              className="block text-[10px] uppercase tracking-[0.2em] text-[#6b6b6b] mb-1"
            >
              Check-Out
            </label>
            <div className="flex items-center gap-2">
              <Calendar className="w-3.5 h-3.5 text-[#9a8468] shrink-0 hidden sm:block" />
              <input
                id="hero-checkout"
                type="date"
                value={checkOut}
                min={checkIn}
                onChange={(e) => setCheckOut(e.target.value)}
                className="w-full bg-transparent text-xs sm:text-sm font-medium text-[#1a1a1a] focus:outline-none cursor-pointer"
              />
            </div>
          </div>
        </div>

        {/* Guests & Suites */}
        <div className="md:col-span-2 relative">
          <button
            type="button"
            onClick={() => {
              setGuestsOpen((prev) => !prev);
              setDestOpen(false);
            }}
            className="w-full h-full px-5 py-4 text-left flex items-center justify-between gap-2 hover:bg-[#faf9f7] transition-colors"
          >
            <div>
              <span className="block text-[10px] uppercase tracking-[0.2em] text-[#6b6b6b] mb-1">
                Guests
              </span>
              <span className="flex items-center gap-1.5 text-sm font-medium text-[#1a1a1a]">
                <Users className="w-3.5 h-3.5 text-[#9a8468]" />
                <span>
                  {adults + children} · {suites} {suites === 1 ? "Suite" : "Suites"}
                </span>
              </span>
            </div>
            <ChevronDown
              className={`w-4 h-4 text-[#6b6b6b] shrink-0 transition-transform ${
                guestsOpen ? "rotate-180" : ""
              }`}
            />
          </button>

          {guestsOpen && (
            <div className="absolute right-0 bottom-full mb-1 md:bottom-auto md:top-full md:mt-1 w-72 bg-white border border-[#d8d4cd] p-5 z-40 shadow-md space-y-4">
              {[
                { label: "Adults", value: adults, set: setAdults, min: 1, max: 8 },
                { label: "Children", value: children, set: setChildren, min: 0, max: 6 },
                { label: "Suites / Villas", value: suites, set: setSuites, min: 1, max: 4 },
              ].map((row) => (
                <div key={row.label} className="flex items-center justify-between">
                  <span className="text-xs uppercase tracking-[0.16em] text-[#1a1a1a]">
                    {row.label}
                  </span>
                  <div className="flex items-center gap-3">
                    <button
                      type="button"
                      onClick={() => row.set(Math.max(row.min, row.value - 1))}
                      className="w-7 h-7 border border-[#d8d4cd] flex items-center justify-center text-sm hover:bg-[#f4f2ef]"
                      aria-label={`Decrease ${row.label}`}
                    >
                      −
                    </button>
                    <span className="w-5 text-center text-sm font-medium">
                      {row.value}
                    </span>
                    <button
                      type="button"
                      onClick={() => row.set(Math.min(row.max, row.value + 1))}
                      className="w-7 h-7 border border-[#d8d4cd] flex items-center justify-center text-sm hover:bg-[#f4f2ef]"
                      aria-label={`Increase ${row.label}`}
                    >
                      +
                    </button>
                  </div>
                </div>
              ))}
              <button
                type="button"
                onClick={() => setGuestsOpen(false)}
                className="w-full py-2.5 bg-[#0a0a0a] text-white text-[10px] uppercase tracking-[0.2em]"
              >
                Apply
              </button>
            </div>
          )}
        </div>

        {/* Submit CTA */}
        <div className="md:col-span-2">
          <button
            type="submit"
            className="w-full h-full min-h-[64px] bg-[#0a0a0a] text-white text-[11px] font-medium uppercase tracking-[0.22em] hover:bg-[#2b2b2b] transition-colors px-4 cursor-pointer"
          >
            Check Rates
          </button>
        </div>
      </form>
    </div>
  );
}
