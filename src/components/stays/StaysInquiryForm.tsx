"use client";

import React, { useState } from "react";
import { Check } from "lucide-react";
import { PROPERTIES } from "@/data/properties";
import { SITE_BRAND } from "@/data/siteConfig";

export function StaysInquiryForm({
  initialDestination = "",
  initialCheckIn = "",
  initialCheckOut = "",
  initialAdults = 2,
  initialChildren = 0,
  initialSuites = 1,
  initialNotes = "",
}: {
  initialDestination?: string;
  initialCheckIn?: string;
  initialCheckOut?: string;
  initialAdults?: number;
  initialChildren?: number;
  initialSuites?: number;
  initialNotes?: string;
}) {
  const [name, setName] = useState("");
  const [phone, setPhone] = useState("");
  const [email, setEmail] = useState("");
  const [destination, setDestination] = useState(initialDestination);
  const [checkIn, setCheckIn] = useState(initialCheckIn);
  const [checkOut, setCheckOut] = useState(initialCheckOut);
  const [adults, setAdults] = useState(String(initialAdults));
  const [children, setChildren] = useState(String(initialChildren));
  const [suites, setSuites] = useState(String(initialSuites));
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
      const suitePrefix = Number(suites) > 1 ? `Rooms Requested: ${suites}` : "";
      const combinedNotes = [suitePrefix, notes.trim()].filter(Boolean).join(" | ");

      const res = await fetch("/api/travel-desk", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          serviceCategory: "Stay / Resort",
          name,
          phone,
          email,
          destination: destination || "Curator Recommendation",
          checkIn,
          checkOut,
          adults: Number(adults) || 2,
          children: Number(children) || 0,
          notes: combinedNotes,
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
      <div className="bg-white rounded-2xl border border-[#e6dfd3] shadow-[0_14px_40px_rgba(20,27,45,0.08)] p-8 sm:p-10">
        <div className="w-12 h-12 rounded-full bg-[#eef6f4] border border-[#0f6b5e]/30 text-[#0f6b5e] flex items-center justify-center mb-5">
          <Check className="w-6 h-6" />
        </div>
        <p className="text-[11px] uppercase tracking-[0.2em] text-[#0f6b5e] font-semibold mb-2">
          Availability Request Logged
        </p>
        <h3 className="font-serif text-3xl font-light text-[#141b2d] mb-2">
          Thank You, {name}
        </h3>
        <p className="text-xs font-mono font-bold text-[#141b2d] bg-[#faf8f4] border border-[#e6dfd3] rounded-lg px-3 py-2 inline-block mb-4">
          Reference ID: {submittedRef}
        </p>
        <p className="text-sm text-[#475569] leading-relaxed mb-6">
          Your stay availability inquiry has been sent directly to our Fairmont Club International Travel Desk, and confirmation has been emailed via{" "}
          <strong className="text-[#141b2d]">{SITE_BRAND.conciergeEmail}</strong>.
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
          className="rounded-xl bg-[#141b2d] hover:bg-[#0f6b5e] text-white px-6 py-3 text-xs font-semibold uppercase tracking-[0.14em] transition-colors cursor-pointer"
        >
          Submit Another Inquiry
        </button>
      </div>
    );
  }

  return (
    <form
      onSubmit={handleSubmit}
      className="bg-white rounded-2xl border border-[#e6dfd3] shadow-[0_14px_40px_rgba(20,27,45,0.08)] p-6 sm:p-8 space-y-4"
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

      <div className="pb-2 border-b border-[#efe9de]">
        <p className="text-[11px] uppercase tracking-[0.2em] text-[#0f6b5e] font-semibold mb-1">
          Check Stay Availability
        </p>
        <h3 className="font-serif text-2xl sm:text-3xl font-light text-[#141b2d]">
          Request Resort Reservation
        </h3>
      </div>

      <div className="grid grid-cols-1 sm:grid-cols-2 gap-3.5">
        <div>
          <label
            htmlFor="inq-name"
            className="block text-[11px] font-semibold uppercase tracking-[0.12em] text-[#475569] mb-1.5"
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
            className="w-full h-11 rounded-xl bg-[#faf8f4] border border-[#d6cfc2] px-3.5 text-sm text-[#141b2d] focus:outline-none focus:border-[#0f6b5e] focus:bg-white"
          />
        </div>

        <div>
          <label
            htmlFor="inq-phone"
            className="block text-[11px] font-semibold uppercase tracking-[0.12em] text-[#475569] mb-1.5"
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
            className="w-full h-11 rounded-xl bg-[#faf8f4] border border-[#d6cfc2] px-3.5 text-sm text-[#141b2d] focus:outline-none focus:border-[#0f6b5e] focus:bg-white"
          />
        </div>
      </div>

      <div>
        <label
          htmlFor="inq-email"
          className="block text-[11px] font-semibold uppercase tracking-[0.12em] text-[#475569] mb-1.5"
        >
          Email Address *
        </label>
        <input
          id="inq-email"
          type="email"
          required
          value={email}
          onChange={(e) => setEmail(e.target.value)}
          placeholder="you@example.com"
          className="w-full h-11 rounded-xl bg-[#faf8f4] border border-[#d6cfc2] px-3.5 text-sm text-[#141b2d] focus:outline-none focus:border-[#0f6b5e] focus:bg-white"
        />
      </div>

      <div className="grid grid-cols-2 gap-3.5">
        <div>
          <label
            htmlFor="inq-checkin"
            className="block text-[11px] font-semibold uppercase tracking-[0.12em] text-[#475569] mb-1.5"
          >
            Check-In Date
          </label>
          <input
            id="inq-checkin"
            type="date"
            value={checkIn}
            onChange={(e) => setCheckIn(e.target.value)}
            className="w-full h-11 rounded-xl bg-[#faf8f4] border border-[#d6cfc2] px-3 text-xs sm:text-sm text-[#141b2d] focus:outline-none focus:border-[#0f6b5e] focus:bg-white"
          />
        </div>
        <div>
          <label
            htmlFor="inq-checkout"
            className="block text-[11px] font-semibold uppercase tracking-[0.12em] text-[#475569] mb-1.5"
          >
            Check-Out Date
          </label>
          <input
            id="inq-checkout"
            type="date"
            value={checkOut}
            onChange={(e) => setCheckOut(e.target.value)}
            className="w-full h-11 rounded-xl bg-[#faf8f4] border border-[#d6cfc2] px-3 text-xs sm:text-sm text-[#141b2d] focus:outline-none focus:border-[#0f6b5e] focus:bg-white"
          />
        </div>
      </div>

      <div className="grid grid-cols-3 gap-3">
        <div>
          <label
            htmlFor="inq-adults"
            className="block text-[10px] font-semibold uppercase tracking-[0.1em] text-[#475569] mb-1.5"
          >
            Adults
          </label>
          <input
            id="inq-adults"
            type="number"
            min={1}
            max={30}
            value={adults}
            onChange={(e) => setAdults(e.target.value)}
            className="w-full h-10 rounded-xl bg-[#faf8f4] border border-[#d6cfc2] px-3 text-sm text-[#141b2d] focus:outline-none focus:border-[#0f6b5e]"
          />
        </div>
        <div>
          <label
            htmlFor="inq-children"
            className="block text-[10px] font-semibold uppercase tracking-[0.1em] text-[#475569] mb-1.5"
          >
            Children
          </label>
          <input
            id="inq-children"
            type="number"
            min={0}
            max={20}
            value={children}
            onChange={(e) => setChildren(e.target.value)}
            className="w-full h-10 rounded-xl bg-[#faf8f4] border border-[#d6cfc2] px-3 text-sm text-[#141b2d] focus:outline-none focus:border-[#0f6b5e]"
          />
        </div>
        <div>
          <label
            htmlFor="inq-suites"
            className="block text-[10px] font-semibold uppercase tracking-[0.1em] text-[#475569] mb-1.5"
          >
            Rooms
          </label>
          <input
            id="inq-suites"
            type="number"
            min={1}
            max={15}
            value={suites}
            onChange={(e) => setSuites(e.target.value)}
            className="w-full h-10 rounded-xl bg-[#faf8f4] border border-[#d6cfc2] px-3 text-sm text-[#141b2d] focus:outline-none focus:border-[#0f6b5e]"
          />
        </div>
      </div>

      <div>
        <label
          htmlFor="inq-dest"
          className="block text-[11px] font-semibold uppercase tracking-[0.12em] text-[#475569] mb-1.5"
        >
          Preferred Destination / Resort
        </label>
        <select
          id="inq-dest"
          value={destination}
          onChange={(e) => setDestination(e.target.value)}
          className="w-full h-11 rounded-xl bg-[#faf8f4] border border-[#d6cfc2] px-3.5 text-sm text-[#141b2d] focus:outline-none focus:border-[#0f6b5e] focus:bg-white"
        >
          <option value="">Any Destination — Recommend Best Options</option>
          {PROPERTIES.map((p) => (
            <option key={p.slug} value={p.slug}>
              {p.name} — {p.location}, {p.country}
            </option>
          ))}
        </select>
      </div>

      <div>
        <label
          htmlFor="inq-notes"
          className="block text-[11px] font-semibold uppercase tracking-[0.12em] text-[#475569] mb-1.5"
        >
          Preferences &amp; Occasion
        </label>
        <textarea
          id="inq-notes"
          rows={2}
          value={notes}
          onChange={(e) => setNotes(e.target.value)}
          placeholder="Room category, meal plan, airport pickup, or special celebration notes..."
          className="w-full rounded-xl bg-[#faf8f4] border border-[#d6cfc2] p-3.5 text-sm text-[#141b2d] focus:outline-none focus:border-[#0f6b5e] focus:bg-white"
        />
      </div>

      {error && (
        <div className="rounded-xl bg-[#fef2f2] border border-[#fecaca] px-4 py-2.5 text-xs font-medium text-[#991b1b]">
          {error}
        </div>
      )}

      <button
        type="submit"
        disabled={submitting}
        className="w-full rounded-xl bg-[#0f6b5e] hover:bg-[#0b5248] text-white py-3.5 px-6 text-xs font-semibold uppercase tracking-[0.16em] transition-all shadow-md cursor-pointer disabled:opacity-60"
      >
        {submitting ? "Sending Request..." : "Check Availability & Send Request →"}
      </button>
    </form>
  );
}
