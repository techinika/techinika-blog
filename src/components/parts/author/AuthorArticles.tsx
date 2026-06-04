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
import { CustomPagination } from "../miscelaneous/Pagination";
import { Author } from "@/types/users";

const ArticleCard = ({ article }: { article: SmallArticle }) => (
  <div className="bg-white p-5 rounded-xl shadow-lg border border-gray-100 hover:shadow-xl transition duration-300 transform hover:-translate-y-0.5">
    <h3 className="text-lg font-bold text-gray-900 mb-2 truncate">
      {article.title}
    </h3>
    <p className="text-gray-600 text-sm mb-4 line-clamp-2">
      {article?.summary}
    </p>
    <div className="flex justify-between items-center text-xs text-gray-500">
      <div className="flex items-center">
        <Clock className="w-3.5 h-3.5 mr-1" />
        <span>
          {formatDistanceToNow(new Date(article?.published_at ?? article?.created_at), { addSuffix: true })}
        </span>
      </div>
      <Link href={`/${article?.slug}`} className="text-primary font-medium">
        Read More &rarr;
      </Link>
    </div>
  </div>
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
        <div className="bg-white p-6 rounded-xl shadow-lg border border-gray-100 mb-10">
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
          {filteredArticles.length > itemsPerPage && (
            <CustomPagination
              totalItems={totalItems}
              itemsPerPage={itemsPerPage}
              currentPage={currentPage}
              onPageChange={onPageChange}
            />
          )}
          {hasMore && !searchTerm && (
            <button
              onClick={onLoadMore}
              disabled={loadingMore}
              className="w-full py-3 mt-4 bg-primary text-white rounded-lg hover:bg-primary/90 disabled:opacity-50"
            >
              {loadingMore ? "Loading..." : "Load More Articles"}
            </button>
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
