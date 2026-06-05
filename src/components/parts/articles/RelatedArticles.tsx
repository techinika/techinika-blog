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
    <section className="mt-12 py-8 border-t">
      <h2 className="text-2xl font-bold mb-6">Similar Articles</h2>
      <div className="grid md:grid-cols-2 lg:grid-cols-3 gap-6">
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
