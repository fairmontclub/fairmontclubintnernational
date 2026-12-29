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

      {/* 9. HOLIDAY MEMBERSHIP PRICE LIST MATRIX */}
      <section className="ws-alt" id="pricing-matrix">
        <div className="ws-inner">
          <div className="sec-center">
            <span className="sec-script">Pricing</span>
            <h2 className="sec-title">Holiday Membership Price List</h2>
            <p className="sec-sub">
              Choose the season plan that suits your holiday lifestyle — from all-access High-Peak to value-driven
              Off-season.
            </p>
          </div>

          <div className="legend-pills" role="group" aria-label="Filter highlight season column">
            {SEASON_LEGENDS.map((leg) => (
              <button
                key={leg.key}
                type="button"
                className={`lp ${leg.key} ${selectedSeason === leg.key ? "active" : ""}`}
                onClick={() => setSelectedSeason((prev) => (prev === leg.key ? null : leg.key))}
              >
                <span className="dot" />
                {leg.label}
              </button>
            ))}
          </div>

          <div className="tbl-wrap">
            <table className="ptbl">
              <thead>
                <tr>
                  <th className="th-label">When do you prefer to holiday</th>
                  <th className="th-hp">High-Peak</th>
                  <th className="th-pk">Peak</th>
                  <th className="th-md">Mid</th>
                  <th className="th-of">Off</th>
                </tr>
              </thead>
              <tbody>
                {SEASON_MATRIX_ROWS.map((row) => (
                  <tr key={row.criterion}>
                    <td className="td-label">{row.criterion}</td>
                    <td className={`td-cell ${selectedSeason === "hp" ? "hl" : ""}`}>
                      {row.highPeak ? <span className="chk">✓</span> : <span className="crs">✕</span>}
                    </td>
                    <td className={`td-cell ${selectedSeason === "pk" ? "hl" : ""}`}>
                      {row.peak ? <span className="chk">✓</span> : <span className="crs">✕</span>}
                    </td>
                    <td className={`td-cell ${selectedSeason === "md" ? "hl" : ""}`}>
                      {row.mid ? <span className="chk">✓</span> : <span className="crs">✕</span>}
                    </td>
                    <td className={`td-cell ${selectedSeason === "of" ? "hl" : ""}`}>
                      {row.off ? <span className="chk">✓</span> : <span className="crs">✕</span>}
                    </td>
                  </tr>
                ))}

                {PACKAGE_PRICE_ROWS.map((row) => (
                  <tr key={row.tierLabel} className="price-row">
                    <td className="td-label">{row.tierLabel}</td>
                    <td className="td-price hp">{row.highPeak}</td>
                    <td className="td-price pk">{row.peak}</td>
                    <td className="td-price md">{row.mid}</td>
                    <td className="td-price of">{row.off}</td>
                  </tr>
                ))}
              </tbody>
            </table>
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
