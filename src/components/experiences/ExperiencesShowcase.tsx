"use client";

import React, { useMemo, useState } from "react";
import Link from "next/link";
import {
  ArrowRight,
  CalendarHeart,
  Clock,
  MapPin,
  ShieldCheck,
  Sparkles,
  Utensils,
} from "lucide-react";
import { ResilientImage } from "@/components/ResilientImage";
import type { UnsplashSlotId } from "@/lib/unsplashMedia";

type ExperienceCategory =
  | "All Experiences"
  | "Candlelight Dinners"
  | "Parties & Sundowners"
  | "Weddings & Marriage Events"
  | "Wellness & Cultural";

interface CelebrationExperience {
  id: string;
  anchorId?: string;
  title: string;
  category: Exclude<ExperienceCategory, "All Experiences">;
  location: string;
  timing: string;
  description: string;
  highlights: string[];
  slot: UnsplashSlotId;
}

const CATEGORIES: ExperienceCategory[] = [
  "All Experiences",
  "Candlelight Dinners",
  "Parties & Sundowners",
  "Weddings & Marriage Events",
  "Wellness & Cultural",
];

const CELEBRATION_EXPERIENCES: CelebrationExperience[] = [
  {
    id: "beachside-candlelight-dinner",
    anchorId: "culinary",
    title: "Beachside & Cliffside Candlelight Dinner",
    category: "Candlelight Dinners",
    location: "Goa · Maldives · Amalfi · Bali",
    timing: "Evening · 3 Hours",
    description:
      "Intimate sunset five-course chef tasting menu on a private sandy shore or cliff terrace dressed with warm lanterns, fresh florals, and dedicated butler service.",
    highlights: [
      "5-course customized gourmet menu",
      "Candle & floral cabana styling",
      "Private butler & acoustic music option",
    ],
    slot: "exp-dining",
  },
  {
    id: "romantic-pier-proposal-dining",
    title: "Lagoon Pier Romantic & Anniversary Dinner",
    category: "Candlelight Dinners",
    location: "Udaipur · Maldives · Kerala Backwaters",
    timing: "Twilight · 2.5 – 3 Hours",
    description:
      "Bespoke couple dining on overwater timber piers or lakeside pavilions tailored for proposals, honeymoons, and milestone wedding anniversaries.",
    highlights: [
      "Private lakeside or lagoon table",
      "Custom celebration cake & toast",
      "Photographer & floral arch add-on",
    ],
    slot: "membership-extra-bottom",
  },
  {
    id: "royal-destination-weddings",
    title: "Royal Destination Weddings & Marriage Events",
    category: "Weddings & Marriage Events",
    location: "Udaipur · Jaipur · Goa · Jim Corbett",
    timing: "2 – 4 Day Celebrations",
    description:
      "End-to-end palace courtyard, heritage fort, and beachfront mandap wedding coordination with full guest room blocks, airport pickups, and hospitality desks.",
    highlights: [
      "Heritage palace & beach mandap venues",
      "Guest room inventory & VIP suites",
      "Dedicated hospitality & transfer desk",
    ],
    slot: "explore-world",
  },
  {
    id: "sangeet-mehendi-reception",
    title: "Sangeet, Mehendi, Haldi & Grand Reception Galas",
    category: "Weddings & Marriage Events",
    location: "Rajasthan · Goa · Mussoorie · Thailand",
    timing: "Multi-Event Packages",
    description:
      "Curated daytime poolside Haldi and Mehendi lawns paired with grand evening Sangeet stages, royal Baraat welcomes, and banquet receptions.",
    highlights: [
      "Poolside Haldi & Mehendi setups",
      "Grand banquet & open-lawn stages",
      "Multi-cuisine wedding catering partner",
    ],
    slot: "commitment-estate",
  },
  {
    id: "private-yacht-sundowner-party",
    title: "Private Yacht Parties & Sunset Sundowners",
    category: "Parties & Sundowners",
    location: "Mumbai · Goa · Dubai · Phuket",
    timing: "Sunset & Night · 4 Hours",
    description:
      "Host birthdays, bachelor/bachelorette evenings, or milestone group parties aboard luxury yachts with DJ consoles, live grills, and coastal skyline views.",
    highlights: [
      "Private yacht deck & sound setup",
      "Cocktail & mocktail bar service",
      "Live chef grazing platters",
    ],
    slot: "header-featured-2",
  },
  {
    id: "poolside-gala-cocktail-night",
    title: "Poolside DJ Nights, Bonfires & Celebration Parties",
    category: "Parties & Sundowners",
    location: "Jaipur · Manali · Goa · Lonavala",
    timing: "Evening · 4 – 5 Hours",
    description:
      "Exclusive resort lawn galas, winter bonfire acoustic lounges, corporate offsites, and family milestone celebrations with private dining decks.",
    highlights: [
      "Private poolside or garden zone",
      "Live DJ, bonfire & warm lighting",
      "Curated buffet & beverage packages",
    ],
    slot: "membership-contact",
  },
  {
    id: "couples-thermal-wellness-ritual",
    anchorId: "wellness",
    title: "Couples Thermal Sanctuary & Spa Retreats",
    category: "Wellness & Cultural",
    location: "Rishikesh · St. Moritz · Kyoto · Bali",
    timing: "Half-Day Ritual",
    description:
      "Restorative geothermal mineral baths, private couple suites, sound-healing sessions, and serene mountain or garden wellness escapes.",
    highlights: [
      "Private couple spa pavilion",
      "Aromatherapy & hydrotherapy circuit",
      "Herbal tea & wellness refreshments",
    ],
    slot: "exp-wellness",
  },
  {
    id: "cultural-courtyard-soiree",
    title: "Royal Courtyard Folk & Heritage Evenings",
    category: "Wellness & Cultural",
    location: "Jodhpur · Udaipur · Kyoto · Marrakech",
    timing: "Evening · 3 Hours",
    description:
      "Private heritage palace tours, traditional music and dance evenings under courtyard arches, and regional royal thali or chef-table dining.",
    highlights: [
      "After-hours heritage courtyard access",
      "Live classical & folk ensembles",
      "Curated regional tasting dinner",
    ],
    slot: "exp-culture",
  },
  {
    id: "honeymoon-cabana-celebration",
    title: "Honeymoon Proposal Cabana & Suite Styling",
    category: "Candlelight Dinners",
    location: "Maldives · Goa · Bali · Udaipur",
    timing: "Sunset to Late Evening",
    description:
      "Surprise proposal setups, honeymoon rose-petal suite turn-downs, private starlight beach cabanas, and romantic sunset champagne dinners.",
    highlights: [
      "Custom floral & candle suite decor",
      "Private beachfront or rooftop cabana",
      "Celebration cake, toast & photo add-on",
    ],
    slot: "res-villa-1",
  },
];

export function ExperiencesShowcase() {
  const [selectedCategory, setSelectedCategory] =
    useState<ExperienceCategory>("All Experiences");

  const filtered = useMemo(() => {
    if (selectedCategory === "All Experiences") return CELEBRATION_EXPERIENCES;
    return CELEBRATION_EXPERIENCES.filter((e) => e.category === selectedCategory);
  }, [selectedCategory]);

  return (
    <div className="min-h-screen bg-[#faf8f4] text-[#141b2d] pt-24 lg:pt-28 pb-24">
      {/* Full-Width Autoplay Video Hero */}
      <section className="relative min-h-[68vh] w-full overflow-hidden flex items-end bg-[#141b2d] text-white border-b border-[#b08d57]/30 py-14 sm:py-20">
        <video
          src="/videos/hero-luxury-suite.mp4"
          autoPlay
          muted
          loop
          playsInline
          preload="auto"
          className="absolute inset-0 h-full w-full object-cover object-center"
        />
        <div
          aria-hidden="true"
          className="absolute inset-0 bg-gradient-to-t from-[#0d1322]/92 via-[#141b2d]/68 to-black/38"
        />
        <div className="relative z-10 max-w-[1320px] w-full mx-auto px-5 sm:px-8 lg:px-12">
          <div className="inline-flex items-center gap-2 rounded-full border border-[#d6b884]/40 bg-white/5 px-4 py-1.5 text-[10px] font-semibold uppercase tracking-[0.22em] text-[#f0dfc2] mb-5">
            <CalendarHeart className="w-3.5 h-3.5 text-[#d6b884]" />
            <span>Inspired For You · Private Celebrations</span>
          </div>

          <h1 className="font-serif text-4xl sm:text-5xl lg:text-6xl font-light text-white max-w-3xl leading-[1.08] mb-5">
            Candlelight Dinners, Parties &amp; Destination Weddings
          </h1>

          <p className="text-sm sm:text-base text-[#cbd5e1] max-w-2xl leading-relaxed mb-8">
            From romantic beachfront candlelight dinners and sunset yacht parties to royal palace marriage events, Haldi–Sangeet celebrations, and private gala nights—curated effortlessly by Fairmont Club International.
          </p>

          <div className="flex flex-wrap items-center gap-4">
            <Link
              href="/stays?package=Private+Event+or+Candlelight+Dinner&type=Experience"
              className="btn-luxury-light inline-flex items-center gap-2"
            >
              <span>Plan Your Event</span>
              <ArrowRight className="w-4 h-4" />
            </Link>
            <Link
              href="/activities"
              className="rounded-full border border-white/30 bg-white/5 px-6 py-3 text-[11px] font-medium uppercase tracking-[0.2em] text-white hover:bg-white hover:text-[#141b2d] transition-colors"
            >
              Explore Adventures &amp; Activities
            </Link>
          </div>
        </div>
      </section>

      {/* Filter Bar & Curated Grid */}
      <div className="max-w-[1320px] mx-auto px-5 sm:px-8 lg:px-12 mt-10">
        <div className="flex flex-wrap items-center justify-between gap-4 mb-8">
          <div className="flex flex-wrap gap-2">
            {CATEGORIES.map((cat) => {
              const active = selectedCategory === cat;
              return (
                <button
                  key={cat}
                  type="button"
                  onClick={() => setSelectedCategory(cat)}
                  className={`px-4 py-2.5 rounded-xl text-xs font-semibold uppercase tracking-[0.12em] border transition-all cursor-pointer ${
                    active
                      ? "bg-[#141b2d] text-white border-[#141b2d] shadow-sm"
                      : "bg-white text-[#475569] border-[#e6dfd3] hover:border-[#b08d57]"
                  }`}
                >
                  {cat}
                </button>
              );
            })}
          </div>

          <span className="inline-flex items-center gap-1.5 text-xs font-medium text-[#64748b]">
            <Utensils className="w-3.5 h-3.5 text-[#b08d57]" />
            Showing {filtered.length} curated experiences
          </span>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-7">
          {filtered.map((item) => (
            <article
              key={item.id}
              id={item.anchorId}
              className="group bg-white rounded-2xl border border-[#e6dfd3] overflow-hidden shadow-[0_10px_30px_rgba(20,27,45,0.05)] hover:shadow-[0_18px_45px_rgba(20,27,45,0.1)] transition-all duration-300 flex flex-col scroll-mt-28"
            >
              <div className="relative aspect-[16/10] bg-[#141b2d] overflow-hidden">
                <ResilientImage
                  slot={item.slot}
                  alt={item.title}
                  fill
                  sizes="(max-width: 768px) 100vw, (max-width: 1200px) 50vw, 33vw"
                  className="object-cover transition-transform duration-700 group-hover:scale-105"
                />
                <div className="absolute top-3 left-3 rounded-full bg-[#141b2d]/85 backdrop-blur-sm border border-white/20 px-3 py-1 text-[10px] font-semibold uppercase tracking-[0.16em] text-[#f0dfc2]">
                  {item.category}
                </div>
              </div>

              <div className="p-6 flex-1 flex flex-col justify-between">
                <div>
                  <div className="flex flex-wrap items-center gap-3 text-[11px] text-[#64748b] mb-2.5">
                    <span className="inline-flex items-center gap-1">
                      <MapPin className="w-3.5 h-3.5 text-[#0f6b5e]" />
                      {item.location}
                    </span>
                    <span className="inline-flex items-center gap-1">
                      <Clock className="w-3.5 h-3.5 text-[#b08d57]" />
                      {item.timing}
                    </span>
                  </div>

                  <h2 className="font-serif text-2xl text-[#141b2d] leading-snug mb-2.5">
                    {item.title}
                  </h2>

                  <p className="text-xs sm:text-sm text-[#475569] leading-relaxed mb-4">
                    {item.description}
                  </p>

                  <ul className="space-y-1.5 mb-6">
                    {item.highlights.map((hl) => (
                      <li
                        key={hl}
                        className="flex items-center gap-2 text-xs text-[#334155]"
                      >
                        <Sparkles className="w-3.5 h-3.5 text-[#b08d57] shrink-0" />
                        <span>{hl}</span>
                      </li>
                    ))}
                  </ul>
                </div>

                <div className="pt-4 border-t border-[#efe9de] flex items-center justify-between gap-3">
                  <span className="inline-flex items-center gap-1 text-[11px] font-medium text-[#0f6b5e]">
                    <ShieldCheck className="w-3.5 h-3.5" />
                    <span>Bespoke Setup</span>
                  </span>
                  <Link
                    href={`/stays?package=${encodeURIComponent(
                      item.title
                    )}&type=${encodeURIComponent(item.category)}`}
                    className="inline-flex items-center gap-1.5 rounded-xl bg-[#141b2d] hover:bg-[#0f6b5e] text-white px-4 py-2.5 text-xs font-semibold uppercase tracking-[0.12em] transition-colors shadow-sm"
                  >
                    <span>Book Experience</span>
                    <ArrowRight className="w-3.5 h-3.5" />
                  </Link>
                </div>
              </div>
            </article>
          ))}
        </div>
      </div>
    </div>
  );
}
