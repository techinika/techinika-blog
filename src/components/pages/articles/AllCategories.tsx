"use client";

import React, { useEffect, useState } from "react";
import Link from "next/link";
import Image from "next/image";
import { Clock, BookOpen, Layers, Search, ArrowRight } from "lucide-react";
import Loading from "@/app/loading";
import { generateSlug, googleAdsenseId } from "@/lib/utils";
import { getLatestArticlePerCategory } from "@/supabase/crud/GET/article-extra";
import {
  getCategories,
  getCategoryArticleCounts,
  getTotalArticleCount,
} from "@/supabase/crud/GET/category";
import { Category, JoinedArticle } from "@/types/article";

interface CategoriesPageProps {
  categories?: Category[];
  articleCounts?: Record<string, number>;
  totalCount?: number;
  latestArticles?: JoinedArticle[];
}

export default function CategoriesPage({
  categories: initialCategories,
  articleCounts: initialCounts,
  totalCount: initialTotalCount,
  latestArticles: initialLatestArticles,
}: CategoriesPageProps) {
  const [categories, setCategories] = useState<Category[]>(
    initialCategories || [],
  );
  const [articleCounts, setArticleCounts] = useState<Record<string, number>>(
    initialCounts || {},
  );
  const [totalCount, setTotalCount] = useState<number>(initialTotalCount || 0);
  const [isLoading, setIsLoading] = useState(!initialCategories);
  const [error, setError] = useState("");
  const [latestArticles, setLatestArticles] = useState<JoinedArticle[]>(
    initialLatestArticles || [],
  );

  useEffect(() => {
    if (initialCategories) {
      setCategories(initialCategories);
      setArticleCounts(initialCounts || {});
      setTotalCount(initialTotalCount || 0);
      setLatestArticles(initialLatestArticles || []);
      setIsLoading(false);
      return;
    }

    try {
      (window.adsbygoogle = window.adsbygoogle || []).push({});
    } catch (e) {
      console.error("Adsense push failed:", e);
    }
  }, [
    initialCategories,
    initialCounts,
    initialTotalCount,
    initialLatestArticles,
  ]);

  useEffect(() => {
    if (initialCategories) return;

    const fetchCategories = async () => {
      try {
        const [cats, counts, total, latest] = await Promise.all([
          getCategories(),
          getCategoryArticleCounts(),
          getTotalArticleCount(),
          getLatestArticlePerCategory(),
        ]);

        setLatestArticles(latest ?? []);
        setCategories(cats ?? []);
        setArticleCounts(counts ?? {});
        setTotalCount(total ?? 0);
      } catch (err) {
        console.error("Failed to fetch categories:", err);
        setError("Failed to load categories. Please try again later.");
      } finally {
        setIsLoading(false);
      }
    };
    fetchCategories();
  }, [initialCategories, initialLatestArticles]);

  if (isLoading) return <Loading />;

  if (error) {
    return (
      <div className="min-h-screen flex items-center justify-center bg-slate-50 p-8">
        <div className="bg-white p-8 rounded-2xl shadow-xs border border-slate-200 text-center max-w-md">
          <div className="text-primary mb-4 flex justify-center">
            <Layers size={40} />
          </div>
          <p className="text-slate-900 font-bold text-lg mb-2">{error}</p>
          <button
            onClick={() => window.location.reload()}
            className="text-primary font-semibold hover:underline"
          >
            Try reloading the page
          </button>
        </div>
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-slate-50/60 pb-20">
      <header className="bg-slate-950 text-white py-14 sm:py-18 border-b border-slate-800">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="flex flex-col md:flex-row md:items-end justify-between gap-8">
            <div className="max-w-2xl">
              <div className="inline-flex items-center gap-2 text-blue-300 text-xs font-semibold uppercase tracking-[0.14em] mb-3">
                <Layers size={14} /> Topic Directory
              </div>
              <h1 className="text-3xl sm:text-5xl font-extrabold mb-3 leading-tight tracking-tight">
                Explore Our Knowledge Hub
              </h1>
              <p className="text-slate-300 text-base sm:text-lg leading-relaxed">
                Browse through specialized categories to find deep dives, startup
                stories, and analysis across Rwanda and Africa&apos;s tech scene.
              </p>
            </div>

            <div className="flex items-center gap-6 bg-slate-900 border border-slate-800 rounded-2xl px-6 py-4 w-fit">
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

      <main className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 mt-10">
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
          {categories.map((category) => {
            const categoryLatest = latestArticles.find(
              (art) =>
                art.category?.id === category.id ||
                art.category?.name === category.name,
            );
            const categoryHref = `/categories/${generateSlug(category?.name)}`;

            return (
              <div
                key={category.id}
                className="group bg-white rounded-2xl overflow-hidden border border-slate-200/80 shadow-xs hover:border-slate-300 hover:shadow-md transition-all duration-200 flex flex-col h-full"
              >
                <div className="p-5 border-b border-slate-100 flex items-center justify-between">
                  <div className="flex items-center gap-3.5 min-w-0">
                    <div className="w-10 h-10 rounded-xl bg-blue-50 border border-blue-100 flex items-center justify-center text-primary shrink-0">
                      <BookOpen size={18} />
                    </div>
                    <div className="min-w-0">
                      <h2 className="text-lg font-bold text-slate-950 leading-tight truncate">
                        {category?.name}
                      </h2>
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
                      <div className="flex flex-col gap-3.5">
                        <div className="aspect-16/10 w-full rounded-xl overflow-hidden relative bg-slate-100 border border-slate-200/60">
                          <Image
                            src={
                              categoryLatest?.thumbnail?.url ??
                              categoryLatest.image ??
                              "/techinika.png"
                            }
                            alt={categoryLatest.title}
                            fill
                            referrerPolicy="no-referrer"
                            sizes="(max-width: 768px) 100vw, (max-width: 1200px) 50vw, 33vw"
                            className="object-cover group-hover:scale-105 transition-transform duration-500"
                            loading="lazy"
                          />
                        </div>
                        <div>
                          <span className="text-[11px] font-semibold uppercase tracking-wider text-primary block mb-1">
                            Latest story
                          </span>
                          <h3 className="text-[15px] font-bold text-slate-900 line-clamp-2 leading-snug hover:text-primary mb-2">
                            {categoryLatest.title}
                          </h3>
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
                    <div className="p-8 flex flex-col items-center justify-center text-center grow">
                      <div className="w-12 h-12 rounded-xl bg-slate-50 flex items-center justify-center text-slate-300 mb-3 border border-slate-200">
                        <Search size={20} />
                      </div>
                      <p className="text-sm text-slate-500">
                        No articles recently posted in this category.
                      </p>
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

        <div className="my-16">
          <ins
            className="adsbygoogle block"
            data-ad-client={googleAdsenseId}
            data-ad-slot="your-ad-slot"
            data-ad-format="auto"
            data-full-width-responsive="true"
          ></ins>
        </div>
      </main>
    </div>
  );
}
