import React from "react";
import type { Metadata } from "next";
import { ActivitiesExperience } from "@/components/activities/ActivitiesExperience";

export const metadata: Metadata = {
  title: "Adventures & Activities — Skydiving, Rafting & Watersports",
  description:
    "Explore and book tandem skydiving, white-water river rafting, scuba diving, bungee jumping, paragliding, and desert safaris with Fairmont Club International.",
};

export default function ActivitiesPage() {
  return <ActivitiesExperience />;
}
