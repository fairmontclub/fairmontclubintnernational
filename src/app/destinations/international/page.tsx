import React, { Suspense } from "react";
import type { Metadata } from "next";
import { HotelsDirectoryExperience } from "@/components/destinations/HotelsDirectoryExperience";

export const metadata: Metadata = {
  title: "International Hotels & Resorts — 77 Hotels · 27 Countries",
  description:
    "Browse 77 international partner hotels and resorts across 27 countries and 6 continents with continent & country filters and complete detail pages.",
};

export default function InternationalDestinationsPage() {
  return (
    <Suspense fallback={<div className="pt-28 min-h-screen bg-white" />}>
      <HotelsDirectoryExperience scope="international" />
    </Suspense>
  );
}
