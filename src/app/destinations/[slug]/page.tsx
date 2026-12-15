import React from "react";
import type { Metadata } from "next";
import Link from "next/link";
import Image from "next/image";
import { notFound } from "next/navigation";
import { ArrowLeft, ArrowRight, Building2, Calendar, Compass, MapPin, ShieldCheck } from "lucide-react";
import { PROPERTIES } from "@/data/properties";
import { SITE_BRAND } from "@/data/siteConfig";
import { DestinationGallery } from "@/components/destinations/DestinationGallery";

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
  if (!property) return { title: "Destination Not Found" };
  return {
    title: property.name,
    description: property.tagline,
    openGraph: {
      title: `${property.name} | ${SITE_BRAND.fullName}`,
      description: property.tagline,
      images: [{ url: property.heroImage || property.image, alt: property.name }],
    },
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

  const sameScopeRelated = PROPERTIES.filter(
    (p) => p.slug !== property.slug && p.scope === property.scope
  );
  const related = (sameScopeRelated.length >= 3
    ? sameScopeRelated
    : PROPERTIES.filter((p) => p.slug !== property.slug)
  ).slice(0, 3);

  const scopeHubHref =
    property.scope === "domestic"
      ? "/destinations/domestic"
      : "/destinations/international";
  const scopeLabel =
    property.scope === "domestic"
      ? "Domestic Destinations (India)"
      : "International Destinations";

  const jsonLd = {
    "@context": "https://schema.org",
    "@type": "TouristDestination",
    name: property.name,
    description: property.description,
    touristType: property.themes,
    address: {
      "@type": "PostalAddress",
      addressLocality: property.location,
      addressCountry: property.country,
    },
  };

  return (
    <div className="pt-20 bg-white">
      <script
        type="application/ld+json"
        dangerouslySetInnerHTML={{ __html: JSON.stringify(jsonLd) }}
      />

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
          <div className="flex flex-wrap items-center gap-4">
            <Link
              href={scopeHubHref}
              className="inline-flex items-center gap-2 text-[11px] uppercase tracking-[0.2em] text-white/90 hover:text-white transition-colors"
            >
              <ArrowLeft className="w-3.5 h-3.5" /> {scopeLabel}
            </Link>
            <span className="text-white/40">/</span>
            <Link
              href="/destinations"
              className="text-[11px] uppercase tracking-[0.2em] text-white/75 hover:text-white transition-colors"
            >
              All Destinations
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

      {/* Architectural Overview + Seasonality + Nearby Highlights */}
      <section className="py-20 lg:py-28">
        <div className="max-w-[1440px] mx-auto px-5 sm:px-8 lg:px-12 grid grid-cols-1 lg:grid-cols-12 gap-14">
          <div className="lg:col-span-7 space-y-10">
            <div className="space-y-5">
              <div className="flex flex-wrap items-center gap-3">
                <span className="eyebrow text-[#8e795e]">Destination Profile</span>
                <span className="text-[#d8d4cd]">·</span>
                <span className="text-[10px] uppercase tracking-[0.2em] text-[#666666]">
                  {property.scope === "domestic" ? "Domestic India" : "International"}
                </span>
              </div>
              <h2 className="font-serif text-3xl sm:text-4xl font-light text-[#0f0f0f] leading-tight">
                {property.editorialNote}
              </h2>
              <p className="text-base text-[#4a4a4a] leading-relaxed">
                {property.description}
              </p>
            </div>

            {/* Travel Themes */}
            <div className="pt-6 border-t border-[#e5e2dc]">
              <p className="eyebrow text-[#666666] mb-4">Ideal Travel Themes</p>
              <div className="flex flex-wrap gap-2.5">
                {property.themes.map((theme) => (
                  <Link
                    key={theme}
                    href={`${scopeHubHref}?theme=${theme}`}
                    className="border border-[#d8d4cd] bg-[#f8f7f5] px-4 py-2 text-[10px] uppercase tracking-[0.2em] text-[#0f0f0f] hover:border-[#0f0f0f] transition-colors"
                  >
                    {theme}
                  </Link>
                ))}
              </div>
            </div>

            {/* Multi-Image Destination Gallery */}
            <DestinationGallery
              destinationName={property.name}
              images={property.gallery}
            />

            {/* Defining Highlights */}
            <div className="pt-6 border-t border-[#e5e2dc]">
              <p className="eyebrow text-[#666666] mb-4">
                Defining Highlights
              </p>
              <ul className="space-y-3">
                {property.highlights.map((item) => (
                  <li key={item} className="flex items-start gap-3 text-sm text-[#0f0f0f]">
                    <span className="w-1.5 h-1.5 bg-[#8e795e] mt-2 shrink-0" />
                    <span>{item}</span>
                  </li>
                ))}
              </ul>
            </div>

            {/* Activities & Curated Experiences */}
            <div className="pt-6 border-t border-[#e5e2dc]">
              <p className="eyebrow text-[#666666] mb-4">
                Activities &amp; Destination Experiences (Illustrative)
              </p>
              <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
                {property.activities.map((activity) => (
                  <div
                    key={activity.title}
                    className="border border-[#e5e2dc] bg-[#f8f7f5] p-5 flex flex-col justify-between"
                  >
                    <div>
                      <p className="text-[9px] uppercase tracking-[0.2em] text-[#8e795e] mb-2">
                        {activity.category}
                      </p>
                      <h3 className="font-serif text-lg text-[#0f0f0f] mb-2">
                        {activity.title}
                      </h3>
                      <p className="text-xs text-[#4a4a4a] leading-relaxed">
                        {activity.description}
                      </p>
                    </div>
                  </div>
                ))}
              </div>
            </div>

            {/* Seasonality & Best Window */}
            <div className="pt-6 border-t border-[#e5e2dc] grid grid-cols-1 sm:grid-cols-12 gap-6 bg-[#f8f7f5] p-6 sm:p-8 border">
              <div className="sm:col-span-5">
                <p className="eyebrow text-[#8e795e] mb-2 flex items-center gap-2">
                  <Calendar className="w-3.5 h-3.5" /> Best Time To Visit
                </p>
                <p className="font-serif text-2xl text-[#0f0f0f]">
                  {property.bestMonths}
                </p>
              </div>
              <div className="sm:col-span-7">
                <p className="text-[10px] uppercase tracking-[0.2em] text-[#666666] mb-1.5">
                  Seasonality &amp; Climate Notes
                </p>
                <p className="text-sm text-[#4a4a4a] leading-relaxed">
                  {property.seasonalityNotes}
                </p>
              </div>
            </div>

            {/* Nearby Excursions & Cultural Highlights */}
            <div className="pt-6 border-t border-[#e5e2dc]">
              <p className="eyebrow text-[#666666] mb-4 flex items-center gap-2">
                <Compass className="w-3.5 h-3.5 text-[#8e795e]" /> Nearby Highlights &amp; Excursions
              </p>
              <ul className="space-y-3">
                {property.nearbyHighlights.map((spot) => (
                  <li key={spot} className="flex items-start gap-3 text-sm text-[#333333]">
                    <MapPin className="w-3.5 h-3.5 text-[#8e795e] mt-1 shrink-0" />
                    <span>{spot}</span>
                  </li>
                ))}
              </ul>
            </div>

            {/* Partner Properties & Accommodations Placeholder (Phase 3 Dependency) */}
            <div className="pt-6 border-t border-[#e5e2dc]">
              <div className="border border-[#e5e2dc] bg-[#f8f7f5] p-6 sm:p-8 space-y-3">
                <p className="eyebrow text-[#666666] flex items-center gap-2">
                  <Building2 className="w-3.5 h-3.5 text-[#8e795e]" /> Properties &amp; Accommodation Arrangements
                </p>
                <h3 className="font-serif text-2xl font-light text-[#0f0f0f]">
                  Partner Resorts &amp; Sanctuary Portfolio — Pending Phase 3 Confirmation
                </h3>
                <p className="text-sm text-[#4a4a4a] leading-relaxed">
                  Verified affiliate hotels, partner resorts, room categories ({property.suitesCount} illustrative sanctuary keys), and curated dining venues for {property.location} are scheduled for structured onboarding in Phase 3 once client partner contracts and brand imagery are supplied.
                </p>
              </div>
            </div>

            {/* Membership Eligibility & Seasonal Access Governance */}
            <div className="pt-6 border-t border-[#e5e2dc]">
              <div className="border border-[#0f0f0f]/20 bg-white p-6 sm:p-8 space-y-3">
                <p className="eyebrow text-[#8e795e] flex items-center gap-2">
                  <ShieldCheck className="w-3.5 h-3.5" /> Holiday Membership Access &amp; Eligibility
                </p>
                <p className="text-sm text-[#333333] leading-relaxed">
                  {property.membershipAccessNote}
                </p>
                <p className="text-xs text-[#666666] leading-relaxed">
                  Access is not guaranteed across every destination for every plan; final eligibility, seasonal blackout windows, and booking lead times follow official Fairmont Club International membership terms.
                </p>
              </div>
            </div>
          </div>

          {/* Right Inquiry & Arrangement Summary Card */}
          <aside className="lg:col-span-5">
            <div className="bg-[#f8f7f5] border border-[#e5e2dc] p-8 sm:p-10 space-y-6 lg:sticky lg:top-28">
              <div>
                <span className="eyebrow text-[#666666] block mb-1">
                  Rates &amp; Availability
                </span>
                <p className="font-serif text-3xl text-[#0f0f0f]">
                  {property.rateDisplay}
                </p>
                <p className="text-xs text-[#666666] mt-1">
                  Confirmed per season, room allocation &amp; approved membership tier.
                </p>
              </div>

              <div className="grid grid-cols-2 gap-5 border-t border-b border-[#d8d4cd] py-5 text-sm">
                <div>
                  <span className="block text-[10px] uppercase tracking-[0.18em] text-[#666666]">
                    Accommodations
                  </span>
                  <span className="font-serif text-xl text-[#0f0f0f]">
                    {property.suitesCount} Suites &amp; Villas
                  </span>
                </div>
                <div>
                  <span className="block text-[10px] uppercase tracking-[0.18em] text-[#666666]">
                    Culinary Venues
                  </span>
                  <span className="font-serif text-xl text-[#0f0f0f]">
                    {property.diningCount} Dining Rooms
                  </span>
                </div>
                <div className="col-span-2">
                  <span className="block text-[10px] uppercase tracking-[0.18em] text-[#666666]">
                    Arrival &amp; Transfers
                  </span>
                  <span className="text-sm text-[#0f0f0f]">
                    {property.nearestAirport}
                  </span>
                </div>
                <div className="col-span-2">
                  <span className="block text-[10px] uppercase tracking-[0.18em] text-[#666666]">
                    Season Window
                  </span>
                  <span className="text-sm text-[#0f0f0f]">
                    {property.seasonWindow}
                  </span>
                </div>
              </div>

              <div className="space-y-3">
                <Link
                  href={`/stays?destination=${property.slug}`}
                  className="btn-luxury-dark w-full text-center"
                >
                  Check Dates &amp; Suite Availability
                </Link>
                <Link
                  href="/experiences"
                  className="btn-luxury-outline w-full text-center"
                >
                  Explore Curated Experiences
                </Link>
              </div>
              <p className="text-xs text-[#666666] text-center leading-relaxed">
                Member room arrangements &amp; partner resort portfolios are tailored per inquiry and confirmed in Phase 3.
              </p>
            </div>
          </aside>
        </div>
      </section>

      {/* Complementary Destinations */}
      <section className="bg-[#f8f7f5] py-20 pb-28 border-t border-[#e5e2dc]">
        <div className="max-w-[1440px] mx-auto px-5 sm:px-8 lg:px-12">
          <div className="flex flex-wrap items-end justify-between gap-4 mb-10">
            <div>
              <p className="eyebrow text-[#8e795e] mb-2">Continue Exploring</p>
              <h3 className="font-serif text-3xl font-light text-[#0f0f0f]">
                Complementary {property.scope === "domestic" ? "Domestic" : "International"} Sanctuaries
              </h3>
            </div>
            <Link href={scopeHubHref} className="link-underline text-[#0f0f0f]">
              {scopeLabel} <ArrowRight className="w-3.5 h-3.5" />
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
                  <p className="text-[10px] uppercase tracking-[0.2em] text-[#666666] mb-1">
                    {item.eyebrow}
                  </p>
                  <p className="font-serif text-2xl text-[#0f0f0f]">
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
