import React from "react";
import { Layers, Zap } from "lucide-react";
import Link from "next/link";
import { Category, JoinedArticle } from "@/types/article";
import { CategoryNavStrip } from "@/components/parts/articles/CategoryNavStrip";
import { ArticleCard } from "@/components/parts/articles/ArticleCard";
import { UrlPagination } from "@/components/parts/miscelaneous/UrlPagination";

interface OneCategoryProps {
  categorySlug: string;
  categoryName: string;
  categoryDescription: string;
  articles: JoinedArticle[];
  totalCategoryArticles: number;
  currentPage: number;
  totalPages: number;
  categories: Category[];
  articleCounts: Record<string, number>;
  totalCount: number;
}

export default function OneCategory({
  categorySlug,
  categoryName,
  categoryDescription,
  articles,
  totalCategoryArticles,
  currentPage,
  totalPages,
  categories,
  articleCounts,
  totalCount,
}: OneCategoryProps) {
  return (
    <div className="min-h-screen bg-slate-50/60 pb-20">
      <header className="bg-slate-950 text-white py-12 sm:py-16">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="flex flex-col md:flex-row md:items-end justify-between gap-8">
            <div className="max-w-2xl">
              <div className="inline-flex items-center gap-2 text-blue-300 text-xs font-semibold uppercase tracking-[0.14em] mb-3">
                <Layers size={14} /> Topic Collection
              </div>
              <h1 className="text-3xl sm:text-5xl font-extrabold mb-3 leading-tight tracking-tight">
                {categoryName} <span className="text-blue-400">Insights</span>
              </h1>
              <p className="text-slate-300 text-base sm:text-lg leading-relaxed">
                {categoryDescription ||
                  `Curated reporting, guides, and stories focused on ${categoryName}.`}
              </p>
            </div>

            <div className="flex items-center gap-6 bg-slate-900 border border-slate-800 rounded-2xl px-6 py-4 w-fit shrink-0">
              <div>
                <p className="text-2xl sm:text-3xl font-extrabold tabular-nums">
                  {totalCategoryArticles}
                </p>
                <p className="text-xs font-semibold text-slate-400 uppercase tracking-wider">
                  {totalCategoryArticles === 1 ? "Article" : "Articles"}
                </p>
              </div>
              <div className="w-px h-10 bg-slate-800" />
              <div>
                <p className="text-2xl sm:text-3xl font-extrabold tabular-nums">
                  {categories.length}
                </p>
                <p className="text-xs font-semibold text-slate-400 uppercase tracking-wider">
                  Categories
                </p>
              </div>
            </div>
          </div>
        </div>
      </header>

      <main className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 mt-8">
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-8 items-start">
          <div className="lg:col-span-3">
            <CategoryNavStrip
              categories={categories}
              articleCounts={articleCounts}
              totalCount={totalCount}
              activeSlug={categorySlug}
            />
          </div>

          <div className="lg:col-span-9">
            {articles.length > 0 ? (
              <section>
                <div className="flex flex-wrap items-center justify-between gap-4 mb-6">
                  <div>
                    <h2 className="text-2xl sm:text-3xl font-extrabold text-slate-950 tracking-tight">
                      Posts in {categoryName}
                    </h2>
                    <p className="text-sm text-slate-600 mt-1">
                      Page {currentPage} of {totalPages} · {totalCategoryArticles}{" "}
                      {totalCategoryArticles === 1 ? "article" : "articles"}
                    </p>
                  </div>
                </div>

                <div className="grid grid-cols-1 sm:grid-cols-2 xl:grid-cols-3 gap-6">
                  {articles.map((article) => (
                    <ArticleCard
                      key={article.id || article.slug}
                      article={article}
                    />
                  ))}
                </div>

                <UrlPagination
                  basePath={`/categories/${categorySlug}`}
                  currentPage={currentPage}
                  totalPages={totalPages}
                />
              </section>
            ) : (
              <div className="bg-white rounded-2xl p-12 sm:p-16 text-center border border-slate-200">
                <div className="w-16 h-16 bg-slate-100 rounded-2xl flex items-center justify-center mx-auto mb-5">
                  <Zap size={30} className="text-slate-400" />
                </div>
                <h2 className="text-2xl font-bold text-slate-900 mb-2">
                  The collection is growing
                </h2>
                <p className="text-slate-600 max-w-md mx-auto">
                  We haven&apos;t published any articles in{" "}
                  <strong>{categoryName}</strong> yet. Switch to another
                  category in the sidebar or explore all stories.
                </p>
                <Link
                  href="/categories/all"
                  className="mt-7 inline-flex items-center justify-center bg-primary hover:bg-blue-700 text-white rounded-xl px-6 py-3 font-semibold transition-colors"
                >
                  Browse All Categories
                </Link>
              </div>
            )}
          </div>
        </div>
      </main>
    </div>
  );
}
