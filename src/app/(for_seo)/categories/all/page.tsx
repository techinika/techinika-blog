import CategoriesPage from "@/components/pages/articles/AllCategories";
import React from "react";
import {
  getCategories,
  getCategoryArticleCounts,
  getTotalArticleCount,
} from "@/supabase/crud/GET/category";
import { getLatestArticlePerCategory } from "@/supabase/crud/GET/article-extra";
import { getPaginatedPublishedArticles } from "@/supabase/crud/GET/article";

const PAGE_SIZE = 9;

export async function generateMetadata() {
  return {
    title: "Article Categories | Techinika",
    description:
      "Explore articles by categories on Techinika, your source for the latest in technology, startups, and innovation.",
    authors: ["Techinika Team"],
    alternates: {
      canonical: "https://techinika.com/categories/all",
    },
    openGraph: {
      title: "Article Categories | Techinika",
      description:
        "Explore articles by categories on Techinika, your source for the latest in technology, startups, and innovation.",
      url: "https://techinika.com/categories/all",
      type: "website",
    },
    twitter: {
      card: "summary_large_image",
      title: "Article Categories | Techinika",
      description:
        "Explore articles by categories on Techinika, your source for the latest in technology, startups, and innovation.",
    },
  };
}

export default async function Page({
  searchParams,
}: {
  searchParams: Promise<{ page?: string }>;
}) {
  const resolvedSearchParams = await searchParams;
  const parsedPage = Number(resolvedSearchParams?.page || "1");
  const currentPage =
    Number.isFinite(parsedPage) && parsedPage > 0 ? Math.floor(parsedPage) : 1;

  const [
    categories,
    articleCounts,
    totalCount,
    latestArticles,
    paginatedResult,
  ] = await Promise.all([
    getCategories(),
    getCategoryArticleCounts(),
    getTotalArticleCount(),
    getLatestArticlePerCategory(),
    getPaginatedPublishedArticles(currentPage, PAGE_SIZE),
  ]);

  const totalArticlesCount = paginatedResult.totalCount || totalCount || 0;
  const totalPages = Math.max(1, Math.ceil(totalArticlesCount / PAGE_SIZE));
  const safePage = Math.min(currentPage, totalPages);

  const finalArticles =
    safePage !== currentPage && totalArticlesCount > 0
      ? (await getPaginatedPublishedArticles(safePage, PAGE_SIZE)).articles
      : paginatedResult.articles;

  return (
    <CategoriesPage
      categories={categories}
      articleCounts={articleCounts}
      totalCount={totalArticlesCount}
      latestArticles={latestArticles}
      articles={finalArticles}
      currentPage={safePage}
      totalPages={totalPages}
    />
  );
}
