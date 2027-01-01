"use client";

import React, { useMemo, useState } from "react";
import Link from "next/link";
import {
  ArrowRight,
  Clock,
  Compass,
  MapPin,
  Play,
  ShieldCheck,
  Sparkles,
  Users,
} from "lucide-react";
import { ResilientImage } from "@/components/ResilientImage";
import type { UnsplashSlotId } from "@/lib/unsplashMedia";

type ActivityCategory =
  | "All"
  | "Air & Sky"
  | "Water Sports"
  | "Mountain & River"
  | "Desert & Heritage";

interface ActivitySpec {
  id: string;
  title: string;
  category: Exclude<ActivityCategory, "All">;
  location: string;
  duration: string;
  level: string;
  description: string;
  highlights: string[];
  slot: UnsplashSlotId;
}

const ACTIVITIES: ActivitySpec[] = [
  {
    id: "tandem-skydiving",
    title: "Tandem Skydiving (13,000 ft Aerial Drop)",
    category: "Air & Sky",
    location: "Dubai Palm · Mauritius · Costa Brava",
    duration: "3 – 4 Hours (Incl. Briefing)",
    level: "18+ Yrs · Tandem Certified",
    description:
      "Experience a 60-second freefall at 200 km/h from 13,000 feet above iconic coastlines and islands strapped securely to an internationally licensed tandem instructor.",
    highlights: [
      "USPA / international certified tandem pilot",
      "Ground safety briefing & harness gear",
      "Optional GoPro & external flyer video package",
    ],
    slot: "hero-1",
  },
  {
    id: "river-rafting-rishikesh",
    title: "White-Water River Rafting & Cliff Jumping",
    category: "Mountain & River",
    location: "Rishikesh · Kullu · Uttarakhand",
    duration: "3.5 Hours (16 – 24 km)",
    level: "Grade III–IV Rapids · Ages 14+",
    description:
      "Navigate exhilarating Himalayan white-water rapids including Roller Coaster and Golf Course with certified river guides, safety kayaks, and cliffside stops.",
    highlights: [
      "Safety kayak rescue escort & dry bags",
      "International-grade helmets & life vests",
      "Riverside Maggi & hot tea refreshment break",
    ],
    slot: "hero-4",
  },
  {
    id: "scuba-snorkeling",
    title: "Scuba Diving & Coral Lagoon Snorkeling",
    category: "Water Sports",
    location: "Goa · Andaman · Maldives",
    duration: "3 – 4 Hours",
    level: "Beginners & Certified Divers",
    description:
      "PADI-guided reef discovery, shallow crystal lagoon snorkeling, underwater photo/video reels, and private speedboat transfers for couples and families.",
    highlights: [
      "PADI certified dive instructor 1-on-1",
      "Full scuba & wetsuit equipment included",
      "Underwater HD photo & video clips",
    ],
    slot: "bento-experiences",
  },
  {
    id: "paragliding-parasailing",
    title: "Tandem Paragliding & Ocean Parasailing",
    category: "Air & Sky",
    location: "Bir Billing · Manali · Goa",
    duration: "45 – 90 Minutes",
    level: "All Skill Levels · Certified Pilots",
    description:
      "Soar across scenic Himalayan valleys from 2,400m ridges in Bir Billing or lift off above golden coastal bays on tandem parasailing boat flights.",
    highlights: [
      "Experienced DGCA / APPI tandem pilot",
      "Take-off & landing transfer included",
      "In-flight action camera recording option",
    ],
    slot: "hero-2",
  },
  {
    id: "jetski-flyboard-watersports",
    title: "Jet Skiing, Flyboarding & Banana Speedboat",
    category: "Water Sports",
    location: "Goa · Dubai · Phuket",
    duration: "2 Hours Combo",
    level: "Ages 12+ · Group & Family Friendly",
    description:
      "High-energy coastal watersports pass featuring self-drive jet-ski circuits, hydro-flyboarding sessions, bumper rides, and beach cabana refreshments.",
    highlights: [
      "Jet ski, banana boat & bumper combo",
      "Life jackets & coast-watch marshal",
      "Private resort beach pickup available",
    ],
    slot: "showcase-banner",
  },
  {
    id: "bungee-valley-zipline",
    title: "Bungee Jumping & Himalayan Giant Zipline",
    category: "Mountain & River",
    location: "Rishikesh · Lonavala · Pokhara",
    duration: "2 Hours",
    level: "Thrill Seekers · Safety Harnessed",
    description:
      "Take an 83-meter cantilevered bungee leap over a river canyon or glide at 100+ km/h across forested mountain gorges on dual-line safety cables.",
    highlights: [
      "Jump master safety check & dual harness",
      "Completion badge & certificate",
      "Multi-angle action replay video option",
    ],
    slot: "res-villa-2",
  },
  {
    id: "alpine-ski-trek",
    title: "Alpine Snow Skiing, Gondola & Mountain Treks",
    category: "Mountain & River",
    location: "Gulmarg · Manali · Swiss Alps",
    duration: "Half / Full Day",
    level: "Beginner to Intermediate",
    description:
      "Curated mountain gondola rides, pine-forest snow treks, guided beginner ski training, and warm alpine lodge breaks near Fairmont partner chalets.",
    highlights: [
      "Ski instructor & trail guide",
      "Gondola priority boarding assistance",
      "Ski boots, poles & helmet rental options",
    ],
    slot: "bento-adventures",
  },
  {
    id: "desert-dune-quad-safari",
    title: "4x4 Desert Dune Bashing & Quad Biking",
    category: "Desert & Heritage",
    location: "Jaisalmer · Dubai · Abu Dhabi",
    duration: "4 – 5 Hours",
    level: "Family & Group Adventure",
    description:
      "Private 4x4 sunset ridge drives, self-drive ATV quad biking across golden dunes, camel sunset trails, folk performances, and lantern-lit desert dinner camps.",
    highlights: [
      "4x4 Land Cruiser / Thar dune drive",
      "ATV quad bike circuit & camel ride",
      "Live folk evening & desert dinner",
    ],
    slot: "exp-expedition",
  },
  {
    id: "hot-air-balloon-flight",
    title: "Dawn Hot Air Balloon & Lake Kayak Tour",
    category: "Desert & Heritage",
    location: "Jaipur · Udaipur · Cappadocia",
    duration: "3 Hours",
    level: "All Ages · Sunrise Departure",
    description:
      "Float silently above historic forts, misty Aravalli hills, and shimmering lakes at sunrise followed by tranquil kayak trails and palace breakfast setups.",
    highlights: [
      "1-hour sunrise panoramic flight",
      "Hotel pickup, drop & flight certificate",
      "Curated morning tea & breakfast table",
    ],
    slot: "explore-world",
  },
];

const CATEGORIES: ActivityCategory[] = [
  "All",
  "Air & Sky",
  "Water Sports",
  "Mountain & River",
  "Desert & Heritage",
];

const ADVENTURE_REELS = [
  {
    id: "paragliding-coast",
    label: "Paragliding Coastal Flight",
    src: "/videos/adventure-paragliding.mp4",
    caption: "Tandem paragliding flights high above dramatic ocean coastlines",
  },
  {
    id: "scuba-lagoon",
    label: "Scuba Diving & Coral Reef",
    src: "/videos/adventure-scuba.mp4",
    caption: "PADI-guided underwater reef discovery with certified instructors",
  },
  {
    id: "skydiving-drop",
    label: "Skydiving Over Peaks",
    src: "/videos/adventure-skydiving.mp4",
    caption: "13,000 ft aerial drop and canopy glide over sweeping mountain ranges",
  },
] as const;

export function ActivitiesExperience() {
  const [selectedCategory, setSelectedCategory] =
    useState<ActivityCategory>("All");
  const [activeReel, setActiveReel] =
    useState<(typeof ADVENTURE_REELS)[number]["id"]>("paragliding-coast");

  const filtered = useMemo(() => {
    if (selectedCategory === "All") return ACTIVITIES;
    return ACTIVITIES.filter((a) => a.category === selectedCategory);
  }, [selectedCategory]);

  const currentReel =
    ADVENTURE_REELS.find((r) => r.id === activeReel) || ADVENTURE_REELS[0];

  return (
    <div className="min-h-screen bg-[#faf8f4] text-[#141b2d] pt-20 lg:pt-24 pb-28">
      {/* Full-Width Autoplay Adventure Video Hero */}
      <section className="relative min-h-[56vh] lg:min-h-[66vh] w-full overflow-hidden flex items-end bg-[#141b2d] text-white border-b border-[#b08d57]/30 pt-12 pb-12 sm:pt-20 sm:pb-16">
        <video
          src="/videos/adventure-skydiving.mp4"
          autoPlay
          muted
          loop
          playsInline
          preload="auto"
          className="absolute inset-0 h-full w-full object-cover object-center"
        />
        <div
          aria-hidden="true"
          className="absolute inset-0 bg-gradient-to-t from-[#0b1322] via-[#141b2d]/60 to-black/35"
        />

        <div className="relative z-10 max-w-[1320px] w-full mx-auto px-5 sm:px-8 lg:px-12">
          <div className="inline-flex items-center gap-2 rounded-full bg-[#0f6b5e]/55 backdrop-blur-md border border-[#45b8a7]/45 px-3.5 py-1.5 text-[11px] font-semibold uppercase tracking-[0.2em] text-[#8be0d2] mb-4">
            <Compass className="w-3.5 h-3.5" />
            <span>Outdoor &amp; Leisure Desk</span>
          </div>
          <h1 className="font-serif text-3xl sm:text-5xl lg:text-6xl font-light text-white leading-[1.08] max-w-3xl mb-4">
            Skydiving, River Rafting &amp; Resort Adventures
          </h1>
          <p className="text-sm sm:text-base text-[#e2e8f0] max-w-2xl leading-relaxed mb-8">
            Elevate your Fairmont Club International holiday with certified tandem skydiving, Himalayan white-water rafting, scuba diving, bungee jumping, paragliding, and desert safaris—complete with safety escorts and hotel transfers.
          </p>

          <div className="flex flex-wrap items-center gap-4">
            <a
              href="#activities-catalog"
              className="btn-luxury-light inline-flex items-center gap-2"
            >
              <span>Explore 9 Adventures</span>
              <ArrowRight className="w-4 h-4" />
            </a>
            <Link
              href="/stays?activity=Custom+Adventure+Package&type=Activity"
              className="rounded-full border border-white/35 bg-black/40 backdrop-blur-sm px-6 py-3 text-[11px] font-medium uppercase tracking-[0.2em] text-white hover:bg-white hover:text-[#141b2d] transition-colors"
            >
              Book Adventure Desk
            </Link>
          </div>
        </div>
      </section>

      {/* Featured Video Preview & Safety Highlights Strip */}
      <section className="max-w-[1320px] mx-auto px-5 sm:px-8 lg:px-12 mt-10">
        <div className="rounded-2xl border border-[#e6dfd3] bg-white p-6 sm:p-8 shadow-[0_10px_30px_rgba(20,27,45,0.05)] grid grid-cols-1 lg:grid-cols-12 gap-8 items-center">
          <div className="lg:col-span-7">
            <div className="relative aspect-[16/9] rounded-xl overflow-hidden bg-[#141b2d] border border-[#e6dfd3]">
              <video
                key={currentReel.src}
                src={currentReel.src}
                autoPlay
                muted
                loop
                playsInline
                controls
                preload="metadata"
                className="h-full w-full object-cover"
              />
            </div>
            <div className="mt-3 flex flex-wrap items-center justify-between gap-3">
              <p className="text-xs text-[#475569]">{currentReel.caption}</p>
              <div className="flex flex-wrap gap-2">
                {ADVENTURE_REELS.map((reel) => (
                  <button
                    key={reel.id}
                    type="button"
                    onClick={() => setActiveReel(reel.id)}
                    className={`inline-flex items-center gap-1.5 rounded-full px-3 py-1.5 text-[11px] font-semibold border transition-colors cursor-pointer ${
                      activeReel === reel.id
                        ? "bg-[#141b2d] text-white border-[#141b2d]"
                        : "bg-[#faf8f4] text-[#475569] border-[#e6dfd3] hover:border-[#0f6b5e]"
                    }`}
                  >
                    <Play className="w-3 h-3" />
                    <span>{reel.label}</span>
                  </button>
                ))}
              </div>
            </div>
          </div>

          <div className="lg:col-span-5 space-y-4">
            <p className="eyebrow text-[#0f6b5e]">Verified Outdoor Standards</p>
            <h2 className="font-serif text-2xl sm:text-3xl text-[#141b2d] leading-snug">
              Safety-Briefed Thrills With Seamless Transfers
            </h2>
            <p className="text-xs sm:text-sm text-[#475569] leading-relaxed">
              Every skydiving jump, Grade IV rafting expedition, and deep-water dive is operated alongside licensed instructors, international gear, and pre-scheduled resort pick-ups.
            </p>
            <ul className="space-y-2.5 pt-2 text-xs sm:text-sm text-[#334155]">
              <li className="flex items-center gap-2.5">
                <ShieldCheck className="w-4 h-4 text-[#0f6b5e] shrink-0" />
                <span>Certified instructors, harnesses &amp; rescue escorts</span>
              </li>
              <li className="flex items-center gap-2.5">
                <Users className="w-4 h-4 text-[#b08d57] shrink-0" />
                <span>Solo, couple, and family-friendly activity tiers</span>
              </li>
              <li className="flex items-center gap-2.5">
                <Sparkles className="w-4 h-4 text-[#0f6b5e] shrink-0" />
                <span>GoPro / drone highlight footage available on request</span>
              </li>
            </ul>
          </div>
        </div>
      </section>

      {/* Filter Bar + Activity Cards Grid */}
      <div
        id="activities-catalog"
        className="max-w-[1320px] mx-auto px-5 sm:px-8 lg:px-12 mt-12 scroll-mt-28"
      >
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
                  <div className="flex flex-wrap items-center gap-x-3 gap-y-1 text-[11px] text-[#64748b] mb-2.5">
                    <span className="inline-flex items-center gap-1">
                      <MapPin className="w-3.5 h-3.5 text-[#0f6b5e]" />
                      {act.location}
                    </span>
                    <span className="inline-flex items-center gap-1">
                      <Clock className="w-3.5 h-3.5 text-[#b08d57]" />
                      {act.duration}
                    </span>
                  </div>

                  <p className="text-[10px] font-semibold uppercase tracking-[0.16em] text-[#0f6b5e] mb-1.5">
                    {act.level}
                  </p>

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
