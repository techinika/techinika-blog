"use client";

import Loading from "@/app/loading";
import { JoinedArticle } from "@/types/article";
import { ArrowLeft } from "lucide-react";
import Link from "next/link";
import React, { useEffect, useMemo, useState } from "react";
import { decodeSlug } from "@/lib/utils";
import { getArticles, getLatestArticles } from "@/supabase/crud/GET/article";
import { Button } from "@/components/ui/button";
import { ArticleCard } from "@/components/parts/articles/ArticleCard";
import LatestArticlesSection from "@/components/parts/articles/LatestArticlesSection";

interface KeyPageProps {
  keyword: string;
}

function SearchPage({ keyword }: KeyPageProps) {
  const [articles, setArticles] = useState<JoinedArticle[]>([]);
  const [isLoading, setIsLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);
  const [latestArticles, setLatestArticles] = useState<any[]>([]);

  const decodedKey = decodeSlug(keyword);

  useEffect(() => {
    setIsLoading(true);
    const fetchData = async () => {
      try {
        const [fetchedArticles, latest] = await Promise.all([
          getArticles(50),
          getLatestArticles(),
        ]);
        setArticles(fetchedArticles);
        setLatestArticles(latest ?? []);
      } catch (err) {
        console.error("Failed to fetch data:", err);
        setError("Failed to load content.");
      } finally {
        setIsLoading(false);
      }
    };

    fetchData();
  }, []);

  const filteredArticles = useMemo(() => {
    if (!decodedKey) {
      return articles;
    }
    const lowerCaseTerm = decodedKey.toLowerCase();
    return articles.filter((article) => {
      if (article?.title?.toLowerCase().includes(lowerCaseTerm)) {
        return true;
      }
      if (article?.tags?.toLowerCase().includes(lowerCaseTerm)) {
        return true;
      }
      if (article?.summary?.toLowerCase().includes(lowerCaseTerm)) {
        return true;
      }
      return false;
    });
  }, [articles, decodedKey]);

  if (isLoading) {
    return <Loading />;
  }

  if (error) {
    return <div className="p-8 text-center text-red-500">{error}</div>;
  }

  return (
    <div className="bg-slate-50 p-6 sm:p-8 md:p-12">
      <div className="max-w-7xl mx-auto">
        <header className="flex items-center gap-4 mb-8">
          <Link href="/">
            <Button variant="outline" size="icon" className="rounded-full">
              <ArrowLeft className="h-4 w-4" />
            </Button>
          </Link>
          <h1 className="text-2xl sm:text-3xl md:text-4xl font-extrabold text-slate-900 tracking-tight">
            Articles with keyword {`"${decodedKey}"`}
          </h1>
        </header>

        <div className="grid sm:grid-cols-2 lg:grid-cols-3 gap-6">
          {filteredArticles.length > 0 ? (
            filteredArticles.map((article: JoinedArticle, index: number) => (
              <ArticleCard key={article?.id ?? index} article={article} />
            ))
          ) : (
            <div className="col-span-full flex flex-col items-center justify-center py-12 px-4 bg-gray-50 rounded-xl shadow-inner text-gray-500">
              <svg
                xmlns="http://www.w3.org/2000/svg"
                width="64"
                height="64"
                viewBox="0 0 24 24"
                fill="none"
                stroke="currentColor"
                strokeWidth="1.5"
                strokeLinecap="round"
                strokeLinejoin="round"
                className="lucide lucide-search-x mb-4 text-gray-400"
              >
                <path d="m13.5 8.5-5 5" />
                <path d="m8.5 8.5 5 5" />
                <circle cx="11" cy="11" r="8" />
                <path d="m21 21-4.3-4.3" />
              </svg>
              <p className="text-lg font-medium text-center">
                No articles found for {`"${decodedKey}"`}.
              </p>
              <p className="text-sm text-center mt-1">
                Try a different keyword or browse our latest articles below.
              </p>
            </div>
          )}
        </div>
        <div className="mt-12">
          <LatestArticlesSection latestArticles={latestArticles} />
        </div>
      </div>
    </div>
  );
}

export default SearchPage;
