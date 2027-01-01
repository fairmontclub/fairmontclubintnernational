"use client";

import React, { useState } from "react";
import Link from "next/link";
import { usePathname } from "next/navigation";
import { Check } from "lucide-react";
import { BrandMark } from "./BrandMark";
import { FOOTER_COLUMNS, LANGUAGES, SITE_BRAND } from "@/data/siteConfig";
import { validateNewsletterInput } from "@/lib/validation";

export function Footer() {
  const pathname = usePathname();
  const [email, setEmail] = useState("");
  const [status, setStatus] = useState<"idle" | "error" | "subscribed">("idle");
  const [language, setLanguage] = useState("EN");

  if (pathname.startsWith("/safari")) {
    return null;
  }

  const handleSubscribe = (e: React.FormEvent) => {
    e.preventDefault();
    const res = validateNewsletterInput({ email });
    if (!res.ok) {
      setStatus("error");
      return;
    }
    setStatus("subscribed");
    setEmail("");
  };

  return (
    <footer className="bg-[#000000] text-white pt-20 pb-28">
      <div className="max-w-[1440px] mx-auto px-5 sm:px-8 lg:px-12">
        {/* Centered Delicate Crest & Wordmark */}
        <div className="flex justify-center pb-16">
          <Link href="/" aria-label="Fairmont Club International Home">
            <BrandMark light showSubtitle />
          </Link>
        </div>

        {/* 4 Clean Columns with Italic Serif Headings & Tracked Uppercase Links */}
        <div className="grid grid-cols-2 md:grid-cols-4 gap-10 pb-16">
          {FOOTER_COLUMNS.map((column) => (
            <div key={column.title}>
              <h4 className="font-serif italic text-lg text-white/90 mb-5">
                {column.title}
              </h4>
              <ul className="space-y-3">
                {column.links.map((link) => {
                  const isCrmRoute =
                    link.href.startsWith("/member/") ||
                    link.href.startsWith("/admin");
                  return (
                    <li key={link.label}>
                      {isCrmRoute ? (
                        <a
                          href={link.href}
                          className="text-[10px] font-medium uppercase tracking-[0.2em] text-white/85 hover:text-white/60 transition-colors"
                        >
                          {link.label}
                        </a>
                      ) : (
                        <Link
                          href={link.href}
                          className="text-[10px] font-medium uppercase tracking-[0.2em] text-white/85 hover:text-white/60 transition-colors"
                        >
                          {link.label}
                        </Link>
                      )}
                    </li>
                  );
                })}
              </ul>
            </div>
          ))}
        </div>

        {/* Discreet Newsletter & Language Row */}
        <div className="border-t border-white/20 pt-8 pb-8 flex flex-col lg:flex-row lg:items-center justify-between gap-6">
          <div className="flex-1 max-w-md">
            {status === "subscribed" ? (
              <div className="flex items-center gap-2.5 text-xs text-white/85">
                <Check className="w-4 h-4 text-[#dff3fb]" />
                <span>Correspondence preferences recorded for this preview session.</span>
              </div>
            ) : (
              <form onSubmit={handleSubscribe} noValidate className="flex items-center gap-3">
                <label htmlFor="footer-newsletter" className="sr-only">
                  Private correspondence email
                </label>
                <input
                  id="footer-newsletter"
                  type="email"
                  value={email}
                  onChange={(e) => {
                    setEmail(e.target.value);
                    if (status === "error") setStatus("idle");
                  }}
                  placeholder="Private Correspondence (Email)"
                  className="flex-1 bg-transparent border-b border-white/35 py-2 text-xs text-white placeholder:text-white/45 focus:outline-none focus:border-white"
                />
                <button
                  type="submit"
                  className="text-[10px] uppercase tracking-[0.22em] border border-white/45 px-4 py-2 hover:bg-white hover:text-black transition-colors cursor-pointer"
                >
                  Subscribe
                </button>
              </form>
            )}
            {status === "error" && (
              <p className="text-[11px] text-[#dff3fb] mt-1.5">
                Please enter a valid email address.
              </p>
            )}
          </div>

          <div className="flex flex-wrap items-center justify-between lg:justify-end gap-4 text-[11px] tracking-[0.08em] text-white/85 max-w-2xl">
            <span>
              <strong className="font-medium uppercase tracking-[0.16em] text-white">Registered Office:</strong>{" "}
              {SITE_BRAND.registeredOffice}
            </span>
            <select
              aria-label="Language"
              value={language}
              onChange={(e) => setLanguage(e.target.value)}
              className="bg-black border border-white/25 text-white px-2.5 py-1 text-[10px] uppercase tracking-[0.18em] focus:outline-none"
            >
              {LANGUAGES.map((lang) => (
                <option key={lang.code} value={lang.code}>
                  {lang.code}
                </option>
              ))}
            </select>
          </div>
        </div>

        {/* Bottom Legal & Copyright Strip */}
        <div className="border-t border-white/20 pt-7 flex flex-col gap-4 text-[11px] text-white/75">
          <div className="flex flex-wrap items-center justify-between gap-4">
            <div className="flex flex-wrap items-center gap-x-3 gap-y-2">
              <Link href="/stays" className="hover:text-white transition-colors">
                Privacy Policy
              </Link>
              <span>•</span>
              <Link href="/stays" className="hover:text-white transition-colors">
                Cookie Policy
              </Link>
              <span>•</span>
              <Link href="/membership" className="hover:text-white transition-colors">
                Terms &amp; Conditions
              </Link>
              <span>•</span>
              <Link href="/stays" className="hover:text-white transition-colors">
                Accessibility Policy
              </Link>
            </div>

            <a
              href="/admin-login"
              className="inline-flex items-center gap-1.5 rounded-full border border-white/25 px-3.5 py-1.5 text-[10px] font-medium uppercase tracking-[0.18em] text-white/85 hover:bg-white hover:text-black transition-colors"
            >
              Staff Login
            </a>
          </div>

          <p className="text-white/65 text-[11px]">
            &copy; {SITE_BRAND.copyrightYear} {SITE_BRAND.legalName} &middot;{" "}
            {SITE_BRAND.registeredOffice}
          </p>
        </div>
      </div>
    </footer>
  );
}
