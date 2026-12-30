import React from "react";
import type { Metadata } from "next";
import { ActivitiesExperience } from "@/components/activities/ActivitiesExperience";

export const metadata: Metadata = {
  title: "Adventures & Activities | Fairmont Club International",
  description:
    "Explore and book holiday adventures, water sports, mountain treks, desert dune safaris, and resort leisure experiences with Fairmont Club International.",
};

export default function ActivitiesPage() {
  return <ActivitiesExperience />;
}
