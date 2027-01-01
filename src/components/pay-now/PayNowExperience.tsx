"use client";

import React, { useState } from "react";
import Link from "next/link";
import {
  BadgeCheck,
  Building2,
  CheckCircle2,
  CreditCard,
  Landmark,
  Lock,
  Mail,
  MapPin,
  Printer,
  QrCode,
  Receipt,
  ShieldCheck,
} from "lucide-react";
import { ResilientImage } from "@/components/ResilientImage";
import { SITE_BRAND } from "@/data/siteConfig";

const PURPOSES = [
  "Holiday Membership",
  "Annual Subscription Fee (ASF)",
  "One-Time Holiday Package",
  "Utility / Booking Balance",
  "Custom Concierge Payment",
];

const PAYMENT_MODES = [
  { id: "UPI / QR Scan", label: "UPI / QR Transfer", icon: QrCode },
  { id: "NEFT / IMPS / RTGS", label: "Bank Transfer (NEFT / IMPS)", icon: Landmark },
  { id: "Card / Online Payment Link", label: "Card / Payment Link Request", icon: CreditCard },
  { id: "Cheque / DD Advice", label: "Cheque / DD Deposit", icon: Receipt },
];

const QUICK_AMOUNTS = [5000, 15000, 25000, 50000];

export function PayNowExperience() {
  const [name, setName] = useState("");
  const [phone, setPhone] = useState("");
  const [email, setEmail] = useState("");
  const [memberId, setMemberId] = useState("");
  const [purpose, setPurpose] = useState(PURPOSES[0]);
  const [paymentMode, setPaymentMode] = useState(PAYMENT_MODES[0].id);
  const [amount, setAmount] = useState("");
  const [transactionRef, setTransactionRef] = useState("");
  const [notes, setNotes] = useState("");
  const [submitting, setSubmitting] = useState(false);
  const [error, setError] = useState("");
  const [submittedRecord, setSubmittedRecord] = useState<{
    paymentId: string;
    name: string;
    email: string;
    amount: number;
    purpose: string;
    paymentMode: string;
  } | null>(null);

  const numericAmount = Number(amount || 0);
  const formattedPreviewAmount = Number.isFinite(numericAmount) && numericAmount > 0
    ? new Intl.NumberFormat("en-IN", {
        style: "currency",
        currency: "INR",
        maximumFractionDigits: 0,
      }).format(numericAmount)
    : "₹0";

  async function handleSubmit(e: React.FormEvent) {
    e.preventDefault();
    setError("");
    setSubmitting(true);
    try {
      const res = await fetch("/api/pay-now", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          name,
          phone,
          email,
          memberId,
          purpose,
          paymentMode,
          amount: Number(amount),
          currency: "INR",
          transactionRef,
          notes,
        }),
      });
      const data = (await res.json()) as {
        error?: string;
        paymentId?: string;
      };
      if (!res.ok || !data.paymentId) {
        setError(data.error || "Unable to record payment advice.");
        return;
      }
      setSubmittedRecord({
        paymentId: data.paymentId,
        name,
        email,
        amount: Number(amount),
        purpose,
        paymentMode,
      });
    } catch {
      setError("Network error while submitting payment advice. Please retry.");
    } finally {
      setSubmitting(false);
    }
  }

  return (
    <div className="min-h-screen bg-[#f2f5f7] text-[#141b2d] pt-24 lg:pt-28 pb-28">
      {/* Header Banner — Resort Vista Background + Sapphire Overlay */}
      <section className="relative overflow-hidden bg-[#141b2d] text-white border-b border-[#b08d57]/30">
        <ResilientImage
          slot="membership-banner"
          alt="Sunlit luxury resort terrace and infinity pool"
          fill
          priority
          sizes="100vw"
          className="object-cover opacity-45"
        />
        <div
          aria-hidden="true"
          className="absolute inset-0 bg-gradient-to-r from-[#0d1322]/92 via-[#141b2d]/82 to-[#141b2d]/68"
        />
        <div className="relative z-10 max-w-[1280px] mx-auto px-5 sm:px-8 lg:px-12 py-12 sm:py-16">
          <div className="flex flex-col md:flex-row md:items-end justify-between gap-6">
            <div>
              <div className="inline-flex items-center gap-2 rounded-full bg-[#b08d57]/20 border border-[#d6b884]/40 px-3.5 py-1.5 text-[11px] font-semibold uppercase tracking-[0.2em] text-[#f0dfc2] mb-4">
                <Lock className="w-3.5 h-3.5" />
                <span>Official Payment &amp; Settlement Desk</span>
              </div>
              <h1 className="font-serif text-3xl sm:text-5xl font-light text-white leading-[1.1] mb-3">
                Pay Now &amp; Submit Remittance Advice
              </h1>
              <p className="text-sm sm:text-base text-[#cbd5e1] max-w-2xl leading-relaxed">
                Complete your membership fee, Annual Subscription Fee (ASF), or holiday package settlement safely and receive verified confirmation directly from{" "}
                <strong className="text-[#8be0d2] font-medium">
                  {SITE_BRAND.conciergeEmail}
                </strong>
                .
              </p>
            </div>
            <Link
              href="/vouchers"
              className="inline-flex items-center gap-2 rounded-xl bg-white/10 hover:bg-white/15 border border-white/20 px-4 py-3 text-xs font-semibold uppercase tracking-[0.14em] text-white self-start md:self-end transition-colors"
            >
              <span>Check / Redeem Voucher Instead →</span>
            </Link>
          </div>
        </div>
      </section>

      <div className="max-w-[1280px] mx-auto px-5 sm:px-8 lg:px-12 mt-10">
        {submittedRecord ? (
          <div className="max-w-2xl mx-auto bg-white rounded-2xl border border-[#dbe3ea] shadow-xl p-8 sm:p-10 text-center">
            <div className="w-16 h-16 rounded-full bg-[#eef6f4] border border-[#0f6b5e]/30 flex items-center justify-center text-[#0f6b5e] mx-auto mb-5">
              <CheckCircle2 className="w-9 h-9" />
            </div>
            <h2 className="font-serif text-3xl text-[#141b2d] mb-2">
              Payment Advice Recorded
            </h2>
            <p className="text-sm text-[#475569] mb-6 leading-relaxed">
              Thank you, <strong>{submittedRecord.name}</strong>. We have logged your remittance advice and sent a copy to{" "}
              <strong>{submittedRecord.email}</strong>. Our central accounts team will verify and email your official receipt.
            </p>

            <div className="rounded-xl bg-[#faf8f4] border border-[#e6dfd3] p-5 text-left space-y-2.5 text-sm mb-7">
              <div className="flex justify-between gap-4">
                <span className="text-[#64748b]">Payment Reference ID</span>
                <span className="font-mono font-bold text-[#141b2d]">
                  {submittedRecord.paymentId}
                </span>
              </div>
              <div className="flex justify-between gap-4">
                <span className="text-[#64748b]">Amount</span>
                <span className="font-bold text-[#0f6b5e]">
                  ₹{new Intl.NumberFormat("en-IN").format(submittedRecord.amount)}
                </span>
              </div>
              <div className="flex justify-between gap-4">
                <span className="text-[#64748b]">Purpose</span>
                <span className="font-medium text-[#141b2d]">
                  {submittedRecord.purpose}
                </span>
              </div>
              <div className="flex justify-between gap-4">
                <span className="text-[#64748b]">Payment Mode</span>
                <span className="font-medium text-[#141b2d]">
                  {submittedRecord.paymentMode}
                </span>
              </div>
            </div>

            <div className="flex flex-wrap justify-center gap-3">
              <button
                type="button"
                onClick={() => window.print()}
                className="inline-flex items-center gap-2 rounded-xl bg-[#141b2d] text-white px-5 py-3 text-xs font-semibold uppercase tracking-[0.14em] cursor-pointer"
              >
                <Printer className="w-4 h-4" />
                <span>Print Confirmation</span>
              </button>
              <button
                type="button"
                onClick={() => {
                  setSubmittedRecord(null);
                  setAmount("");
                  setTransactionRef("");
                  setNotes("");
                }}
                className="rounded-xl bg-[#0f6b5e] text-white px-5 py-3 text-xs font-semibold uppercase tracking-[0.14em] cursor-pointer"
              >
                Make Another Payment Advice
              </button>
            </div>
          </div>
        ) : (
          <div className="grid grid-cols-1 lg:grid-cols-12 gap-8 items-start">
            {/* Left Payment Form */}
            <div className="lg:col-span-7 bg-white rounded-2xl border border-[#dbe3ea] shadow-[0_12px_36px_rgba(20,27,45,0.06)] p-6 sm:p-8">
              <h2 className="font-serif text-2xl sm:text-3xl text-[#141b2d] mb-1">
                Guest &amp; Payment Details
              </h2>
              <p className="text-xs sm:text-sm text-[#64748b] mb-6">
                Fill your details below to log a payment transfer or request a verified online payment link.
              </p>

              <form onSubmit={handleSubmit} className="space-y-5">
                <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                  <div>
                    <label className="block text-xs font-semibold uppercase tracking-[0.1em] text-[#475569] mb-1.5">
                      Full Name *
                    </label>
                    <input
                      type="text"
                      required
                      value={name}
                      onChange={(e) => setName(e.target.value)}
                      placeholder="Applicant or Member Full Name"
                      className="w-full rounded-xl border border-[#cbd5e1] bg-[#f8fafc] px-4 py-3 text-sm text-[#141b2d] focus:outline-none focus:border-[#0f6b5e] focus:bg-white"
                    />
                  </div>
                  <div>
                    <label className="block text-xs font-semibold uppercase tracking-[0.1em] text-[#475569] mb-1.5">
                      Mobile Number *
                    </label>
                    <input
                      type="tel"
                      required
                      value={phone}
                      onChange={(e) => setPhone(e.target.value)}
                      placeholder="10-digit mobile number"
                      className="w-full rounded-xl border border-[#cbd5e1] bg-[#f8fafc] px-4 py-3 text-sm text-[#141b2d] focus:outline-none focus:border-[#0f6b5e] focus:bg-white"
                    />
                  </div>
                </div>

                <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                  <div>
                    <label className="block text-xs font-semibold uppercase tracking-[0.1em] text-[#475569] mb-1.5">
                      Email Address (For Receipt) *
                    </label>
                    <input
                      type="email"
                      required
                      value={email}
                      onChange={(e) => setEmail(e.target.value)}
                      placeholder="you@example.com"
                      className="w-full rounded-xl border border-[#cbd5e1] bg-[#f8fafc] px-4 py-3 text-sm text-[#141b2d] focus:outline-none focus:border-[#0f6b5e] focus:bg-white"
                    />
                  </div>
                  <div>
                    <label className="block text-xs font-semibold uppercase tracking-[0.1em] text-[#475569] mb-1.5">
                      Membership / Agreement ID (Optional)
                    </label>
                    <input
                      type="text"
                      value={memberId}
                      onChange={(e) => setMemberId(e.target.value)}
                      placeholder="e.g. FCI-2026-0041 or New"
                      className="w-full rounded-xl border border-[#cbd5e1] bg-[#f8fafc] px-4 py-3 text-sm text-[#141b2d] focus:outline-none focus:border-[#0f6b5e] focus:bg-white"
                    />
                  </div>
                </div>

                <div>
                  <label className="block text-xs font-semibold uppercase tracking-[0.1em] text-[#475569] mb-2">
                    Payment Purpose *
                  </label>
                  <select
                    value={purpose}
                    onChange={(e) => setPurpose(e.target.value)}
                    className="w-full rounded-xl border border-[#cbd5e1] bg-[#f8fafc] px-4 py-3 text-sm text-[#141b2d] focus:outline-none focus:border-[#0f6b5e] focus:bg-white"
                  >
                    {PURPOSES.map((p) => (
                      <option key={p} value={p}>
                        {p}
                      </option>
                    ))}
                  </select>
                </div>

                <div>
                  <label className="block text-xs font-semibold uppercase tracking-[0.1em] text-[#475569] mb-2">
                    Preferred Payment Mode *
                  </label>
                  <div className="grid grid-cols-1 sm:grid-cols-2 gap-2.5">
                    {PAYMENT_MODES.map((m) => {
                      const Icon = m.icon;
                      const selected = paymentMode === m.id;
                      return (
                        <button
                          key={m.id}
                          type="button"
                          onClick={() => setPaymentMode(m.id)}
                          className={`flex items-center gap-2.5 rounded-xl border px-3.5 py-3 text-left text-xs font-semibold transition-all cursor-pointer ${
                            selected
                              ? "border-[#0f6b5e] bg-[#eef6f4] text-[#0f6b5e] shadow-sm"
                              : "border-[#dbe3ea] bg-[#f8fafc] text-[#475569] hover:border-[#141b2d]/30"
                          }`}
                        >
                          <Icon className="w-4 h-4 shrink-0" />
                          <span>{m.label}</span>
                        </button>
                      );
                    })}
                  </div>
                </div>

                <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                  <div>
                    <label className="block text-xs font-semibold uppercase tracking-[0.1em] text-[#475569] mb-1.5">
                      Amount in INR (₹) *
                    </label>
                    <input
                      type="number"
                      required
                      min={1}
                      max={10000000}
                      value={amount}
                      onChange={(e) => setAmount(e.target.value)}
                      placeholder="e.g. 25000"
                      className="w-full rounded-xl border border-[#cbd5e1] bg-[#f8fafc] px-4 py-3 text-sm font-semibold text-[#141b2d] focus:outline-none focus:border-[#0f6b5e] focus:bg-white"
                    />
                    <div className="flex flex-wrap gap-1.5 mt-2">
                      {QUICK_AMOUNTS.map((val) => (
                        <button
                          key={val}
                          type="button"
                          onClick={() => setAmount(String(val))}
                          className="rounded-md bg-[#faf8f4] border border-[#e6dfd3] px-2.5 py-1 text-[11px] font-semibold text-[#475569] hover:border-[#0f6b5e] hover:text-[#0f6b5e] cursor-pointer"
                        >
                          ₹{val.toLocaleString("en-IN")}
                        </button>
                      ))}
                    </div>
                  </div>

                  <div>
                    <label className="block text-xs font-semibold uppercase tracking-[0.1em] text-[#475569] mb-1.5">
                      UTR / Transaction Reference (If Already Paid)
                    </label>
                    <input
                      type="text"
                      value={transactionRef}
                      onChange={(e) => setTransactionRef(e.target.value)}
                      placeholder="Leave blank if requesting link"
                      className="w-full rounded-xl border border-[#cbd5e1] bg-[#f8fafc] px-4 py-3 text-sm font-mono text-[#141b2d] focus:outline-none focus:border-[#0f6b5e] focus:bg-white"
                    />
                  </div>
                </div>

                <div>
                  <label className="block text-xs font-semibold uppercase tracking-[0.1em] text-[#475569] mb-1.5">
                    Remarks / Package Details (Optional)
                  </label>
                  <textarea
                    rows={2}
                    value={notes}
                    onChange={(e) => setNotes(e.target.value)}
                    placeholder="Executive name, booking ID, or installment number..."
                    className="w-full rounded-xl border border-[#cbd5e1] bg-[#f8fafc] px-4 py-3 text-sm text-[#141b2d] focus:outline-none focus:border-[#0f6b5e] focus:bg-white"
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
                  className="w-full rounded-xl bg-[#0f6b5e] hover:bg-[#0b5248] text-white py-4 px-6 text-xs font-semibold uppercase tracking-[0.18em] transition-all shadow-md disabled:opacity-60 cursor-pointer"
                >
                  {submitting
                    ? "Submitting Payment Advice..."
                    : "Confirm & Submit Payment Details"}
                </button>
              </form>
            </div>

            {/* Right Summary & Corporate Verification Card */}
            <div className="lg:col-span-5 space-y-5">
              <div className="rounded-2xl bg-[#141b2d] text-white p-6 sm:p-8 border border-[#b08d57]/35 shadow-xl">
                <p className="text-[10px] uppercase tracking-[0.22em] text-[#d6b884] font-semibold mb-2">
                  Live Settlement Summary
                </p>
                <div className="font-serif text-4xl text-white mb-5">
                  {formattedPreviewAmount}
                </div>

                <div className="space-y-3 text-xs border-t border-white/15 pt-4 text-[#cbd5e1]">
                  <div className="flex justify-between gap-3">
                    <span className="text-[#94a3b8]">Beneficiary</span>
                    <span className="text-right font-medium text-white">
                      Fairmont Club International
                    </span>
                  </div>
                  <div className="flex justify-between gap-3">
                    <span className="text-[#94a3b8]">Purpose</span>
                    <span className="text-right font-medium text-[#f0dfc2]">
                      {purpose}
                    </span>
                  </div>
                  <div className="flex justify-between gap-3">
                    <span className="text-[#94a3b8]">Mode</span>
                    <span className="text-right font-medium text-white">
                      {paymentMode}
                    </span>
                  </div>
                </div>

                <div className="mt-6 rounded-xl bg-white/[0.06] border border-white/10 p-4 space-y-2.5 text-xs text-[#cbd5e1]">
                  <div className="flex items-start gap-2.5">
                    <BadgeCheck className="w-4 h-4 text-[#8be0d2] shrink-0 mt-0.5" />
                    <span>
                      Do not share OTPs, PINs, or CVV over phone calls. Use official company-verified transfer instructions only.
                    </span>
                  </div>
                  <div className="flex items-start gap-2.5">
                    <ShieldCheck className="w-4 h-4 text-[#d6b884] shrink-0 mt-0.5" />
                    <span>
                      Accounts team sends an official digitally signed GST receipt from{" "}
                      <strong className="text-white">{SITE_BRAND.conciergeEmail}</strong>.
                    </span>
                  </div>
                </div>
              </div>

              <div className="rounded-2xl bg-white border border-[#dbe3ea] p-6 space-y-3 text-xs text-[#475569]">
                <div className="flex items-center gap-2 font-semibold text-[#141b2d] text-sm">
                  <Building2 className="w-4 h-4 text-[#0f6b5e]" />
                  <span>Corporate &amp; Billing Office</span>
                </div>
                <p className="font-medium text-[#141b2d]">{SITE_BRAND.legalName}</p>
                <p className="flex items-start gap-2 leading-relaxed">
                  <MapPin className="w-4 h-4 text-[#b08d57] shrink-0 mt-0.5" />
                  <span>{SITE_BRAND.registeredOffice}</span>
                </p>
                <p className="flex items-center gap-2">
                  <Mail className="w-4 h-4 text-[#0f6b5e] shrink-0" />
                  <a
                    href={`mailto:${SITE_BRAND.conciergeEmail}`}
                    className="font-semibold text-[#0f6b5e] hover:underline"
                  >
                    {SITE_BRAND.conciergeEmail}
                  </a>
                </p>
              </div>
            </div>
          </div>
        )}
      </div>
    </div>
  );
}
