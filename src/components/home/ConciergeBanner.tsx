import React from "react";
import Link from "next/link";
import { SITE_BRAND } from "@/data/siteConfig";

export function ConciergeBanner() {
  return (
    <section
      aria-labelledby="concierge-heading"
      className="bg-[#dff3fb] text-[#0f0f0f] py-24 lg:py-32"
    >
      <div className="max-w-3xl mx-auto px-5 sm:px-8 text-center">
        <h2
          id="concierge-heading"
          className="display-serif-upper text-[2.15rem] sm:text-[2.95rem] lg:text-[3.4rem] text-[#0f0f0f] leading-[1.12] mb-7"
        >
          Get In Touch With A Personal Travel Curator
        </h2>

        <div className="space-y-1.5 text-[11px] font-medium uppercase tracking-[0.22em] text-[#0f0f0f] mb-10">
          <p>TEL: {SITE_BRAND.conciergePhone}</p>
          <p>CONCIERGE: 24-HOUR PRIVATE DESK</p>
        </div>

        <Link
          href="/stays"
          className="inline-flex items-center justify-center border border-[#0f0f0f] px-12 py-4 text-[10px] font-medium uppercase tracking-[0.24em] text-[#0f0f0f] hover:bg-[#0f0f0f] hover:text-white transition-colors"
        >
          Connect Now
        </Link>
      </div>
    </section>
  );
}
