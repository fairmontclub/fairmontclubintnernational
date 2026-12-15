"use client";

import React, { useState } from "react";
import { Check } from "lucide-react";
import { PROPERTIES } from "@/data/properties";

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
  const [email, setEmail] = useState("");
  const [destination, setDestination] = useState(initialDestination);
  const [notes, setNotes] = useState(initialNotes);
  const [submitted, setSubmitted] = useState(false);

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (!name.trim() || !email.trim()) return;
    setSubmitted(true);
  };

  if (submitted) {
    return (
      <div className="bg-[#f4f2ef] border border-[#d8d4cd] p-8 sm:p-10">
        <div className="w-10 h-10 bg-[#0a0a0a] text-white flex items-center justify-center mb-5">
          <Check className="w-5 h-5" />
        </div>
        <p className="eyebrow text-[#9a8468] mb-2">Inquiry Logged</p>
        <h3 className="font-serif text-3xl font-light text-[#1a1a1a] mb-3">
          Thank You, {name}
        </h3>
        <p className="text-sm text-[#4a4a4a] leading-relaxed mb-6">
          This client demonstration preview has captured your itinerary preferences ({initialCheckIn} to {initialCheckOut}). In production, your dedicated Travel Curator will respond within two hours with suite floor plans and tailored transfer arrangements.
        </p>
        <button
          type="button"
          onClick={() => setSubmitted(false)}
          className="btn-luxury-outline"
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
          Full Name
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
          htmlFor="inq-email"
          className="block text-[10px] uppercase tracking-[0.2em] text-[#6b6b6b] mb-2"
        >
          Email Address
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
          Preferred Sanctuary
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
          placeholder="Connecting suites, private boat transfers, dietary notes..."
          className="w-full bg-white border border-[#d8d4cd] p-4 text-sm focus:outline-none focus:border-[#1a1a1a]"
        />
      </div>

      <button type="submit" className="btn-luxury-dark w-full cursor-pointer">
        Send Curator Request
      </button>
    </form>
  );
}
