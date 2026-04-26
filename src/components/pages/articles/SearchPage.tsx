"use client";

import Loading from "@/app/loading";
import { JoinedArticle } from "@/types/article";
import { ArrowLeft } from "lucide-react";
import Link from "next/link";
import React, { useEffect, useState } from "react";
import { decodeSlug, googleAdsenseId } from "@/lib/utils";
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
    setIsLoading(true);
    const fetchData = async () => {
      try {
        const fetchedArticles = await getArticles(50);
        const latest = await getLatestArticles();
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

  if (isLoading) {
    return <Loading />;
  }

  if (error) {
    return <div className="p-8 text-center text-red-500">{error}</div>;
  }

  const filterArticles = () => {
    if (!decodedKey) {
      return articles;
    }

    const lowerCaseTerm = decodedKey;

    return articles.filter((article) => {
      if (article.title.toLowerCase().includes(lowerCaseTerm)) {
        return true;
      }

      if (article.tags.toLowerCase().includes(lowerCaseTerm)) {
        return true;
      }

      if (article.content.toLowerCase().includes(lowerCaseTerm)) {
        return true;
      }

      return false;
    });
  };

  return (
    <div className="bg-slate-50 p-8 md:p-12">
      <div className="max-w-7xl mx-auto">
        <header className="flex items-center gap-4 mb-8">
          <Link href="/">
            <Button variant="outline" size="icon" className="rounded-full">
              <ArrowLeft className="h-4 w-4" />
            </Button>
          </Link>
          <h1 className="text-3xl md:text-4xl font-extrabold text-slate-900 tracking-tight">
            Articles with keyword {`"${decodedKey}"`}
          </h1>
        </header>

        <div className="grid md:grid-cols-2 lg:grid-cols-3 gap-6">
          {filterArticles().length > 0 ? (
            filterArticles().map((article: JoinedArticle, index: number) => (
              <ArticleCard key={index} article={article} />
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
                className="lucide lucide-rocket-with-flag text-gray-400 mb-4"
              >
                <path d="M12.44 19.82a6 6 0 1 0-8.6-8.6M12.44 19.82a6 6 0 0 1-8.6-8.6" />
                <path d="M11 13a4 4 0 0 1-1.4-8.8" />
                <path d="m14 6-4 4" />
                <path d="m14 6a2 2 0 1 0 2.83-2.83L14 6Z" />
                <path d="M22 17H10V7h12l-5 5-5 5" />
              </svg>
              <p className="text-lg font-semibold mb-2">
                You have reached the end!
              </p>
              <p className="text-center">
                No articles to read with this keyword.
              </p>
            </div>
          )}
        </div>
        <LatestArticlesSection latestArticles={latestArticles} limit={3} />
      </div>
    </div>
  );
}

export default SearchPage;
