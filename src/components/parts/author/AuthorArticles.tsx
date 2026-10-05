"use client";

import React from "react";
import {
  Clock,
  TrendingUp,
  AlertTriangle,
} from "lucide-react";
import { SmallArticle } from "@/types/article";
import { formatDistanceToNow } from "date-fns";
import Link from "next/link";
import Image from "next/image";
import { Author } from "@/types/users";

const ArticleCard = ({ article }: { article: SmallArticle }) => (
  <Link
    href={`/${article?.slug}`}
    className="group flex h-full flex-col overflow-hidden rounded-xl border border-gray-200 bg-white transition hover:border-blue-200 hover:shadow-md"
  >
    <div className="relative aspect-16/10 overflow-hidden bg-gray-100">
      <Image
        src={article?.thumbnail?.url ?? article?.image ?? "/techinika.png"}
        alt={article.title}
        fill
        sizes="(max-width: 768px) 100vw, 33vw"
        className="object-cover transition-transform duration-300 group-hover:scale-105"
      />
    </div>
    <div className="flex flex-1 flex-col p-4">
      <h3 className="mb-2 line-clamp-2 text-base font-bold text-gray-900 transition group-hover:text-primary">
        {article.title}
      </h3>
      <p className="mb-4 line-clamp-2 text-sm text-gray-600">
        {article?.summary}
      </p>
      <div className="mt-auto flex items-center justify-between text-xs text-gray-500">
        <div className="flex items-center">
          <Clock className="w-3.5 h-3.5 mr-1" />
          <span>
            {formatDistanceToNow(new Date(article?.published_at ?? article?.created_at), { addSuffix: true })}
          </span>
        </div>
        <span className="font-medium text-primary">Read More &rarr;</span>
      </div>
    </div>
  </Link>
);

interface AuthorArticlesProps {
  author: Author | null;
  contributedArticles: SmallArticle[];
  activeTab: "written" | "contributed";
  onTabChange: (tab: "written" | "contributed") => void;
  currentItems: SmallArticle[];
  totalItems: number;
  totalPages: number;
  currentPage: number;
  onPageChange: (page: number) => void;
  loadingMore: boolean;
  hasMore: boolean;
  onLoadMore: () => void;
  loadingContributed: boolean;
  searchTerm: string;
  itemsPerPage: number;
  filteredArticles: SmallArticle[];
}

const renderArticles = (articleList: SmallArticle[]) => {
  if (articleList.length === 0) {
    return (
      <div className="text-center py-16 text-gray-500 bg-gray-50 rounded-xl border border-dashed border-gray-200">
        <AlertTriangle className="w-8 h-8 mx-auto mb-3 text-yellow-500" />
        <p className="text-lg font-medium">
          No articles match your current search and filters.
        </p>
        <p className="text-sm mt-1">
          Try adjusting the search or type filter above.
        </p>
      </div>
    );
  }

  return (
    <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6 mb-5">
      {articleList.map((article: SmallArticle) => (
        <ArticleCard key={article.id} article={article} />
      ))}
    </div>
  );
};

const AuthorArticles = ({
  author,
  contributedArticles,
  activeTab,
  onTabChange,
  currentItems,
  totalItems,
  totalPages,
  currentPage,
  onPageChange,
  loadingMore,
  hasMore,
  onLoadMore,
  loadingContributed,
  searchTerm,
  itemsPerPage,
  filteredArticles,
}: AuthorArticlesProps) => {
  return (
    <>
      {contributedArticles.length > 0 && (
        <div className="rounded-xl border border-gray-200 bg-white p-6 mb-10">
          <div className="flex gap-4 border-b">
            <button
              onClick={() => onTabChange("written")}
              className={`pb-3 px-2 font-medium transition-colors relative ${
                activeTab === "written"
                  ? "text-primary border-b-2 border-primary"
                  : "text-gray-500 hover:text-gray-700"
              }`}
            >
              Written by {author?.name}
              <span className="ml-2 text-sm text-gray-400">({filteredArticles.length})</span>
            </button>
            <button
              onClick={() => onTabChange("contributed")}
              className={`pb-3 px-2 font-medium transition-colors relative ${
                activeTab === "contributed"
                  ? "text-primary border-b-2 border-primary"
                  : "text-gray-500 hover:text-gray-700"
              }`}
            >
              Contributed to
              <span className="ml-2 text-sm text-gray-400">({contributedArticles.length})</span>
            </button>
          </div>
        </div>
      )}

      {activeTab === "written" ? (
        <section className="mb-12">
          <h2 className="text-2xl font-bold text-gray-800 mb-6 flex items-center border-b pb-2">
            <TrendingUp className="w-6 h-6 mr-2 text-primary" />{" "}
            {`${author?.name}'s articles`}
            <span className="ml-3 text-lg font-extrabold text-primary">
              ({filteredArticles.length})
            </span>
          </h2>
          {renderArticles(currentItems)}
          {totalPages > 1 && (
            <div className="mt-8 flex items-center justify-center gap-1.5 flex-wrap">
              {currentPage > 1 && (
                <button
                  onClick={() => onPageChange(currentPage - 1)}
                  className="rounded-lg border border-gray-300 bg-white px-3 py-2 text-sm font-semibold text-gray-700 hover:bg-gray-50"
                >
                  Previous
                </button>
              )}
              {Array.from({ length: totalPages }, (_, i) => i + 1).map((p) => (
                <button
                  key={p}
                  onClick={() => onPageChange(p)}
                  aria-current={p === currentPage ? "page" : undefined}
                  className={`rounded-lg border px-3 py-2 text-sm font-semibold transition-colors ${
                    p === currentPage
                      ? "border-primary bg-primary text-white"
                      : "border-gray-300 bg-white text-gray-700 hover:bg-gray-50"
                  }`}
                >
                  {p}
                </button>
              ))}
              {currentPage < totalPages && (
                <button
                  onClick={() => onPageChange(currentPage + 1)}
                  className="rounded-lg border border-gray-300 bg-white px-3 py-2 text-sm font-semibold text-gray-700 hover:bg-gray-50"
                >
                  Next
                </button>
              )}
            </div>
          )}
        </section>
      ) : (
        <section className="mb-12">
          <h2 className="text-2xl font-bold text-gray-800 mb-6 flex items-center border-b pb-2">
            <TrendingUp className="w-6 h-6 mr-2 text-primary" />{" "}
            Articles {author?.name} contributed to
            <span className="ml-3 text-lg font-extrabold text-primary">
              ({contributedArticles.length})
            </span>
          </h2>
          {loadingContributed ? (
            <div className="text-center py-8 text-gray-500">Loading contributed articles...</div>
          ) : contributedArticles.length === 0 ? (
            <div className="text-center py-16 text-gray-500 bg-gray-50 rounded-xl border border-dashed border-gray-200">
              <p className="text-lg font-medium">No contributed articles found.</p>
            </div>
          ) : (
            <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6 mb-5">
              {contributedArticles.map((article: SmallArticle) => (
                <ArticleCard key={article.id} article={article} />
              ))}
            </div>
          )}
        </section>
      )}
    </>
  );
};

export default AuthorArticles;
