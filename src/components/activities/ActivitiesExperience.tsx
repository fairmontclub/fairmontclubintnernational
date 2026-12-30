"use client";

import React, { useMemo, useState } from "react";
import Link from "next/link";
import {
  ArrowRight,
  Clock,
  Compass,
  MapPin,
  ShieldCheck,
  Sparkles,
} from "lucide-react";
import { ResilientImage } from "@/components/ResilientImage";
import type { UnsplashSlotId } from "@/lib/unsplashMedia";

interface ActivitySpec {
  id: string;
  title: string;
  category: "Water Sports" | "Mountain & Air" | "Desert & Heritage" | "Wellness & Leisure";
  location: string;
  duration: string;
  description: string;
  highlights: string[];
  slot?: UnsplashSlotId;
  src?: string;
}

const ACTIVITIES: ActivitySpec[] = [
  {
    id: "scuba-snorkeling",
    title: "Scuba Diving & Coral Lagoon Snorkeling",
    category: "Water Sports",
    location: "Goa · Andaman · Maldives",
    duration: "3 – 4 Hours",
    description:
      "PADI-guided reef discovery, shallow crystal lagoon snorkeling, underwater photography, and private safety boat support for beginners and certified divers.",
    highlights: ["Certified dive instructor", "Gear & wet suits included", "Lagoon speedboat transfer"],
    slot: "hero-1",
  },
  {
    id: "jetski-parasailing",
    title: "Jet Skiing, Banana Ride & Coastal Parasailing",
    category: "Water Sports",
    location: "Goa · Dubai · Pattaya",
    duration: "2 Hours",
    description:
      "High-adrenaline coastal watersports combo featuring tandem parasailing flights above turquoise bays, guided jet-ski circuits, and beach deck refreshments.",
    highlights: ["Ocean aerial parasailing", "Jet ski & towable rides", "Life jackets & beach marshal"],
    slot: "bento-voyages",
  },
  {
    id: "alpine-ski-trek",
    title: "Alpine Snow Trails, Gondola & Mountain Treks",
    category: "Mountain & Air",
    location: "Gulmarg · Manali · Swiss Alps",
    duration: "Half / Full Day",
    description:
      "Curated mountain gondola rides, guided pine-forest snow treks, beginner ski sessions, and panoramic ridge picnics near Fairmont partner mountain chalets.",
    highlights: ["Guided mountain trail", "Warm lodge refreshment stop", "Optional ski gear rental"],
    slot: "bento-adventures",
  },
  {
    id: "rafting-zipline",
    title: "White-Water River Rafting & Valley Zipline",
    category: "Mountain & Air",
    location: "Rishikesh · Himachal · Uttarakhand",
    duration: "3.5 Hours",
    description:
      "Thrilling Himalayan rapids alongside certified river guides paired with high-altitude valley ziplining overlooking forested gorges.",
    highlights: ["Safety kayak escort", "All helmets & dry bags", "Cliffside tea break"],
    slot: "hero-4",
  },
  {
    id: "desert-dune-safari",
    title: "Thar & Arabian Desert 4x4 Dune Bashing",
    category: "Desert & Heritage",
    location: "Jaisalmer · Dubai · Abu Dhabi",
    duration: "4 – 5 Hours",
    description:
      "Private sunset 4x4 dune drives, camel ridge trails, folk music under lantern-lit skies, and gourmet open-air dinner inside desert camps.",
    highlights: ["4x4 sunset ridge drive", "Traditional welcome & cultural show", "Starlight desert dinner"],
    slot: "exp-expedition",
  },
  {
    id: "sunset-yacht-kayak",
    title: "Sunset Yacht Sail & Backwater Kayaking",
    category: "Water Sports",
    location: "Kerala Backwaters · Mumbai · Langkawi",
    duration: "2.5 Hours",
    description:
      "Unhurried twilight cruises and calm-water kayaking through palm-lined estuaries or open harbor bays, ideal for couples and families.",
    highlights: ["Private skipper & guide", "Light deck canapes", "Golden-hour photo route"],
    slot: "voyage-cruise-ship",
  },
  {
    id: "heritage-balloon",
    title: "Dawn Hot Air Balloon & Heritage Courtyard Walk",
    category: "Desert & Heritage",
    location: "Jaipur · Udaipur · Cappadocia",
    duration: "3 Hours",
    description:
      "Float silently above historic forts and lakes at sunrise followed by a curator-led heritage walk through palace gardens and artisan quarters.",
    highlights: ["Sunrise flight briefing", "Hotel pick-up & drop", "Curated breakfast table"],
    slot: "exp-culture",
  },
  {
    id: "thermal-wellness-dining",
    title: "Thermal Spa Ritual & Private Alfresco Dining",
    category: "Wellness & Leisure",
    location: "Pan-India & Global Partner Resorts",
    duration: "2 – 3 Hours",
    description:
      "Ayurvedic or mineral hydrotherapy treatments paired with chef-crafted candlelit outdoor dining tailored for anniversaries, birthdays, and family retreats.",
    highlights: ["Bespoke wellness consultation", "Dedicated concierge setup", "Custom floral & menu table"],
    slot: "exp-wellness",
  },
];

const CATEGORIES = [
  "All",
  "Water Sports",
  "Mountain & Air",
  "Desert & Heritage",
  "Wellness & Leisure",
] as const;

export function ActivitiesExperience() {
  const [selectedCategory, setSelectedCategory] =
    useState<(typeof CATEGORIES)[number]>("All");

  const filtered = useMemo(() => {
    if (selectedCategory === "All") return ACTIVITIES;
    return ACTIVITIES.filter((a) => a.category === selectedCategory);
  }, [selectedCategory]);

  return (
    <div className="min-h-screen bg-[#faf8f4] text-[#141b2d] pt-24 lg:pt-28 pb-28">
      {/* Editorial Hero */}
      <section className="relative overflow-hidden bg-[#141b2d] text-white border-b border-[#b08d57]/30">
        <div
          aria-hidden="true"
          className="absolute inset-0 opacity-20"
          style={{
            backgroundImage:
              "radial-gradient(circle at 20% 25%, rgba(15, 107, 94, 0.6), transparent 50%), radial-gradient(circle at 85% 75%, rgba(176, 141, 87, 0.45), transparent 45%)",
          }}
        />
        <div className="relative max-w-[1320px] mx-auto px-5 sm:px-8 lg:px-12 py-12 sm:py-16">
          <div className="inline-flex items-center gap-2 rounded-full bg-[#0f6b5e]/30 border border-[#45b8a7]/35 px-3.5 py-1.5 text-[11px] font-semibold uppercase tracking-[0.2em] text-[#8be0d2] mb-4">
            <Compass className="w-3.5 h-3.5" />
            <span>Outdoor &amp; Leisure Desk</span>
          </div>
          <h1 className="font-serif text-3xl sm:text-5xl font-light text-white leading-[1.1] max-w-3xl mb-4">
            Adventures &amp; Resort Activities
          </h1>
          <p className="text-sm sm:text-base text-[#cbd5e1] max-w-2xl leading-relaxed">
            Pair your Fairmont Club International stay with guided water sports, mountain treks, desert safaris, sunset cruises, and bespoke family experiences — bookable directly through our travel desk.
          </p>
        </div>
      </section>

      {/* Filter Bar + Activity Cards Grid */}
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
                      : "bg-white text-[#475569] border-[#e6dfd3] hover:border-[#0f6b5e]"
                  }`}
                >
                  {cat}
                </button>
              );
            })}
          </div>
          <span className="text-xs font-medium text-[#64748b]">
            Showing {filtered.length} curated activities
          </span>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-7">
          {filtered.map((act) => (
            <article
              key={act.id}
              className="group bg-white rounded-2xl border border-[#e6dfd3] overflow-hidden shadow-[0_10px_30px_rgba(20,27,45,0.05)] hover:shadow-[0_18px_45px_rgba(20,27,45,0.1)] transition-all duration-300 flex flex-col"
            >
              <div className="relative aspect-[16/10] bg-[#141b2d] overflow-hidden">
                <ResilientImage
                  slot={act.slot}
                  src={act.src}
                  alt={act.title}
                  fill
                  sizes="(max-width: 768px) 100vw, (max-width: 1200px) 50vw, 33vw"
                  className="object-cover transition-transform duration-700 group-hover:scale-105"
                />
                <div className="absolute top-3 left-3 rounded-full bg-[#141b2d]/85 backdrop-blur-sm border border-white/20 px-3 py-1 text-[10px] font-semibold uppercase tracking-[0.16em] text-[#f0dfc2]">
                  {act.category}
                </div>
              </div>

              <div className="p-6 flex-1 flex flex-col justify-between">
                <div>
                  <div className="flex flex-wrap items-center gap-3 text-[11px] text-[#64748b] mb-2.5">
                    <span className="inline-flex items-center gap-1">
                      <MapPin className="w-3.5 h-3.5 text-[#0f6b5e]" />
                      {act.location}
                    </span>
                    <span className="inline-flex items-center gap-1">
                      <Clock className="w-3.5 h-3.5 text-[#b08d57]" />
                      {act.duration}
                    </span>
                  </div>

                  <h2 className="font-serif text-2xl text-[#141b2d] leading-snug mb-2.5">
                    {act.title}
                  </h2>

                  <p className="text-xs sm:text-sm text-[#475569] leading-relaxed mb-4">
                    {act.description}
                  </p>

                  <ul className="space-y-1.5 mb-6">
                    {act.highlights.map((item) => (
                      <li
                        key={item}
                        className="flex items-center gap-2 text-xs text-[#334155]"
                      >
                        <Sparkles className="w-3.5 h-3.5 text-[#b08d57] shrink-0" />
                        <span>{item}</span>
                      </li>
                    ))}
                  </ul>
                </div>

                <div className="pt-4 border-t border-[#efe9de] flex items-center justify-between gap-3">
                  <span className="inline-flex items-center gap-1 text-[11px] font-medium text-[#0f6b5e]">
                    <ShieldCheck className="w-3.5 h-3.5" />
                    <span>Concierge Confirmed</span>
                  </span>
                  <Link
                    href={`/stays?activity=${encodeURIComponent(
                      act.title
                    )}&type=Activity`}
                    className="inline-flex items-center gap-1.5 rounded-xl bg-[#0f6b5e] hover:bg-[#0b5248] text-white px-4 py-2.5 text-xs font-semibold uppercase tracking-[0.12em] transition-colors shadow-sm"
                  >
                    <span>Book Activity</span>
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
