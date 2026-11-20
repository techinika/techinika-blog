import React from "react";
import { JoinedArticle } from "@/types/article";
import { ArticleCard } from "@/components/parts/articles/ArticleCard";

interface RelatedArticlesProps {
  relatedArticles: JoinedArticle[];
}

export default function RelatedArticles({
  relatedArticles,
}: RelatedArticlesProps) {
  if (!relatedArticles || relatedArticles.length === 0) return null;

  return (
    <section className="mt-14 pt-10 border-t border-slate-200">
      <div className="mb-7">
        <p className="text-xs font-semibold uppercase tracking-[0.14em] text-primary mb-1">
          Keep Reading
        </p>
        <h2 className="text-2xl sm:text-3xl font-extrabold text-slate-950 tracking-tight">
          Related Stories
        </h2>
      </div>
      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
        {relatedArticles.slice(0, 3).map((relatedArticle) => (
          <ArticleCard
            key={relatedArticle.slug}
            article={relatedArticle}
          />
        ))}
      </div>
    </section>
  );
}
