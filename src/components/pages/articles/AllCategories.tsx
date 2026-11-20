import React from "react";
import Link from "next/link";
import Image from "next/image";
import { Clock, BookOpen, Layers, ArrowRight } from "lucide-react";
import { generateSlug } from "@/lib/utils";
import { Category, JoinedArticle } from "@/types/article";
import { CategoryNavStrip } from "@/components/parts/articles/CategoryNavStrip";
import { ArticleCard } from "@/components/parts/articles/ArticleCard";
import { UrlPagination } from "@/components/parts/miscelaneous/UrlPagination";

interface CategoriesPageProps {
  categories?: Category[];
  articleCounts?: Record<string, number>;
  totalCount?: number;
  latestArticles?: JoinedArticle[];
  articles?: JoinedArticle[];
  currentPage?: number;
  totalPages?: number;
}

export default function CategoriesPage({
  categories = [],
  articleCounts = {},
  totalCount = 0,
  latestArticles = [],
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
          <div className="lg:col-span-3">
            <CategoryNavStrip
              categories={categories}
              articleCounts={articleCounts}
              totalCount={totalCount}
              activeSlug="all"
            />
          </div>

          <div className="lg:col-span-9 space-y-12">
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

            {categories.length > 0 && (
              <section>
                <div className="mb-6">
                  <h2 className="text-2xl sm:text-3xl font-extrabold text-slate-950 tracking-tight">
                    Browse by Topic
                  </h2>
                  <p className="text-sm text-slate-600 mt-1">
                    Latest spotlight from each subject area.
                  </p>
                </div>

                <div className="grid grid-cols-1 sm:grid-cols-2 gap-6">
                  {categories.map((category) => {
                    const categoryLatest = latestArticles.find(
                      (art) =>
                        art.category?.id === category.id ||
                        art.category?.name === category.name,
                    );
                    const categoryHref = `/categories/${generateSlug(category.name)}`;

                    return (
                      <div
                        key={category.id}
                        className="group bg-white rounded-2xl overflow-hidden border border-slate-200/80 shadow-xs hover:border-slate-300 hover:shadow-md transition-all duration-200 flex flex-col h-full"
                      >
                        <div className="p-5 border-b border-slate-100 flex items-center justify-between gap-3">
                          <div className="flex items-center gap-3.5 min-w-0">
                            <div className="w-10 h-10 rounded-xl bg-blue-50 border border-blue-100 flex items-center justify-center text-primary shrink-0">
                              <BookOpen size={18} />
                            </div>
                            <div className="min-w-0">
                              <h3 className="text-lg font-bold text-slate-950 leading-tight truncate">
                                <Link
                                  href={categoryHref}
                                  className="hover:text-primary transition-colors"
                                >
                                  {category.name}
                                </Link>
                              </h3>
                              <p className="text-xs font-medium text-slate-500 mt-0.5 tabular-nums">
                                {articleCounts[category.id]
                                  ? `${articleCounts[category.id]} articles`
                                  : "Topic collection"}
                              </p>
                            </div>
                          </div>
                          <Link
                            href={categoryHref}
                            aria-label={`Browse ${category.name}`}
                            className="p-2 rounded-lg text-slate-400 hover:bg-blue-50 hover:text-primary transition-colors shrink-0"
                          >
                            <ArrowRight size={17} />
                          </Link>
                        </div>

                        <div className="grow flex flex-col">
                          {categoryLatest ? (
                            <Link
                              href={`/${categoryLatest.slug || generateSlug(categoryLatest.title)}`}
                              className="p-5 block hover:bg-slate-50/70 transition-colors grow"
                            >
                              <div className="flex items-start gap-4">
                                <div className="w-24 h-20 rounded-xl overflow-hidden relative bg-slate-100 border border-slate-200/60 shrink-0">
                                  <Image
                                    src={
                                      categoryLatest?.thumbnail?.url ??
                                      categoryLatest.image ??
                                      "/techinika.png"
                                    }
                                    alt={categoryLatest.title}
                                    fill
                                    referrerPolicy="no-referrer"
                                    sizes="96px"
                                    className="object-cover group-hover:scale-105 transition-transform duration-500"
                                  />
                                </div>
                                <div className="min-w-0">
                                  <span className="text-[11px] font-semibold uppercase tracking-wider text-primary block mb-1">
                                    Latest in {category.name}
                                  </span>
                                  <h4 className="text-sm font-bold text-slate-900 line-clamp-2 leading-snug hover:text-primary mb-1.5">
                                    {categoryLatest.title}
                                  </h4>
                                  <div className="flex items-center gap-1.5 text-xs text-slate-500 font-medium">
                                    <Clock size={12} />
                                    <span>
                                      {new Date(
                                        categoryLatest.published_at ??
                                          categoryLatest.created_at,
                                      ).toLocaleDateString("en-US", {
                                        month: "short",
                                        day: "numeric",
                                        year: "numeric",
                                      })}
                                    </span>
                                  </div>
                                </div>
                              </div>
                            </Link>
                          ) : (
                            <div className="p-6 text-sm text-slate-500 grow flex items-center">
                              Explore all posts in {category.name}.
                            </div>
                          )}

                          <div className="px-5 pb-5 pt-0 mt-auto">
                            <Link
                              href={categoryHref}
                              className="w-full py-2.5 rounded-xl border border-slate-200 text-sm font-semibold text-slate-700 flex items-center justify-center gap-1.5 hover:bg-slate-950 hover:text-white hover:border-slate-950 transition-colors"
                            >
                              View {category.name} <ArrowRight size={14} />
                            </Link>
                          </div>
                        </div>
                      </div>
                    );
                  })}
                </div>
              </section>
            )}
          </div>
        </div>
      </main>
    </div>
  );
}
