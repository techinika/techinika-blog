"use client";

import React from "react";
import { JoinedArticle } from "@/types/article";
import WhatsAppChannel from "@/components/parts/miscelaneous/WhatsAppChannel";
import ArticleShareButtons from "@/components/parts/articles/ArticleShareButtons";
import { ArticleToc } from "@/components/parts/articles/ArticleToc";

interface ArticleSidebarProps {
  article: JoinedArticle;
}

export default function ArticleSidebar({ article }: ArticleSidebarProps) {
  return (
    <div className="sticky top-20 space-y-5 pb-8">
      <ArticleToc entries={article.table_of_contents ?? []} />
      <ArticleShareButtons title={article.title} />
      <WhatsAppChannel />
    </div>
  );
}
