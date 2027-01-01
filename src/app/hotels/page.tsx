import React, { Suspense } from "react";
import type { Metadata } from "next";
import { HotelsDirectoryExperience } from "@/components/destinations/HotelsDirectoryExperience";
import {
  DOMESTIC_CITY_COUNT,
  INTL_COUNTRY_COUNT,
  TOTAL_CATALOG_COUNT,
} from "@/data/destinationsCatalog";

export const metadata: Metadata = {
  title: `Hotels & Resorts (${TOTAL_CATALOG_COUNT}+ Stays Worldwide)`,
  description: `Browse ${TOTAL_CATALOG_COUNT} partner hotels and resorts across ${DOMESTIC_CITY_COUNT} Indian cities and ${INTL_COUNTRY_COUNT} international destinations.`,
};

export default function HotelsPage() {
  return (
    <Suspense fallback={<div className="pt-28 min-h-screen bg-white" />}>
      <HotelsDirectoryExperience scope="all" />
    </Suspense>
  );
}
