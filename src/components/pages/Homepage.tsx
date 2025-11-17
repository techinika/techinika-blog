// app/page.tsx
"use client";

import { useEffect, useState } from "react";
import clsx from "clsx";
import { MainArticleCard } from "../parts/MainArticle";
import { FeaturedStartupBlock } from "../parts/FeaturedStartup";
import { QuickBytesCard } from "../parts/QuickBytes";
import { ArticleCard } from "../parts/ArticleCard";
import { TrendingTech } from "../parts/TrendingTech";
import { Category, JoinedArticle } from "@/types/article";
import Loading from "@/app/loading";
import { FileWarning } from "lucide-react";
import { CustomPagination } from "../parts/Pagination";
import { googleAdsenseId } from "@/lib/utils";
import { OpportunitySection } from "../parts/OpportunitySection";
import HomepageEvents from "../parts/UpcomingEvents";
import { getArticles } from "@/supabase/crud/GET/article";
import { getCategories } from "@/supabase/crud/GET/category";

export default function HomePage() {
  const [articles, setArticles] = useState<JoinedArticle[]>([]);
  const [categories, setCategories] = useState<Category[]>([]);
  const [isLoading, setIsLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);
  const [activeCategory, setActiveCategory] = useState<Category>({
    id: "all",
    created_at: "",
    lang: "english",
    name: "All",
  });
  const [currentPage, setCurrentPage] = useState(1);
  const itemsPerPage = 9;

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
        const [fetchedArticles, fetchedCategories] = await Promise.all([
          getArticles(),
          getCategories(),
        ]);
        setArticles(fetchedArticles);
        setCategories([
          { id: "all", created_at: "", lang: "english", name: "All" },
          ...fetchedCategories.map((cat) => ({
            ...cat,
            lang: (cat as Category).lang ?? "english",
          })),
        ]);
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

  const latestArticle = articles[0];
  const restOfArticles = articles.slice(1);

  const filteredArticles =
    activeCategory?.id === "all"
      ? restOfArticles
      : restOfArticles.filter(
          (article) =>
            article.category?.name?.toLowerCase() ===
            activeCategory.name.toLowerCase()
        );

  const totalItems = filteredArticles.length;
  const totalPages = Math.ceil(totalItems / itemsPerPage);

  const indexOfLastItem = currentPage * itemsPerPage;
  const indexOfFirstItem = indexOfLastItem - itemsPerPage;

  const currentItems = filteredArticles.slice(
    indexOfFirstItem,
    indexOfLastItem
  );

  const handlePageChange = (pageNumber: number) => {
    if (pageNumber < 1 || pageNumber > totalPages) return;
    setCurrentPage(pageNumber);
  };

  return (
    <div className="bg-white text-gray-900 min-h-screen flex flex-col">
      <main className="flex-grow">
        <section className="bg-white py-12">
          <div className="max-w-7xl mx-auto px-4">
            {latestArticle ? (
              <MainArticleCard article={latestArticle} />
            ) : (
              <div className="text-center p-12 bg-white rounded-2xl shadow-lg border border-slate-200 animate-fade-in">
                <FileWarning className="h-16 w-16 text-yellow-500 mx-auto mb-4" />
                <h3 className="text-2xl font-bold text-slate-800">
                  No Articles Found
                </h3>
                <p className="mt-2 text-slate-600">
                  It seems there are no articles to display at the moment.
                  Please check back later!
                </p>
              </div>
            )}
          </div>
        </section>

        <section className="bg-gray-100 py-12">
          <div className="max-w-7xl mx-auto px-4 grid md:grid-cols-2 gap-8">
            <FeaturedStartupBlock />
            <QuickBytesCard />
          </div>
        </section>

        <section>
          <OpportunitySection />
        </section>

        <section className="bg-white py-12">
          <div className="max-w-7xl mx-auto px-4">
            <div className="flex flex-wrap space-x-4 border-b mb-6 pb-2">
              {categories.map((category) => (
                <button
                  key={category.id}
                  onClick={() => setActiveCategory(category)}
                  className={clsx(
                    "text-sm pb-2 transition-colors whitespace-nowrap",
                    activeCategory?.id === category?.id
                      ? "font-bold text-primary border-b-2 border-primary"
                      : "text-gray-600 hover:text-gray-900"
                  )}
                >
                  {category?.name}
                </button>
              ))}
            </div>
            <div className="grid md:grid-cols-2 lg:grid-cols-3 gap-6">
              {currentItems.length > 0 ? (
                currentItems.map((article, index) => (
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
                    No more articles to read in this category.
                  </p>
                </div>
              )}
            </div>
            {filteredArticles.length > itemsPerPage && (
              <CustomPagination
                totalItems={totalItems}
                itemsPerPage={itemsPerPage}
                currentPage={currentPage}
                onPageChange={handlePageChange}
              />
            )}
          </div>
        </section>

        <HomepageEvents />

        <section className="bg-gray-100 py-12">
          <div className="max-w-7xl mx-auto px-4">
            <TrendingTech />
          </div>
        </section>
      </main>
    </div>
  );
}
