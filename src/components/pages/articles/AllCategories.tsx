import React from "react";
import { BookOpenText } from "lucide-react";
import { Category, JoinedArticle } from "@/types/article";
import { Breadcrumb } from "@/components/ui/breadcrumb";
import CategorySidebarNav from "@/components/parts/articles/CategorySidebarNav";
import PaginationBar from "@/components/ui/pagination-bar";
import { CategoryArticleCard } from "@/components/pages/articles/CategoryArticles";
import Link from "next/link";

interface CategoriesPageProps {
  categories?: Category[];
  articleCounts?: Record<string, number>;
  totalCount?: number;
  latestArticles?: JoinedArticle[];
  allArticles?: JoinedArticle[];
  page?: number;
}

const PER_PAGE = 9;

export default function CategoriesPage({
  categories = [],
  allArticles = [],
  page = 1,
}: CategoriesPageProps) {
  const pageCount = Math.max(1, Math.ceil(allArticles.length / PER_PAGE));
  const currentPage = Math.min(page, pageCount);
  const pagedArticles = allArticles.slice(
    (currentPage - 1) * PER_PAGE,
    currentPage * PER_PAGE,
  );

  return (
    <div className="min-h-screen bg-gray-50">
      <div className="max-w-[1400px] mx-auto px-4 py-6">
        <Breadcrumb crumbs={[{ label: "Categories" }]} />

        <header className="mt-4 mb-6">
          <h1 className="flex items-center gap-2 text-2xl font-extrabold text-gray-900">
            <BookOpenText className="size-6 text-primary" />
            Categories
          </h1>
          <p className="mt-1 max-w-2xl text-sm text-gray-500">
            Browse articles by category.
          </p>
        </header>

        <div className="grid gap-8 lg:grid-cols-[240px_minmax(0,1fr)]">
          <aside className="hidden lg:block" aria-label="Categories">
            <CategorySidebarNav categories={categories} />
          </aside>

          <div>
            {pagedArticles.length > 0 ? (
              <>
                <div className="grid grid-cols-1 md:grid-cols-2 xl:grid-cols-3 gap-6">
                  {pagedArticles.map((article) => (
                    <CategoryArticleCard
                      key={article.slug}
                      article={article}
                      variant="standard"
                    />
                  ))}
                </div>

                <PaginationBar
                  basePath="/categories/all"
                  currentPage={currentPage}
                  pageCount={pageCount}
                />
              </>
            ) : (
              <div className="flex min-h-[300px] items-center justify-center rounded-xl border border-gray-200 bg-white p-12 text-center">
                <p className="max-w-sm text-sm text-gray-500">
                  No articles available yet.
                </p>
              </div>
            )}
          </div>
        </div>
      </div>
    </div>
  );
}
