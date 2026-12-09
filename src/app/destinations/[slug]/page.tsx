import React from "react";
import type { Metadata } from "next";
import Link from "next/link";
import Image from "next/image";
import { notFound } from "next/navigation";
import { ArrowLeft, ArrowRight } from "lucide-react";
import { PROPERTIES } from "@/data/properties";

export async function generateStaticParams() {
  return PROPERTIES.map((p) => ({ slug: p.slug }));
}

export async function generateMetadata({
  params,
}: {
  params: Promise<{ slug: string }>;
}): Promise<Metadata> {
  const { slug } = await params;
  const property = PROPERTIES.find((p) => p.slug === slug);
  if (!property) return { title: "Sanctuary Not Found" };
  return {
    title: property.name,
    description: property.tagline,
  };
}

export default async function PropertyDetailPage({
  params,
}: {
  params: Promise<{ slug: string }>;
}) {
  const { slug } = await params;
  const property = PROPERTIES.find((p) => p.slug === slug);

  if (!property) {
    notFound();
  }

  const related = PROPERTIES.filter((p) => p.slug !== property.slug).slice(0, 3);

  return (
    <div className="pt-20 bg-white">
      {/* Property Hero */}
      <section className="relative h-[68vh] min-h-[480px] max-h-[760px] w-full overflow-hidden bg-[#0a0a0a]">
        <Image
          src={property.heroImage || property.image}
          alt={property.name}
          fill
          priority
          sizes="100vw"
          className="object-cover"
        />
        <div className="absolute inset-0 bg-gradient-to-t from-black/75 via-black/25 to-black/35" />
        <div className="relative z-10 h-full max-w-[1440px] mx-auto px-5 sm:px-8 lg:px-12 flex flex-col justify-between py-10">
          <div>
            <Link
              href="/destinations"
              className="inline-flex items-center gap-2 text-[11px] uppercase tracking-[0.2em] text-white/85 hover:text-white transition-colors"
            >
              <ArrowLeft className="w-3.5 h-3.5" /> All Destinations
            </Link>
          </div>
          <div className="max-w-3xl text-white">
            <p className="eyebrow text-white/80 mb-3">{property.eyebrow}</p>
            <h1 className="font-serif text-4xl sm:text-5xl lg:text-6xl font-light leading-[1.08] mb-4">
              {property.name}
            </h1>
            <p className="text-base sm:text-lg text-white/85 font-light max-w-xl">
              {property.tagline}
            </p>
          </div>
        </div>
      </section>

      {/* Architectural Overview */}
      <section className="py-20 lg:py-28">
        <div className="max-w-[1440px] mx-auto px-5 sm:px-8 lg:px-12 grid grid-cols-1 lg:grid-cols-12 gap-14">
          <div className="lg:col-span-7 space-y-6">
            <p className="eyebrow text-[#9a8468]">The Sanctuary</p>
            <h2 className="font-serif text-3xl sm:text-4xl font-light text-[#1a1a1a] leading-tight">
              {property.editorialNote}
            </h2>
            <p className="text-base text-[#4a4a4a] leading-relaxed">
              {property.description}
            </p>

            <div className="pt-6 border-t border-[#e5e2dc]">
              <p className="eyebrow text-[#6b6b6b] mb-4">
                Defining Privileges
              </p>
              <ul className="space-y-3">
                {property.highlights.map((item) => (
                  <li key={item} className="flex items-start gap-3 text-sm text-[#1a1a1a]">
                    <span className="w-1.5 h-1.5 bg-[#9a8468] mt-2 shrink-0" />
                    <span>{item}</span>
                  </li>
                ))}
              </ul>
            </div>
          </div>

          <aside className="lg:col-span-5">
            <div className="bg-[#f4f2ef] border border-[#e5e2dc] p-8 sm:p-10 space-y-6">
              <div>
                <span className="eyebrow text-[#6b6b6b] block mb-1">
                  Seasonal Guide Rate
                </span>
                <p className="font-serif text-3xl text-[#1a1a1a]">
                  From ${property.startingRateUsd.toLocaleString()}{" "}
                  <span className="text-sm font-sans text-[#6b6b6b]">/ night</span>
                </p>
              </div>

              <div className="grid grid-cols-2 gap-5 border-t border-b border-[#d8d4cd] py-5 text-sm">
                <div>
                  <span className="block text-[10px] uppercase tracking-[0.18em] text-[#6b6b6b]">
                    Accommodations
                  </span>
                  <span className="font-serif text-xl text-[#1a1a1a]">
                    {property.suitesCount} Suites &amp; Villas
                  </span>
                </div>
                <div>
                  <span className="block text-[10px] uppercase tracking-[0.18em] text-[#6b6b6b]">
                    Culinary Venues
                  </span>
                  <span className="font-serif text-xl text-[#1a1a1a]">
                    {property.diningCount} Dining Rooms
                  </span>
                </div>
                <div className="col-span-2">
                  <span className="block text-[10px] uppercase tracking-[0.18em] text-[#6b6b6b]">
                    Arrival &amp; Transfers
                  </span>
                  <span className="text-sm text-[#1a1a1a]">
                    {property.nearestAirport}
                  </span>
                </div>
              </div>

              <Link
                href={`/stays?destination=${property.slug}`}
                className="btn-luxury-dark w-full text-center"
              >
                Check Dates &amp; Suite Availability
              </Link>
              <p className="text-xs text-[#6b6b6b] text-center">
                Complimentary breakfast &amp; dedicated arrival transfer included on direct inquiries.
              </p>
            </div>
          </aside>
        </div>
      </section>

      {/* Related Sanctuaries */}
      <section className="bg-[#f4f2ef] py-20 border-t border-[#e5e2dc]">
        <div className="max-w-[1440px] mx-auto px-5 sm:px-8 lg:px-12">
          <div className="flex items-end justify-between mb-10">
            <div>
              <p className="eyebrow text-[#9a8468] mb-2">Continue Exploring</p>
              <h3 className="font-serif text-3xl font-light text-[#1a1a1a]">
                Complementary Sanctuaries
              </h3>
            </div>
            <Link href="/destinations" className="link-underline text-[#1a1a1a]">
              Full Directory <ArrowRight className="w-3.5 h-3.5" />
            </Link>
          </div>
          <div className="grid grid-cols-1 md:grid-cols-3 gap-8">
            {related.map((item) => (
              <Link
                key={item.slug}
                href={`/destinations/${item.slug}`}
                className="group block bg-white border border-[#e5e2dc]"
              >
                <div className="relative aspect-[4/3] overflow-hidden bg-[#d8d4cd]">
                  <Image
                    src={item.image}
                    alt={item.name}
                    fill
                    sizes="(max-width: 768px) 100vw, 31vw"
                    className="object-cover transition-transform duration-700 group-hover:scale-105"
                  />
                </div>
                <div className="p-6">
                  <p className="text-[10px] uppercase tracking-[0.2em] text-[#6b6b6b] mb-1">
                    {item.eyebrow}
                  </p>
                  <p className="font-serif text-2xl text-[#1a1a1a]">
                    {item.name}
                  </p>
                </div>
              </Link>
            ))}
          </div>
        </div>
      </section>
    </div>
  );
}
