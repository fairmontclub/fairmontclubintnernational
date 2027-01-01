import type { Metadata } from "next";
import "@fontsource/cormorant-garamond/300.css";
import "@fontsource/cormorant-garamond/400.css";
import "@fontsource/cormorant-garamond/500.css";
import "@fontsource/cormorant-garamond/600.css";
import "@fontsource/cormorant-garamond/400-italic.css";
import "@fontsource/inter/300.css";
import "@fontsource/inter/400.css";
import "@fontsource/inter/500.css";
import "@fontsource/inter/600.css";
import "./globals.css";
import { Header } from "@/components/Header";
import { Footer } from "@/components/Footer";
import { SITE_BRAND } from "@/data/siteConfig";

const SITE_URL = (
  process.env.NEXT_PUBLIC_SITE_URL || "https://fairmontclub.com"
).replace(/\/+$/, "");

export const metadata: Metadata = {
  metadataBase: new URL(SITE_URL),
  title: {
    default: `${SITE_BRAND.fullName} | Luxury Holidays, Resorts & Ocean Cruises`,
    template: `%s | ${SITE_BRAND.fullName}`,
  },
  description:
    "Fairmont Club International (A Unit of Accor Club and Fivestar Alliance Private Limited) offers luxury resorts across India & 120+ countries, wildlife safaris, ocean cruises, candlelight celebrations, and curated holiday memberships.",
  alternates: {
    canonical: "/",
  },
  robots: {
    index: true,
    follow: true,
    googleBot: {
      index: true,
      follow: true,
      "max-snippet": -1,
      "max-image-preview": "large",
      "max-video-preview": -1,
    },
  },
  icons: {
    icon: [
      { url: "/icon.png", type: "image/png", sizes: "512x512" },
    ],
    apple: [{ url: "/icon.png", sizes: "512x512", type: "image/png" }],
    shortcut: ["/icon.png"],
  },
  openGraph: {
    title: `${SITE_BRAND.fullName} | Luxury Holidays, Resorts & Ocean Cruises`,
    description:
      "Explore 446+ luxury partner hotels across India and 120+ countries, curated wildlife safaris, ocean cruises, and bespoke holiday privileges.",
    url: SITE_URL,
    siteName: SITE_BRAND.fullName,
    type: "website",
    images: [
      {
        url: "/images/fairmont-logo-dark.png",
        width: 1612,
        height: 385,
        alt: SITE_BRAND.fullName,
      },
    ],
  },
  twitter: {
    card: "summary_large_image",
    title: `${SITE_BRAND.fullName} | Luxury Holidays, Resorts & Ocean Cruises`,
    description:
      "Luxury partner hotels, wildlife safaris, ocean cruises, and curated holiday memberships.",
    images: ["/images/fairmont-logo-dark.png"],
  },
};

export default function RootLayout({
  children,
}: Readonly<{
  children: React.ReactNode;
}>) {
  const organizationJsonLd = {
    "@context": "https://schema.org",
    "@type": "Organization",
    name: SITE_BRAND.fullName,
    alternateName: "Fairmont Club",
    url: SITE_URL,
    logo: `${SITE_URL}/images/fairmont-logo-dark.png`,
    image: `${SITE_URL}/images/fairmont-logo-dark.png`,
    email: "info@fairmontclub.com",
    telephone: SITE_BRAND.conciergePhone,
    address: {
      "@type": "PostalAddress",
      streetAddress:
        "LG01, Lower Ground Floor, Triangles Business Park, Plot No. D-233, Sector-63",
      addressLocality: "Noida",
      addressRegion: "UP",
      postalCode: "201301",
      addressCountry: "IN",
    },
  };

  return (
    <html lang="en">
      <head>
        <link rel="preconnect" href="https://images.unsplash.com" crossOrigin="anonymous" />
        <link rel="dns-prefetch" href="https://images.unsplash.com" />
        <script
          type="application/ld+json"
          dangerouslySetInnerHTML={{
            __html: JSON.stringify(organizationJsonLd),
          }}
        />
      </head>
      <body className="min-h-screen flex flex-col bg-white text-[#1a1a1a] antialiased">
        <Header />
        <main className="flex-1">{children}</main>
        <Footer />
      </body>
    </html>
  );
}
