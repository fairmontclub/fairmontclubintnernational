import React, { Suspense } from "react";
import type { Metadata } from "next";
import { HotelsDirectoryExperience } from "@/components/destinations/HotelsDirectoryExperience";

export const metadata: Metadata = {
  title: "Domestic Hotels & Resorts — India (102 Hotels · 46 Cities)",
  description:
    "Browse 102 domestic partner hotels and resorts across 46 cities in India with city filters, sorting, pagination, and full hotel detail pages.",
};

export default function DomesticDestinationsPage() {
  return (
    <Suspense fallback={<div className="pt-28 min-h-screen bg-white" />}>
      <HotelsDirectoryExperience scope="domestic" />
    </Suspense>
  );
}
