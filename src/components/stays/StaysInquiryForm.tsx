"use client";

import React, { useState } from "react";
import { Check } from "lucide-react";
import { PROPERTIES } from "@/data/properties";
import { SITE_BRAND } from "@/data/siteConfig";

export function StaysInquiryForm({
  initialDestination = "",
  initialCheckIn = "2027-06-12",
  initialCheckOut = "2027-06-16",
  initialNotes = "",
}: {
  initialDestination?: string;
  initialCheckIn?: string;
  initialCheckOut?: string;
  initialNotes?: string;
}) {
  const [name, setName] = useState("");
  const [phone, setPhone] = useState("");
  const [email, setEmail] = useState("");
  const [destination, setDestination] = useState(initialDestination);
  const [notes, setNotes] = useState(initialNotes);
  const [honeypot, setHoneypot] = useState("");
  const [submitting, setSubmitting] = useState(false);
  const [error, setError] = useState("");
  const [submittedRef, setSubmittedRef] = useState("");

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setError("");
    if (!name.trim() || !email.trim() || !phone.trim()) return;
    setSubmitting(true);
    try {
      const res = await fetch("/api/travel-desk", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          serviceCategory: "Stay / Resort",
          name,
          phone,
          email,
          destination: destination || "Curator Recommendation",
          checkIn: initialCheckIn,
          checkOut: initialCheckOut,
          notes,
          website: honeypot,
        }),
      });
      const data = (await res.json()) as {
        error?: string;
        referenceId?: string;
      };
      if (!res.ok || !data.referenceId) {
        setError(data.error || "Unable to submit inquiry. Please retry.");
        return;
      }
      setSubmittedRef(data.referenceId);
    } catch {
      setError("Network error while sending inquiry. Please try again.");
    } finally {
      setSubmitting(false);
    }
  };

  if (submittedRef) {
    return (
      <div className="bg-[#f4f2ef] border border-[#d8d4cd] p-8 sm:p-10">
        <div className="w-10 h-10 bg-[#0a0a0a] text-white flex items-center justify-center mb-5">
          <Check className="w-5 h-5" />
        </div>
        <p className="eyebrow text-[#9a8468] mb-2">Reservation Inquiry Logged</p>
        <h3 className="font-serif text-3xl font-light text-[#1a1a1a] mb-2">
          Thank You, {name}
        </h3>
        <p className="text-xs font-mono font-bold text-[#141b2d] mb-3">
          Reference ID: {submittedRef}
        </p>
        <p className="text-sm text-[#4a4a4a] leading-relaxed mb-6">
          Your booking inquiry ({initialCheckIn} to {initialCheckOut}) has been logged with our Fairmont Club International Travel Desk, and confirmation has been dispatched via{" "}
          <strong>{SITE_BRAND.conciergeEmail}</strong>.
        </p>
        <button
          type="button"
          onClick={() => {
            setSubmittedRef("");
            setName("");
            setPhone("");
            setEmail("");
            setNotes("");
          }}
          className="btn-luxury-outline cursor-pointer"
        >
          Submit Another Inquiry
        </button>
      </div>
    );
  }

  return (
    <form
      onSubmit={handleSubmit}
      className="bg-[#f4f2ef] border border-[#e5e2dc] p-8 sm:p-10 space-y-5"
    >
      <div className="hidden" aria-hidden="true">
        <input
          type="text"
          tabIndex={-1}
          autoComplete="off"
          value={honeypot}
          onChange={(e) => setHoneypot(e.target.value)}
        />
      </div>

      <div>
        <p className="eyebrow text-[#9a8468] mb-2">Private Concierge Desk</p>
        <h3 className="font-serif text-3xl font-light text-[#1a1a1a]">
          Request a Bespoke Proposal
        </h3>
      </div>

      <div>
        <label
          htmlFor="inq-name"
          className="block text-[10px] uppercase tracking-[0.2em] text-[#6b6b6b] mb-2"
        >
          Full Name *
        </label>
        <input
          id="inq-name"
          type="text"
          required
          value={name}
          onChange={(e) => setName(e.target.value)}
          placeholder="Your full name"
          className="w-full h-11 bg-white border border-[#d8d4cd] px-4 text-sm focus:outline-none focus:border-[#1a1a1a]"
        />
      </div>

      <div>
        <label
          htmlFor="inq-phone"
          className="block text-[10px] uppercase tracking-[0.2em] text-[#6b6b6b] mb-2"
        >
          Mobile Number *
        </label>
        <input
          id="inq-phone"
          type="tel"
          required
          value={phone}
          onChange={(e) => setPhone(e.target.value)}
          placeholder="10-digit mobile number"
          className="w-full h-11 bg-white border border-[#d8d4cd] px-4 text-sm focus:outline-none focus:border-[#1a1a1a]"
        />
      </div>

      <div>
        <label
          htmlFor="inq-email"
          className="block text-[10px] uppercase tracking-[0.2em] text-[#6b6b6b] mb-2"
        >
          Email Address *
        </label>
        <input
          id="inq-email"
          type="email"
          required
          value={email}
          onChange={(e) => setEmail(e.target.value)}
          placeholder="name@domain.com"
          className="w-full h-11 bg-white border border-[#d8d4cd] px-4 text-sm focus:outline-none focus:border-[#1a1a1a]"
        />
      </div>

      <div>
        <label
          htmlFor="inq-dest"
          className="block text-[10px] uppercase tracking-[0.2em] text-[#6b6b6b] mb-2"
        >
          Preferred Sanctuary / Destination
        </label>
        <select
          id="inq-dest"
          value={destination}
          onChange={(e) => setDestination(e.target.value)}
          className="w-full h-11 bg-white border border-[#d8d4cd] px-4 text-sm focus:outline-none focus:border-[#1a1a1a]"
        >
          <option value="">Open to Curator Recommendation</option>
          {PROPERTIES.map((p) => (
            <option key={p.slug} value={p.slug}>
              {p.name} — {p.country}
            </option>
          ))}
        </select>
      </div>

      <div>
        <label
          htmlFor="inq-notes"
          className="block text-[10px] uppercase tracking-[0.2em] text-[#6b6b6b] mb-2"
        >
          Preferences &amp; Occasion
        </label>
        <textarea
          id="inq-notes"
          rows={3}
          value={notes}
          onChange={(e) => setNotes(e.target.value)}
          placeholder="Connecting suites, airport pickup, private boat transfers, dietary notes..."
          className="w-full bg-white border border-[#d8d4cd] p-4 text-sm focus:outline-none focus:border-[#1a1a1a]"
        />
      </div>

      {error && (
        <div className="bg-[#fef2f2] border border-[#fecaca] px-4 py-2.5 text-xs font-medium text-[#991b1b]">
          {error}
        </div>
      )}

      <button
        type="submit"
        disabled={submitting}
        className="btn-luxury-dark w-full cursor-pointer disabled:opacity-60"
      >
        {submitting ? "Sending Request..." : "Send Curator Request"}
      </button>
    </form>
  );
}
