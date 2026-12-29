import React from "react";
import type { Metadata } from "next";
import { PayNowExperience } from "@/components/pay-now/PayNowExperience";

export const metadata: Metadata = {
  title: "Pay Now — Official Payment & Settlement Desk | Fairmont Club International",
  description:
    "Submit remittance advice or request a secure official payment link for Fairmont Club International memberships, Annual Subscription Fees, and holiday bookings.",
};

export default function PayNowPage() {
  return <PayNowExperience />;
}
