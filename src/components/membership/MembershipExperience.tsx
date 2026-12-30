"use client";

import React, { useState } from "react";
import Link from "next/link";
import {
  ADDITIONAL_FEATURES,
  ADDITIONAL_FEATURES_IMAGES,
  CLOSING_CTA,
  COMPARISON_DATA,
  DISCOVER_DESTINATIONS,
  HOW_IT_WORKS_STEPS,
  INVESTMENT_PILLARS,
  MEMBER_EXCLUSIVE_NARRATIVE,
  MEMBER_PERKS_CARDS,
  MEMBERSHIP_FAQS,
  MEMBERSHIP_HERO,
  MEMBERSHIP_WELCOME,
  PACKAGE_PRICE_ROWS,
  PAYMENT_AND_NOTES,
  ROOM_CATEGORIES_SEASONS,
  SEASON_LEGENDS,
  SEASON_MATRIX_ROWS,
  SEASON_PLAN_CARDS,
  SPACIOUS_ROOMS,
  STANDS_APART_CARD,
  TRAVELLER_AUDIENCE_TAGS,
  WHY_CHOOSE_FEATURES,
  type MembershipBenefitCard,
  type MembershipDestinationCategory,
} from "@/data/membershipCatalog";
import { ApplyMembershipModal } from "./ApplyMembershipModal";
import { ResilientImage } from "@/components/ResilientImage";
import "./membership-fern.css";

function FeatureIcon({ name }: { name: MembershipBenefitCard["icon"] }) {
  switch (name) {
    case "compass":
      return (
        <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2">
          <circle cx="12" cy="12" r="10" />
          <polygon points="16.24 7.76 14.12 14.12 7.76 16.24 9.88 9.88 16.24 7.76" />
        </svg>
      );
    case "savings":
      return (
        <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2">
          <path d="M12 2v20M17 5H9.5a3.5 3.5 0 0 0 0 7h5a3.5 3.5 0 0 1 0 7H6" />
        </svg>
      );
    case "family":
    case "users":
      return (
        <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2">
          <path d="M17 21v-2a4 4 0 0 0-4-4H5a4 4 0 0 0-4 4v2" />
          <circle cx="9" cy="7" r="4" />
          <path d="M23 21v-2a4 4 0 0 0-3-3.87M16 3.13a4 4 0 0 1 0 7.75" />
        </svg>
      );
    case "calendar":
      return (
        <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2">
          <rect x="3" y="4" width="18" height="18" rx="2" />
          <line x1="16" y1="2" x2="16" y2="6" />
          <line x1="8" y1="2" x2="8" y2="6" />
          <line x1="3" y1="10" x2="21" y2="10" />
        </svg>
      );
    case "headset":
      return (
        <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2">
          <path d="M3 18v-6a9 9 0 0 1 18 0v6" />
          <path d="M21 19a2 2 0 0 1-2 2h-1a2 2 0 0 1-2-2v-3a2 2 0 0 1 2-2h3zM3 19a2 2 0 0 0 2 2h1a2 2 0 0 0 2-2v-3a2 2 0 0 0-2-2H3z" />
        </svg>
      );
    case "crown":
      return (
        <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2">
          <path d="M2 19h20M4 16L2 6l5.5 4.5L12 4l4.5 6.5L22 6l-2 10H4z" />
        </svg>
      );
    case "hotel":
    default:
      return (
        <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2">
          <path d="M3 21h18M5 21V7l7-4 7 4v14M9 21v-4h6v4" />
        </svg>
      );
  }
}

function DestinationIcon({ name }: { name: MembershipDestinationCategory["icon"] }) {
  switch (name) {
    case "beach":
      return (
        <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2">
          <path d="M2 20c3-2 6-2 9 0 3 2 6 2 9 0" />
          <path d="M12 12V3a6 6 0 0 1 6 6H6a6 6 0 0 1 6-6z" />
        </svg>
      );
    case "mountain":
      return (
        <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2">
          <path d="M8 3l4 8 5-5 5 15H2L8 3z" />
        </svg>
      );
    case "wildlife":
      return (
        <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2">
          <path d="M12 3a5 5 0 0 0-5 5v3a5 5 0 0 0 10 0V8a5 5 0 0 0-5-5z" />
          <path d="M12 21v-5" />
        </svg>
      );
    case "heritage":
      return (
        <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2">
          <path d="M3 21h18M4 21V10l8-6 8 6v11M9 21v-6h6v6" />
        </svg>
      );
    case "globe":
    default:
      return (
        <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2">
          <circle cx="12" cy="12" r="10" />
          <line x1="2" y1="12" x2="22" y2="12" />
          <path d="M12 2a15.3 15.3 0 0 1 4 10 15.3 15.3 0 0 1-4 10 15.3 15.3 0 0 1-4-10 15.3 15.3 0 0 1 4-10z" />
        </svg>
      );
  }
}

function ArrowRightIcon() {
  return (
    <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.5">
      <path d="M5 12h14M13 5l7 7-7 7" />
    </svg>
  );
}

export function MembershipExperience() {
  const [openFaqId, setOpenFaqId] = useState<string>(MEMBERSHIP_FAQS[0]?.id ?? "faq-1");
  const [selectedSeason, setSelectedSeason] = useState<"hp" | "pk" | "md" | "of" | null>(null);
  const [roomView, setRoomView] = useState<"both" | "t1" | "t2">("both");
  const [showCompareTable, setShowCompareTable] = useState(false);
  const [modalOpen, setModalOpen] = useState(false);

  return (
    <div className="fm-mem-scope">
      {/* 1. HERO BANNER */}
      <section className="page-hero" aria-label="Membership Plans Hero">
        <ResilientImage
          src={MEMBERSHIP_HERO.image}
          fallbackSrc={MEMBERSHIP_HERO.fallbackImage}
          alt={MEMBERSHIP_HERO.title}
          fill
          priority
          sizes="100vw"
          className="page-hero-bg object-cover object-center"
        />
        <div className="page-hero-ov" />
        <div className="h-ring h-ring-1" />
        <div className="h-ring h-ring-2" />
        <div className="h-dot h-dot-1" />
        <div className="h-dot h-dot-2" />
        <svg
          className="hero-plane"
          viewBox="0 0 80 32"
          fill="none"
          xmlns="http://www.w3.org/2000/svg"
          aria-hidden="true"
        >
          <path d="M0 18L60 8L80 16L60 18L55 28L45 20L0 18Z" fill="white" />
          <path d="M50 18L48 24L55 20Z" fill="white" opacity="0.6" />
        </svg>

        <div className="page-hero-content">
          <nav className="ph-bc" aria-label="Breadcrumb">
            <Link href="/">Home</Link>
            <svg className="ph-bc-sep" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.5">
              <polyline points="9 18 15 12 9 6" />
            </svg>
            <span>{MEMBERSHIP_HERO.breadcrumbCurrent}</span>
          </nav>

          <div className="ph-type">
            <span className="ph-type-dot" />
            {MEMBERSHIP_HERO.pill}
          </div>

          <span className="ph-script">{MEMBERSHIP_HERO.script}</span>
          <h1 className="ph-title">{MEMBERSHIP_HERO.title}</h1>
          <p className="ph-desc">{MEMBERSHIP_HERO.description}</p>

          <div className="ph-chips">
            {MEMBERSHIP_HERO.chips.map((chip) => (
              <span key={chip} className="ph-chip">
                {chip}
              </span>
            ))}
          </div>
        </div>

        <div className="ph-scroll" aria-hidden="true">
          <span>Scroll</span>
          <div className="ph-scroll-line" />
        </div>
      </section>

      {/* 2. WELCOME & HIGHLIGHTS */}
      <section className="ws">
        <div className="ws-inner">
          <div className="sec-center">
            <span className="sec-script">{MEMBERSHIP_WELCOME.script}</span>
            <h2 className="sec-title">{MEMBERSHIP_WELCOME.title}</h2>
          </div>

          <div className="welcome-prose">
            {MEMBERSHIP_WELCOME.paragraphs.map((p) => (
              <p key={p}>{p}</p>
            ))}
          </div>

          <div className="sec-center" style={{ marginBottom: 24 }}>
            <h3 className="text-lg font-bold text-[#041126]">{MEMBERSHIP_WELCOME.highlightsHeading}</h3>
          </div>

          <div className="trust-strip">
            {MEMBERSHIP_WELCOME.highlights.map((item) => (
              <span key={item} className="trust-pill">
                <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.6">
                  <polyline points="20 6 9 17 4 12" />
                </svg>
                {item}
              </span>
            ))}
          </div>

          <div className="cta-wrap">
            <p className="cta-kicker">{MEMBERSHIP_WELCOME.ctaHeadline}</p>
            <button type="button" className="cta-btn" onClick={() => setModalOpen(true)}>
              {MEMBERSHIP_WELCOME.ctaLabel}
              <ArrowRightIcon />
            </button>
          </div>
        </div>
      </section>

      {/* 3. WHY CHOOSE FAIRMONT CLUB INTERNATIONAL */}
      <section className="ws-alt">
        <div className="ws-inner">
          <div className="sec-center">
            <span className="sec-script">Our Promise</span>
            <h2 className="sec-title">Why Choose Fairmont Club International?</h2>
            <p className="sec-sub">
              Choosing the right travel partner makes every holiday more enjoyable. Fairmont Club International is
              committed to making every vacation simple, comfortable, and memorable.
            </p>
          </div>

          <div className="icon-grid">
            {WHY_CHOOSE_FEATURES.map((item) => (
              <article key={item.id} className="icon-card">
                <div className="icon-card-ico">
                  <FeatureIcon name={item.icon} />
                </div>
                <h3 className="icon-card-title">{item.title}</h3>
                <p className="icon-card-body">{item.description}</p>
              </article>
            ))}

            <article className="icon-card icon-card-dark">
              <div className="icon-card-ico">
                <FeatureIcon name="crown" />
              </div>
              <h3 className="icon-card-title">{STANDS_APART_CARD.title}</h3>
              <p className="icon-card-body">{STANDS_APART_CARD.description}</p>
            </article>
          </div>
        </div>
      </section>

      {/* 4. BENEFITS OF A FAIRMONT CLUB MEMBERSHIP (6 cards) */}
      <section className="ws">
        <div className="ws-inner">
          <div className="sec-center">
            <span className="sec-script">Member Perks</span>
            <h2 className="sec-title">Benefits of a Fairmont Club Membership</h2>
            <p className="sec-sub">
              When you become a Fairmont Club International member, you receive much more than accommodation.
            </p>
          </div>

          <div className="icon-grid">
            {MEMBER_PERKS_CARDS.map((card) => (
              <article key={card.id} className="icon-card">
                <div className="icon-card-ico">
                  <FeatureIcon name={card.icon} />
                </div>
                <h3 className="icon-card-title">{card.title}</h3>
                <p className="icon-card-body">{card.description}</p>
              </article>
            ))}
          </div>
        </div>
      </section>

      {/* 5. MEMBER EXCLUSIVE NARRATIVE WITH FLOATING PHOTOS */}
      <section className="ws-alt">
        <div className="ws-inner">
          <div className="benefits-grid">
            <div className="bv-wrap">
              <div className="bv-orbit" aria-hidden="true">
                <div className="bv-orbit-ring" />
                <div className="bv-orbit-dot" />
                <div className="bv-orbit-dot2" />
              </div>
              <div className="bv-sq" aria-hidden="true" />
              <div className="bv-img-main">
                <ResilientImage
                  src={MEMBER_EXCLUSIVE_NARRATIVE.imageMain}
                  alt="Fairmont Club International luxury resort pool view"
                  sizes="(max-width: 768px) 100vw, 480px"
                  className="h-full w-full object-cover"
                />
              </div>
              <div className="bv-img-sec">
                <ResilientImage
                  src={MEMBER_EXCLUSIVE_NARRATIVE.imageSecondary}
                  alt="Fairmont Club International member holiday escape"
                  sizes="300px"
                  className="h-full w-full object-cover"
                />
              </div>
              <div className="bv-stat">
                <div className="bv-stat-num">{MEMBER_EXCLUSIVE_NARRATIVE.statNum}</div>
                <div className="bv-stat-lbl">{MEMBER_EXCLUSIVE_NARRATIVE.statLabel}</div>
              </div>
            </div>

            <div>
              <span className="sec-script">{MEMBER_EXCLUSIVE_NARRATIVE.script}</span>
              <h2 className="sec-title">{MEMBER_EXCLUSIVE_NARRATIVE.title}</h2>
              <div className="sec-bar" />
              {MEMBER_EXCLUSIVE_NARRATIVE.paragraphs.map((p) => (
                <p key={p} className="benefits-body">
                  {p}
                </p>
              ))}
            </div>
          </div>
        </div>
      </section>

      {/* 6. LUXURY SPACIOUS ROOMS */}
      <section className="ws">
        <div className="ws-inner">
          <div className="sec-center">
            <span className="sec-script">Accommodations</span>
            <h2 className="sec-title">Luxury Spacious Rooms</h2>
            <p className="sec-sub">
              Imagine a holiday where every member of your family enjoys the comfort of their own room. With Fairmont
              Club International membership, spacious accommodations with premium amenities become your reality.
            </p>
          </div>

          <div className="rooms-grid">
            {SPACIOUS_ROOMS.map((room) => (
              <article key={room.id} className="room-card">
                <div className="room-img-wrap">
                  <ResilientImage src={room.image} alt={room.name} sizes="(max-width: 768px) 100vw, 320px" className="h-full w-full object-cover" />
                  <span className="room-badge">{room.badge}</span>
                </div>
                <div className="room-info">
                  <h3 className="room-name">{room.name}</h3>
                  <p className="room-desc">{room.description}</p>
                </div>
              </article>
            ))}
          </div>
        </div>
      </section>

      {/* 7. HOLIDAY MEMBERSHIP ADDITIONAL FEATURES */}
      <section className="ws-alt">
        <div className="ws-inner">
          <div className="features-grid">
            <div>
              <span className="sec-script">What&apos;s Included</span>
              <h2 className="sec-title">Holiday Membership Additional Features</h2>
              <div className="sec-bar" />
              <p className="sec-sub" style={{ marginBottom: 24 }}>
                Every membership comes packed with exclusive perks designed to make every journey seamless, memorable,
                and extraordinary.
              </p>

              <ul className="feat-list">
                {ADDITIONAL_FEATURES.map((feat) => (
                  <li key={feat}>
                    <span className="feat-ico">
                      <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.4">
                        <polyline points="20 6 9 17 4 12" />
                      </svg>
                    </span>
                    <span className="feat-txt">{feat}</span>
                  </li>
                ))}
              </ul>
            </div>

            <div className="fv-wrap">
              <div className="fv-badge">
                <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2">
                  <path d="M12 2l3.09 6.26L22 9.27l-5 4.87 1.18 6.88L12 17.77l-6.18 3.25L7 14.14 2 9.27l6.91-1.01L12 2z" />
                </svg>
                <div className="fv-badge-lbl">Member Only</div>
              </div>
              <div className="fv-img-top">
                <ResilientImage
                  src={ADDITIONAL_FEATURES_IMAGES.top}
                  alt="Signature travel lounge and experiences"
                  sizes="420px"
                  className="h-full w-full object-cover"
                />
              </div>
              <div className="fv-img-bot">
                <ResilientImage
                  src={ADDITIONAL_FEATURES_IMAGES.bottom}
                  alt="Relaxing resort terrace experience"
                  sizes="360px"
                  className="h-full w-full object-cover"
                />
              </div>
              <div className="fv-img-deco" aria-hidden="true">
                <ResilientImage
                  src={ADDITIONAL_FEATURES_IMAGES.deco}
                  alt=""
                  sizes="240px"
                  className="h-full w-full object-cover"
                />
              </div>
              <img
                src={ADDITIONAL_FEATURES_IMAGES.badgeIcon}
                alt="Curated travel suitcase emblem"
                className="fv-deco-suit"
                loading="lazy"
              />
            </div>
          </div>
        </div>
      </section>

      {/* 8. ROOM CATEGORIES — SEASONS & APARTMENT */}
      <section className="ws">
        <div className="ws-inner">
          <div className="sec-center">
            <span className="sec-script">Room Categories</span>
            <h2 className="sec-title">Seasons &amp; Apartment</h2>
            <p className="sec-sub">Apartment Categories (Business Price List)</p>
          </div>

          <div className="seasons-grid">
            {ROOM_CATEGORIES_SEASONS.map((cat) => (
              <article key={cat.id} className="season-card">
                <div className="season-card-img">
                  <ResilientImage src={cat.image} alt={cat.name} sizes="(max-width: 768px) 100vw, 560px" className="h-full w-full object-cover" />
                </div>
                <div className="season-card-body">
                  <h3 className="season-card-name">{cat.name}</h3>
                  <p className="season-card-desc">{cat.description}</p>
                  <span className="season-card-cap">
                    <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2">
                      <path d="M17 21v-2a4 4 0 0 0-4-4H5a4 4 0 0 0-4 4v2" />
                      <circle cx="9" cy="7" r="4" />
                    </svg>
                    {cat.capacity}
                  </span>
                </div>
              </article>
            ))}
          </div>
        </div>
      </section>

      {/* 9. HOLIDAY MEMBERSHIP PRICE ARCHITECTURE (BESPOKE FAIRMONT CARDS) */}
      <section className="py-20 bg-[#faf8f4] border-y border-[#e6dfd3]" id="pricing-matrix">
        <div className="max-w-[1320px] mx-auto px-5 sm:px-8 lg:px-12">
          <div className="text-center max-w-2xl mx-auto mb-10">
            <span className="sec-script">Privilege Tiers · 30 Years Tenure</span>
            <h2 className="font-serif text-3xl sm:text-5xl font-light text-[#141b2d] mt-1 mb-3">
              Holiday Membership Investment Plans
            </h2>
            <p className="text-sm sm:text-base text-[#475569] leading-relaxed">
              Select your preferred apartment category and holiday season window — built for 30 years of luxury family vacations.
            </p>
          </div>

          {/* Room Category Switcher + Season Filter */}
          <div className="flex flex-col md:flex-row items-center justify-between gap-4 mb-10">
            <div
              className="inline-flex p-1.5 rounded-2xl bg-[#141b2d] text-white shadow-md"
              role="group"
              aria-label="Room pricing toggle"
            >
              {[
                { id: "both", label: "Compare T1 & T2" },
                { id: "t1", label: "T1 Standard (2+2)" },
                { id: "t2", label: "T2 Suite (4+2)" },
              ].map((opt) => (
                <button
                  key={opt.id}
                  type="button"
                  onClick={() => setRoomView(opt.id as "both" | "t1" | "t2")}
                  className={`px-4 py-2.5 rounded-xl text-xs font-semibold uppercase tracking-[0.1em] transition-all cursor-pointer ${
                    roomView === opt.id
                      ? "bg-[#b08d57] text-[#141b2d] shadow-sm"
                      : "text-[#cbd5e1] hover:text-white"
                  }`}
                >
                  {opt.label}
                </button>
              ))}
            </div>

            <div className="flex flex-wrap justify-center gap-2" role="group" aria-label="Highlight season">
              {SEASON_LEGENDS.map((leg) => {
                const active = selectedSeason === leg.key;
                return (
                  <button
                    key={leg.key}
                    type="button"
                    onClick={() => setSelectedSeason((prev) => (prev === leg.key ? null : leg.key))}
                    className={`px-3.5 py-2 rounded-xl text-xs font-semibold border transition-all cursor-pointer ${
                      active
                        ? "bg-[#0f6b5e] text-white border-[#0f6b5e] shadow-sm"
                        : "bg-white text-[#475569] border-[#d6cfc2] hover:border-[#141b2d]"
                    }`}
                  >
                    {leg.label}
                  </button>
                );
              })}
            </div>
          </div>

          {/* 4 Unique Tier Architecture Cards */}
          <div className="grid grid-cols-1 md:grid-cols-2 xl:grid-cols-4 gap-6 items-stretch">
            {SEASON_PLAN_CARDS.map((plan) => {
              const isHighlighted =
                selectedSeason === plan.key || (!selectedSeason && plan.featured);
              const isDark = Boolean(plan.featured);

              return (
                <article
                  key={plan.key}
                  className={`rounded-2xl border p-6 flex flex-col justify-between transition-all duration-300 ${
                    isDark
                      ? "bg-[#141b2d] text-white border-[#b08d57] shadow-[0_20px_50px_rgba(20,27,45,0.22)] xl:-translate-y-1.5"
                      : "bg-white text-[#141b2d] border-[#e6dfd3] shadow-[0_10px_30px_rgba(20,27,45,0.06)] hover:-translate-y-1 hover:shadow-[0_16px_40px_rgba(20,27,45,0.1)]"
                  } ${
                    isHighlighted && !isDark
                      ? "ring-2 ring-[#0f6b5e] border-[#0f6b5e]"
                      : ""
                  }`}
                >
                  <div>
                    <div className="flex items-center justify-between gap-2 mb-3">
                      <span
                        className={`text-[10px] font-bold uppercase tracking-[0.16em] px-2.5 py-1 rounded-full ${
                          isDark
                            ? "bg-[#b08d57] text-[#141b2d]"
                            : "bg-[#eef6f4] text-[#0f6b5e] border border-[#0f6b5e]/20"
                        }`}
                      >
                        {plan.badge}
                      </span>
                      <span
                        className={`text-[11px] font-medium ${
                          isDark ? "text-[#d6b884]" : "text-[#64748b]"
                        }`}
                      >
                        30 Yrs
                      </span>
                    </div>

                    <h3
                      className={`font-serif text-3xl font-light mb-1.5 ${
                        isDark ? "text-white" : "text-[#141b2d]"
                      }`}
                    >
                      {plan.title}
                    </h3>
                    <p
                      className={`text-xs leading-relaxed min-h-[34px] mb-5 ${
                        isDark ? "text-[#cbd5e1]" : "text-[#64748b]"
                      }`}
                    >
                      {plan.tagline}
                    </p>

                    {/* Pricing Box */}
                    <div
                      className={`rounded-xl p-4 mb-5 border ${
                        isDark
                          ? "bg-white/[0.06] border-white/15"
                          : "bg-[#faf8f4] border-[#e6dfd3]"
                      }`}
                    >
                      {(roomView === "both" || roomView === "t1") && (
                        <div className={roomView === "both" ? "pb-3 mb-3 border-b border-dashed border-current/15" : ""}>
                          <span
                            className={`block text-[10px] uppercase tracking-[0.15em] font-semibold ${
                              isDark ? "text-[#cbd5e1]" : "text-[#64748b]"
                            }`}
                          >
                            T1 Standard Room (2+2)
                          </span>
                          <span
                            className={`font-serif text-2xl sm:text-[1.7rem] font-semibold ${
                              isDark ? "text-[#f0dfc2]" : "text-[#0f6b5e]"
                            }`}
                          >
                            {plan.t1Price}
                          </span>
                        </div>
                      )}

                      {(roomView === "both" || roomView === "t2") && (
                        <div>
                          <span
                            className={`block text-[10px] uppercase tracking-[0.15em] font-semibold ${
                              isDark ? "text-[#cbd5e1]" : "text-[#64748b]"
                            }`}
                          >
                            T2 Suite Room (4+2)
                          </span>
                          <span
                            className={`font-serif text-2xl sm:text-[1.7rem] font-semibold ${
                              isDark ? "text-white" : "text-[#141b2d]"
                            }`}
                          >
                            {plan.t2Price}
                          </span>
                        </div>
                      )}
                    </div>

                    {/* Eligibility Checklist */}
                    <p
                      className={`text-[10px] font-bold uppercase tracking-[0.16em] mb-2.5 ${
                        isDark ? "text-[#d6b884]" : "text-[#94a3b8]"
                      }`}
                    >
                      Holiday Windows Included
                    </p>
                    <ul className="space-y-2 mb-6">
                      {SEASON_MATRIX_ROWS.map((row) => {
                        const allowed = row[plan.field];
                        return (
                          <li
                            key={row.criterion}
                            className={`flex items-start gap-2 text-xs leading-snug ${
                              allowed
                                ? isDark
                                  ? "text-[#e2e8f0]"
                                  : "text-[#334155]"
                                : isDark
                                  ? "text-white/30 line-through"
                                  : "text-[#94a3b8]/70 line-through"
                            }`}
                          >
                            <span
                              className={`font-bold shrink-0 ${
                                allowed
                                  ? isDark
                                    ? "text-[#8be0d2]"
                                    : "text-[#0f6b5e]"
                                  : "opacity-50"
                              }`}
                            >
                              {allowed ? "✓" : "✕"}
                            </span>
                            <span>{row.criterion}</span>
                          </li>
                        );
                      })}
                    </ul>
                  </div>

                  <button
                    type="button"
                    onClick={() => setModalOpen(true)}
                    className={`w-full rounded-xl py-3 px-4 text-xs font-semibold uppercase tracking-[0.14em] transition-colors cursor-pointer ${
                      isDark
                        ? "bg-[#b08d57] hover:bg-[#c8a36a] text-[#141b2d]"
                        : "bg-[#141b2d] hover:bg-[#0f6b5e] text-white"
                    }`}
                  >
                    Enquire {plan.title} →
                  </button>
                </article>
              );
            })}
          </div>

          {/* Optional Compact Side-by-Side Comparison Matrix Toggle */}
          <div className="mt-10 text-center">
            <button
              type="button"
              onClick={() => setShowCompareTable((prev) => !prev)}
              className="inline-flex items-center gap-2 rounded-xl border border-[#d6cfc2] bg-white hover:border-[#141b2d] px-5 py-2.5 text-xs font-semibold uppercase tracking-[0.12em] text-[#141b2d] transition-colors cursor-pointer"
            >
              <span>
                {showCompareTable
                  ? "Hide Full Comparison Table ↑"
                  : "View Full Side-by-Side Matrix ↓"}
              </span>
            </button>

            {showCompareTable && (
              <div className="mt-6 overflow-x-auto rounded-2xl border border-[#e6dfd3] bg-white shadow-sm text-left">
                <table className="w-full min-w-[680px] border-collapse text-sm">
                  <thead>
                    <tr className="bg-[#141b2d] text-white">
                      <th className="py-4 px-5 text-left font-medium text-xs uppercase tracking-[0.14em]">
                        When Do You Prefer To Holiday
                      </th>
                      <th className="py-4 px-4 text-center font-semibold text-xs uppercase tracking-[0.12em] text-[#f0dfc2]">
                        High-Peak
                      </th>
                      <th className="py-4 px-4 text-center font-semibold text-xs uppercase tracking-[0.12em]">
                        Peak
                      </th>
                      <th className="py-4 px-4 text-center font-semibold text-xs uppercase tracking-[0.12em]">
                        Mid Season
                      </th>
                      <th className="py-4 px-4 text-center font-semibold text-xs uppercase tracking-[0.12em]">
                        Off Season
                      </th>
                    </tr>
                  </thead>
                  <tbody>
                    {SEASON_MATRIX_ROWS.map((row) => (
                      <tr key={row.criterion} className="border-b border-[#efe9de]">
                        <td className="py-3 px-5 text-xs sm:text-sm font-medium text-[#334155]">
                          {row.criterion}
                        </td>
                        <td className="py-3 px-4 text-center text-[#0f6b5e] font-bold">
                          {row.highPeak ? "✓" : "✕"}
                        </td>
                        <td className="py-3 px-4 text-center font-bold">
                          {row.peak ? (
                            <span className="text-[#0f6b5e]">✓</span>
                          ) : (
                            <span className="text-[#cbd5e1]">✕</span>
                          )}
                        </td>
                        <td className="py-3 px-4 text-center font-bold">
                          {row.mid ? (
                            <span className="text-[#0f6b5e]">✓</span>
                          ) : (
                            <span className="text-[#cbd5e1]">✕</span>
                          )}
                        </td>
                        <td className="py-3 px-4 text-center font-bold">
                          {row.off ? (
                            <span className="text-[#0f6b5e]">✓</span>
                          ) : (
                            <span className="text-[#cbd5e1]">✕</span>
                          )}
                        </td>
                      </tr>
                    ))}
                    {PACKAGE_PRICE_ROWS.map((row) => (
                      <tr key={row.tierLabel} className="bg-[#faf8f4] border-b border-[#e6dfd3] font-semibold">
                        <td className="py-3.5 px-5 text-xs sm:text-sm text-[#141b2d]">
                          {row.tierLabel}
                        </td>
                        <td className="py-3.5 px-4 text-center text-[#141b2d]">
                          {row.highPeak}
                        </td>
                        <td className="py-3.5 px-4 text-center text-[#0f6b5e]">
                          {row.peak}
                        </td>
                        <td className="py-3.5 px-4 text-center text-[#334155]">
                          {row.mid}
                        </td>
                        <td className="py-3.5 px-4 text-center text-[#475569]">
                          {row.off}
                        </td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>
            )}
          </div>
        </div>
      </section>

      {/* 10. PAYMENT & NOTES */}
      <section className="ws">
        <div className="ws-inner">
          <div className="sec-center">
            <span className="sec-script">Terms</span>
            <h2 className="sec-title">Payment &amp; Notes</h2>
          </div>

          <div className="pay-grid">
            <article className="pay-card">
              <div className="pay-card-ico">
                <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2">
                  <rect x="2" y="5" width="20" height="14" rx="2" />
                  <line x1="2" y1="10" x2="22" y2="10" />
                </svg>
              </div>
              <h3 className="pay-card-title">{PAYMENT_AND_NOTES.paymentTitle}</h3>
              <p className="pay-card-body">{PAYMENT_AND_NOTES.paymentBody}</p>
            </article>

            <article className="pay-card">
              <div className="pay-card-ico">
                <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2">
                  <path d="M12 2l3.09 6.26L22 9.27l-5 4.87 1.18 6.88L12 17.77l-6.18 3.25L7 14.14 2 9.27l6.91-1.01L12 2z" />
                </svg>
              </div>
              <h3 className="pay-card-title">{PAYMENT_AND_NOTES.summaryTitle}</h3>
              <p className="pay-card-body">{PAYMENT_AND_NOTES.summaryBody}</p>
            </article>

            <article className="pay-note">
              <div className="pay-note-head">
                <div className="pay-note-ico">
                  <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2">
                    <circle cx="12" cy="12" r="10" />
                    <line x1="12" y1="8" x2="12" y2="12" />
                    <line x1="12" y1="16" x2="12.01" y2="16" />
                  </svg>
                </div>
                <h3 className="pay-note-title">{PAYMENT_AND_NOTES.noteTitle}</h3>
              </div>
              <p className="pay-note-body">{PAYMENT_AND_NOTES.noteBody}</p>
              <p className="pay-note-fine">{PAYMENT_AND_NOTES.noteFine}</p>
            </article>
          </div>
        </div>
      </section>

      {/* 11. SMART COMPARISON */}
      <section className="ws-alt">
        <div className="ws-inner">
          <div className="sec-center">
            <span className="sec-script">Smart Comparison</span>
            <h2 className="sec-title">Holiday Membership vs Hotel Booking — Which Offers Better Value?</h2>
            <p className="sec-sub">
              Many travellers wonder whether they should continue booking hotels individually or invest in a holiday
              membership. Compare predictable member privileges with fluctuating retail tariffs.
            </p>
          </div>

          <div className="cmp-grid">
            <article className="cmp-card good">
              <div className="cmp-card-head">
                <div className="cmp-card-ico">
                  <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.4">
                    <polyline points="20 6 9 17 4 12" />
                  </svg>
                </div>
                <h3 className="cmp-card-title">{COMPARISON_DATA.membershipTitle}</h3>
              </div>
              <ul className="cmp-list">
                {COMPARISON_DATA.membershipItems.map((item) => (
                  <li key={item}>
                    <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.5">
                      <polyline points="20 6 9 17 4 12" />
                    </svg>
                    <span>{item}</span>
                  </li>
                ))}
              </ul>
            </article>

            <article className="cmp-card bad">
              <div className="cmp-card-head">
                <div className="cmp-card-ico">
                  <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.4">
                    <line x1="18" y1="6" x2="6" y2="18" />
                    <line x1="6" y1="6" x2="18" y2="18" />
                  </svg>
                </div>
                <h3 className="cmp-card-title">{COMPARISON_DATA.hotelTitle}</h3>
              </div>
              <ul className="cmp-list">
                {COMPARISON_DATA.hotelItems.map((item) => (
                  <li key={item}>
                    <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.4">
                      <line x1="18" y1="6" x2="6" y2="18" />
                      <line x1="6" y1="6" x2="18" y2="18" />
                    </svg>
                    <span>{item}</span>
                  </li>
                ))}
              </ul>
            </article>
          </div>

          <p className="cmp-closing">{COMPARISON_DATA.closingLine}</p>
        </div>
      </section>

      {/* 12. HOW OUR HOLIDAY MEMBERSHIP WORKS */}
      <section className="ws">
        <div className="ws-inner">
          <div className="sec-center">
            <span className="sec-script">Getting Started</span>
            <h2 className="sec-title">How Our Holiday Membership Works</h2>
            <p className="sec-sub">Becoming a Fairmont Club International member is simple.</p>
          </div>

          <div className="steps-row">
            {HOW_IT_WORKS_STEPS.map((step) => (
              <article key={step.number} className="step-card">
                <div className="step-num">{step.number}</div>
                <h3 className="step-title">{step.title}</h3>
                <p className="step-body">{step.description}</p>
              </article>
            ))}
          </div>
        </div>
      </section>

      {/* 13. MADE FOR YOU — AUDIENCE PILLS */}
      <section className="ws-alt">
        <div className="ws-inner">
          <div className="sec-center">
            <span className="sec-script">Made For You</span>
            <h2 className="sec-title">Holiday Membership Plans Designed for Every Traveller</h2>
            <p className="sec-sub">
              Whether you&apos;re looking for an accessible holiday membership, a family suite plan, or a long-term
              travel solution, Fairmont Club International offers plans designed for your lifestyle.
            </p>
          </div>

          <div className="tag-cloud">
            {TRAVELLER_AUDIENCE_TAGS.map((tag) => (
              <span key={tag} className="tag-pill">
                {tag}
              </span>
            ))}
          </div>
        </div>
      </section>

      {/* 14. DISCOVER INCREDIBLE HOLIDAY DESTINATIONS */}
      <section className="ws">
        <div className="ws-inner">
          <div className="sec-center">
            <span className="sec-script">Where to Go</span>
            <h2 className="sec-title">Discover Incredible Holiday Destinations</h2>
            <p className="sec-sub">
              Your Fairmont Club International membership opens the door to exciting destinations across India and
              abroad.
            </p>
          </div>

          <div className="dest-grid">
            {DISCOVER_DESTINATIONS.map((dest) => (
              <Link key={dest.id} href={dest.href} className="dest-card">
                <div className="dest-card-ico">
                  <DestinationIcon name={dest.icon} />
                </div>
                <h3 className="dest-card-title">{dest.title}</h3>
                <p className="dest-card-body">{dest.places}</p>
              </Link>
            ))}
          </div>
        </div>
      </section>

      {/* 15. WHY INVEST IN A LIFETIME HOLIDAY MEMBERSHIP */}
      <section className="ws-alt">
        <div className="ws-inner">
          <div className="pay-grid">
            {INVESTMENT_PILLARS.map((pillar) => (
              <article key={pillar.id} className="pay-card">
                <div className="pay-card-ico">
                  <FeatureIcon name="crown" />
                </div>
                <h3 className="pay-card-title">{pillar.title}</h3>
                <p className="pay-card-body">{pillar.body}</p>
              </article>
            ))}
          </div>
        </div>
      </section>

      {/* 16. FREQUENTLY ASKED QUESTIONS */}
      <section className="ws" id="membership-faq">
        <div className="ws-inner">
          <div className="sec-center">
            <span className="sec-script">Got Questions?</span>
            <h2 className="sec-title">Frequently Asked Questions</h2>
          </div>

          <div className="faq-list">
            {MEMBERSHIP_FAQS.map((faq) => {
              const isOpen = openFaqId === faq.id;
              return (
                <div key={faq.id} className={`faq-item ${isOpen ? "open" : ""}`}>
                  <button
                    type="button"
                    className="faq-q"
                    aria-expanded={isOpen}
                    aria-controls={`${faq.id}-answer`}
                    onClick={() => setOpenFaqId((prev) => (prev === faq.id ? "" : faq.id))}
                  >
                    <span className="faq-q-txt">{faq.question}</span>
                    <span className="faq-q-ico" aria-hidden="true">
                      <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.4">
                        <line x1="12" y1="5" x2="12" y2="19" />
                        <line x1="5" y1="12" x2="19" y2="12" />
                      </svg>
                    </span>
                  </button>
                  {isOpen && (
                    <div id={`${faq.id}-answer`} className="faq-a-inner">
                      {faq.answer}
                    </div>
                  )}
                </div>
              );
            })}
          </div>
        </div>
      </section>

      {/* 17. CLOSING CTA BANNER */}
      <section className="ws-alt" id="enquiry">
        <div className="ws-inner">
          <div className="sec-center" style={{ marginBottom: 24 }}>
            <span className="sec-script">{CLOSING_CTA.script}</span>
            <h2 className="sec-title">{CLOSING_CTA.title}</h2>
            <p className="sec-sub">{CLOSING_CTA.subtitle}</p>
          </div>
          <div className="cta-wrap">
            <button type="button" className="cta-btn" onClick={() => setModalOpen(true)}>
              {CLOSING_CTA.buttonLabel}
              <ArrowRightIcon />
            </button>
          </div>
        </div>
      </section>

      {/* FLOATING VERTICAL APPLY FOR MEMBERSHIP TAB */}
      <button
        type="button"
        className="fm-am-tab"
        onClick={() => setModalOpen(true)}
        aria-label="Apply for membership"
      >
        APPLY FOR MEMBERSHIP
      </button>

      {/* MODAL FORM */}
      <ApplyMembershipModal open={modalOpen} onClose={() => setModalOpen(false)} />
    </div>
  );
}
