"use client";

import React, { useState, useEffect } from "react";
import {
  ArrowLeft,
  TrendingUp,
  Clock,
  Calendar,
  User,
  Zap,
  Eye,
} from "lucide-react";
import Link from "next/link";
import { JoinedArticle } from "@/types/article";
import { getCategoryPage } from "@/supabase/crud/GET/category";
import Loading from "@/app/loading";
import { AuthorList } from "@/lib/AuthorFormatter";

export default function OneCategory({
  category_slug,
}: {
  category_slug: string;
}) {
  const [isLoading, setIsLoading] = useState(false);
  const [categoryName, setCategoryName] = useState("");
  const [categoryDescription, setCategoryDescription] = useState("");
  const [topArticles, setTopArticles] = useState<any[]>([]);
  const [latestArticles, setLatestArticles] = useState<any[]>([]);

  useEffect(() => {
    if (!category_slug) return;

    const fetchData = async () => {
      setIsLoading(true);

      try {
        console.log("Fetching category:", category_slug);
        const result = await getCategoryPage(category_slug);
        console.log("Category result:", result);

        if (!result) {
          console.log("No result returned");
          return;
        }

        setCategoryName(result.category?.name || "");
        setCategoryDescription(result.category?.description || "");

        setTopArticles(result.top_articles || []);
        setLatestArticles(result.latest_articles || []);
      } catch (error) {
        console.error("Failed to fetch category page:", error);
      } finally {
        setIsLoading(false);
      }
    };

    fetchData();
  }, [category_slug]);

  if (isLoading) {
    return <Loading />;
  }

  return (
    <div className="min-h-screen bg-gray-50/50 pb-20 font-sans">
      <header className="bg-primary/90 text-white pt-20 pb-16 shadow-2xl rounded-b-[3rem] relative overflow-hidden">
        <div className="absolute top-0 right-0 -mt-20 -mr-20 w-96 h-96 bg-white/10 rounded-full blur-3xl"></div>
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 relative z-10">
          <Link
            href="/categories/all"
            className="inline-flex items-center gap-2 text-blue-200 hover:text-white mb-8 transition-colors group bg-transparent border-none cursor-pointer"
          >
            <ArrowLeft
              size={18}
              className="group-hover:-translate-x-1 transition-transform"
            />
            <span className="font-bold text-sm uppercase tracking-widest">
              Back to Categories
            </span>
          </Link>

          <h1 className="text-4xl md:text-6xl font-black mb-4 leading-tight">
            {categoryName} <span className="text-blue-300">Insights</span>
          </h1>
          <p className="text-blue-100 text-lg md:text-xl font-medium opacity-90 max-w-2xl">
            {categoryDescription}
          </p>
        </div>
      </header>

      <main className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 mt-10">
        <div className="space-y-20">
          {topArticles.length > 0 && (
            <section>
              <div className="flex items-center justify-between mb-8">
                <div className="flex items-center gap-3">
                  <div className="p-2 bg-amber-100 text-amber-600 rounded-lg">
                    <TrendingUp size={20} />
                  </div>
                  <h2 className="text-2xl font-bold text-gray-900">
                    Most Popular Now
                  </h2>
                </div>
                <div className="h-px flex-grow mx-6 bg-gray-200 hidden md:block"></div>
              </div>

              <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-8">
                {topArticles.map((article: any) => (
                  <ArticleCard
                    key={article?.slug}
                    article={article}
                    variant="featured"
                  />
                ))}
              </div>
            </section>
          )}

          {latestArticles.length > 0 && (
            <section>
              <div className="flex items-center justify-between mb-8">
                <div className="flex items-center gap-3">
                  <div className="p-2 bg-blue-100 text-primary rounded-lg">
                    <Clock size={20} />
                  </div>
                  <h2 className="text-2xl font-bold text-gray-900">
                    Latest Updates
                  </h2>
                </div>
                <div className="h-px flex-grow mx-6 bg-gray-200 hidden md:block"></div>
              </div>

              <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-8">
                {latestArticles.map((article: any) => (
                  <ArticleCard
                    key={article.slug}
                    article={article}
                    variant="standard"
                  />
                ))}
              </div>
            </section>
          )}
        </div>

        {!latestArticles && !topArticles && (
          <div className="bg-white rounded-[3rem] p-20 text-center shadow-sm border border-gray-100">
            <div className="w-20 h-20 bg-gray-50 rounded-full flex items-center justify-center mx-auto mb-6">
              <Zap size={40} className="text-gray-300" />
            </div>
            <h2 className="text-2xl font-bold text-gray-800 mb-2">
              The collection is growing
            </h2>
            <p className="text-gray-500 max-w-sm mx-auto">
              We haven't published any articles in{" "}
              <strong>{categoryName}</strong> yet. Stay tuned for expert
              insights coming soon!
            </p>
            <Link href="/categories/all">
              <button className="mt-8 bg-primary hover:bg-primary/90 text-white rounded-full px-8 py-4 font-bold border-none cursor-pointer shadow-lg hover:shadow-blue-200 transition-all">
                Explore Other Categories
              </button>
            </Link>
          </div>
        )}
      </main>
    </div>
  );
}

function ArticleCard({
  article,
  variant,
}: {
  article: JoinedArticle;
  variant: string;
}) {
  return (
    <Link href={`/${article?.slug}`} className="group cursor-pointer">
      <div className="bg-white rounded-3xl overflow-hidden border border-gray-100 shadow-sm hover:shadow-xl hover:border-blue-100 transition-all duration-300 h-full flex flex-col">
        <div className="aspect-[16/10] overflow-hidden relative">
          <img
            src={article?.thumbnail?.url ?? article?.image}
            alt={article?.title}
            className="w-full h-full object-cover group-hover:scale-105 transition-transform duration-700"
          />
          {variant === "featured" && (
            <div className="absolute top-4 left-4 px-3 py-1 bg-amber-500/90 backdrop-blur-md rounded-full text-[10px] font-black text-white uppercase tracking-widest shadow-lg flex items-center gap-1">
              <TrendingUp size={10} /> Trending
            </div>
          )}
        </div>

        <div className="p-6 flex-grow flex flex-col">
          <div className="flex items-center gap-2 mb-3">
            <span className="px-2 py-0.5 bg-blue-50 text-primary text-[10px] font-bold uppercase tracking-wider rounded">
              {article?.category?.name || "Topic"}
            </span>
            <span className="text-[10px] text-gray-400 font-bold">•</span>
            <span className="text-[10px] text-gray-400 font-bold uppercase tracking-wider">
              {article?.read_time} Min Read
            </span>
          </div>

          <h3 className="text-xl font-bold text-gray-900 leading-snug group-hover:text-primary transition-colors mb-4 line-clamp-2">
            {article?.title}
          </h3>

          <div className="mt-auto pt-4 border-t border-gray-50 flex items-center justify-between">
            <div className="flex items-center gap-2">
              <div className="w-6 h-6 rounded-full bg-gray-100 flex items-center justify-center text-gray-400">
                <User size={12} />
              </div>
              <span className="text-xs font-semibold text-gray-600">
                <AuthorList
                  mainAuthor={article?.author ?? undefined}
                  contributors={article?.contributors ?? []}
                />
              </span>
            </div>
            <div className="flex items-center gap-2 text-xs text-gray-400 font-medium">
              <span className="flex items-center gap-1">
                <Eye size={12} /> {article.views.toLocaleString()}
              </span>
              <span className="flex items-center gap-1">
                <Calendar size={12} />
                {new Date(article?.created_at).toLocaleDateString(undefined, {
                  month: "short",
                  day: "numeric",
                })}
              </span>
            </div>
          </div>
        </div>
      </div>
    </Link>
  );
}
