import type { MetadataRoute } from "next";

const PUBLIC_ROUTES = [
  "",
  "/hotels",
  "/destinations",
  "/india",
  "/international",
  "/safari",
  "/voyages",
  "/experiences",
  "/activities",
  "/membership",
  "/about",
  "/residences",
  "/travel-desk",
  "/vouchers",
  "/pay-now",
  "/stays",
];

export default function sitemap(): MetadataRoute.Sitemap {
  const baseUrl = (
    process.env.NEXT_PUBLIC_SITE_URL || "https://fairmontclub.com"
  ).replace(/\/+$/, "");
  const now = new Date();

  return PUBLIC_ROUTES.map((route) => ({
    url: `${baseUrl}${route}`,
    lastModified: now,
    changeFrequency: route === "" ? "daily" : "weekly",
    priority: route === "" ? 1.0 : 0.8,
  }));
}
