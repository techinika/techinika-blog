"use client";

import React from "react";
import Image from "next/image";
import { CalendarDays, User } from "lucide-react";
import { JoinedArticle } from "@/types/article";
import { formatDistanceToNow } from "date-fns";
import { AuthorList } from "@/lib/AuthorFormatter";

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
      <h1 className="text-3xl sm:text-4xl md:text-5xl font-bold mb-4 prose">
        {article.title}
      </h1>
      <div className="text-sm text-gray-500 mb-6 flex items-center flex-wrap">
        <User className="h-4 w-4 mr-2" />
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
        <span className="mx-2">•</span>
        <CalendarDays className="h-4 w-4 mr-2" />
        <span>
          {formatDistanceToNow(
            new Date(article?.published_at ?? article?.created_at),
            {
              addSuffix: true,
            },
          )}
        </span>
        <span className="mx-2">•</span>
        <span>{getReadTimeNumber(article.read_time)} min read</span>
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
