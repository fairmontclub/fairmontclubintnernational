"use client";

import React, { useEffect, useRef, useState } from "react";
import Link from "next/link";
import { useFocusTrap } from "@/lib/useFocusTrap";

interface ApplyMembershipModalProps {
  open: boolean;
  onClose: () => void;
}

export function ApplyMembershipModal({ open, onClose }: ApplyMembershipModalProps) {
  const modalRef = useRef<HTMLDivElement>(null);
  const nameInputRef = useRef<HTMLInputElement>(null);

  const [fullName, setFullName] = useState("");
  const [email, setEmail] = useState("");
  const [phone, setPhone] = useState("");
  const [city, setCity] = useState("");
  const [gender, setGender] = useState<"Male" | "Female">("Male");
  const [maritalStatus, setMaritalStatus] = useState<"Married" | "Unmarried">("Married");
  const [acceptedTerms, setAcceptedTerms] = useState(false);
  const [status, setStatus] = useState<{ type: "ok" | "err"; message: string } | null>(null);

  useFocusTrap(modalRef, open);

  useEffect(() => {
    if (!open) return;
    const prevOverflow = document.body.style.overflow;
    document.body.style.overflow = "hidden";
    const timer = window.setTimeout(() => nameInputRef.current?.focus(), 60);

    const onKeyDown = (e: KeyboardEvent) => {
      if (e.key === "Escape") onClose();
    };
    document.addEventListener("keydown", onKeyDown);

    return () => {
      window.clearTimeout(timer);
      document.removeEventListener("keydown", onKeyDown);
      document.body.style.overflow = prevOverflow;
    };
  }, [open, onClose]);

  if (!open) return null;

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    const cleanedName = fullName.trim();
    const cleanedEmail = email.trim();
    const digitsPhone = phone.replace(/\D/g, "");
    const cleanedCity = city.trim();

    if (!cleanedName || cleanedName.length < 2) {
      setStatus({ type: "err", message: "Please enter your full name." });
      return;
    }
    if (!cleanedEmail || !/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(cleanedEmail)) {
      setStatus({ type: "err", message: "Please enter a valid email address." });
      return;
    }
    if (digitsPhone.length < 10) {
      setStatus({ type: "err", message: "Please enter a valid 10-digit phone number." });
      return;
    }
    if (!cleanedCity) {
      setStatus({ type: "err", message: "Please enter your city." });
      return;
    }
    if (!acceptedTerms) {
      setStatus({ type: "err", message: "Please accept the Terms and Conditions to proceed." });
      return;
    }

    const refCode = `FCI-MEM-${Math.floor(100000 + Math.random() * 900000)}`;
    setStatus({
      type: "ok",
      message: `Thank you, ${cleanedName}. Your membership enquiry (${refCode}) has been recorded for our Fairmont Club International advisory desk. A membership specialist will contact you shortly.`,
    });
  };

  return (
    <div
      className="fm-am-overlay"
      role="dialog"
      aria-modal="true"
      aria-labelledby="fm-apply-membership-title"
      onClick={(e) => {
        if (e.target === e.currentTarget) onClose();
      }}
    >
      <div className="fm-am-modal" ref={modalRef}>
        <div className="fm-am-modal-top">
          <h3 id="fm-apply-membership-title" className="fm-am-modal-title">
            Apply For A Membership
          </h3>
          <button
            type="button"
            className="fm-am-close"
            onClick={onClose}
            aria-label="Close membership application dialog"
          >
            <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.4">
              <path d="M18 6L6 18M6 6l12 12" />
            </svg>
          </button>
        </div>

        <div className="fm-am-body">
          <form className="fm-am-form" onSubmit={handleSubmit} noValidate>
            <div className="fm-am-field">
              <label htmlFor="am-full-name" className="sr-only">
                Full Name
              </label>
              <input
                id="am-full-name"
                ref={nameInputRef}
                type="text"
                name="name"
                placeholder="Enter Full Name"
                value={fullName}
                onChange={(e) => setFullName(e.target.value)}
                required
              />
            </div>

            <div className="fm-am-field">
              <label htmlFor="am-email" className="sr-only">
                Email Address
              </label>
              <input
                id="am-email"
                type="email"
                name="email"
                placeholder="Enter Email Address"
                value={email}
                onChange={(e) => setEmail(e.target.value)}
                required
              />
            </div>

            <div className="fm-am-two-col">
              <div className="fm-am-field">
                <label htmlFor="am-phone" className="sr-only">
                  Phone Number
                </label>
                <input
                  id="am-phone"
                  type="tel"
                  name="phone"
                  placeholder="Enter Phone Number"
                  value={phone}
                  onChange={(e) => setPhone(e.target.value)}
                  required
                />
              </div>

              <div className="fm-am-field">
                <label htmlFor="am-city" className="sr-only">
                  City
                </label>
                <input
                  id="am-city"
                  type="text"
                  name="city"
                  placeholder="Enter City"
                  value={city}
                  onChange={(e) => setCity(e.target.value)}
                  required
                />
              </div>
            </div>

            <div className="fm-am-two-col">
              <div>
                <span className="fm-am-choice-label">Gender</span>
                <div className="fm-am-choice-row">
                  <label className="fm-am-radio">
                    <input
                      type="radio"
                      name="gender"
                      value="Male"
                      checked={gender === "Male"}
                      onChange={() => setGender("Male")}
                    />
                    Male
                  </label>
                  <label className="fm-am-radio">
                    <input
                      type="radio"
                      name="gender"
                      value="Female"
                      checked={gender === "Female"}
                      onChange={() => setGender("Female")}
                    />
                    Female
                  </label>
                </div>
              </div>

              <div>
                <span className="fm-am-choice-label">Marital Status</span>
                <div className="fm-am-choice-row">
                  <label className="fm-am-radio">
                    <input
                      type="radio"
                      name="maritalStatus"
                      value="Married"
                      checked={maritalStatus === "Married"}
                      onChange={() => setMaritalStatus("Married")}
                    />
                    Married
                  </label>
                  <label className="fm-am-radio">
                    <input
                      type="radio"
                      name="maritalStatus"
                      value="Unmarried"
                      checked={maritalStatus === "Unmarried"}
                      onChange={() => setMaritalStatus("Unmarried")}
                    />
                    Unmarried
                  </label>
                </div>
              </div>
            </div>

            <label className="fm-am-terms">
              <input
                type="checkbox"
                checked={acceptedTerms}
                onChange={(e) => setAcceptedTerms(e.target.checked)}
              />
              <span>
                I accept{" "}
                <Link href="/about" onClick={onClose}>
                  Terms and Conditions
                </Link>{" "}
                for Fairmont Club International membership enquiry.
              </span>
            </label>

            {status && (
              <div className={`fm-am-status ${status.type}`} role="status">
                {status.message}
              </div>
            )}

            <button type="submit" className="fm-am-submit">
              Submit
            </button>
          </form>
        </div>
      </div>
    </div>
  );
}
