import type { Metadata } from "next";
import { MembershipExperience } from "@/components/membership/MembershipExperience";

export const metadata: Metadata = {
  title: "Holiday Membership Plans | Fairmont Club International",
  description:
    "Explore Fairmont Club International holiday membership plans across T1 Standard and T2 Double Deluxe Suite categories for India and international destinations.",
};

export default function MembershipPage() {
  return <MembershipExperience />;
}
