"use client";

import React from "react";
import Image from "next/image";
import Link from "next/link";
import { CalendarDays, Clock, Eye } from "lucide-react";
import { JoinedArticle } from "@/types/article";
import { formatDistanceToNow } from "date-fns";
import { AuthorList } from "@/lib/AuthorFormatter";
import { Avatar } from "@/components/ui/avatar";
import { generateSlug } from "@/lib/utils";

function getReadTimeNumber(readTime: string | null | undefined): string {
  if (!readTime) return "";
  const match = readTime.match(/\d+/);
  return match ? match[0] : readTime;
}

interface ArticleHeaderProps {
  article: JoinedArticle;
}

export default function ArticleHeader({ article }: ArticleHeaderProps) {
  return (
    <>
      {article.sponsored && (
        <span className="inline-block bg-yellow-100 text-yellow-800 text-sm font-semibold px-3 py-1 rounded mb-4">
          Sponsored
        </span>
      )}
      <div className="flex flex-wrap items-center gap-2">
        {article.category?.name && (
          <Link
            href={`/categories/${generateSlug(article.category.name)}`}
            className="rounded-full bg-gray-100 px-2.5 py-0.5 text-xs font-medium text-primary hover:underline"
          >
            {article.category.name}
          </Link>
        )}
      </div>
      <h1 className="mt-3 text-2xl font-extrabold leading-tight text-gray-900 sm:text-3xl md:text-4xl">
        {article.title}
      </h1>
      {article.summary && (
        <p className="mt-3 text-[15px] leading-relaxed text-gray-600">
          {article.summary}
        </p>
      )}
      <div className="mt-5 flex flex-wrap items-center gap-x-4 gap-y-2 pb-4 text-sm text-gray-500">
        <span className="flex items-center gap-2">
          <Avatar
            name={article.author?.name || "Techinika Team"}
            size="md"
          />
          <span>
            <span className="block font-semibold text-gray-900">
              {article?.author ? (
                <AuthorList
                  mainAuthor={article?.author ?? undefined}
                  contributors={article?.contributors ?? []}
                />
              ) : (
                "Techinika Team"
              )}
            </span>
            <span className="block text-xs text-gray-400">Author</span>
          </span>
        </span>
        <span className="flex items-center gap-1.5">
          <Clock className="size-4" /> {getReadTimeNumber(article.read_time)} min read
        </span>
        {article.views && (
          <span className="flex items-center gap-1.5">
            <Eye className="size-4" />{" "}
            {Number(article.views).toLocaleString()} views
          </span>
        )}
        <span className="flex items-center gap-1.5">
          <CalendarDays className="size-4" />
          {formatDistanceToNow(
            new Date(article?.published_at ?? article?.created_at),
            { addSuffix: true },
          )}
        </span>
      </div>

      {article?.thumbnail?.url && (
        <div className="relative aspect-video mb-8 rounded-lg overflow-hidden">
          <Image
            src={article?.thumbnail?.url || article?.image || "/techinika.png"}
            alt={article.title}
            fill
            className="object-cover"
          />
        </div>
      )}
    </>
  );
}
