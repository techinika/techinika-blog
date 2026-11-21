"use client";

import React from "react";
import Image from "next/image";
import Link from "next/link";
import {
  CalendarDays,
  Clock,
  MessageSquare,
  User,
  ChevronRight,
} from "lucide-react";
import { JoinedArticle } from "@/types/article";
import { formatDistanceToNow } from "date-fns";
import { AuthorList } from "@/lib/AuthorFormatter";
import { generateSlug, parseSafeDate } from "@/lib/utils";

function getReadTimeNumber(readTime: string | null | undefined): string {
  if (!readTime) return "";
  const match = readTime.match(/\d+/);
  return match ? match[0] : readTime;
}

function stripHtml(html?: string | null): string {
  if (!html) return "";
  return html.replace(/<[^>]*>/g, " ").replace(/\s+/g, " ").trim();
}

interface ArticleHeaderProps {
  article: JoinedArticle;
  commentCount?: number;
}

export default function ArticleHeader({
  article,
  commentCount = 0,
}: ArticleHeaderProps) {
  const categoryName = article?.category?.name;
  const categorySlug = categoryName ? generateSlug(categoryName) : null;
  const readTime = getReadTimeNumber(article?.read_time);
  const deck = stripHtml(article?.summary);
  const coverImage = article?.thumbnail?.url || article?.image;

  return (
    <header className="mb-8 sm:mb-10">
      {/* Breadcrumb & Kicker */}
      <nav
        aria-label="Breadcrumb"
        className="flex flex-wrap items-center gap-1.5 text-xs font-semibold uppercase tracking-[0.12em] text-slate-500 mb-4"
      >
        <Link href="/" className="hover:text-primary transition-colors">
          Home
        </Link>
        {categoryName && categorySlug && (
          <>
            <ChevronRight size={13} className="text-slate-400" />
            <Link
              href={`/categories/${categorySlug}`}
              className="text-primary hover:underline"
            >
              {categoryName}
            </Link>
          </>
        )}
        {article.sponsored && (
          <>
            <span className="text-slate-300 mx-1">·</span>
            <span className="text-amber-700">Sponsored</span>
          </>
        )}
      </nav>

      {/* Headline */}
      <h1 className="text-3xl sm:text-4xl lg:text-[2.75rem] font-extrabold text-slate-950 leading-[1.14] tracking-tight max-w-4xl mb-4">
        {article.title}
      </h1>

      {/* Lead Summary / Deck */}
      {deck && (
        <p className="text-lg sm:text-xl text-slate-600 leading-relaxed max-w-3xl mb-6 font-normal">
          {deck}
        </p>
      )}

      {/* Meta & Jump to Discussion */}
      <div className="flex flex-wrap items-center gap-x-4 gap-y-2 py-4 border-y border-slate-200/80 text-sm text-slate-600 mb-8">
        <div className="flex items-center gap-2 font-medium text-slate-800">
          <div className="w-7 h-7 rounded-full bg-slate-100 border border-slate-200 flex items-center justify-center text-slate-500 shrink-0">
            <User className="h-3.5 w-3.5" />
          </div>
          <span>
            By{" "}
            {article?.author ? (
              <AuthorList
                mainAuthor={article?.author ?? undefined}
                contributors={article?.contributors ?? []}
              />
            ) : (
              "Techinika Team"
            )}
          </span>
        </div>

        <span className="text-slate-300 hidden sm:inline">·</span>

        <div className="flex items-center gap-1.5">
          <CalendarDays className="h-4 w-4 text-slate-400" />
          {(() => {
            const pubDate = parseSafeDate(article?.published_at ?? article?.created_at);
            return (
              <time dateTime={article?.published_at ?? article?.created_at}>
                {pubDate
                  ? formatDistanceToNow(pubDate, { addSuffix: true })
                  : "Recently"}
              </time>
            );
          })()}
        </div>

        {readTime && (
          <>
            <span className="text-slate-300">·</span>
            <div className="flex items-center gap-1.5">
              <Clock className="h-4 w-4 text-slate-400" />
              <span>{readTime} min read</span>
            </div>
          </>
        )}

        <span className="text-slate-300">·</span>

        <a
          href="#discussion"
          className="inline-flex items-center gap-1.5 font-semibold text-primary hover:underline"
        >
          <MessageSquare className="h-4 w-4" />
          <span className="tabular-nums">
            {commentCount} {commentCount === 1 ? "comment" : "comments"}
          </span>
        </a>
      </div>

      {/* Hero Media */}
      {coverImage && (
        <div className="relative aspect-16/9 max-h-[540px] w-full rounded-2xl overflow-hidden bg-slate-100 border border-slate-200/70">
          <Image
            src={coverImage}
            alt={article.title}
            fill
            priority
            referrerPolicy="no-referrer"
            sizes="(max-width: 1280px) 100vw, 1200px"
            className="object-cover"
          />
        </div>
      )}
    </header>
  );
}
