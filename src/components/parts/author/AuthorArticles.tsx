"use client";

import React from "react";
import { Clock, Search, X, AlertTriangle, ArrowRight } from "lucide-react";
import { SmallArticle } from "@/types/article";
import { formatDistanceToNow } from "date-fns";
import Link from "next/link";
import Image from "next/image";
import { CustomPagination } from "../miscelaneous/Pagination";
import { Author } from "@/types/users";
import { parseSafeDate } from "@/lib/utils";

function stripHtml(html?: string | null): string {
  if (!html) return "";
  return html.replace(/<[^>]*>/g, " ").replace(/\s+/g, " ").trim();
}

const AuthorArticleCard = ({ article }: { article: SmallArticle }) => {
  const imageUrl = article?.thumbnail?.url || article?.image || "/techinika.png";
  const summary = stripHtml(article?.summary);

  return (
    <article className="group relative bg-white rounded-2xl overflow-hidden border border-slate-200/80 shadow-xs hover:border-slate-300 hover:shadow-md transition-all duration-200 flex flex-col h-full">
      <div className="relative aspect-16/10 bg-slate-100 overflow-hidden">
        <Image
          src={imageUrl}
          alt={article.title}
          fill
          referrerPolicy="no-referrer"
          sizes="(max-width: 640px) 100vw, (max-width: 1024px) 50vw, 33vw"
          className="object-cover transition-transform duration-500 group-hover:scale-105"
        />
      </div>

      <div className="p-5 flex flex-col grow">
        {article?.category?.name && (
          <span className="text-[11px] font-semibold uppercase tracking-wider text-primary mb-2 block">
            {article.category.name}
          </span>
        )}

        <h3 className="text-lg font-bold text-slate-950 leading-snug mb-2 group-hover:text-primary transition-colors line-clamp-2">
          <Link
            href={`/${article?.slug}`}
            className="after:absolute after:inset-0 focus:outline-none"
          >
            {article.title}
          </Link>
        </h3>

        {summary && (
          <p className="text-sm text-slate-600 mb-4 line-clamp-2 leading-relaxed">
            {summary}
          </p>
        )}

        <div className="mt-auto pt-3.5 border-t border-slate-100 flex items-center justify-between text-xs text-slate-500 font-medium">
          <span className="inline-flex items-center gap-1.5">
            <Clock className="w-3.5 h-3.5 text-slate-400" />
            {(() => {
              const pubDate = parseSafeDate(article?.published_at ?? article?.created_at);
              return pubDate
                ? formatDistanceToNow(pubDate, { addSuffix: true })
                : "Recently";
            })()}
          </span>
          <span className="inline-flex items-center gap-1 text-primary font-semibold">
            Read <ArrowRight size={13} />
          </span>
        </div>
      </div>
    </article>
  );
};

interface AuthorArticlesProps {
  author: Author | null;
  writtenCount: number;
  contributedCount: number;
  activeTab: "written" | "contributed";
  onTabChange: (tab: "written" | "contributed") => void;
  currentItems: SmallArticle[];
  totalItems: number;
  currentPage: number;
  onPageChange: (page: number) => void;
  loadingContributed: boolean;
  searchTerm: string;
  onSearchChange: (term: string) => void;
  itemsPerPage: number;
}

const AuthorArticles = ({
  author,
  writtenCount,
  contributedCount,
  activeTab,
  onTabChange,
  currentItems,
  totalItems,
  currentPage,
  onPageChange,
  loadingContributed,
  searchTerm,
  onSearchChange,
  itemsPerPage,
}: AuthorArticlesProps) => {
  return (
    <section className="space-y-6">
      <div className="bg-white p-4 sm:p-5 rounded-2xl border border-slate-200/80 shadow-xs flex flex-col md:flex-row md:items-center justify-between gap-4">
        <div className="flex flex-wrap items-center gap-2">
          <button
            type="button"
            onClick={() => onTabChange("written")}
            className={`px-4 py-2 rounded-xl text-sm font-semibold transition-colors ${
              activeTab === "written"
                ? "bg-slate-950 text-white"
                : "bg-slate-100 text-slate-700 hover:bg-slate-200/70"
            }`}
          >
            Published Articles ({writtenCount})
          </button>

          {contributedCount > 0 && (
            <button
              type="button"
              onClick={() => onTabChange("contributed")}
              className={`px-4 py-2 rounded-xl text-sm font-semibold transition-colors ${
                activeTab === "contributed"
                  ? "bg-slate-950 text-white"
                  : "bg-slate-100 text-slate-700 hover:bg-slate-200/70"
              }`}
            >
              Contributed ({contributedCount})
            </button>
          )}
        </div>

        <div className="relative w-full md:w-72">
          <Search className="w-4 h-4 text-slate-400 absolute left-3.5 top-1/2 -translate-y-1/2" />
          <input
            type="text"
            aria-label={`Search ${author?.name || "author"} articles`}
            placeholder="Search author articles..."
            value={searchTerm}
            onChange={(e) => onSearchChange(e.target.value)}
            className="w-full pl-10 pr-9 py-2 text-sm border border-slate-200 rounded-xl bg-slate-50/70 focus:bg-white focus:outline-none focus:ring-2 focus:ring-primary/20 focus:border-primary transition"
          />
          {searchTerm && (
            <button
              type="button"
              aria-label="Clear search"
              onClick={() => onSearchChange("")}
              className="absolute right-3 top-1/2 -translate-y-1/2 text-slate-400 hover:text-slate-700"
            >
              <X size={15} />
            </button>
          )}
        </div>
      </div>

      {activeTab === "contributed" && loadingContributed ? (
        <div className="text-center py-12 bg-white rounded-2xl border border-slate-200/80 text-slate-500 text-sm">
          Loading contributed articles...
        </div>
      ) : currentItems.length === 0 ? (
        <div className="text-center py-16 bg-white rounded-2xl border border-slate-200/80 px-6">
          <AlertTriangle className="w-8 h-8 mx-auto mb-3 text-amber-500" />
          <p className="text-lg font-bold text-slate-900">
            No articles found
          </p>
          <p className="text-sm text-slate-600 mt-1">
            {searchTerm
              ? `No stories matched "${searchTerm}".`
              : "This author has not published articles in this section yet."}
          </p>
          {searchTerm && (
            <button
              type="button"
              onClick={() => onSearchChange("")}
              className="mt-4 text-sm font-semibold text-primary hover:underline"
            >
              Clear search
            </button>
          )}
        </div>
      ) : (
        <>
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
            {currentItems.map((article) => (
              <AuthorArticleCard key={article.id} article={article} />
            ))}
          </div>

          {totalItems > itemsPerPage && (
            <div className="pt-4">
              <CustomPagination
                totalItems={totalItems}
                itemsPerPage={itemsPerPage}
                currentPage={currentPage}
                onPageChange={onPageChange}
              />
            </div>
          )}
        </>
      )}
    </section>
  );
};

export default AuthorArticles;
