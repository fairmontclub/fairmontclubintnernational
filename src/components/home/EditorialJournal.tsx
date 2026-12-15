import React from "react";
import Link from "next/link";
import Image from "next/image";
import { ArrowRight } from "lucide-react";
import { JOURNAL_ARTICLES } from "@/data/editorial";

export function EditorialJournal() {
  const [lead, ...dispatches] = JOURNAL_ARTICLES;

  return (
    <section
      aria-labelledby="journal-heading"
      className="bg-[#f8f7f5] py-24 lg:py-32"
    >
      <div className="max-w-[1440px] mx-auto px-5 sm:px-8 lg:px-12">
        <div className="flex flex-col sm:flex-row sm:items-end justify-between gap-6 pb-10 border-b border-[#e5e2dc]">
          <div>
            <p className="eyebrow text-[#8e795e] mb-3">
              The Fairmont Club Journal &amp; Privileges
            </p>
            <h2
              id="journal-heading"
              className="display-serif-upper text-[2.1rem] sm:text-[2.9rem] lg:text-[3.3rem] text-[#0f0f0f]"
            >
              Stories of Craft, Place &amp; Culture
            </h2>
          </div>
          <div className="flex items-center gap-6">
            <Link href="/offers" className="link-underline text-[#0f0f0f]">
              Seasonal Offers
            </Link>
            <Link href="/journal" className="link-underline text-[#0f0f0f]">
              Read the Journal <ArrowRight className="w-3.5 h-3.5" />
            </Link>
          </div>
        </div>

        <div className="grid grid-cols-1 lg:grid-cols-12 gap-10 lg:gap-12 pt-12">
          {/* Lead Feature Story */}
          {lead && (
            <article className="lg:col-span-7 group flex flex-col">
              <Link
                href={`/journal/${lead.slug}`}
                className="relative aspect-[16/10] w-full overflow-hidden bg-[#d8d4cd] mb-6 block"
              >
                <Image
                  src={lead.image}
                  alt={lead.title}
                  fill
                  sizes="(max-width: 1024px) 100vw, 56vw"
                  className="object-cover transition-transform duration-700 ease-out group-hover:scale-[1.03]"
                />
              </Link>
              <div className="flex items-center gap-4 text-[10px] uppercase tracking-[0.2em] text-[#6b6b6b] mb-3">
                <span className="text-[#9a8468]">{lead.category}</span>
                <span>·</span>
                <span>{lead.date}</span>
                <span>·</span>
                <span>{lead.readTime}</span>
              </div>
              <h3 className="font-serif text-3xl sm:text-4xl font-light text-[#1a1a1a] leading-[1.16] mb-3">
                <Link
                  href={`/journal/${lead.slug}`}
                  className="hover:text-[#9a8468] transition-colors"
                >
                  {lead.title}
                </Link>
              </h3>
              <p className="text-sm sm:text-base text-[#555555] leading-relaxed max-w-2xl mb-5">
                {lead.excerpt}
              </p>
              <div>
                <Link
                  href={`/journal/${lead.slug}`}
                  className="link-underline text-[#1a1a1a]"
                >
                  Read Feature <ArrowRight className="w-3.5 h-3.5" />
                </Link>
              </div>
            </article>
          )}

          {/* Stacked Dispatches */}
          <div className="lg:col-span-5 flex flex-col divide-y divide-[#d8d4cd] border-t lg:border-t-0 border-[#d8d4cd]">
            {dispatches.map((article) => (
              <article
                key={article.slug}
                className="group py-6 first:pt-6 lg:first:pt-0 last:pb-0 grid grid-cols-12 gap-5 items-center"
              >
                <Link
                  href={`/journal/${article.slug}`}
                  className="col-span-4 relative aspect-[4/3] overflow-hidden bg-[#d8d4cd] block"
                >
                  <Image
                    src={article.image}
                    alt={article.title}
                    fill
                    sizes="180px"
                    className="object-cover transition-transform duration-700 group-hover:scale-105"
                  />
                </Link>
                <div className="col-span-8">
                  <p className="text-[10px] uppercase tracking-[0.2em] text-[#9a8468] mb-1.5">
                    {article.category}
                  </p>
                  <h4 className="font-serif text-xl font-light text-[#1a1a1a] leading-snug mb-2">
                    <Link
                      href={`/journal/${article.slug}`}
                      className="hover:text-[#9a8468] transition-colors"
                    >
                      {article.title}
                    </Link>
                  </h4>
                  <p className="text-xs text-[#6b6b6b]">
                    {article.date} · {article.readTime}
                  </p>
                </div>
              </article>
            ))}
          </div>
        </div>
      </div>
    </section>
  );
}
