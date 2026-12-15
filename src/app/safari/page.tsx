import React from "react";
import type { Metadata } from "next";
import { readFile } from "node:fs/promises";
import path from "node:path";
import "@fontsource/marcellus/400.css";
import "@fontsource/jost/300.css";
import "@fontsource/jost/400.css";
import "@fontsource/jost/500.css";
import "@fontsource/jost/600.css";
import "@fontsource/jost/700.css";
import { SafariExperience } from "@/components/safari/SafariExperience";
import type { SafariDataset } from "@/components/safari/types";

export const metadata: Metadata = {
  title: "Wildlife Safari Holidays in India & Africa",
  description:
    "Wildlife safaris by Fairmont Club International: tiger reserves in India and Masai Mara, Serengeti & Okavango in Africa with handpicked jungle lodges.",
  openGraph: {
    title: "Wildlife Safari Holidays in India & Africa | Fairmont Club International",
    description:
      "Tiger trails in India, the Great Migration in Africa, and handpicked jungle lodges with expert naturalists.",
    images: ["/safari/images/animals/safari1.webp"],
  },
};

async function getSafariDataset(): Promise<SafariDataset> {
  const filePath = path.join(process.cwd(), "public/safari/data/data.json");
  const raw = await readFile(filePath, "utf-8");
  return JSON.parse(raw) as SafariDataset;
}

export default async function SafariPage() {
  const data = await getSafariDataset();
  return <SafariExperience initialData={data} />;
}
