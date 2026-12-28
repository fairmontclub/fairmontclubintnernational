import React, { Suspense } from "react";
import type { Metadata } from "next";
import { HotelsDirectoryExperience } from "@/components/destinations/HotelsDirectoryExperience";

import { INTL_COUNTRY_COUNT } from "@/data/destinationsCatalog";

export const metadata: Metadata = {
  title: `International Hotels & Resorts — ${INTL_COUNTRY_COUNT} Countries`,
  description:
    `Browse international partner hotels and resorts across ${INTL_COUNTRY_COUNT} countries and 6 continents with continent & country filters and complete detail pages.`,
};

export default function InternationalDestinationsPage() {
  return (
    <Suspense fallback={<div className="pt-28 min-h-screen bg-white" />}>
      <HotelsDirectoryExperience scope="international" />
    </Suspense>
  );
}
