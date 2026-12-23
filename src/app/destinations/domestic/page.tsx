
import React, { Suspense } from "react";
import type { Metadata } from "next";
import { HotelsDirectoryExperience } from "@/components/destinations/HotelsDirectoryExperience";
import { DOMESTIC_CITY_COUNT, DOMESTIC_HOTEL_COUNT } from "@/data/destinationsCatalog";

export const metadata: Metadata = {
  title: `Domestic Hotels & Resorts — India (${DOMESTIC_HOTEL_COUNT} Hotels · ${DOMESTIC_CITY_COUNT} Cities)`,
  description:
    `Browse ${DOMESTIC_HOTEL_COUNT} domestic partner hotels and resorts across ${DOMESTIC_CITY_COUNT} cities in India with city filters, sorting, pagination, and full hotel detail pages.`,
};

export default function DomesticDestinationsPage() {
  return (
    <Suspense fallback={<div className="pt-28 min-h-screen bg-white" />}>
      <HotelsDirectoryExperience scope="domestic" />
    </Suspense>
  );
}
