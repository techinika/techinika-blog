"use client";

import React, { useEffect, useState } from "react";
import Link from "next/link";
import Image from "next/image";
import {
  ChevronRight,
  Clock,
  BookOpen,
  Layers,
  Search,
  ArrowRight,
} from "lucide-react";
import Loading from "@/app/loading";
import { generateSlug, googleAdsenseId } from "@/lib/utils";
import { getLatestArticlePerCategory } from "@/supabase/crud/GET/article";
import { getCategories, getCategoryArticleCounts, getTotalArticleCount } from "@/supabase/crud/GET/category";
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
  const [categories, setCategories] = useState<Category[]>(initialCategories || []);
  const [articleCounts, setArticleCounts] = useState<Record<string, number>>(initialCounts || {});
  const [totalCount, setTotalCount] = useState<number>(initialTotalCount || 0);
  const [isLoading, setIsLoading] = useState(!initialCategories);
  const [error, setError] = useState("");
  const [latestArticles, setLatestArticles] = useState<JoinedArticle[]>(initialLatestArticles || []);

  useEffect(() => {
    if (initialCategories) {
      setCategories(initialCategories);
      setArticleCounts(initialCounts || {});
      setTotalCount(initialTotalCount || 0);
      setLatestArticles(initialLatestArticles || []);
      setIsLoading(false);
      return;
    }

    const script = document.createElement("script");
    script.src = `https://pagead2.googlesyndication.com/pagead/js/adsbygoogle.js?client=${googleAdsenseId}`;
    script.async = true;
    script.crossOrigin = "anonymous";
    document.body.appendChild(script);

    script.onload = () => {
      try {
        (window.adsbygoogle = window.adsbygoogle || []).push({});
      } catch (e) {
        console.error("Adsense push failed:", e);
      }
    };
  }, []);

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
      <div className="min-h-screen flex items-center justify-center bg-gray-50 p-8">
        <div className="bg-white p-8 rounded-2xl shadow-sm border border-gray-100 text-center max-w-md">
          <div className="text-primary mb-4 flex justify-center">
            <Layers size={48} />
          </div>
          <p className="text-gray-900 font-bold text-lg mb-2">{error}</p>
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
    <div className="min-h-screen bg-gray-50/50 pb-20">
      <header className="bg-primary/90 text-white pt-20 pb-10 shadow-2xl rounded-b-[3rem] relative overflow-hidden">
        <div className="absolute top-0 right-0 -mt-20 -mr-20 w-96 h-96 bg-white/10 rounded-full blur-3xl"></div>
        <div className="absolute bottom-0 left-0 -mb-20 -ml-20 w-72 h-72 bg-blue-500/20 rounded-full blur-3xl"></div>

        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 relative z-10">
          <div className="flex flex-col md:flex-row md:items-end justify-between gap-6">
            <div className="max-w-2xl">
              <div className="inline-flex items-center gap-2 px-3 py-1 rounded-full bg-white/10 backdrop-blur-md border border-white/20 text-blue-100 text-xs font-bold uppercase tracking-widest mb-4">
                <Layers size={14} /> Topic Directory
              </div>
              <h1 className="text-4xl md:text-6xl font-black mb-4 leading-tight tracking-tight">
                Explore Our <span className="text-blue-200">Knowledge Hub</span>
              </h1>
              <p className="text-blue-100 text-lg md:text-xl font-medium opacity-90">
                Browse through specialized categories to find the deep dives and
                latest insights that matter most to you.
              </p>
            </div>

            <div className="hidden lg:block">
              <div className="bg-white/10 backdrop-blur-md rounded-2xl p-6 border border-white/20 flex items-center gap-6">
                <div className="text-center">
                  <p className="text-3xl font-black">{categories.length}</p>
                  <p className="text-xs font-bold text-blue-200 uppercase tracking-tighter">
                    Categories
                  </p>
                </div>
                <div className="w-px h-10 bg-white/20"></div>
                <div className="text-center">
                  <p className="text-3xl font-black">
                    {totalCount}+
                  </p>
                  <p className="text-xs font-bold text-blue-200 uppercase tracking-tighter">
                    Live Articles
                  </p>
                </div>
              </div>
            </div>
          </div>
        </div>
      </header>

      <main className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 mt-8">
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-8">
          {categories.map((category) => {
            const categoryLatest = latestArticles.find(
              (art: any) =>
                art.category_id === category.id ||
                art.category?.name === category.name,
            );

            return (
              <div
                key={category.id}
                className="group bg-white rounded-3xl overflow-hidden border border-gray-100 shadow-sm hover:shadow-xl hover:border-blue-100 transition-all duration-300 flex flex-col h-full"
              >
                <div className="p-6 border-b border-gray-50 flex items-center justify-between bg-white group-hover:bg-blue-50/30 transition-colors">
                  <div className="flex items-center gap-4">
                    <div className="w-12 h-12 rounded-2xl bg-blue-50 flex items-center justify-center text-primary group-hover:bg-primary group-hover:text-white transition-all duration-300">
                      <BookOpen size={24} />
                    </div>
                    <div>
                      <div className="flex items-center gap-2">
                        <h2 className="text-xl font-bold text-gray-900 leading-tight">
                          {category?.name}
                        </h2>
                        {articleCounts[category.id] && (
                          <span className="text-xs font-bold text-gray-500 bg-gray-100 px-2 py-0.5 rounded-full">
                            {articleCounts[category.id]} articles
                          </span>
                        )}
                      </div>
                      <p className="text-[10px] font-bold text-blue-500 uppercase tracking-widest">
                        Browse Collection
                      </p>
                    </div>
                  </div>
                  <Link
                    href={`/categories/${generateSlug(category?.name)}`}
                    className="p-2 rounded-full bg-gray-50 text-gray-400 group-hover:bg-primary group-hover:text-white transition-all"
                  >
                    <ArrowRight size={18} />
                  </Link>
                </div>

                {/* Latest Article in Category Preview */}
                <div className="flex-grow flex flex-col">
                  {categoryLatest ? (
                    <Link
                      href={`/${categoryLatest.slug || generateSlug(categoryLatest.title)}`}
                      className="p-6 block hover:bg-gray-50 transition-colors flex-grow"
                    >
                      <div className="flex flex-col gap-4">
                        <div className="aspect-video w-full rounded-2xl overflow-hidden relative shadow-inner">
                          <Image
                            src={categoryLatest?.thumbnail?.url ?? categoryLatest.image ?? "/image.png"}
                            alt={categoryLatest.title}
                            fill
                            sizes="(max-width: 768px) 100vw, (max-width: 1200px) 50vw, 33vw"
                            className="object-cover group-hover:scale-105 transition-transform duration-700"
                            loading="lazy"
                          />
                          <div className="absolute top-3 left-3 px-2 py-1 bg-black/50 backdrop-blur-md rounded text-[9px] font-bold text-white uppercase tracking-tighter">
                            Latest Post
                          </div>
                        </div>
                        <div>
                          <h3 className="text-sm font-bold text-gray-800 line-clamp-2 leading-snug group-hover:text-primary mb-2">
                            {categoryLatest.title}
                          </h3>
                          <div className="flex items-center gap-3 text-xs text-gray-500 font-medium">
                            <span className="flex items-center gap-1">
                              <Clock size={12} />{" "}
                              {new Date(
                                categoryLatest.published_at ?? categoryLatest.created_at,
                              ).toLocaleDateString()}
                            </span>
                          </div>
                        </div>
                      </div>
                    </Link>
                  ) : (
                    <div className="p-10 flex flex-col items-center justify-center text-center flex-grow">
                      <div className="w-16 h-16 rounded-full bg-gray-50 flex items-center justify-center text-gray-300 mb-3 border border-dashed border-gray-200">
                        <Search size={24} />
                      </div>
                      <p className="text-sm font-medium text-gray-400 italic">
                        No articles recently posted in this category.
                      </p>
                    </div>
                  )}

                  {/* Footer Link */}
                  <div className="px-6 pb-6 pt-0 mt-auto">
                    <Link
                      href={`/categories/${generateSlug(category?.name)}`}
                      className="w-full py-3 rounded-xl border border-gray-100 text-sm font-bold text-gray-700 flex items-center justify-center gap-2 hover:bg-gray-900 hover:text-white hover:border-gray-900 transition-all"
                    >
                      View Category <ChevronRight size={14} />
                    </Link>
                  </div>
                </div>
              </div>
            );
          })}
        </div>

        <div className="my-20">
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
