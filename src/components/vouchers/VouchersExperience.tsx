"use client";

import React, { useMemo, useRef, useState } from "react";
import Link from "next/link";
import {
  CheckCircle2,
  ClipboardCheck,
  Copy,
  FileCheck2,
  Gift,
  Phone,
  Printer,
  Search,
  ShieldCheck,
  Sparkles,
  Ticket,
  UploadCloud,
  UserCheck,
  Users,
  X,
} from "lucide-react";
import { ResilientImage } from "@/components/ResilientImage";
import { SITE_BRAND } from "@/data/siteConfig";

interface VoucherLookupItem {
  voucherId: string;
  name: string;
  customerType: string;
  emailMasked: string;
  phoneMasked: string;
  selectedTypes: string[];
  codes: Record<string, string>;
  codeList: string[];
  issueDate: string;
  expiryDate: string;
  status: string;
}

const VOUCHER_META: Record<
  string,
  {
    title: string;
    subtitle: string;
    highlight: string;
    accentBg: string;
    accentBorder: string;
    badgeText: string;
  }
> = {
  movie: {
    title: "Privilege Movie Voucher",
    subtitle: "Up to ₹500 Ticket Benefit (Mon – Thu)",
    highlight: "7 working days prior reservation notice",
    accentBg: "bg-[#f8f3ec]",
    accentBorder: "border-[#d6b884]/60",
    badgeText: "text-[#8e6426]",
  },
  holiday: {
    title: "2 Nights Complimentary Holiday Pass",
    subtitle: "Studio Accommodation • 2 Adults & 2 Kids (<8 yrs)",
    highlight: "1 Year Validity across associate resorts",
    accentBg: "bg-[#eef6f4]",
    accentBorder: "border-[#0f6b5e]/35",
    badgeText: "text-[#0f6b5e]",
  },
  savings: {
    title: "First Holiday Savings Certificate",
    subtitle: "₹10,000 Off International • ₹5,000 Off Domestic",
    highlight: "Valid on One-Time Holiday Package booking",
    accentBg: "bg-[#f2f4f9]",
    accentBorder: "border-[#141b2d]/25",
    badgeText: "text-[#141b2d]",
  },
};

function compressImageToDataUrl(file: File): Promise<string> {
  return new Promise((resolve, reject) => {
    const reader = new FileReader();
    reader.onerror = () => reject(new Error("Could not read file."));
    reader.onload = () => {
      const result = String(reader.result || "");
      if (file.type === "application/pdf") {
        resolve(result);
        return;
      }
      const img = new window.Image();
      img.onload = () => {
        const canvas = document.createElement("canvas");
        const maxDim = 1100;
        let w = img.width;
        let h = img.height;
        if (w > maxDim || h > maxDim) {
          if (w > h) {
            h = Math.round((h * maxDim) / w);
            w = maxDim;
          } else {
            w = Math.round((w * maxDim) / h);
            h = maxDim;
          }
        }
        canvas.width = w;
        canvas.height = h;
        const ctx = canvas.getContext("2d");
        if (!ctx) {
          resolve(result);
          return;
        }
        ctx.drawImage(img, 0, 0, w, h);
        resolve(canvas.toDataURL("image/jpeg", 0.72));
      };
      img.onerror = () => reject(new Error("Invalid image file."));
      img.src = result;
    };
    reader.readAsDataURL(file);
  });
}

function escPrintHtml(str: string): string {
  return String(str || "")
    .replace(/&/g, "&amp;")
    .replace(/</g, "&lt;")
    .replace(/>/g, "&gt;")
    .replace(/"/g, "&quot;");
}

function printVoucherOnly(voucher: VoucherLookupItem) {
  if (typeof window === "undefined" || typeof document === "undefined") return;

  const certRows = Object.entries(voucher.codes || {})
    .map(([typeKey, codeVal]) => {
      const meta = VOUCHER_META[typeKey] || {
        title: `${typeKey.toUpperCase()} Voucher`,
        subtitle: "Fairmont Club Privilege Certificate",
        highlight: "1 Year Validity",
        accentBg: "",
        accentBorder: "",
        badgeText: "",
      };
      return `
        <div style="border:1.5px solid #d6b884;border-radius:10px;padding:14px 18px;margin-bottom:10px;display:flex;justify-content:space-between;align-items:center;gap:16px;background:#faf8f4;break-inside:avoid;">
          <div>
            <div style="font-size:14px;font-weight:700;color:#141b2d;margin-bottom:3px;">${escPrintHtml(meta.title)}</div>
            <div style="font-size:12px;color:#334155;">${escPrintHtml(meta.subtitle)}</div>
            <div style="font-size:10px;color:#64748b;margin-top:2px;">${escPrintHtml(meta.highlight)}</div>
          </div>
          <div style="text-align:right;">
            <div style="font-size:9px;text-transform:uppercase;letter-spacing:1.2px;color:#64748b;margin-bottom:3px;">Voucher Code</div>
            <div style="font-family:monospace;font-size:15px;font-weight:700;letter-spacing:1.5px;color:#0f6b5e;background:#ffffff;border:1.5px dashed #141b2d;border-radius:8px;padding:7px 14px;">
              ${escPrintHtml(codeVal)}
            </div>
          </div>
        </div>
      `;
    })
    .join("");

  const html = `<!DOCTYPE html>
<html lang="en">
<head>
  <meta charset="UTF-8" />
  <title>Fairmont Club International — Privilege Voucher</title>
  <style>
    @page { size: A4 landscape; margin: 10mm; }
    * { box-sizing: border-box; -webkit-print-color-adjust: exact !important; print-color-adjust: exact !important; }
    body { margin: 0; font-family: Arial, Helvetica, sans-serif; color: #141b2d; background: #ffffff; }
    .sheet { border: 2px solid #b08d57; border-radius: 14px; overflow: hidden; max-width: 1020px; margin: 0 auto; }
    .hdr { background: #141b2d; color: #ffffff; padding: 18px 26px; display: flex; justify-content: space-between; align-items: center; border-bottom: 3px solid #b08d57; }
    .hdr-brand { font-size: 20px; font-weight: 700; letter-spacing: 2.5px; text-transform: uppercase; margin: 0; }
    .hdr-sub { font-size: 10px; color: #d6b884; letter-spacing: 2px; text-transform: uppercase; margin-top: 3px; }
    .body { padding: 18px 26px; }
    .meta-grid { display: flex; justify-content: space-between; flex-wrap: wrap; gap: 14px; background: #f8fafc; border: 1px solid #e2e8f0; border-radius: 10px; padding: 12px 16px; margin-bottom: 14px; font-size: 12px; }
    .terms { display: grid; grid-template-columns: 1fr 1fr; gap: 14px; font-size: 9px; line-height: 1.45; color: #475569; border-top: 1px solid #e2e8f0; padding-top: 12px; margin-top: 10px; }
    .ftr { background: #faf8f4; border-top: 1px solid #e6dfd3; padding: 10px 26px; text-align: center; font-size: 10px; color: #64748b; }
  </style>
</head>
<body>
  <div class="sheet">
    <div class="hdr">
      <div>
        <div class="hdr-brand">Fairmont Club International</div>
        <div class="hdr-sub">Premium Privilege Voucher Pass &bull; A Unit of Accor Club and Fivestar Alliance</div>
      </div>
      <div style="text-align:right;">
        <div style="display:inline-block;background:#0f6b5e;color:#ffffff;font-size:10px;font-weight:700;letter-spacing:1.2px;padding:4px 10px;border-radius:999px;text-transform:uppercase;">
          ${escPrintHtml((voucher.status || "ACTIVE").toUpperCase())} &bull; ${escPrintHtml(voucher.customerType)}
        </div>
        <div style="font-size:11px;color:#cbd5e1;margin-top:4px;">Pass ID: ${escPrintHtml(voucher.voucherId)}</div>
      </div>
    </div>

    <div class="body">
      <div class="meta-grid">
        <div><span style="color:#64748b;">Issued To:</span> <strong>${escPrintHtml(voucher.name)}</strong></div>
        <div><span style="color:#64748b;">Issued Date:</span> <strong>${escPrintHtml(voucher.issueDate || "—")}</strong></div>
        <div><span style="color:#64748b;">Valid Until:</span> <strong style="color:#0f6b5e;">${escPrintHtml(voucher.expiryDate || "1 Year")}</strong></div>
      </div>

      ${certRows}

      <div class="terms">
        <div>
          <strong>1. MOVIE VOUCHER:</strong> Max limit Rs.500 for movie tickets (Mon–Thu only, 7 working days prior notice).<br/>
          <strong>2. HOLIDAY VOUCHER:</strong> 1 Year validity. Studio unit for 2 adults &amp; 2 children below 8 yrs (same bed), off-peak availability, 15 working days prior notice. Food &amp; travel at recipient&apos;s expense.
        </div>
        <div>
          <strong>3. SAVINGS COUPON:</strong> ₹10,000 Off International / ₹5,000 Off Domestic first One Time Holiday Package (cannot be clubbed).<br/>
          <strong>4. GENERAL &amp; REDEMPTION:</strong> Subject to availability &amp; utility charges. Carry confirmation &amp; Govt photo ID. Visit fairmontclub.com/vouchers or email sales@fairmontclub.com.
        </div>
      </div>
    </div>

    <div class="ftr">
      Fairmont Club International (A Unit of Accor Club and Fivestar Alliance Private Limited) &bull;
      LG01, Lower Ground Floor, Triangles Business Park, Plot No. D-233, Sector-63, Noida, UP-201301 &bull; sales@fairmontclub.com
    </div>
  </div>
</body>
</html>`;

  const prevTitle = document.title;
  document.title = "Fairmont Club International - Voucher";

  const iframe = document.createElement("iframe");
  iframe.style.position = "fixed";
  iframe.style.right = "0";
  iframe.style.bottom = "0";
  iframe.style.width = "0";
  iframe.style.height = "0";
  iframe.style.border = "0";
  iframe.style.visibility = "hidden";
  document.body.appendChild(iframe);

  const cleanup = () => {
    document.title = prevTitle;
    if (iframe.parentNode) {
      iframe.parentNode.removeChild(iframe);
    }
  };

  iframe.onload = () => {
    const win = iframe.contentWindow;
    if (!win) {
      cleanup();
      return;
    }
    win.onafterprint = cleanup;
    setTimeout(() => {
      win.focus();
      win.print();
      setTimeout(cleanup, 3000);
    }, 150);
  };

  iframe.srcdoc = html;
}

export function VouchersExperience() {
  const [activeTab, setActiveTab] = useState<"lookup" | "claim" | "redeem">(
    "lookup"
  );

  // ── Instant Claim / Generate State ──
  const [claimCustomerType, setClaimCustomerType] = useState<
    "Non-Member" | "Member"
  >("Non-Member");
  const [claimName, setClaimName] = useState("");
  const [claimEmail, setClaimEmail] = useState("");
  const [claimPhone, setClaimPhone] = useState("");
  const [claimMemberId, setClaimMemberId] = useState("");
  const [claimSelectedTypes, setClaimSelectedTypes] = useState<string[]>([
    "savings",
    "holiday",
  ]);
  const [claimTerms, setClaimTerms] = useState(false);
  const [claimHoneypot, setClaimHoneypot] = useState("");
  const [claimLoadedAt] = useState<number>(() => Date.now());
  const [claimLoading, setClaimLoading] = useState(false);
  const [claimError, setClaimError] = useState("");
  const [claimedResult, setClaimedResult] = useState<{
    alreadyIssued: boolean;
    emailSent: boolean;
    voucher: VoucherLookupItem;
  } | null>(null);

  // ── Lookup State ──
  const [lookupQuery, setLookupQuery] = useState("");
  const [lookupMode, setLookupMode] = useState<"auto" | "phone" | "code">("auto");
  const [lookupLoading, setLookupLoading] = useState(false);
  const [lookupError, setLookupError] = useState("");
  const [lookupResults, setLookupResults] = useState<VoucherLookupItem[] | null>(
    null
  );
  const [copiedCode, setCopiedCode] = useState<string>("");

  // ── Redeem State ──
  const [customerType, setCustomerType] = useState<"member" | "non-member">(
    "non-member"
  );
  const [name, setName] = useState("");
  const [phone, setPhone] = useState("");
  const [email, setEmail] = useState("");
  const [memberId, setMemberId] = useState("");
  const [voucherNo, setVoucherNo] = useState("");
  const [destination, setDestination] = useState("");
  const [notes, setNotes] = useState("");
  const [fileName, setFileName] = useState("");
  const [fileSizeKb, setFileSizeKb] = useState<number>(0);
  const [voucherPhoto, setVoucherPhoto] = useState("");
  const [redeemLoading, setRedeemLoading] = useState(false);
  const [redeemError, setRedeemError] = useState("");
  const [redeemSuccessRef, setRedeemSuccessRef] = useState("");
  const fileInputRef = useRef<HTMLInputElement | null>(null);

  const detectedHint = useMemo(() => {
    const trimmed = lookupQuery.trim().toUpperCase();
    if (!trimmed) return "Enter 10-digit Mobile Number or FCI Voucher Code";
    if (trimmed.startsWith("FCI-") || /[A-Z]/.test(trimmed)) {
      return "Detected: Voucher Code lookup";
    }
    return "Detected: Mobile Number lookup (Members & Non-Members)";
  }, [lookupQuery]);

  function toggleClaimType(key: string) {
    setClaimSelectedTypes((prev) =>
      prev.includes(key) ? prev.filter((k) => k !== key) : [...prev, key]
    );
  }

  async function handleClaimSubmit(e: React.FormEvent) {
    e.preventDefault();
    setClaimError("");
    if (claimSelectedTypes.length === 0) {
      setClaimError("Please select at least one voucher type.");
      return;
    }
    setClaimLoading(true);
    try {
      const res = await fetch("/api/vouchers/generate", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          name: claimName,
          email: claimEmail,
          phone: claimPhone,
          customerType: claimCustomerType,
          memberId: claimCustomerType === "Member" ? claimMemberId : "",
          selectedTypes: claimSelectedTypes,
          acceptedTerms: claimTerms,
          website: claimHoneypot,
          formLoadedAt: claimLoadedAt,
        }),
      });
      const data = (await res.json()) as {
        error?: string;
        alreadyIssued?: boolean;
        emailSent?: boolean;
        voucher?: VoucherLookupItem;
      };
      if (!res.ok || !data.voucher) {
        setClaimError(data.error || "Unable to generate voucher right now.");
        return;
      }
      setClaimedResult({
        alreadyIssued: Boolean(data.alreadyIssued),
        emailSent: Boolean(data.emailSent),
        voucher: data.voucher,
      });
    } catch {
      setClaimError("Network error while generating voucher. Please try again.");
    } finally {
      setClaimLoading(false);
    }
  }

  async function handleLookupSubmit(e: React.FormEvent) {
    e.preventDefault();
    setLookupError("");
    setLookupLoading(true);
    try {
      const res = await fetch("/api/vouchers/lookup", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ query: lookupQuery.trim(), mode: lookupMode }),
      });
      const data = (await res.json()) as {
        error?: string;
        vouchers?: VoucherLookupItem[];
      };
      if (!res.ok) {
        setLookupResults(null);
        setLookupError(data.error || "Unable to fetch vouchers.");
        return;
      }
      setLookupResults(data.vouchers || []);
    } catch {
      setLookupError("Network error while checking vouchers. Please try again.");
    } finally {
      setLookupLoading(false);
    }
  }

  function handleCopyCode(code: string) {
    navigator.clipboard?.writeText(code).catch(() => {});
    setCopiedCode(code);
    setTimeout(() => setCopiedCode(""), 2000);
  }

  function jumpToRedeemWithCode(code: string, recipientType?: string) {
    setVoucherNo(code);
    if (recipientType?.toLowerCase() === "member") {
      setCustomerType("member");
    } else {
      setCustomerType("non-member");
    }
    setActiveTab("redeem");
    window.scrollTo({ top: 180, behavior: "smooth" });
  }

  async function handleFileSelect(e: React.ChangeEvent<HTMLInputElement>) {
    setRedeemError("");
    const file = e.target.files?.[0];
    if (!file) return;

    const validTypes = [
      "image/jpeg",
      "image/png",
      "image/webp",
      "application/pdf",
    ];
    if (!validTypes.includes(file.type)) {
      setRedeemError("Please upload a JPG, PNG, WebP image or PDF file.");
      return;
    }
    if (file.size > 2.5 * 1024 * 1024) {
      setRedeemError("File exceeds 2.5 MB. Please upload a smaller image or PDF.");
      return;
    }

    try {
      const dataUrl = await compressImageToDataUrl(file);
      if (dataUrl.length > 495000) {
        setRedeemError(
          "PDF/file is too large after encoding. Please upload a JPG/PNG image or smaller PDF under 350 KB, or enter your Voucher Code instead."
        );
        return;
      }
      setVoucherPhoto(dataUrl);
      setFileName(file.name);
      setFileSizeKb(Math.max(1, Math.round(dataUrl.length / 1370)));
    } catch {
      setRedeemError("Unable to process uploaded file.");
    }
  }

  function clearUploadedFile() {
    setVoucherPhoto("");
    setFileName("");
    setFileSizeKb(0);
    if (fileInputRef.current) fileInputRef.current.value = "";
  }

  async function handleRedeemSubmit(e: React.FormEvent) {
    e.preventDefault();
    setRedeemError("");
    setRedeemLoading(true);
    try {
      const res = await fetch("/api/vouchers/redeem", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          customerType,
          name,
          phone,
          email,
          memberId: customerType === "member" ? memberId : "Non-Member",
          voucherNo,
          destination,
          voucherPhoto,
          notes,
        }),
      });
      const data = (await res.json()) as {
        error?: string;
        referenceId?: string;
      };
      if (!res.ok) {
        setRedeemError(data.error || "Could not submit redemption request.");
        return;
      }
      setRedeemSuccessRef(data.referenceId || "Submitted");
      setName("");
      setPhone("");
      setEmail("");
      setMemberId("");
      setVoucherNo("");
      setDestination("");
      setNotes("");
      clearUploadedFile();
    } catch {
      setRedeemError("Network error while submitting redemption. Please retry.");
    } finally {
      setRedeemLoading(false);
    }
  }

  return (
    <div className="min-h-screen bg-[#faf8f4] text-[#141b2d] pt-24 lg:pt-28 pb-28">
      {/* Top Sapphire / Slate Banner with Twilight Ocean Resort Photo */}
      <section className="relative overflow-hidden bg-[#141b2d] text-[#faf8f4] border-b border-[#b08d57]/30">
        <ResilientImage
          slot="membership-hero"
          alt="Twilight oceanfront resort vista"
          fill
          priority
          sizes="100vw"
          className="object-cover opacity-48"
        />
        <div
          aria-hidden="true"
          className="absolute inset-0 bg-gradient-to-r from-[#0d1322]/92 via-[#141b2d]/80 to-[#141b2d]/68"
        />
        <div className="relative z-10 max-w-[1280px] mx-auto px-5 sm:px-8 lg:px-12 py-12 sm:py-16">
          <div className="flex flex-col lg:flex-row lg:items-end justify-between gap-8">
            <div className="max-w-2xl">
              <div className="inline-flex items-center gap-2 rounded-full bg-[#0f6b5e]/30 border border-[#45b8a7]/35 px-3.5 py-1.5 text-[11px] font-semibold uppercase tracking-[0.2em] text-[#8be0d2] mb-4">
                <Ticket className="w-3.5 h-3.5" />
                <span>Guest &amp; Member Voucher Desk</span>
              </div>
              <h1 className="font-serif text-3xl sm:text-5xl font-light tracking-tight leading-[1.1] text-white mb-4">
                Check Your Issued Vouchers &amp; Request Redemption
              </h1>
              <p className="text-sm sm:text-base text-[#cbd5e1] leading-relaxed max-w-xl">
                Issued a holiday pass, movie privilege voucher, or savings certificate as a{" "}
                <strong className="text-[#f0dfc2] font-medium">
                  Member or Non-Member Guest
                </strong>
                ? Verify it instantly using your registered mobile number or submit a redemption request online.
              </p>
            </div>

            {/* Distinct Pill Mode Switcher */}
            <div className="inline-flex flex-wrap p-1.5 rounded-2xl bg-[#0d1322] border border-white/15 shadow-lg self-start lg:self-end gap-1">
              <button
                type="button"
                onClick={() => setActiveTab("lookup")}
                className={`inline-flex items-center gap-2 px-4 sm:px-5 py-3 rounded-xl text-xs font-semibold uppercase tracking-[0.12em] transition-all cursor-pointer ${
                  activeTab === "lookup"
                    ? "bg-[#0f6b5e] text-white shadow-md"
                    : "text-[#cbd5e1] hover:text-white"
                }`}
              >
                <Search className="w-4 h-4" />
                <span>Check Voucher</span>
              </button>
              <button
                type="button"
                onClick={() => setActiveTab("claim")}
                className={`inline-flex items-center gap-2 px-4 sm:px-5 py-3 rounded-xl text-xs font-semibold uppercase tracking-[0.12em] transition-all cursor-pointer ${
                  activeTab === "claim"
                    ? "bg-white text-[#141b2d] shadow-md"
                    : "text-[#cbd5e1] hover:text-white"
                }`}
              >
                <Sparkles className="w-4 h-4 text-[#b08d57]" />
                <span>Get Instant Voucher</span>
              </button>
              <button
                type="button"
                onClick={() => setActiveTab("redeem")}
                className={`inline-flex items-center gap-2 px-4 sm:px-5 py-3 rounded-xl text-xs font-semibold uppercase tracking-[0.12em] transition-all cursor-pointer ${
                  activeTab === "redeem"
                    ? "bg-[#b08d57] text-[#141b2d] shadow-md"
                    : "text-[#cbd5e1] hover:text-white"
                }`}
              >
                <Gift className="w-4 h-4" />
                <span>Redeem Voucher</span>
              </button>
            </div>
          </div>
        </div>
      </section>

      <div className="max-w-[1280px] mx-auto px-5 sm:px-8 lg:px-12 mt-10">
        {activeTab === "lookup" ? (
          <div className="grid grid-cols-1 lg:grid-cols-12 gap-8 items-start">
            {/* Left Lookup Box */}
            <div className="lg:col-span-5 bg-white rounded-2xl border border-[#e6dfd3] shadow-[0_12px_36px_rgba(20,27,45,0.06)] p-6 sm:p-8">
              <div className="flex items-center gap-3 mb-5">
                <div className="w-10 h-10 rounded-xl bg-[#eef6f4] border border-[#0f6b5e]/20 flex items-center justify-center text-[#0f6b5e]">
                  <Phone className="w-5 h-5" />
                </div>
                <div>
                  <h2 className="font-serif text-2xl text-[#141b2d] font-medium">
                    Instant Voucher Lookup
                  </h2>
                  <p className="text-xs text-[#64748b]">
                    Open for Non-Members &amp; Members — no login required
                  </p>
                </div>
              </div>

              <div className="grid grid-cols-3 gap-2 mb-5">
                {[
                  { id: "auto", label: "Auto Detect" },
                  { id: "phone", label: "Mobile No." },
                  { id: "code", label: "Voucher Code" },
                ].map((opt) => (
                  <button
                    key={opt.id}
                    type="button"
                    onClick={() =>
                      setLookupMode(opt.id as "auto" | "phone" | "code")
                    }
                    className={`py-2 px-3 rounded-lg text-[11px] font-semibold uppercase tracking-[0.08em] border transition-colors cursor-pointer ${
                      lookupMode === opt.id
                        ? "bg-[#141b2d] text-white border-[#141b2d]"
                        : "bg-[#faf8f4] text-[#475569] border-[#e6dfd3] hover:border-[#141b2d]/40"
                    }`}
                  >
                    {opt.label}
                  </button>
                ))}
              </div>

              <form onSubmit={handleLookupSubmit} className="space-y-4">
                <div>
                  <label className="block text-xs font-semibold uppercase tracking-[0.12em] text-[#475569] mb-2">
                    Registered Mobile Number or Voucher Code *
                  </label>
                  <input
                    type="text"
                    required
                    value={lookupQuery}
                    onChange={(e) => setLookupQuery(e.target.value)}
                    placeholder="e.g. 9876543210 or FCI-HOL-AB12CD34"
                    className="w-full rounded-xl border border-[#d6cfc2] bg-[#faf8f4] px-4 py-3.5 text-sm text-[#141b2d] placeholder:text-[#94a3b8] focus:outline-none focus:border-[#0f6b5e] focus:bg-white transition-colors"
                  />
                  <p className="text-[11px] text-[#0f6b5e] mt-1.5 font-medium">
                    {detectedHint}
                  </p>
                </div>

                {lookupError && (
                  <div className="rounded-xl bg-[#fef2f2] border border-[#fecaca] px-4 py-3 text-xs font-medium text-[#991b1b]">
                    {lookupError}
                  </div>
                )}

                <button
                  type="submit"
                  disabled={lookupLoading}
                  className="w-full rounded-xl bg-[#0f6b5e] hover:bg-[#0b5248] text-white py-3.5 px-6 text-xs font-semibold uppercase tracking-[0.16em] transition-all flex items-center justify-center gap-2 shadow-md disabled:opacity-60 cursor-pointer"
                >
                  <Search className="w-4 h-4" />
                  <span>
                    {lookupLoading ? "Searching Registry..." : "Find My Vouchers"}
                  </span>
                </button>
              </form>

              <div className="mt-6 pt-6 border-t border-[#efe9de] space-y-3 text-xs text-[#64748b]">
                <div className="flex items-start gap-2.5">
                  <ShieldCheck className="w-4 h-4 text-[#b08d57] shrink-0 mt-0.5" />
                  <span>
                    For privacy, contact emails and digits are masked on public lookup. Keep your issued voucher PDF for check-in.
                  </span>
                </div>
                <div className="flex items-center justify-between pt-2">
                  <span>Need to submit a voucher stay request?</span>
                  <button
                    type="button"
                    onClick={() => setActiveTab("redeem")}
                    className="font-semibold text-[#0f6b5e] hover:underline cursor-pointer"
                  >
                    Redeem Now →
                  </button>
                </div>
              </div>
            </div>

            {/* Right Lookup Results Canvas */}
            <div className="lg:col-span-7 space-y-6">
              {lookupResults === null ? (
                <div className="bg-white rounded-2xl border border-[#e6dfd3] p-8 sm:p-10 text-center">
                  <div className="w-14 h-14 rounded-2xl bg-[#f8f3ec] border border-[#d6b884]/50 flex items-center justify-center text-[#b08d57] mx-auto mb-4">
                    <Sparkles className="w-7 h-7" />
                  </div>
                  <h3 className="font-serif text-2xl text-[#141b2d] mb-2">
                    Your Digital Privilege Passes Appear Here
                  </h3>
                  <p className="text-sm text-[#64748b] max-w-md mx-auto leading-relaxed mb-6">
                    Whether your voucher was issued by our sales desk during a resort preview or emailed to your inbox, enter your 10-digit phone number to retrieve every active voucher code.
                  </p>
                  <div className="grid grid-cols-1 sm:grid-cols-3 gap-3 text-left">
                    {Object.entries(VOUCHER_META).map(([key, meta]) => (
                      <div
                        key={key}
                        className={`rounded-xl border p-4 ${meta.accentBg} ${meta.accentBorder}`}
                      >
                        <div className={`text-xs font-bold mb-1 ${meta.badgeText}`}>
                          {meta.title}
                        </div>
                        <div className="text-[11px] text-[#475569]">
                          {meta.subtitle}
                        </div>
                      </div>
                    ))}
                  </div>
                </div>
              ) : lookupResults.length === 0 ? (
                <div className="bg-white rounded-2xl border border-[#e6dfd3] p-8 text-center">
                  <h3 className="font-serif text-2xl text-[#141b2d] mb-2">
                    No Matching Vouchers Found
                  </h3>
                  <p className="text-sm text-[#64748b] max-w-md mx-auto mb-5">
                    We could not locate an active voucher record for{" "}
                    <strong className="text-[#141b2d]">{lookupQuery}</strong>. Double-check your 10-digit phone number or email{" "}
                    <a
                      href={`mailto:${SITE_BRAND.conciergeEmail}`}
                      className="text-[#0f6b5e] underline font-medium"
                    >
                      {SITE_BRAND.conciergeEmail}
                    </a>{" "}
                    with your voucher copy.
                  </p>
                  <button
                    type="button"
                    onClick={() => setActiveTab("redeem")}
                    className="inline-flex items-center gap-2 rounded-xl bg-[#141b2d] text-white px-5 py-3 text-xs font-semibold uppercase tracking-[0.14em] cursor-pointer"
                  >
                    <UploadCloud className="w-4 h-4" />
                    <span>Upload Physical / PDF Voucher to Redeem</span>
                  </button>
                </div>
              ) : (
                lookupResults.map((record, recIdx) => (
                  <div
                    key={record.voucherId}
                    style={{ animationDelay: `${recIdx * 90}ms` }}
                    className="animate-voucher-enter bg-white rounded-2xl border border-[#d6cfc2] shadow-[0_14px_40px_rgba(20,27,45,0.08)] overflow-hidden transition-all duration-300 hover:-translate-y-0.5 hover:shadow-[0_20px_50px_rgba(20,27,45,0.12)]"
                  >
                    {/* Pass Header with luxury champagne shimmer */}
                    <div className="voucher-foil-sheen bg-[#141b2d] text-white px-6 py-5 flex flex-wrap items-center justify-between gap-4 border-b border-[#b08d57]/40">
                      <div>
                        <div className="flex items-center gap-2 mb-1">
                          <span className="text-[10px] uppercase tracking-[0.2em] text-[#d6b884] font-semibold">
                            Issued Pass • {record.voucherId}
                          </span>
                          <span
                            className={`text-[10px] font-bold uppercase tracking-wider px-2 py-0.5 rounded-full ${
                              record.customerType === "Member"
                                ? "bg-[#b08d57] text-[#141b2d]"
                                : "bg-[#0f6b5e] text-white"
                            }`}
                          >
                            {record.customerType}
                          </span>
                        </div>
                        <h3 className="font-serif text-2xl text-white">
                          {record.name}
                        </h3>
                        <p className="text-xs text-[#94a3b8] mt-0.5">
                          {record.phoneMasked} {record.emailMasked ? `• ${record.emailMasked}` : ""}
                        </p>
                      </div>

                      <div className="text-left sm:text-right">
                        <span className="inline-flex items-center gap-1.5 rounded-full bg-emerald-500/20 border border-emerald-400/40 px-3 py-1 text-[11px] font-bold uppercase tracking-wider text-emerald-300">
                          <CheckCircle2 className="w-3.5 h-3.5" />
                          <span>{record.status || "ACTIVE"}</span>
                        </span>
                        <div className="text-[11px] text-[#cbd5e1] mt-2">
                          Issued: <strong>{record.issueDate || "—"}</strong> • Valid Thru:{" "}
                          <strong className="text-[#f0dfc2]">
                            {record.expiryDate || "1 Year"}
                          </strong>
                        </div>
                      </div>
                    </div>

                    {/* Individual Issued Certificates */}
                    <div className="p-6 space-y-4">
                      {Object.entries(record.codes || {}).map(([typeKey, codeVal], certIdx) => {
                        const meta = VOUCHER_META[typeKey] || {
                          title: `${typeKey.toUpperCase()} Voucher`,
                          subtitle: "Fairmont Club Privilege Certificate",
                          highlight: "Subject to availability",
                          accentBg: "bg-[#faf8f4]",
                          accentBorder: "border-[#e6dfd3]",
                          badgeText: "text-[#141b2d]",
                        };
                        return (
                          <div
                            key={codeVal}
                            style={{ animationDelay: `${certIdx * 80}ms` }}
                            className={`animate-voucher-enter rounded-xl border p-4 sm:p-5 flex flex-col sm:flex-row sm:items-center justify-between gap-4 transition-all duration-300 hover:-translate-y-0.5 hover:shadow-md ${meta.accentBg} ${meta.accentBorder}`}
                          >
                            <div>
                              <div className={`text-sm font-bold ${meta.badgeText}`}>
                                {meta.title}
                              </div>
                              <div className="text-xs text-[#334155] mt-0.5">
                                {meta.subtitle}
                              </div>
                              <div className="text-[11px] text-[#64748b] mt-1">
                                {meta.highlight}
                              </div>
                            </div>

                            <div className="flex flex-wrap items-center gap-2">
                              <div className="rounded-lg bg-white border border-dashed border-[#141b2d]/35 px-3.5 py-2 font-mono text-sm font-bold tracking-wider text-[#141b2d]">
                                {codeVal}
                              </div>
                              <button
                                type="button"
                                onClick={() => handleCopyCode(codeVal)}
                                className="inline-flex items-center gap-1 rounded-lg bg-white border border-[#d6cfc2] px-3 py-2 text-xs font-semibold text-[#141b2d] hover:bg-[#f1ede5] cursor-pointer"
                              >
                                {copiedCode === codeVal ? (
                                  <>
                                    <ClipboardCheck className="w-3.5 h-3.5 text-[#0f6b5e]" />
                                    <span>Copied</span>
                                  </>
                                ) : (
                                  <>
                                    <Copy className="w-3.5 h-3.5" />
                                    <span>Copy</span>
                                  </>
                                )}
                              </button>
                              <button
                                type="button"
                                onClick={() =>
                                  jumpToRedeemWithCode(codeVal, record.customerType)
                                }
                                className="inline-flex items-center gap-1 rounded-lg bg-[#0f6b5e] hover:bg-[#0b5248] px-3.5 py-2 text-xs font-semibold text-white cursor-pointer"
                              >
                                <span>Redeem</span>
                              </button>
                            </div>
                          </div>
                        );
                      })}

                      <div className="pt-2 flex flex-wrap items-center justify-between gap-3 border-t border-[#efe9de]">
                        <p className="text-[11px] text-[#64748b]">
                          Reservations require 15 working days notice (7 days for Movie vouchers).
                        </p>
                        <button
                          type="button"
                          onClick={() => printVoucherOnly(record)}
                          className="inline-flex items-center gap-1.5 text-xs font-semibold text-[#141b2d] hover:text-[#0f6b5e] cursor-pointer"
                        >
                          <Printer className="w-3.5 h-3.5" />
                          <span>Print / Save Voucher PDF</span>
                        </button>
                      </div>
                    </div>
                  </div>
                ))
              )}
            </div>
          </div>
        ) : activeTab === "claim" ? (
          /* ═════════════ GET INSTANT VOUCHER TAB (SELF-CLAIM + EMAIL) ═════════════ */
          <div className="grid grid-cols-1 lg:grid-cols-12 gap-8 items-start">
            <div className="lg:col-span-6 bg-white rounded-2xl border border-[#e6dfd3] shadow-[0_12px_36px_rgba(20,27,45,0.06)] p-6 sm:p-8">
              <div className="flex items-center gap-3 mb-5">
                <div className="w-10 h-10 rounded-xl bg-[#f8f3ec] border border-[#d6b884]/50 flex items-center justify-center text-[#b08d57]">
                  <Sparkles className="w-5 h-5" />
                </div>
                <div>
                  <h2 className="font-serif text-2xl text-[#141b2d] font-medium">
                    Claim Your Instant Voucher
                  </h2>
                  <p className="text-xs text-[#64748b]">
                    Fill your details to generate a voucher code &amp; receive it via email
                  </p>
                </div>
              </div>

              <div className="grid grid-cols-2 gap-2 p-1.5 rounded-xl bg-[#faf8f4] border border-[#e6dfd3] mb-5">
                <button
                  type="button"
                  onClick={() => setClaimCustomerType("Non-Member")}
                  className={`flex items-center justify-center gap-2 py-2.5 rounded-lg text-xs font-semibold uppercase tracking-[0.12em] transition-all cursor-pointer ${
                    claimCustomerType === "Non-Member"
                      ? "bg-[#141b2d] text-white shadow-sm"
                      : "text-[#475569] hover:text-[#141b2d]"
                  }`}
                >
                  <Users className="w-4 h-4" />
                  <span>Non-Member</span>
                </button>
                <button
                  type="button"
                  onClick={() => setClaimCustomerType("Member")}
                  className={`flex items-center justify-center gap-2 py-2.5 rounded-lg text-xs font-semibold uppercase tracking-[0.12em] transition-all cursor-pointer ${
                    claimCustomerType === "Member"
                      ? "bg-[#0f6b5e] text-white shadow-sm"
                      : "text-[#475569] hover:text-[#141b2d]"
                  }`}
                >
                  <UserCheck className="w-4 h-4" />
                  <span>Member</span>
                </button>
              </div>

              <form onSubmit={handleClaimSubmit} className="space-y-4">
                {/* Honeypot anti-bot field (hidden from real users) */}
                <div className="hidden" aria-hidden="true">
                  <label htmlFor="voucher-hp-website">Website</label>
                  <input
                    id="voucher-hp-website"
                    type="text"
                    tabIndex={-1}
                    autoComplete="off"
                    value={claimHoneypot}
                    onChange={(e) => setClaimHoneypot(e.target.value)}
                  />
                </div>

                <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                  <div>
                    <label className="block text-xs font-semibold uppercase tracking-[0.1em] text-[#475569] mb-1.5">
                      Full Name *
                    </label>
                    <input
                      type="text"
                      required
                      value={claimName}
                      onChange={(e) => setClaimName(e.target.value)}
                      placeholder="Enter your full name"
                      className="w-full rounded-xl border border-[#d6cfc2] bg-[#faf8f4] px-4 py-3 text-sm text-[#141b2d] focus:outline-none focus:border-[#0f6b5e] focus:bg-white"
                    />
                  </div>
                  <div>
                    <label className="block text-xs font-semibold uppercase tracking-[0.1em] text-[#475569] mb-1.5">
                      10-Digit Mobile Number *
                    </label>
                    <input
                      type="tel"
                      required
                      value={claimPhone}
                      onChange={(e) => setClaimPhone(e.target.value)}
                      placeholder="9876543210"
                      className="w-full rounded-xl border border-[#d6cfc2] bg-[#faf8f4] px-4 py-3 text-sm text-[#141b2d] focus:outline-none focus:border-[#0f6b5e] focus:bg-white"
                    />
                  </div>
                </div>

                <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                  <div className={claimCustomerType === "Member" ? "" : "sm:col-span-2"}>
                    <label className="block text-xs font-semibold uppercase tracking-[0.1em] text-[#475569] mb-1.5">
                      Email Address (Voucher Sent Here) *
                    </label>
                    <input
                      type="email"
                      required
                      value={claimEmail}
                      onChange={(e) => setClaimEmail(e.target.value)}
                      placeholder="you@example.com"
                      className="w-full rounded-xl border border-[#d6cfc2] bg-[#faf8f4] px-4 py-3 text-sm text-[#141b2d] focus:outline-none focus:border-[#0f6b5e] focus:bg-white"
                    />
                  </div>
                  {claimCustomerType === "Member" && (
                    <div>
                      <label className="block text-xs font-semibold uppercase tracking-[0.1em] text-[#475569] mb-1.5">
                        Membership ID *
                      </label>
                      <input
                        type="text"
                        required
                        value={claimMemberId}
                        onChange={(e) => setClaimMemberId(e.target.value)}
                        placeholder="e.g. FCI-2026-0041"
                        className="w-full rounded-xl border border-[#d6cfc2] bg-[#faf8f4] px-4 py-3 text-sm text-[#141b2d] focus:outline-none focus:border-[#0f6b5e] focus:bg-white"
                      />
                    </div>
                  )}
                </div>

                <div>
                  <label className="block text-xs font-semibold uppercase tracking-[0.1em] text-[#475569] mb-2">
                    Select Vouchers to Generate *
                  </label>
                  <div className="space-y-2.5">
                    {Object.entries(VOUCHER_META).map(([key, meta]) => {
                      const checked = claimSelectedTypes.includes(key);
                      return (
                        <label
                          key={key}
                          className={`flex items-start gap-3 rounded-xl border p-3.5 cursor-pointer transition-all ${
                            checked
                              ? `${meta.accentBg} ${meta.accentBorder} shadow-sm`
                              : "bg-[#faf8f4] border-[#e6dfd3] hover:border-[#b08d57]/50"
                          }`}
                        >
                          <input
                            type="checkbox"
                            checked={checked}
                            onChange={() => toggleClaimType(key)}
                            className="mt-1 h-4 w-4 accent-[#0f6b5e] cursor-pointer"
                          />
                          <div>
                            <div className={`text-xs font-bold ${meta.badgeText}`}>
                              {meta.title}
                            </div>
                            <div className="text-[11px] text-[#475569]">
                              {meta.subtitle}
                            </div>
                          </div>
                        </label>
                      );
                    })}
                  </div>
                </div>

                <label className="flex items-start gap-2.5 text-xs text-[#475569] cursor-pointer pt-1">
                  <input
                    type="checkbox"
                    checked={claimTerms}
                    onChange={(e) => setClaimTerms(e.target.checked)}
                    className="mt-0.5 h-4 w-4 accent-[#0f6b5e] cursor-pointer"
                  />
                  <span>
                    I accept the{" "}
                    <Link
                      href="/legal/terms-and-conditions"
                      className="text-[#0f6b5e] underline font-medium"
                    >
                      Voucher Terms &amp; Conditions
                    </Link>{" "}
                    (1-year validity; off-peak availability applies).
                  </span>
                </label>

                {claimError && (
                  <div className="rounded-xl bg-[#fef2f2] border border-[#fecaca] px-4 py-3 text-xs font-medium text-[#991b1b]">
                    {claimError}
                  </div>
                )}

                <button
                  type="submit"
                  disabled={claimLoading}
                  className="w-full rounded-xl bg-[#0f6b5e] hover:bg-[#0b5248] text-white py-3.5 px-6 text-xs font-semibold uppercase tracking-[0.16em] transition-all flex items-center justify-center gap-2 shadow-md disabled:opacity-60 cursor-pointer"
                >
                  <Sparkles className="w-4 h-4 text-[#f0dfc2]" />
                  <span>
                    {claimLoading
                      ? "Generating & Emailing Voucher..."
                      : "Generate & Email My Voucher"}
                  </span>
                </button>
              </form>
            </div>

            {/* Right Animated Digital Pass Preview */}
            <div className="lg:col-span-6 space-y-5">
              {claimedResult ? (
                <div className="animate-voucher-enter bg-white rounded-2xl border border-[#d6cfc2] shadow-[0_14px_40px_rgba(20,27,45,0.08)] overflow-hidden">
                  <div className="voucher-foil-sheen bg-[#141b2d] text-white px-6 py-5 flex flex-wrap items-center justify-between gap-4 border-b border-[#b08d57]/40">
                    <div>
                      <span className="text-[10px] uppercase tracking-[0.2em] text-[#d6b884] font-semibold block mb-1">
                        {claimedResult.alreadyIssued
                          ? `Existing Active Pass • ${claimedResult.voucher.voucherId}`
                          : `Newly Issued Pass • ${claimedResult.voucher.voucherId}`}
                      </span>
                      <h3 className="font-serif text-2xl text-white">
                        {claimedResult.voucher.name}
                      </h3>
                      <p className="text-xs text-[#cbd5e1] mt-1">
                        {claimedResult.alreadyIssued
                          ? "An active voucher was already issued for this phone/email. Here is your active pass:"
                          : claimedResult.emailSent
                            ? `Emailed to ${claimEmail} from ${SITE_BRAND.conciergeEmail}`
                            : "Generated & saved to your mobile number for instant redemption."}
                      </p>
                    </div>
                    <span className="inline-flex items-center gap-1.5 rounded-full bg-emerald-500/20 border border-emerald-400/40 px-3 py-1 text-[11px] font-bold uppercase tracking-wider text-emerald-300">
                      <CheckCircle2 className="w-3.5 h-3.5" />
                      <span>ACTIVE</span>
                    </span>
                  </div>

                  <div className="p-6 space-y-3.5">
                    {Object.entries(claimedResult.voucher.codes || {}).map(
                      ([typeKey, codeVal], idx) => {
                        const meta = VOUCHER_META[typeKey] || {
                          title: `${typeKey.toUpperCase()} Voucher`,
                          subtitle: "Fairmont Club Privilege Certificate",
                          highlight: "1 Year Validity",
                          accentBg: "bg-[#faf8f4]",
                          accentBorder: "border-[#e6dfd3]",
                          badgeText: "text-[#141b2d]",
                        };
                        return (
                          <div
                            key={codeVal}
                            style={{ animationDelay: `${idx * 80}ms` }}
                            className={`animate-voucher-enter rounded-xl border p-4 flex flex-col sm:flex-row sm:items-center justify-between gap-3 ${meta.accentBg} ${meta.accentBorder}`}
                          >
                            <div>
                              <div className={`text-sm font-bold ${meta.badgeText}`}>
                                {meta.title}
                              </div>
                              <div className="text-xs text-[#334155]">
                                {meta.subtitle}
                              </div>
                            </div>
                            <div className="flex flex-wrap items-center gap-2">
                              <div className="rounded-lg bg-white border border-dashed border-[#141b2d]/35 px-3 py-1.5 font-mono text-sm font-bold tracking-wider text-[#141b2d]">
                                {codeVal}
                              </div>
                              <button
                                type="button"
                                onClick={() => handleCopyCode(codeVal)}
                                className="inline-flex items-center gap-1 rounded-lg bg-white border border-[#d6cfc2] px-2.5 py-1.5 text-xs font-semibold text-[#141b2d] cursor-pointer"
                              >
                                {copiedCode === codeVal ? (
                                  <>
                                    <ClipboardCheck className="w-3.5 h-3.5 text-[#0f6b5e]" />
                                    <span>Copied</span>
                                  </>
                                ) : (
                                  <>
                                    <Copy className="w-3.5 h-3.5" />
                                    <span>Copy</span>
                                  </>
                                )}
                              </button>
                              <button
                                type="button"
                                onClick={() =>
                                  jumpToRedeemWithCode(
                                    codeVal,
                                    claimedResult.voucher.customerType
                                  )
                                }
                                className="rounded-lg bg-[#0f6b5e] text-white px-3 py-1.5 text-xs font-semibold cursor-pointer"
                              >
                                Redeem
                              </button>
                            </div>
                          </div>
                        );
                      }
                    )}

                    <div className="pt-3 border-t border-[#efe9de] flex flex-wrap items-center justify-between gap-3 text-xs text-[#64748b]">
                      <span>
                        Valid: {claimedResult.voucher.issueDate} –{" "}
                        {claimedResult.voucher.expiryDate}
                      </span>
                      <button
                        type="button"
                        onClick={() => printVoucherOnly(claimedResult.voucher)}
                        className="inline-flex items-center gap-1.5 font-semibold text-[#141b2d] hover:text-[#0f6b5e] cursor-pointer"
                      >
                        <Printer className="w-3.5 h-3.5" />
                        <span>Print / Save Voucher PDF</span>
                      </button>
                    </div>
                  </div>
                </div>
              ) : (
                <div className="bg-[#141b2d] text-white rounded-2xl p-7 sm:p-8 border border-[#b08d57]/35">
                  <p className="text-[11px] uppercase tracking-[0.2em] text-[#d6b884] font-semibold mb-2">
                    Instant Self-Service Pass
                  </p>
                  <h3 className="font-serif text-2xl text-white mb-3">
                    Receive Your Fairmont Code Immediately
                  </h3>
                  <p className="text-xs sm:text-sm text-[#cbd5e1] leading-relaxed mb-5">
                    Once you submit your details, our system generates a unique verified{" "}
                    <code className="text-[#f0dfc2]">FCI-...</code> privilege code, registers it against your mobile number, and emails your digital pass directly from{" "}
                    <strong className="text-white">{SITE_BRAND.conciergeEmail}</strong>.
                  </p>
                  <div className="rounded-xl bg-white/[0.06] border border-white/10 p-4 space-y-2 text-xs text-[#cbd5e1]">
                    <div className="flex items-center gap-2">
                      <ShieldCheck className="w-4 h-4 text-[#8be0d2] shrink-0" />
                      <span>One active voucher pass issued per unique mobile number / email.</span>
                    </div>
                    <div className="flex items-center gap-2">
                      <CheckCircle2 className="w-4 h-4 text-[#d6b884] shrink-0" />
                      <span>Check or reprint anytime from the Check Voucher tab.</span>
                    </div>
                  </div>
                </div>
              )}
            </div>
          </div>
        ) : (
          /* ═════════════ REDEEM TAB (MEMBER & NON-MEMBER SUBMISSION) ═════════════ */
          <div className="grid grid-cols-1 lg:grid-cols-12 gap-8 items-start">
            <div className="lg:col-span-7 bg-white rounded-2xl border border-[#e6dfd3] shadow-[0_12px_36px_rgba(20,27,45,0.06)] p-6 sm:p-9">
              {redeemSuccessRef ? (
                <div className="text-center py-8">
                  <div className="w-16 h-16 rounded-full bg-[#eef6f4] border border-[#0f6b5e]/30 flex items-center justify-center text-[#0f6b5e] mx-auto mb-5">
                    <CheckCircle2 className="w-9 h-9" />
                  </div>
                  <h2 className="font-serif text-3xl text-[#141b2d] mb-2">
                    Redemption Request Logged
                  </h2>
                  <p className="text-sm text-[#475569] max-w-md mx-auto mb-5 leading-relaxed">
                    Thank you. Your voucher redemption request is now with our Reservations &amp; Concierge Desk. Confirmation has been emailed from{" "}
                    <strong>{SITE_BRAND.conciergeEmail}</strong>.
                  </p>
                  <div className="inline-block rounded-xl bg-[#faf8f4] border border-[#d6b884]/60 px-6 py-3 mb-7">
                    <span className="text-[11px] uppercase tracking-[0.18em] text-[#64748b] block">
                      Tracking Reference ID
                    </span>
                    <span className="font-mono text-lg font-bold text-[#141b2d]">
                      {redeemSuccessRef}
                    </span>
                  </div>
                  <div className="flex flex-wrap justify-center gap-3">
                    <button
                      type="button"
                      onClick={() => setRedeemSuccessRef("")}
                      className="rounded-xl bg-[#0f6b5e] text-white px-6 py-3 text-xs font-semibold uppercase tracking-[0.14em] cursor-pointer"
                    >
                      Submit Another Voucher
                    </button>
                    <Link
                      href="/pay-now"
                      className="rounded-xl border border-[#141b2d] text-[#141b2d] px-6 py-3 text-xs font-semibold uppercase tracking-[0.14em]"
                    >
                      Utility / Payment Desk →
                    </Link>
                  </div>
                </div>
              ) : (
                <>
                  <div className="flex flex-wrap items-center justify-between gap-4 mb-6">
                    <div>
                      <h2 className="font-serif text-2xl sm:text-3xl text-[#141b2d] font-medium">
                        Submit Voucher for Redemption
                      </h2>
                      <p className="text-xs sm:text-sm text-[#64748b] mt-1">
                        Select Member or Non-Member and upload your voucher image/PDF or code.
                      </p>
                    </div>
                  </div>

                  {/* Member / Non-Member Switcher */}
                  <div className="grid grid-cols-2 gap-2 p-1.5 rounded-xl bg-[#faf8f4] border border-[#e6dfd3] mb-6">
                    <button
                      type="button"
                      onClick={() => setCustomerType("non-member")}
                      className={`flex items-center justify-center gap-2 py-3 rounded-lg text-xs font-semibold uppercase tracking-[0.12em] transition-all cursor-pointer ${
                        customerType === "non-member"
                          ? "bg-[#141b2d] text-white shadow-sm"
                          : "text-[#475569] hover:text-[#141b2d]"
                      }`}
                    >
                      <Users className="w-4 h-4" />
                      <span>Non-Member Guest</span>
                    </button>
                    <button
                      type="button"
                      onClick={() => setCustomerType("member")}
                      className={`flex items-center justify-center gap-2 py-3 rounded-lg text-xs font-semibold uppercase tracking-[0.12em] transition-all cursor-pointer ${
                        customerType === "member"
                          ? "bg-[#0f6b5e] text-white shadow-sm"
                          : "text-[#475569] hover:text-[#141b2d]"
                      }`}
                    >
                      <UserCheck className="w-4 h-4" />
                      <span>Club Member</span>
                    </button>
                  </div>

                  <form onSubmit={handleRedeemSubmit} className="space-y-4">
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
                          placeholder="Full name on voucher"
                          className="w-full rounded-xl border border-[#d6cfc2] bg-[#faf8f4] px-4 py-3 text-sm text-[#141b2d] focus:outline-none focus:border-[#0f6b5e] focus:bg-white"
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
                          className="w-full rounded-xl border border-[#d6cfc2] bg-[#faf8f4] px-4 py-3 text-sm text-[#141b2d] focus:outline-none focus:border-[#0f6b5e] focus:bg-white"
                        />
                      </div>
                    </div>

                    <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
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

                      {customerType === "member" ? (
                        <div>
                          <label className="block text-xs font-semibold uppercase tracking-[0.1em] text-[#475569] mb-1.5">
                            Membership ID *
                          </label>
                          <input
                            type="text"
                            required
                            value={memberId}
                            onChange={(e) => setMemberId(e.target.value)}
                            placeholder="e.g. FCI-2026-0041"
                            className="w-full rounded-xl border border-[#d6cfc2] bg-[#faf8f4] px-4 py-3 text-sm text-[#141b2d] focus:outline-none focus:border-[#0f6b5e] focus:bg-white"
                          />
                        </div>
                      ) : (
                        <div>
                          <label className="block text-xs font-semibold uppercase tracking-[0.1em] text-[#475569] mb-1.5">
                            Voucher Code (Optional if uploading file)
                          </label>
                          <input
                            type="text"
                            value={voucherNo}
                            onChange={(e) =>
                              setVoucherNo(e.target.value.toUpperCase())
                            }
                            placeholder="e.g. FCI-HOL-AB12CD34"
                            className="w-full rounded-xl border border-[#d6cfc2] bg-[#faf8f4] px-4 py-3 text-sm font-mono text-[#141b2d] focus:outline-none focus:border-[#0f6b5e] focus:bg-white"
                          />
                        </div>
                      )}
                    </div>

                    {customerType === "member" && (
                      <div>
                        <label className="block text-xs font-semibold uppercase tracking-[0.1em] text-[#475569] mb-1.5">
                          Voucher Code (Optional if uploading file)
                        </label>
                        <input
                          type="text"
                          value={voucherNo}
                          onChange={(e) =>
                            setVoucherNo(e.target.value.toUpperCase())
                          }
                          placeholder="e.g. FCI-HOL-AB12CD34"
                          className="w-full rounded-xl border border-[#d6cfc2] bg-[#faf8f4] px-4 py-3 text-sm font-mono text-[#141b2d] focus:outline-none focus:border-[#0f6b5e] focus:bg-white"
                        />
                      </div>
                    )}

                    <div>
                      <label className="block text-xs font-semibold uppercase tracking-[0.1em] text-[#475569] mb-1.5">
                        Preferred Destination / Travel Window
                      </label>
                      <input
                        type="text"
                        value={destination}
                        onChange={(e) => setDestination(e.target.value)}
                        placeholder="e.g. Goa or Jaipur • Off-peak dates next month"
                        className="w-full rounded-xl border border-[#d6cfc2] bg-[#faf8f4] px-4 py-3 text-sm text-[#141b2d] focus:outline-none focus:border-[#0f6b5e] focus:bg-white"
                      />
                    </div>

                    {/* File Upload Dropzone */}
                    <div>
                      <label className="block text-xs font-semibold uppercase tracking-[0.1em] text-[#475569] mb-1.5">
                        Upload Voucher Photo or PDF {voucherNo ? "(Optional)" : "*"}
                      </label>
                      {!voucherPhoto ? (
                        <label className="flex flex-col items-center justify-center rounded-xl border-2 border-dashed border-[#c9bfa9] bg-[#faf8f4] hover:border-[#0f6b5e] hover:bg-[#eef6f4]/50 px-5 py-7 text-center transition-colors cursor-pointer">
                          <UploadCloud className="w-7 h-7 text-[#0f6b5e] mb-2" />
                          <span className="text-sm font-medium text-[#141b2d]">
                            Click to attach your Voucher Image or PDF
                          </span>
                          <span className="text-xs text-[#64748b] mt-1">
                            Supports JPG, PNG, WebP or PDF (max 2.5 MB)
                          </span>
                          <input
                            ref={fileInputRef}
                            type="file"
                            accept="image/jpeg,image/png,image/webp,application/pdf"
                            onChange={handleFileSelect}
                            className="hidden"
                          />
                        </label>
                      ) : (
                        <div className="flex items-center justify-between rounded-xl border border-[#0f6b5e]/40 bg-[#eef6f4] px-4 py-3">
                          <div className="flex items-center gap-3 min-w-0">
                            <FileCheck2 className="w-5 h-5 text-[#0f6b5e] shrink-0" />
                            <div className="min-w-0">
                              <div className="text-xs font-semibold text-[#141b2d] truncate">
                                {fileName}
                              </div>
                              <div className="text-[11px] text-[#0f6b5e]">
                                Ready for submission ({fileSizeKb} KB)
                              </div>
                            </div>
                          </div>
                          <button
                            type="button"
                            onClick={clearUploadedFile}
                            aria-label="Remove file"
                            className="p-1.5 rounded-lg hover:bg-white text-[#475569] cursor-pointer"
                          >
                            <X className="w-4 h-4" />
                          </button>
                        </div>
                      )}
                    </div>

                    <div>
                      <label className="block text-xs font-semibold uppercase tracking-[0.1em] text-[#475569] mb-1.5">
                        Additional Remarks
                      </label>
                      <textarea
                        rows={2}
                        value={notes}
                        onChange={(e) => setNotes(e.target.value)}
                        placeholder="Number of adults/children, preferred dates, or special requests..."
                        className="w-full rounded-xl border border-[#d6cfc2] bg-[#faf8f4] px-4 py-3 text-sm text-[#141b2d] focus:outline-none focus:border-[#0f6b5e] focus:bg-white"
                      />
                    </div>

                    {redeemError && (
                      <div className="rounded-xl bg-[#fef2f2] border border-[#fecaca] px-4 py-3 text-xs font-medium text-[#991b1b]">
                        {redeemError}
                      </div>
                    )}

                    <button
                      type="submit"
                      disabled={redeemLoading}
                      className="w-full rounded-xl bg-[#0f6b5e] hover:bg-[#0b5248] text-white py-3.5 px-6 text-xs font-semibold uppercase tracking-[0.16em] transition-all shadow-md disabled:opacity-60 cursor-pointer"
                    >
                      {redeemLoading
                        ? "Submitting Request..."
                        : "Submit Redemption Request"}
                    </button>
                  </form>
                </>
              )}
            </div>

            {/* Right Information Panel */}
            <div className="lg:col-span-5 space-y-5">
              <div className="bg-[#141b2d] text-white rounded-2xl p-6 sm:p-8 border border-[#b08d57]/30">
                <p className="text-[11px] uppercase tracking-[0.2em] text-[#d6b884] font-semibold mb-2">
                  Redemption Guidelines
                </p>
                <h3 className="font-serif text-2xl text-white mb-4">
                  Important Voucher Terms
                </h3>
                <ul className="space-y-3 text-xs sm:text-sm text-[#cbd5e1] leading-relaxed">
                  <li>
                    <strong className="text-white">• 1 Year Validity:</strong>{" "}
                    Holiday &amp; complimentary vouchers carry a 12-month validity from date of issuance.
                  </li>
                  <li>
                    <strong className="text-white">• Advance Notice:</strong>{" "}
                    Holiday stays require at least 15 working days prior notice; movie vouchers require 7 working days notice (Mon–Thu shows).
                  </li>
                  <li>
                    <strong className="text-white">• Studio Occupancy:</strong>{" "}
                    2 Adults and 2 children below 8 years (sharing existing bedding). Food &amp; travel borne by guest.
                  </li>
                  <li>
                    <strong className="text-white">• Utility &amp; Taxes:</strong>{" "}
                    Applicable off-peak utility charges and statutory taxes apply once accommodation dates are confirmed.
                  </li>
                </ul>

                <div className="mt-6 pt-5 border-t border-white/15 flex items-center justify-between text-xs">
                  <span className="text-[#94a3b8]">Concierge Desk:</span>
                  <a
                    href={`mailto:${SITE_BRAND.conciergeEmail}`}
                    className="text-[#d6b884] font-semibold hover:underline"
                  >
                    {SITE_BRAND.conciergeEmail}
                  </a>
                </div>
              </div>
            </div>
          </div>
        )}
      </div>
    </div>
  );
}
