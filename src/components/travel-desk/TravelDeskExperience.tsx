"use client";

import React, { useRef, useState } from "react";
import Link from "next/link";
import {
  ArrowRight,
  Building2,
  Calendar,
  Car,
  CheckCircle2,
  Compass,
  FileCheck2,
  Globe,
  Luggage,
  Mail,
  MapPin,
  Plane,
  ShieldCheck,
  Ship,
  Sparkles,
} from "lucide-react";
import { ResilientImage } from "@/components/ResilientImage";
import { SITE_BRAND } from "@/data/siteConfig";
import type { UnsplashSlotId } from "@/lib/unsplashMedia";

interface DeskService {
  id: string;
  title: string;
  subtitle: string;
  description: string;
  icon: React.ComponentType<{ className?: string }>;
}

const DESK_SERVICES: DeskService[] = [
  {
    id: "Flight Arrangements",
    title: "Flight Ticketing & Air Desk",
    subtitle: "Domestic & International Fares",
    description:
      "End-to-end flight booking across economy, business, and multi-city international itineraries with schedule coordination.",
    icon: Plane,
  },
  {
    id: "Holiday Package",
    title: "Custom Tour Packages",
    subtitle: "Family · Honeymoon · Group",
    description:
      "Handcrafted domestic and overseas packages bundling resorts, breakfasts, local guides, and sightseeing under one desk.",
    icon: Luggage,
  },
  {
    id: "Airport Transfers & Cabs",
    title: "Chauffeur & Transfers",
    subtitle: "Private Airport & Intercity Cars",
    description:
      "Reliable sedan, SUV, and tempo-traveller pickups timed to your flight arrival across Indian & international hubs.",
    icon: Car,
  },
  {
    id: "Cruise Reservation",
    title: "Cruise Bookings & Shore Trips",
    subtitle: "Mediterranean · Gulf · Fjords",
    description:
      "Balcony cabins, onboard dining privileges, and port-to-airport shuttle coordination on Fairmont partner cruises.",
    icon: Ship,
  },
  {
    id: "Visa & Forex Concierge",
    title: "Visa & Travel Documentation",
    subtitle: "Checklist & Embassy Support",
    description:
      "Guidance on tourist visa documentation, itinerary letters, travel insurance, and forex planning before departure.",
    icon: FileCheck2,
  },
  {
    id: "Stay / Resort",
    title: "Resort Stays & Extensions",
    subtitle: "Pre/Post Holiday Upgrades",
    description:
      "Extra nights, room category upgrades, early check-in requests, and special anniversary or birthday setups.",
    icon: Building2,
  },
];

interface CuratedPackage {
  id: string;
  title: string;
  region: string;
  duration: string;
  highlights: string[];
  slot: UnsplashSlotId;
}

const CURATED_PACKAGES: CuratedPackage[] = [
  {
    id: "kashmir-himachal",
    title: "Kashmir & Himalayan Valley Retreat",
    region: "Srinagar · Gulmarg · Shimla",
    duration: "5 Nights / 6 Days",
    highlights: ["Boutique mountain resorts", "Gondola & shikara sightseeing", "Private cab transfers"],
    slot: "bento-adventures",
  },
  {
    id: "goa-coastal",
    title: "Goa & Coastal Villa Escape",
    region: "North & South Goa",
    duration: "4 Nights / 5 Days",
    highlights: ["Resort & beachfront stays", "Water sports & sunset cruise", "Airport chauffeur included"],
    slot: "hero-1",
  },
  {
    id: "dubai-gulf",
    title: "Dubai Skyline, Desert & Cruise",
    region: "Dubai · Abu Dhabi",
    duration: "5 Nights / 6 Days",
    highlights: ["4-Star / 5-Star city hotel", "Desert 4x4 safari & BBQ dinner", "Visa assistance available"],
    slot: "exp-expedition",
  },
  {
    id: "kerala-backwaters",
    title: "Kerala Backwaters & Munnar Hills",
    region: "Munnar · Alleppey · Kochi",
    duration: "5 Nights / 6 Days",
    highlights: ["Houseboat backwater stay", "Tea estate tours & Ayurvedic spa", "Private AC cab throughout"],
    slot: "exp-wellness",
  },
  {
    id: "thailand-bali",
    title: "Bali & Thailand Island Explorer",
    region: "Ubud · Seminyak · Phuket",
    duration: "6 Nights / 7 Days",
    highlights: ["Island-hopping boat excursions", "Private pool villa options", "Daily breakfast & airport pickup"],
    slot: "hero-2",
  },
  {
    id: "europe-classic",
    title: "European Heritage & Fjords",
    region: "Paris · Swiss Alps · Rome",
    duration: "7 Nights / 8 Days",
    highlights: ["Schengen visa documentation help", "Rail & flight coordination", "Central city partner hotels"],
    slot: "header-featured-1",
  },
];

export function TravelDeskExperience() {
  const formRef = useRef<HTMLDivElement | null>(null);

  const [serviceCategory, setServiceCategory] = useState("Holiday Package");
  const [name, setName] = useState("");
  const [phone, setPhone] = useState("");
  const [email, setEmail] = useState("");
  const [memberId, setMemberId] = useState("");
  const [destination, setDestination] = useState("");
  const [checkIn, setCheckIn] = useState("2027-06-12");
  const [checkOut, setCheckOut] = useState("2027-06-17");
  const [adults, setAdults] = useState("2");
  const [children, setChildren] = useState("0");
  const [flightClass, setFlightClass] = useState("");
  const [notes, setNotes] = useState("");
  const [honeypot, setHoneypot] = useState("");
  const [submitting, setSubmitting] = useState(false);
  const [error, setError] = useState("");
  const [successRef, setSuccessRef] = useState("");

  function selectAndScrollToForm(category: string, prefillDestination?: string) {
    setServiceCategory(category);
    if (prefillDestination) {
      setDestination(prefillDestination);
    }
    formRef.current?.scrollIntoView({ behavior: "smooth", block: "start" });
  }

  async function handleSubmit(e: React.FormEvent) {
    e.preventDefault();
    setError("");
    setSubmitting(true);
    try {
      const res = await fetch("/api/travel-desk", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          serviceCategory,
          name,
          phone,
          email,
          memberId,
          destination,
          checkIn,
          checkOut,
          adults: Number(adults),
          children: Number(children),
          flightClass,
          notes,
          website: honeypot,
        }),
      });
      const data = (await res.json()) as {
        error?: string;
        referenceId?: string;
      };
      if (!res.ok || !data.referenceId) {
        setError(data.error || "Unable to submit request. Please try again.");
        return;
      }
      setSuccessRef(data.referenceId);
      setName("");
      setPhone("");
      setEmail("");
      setMemberId("");
      setDestination("");
      setFlightClass("");
      setNotes("");
    } catch {
      setError("Network error while sending request. Please retry.");
    } finally {
      setSubmitting(false);
    }
  }

  return (
    <div className="min-h-screen bg-[#faf8f4] text-[#141b2d] pt-24 lg:pt-28 pb-28">
      {/* Top Sapphire Header with Coastal Video */}
      <section className="relative overflow-hidden bg-[#141b2d] text-white border-b border-[#b08d57]/30">
        <video
          src="/videos/hero-coastal-sanctuary.mp4"
          autoPlay
          muted
          loop
          playsInline
          preload="metadata"
          className="absolute inset-0 h-full w-full object-cover object-center opacity-55"
        />
        <div
          aria-hidden="true"
          className="absolute inset-0 bg-gradient-to-r from-[#0d1322]/92 via-[#141b2d]/78 to-[#141b2d]/58"
        />
        <div className="relative z-10 max-w-[1320px] mx-auto px-5 sm:px-8 lg:px-12 py-14 sm:py-20">
          <div className="flex flex-col lg:flex-row lg:items-end justify-between gap-8">
            <div className="max-w-2xl">
              <div className="inline-flex items-center gap-2 rounded-full bg-[#0f6b5e]/30 border border-[#45b8a7]/35 px-3.5 py-1.5 text-[11px] font-semibold uppercase tracking-[0.2em] text-[#8be0d2] mb-4">
                <Compass className="w-3.5 h-3.5" />
                <span>Dedicated Travel &amp; Flight Concierge</span>
              </div>
              <h1 className="font-serif text-3xl sm:text-5xl font-light text-white leading-[1.1] mb-4">
                Fairmont Club Travel Desk
              </h1>
              <p className="text-sm sm:text-base text-[#cbd5e1] leading-relaxed max-w-xl">
                One desk for flights, chauffeur transfers, custom family &amp; honeymoon tour packages, cruise sailings, and tourist visa assistance across India and 120+ countries.
              </p>
            </div>

            <div className="flex flex-wrap gap-3">
              <button
                type="button"
                onClick={() => selectAndScrollToForm("Flight Arrangements")}
                className="inline-flex items-center gap-2 rounded-xl bg-[#0f6b5e] hover:bg-[#0b5248] text-white px-5 py-3 text-xs font-semibold uppercase tracking-[0.14em] transition-colors cursor-pointer"
              >
                <Plane className="w-4 h-4" />
                <span>Request Flight Quote</span>
              </button>
              <Link
                href="/stays"
                className="inline-flex items-center gap-2 rounded-xl bg-white/10 hover:bg-white/15 border border-white/20 text-white px-5 py-3 text-xs font-semibold uppercase tracking-[0.14em] transition-colors"
              >
                <span>Browse Partner Stays →</span>
              </Link>
            </div>
          </div>
        </div>
      </section>

      {/* 6 Core Travel Desk Capabilities */}
      <section className="max-w-[1320px] mx-auto px-5 sm:px-8 lg:px-12 mt-12">
        <div className="flex flex-wrap items-end justify-between gap-4 mb-7">
          <div>
            <p className="text-[11px] uppercase tracking-[0.2em] text-[#0f6b5e] font-semibold mb-1">
              End-to-End Concierge
            </p>
            <h2 className="font-serif text-3xl sm:text-4xl text-[#141b2d]">
              What Our Travel Desk Handles For You
            </h2>
          </div>
          <p className="text-xs text-[#64748b]">
            Click any service below to open its tailored request form
          </p>
        </div>

        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-5">
          {DESK_SERVICES.map((svc) => {
            const Icon = svc.icon;
            const selected = serviceCategory === svc.id;
            return (
              <button
                key={svc.id}
                type="button"
                onClick={() => selectAndScrollToForm(svc.id)}
                className={`text-left rounded-2xl border p-6 transition-all duration-300 cursor-pointer flex flex-col justify-between ${
                  selected
                    ? "bg-[#141b2d] text-white border-[#b08d57] shadow-lg"
                    : "bg-white text-[#141b2d] border-[#e6dfd3] hover:border-[#0f6b5e] hover:shadow-md"
                }`}
              >
                <div>
                  <div className="flex items-center justify-between gap-3 mb-4">
                    <span
                      className={`w-11 h-11 rounded-xl flex items-center justify-center ${
                        selected
                          ? "bg-[#0f6b5e] text-white"
                          : "bg-[#faf8f4] border border-[#e6dfd3] text-[#0f6b5e]"
                      }`}
                    >
                      <Icon className="w-5 h-5" />
                    </span>
                    <span
                      className={`text-[10px] font-semibold uppercase tracking-[0.14em] ${
                        selected ? "text-[#d6b884]" : "text-[#64748b]"
                      }`}
                    >
                      {svc.subtitle}
                    </span>
                  </div>
                  <h3
                    className={`font-serif text-2xl mb-2 ${
                      selected ? "text-white" : "text-[#141b2d]"
                    }`}
                  >
                    {svc.title}
                  </h3>
                  <p
                    className={`text-xs sm:text-sm leading-relaxed mb-4 ${
                      selected ? "text-[#cbd5e1]" : "text-[#475569]"
                    }`}
                  >
                    {svc.description}
                  </p>
                </div>

                <span
                  className={`inline-flex items-center gap-1.5 text-xs font-semibold uppercase tracking-[0.12em] ${
                    selected ? "text-[#8be0d2]" : "text-[#0f6b5e]"
                  }`}
                >
                  <span>Request This Service</span>
                  <ArrowRight className="w-3.5 h-3.5" />
                </span>
              </button>
            );
          })}
        </div>
      </section>

      {/* Curated Domestic & International Holiday Packages */}
      <section className="max-w-[1320px] mx-auto px-5 sm:px-8 lg:px-12 mt-16">
        <div className="flex flex-wrap items-end justify-between gap-4 mb-7">
          <div>
            <p className="text-[11px] uppercase tracking-[0.2em] text-[#b08d57] font-semibold mb-1">
              Customizable Itineraries
            </p>
            <h2 className="font-serif text-3xl sm:text-4xl text-[#141b2d]">
              Popular Tour Packages
            </h2>
          </div>
          <Link
            href="/activities"
            className="text-xs font-semibold uppercase tracking-[0.14em] text-[#0f6b5e] hover:underline"
          >
            Pair With Resort Activities →
          </Link>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
          {CURATED_PACKAGES.map((pkg) => (
            <article
              key={pkg.id}
              className="group bg-white rounded-2xl border border-[#e6dfd3] overflow-hidden shadow-sm hover:shadow-xl transition-all duration-300 flex flex-col justify-between"
            >
              <div>
                <div className="relative aspect-[16/10] bg-[#141b2d] overflow-hidden">
                  <ResilientImage
                    slot={pkg.slot}
                    alt={pkg.title}
                    fill
                    sizes="(max-width: 768px) 100vw, 33vw"
                    className="object-cover transition-transform duration-700 group-hover:scale-105"
                  />
                  <div className="absolute top-3 left-3 rounded-full bg-[#141b2d]/85 backdrop-blur-sm border border-white/15 px-3 py-1 text-[10px] font-semibold uppercase tracking-[0.14em] text-[#f0dfc2]">
                    {pkg.duration}
                  </div>
                </div>
                <div className="p-5 sm:p-6">
                  <p className="text-[11px] font-semibold text-[#0f6b5e] flex items-center gap-1.5 mb-1.5">
                    <Globe className="w-3.5 h-3.5" />
                    <span>{pkg.region}</span>
                  </p>
                  <h3 className="font-serif text-2xl text-[#141b2d] mb-3">
                    {pkg.title}
                  </h3>
                  <ul className="space-y-1.5">
                    {pkg.highlights.map((item) => (
                      <li
                        key={item}
                        className="flex items-center gap-2 text-xs text-[#475569]"
                      >
                        <Sparkles className="w-3.5 h-3.5 text-[#b08d57] shrink-0" />
                        <span>{item}</span>
                      </li>
                    ))}
                  </ul>
                </div>
              </div>

              <div className="px-5 sm:px-6 pb-5 pt-3 border-t border-[#efe9de]">
                <button
                  type="button"
                  onClick={() =>
                    selectAndScrollToForm(
                      "Holiday Package",
                      `${pkg.title} (${pkg.region})`
                    )
                  }
                  className="w-full rounded-xl bg-[#141b2d] hover:bg-[#0f6b5e] text-white py-3 px-4 text-xs font-semibold uppercase tracking-[0.14em] transition-colors flex items-center justify-center gap-2 cursor-pointer"
                >
                  <span>Enquire Package</span>
                  <ArrowRight className="w-3.5 h-3.5" />
                </button>
              </div>
            </article>
          ))}
        </div>
      </section>

      {/* Live Travel Desk Inquiry Form */}
      <section
        ref={formRef}
        id="desk-form"
        className="max-w-[1320px] mx-auto px-5 sm:px-8 lg:px-12 mt-16 scroll-mt-28"
      >
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-8 items-start">
          <div className="lg:col-span-7 bg-white rounded-2xl border border-[#e6dfd3] shadow-[0_14px_40px_rgba(20,27,45,0.07)] p-6 sm:p-9">
            {successRef ? (
              <div className="text-center py-8">
                <div className="w-16 h-16 rounded-full bg-[#eef6f4] border border-[#0f6b5e]/30 flex items-center justify-center text-[#0f6b5e] mx-auto mb-5">
                  <CheckCircle2 className="w-9 h-9" />
                </div>
                <h2 className="font-serif text-3xl text-[#141b2d] mb-2">
                  Travel Desk Request Logged
                </h2>
                <p className="text-sm text-[#475569] max-w-md mx-auto mb-5 leading-relaxed">
                  Thank you! Your itinerary request has been registered in our CRM desk and emailed from{" "}
                  <strong>{SITE_BRAND.conciergeEmail}</strong>. Our advisor will reach out shortly.
                </p>
                <div className="inline-block rounded-xl bg-[#faf8f4] border border-[#d6b884]/60 px-6 py-3 mb-7">
                  <span className="text-[11px] uppercase tracking-[0.18em] text-[#64748b] block">
                    Reference ID
                  </span>
                  <span className="font-mono text-lg font-bold text-[#141b2d]">
                    {successRef}
                  </span>
                </div>
                <div>
                  <button
                    type="button"
                    onClick={() => setSuccessRef("")}
                    className="rounded-xl bg-[#0f6b5e] text-white px-6 py-3 text-xs font-semibold uppercase tracking-[0.14em] cursor-pointer"
                  >
                    Submit Another Request
                  </button>
                </div>
              </div>
            ) : (
              <>
                <p className="text-[11px] uppercase tracking-[0.2em] text-[#0f6b5e] font-semibold mb-1">
                  Live Booking &amp; Itinerary Desk
                </p>
                <h2 className="font-serif text-3xl text-[#141b2d] mb-2">
                  Submit Your Travel Requirement
                </h2>
                <p className="text-xs sm:text-sm text-[#64748b] mb-6">
                  Logged directly to our reservations team with confirmation emailed from {SITE_BRAND.conciergeEmail}.
                </p>

                <form onSubmit={handleSubmit} className="space-y-4">
                  <div className="hidden" aria-hidden="true">
                    <input
                      type="text"
                      tabIndex={-1}
                      autoComplete="off"
                      value={honeypot}
                      onChange={(e) => setHoneypot(e.target.value)}
                    />
                  </div>

                  <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                    <div>
                      <label className="block text-xs font-semibold uppercase tracking-[0.1em] text-[#475569] mb-1.5">
                        Service Required *
                      </label>
                      <select
                        value={serviceCategory}
                        onChange={(e) => setServiceCategory(e.target.value)}
                        className="w-full rounded-xl border border-[#d6cfc2] bg-[#faf8f4] px-4 py-3 text-sm text-[#141b2d] focus:outline-none focus:border-[#0f6b5e] focus:bg-white"
                      >
                        {DESK_SERVICES.map((s) => (
                          <option key={s.id} value={s.id}>
                            {s.title}
                          </option>
                        ))}
                        <option value="Activity Booking">Adventures &amp; Activities</option>
                      </select>
                    </div>
                    <div>
                      <label className="block text-xs font-semibold uppercase tracking-[0.1em] text-[#475569] mb-1.5">
                        Membership ID (Optional)
                      </label>
                      <input
                        type="text"
                        value={memberId}
                        onChange={(e) => setMemberId(e.target.value)}
                        placeholder="e.g. FCI-2026-0041 or Guest"
                        className="w-full rounded-xl border border-[#d6cfc2] bg-[#faf8f4] px-4 py-3 text-sm text-[#141b2d] focus:outline-none focus:border-[#0f6b5e] focus:bg-white"
                      />
                    </div>
                  </div>

                  <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
                    <div>
                      <label className="block text-xs font-semibold uppercase tracking-[0.1em] text-[#475569] mb-1.5">
                        Full Name *
                      </label>
                      <input
                        type="text"
                        required
                        value={name}
                        onChange={(e) => setName(e.target.value)}
                        placeholder="Full name"
                        className="w-full rounded-xl border border-[#d6cfc2] bg-[#faf8f4] px-4 py-3 text-sm text-[#141b2d] focus:outline-none focus:border-[#0f6b5e] focus:bg-white"
                      />
                    </div>
                    <div>
                      <label className="block text-xs font-semibold uppercase tracking-[0.1em] text-[#475569] mb-1.5">
                        10-Digit Mobile *
                      </label>
                      <input
                        type="tel"
                        required
                        value={phone}
                        onChange={(e) => setPhone(e.target.value)}
                        placeholder="9876543210"
                        className="w-full rounded-xl border border-[#d6cfc2] bg-[#faf8f4] px-4 py-3 text-sm text-[#141b2d] focus:outline-none focus:border-[#0f6b5e] focus:bg-white"
                      />
                    </div>
                    <div>
                      <label className="block text-xs font-semibold uppercase tracking-[0.1em] text-[#475569] mb-1.5">
                        Email Address *
                      </label>
                      <input
                        type="email"
                        required
                        value={email}
                        onChange={(e) => setEmail(e.target.value)}
                        placeholder="you@example.com"
                        className="w-full rounded-xl border border-[#d6cfc2] bg-[#faf8f4] px-4 py-3 text-sm text-[#141b2d] focus:outline-none focus:border-[#0f6b5e] focus:bg-white"
                      />
                    </div>
                  </div>

                  <div>
                    <label className="block text-xs font-semibold uppercase tracking-[0.1em] text-[#475569] mb-1.5">
                      Destination / Flight Sector / Package *
                    </label>
                    <input
                      type="text"
                      required
                      value={destination}
                      onChange={(e) => setDestination(e.target.value)}
                      placeholder="e.g. Delhi to Goa / Dubai 5N6D Package / Schengen Visa"
                      className="w-full rounded-xl border border-[#d6cfc2] bg-[#faf8f4] px-4 py-3 text-sm text-[#141b2d] focus:outline-none focus:border-[#0f6b5e] focus:bg-white"
                    />
                  </div>

                  <div className="grid grid-cols-2 sm:grid-cols-4 gap-3">
                    <div>
                      <label className="block text-[11px] font-semibold uppercase tracking-[0.08em] text-[#475569] mb-1.5">
                        Check-In / Depart
                      </label>
                      <input
                        type="date"
                        value={checkIn}
                        onChange={(e) => setCheckIn(e.target.value)}
                        className="w-full rounded-xl border border-[#d6cfc2] bg-[#faf8f4] px-3 py-2.5 text-xs text-[#141b2d] focus:outline-none focus:border-[#0f6b5e]"
                      />
                    </div>
                    <div>
                      <label className="block text-[11px] font-semibold uppercase tracking-[0.08em] text-[#475569] mb-1.5">
                        Check-Out / Return
                      </label>
                      <input
                        type="date"
                        value={checkOut}
                        onChange={(e) => setCheckOut(e.target.value)}
                        className="w-full rounded-xl border border-[#d6cfc2] bg-[#faf8f4] px-3 py-2.5 text-xs text-[#141b2d] focus:outline-none focus:border-[#0f6b5e]"
                      />
                    </div>
                    <div>
                      <label className="block text-[11px] font-semibold uppercase tracking-[0.08em] text-[#475569] mb-1.5">
                        Adults
                      </label>
                      <input
                        type="number"
                        min={1}
                        max={30}
                        value={adults}
                        onChange={(e) => setAdults(e.target.value)}
                        className="w-full rounded-xl border border-[#d6cfc2] bg-[#faf8f4] px-3 py-2.5 text-xs text-[#141b2d] focus:outline-none focus:border-[#0f6b5e]"
                      />
                    </div>
                    <div>
                      <label className="block text-[11px] font-semibold uppercase tracking-[0.08em] text-[#475569] mb-1.5">
                        Children
                      </label>
                      <input
                        type="number"
                        min={0}
                        max={20}
                        value={children}
                        onChange={(e) => setChildren(e.target.value)}
                        className="w-full rounded-xl border border-[#d6cfc2] bg-[#faf8f4] px-3 py-2.5 text-xs text-[#141b2d] focus:outline-none focus:border-[#0f6b5e]"
                      />
                    </div>
                  </div>

                  {serviceCategory === "Flight Arrangements" && (
                    <div>
                      <label className="block text-xs font-semibold uppercase tracking-[0.1em] text-[#475569] mb-1.5">
                        Preferred Cabin Class
                      </label>
                      <select
                        value={flightClass}
                        onChange={(e) => setFlightClass(e.target.value)}
                        className="w-full rounded-xl border border-[#d6cfc2] bg-[#faf8f4] px-4 py-3 text-sm text-[#141b2d] focus:outline-none focus:border-[#0f6b5e]"
                      >
                        <option value="Economy">Economy</option>
                        <option value="Premium Economy">Premium Economy</option>
                        <option value="Business Class">Business Class</option>
                        <option value="First Class">First Class</option>
                      </select>
                    </div>
                  )}

                  <div>
                    <label className="block text-xs font-semibold uppercase tracking-[0.1em] text-[#475569] mb-1.5">
                      Preferences &amp; Itinerary Notes
                    </label>
                    <textarea
                      rows={3}
                      value={notes}
                      onChange={(e) => setNotes(e.target.value)}
                      placeholder="Airport pickup timings, hotel category, meal preferences, or visa questions..."
                      className="w-full rounded-xl border border-[#d6cfc2] bg-[#faf8f4] px-4 py-3 text-sm text-[#141b2d] focus:outline-none focus:border-[#0f6b5e] focus:bg-white"
                    />
                  </div>

                  {error && (
                    <div className="rounded-xl bg-[#fef2f2] border border-[#fecaca] px-4 py-3 text-xs font-medium text-[#991b1b]">
                      {error}
                    </div>
                  )}

                  <button
                    type="submit"
                    disabled={submitting}
                    className="w-full rounded-xl bg-[#0f6b5e] hover:bg-[#0b5248] text-white py-4 px-6 text-xs font-semibold uppercase tracking-[0.16em] transition-all shadow-md disabled:opacity-60 cursor-pointer"
                  >
                    {submitting
                      ? "Sending to Travel Desk..."
                      : "Submit Travel Desk Request →"}
                  </button>
                </form>
              </>
            )}
          </div>

          {/* Right Office / Concierge Info Card */}
          <div className="lg:col-span-5 space-y-5">
            <div className="rounded-2xl bg-[#141b2d] text-white p-7 border border-[#b08d57]/35 shadow-xl">
              <p className="text-[10px] uppercase tracking-[0.22em] text-[#d6b884] font-semibold mb-2">
                Central Reservations &amp; Support
              </p>
              <h3 className="font-serif text-2xl text-white mb-4">
                Direct Travel Desk Channels
              </h3>
              <div className="space-y-4 text-xs sm:text-sm text-[#cbd5e1]">
                <div className="flex items-start gap-3">
                  <Mail className="w-4 h-4 text-[#8be0d2] shrink-0 mt-0.5" />
                  <div>
                    <span className="block text-[11px] uppercase tracking-wider text-[#94a3b8]">
                      Official Concierge Email
                    </span>
                    <a
                      href={`mailto:${SITE_BRAND.conciergeEmail}`}
                      className="text-white font-semibold hover:text-[#d6b884]"
                    >
                      {SITE_BRAND.conciergeEmail}
                    </a>
                  </div>
                </div>
                <div className="flex items-start gap-3">
                  <Calendar className="w-4 h-4 text-[#d6b884] shrink-0 mt-0.5" />
                  <div>
                    <span className="block text-[11px] uppercase tracking-wider text-[#94a3b8]">
                      Desk Hours
                    </span>
                    <span>Mon – Sat, 10:30 AM – 6:30 PM IST</span>
                  </div>
                </div>
                <div className="flex items-start gap-3">
                  <MapPin className="w-4 h-4 text-[#8be0d2] shrink-0 mt-0.5" />
                  <div>
                    <span className="block text-[11px] uppercase tracking-wider text-[#94a3b8]">
                      Registered Office
                    </span>
                    <span className="leading-relaxed">
                      {SITE_BRAND.registeredOffice}
                    </span>
                  </div>
                </div>
              </div>

              <div className="mt-6 pt-5 border-t border-white/15 flex items-start gap-2.5 text-xs text-[#cbd5e1]">
                <ShieldCheck className="w-4 h-4 text-[#d6b884] shrink-0 mt-0.5" />
                <span>
                  All Travel Desk submissions sync directly to Fairmont Club International&apos;s reservation team — Members and Non-Members welcome.
                </span>
              </div>
            </div>
          </div>
        </div>
      </section>
    </div>
  );
}
