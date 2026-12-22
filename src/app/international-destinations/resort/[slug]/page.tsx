import React from "react";
import type { Metadata } from "next";
import { notFound } from "next/navigation";
import {
  getConnectedCityCount,
  getHotelBySlug,
  getInternationalHotels,
  getNearbyHotels,
} from "@/data/destinationsCatalog";
import { SITE_BRAND } from "@/data/siteConfig";
import { HotelDetailExperience } from "@/components/destinations/HotelDetailExperience";

export async function generateStaticParams() {
  return getInternationalHotels().map((h) => ({ slug: h.slug }));
}

export async function generateMetadata({
  params,
}: {
  params: Promise<{ slug: string }>;
}): Promise<Metadata> {
  const { slug } = await params;
  const hotel = getHotelBySlug("international", slug);
  if (!hotel) return { title: "Hotel Not Found" };
  return {
    title: `${hotel.name} — ${hotel.location}`,
    description: hotel.excerpt || `${hotel.name} located in ${hotel.location}`,
    openGraph: {
      title: `${hotel.name} | ${SITE_BRAND.fullName}`,
      description: hotel.excerpt || hotel.location,
      images: [{ url: hotel.primaryImage, alt: hotel.name }],
    },
  };
}

export default async function InternationalHotelDetailPage({
  params,
}: {
  params: Promise<{ slug: string }>;
}) {
  const { slug } = await params;
  const hotel = getHotelBySlug("international", slug);
  if (!hotel) {
    notFound();
  }

  const nearbyHotels = getNearbyHotels(hotel, 4);
  const connectedCount = getConnectedCityCount(hotel);

  const jsonLd = {
    "@context": "https://schema.org",
    "@type": "Hotel",
    name: hotel.name,
    description: hotel.excerpt || hotel.aboutParagraphs[0],
    address: {
      "@type": "PostalAddress",
      streetAddress: hotel.address,
      addressLocality: hotel.city,
      addressCountry: hotel.country,
    },
  };

  return (
    <>
      <script
        type="application/ld+json"
        dangerouslySetInnerHTML={{ __html: JSON.stringify(jsonLd) }}
      />
      <HotelDetailExperience
        hotel={hotel}
        nearbyHotels={nearbyHotels}
        connectedCount={connectedCount}
      />
    </>
  );
}
