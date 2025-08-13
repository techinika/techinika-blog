// app/page.tsx
"use client";

import { useState } from "react";
import clsx from "clsx";
import { MainArticleCard } from "../parts/MainArticle";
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
      <main className="flex-grow">
        {/* Main Featured Article Section (bg-white) */}
        <section className="bg-white py-12">
          <div className="container mx-auto px-4">
            <MainArticleCard article={latestArticle} />
          </div>
        </section>

        {/* Featured Bits Section (bg-gray-100) */}
        <section className="bg-gray-100 py-12">
          <div className="container mx-auto px-4 grid md:grid-cols-2 gap-8">
            <FeaturedStartupBlock />
            <QuickBytesCard />
          </div>
        </section>

        {/* Secondary Articles Grid Section (bg-white) */}
        <section className="bg-white py-12">
          <div className="container mx-auto px-4">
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
          </div>
        </section>

        {/* Trending Technologies Section (bg-gray-100) */}
        <section className="bg-gray-100 py-12">
          <div className="container mx-auto px-4">
            <TrendingTech />
          </div>
        </section>
      </main>
    </div>
  );
}
