"use client";

import React, { useRef, useState } from "react";
import Link from "next/link";
import Image from "next/image";
import { ArrowLeft, ArrowRight } from "lucide-react";

interface ShowcaseSlide {
  title: string;
  image: string;
  href: string;
  cta: string;
}

interface TabCollection {
  id: "suites" | "residences" | "voyages";
  tabLabel: string;
  heading: string;
  description: string;
  primaryLink: { label: string; href: string };
  secondaryLink: { label: string; href: string };
  slides: ShowcaseSlide[];
}

const COLLECTIONS: TabCollection[] = [
  {
    id: "suites",
    tabLabel: "Hotels & Suites",
    heading: "Retreat To Exceptional Suites",
    description:
      "Floor-to-ceiling openings, cantilevered sea terraces, and residential proportions distinguish every suite across our global sanctuaries—with seamless connecting configurations for families and private gatherings.",
    primaryLink: { label: "Explore Suites", href: "/destinations" },
    secondaryLink: { label: "Explore Membership", href: "/membership" },
    slides: [
      {
        title: "Ravello Cliffside Sea Suite",
        image: "/images/dest-amalfi.jpg",
        href: "/destinations/amalfi-ravello",
        cta: "View Sanctuary",
      },
      {
        title: "Place Vendôme Salon Suite",
        image: "/images/dest-paris.jpg",
        href: "/destinations/paris-vendome",
        cta: "View Sanctuary",
      },
      {
        title: "Higashiyama Hinoki Pavilion",
        image: "/images/dest-kyoto.jpg",
        href: "/destinations/kyoto-higashiyama",
        cta: "View Sanctuary",
      },
      {
        title: "Noonu Overwater Pool Villa",
        image: "/images/dest-maldives.jpg",
        href: "/destinations/maldives-noonu",
        cta: "View Sanctuary",
      },
    ],
  },
  {
    id: "residences",
    tabLabel: "Private Residences",
    heading: "Estates In Quiet Solitude",
    description:
      "Multi-bedroom Mediterranean cliffside villas and alpine chalets served by dedicated house managers, private chefs, and round-the-clock estate stewardship.",
    primaryLink: { label: "Explore Residences", href: "/residences" },
    secondaryLink: { label: "Inquire For Dates", href: "/stays" },
    slides: [
      {
        title: "Big Sur Cliffside Estate",
        image: "/images/residence-villa.jpg",
        href: "/destinations/big-sur-headlands",
        cta: "View Residence",
      },
      {
        title: "St. Moritz Timber Chalet",
        image: "/images/dest-stmoritz.jpg",
        href: "/destinations/st-moritz-suvretta",
        cta: "View Residence",
      },
      {
        title: "Marrakech Private Riad",
        image: "/images/dest-marrakech.jpg",
        href: "/destinations/marrakech-palmeraie",
        cta: "View Residence",
      },
    ],
  },
  {
    id: "voyages",
    tabLabel: "Private Voyages",
    heading: "Horizons By Air & Sea",
    description:
      "Connect continents aboard our forty-eight-seat bespoke long-range jet or sail secluded Aegean bays aboard ninety-five all-suite vessels built for coastal access.",
    primaryLink: { label: "Explore Voyages", href: "/voyages" },
    secondaryLink: { label: "View 2027 Calendar", href: "/stays" },
    slides: [
      {
        title: "Fairmont Club Private Jet Salon",
        image: "/images/voyage-jet.jpg",
        href: "/voyages#private-jet",
        cta: "View Private Air",
      },
      {
        title: "Fairmont Club Cruise Marina",
        image: "/images/voyage-yacht.jpg",
        href: "/voyages#yachts",
        cta: "View Cruises",
      },
      {
        title: "Serengeti Dawn Flight",
        image: "/images/dest-serengeti.jpg",
        href: "/destinations/serengeti-plains",
        cta: "View Expedition",
      },
    ],
  },
];

export function ResidencesSection() {
  const [activeTab, setActiveTab] = useState<TabCollection["id"]>("suites");
  const railRef = useRef<HTMLDivElement>(null);

  const current = COLLECTIONS.find((c) => c.id === activeTab) || COLLECTIONS[0];

  const scrollRail = (dir: "prev" | "next") => {
    if (!railRef.current) return;
    const step = Math.min(railRef.current.clientWidth * 0.7, 460);
    railRef.current.scrollBy({
      left: dir === "next" ? step : -step,
      behavior: "smooth",
    });
  };

  return (
    <section
      aria-labelledby="suites-tabbed-heading"
      className="bg-white py-24 lg:py-32"
    >
      <div className="max-w-[1440px] mx-auto px-5 sm:px-8 lg:px-12">
        {/* Clean Architectural Tab Strip */}
        <div
          role="tablist"
          aria-label="Collection categories"
          className="flex items-center gap-8 sm:gap-12 border-b border-[#e5e2dc] mb-14 overflow-x-auto no-scrollbar"
        >
          {COLLECTIONS.map((col) => {
            const active = col.id === activeTab;
            return (
              <button
                key={col.id}
                type="button"
                role="tab"
                aria-selected={active}
                onClick={() => {
                  setActiveTab(col.id);
                  railRef.current?.scrollTo({ left: 0, behavior: "smooth" });
                }}
                className={`text-[10px] sm:text-[11px] uppercase tracking-[0.22em] pb-4 -mb-[1px] border-b-2 transition-colors whitespace-nowrap cursor-pointer ${
                  active
                    ? "border-[#0f0f0f] text-[#0f0f0f] font-medium"
                    : "border-transparent text-[#8a8a8a] hover:text-[#0f0f0f]"
                }`}
              >
                {col.tabLabel}
              </button>
            );
          })}
        </div>

        {/* Asymmetric 12-Column Split */}
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-12 items-start">
          {/* Left Narrative & Controls */}
          <div className="lg:col-span-4 flex flex-col justify-between lg:min-h-[460px]">
            <div>
              <h2
                id="suites-tabbed-heading"
                className="display-serif-upper text-[2.2rem] sm:text-[2.8rem] lg:text-[3.2rem] text-[#0f0f0f] mb-6"
              >
                {current.heading}
              </h2>
              <p className="text-sm text-[#444444] leading-relaxed mb-8">
                {current.description}
              </p>

              <div className="flex flex-col items-start gap-4 mb-10">
                <Link
                  href={current.primaryLink.href}
                  className="link-underline text-[#0f0f0f]"
                >
                  {current.primaryLink.label}
                </Link>
                <Link
                  href={current.secondaryLink.href}
                  className="link-underline text-[#0f0f0f]"
                >
                  {current.secondaryLink.label}
                </Link>
              </div>
            </div>

            <div className="flex items-center gap-3">
              <button
                type="button"
                onClick={() => scrollRail("prev")}
                aria-label="Previous accommodation"
                className="w-10 h-10 rounded-full border border-[#c9c5bd] flex items-center justify-center text-[#0f0f0f] hover:border-[#0f0f0f] transition-colors cursor-pointer"
              >
                <ArrowLeft className="w-4 h-4 stroke-[1.35]" />
              </button>
              <button
                type="button"
                onClick={() => scrollRail("next")}
                aria-label="Next accommodation"
                className="w-10 h-10 rounded-full border border-[#0f0f0f] flex items-center justify-center text-[#0f0f0f] hover:bg-[#0f0f0f] hover:text-white transition-colors cursor-pointer"
              >
                <ArrowRight className="w-4 h-4 stroke-[1.35]" />
              </button>
            </div>
          </div>

          {/* Right Edge-Bleeding Visual Carousel */}
          <div className="lg:col-span-8">
            <div
              ref={railRef}
              className="flex gap-6 overflow-x-auto no-scrollbar snap-x snap-mandatory"
            >
              {current.slides.map((slide) => (
                <Link
                  key={slide.title}
                  href={slide.href}
                  className="group relative shrink-0 w-[82vw] sm:w-[47%] aspect-[4/4.6] overflow-hidden bg-[#141414] snap-start block"
                >
                  <Image
                    src={slide.image}
                    alt={slide.title}
                    fill
                    sizes="(max-width: 640px) 82vw, (max-width: 1024px) 47vw, 32vw"
                    className="object-cover transition-transform duration-1000 ease-out group-hover:scale-[1.05]"
                  />
                  <div className="absolute inset-0 bg-gradient-to-t from-black/75 via-black/15 to-transparent" />
                  <div className="absolute bottom-7 left-7 right-7 text-white">
                    <h3 className="font-serif text-2xl font-normal mb-3 transition-transform duration-500 group-hover:-translate-y-0.5">
                      {slide.title}
                    </h3>
                    <span className="inline-block text-[10px] font-medium uppercase tracking-[0.22em] border-b border-white pb-1">
                      {slide.cta}
                    </span>
                  </div>
                </Link>
              ))}
            </div>
          </div>
        </div>
      </div>
    </section>
  );
}
