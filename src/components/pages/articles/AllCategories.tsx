import React from "react";
import { Layers } from "lucide-react";
import { Category, JoinedArticle } from "@/types/article";
import { CategoryNavStrip } from "@/components/parts/articles/CategoryNavStrip";
import { ArticleCard } from "@/components/parts/articles/ArticleCard";
import { UrlPagination } from "@/components/parts/miscelaneous/UrlPagination";

interface CategoriesPageProps {
  categories?: Category[];
  articleCounts?: Record<string, number>;
  totalCount?: number;
  articles?: JoinedArticle[];
  currentPage?: number;
  totalPages?: number;
}

export default function CategoriesPage({
  categories = [],
  articleCounts = {},
  totalCount = 0,
  articles = [],
  currentPage = 1,
  totalPages = 1,
}: CategoriesPageProps) {
  return (
    <div className="min-h-screen bg-slate-50/60 pb-20">
      <header className="bg-slate-950 text-white py-12 sm:py-16">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="flex flex-col md:flex-row md:items-end justify-between gap-8">
            <div className="max-w-2xl">
              <div className="inline-flex items-center gap-2 text-blue-300 text-xs font-semibold uppercase tracking-[0.14em] mb-3">
                <Layers size={14} /> Topic Directory
              </div>
              <h1 className="text-3xl sm:text-5xl font-extrabold mb-3 leading-tight tracking-tight">
                Explore All Categories &amp; Stories
              </h1>
              <p className="text-slate-300 text-base sm:text-lg leading-relaxed">
                Pick a category from the sidebar or browse our latest coverage
                across technology, startups, AI, and engineering.
              </p>
            </div>

            <div className="flex items-center gap-6 bg-slate-900 border border-slate-800 rounded-2xl px-6 py-4 w-fit shrink-0">
              <div>
                <p className="text-2xl sm:text-3xl font-extrabold tabular-nums">
                  {categories.length}
                </p>
                <p className="text-xs font-semibold text-slate-400 uppercase tracking-wider">
                  Categories
                </p>
              </div>
              <div className="w-px h-10 bg-slate-800" />
              <div>
                <p className="text-2xl sm:text-3xl font-extrabold tabular-nums">
                  {totalCount}+
                </p>
                <p className="text-xs font-semibold text-slate-400 uppercase tracking-wider">
                  Articles
                </p>
              </div>
            </div>
          </div>
        </div>
      </header>

      <main className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 mt-8">
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-8 items-start">
          <CategoryNavStrip
            categories={categories}
            articleCounts={articleCounts}
            totalCount={totalCount}
            activeSlug="all"
            className="lg:col-span-3"
          />

          <div className="lg:col-span-9">
            <section>
              <div className="flex flex-wrap items-center justify-between gap-4 mb-6">
                <div>
                  <h2 className="text-2xl sm:text-3xl font-extrabold text-slate-950 tracking-tight">
                    Latest Stories Across All Topics
                  </h2>
                  <p className="text-sm text-slate-600 mt-1">
                    Page {currentPage} of {totalPages}
                  </p>
                </div>
              </div>

              {articles.length > 0 ? (
                <>
                  <div className="grid grid-cols-1 sm:grid-cols-2 xl:grid-cols-3 gap-6">
                    {articles.map((article) => (
                      <ArticleCard
                        key={article.id || article.slug}
                        article={article}
                      />
                    ))}
                  </div>
                  <UrlPagination
                    basePath="/categories/all"
                    currentPage={currentPage}
                    totalPages={totalPages}
                  />
                </>
              ) : (
                <div className="bg-white rounded-2xl p-10 text-center border border-slate-200 text-slate-600">
                  No published articles available yet.
                </div>
              )}
            </section>
          </div>
        </div>
      </main>
    </div>
  );
}
