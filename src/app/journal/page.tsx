import React from "react";
import type { Metadata } from "next";
import Link from "next/link";
import Image from "next/image";
import { ArrowRight } from "lucide-react";
import { JOURNAL_ARTICLES } from "@/data/editorial";

export const metadata: Metadata = {
  title: "The Fairmont Club Journal",
  description:
    "Editorial dispatches on architectural craft, regional gastronomy, thermal wellness, and conservation.",
};

export default function JournalPage() {
  return (
    <div className="pt-28 lg:pt-36 bg-[#f4f2ef]">
      <div className="max-w-[1440px] mx-auto px-5 sm:px-8 lg:px-12 pb-16 border-b border-[#d8d4cd]">
        <p className="eyebrow text-[#9a8468] mb-4">The Fairmont Club Journal</p>
        <h1 className="font-serif text-4xl sm:text-5xl lg:text-6xl font-light text-[#1a1a1a] max-w-3xl leading-[1.1] mb-5">
          Dispatches on Architecture, Craft &amp; Place
        </h1>
        <p className="text-base text-[#4a4a4a] max-w-2xl leading-relaxed">
          Long-form essays and seasonal field notes from the architects, chefs, botanists, and curators shaping our sanctuaries.
        </p>
      </div>

      <div className="max-w-[1440px] mx-auto px-5 sm:px-8 lg:px-12 py-20 grid grid-cols-1 md:grid-cols-2 gap-12">
        {JOURNAL_ARTICLES.map((article) => (
          <article key={article.slug} className="group bg-white border border-[#e5e2dc] flex flex-col">
            <Link
              href={`/journal/${article.slug}`}
              className="relative aspect-[16/10] overflow-hidden bg-[#d8d4cd] block"
            >
              <Image
                src={article.image}
                alt={article.title}
                fill
                sizes="(max-width: 768px) 100vw, 48vw"
                className="object-cover transition-transform duration-700 group-hover:scale-[1.03]"
              />
            </Link>
            <div className="p-8 flex flex-col flex-1">
              <div className="flex items-center gap-3 text-[10px] uppercase tracking-[0.2em] text-[#6b6b6b] mb-3">
                <span className="text-[#9a8468]">{article.category}</span>
                <span>·</span>
                <span>{article.readTime}</span>
              </div>
              <h2 className="font-serif text-2xl sm:text-3xl font-light text-[#1a1a1a] mb-3">
                <Link
                  href={`/journal/${article.slug}`}
                  className="hover:text-[#9a8468] transition-colors"
                >
                  {article.title}
                </Link>
              </h2>
              <p className="text-sm text-[#555555] leading-relaxed mb-6 flex-1">
                {article.excerpt}
              </p>
              <Link
                href={`/journal/${article.slug}`}
                className="link-underline text-[#1a1a1a] self-start"
              >
                Read Essay <ArrowRight className="w-3.5 h-3.5" />
              </Link>
            </div>
          </article>
        ))}
      </div>
    </div>
  );
}
