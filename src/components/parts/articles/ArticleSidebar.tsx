"use client";

import React from "react";
import { MessageSquare, ArrowDown } from "lucide-react";
import { JoinedArticle, TableOfContentsItem } from "@/types/article";
import { BannerAd } from "@/types/banner_ad";
import WhatsAppChannel from "@/components/parts/miscelaneous/WhatsAppChannel";
import { SidebarAds } from "@/components/parts/ads/SidebarAds";
import ArticleShareButtons from "@/components/parts/articles/ArticleShareButtons";

interface ArticleSidebarProps {
  article: JoinedArticle;
  sidebarAds: BannerAd[];
  commentCount?: number;
}

export default function ArticleSidebar({
  article,
  sidebarAds,
  commentCount = 0,
}: ArticleSidebarProps) {
  return (
    <aside className="lg:col-span-4">
      <div className="lg:sticky lg:top-24 space-y-6">
        {article.table_of_contents &&
          article.table_of_contents.length > 0 && (
            <nav
              aria-label="Table of contents"
              className="bg-slate-50/80 p-5 rounded-2xl border border-slate-200/80"
            >
              <h4 className="text-xs font-semibold uppercase tracking-[0.14em] text-slate-500 mb-3">
                On this page
              </h4>
              <ul className="space-y-2 text-sm">
                {article.table_of_contents.map(
                  (item: TableOfContentsItem) => (
                    <li key={item.slug}>
                      <a
                        href={`#${item.slug}`}
                        className={`block leading-snug hover:text-primary transition-colors ${
                          item.level === 3
                            ? "pl-3.5 text-slate-500 text-[13px] border-l border-slate-200"
                            : "font-semibold text-slate-800"
                        }`}
                      >
                        {item.title}
                      </a>
                    </li>
                  ),
                )}
              </ul>
            </nav>
          )}

        <a
          href="#discussion"
          className="group flex items-center justify-between gap-3 p-4 rounded-2xl bg-blue-50/70 border border-blue-200/80 hover:border-primary/50 hover:bg-blue-50 transition-colors"
        >
          <div className="flex items-center gap-3 min-w-0">
            <div className="w-9 h-9 rounded-xl bg-white border border-blue-100 text-primary flex items-center justify-center shrink-0">
              <MessageSquare className="w-4 h-4" />
            </div>
            <div className="min-w-0">
              <p className="text-sm font-bold text-slate-900">
                Join the Discussion
              </p>
              <p className="text-xs text-slate-600 tabular-nums">
                {commentCount}{" "}
                {commentCount === 1 ? "reader comment" : "reader comments"}
              </p>
            </div>
          </div>
          <ArrowDown className="w-4 h-4 text-primary shrink-0 group-hover:translate-y-0.5 transition-transform" />
        </a>

        <ArticleShareButtons title={article.title} />
        <WhatsAppChannel />
        <SidebarAds ads={sidebarAds} />
      </div>
    </aside>
  );
}
