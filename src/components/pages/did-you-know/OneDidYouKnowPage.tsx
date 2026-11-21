import React from "react";
import {
  Lightbulb,
  Calendar,
  ExternalLink,
  TrendingUp,
  ArrowLeft,
  ArrowRight,
} from "lucide-react";
import Link from "next/link";
import { DidYouKnow } from "@/types/article";
import { RelatedDidYouKnow } from "@/supabase/crud/GET/did-you-know";
import { sanitizeHtml } from "@/lib/sanitize";
import { BannerAd } from "@/types/banner_ad";
import WhatsAppChannel from "@/components/parts/miscelaneous/WhatsAppChannel";
import { SidebarAds } from "@/components/parts/ads/SidebarAds";
import LatestArticlesSection from "@/components/parts/articles/LatestArticlesSection";
import DidYouKnowSubscribe from "@/components/parts/subscription/DidYouKnowSubscribe";
import { normalizeHttpUrl, safeFormatDate } from "@/lib/utils";

export default function SingleFactPage({
  currentFact,
  relatedFacts,
  latestArticles,
  sidebarAds,
}: {
  currentFact: DidYouKnow | null;
  relatedFacts: RelatedDidYouKnow[];
  latestArticles: any[];
  sidebarAds: BannerAd[];
}) {
  if (!currentFact) {
    return (
      <div className="min-h-screen bg-slate-50/60 py-20 px-4 flex items-center justify-center">
        <div className="bg-white rounded-2xl p-8 border border-slate-200/80 text-center max-w-md">
          <Lightbulb className="w-10 h-10 text-amber-500 mx-auto mb-3" />
          <h1 className="text-2xl font-bold text-slate-950 mb-2">
            Fact not found
          </h1>
          <p className="text-sm text-slate-600 mb-6">
            This tech trivia entry could not be found or is no longer available.
          </p>
          <Link
            href="/did-you-know"
            className="inline-flex items-center gap-2 px-5 py-2.5 rounded-xl bg-primary text-white text-sm font-semibold hover:bg-blue-700 transition-colors"
          >
            Browse All Facts <ArrowRight size={15} />
          </Link>
        </div>
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-slate-50/60 pb-20">
      <main className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8 sm:py-10 space-y-14">
        <div>
          <Link
            href="/did-you-know"
            className="inline-flex items-center gap-2 text-xs font-semibold uppercase tracking-[0.14em] text-slate-600 hover:text-primary mb-6 transition-colors group"
          >
            <ArrowLeft
              size={14}
              className="group-hover:-translate-x-1 transition-transform"
            />
            All Facts
          </Link>

          <div className="grid grid-cols-1 lg:grid-cols-12 gap-8 lg:gap-10 items-start">
            <article className="lg:col-span-8 bg-white rounded-2xl p-6 sm:p-10 shadow-xs border border-slate-200/80">
              <div className="flex flex-wrap items-center gap-3 mb-5 text-xs">
                <span className="inline-flex items-center gap-1.5 font-bold uppercase tracking-wider text-amber-700">
                  <Lightbulb size={14} /> Did You Know?
                </span>
                <span className="text-slate-300">·</span>
                <span className="text-slate-500 font-medium inline-flex items-center gap-1.5">
                  <Calendar size={13} />
                  {safeFormatDate(currentFact.created_at, {
                    month: "short",
                    day: "numeric",
                    year: "numeric",
                  })}
                </span>
              </div>

              <h1 className="text-3xl sm:text-4xl lg:text-5xl font-extrabold leading-tight mb-8 text-slate-950 tracking-tight">
                {currentFact.title}
              </h1>

              <div
                className="prose prose-slate prose-lg max-w-none w-full article-prose"
                dangerouslySetInnerHTML={{
                  __html: sanitizeHtml(currentFact.content ?? ""),
                }}
              />

              {currentFact.summary && (
                <div className="mt-10 p-6 bg-blue-50/70 rounded-2xl border border-blue-100 text-slate-800">
                  <span className="font-bold block mb-1.5 text-primary uppercase text-xs tracking-wider">
                    Key Takeaway
                  </span>
                  <p className="text-base leading-relaxed italic">
                    &ldquo;{currentFact.summary}&rdquo;
                  </p>
                </div>
              )}

              {normalizeHttpUrl(currentFact.link) && (
                <div className="mt-7">
                  <a
                    href={normalizeHttpUrl(currentFact.link)!}
                    target="_blank"
                    rel="noopener noreferrer"
                    className="inline-flex items-center gap-2 text-sm text-primary font-semibold hover:underline group"
                  >
                    Explore official source
                    <ExternalLink
                      size={15}
                      className="group-hover:translate-x-0.5 transition-transform"
                    />
                  </a>
                </div>
              )}
            </article>

            <aside className="lg:col-span-4 space-y-6">
              <div className="bg-white rounded-2xl p-6 shadow-xs border border-slate-200/80">
                <h2 className="text-lg font-extrabold mb-5 flex items-center gap-2 text-slate-950">
                  <TrendingUp size={18} className="text-primary" />
                  More Facts to Discover
                </h2>
                <div className="space-y-5">
                  {relatedFacts.map((fact) => (
                    <Link
                      href={`/did-you-know/${fact?.slug}`}
                      key={fact.slug}
                      className="block group"
                    >
                      <h3 className="font-bold text-slate-900 group-hover:text-primary transition-colors mb-1 leading-snug">
                        {fact.title}
                      </h3>
                      <p className="text-sm text-slate-600 line-clamp-2">
                        {fact.summary}
                      </p>
                    </Link>
                  ))}
                </div>
                <Link
                  href="/did-you-know"
                  className="w-full mt-6 py-3 bg-primary text-white rounded-xl font-semibold text-sm hover:bg-blue-700 transition-colors flex items-center justify-center gap-1.5"
                >
                  View All Facts <ArrowRight size={15} />
                </Link>
              </div>

              <SidebarAds ads={sidebarAds} />
              <DidYouKnowSubscribe />
              <WhatsAppChannel />
            </aside>
          </div>
        </div>

        <LatestArticlesSection latestArticles={latestArticles} limit={3} />
      </main>
    </div>
  );
}
