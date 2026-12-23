import React from "react";
import { HeroSection } from "@/components/home/HeroSection";
import { BentoShowcase } from "@/components/home/BentoShowcase";
import { CommitmentSection } from "@/components/home/CommitmentSection";
import { AboutSection } from "@/components/home/AboutSection";
import { MembershipBannerSection } from "@/components/home/MembershipBannerSection";
import { ExploreWorldSection } from "@/components/home/ExploreWorldSection";
import { PartnerArrangementsSection } from "@/components/home/PartnerArrangementsSection";
import { NewOpeningsSection } from "@/components/home/NewOpeningsSection";
import { ExperiencesCarousel } from "@/components/home/ExperiencesCarousel";
import { ConciergeBanner } from "@/components/home/ConciergeBanner";

export default function HomePage() {
  return (
    <>
      <HeroSection />
      <BentoShowcase />
      <CommitmentSection />
      <AboutSection />
      <MembershipBannerSection />
      <ExploreWorldSection />
      <NewOpeningsSection />
      <ExperiencesCarousel />
      <PartnerArrangementsSection />
      <ConciergeBanner />
    </>
  );
}
