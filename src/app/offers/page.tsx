import React from "react";
import type { Metadata } from "next";
import Link from "next/link";
import Image from "next/image";
import { SEASONAL_OFFERS } from "@/data/editorial";

export const metadata: Metadata = {
  title: "Seasonal Offers & Privileges",
  description:
    "Explore illustrative seasonal stay privileges, alpine retreat concepts, and island arrangements subject to client confirmation.",
};

export default function OffersPage() {
  return (
    <div className="pt-28 lg:pt-36 bg-white">
      <div className="max-w-[1440px] mx-auto px-5 sm:px-8 lg:px-12 pb-16 border-b border-[#e5e2dc]">
        <p className="eyebrow text-[#9a8468] mb-4">Seasonal Privileges</p>
        <h1 className="font-serif text-4xl sm:text-5xl lg:text-6xl font-light text-[#1a1a1a] max-w-3xl leading-[1.1] mb-5">
          Curated Invitations for Unhurried Stays
        </h1>
        <p className="text-base text-[#555555] max-w-2xl leading-relaxed">
          Thoughtfully composed seasonal offers designed to reward lingering longer across our coastal, alpine, and island sanctuaries.
        </p>
      </div>

      <div className="max-w-[1440px] mx-auto px-5 sm:px-8 lg:px-12 py-20 grid grid-cols-1 md:grid-cols-3 gap-10">
        {SEASONAL_OFFERS.map((offer) => (
          <article
            key={offer.id}
            id={offer.id}
            className="border border-[#e5e2dc] flex flex-col bg-white"
          >
            <div className="relative aspect-[4/3] bg-[#f4f2ef] overflow-hidden">
              <Image
                src={offer.image}
                alt={offer.title}
                fill
                sizes="(max-width: 768px) 100vw, 31vw"
                className="object-cover"
              />
            </div>
            <div className="p-8 flex flex-col flex-1">
              <p className="eyebrow text-[#9a8468] mb-2">{offer.eyebrow}</p>
              <h2 className="font-serif text-2xl font-light text-[#1a1a1a] mb-2">
                {offer.title}
              </h2>
              <p className="text-xs uppercase tracking-[0.14em] text-[#6b6b6b] mb-4">
                {offer.property}
              </p>
              <p className="text-sm text-[#4a4a4a] leading-relaxed mb-5 flex-1">
                {offer.description}
              </p>
              <p className="text-xs text-[#7a7a7a] border-t border-[#e5e2dc] pt-4 mb-6">
                {offer.terms}
              </p>
              <Link href="/stays" className="btn-luxury-dark text-center">
                Reserve This Privilege
              </Link>
            </div>
          </article>
        ))}
      </div>
    </div>
  );
}
