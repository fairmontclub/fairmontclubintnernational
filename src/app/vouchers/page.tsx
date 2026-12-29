import React from "react";
import type { Metadata } from "next";
import { VouchersExperience } from "@/components/vouchers/VouchersExperience";

export const metadata: Metadata = {
  title: "Vouchers — Lookup & Redemption | Fairmont Club International",
  description:
    "Verify issued Fairmont Club International vouchers using your 10-digit mobile number or voucher code, or submit a voucher redemption request for Members and Non-Members.",
};

export default function VouchersPage() {
  return <VouchersExperience />;
}
