"use client";

import React from "react";
import {
  AIRLINE_PARTNERS,
  MEDIA_PARTNERS,
  PROPERTY_PARTNERS,
} from "@/data/partnerArrangements";
import "./partner-marquees.css";

const PROPERTY_ROW_2 = [...PROPERTY_PARTNERS].reverse();
const AIRLINE_ROW_2 = [...AIRLINE_PARTNERS].reverse();

export function PartnerArrangementsSection() {
  return (
    <div id="partner-associates" className="scroll-mt-24">
      {/* 1. OUR PROPERTIES ARRANGEMENTS */}
      <section className="fm-pm-section" aria-label="Our Properties Arrangements">
        <div className="fm-pm-glow" aria-hidden="true" />
        <div className="fm-pm-dot fm-pm-dot-1" aria-hidden="true" />
        <div className="fm-pm-dot fm-pm-dot-2" aria-hidden="true" />
        <div className="fm-pm-dot fm-pm-dot-3" aria-hidden="true" />
        <div className="fm-pm-dot fm-pm-dot-4" aria-hidden="true" />

        <div className="fm-pm-header">
          <span className="fm-pm-script">Holiday Stay Selections</span>
          <h2 className="fm-pm-heading">Curated Hotel &amp; Resort Bookings</h2>
        </div>

        <div className="fm-pm-marquee-wrap">
          <div className="fm-pm-track fm-pm-track-1">
            {PROPERTY_PARTNERS.map((item, idx) => (
              <div key={`pm1-a-${idx}`} className="fm-pm-logo-card">
                <img src={item.image} alt={item.name} loading="eager" />
              </div>
            ))}
            {PROPERTY_PARTNERS.map((item, idx) => (
              <div key={`pm1-b-${idx}`} className="fm-pm-logo-card" aria-hidden="true">
                <img src={item.image} alt="" loading="eager" />
              </div>
            ))}
          </div>

          <div className="fm-pm-track fm-pm-track-2">
            {PROPERTY_ROW_2.map((item, idx) => (
              <div key={`pm2-a-${idx}`} className="fm-pm-logo-card">
                <img src={item.image} alt={item.name} loading="eager" />
              </div>
            ))}
            {PROPERTY_ROW_2.map((item, idx) => (
              <div key={`pm2-b-${idx}`} className="fm-pm-logo-card" aria-hidden="true">
                <img src={item.image} alt="" loading="eager" />
              </div>
            ))}
          </div>
        </div>

        <div className="fm-marquee-bottom">
          <p className="fm-marquee-bottom-text">
            Reservations arranged across <strong>45+</strong> global hospitality styles
            <span className="fm-marquee-bottom-dot" aria-hidden="true" />
            Bookable via our Travel Desk
          </p>
        </div>
      </section>

      {/* 2. FEATURED IN LEADING MEDIA */}
      <section className="fm-mm-section" aria-label="Featured In Leading Media">
        <div className="fm-mm-glow" aria-hidden="true" />
        <div className="fm-mm-dot fm-mm-dot-1" aria-hidden="true" />
        <div className="fm-mm-dot fm-mm-dot-2" aria-hidden="true" />
        <div className="fm-mm-dot fm-mm-dot-3" aria-hidden="true" />
        <div className="fm-mm-dot fm-mm-dot-4" aria-hidden="true" />

        <div className="fm-mm-header">
          <span className="fm-mm-script">Press &amp; Media</span>
          <h2 className="fm-mm-heading">Featured In Leading Media</h2>
        </div>

        <div className="fm-mm-marquee-wrap">
          <div className="fm-mm-track fm-mm-track-1">
            {MEDIA_PARTNERS.map((item, idx) => (
              <div key={`mm-a-${idx}`} className="fm-mm-logo-card">
                <img src={item.image} alt={item.name} loading="eager" />
              </div>
            ))}
            {MEDIA_PARTNERS.map((item, idx) => (
              <div key={`mm-b-${idx}`} className="fm-mm-logo-card" aria-hidden="true">
                <img src={item.image} alt="" loading="eager" />
              </div>
            ))}
          </div>
        </div>

        <div className="fm-marquee-bottom">
          <p className="fm-marquee-bottom-text">
            Covered by <strong>16+</strong> national &amp; international media outlets
            <span className="fm-marquee-bottom-dot" aria-hidden="true" />
            And counting
          </p>
        </div>
      </section>

      {/* 3. OUR TRUSTED AIRLINE ARRANGEMENTS */}
      <section
        id="airline-partners"
        className="fm-am-section scroll-mt-24"
        aria-label="Our Trusted Airline Arrangements"
      >
        <div className="fm-am-sky-strip" aria-hidden="true" />
        <div className="fm-am-glow" aria-hidden="true" />
        <div className="fm-am-dot fm-am-dot-1" aria-hidden="true" />
        <div className="fm-am-dot fm-am-dot-2" aria-hidden="true" />
        <div className="fm-am-dot fm-am-dot-3" aria-hidden="true" />
        <div className="fm-am-dot fm-am-dot-4" aria-hidden="true" />

        <div className="fm-am-flying-plane" aria-hidden="true">
          <svg viewBox="0 0 120 80" fill="none" xmlns="http://www.w3.org/2000/svg">
            <g fill="#041126">
              <ellipse cx="60" cy="40" rx="52" ry="10" />
              <path d="M112,40 C120,38 120,42 112,40Z" />
              <path d="M8,40 L20,20 L26,40Z" />
              <path d="M8,40 L20,60 L26,40Z" />
              <path d="M55,40 L75,10 L80,14 L65,40Z" />
              <path d="M55,40 L75,70 L80,66 L65,40Z" />
              <path d="M14,38 L22,28 L24,32 L18,40Z" />
              <path d="M14,42 L22,52 L24,48 L18,40Z" />
              <circle cx="70" cy="38" r="2.5" fill="white" opacity="0.6" />
              <circle cx="80" cy="38" r="2.5" fill="white" opacity="0.6" />
              <circle cx="90" cy="38" r="2.5" fill="white" opacity="0.6" />
              <circle cx="100" cy="38" r="2.5" fill="white" opacity="0.6" />
            </g>
          </svg>
        </div>

        <div className="fm-am-header">
          <span className="fm-am-script">Flight Booking Desk</span>
          <h2 className="fm-am-heading">Domestic &amp; International Air Ticketing</h2>
        </div>

        <div className="fm-am-marquee-wrap">
          <div className="fm-am-track fm-am-track-1">
            {AIRLINE_PARTNERS.map((item, idx) => (
              <div key={`am1-a-${idx}`} className="fm-am-logo-card">
                <img src={item.image} alt={item.name} loading="eager" />
              </div>
            ))}
            {AIRLINE_PARTNERS.map((item, idx) => (
              <div key={`am1-b-${idx}`} className="fm-am-logo-card" aria-hidden="true">
                <img src={item.image} alt="" loading="eager" />
              </div>
            ))}
          </div>

          <div className="fm-am-track fm-am-track-2">
            {AIRLINE_ROW_2.map((item, idx) => (
              <div key={`am2-a-${idx}`} className="fm-am-logo-card">
                <img src={item.image} alt={item.name} loading="eager" />
              </div>
            ))}
            {AIRLINE_ROW_2.map((item, idx) => (
              <div key={`am2-b-${idx}`} className="fm-am-logo-card" aria-hidden="true">
                <img src={item.image} alt="" loading="eager" />
              </div>
            ))}
          </div>
        </div>

        <div className="fm-marquee-bottom">
          <p className="fm-marquee-bottom-text">
            Ticketing across <strong>10+</strong> major domestic &amp; international carriers
            <span className="fm-marquee-bottom-dot" aria-hidden="true" />
            Worldwide flight coordination
          </p>
        </div>
      </section>
    </div>
  );
}
