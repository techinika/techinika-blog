// app/articles/category/[categorySlug]/page.jsx

"use client";

import React, { useState, useEffect } from "react";
import { CardContent } from "@/components/ui/card";
import { ArrowLeft } from "lucide-react";
import { Button } from "@/components/ui/button";
import { generateSlug, googleAdsenseId } from "@/lib/utils";
import Link from "next/link";
import Loading from "@/app/loading";
import { JoinedArticle } from "@/types/article";
import { getCategories } from "@/supabase/crud/GET/category";
import { getArticlesByCategory } from "@/supabase/crud/GET/article";

export default function CategoryArticlesPage({
  category_slug,
}: {
  category_slug: string;
}) {
  const [articles, setArticles] = useState<JoinedArticle[] | null>(null);
  const [isLoading, setIsLoading] = useState(true);
  const [categoryName, setCategoryName] = useState("");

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
    const fetchArticles = async () => {
      setIsLoading(true);

      const categories = await getCategories();

      const currentCategory = categories.find(
        (cat) => generateSlug(cat?.name) === category_slug
      );

      if (!currentCategory) {
        setCategoryName(category_slug);
        setArticles([]);
        setIsLoading(false);
        return;
      }

      setCategoryName(currentCategory?.name);

      const { data: fetchedArticles, error: articlesError } =
        await getArticlesByCategory(currentCategory?.id);
      if (articlesError) {
        console.error("Failed to fetch articles:", articlesError);
        setArticles([]);
        setIsLoading(false);
        return;
      }

      setArticles(fetchedArticles);
      setIsLoading(false);
    };

    fetchArticles();
  }, [category_slug]);

  if (isLoading) {
    return <Loading />;
  }

  return (
    <div className="min-h-screen bg-slate-50 p-8 md:p-12 font-sans">
      <div className="max-w-7xl mx-auto">
        <header className="flex items-center gap-4 mb-8">
          <Link href="/">
            <Button variant="outline" size="icon" className="rounded-full">
              <ArrowLeft className="h-4 w-4" />
            </Button>
          </Link>
          <h1 className="text-3xl md:text-4xl font-extrabold text-slate-900 tracking-tight">
            Articles in {categoryName}
          </h1>
        </header>

        {articles && articles.length !== 0 ? (
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-8">
            {articles.map((article) => (
              <Link key={article?.slug} href={`/${article?.slug}`}>
                <div className="rounded overflow-hidden shadow-lg transition-transform hover:scale-105 duration-200">
                  <img
                    src={article?.image ?? "/image.png"}
                    alt={`Image for ${article?.title}`}
                    className="w-full h-48 mt-0 object-cover"
                  />
                  <CardContent className="p-4 space-y-3">
                    <span className="text-sm font-semibold text-slate-500 uppercase">
                      {article?.category?.name || "Uncategorized"}
                    </span>
                    <h2 className="text-xl font-bold text-slate-900 leading-snug">
                      {article?.title}
                    </h2>
                    <div className="flex items-center justify-between text-sm text-slate-500 pt-2">
                      <span>
                        By{" "}
                        {article?.author ? (
                          <Link href={`/author/${article?.author?.username}`}>
                            {article?.author?.name}
                          </Link>
                        ) : (
                          "Techinika Team"
                        )}
                      </span>
                      <span>{article?.read_time} minutes read</span>
                    </div>
                  </CardContent>
                </div>
              </Link>
            ))}
          </div>
        ) : (
          <div className="text-center py-20">
            <span className="text-6xl" role="img" aria-label="Sticker">
              🤷
            </span>
            <h2 className="mt-4 text-xl font-medium text-slate-700">
              No articles found in this category.
            </h2>
            <p className="mt-2 text-slate-500">
              Check back soon for new content.
            </p>
          </div>
        )}
      </div>
    </div>
  );
}
