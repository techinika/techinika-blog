"use client";

import React from "react";
import Link from "next/link";
import { JoinedArticle, TableOfContentsItem } from "@/types/article";
import { BannerAd } from "@/types/banner_ad";
import WhatsAppChannel from "@/components/parts/miscelaneous/WhatsAppChannel";
import { SidebarAds } from "@/components/parts/ads/SidebarAds";
import ArticleShareButtons from "@/components/parts/articles/ArticleShareButtons";

interface ArticleSidebarProps {
  article: JoinedArticle;
  sidebarAds: BannerAd[];
}

export default function ArticleSidebar({
  article,
  sidebarAds,
}: ArticleSidebarProps) {
  return (
    <aside className="md:col-span-1 lg:col-span-3 hidden md:block">
      <div className="sticky top-20 space-y-8">
        {article.table_of_contents &&
          article.table_of_contents.length > 0 && (
            <nav className="space-y-2 text-sm">
              <h4 className="font-bold text-gray-800 mb-2 prose">
                On this page
              </h4>
              <ul className="space-y-1 prose max-w-none!">
                {article.table_of_contents.map(
                  (item: TableOfContentsItem) => (
                    <li key={item.slug}>
                      <Link
                        href={`#${item.slug}`}
                        className={`block hover:text-primary transition-colors ${
                          item.level === 3
                            ? "ml-4 text-gray-600"
                            : "font-semibold text-gray-800"
                        }`}
                      >
                        {item.title}
                      </Link>
                    </li>
                  ),
                )}
              </ul>
            </nav>
          )}
        <ArticleShareButtons title={article.title} />
        <WhatsAppChannel />
        <SidebarAds ads={sidebarAds} />
      </div>
    </aside>
  );
}
