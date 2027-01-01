import React from "react";
import type { Metadata } from "next";
import { ExperiencesShowcase } from "@/components/experiences/ExperiencesShowcase";

export const metadata: Metadata = {
  title: "Experiences — Candlelight Dinners, Parties & Destination Weddings",
  description:
    "Explore bespoke candlelight dinners, private yacht parties, royal destination weddings, marriage celebrations, and thermal wellness retreats with Fairmont Club International.",
};

export default function ExperiencesPage() {
  return <ExperiencesShowcase />;
}
