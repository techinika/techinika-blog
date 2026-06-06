import React from "react";
import {
  Lightbulb,
  Calendar,
  ExternalLink,
  TrendingUp,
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
  return (
    <div className="min-h-screen bg-slate-50 font-sans text-slate-900 selection:bg-blue-100">
      <main className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-10">
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-12">
          <article className="lg:col-span-8 bg-white rounded-3xl p-8 md:p-12 shadow-sm border border-slate-100">
            <div className="flex items-center gap-3 mb-6">
              <span className="bg-amber-100 text-amber-700 px-3 py-1 rounded-full text-xs font-bold uppercase tracking-wider flex items-center gap-1">
                <Lightbulb size={12} /> DID YOU KNOW?
              </span>
              <span className="text-slate-400 text-sm flex items-center gap-1">
                <Calendar size={14} />{" "}
                {new Date(currentFact?.created_at ?? "").toLocaleDateString()}
              </span>
            </div>

            <h1 className="text-3xl md:text-5xl font-black leading-tight mb-8 text-slate-900">
              {currentFact?.title}
            </h1>

            <div
              className="prose prose-slate prose-lg max-w-none"
              dangerouslySetInnerHTML={{ __html: sanitizeHtml(currentFact?.content ?? "") }}
            ></div>

            <div className="mt-12 p-6 bg-blue-50 rounded-2xl border border-blue-100 italic text-primary">
              <span className="font-bold block not-italic mb-1 text-primary uppercase text-xs tracking-widest">
                Summary
              </span>
              "{currentFact?.summary}"
            </div>

            {currentFact?.link && (
              <Link
                href={currentFact?.link}
                target="_blank"
                className="mt-8 inline-flex items-center gap-2 text-primary font-bold hover:text-primary/80 group"
              >
                Explore official source
                <ExternalLink
                  size={18}
                  className="group-hover:translate-x-1 transition-transform"
                />
              </Link>
            )}
          </article>

          <aside className="lg:col-span-4 space-y-8">
            <div className="bg-white rounded-3xl p-6 shadow-sm border border-slate-100">
              <h3 className="text-lg font-black mb-6 flex items-center gap-2">
                <TrendingUp size={20} className="text-primary" />
                More Facts to Discover
              </h3>
              <div className="space-y-6">
                {relatedFacts.map((fact) => (
                  <Link
                    href={`/did-you-know/${fact?.slug}`}
                    key={fact.slug}
                    className="group cursor-pointer"
                  >
                    <h4 className="font-bold text-slate-900 group-hover:text-primary/80 transition-colors mb-1">
                      {fact.title}
                    </h4>
                    <p className="text-sm text-slate-500 line-clamp-2">
                      {fact.summary}
                    </p>
                    <div className="mt-2 w-0 group-hover:w-full h-0.5 bg-primary transition-all duration-300"></div>
                  </Link>
                ))}
              </div>
              <Link href="/did-you-know">
                <button className="w-full mt-8 py-3 bg-primary text-white rounded-xl font-bold text-sm hover:bg-primary/80 transition-colors">
                  View All Facts
                </button>
              </Link>
            </div>
            <SidebarAds ads={sidebarAds} />

            <DidYouKnowSubscribe />

            <WhatsAppChannel />
          </aside>
        </div>

        <LatestArticlesSection latestArticles={latestArticles} limit={3} />
      </main>
    </div>
  );
}
