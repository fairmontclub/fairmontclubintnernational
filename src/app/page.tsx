import React from "react";
import { HeroSection } from "@/components/home/HeroSection";
import { BentoShowcase } from "@/components/home/BentoShowcase";
import { CommitmentSection } from "@/components/home/CommitmentSection";
import { AboutSection } from "@/components/home/AboutSection";
import { MembershipBannerSection } from "@/components/home/MembershipBannerSection";
import { DestinationExplorer } from "@/components/home/DestinationExplorer";
import { NewOpeningsSection } from "@/components/home/NewOpeningsSection";
import { ResidencesSection } from "@/components/home/ResidencesSection";
import { ExperiencesCarousel } from "@/components/home/ExperiencesCarousel";
import { EditorialJournal } from "@/components/home/EditorialJournal";
import { ConciergeBanner } from "@/components/home/ConciergeBanner";

export default function HomePage() {
  return (
    <>
      <HeroSection />
      <BentoShowcase />
      <CommitmentSection />
      <AboutSection />
      <MembershipBannerSection />
      <DestinationExplorer />
      <NewOpeningsSection />
      <ResidencesSection />
      <ExperiencesCarousel />
      <EditorialJournal />
      <ConciergeBanner />
    </>
  );
}
