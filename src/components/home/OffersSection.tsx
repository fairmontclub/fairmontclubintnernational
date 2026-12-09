import React from "react";
import Link from "next/link";
import Image from "next/image";
import { ArrowRight } from "lucide-react";
import { SEASONAL_OFFERS } from "@/data/editorial";

export function OffersSection() {
  return (
    <section
      aria-labelledby="offers-heading"
      className="bg-white py-24 lg:py-32"
    >
      <div className="max-w-[1440px] mx-auto px-5 sm:px-8 lg:px-12">
        <div className="flex flex-col sm:flex-row sm:items-end justify-between gap-6 pb-10 border-b border-[#e5e2dc]">
          <div>
            <p className="eyebrow text-[#9a8468] mb-3">
              Seasonal Privileges
            </p>
            <h2
              id="offers-heading"
              className="font-serif text-3xl sm:text-4xl lg:text-[3.1rem] font-light leading-[1.12] text-[#1a1a1a]"
            >
              Curated Offers &amp; Invitations
            </h2>
          </div>
          <Link href="/offers" className="link-underline text-[#1a1a1a]">
            View All Privileges <ArrowRight className="w-3.5 h-3.5" />
          </Link>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-3 gap-8 lg:gap-10 pt-12">
          {SEASONAL_OFFERS.map((offer) => (
            <article
              key={offer.id}
              className="group flex flex-col border border-[#e5e2dc] bg-white"
            >
              <Link
                href={offer.href}
                className="relative aspect-[4/3] w-full overflow-hidden bg-[#f4f2ef] block"
              >
                <Image
                  src={offer.image}
                  alt={offer.title}
                  fill
                  sizes="(max-width: 768px) 100vw, 31vw"
                  className="object-cover transition-transform duration-700 ease-out group-hover:scale-[1.04]"
                />
              </Link>
              <div className="p-7 flex flex-col flex-1">
                <p className="text-[10px] uppercase tracking-[0.22em] text-[#9a8468] mb-2">
                  {offer.eyebrow}
                </p>
                <h3 className="font-serif text-2xl font-light text-[#1a1a1a] mb-2">
                  <Link
                    href={offer.href}
                    className="hover:text-[#9a8468] transition-colors"
                  >
                    {offer.title}
                  </Link>
                </h3>
                <p className="text-xs uppercase tracking-[0.14em] text-[#6b6b6b] mb-3">
                  {offer.property}
                </p>
                <p className="text-sm text-[#555555] leading-relaxed mb-6 flex-1">
                  {offer.description}
                </p>
                <div className="pt-4 border-t border-[#e5e2dc] flex items-center justify-between gap-4">
                  <Link
                    href={offer.href}
                    className="link-underline text-[#1a1a1a]"
                  >
                    View Offer <ArrowRight className="w-3.5 h-3.5" />
                  </Link>
                  <span className="text-[10px] text-[#7a7a7a] text-right">
                    Seasonal Terms Apply
                  </span>
                </div>
              </div>
            </article>
          ))}
        </div>
      </div>
    </section>
  );
}
