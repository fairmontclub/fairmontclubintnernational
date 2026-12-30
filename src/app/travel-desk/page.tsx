import React from "react";
import type { Metadata } from "next";
import { TravelDeskExperience } from "@/components/travel-desk/TravelDeskExperience";

export const metadata: Metadata = {
  title: "Travel Desk — Flights, Packages, Transfers & Visa Concierge",
  description:
    "Fairmont Club International Travel Desk — book flights, airport transfers, custom domestic and international holiday packages, cruises, and visa support.",
};

export default function TravelDeskPage() {
  return <TravelDeskExperience />;
}
