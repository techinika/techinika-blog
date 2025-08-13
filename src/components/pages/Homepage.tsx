// app/page.tsx
"use client";

import { useState } from "react";
import clsx from "clsx";
import { MainArticleCard } from "../parts/MainArticle";
import { WeeklyVideoCard } from "../parts/WeeklyVideo";
import { FeaturedStartupBlock } from "../parts/FeaturedStartup";
import { QuickBytesCard } from "../parts/QuickBytes";
import { allArticles, categories } from "@/content/articles";
import { ArticleCard } from "../parts/ArticleCard";
import { TrendingTech } from "../parts/TrendingTech";

export default function HomePage() {
  const [activeCategory, setActiveCategory] = useState("All");

  const latestArticle = allArticles[0];
  const restOfArticles = allArticles.slice(1);

  const filteredArticles =
    activeCategory === "All"
      ? restOfArticles
      : restOfArticles.filter(
          (article) =>
            article.category.toLowerCase() === activeCategory.toLowerCase()
        );

  return (
    <div className="bg-white text-gray-900 min-h-screen flex flex-col">
      <main className="container mx-auto py-8 px-4 flex-grow">
        {/* Main Featured Article Section */}
        <section className="mb-12">
          <MainArticleCard article={latestArticle} />
        </section>

        {/* Featured Video, Startup, and Quick Byte Section (Two Columns) */}
        <section className="grid md:grid-cols-2 gap-6 mb-12">
          <div className="col-span-2 md:col-span-1">
            <WeeklyVideoCard />
          </div>
          <div className="col-span-2 md:col-span-1 grid gap-6">
            <FeaturedStartupBlock />
            <QuickBytesCard />
          </div>
        </section>

        {/* Secondary Articles Grid Section */}
        <section className="mb-12">
          <div className="flex flex-wrap space-x-4 border-b mb-6 pb-2">
            {categories.map((category) => (
              <button
                key={category}
                onClick={() => setActiveCategory(category)}
                className={clsx(
                  "text-sm pb-2 transition-colors whitespace-nowrap",
                  activeCategory.toLowerCase() === category.toLowerCase()
                    ? "font-bold text-primary border-b-2 border-primary"
                    : "text-gray-600 hover:text-gray-900"
                )}
              >
                {category}
              </button>
            ))}
          </div>
          <div className="grid md:grid-cols-2 lg:grid-cols-3 gap-6">
            {filteredArticles.map((article, index) => (
              <ArticleCard key={index} article={article} />
            ))}
          </div>
        </section>

        {/* Trending Technologies Section */}
        <section>
          <TrendingTech />
        </section>
      </main>
    </div>
  );
}
