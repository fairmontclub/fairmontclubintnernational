import React from "react";
import type { Metadata } from "next";
import Link from "next/link";
import Image from "next/image";
import { notFound } from "next/navigation";
import { ArrowLeft } from "lucide-react";
import { JOURNAL_ARTICLES } from "@/data/editorial";

export async function generateStaticParams() {
  return JOURNAL_ARTICLES.map((a) => ({ slug: a.slug }));
}

export async function generateMetadata({
  params,
}: {
  params: Promise<{ slug: string }>;
}): Promise<Metadata> {
  const { slug } = await params;
  const article = JOURNAL_ARTICLES.find((a) => a.slug === slug);
  if (!article) return { title: "Article Not Found" };
  return { title: article.title, description: article.excerpt };
}

export default async function JournalArticlePage({
  params,
}: {
  params: Promise<{ slug: string }>;
}) {
  const { slug } = await params;
  const article = JOURNAL_ARTICLES.find((a) => a.slug === slug);

  if (!article) {
    notFound();
  }

  return (
    <article className="pt-28 lg:pt-36 pb-24 bg-white">
      <div className="max-w-4xl mx-auto px-5 sm:px-8">
        <Link
          href="/journal"
          className="inline-flex items-center gap-2 text-[11px] uppercase tracking-[0.2em] text-[#6b6b6b] hover:text-[#1a1a1a] mb-8"
        >
          <ArrowLeft className="w-3.5 h-3.5" /> Back to Journal
        </Link>

        <div className="flex items-center gap-3 text-[10px] uppercase tracking-[0.22em] text-[#9a8468] mb-4">
          <span>{article.category}</span>
          <span className="text-[#6b6b6b]">·</span>
          <span className="text-[#6b6b6b]">{article.date}</span>
          <span className="text-[#6b6b6b]">·</span>
          <span className="text-[#6b6b6b]">{article.readTime}</span>
        </div>

        <h1 className="font-serif text-4xl sm:text-5xl font-light text-[#1a1a1a] leading-[1.12] mb-5">
          {article.title}
        </h1>
        <p className="text-sm text-[#6b6b6b] mb-10">By {article.author}</p>

        <div className="relative aspect-[16/10] w-full bg-[#f4f2ef] overflow-hidden mb-12">
          <Image
            src={article.image}
            alt={article.title}
            fill
            priority
            sizes="(max-width: 896px) 100vw, 896px"
            className="object-cover"
          />
        </div>

        <div className="space-y-6 text-base sm:text-lg text-[#333333] leading-relaxed font-light">
          <p className="font-serif text-2xl text-[#1a1a1a] leading-snug">
            {article.excerpt}
          </p>
          {article.body.map((paragraph, index) => (
            <p key={index}>{paragraph}</p>
          ))}
        </div>
      </div>
    </article>
  );
}
