"use client";

import React from "react";
import Image from "next/image";
import Link from "next/link";
import { sanitizeHtml } from "@/lib/sanitize";
import { CalendarDays, User } from "lucide-react";
import { JoinedArticle } from "@/types/article";
import { formatDistanceToNow } from "date-fns";
import { AuthorList } from "@/lib/AuthorFormatter";
import { Separator } from "@/components/ui/separator";
import ArticleSummary from "@/components/parts/ai/ArticleSummary";
import { ArticleInlineAd } from "@/components/parts/ads/ArticleInlineAd";
import JoinConversation from "@/components/parts/articles/JoinConvo";
import AuthorSection from "@/components/parts/articles/AuthorSection";
import { NextArticleLink } from "@/components/parts/articles/NextArticle";

function getReadTimeNumber(readTime: string | null | undefined): string {
  if (!readTime) return "";
  const match = readTime.match(/\d+/);
  return match ? match[0] : readTime;
}

interface ArticleContentProps {
  article: JoinedArticle;
  slug: string;
  processedContent: string;
  nextArticle: JoinedArticle | null;
}

export default function ArticleContent({
  article,
  slug,
  processedContent,
  nextArticle,
}: ArticleContentProps) {
  return (
    <>
      {article.sponsored && (
        <span className="inline-block bg-yellow-100 text-yellow-800 text-sm font-semibold px-3 py-1 rounded mb-4">
          Sponsored
        </span>
      )}
      <h1 className="md:text-5xl font-bold mb-4 prose">{article.title}</h1>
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
            src={article.thumbnail?.url || article?.image || "/techinika.png"}
            alt={article.title}
            fill
            className="object-cover"
          />
        </div>
      )}
      <ArticleSummary article={article} />
      <ArticleInlineAd articleSlug={slug} />
      <div
        className="prose prose-lg sm:prose-md lg:prose-lg xl:prose-xl max-w-none! p-4 text-gray-700"
        dangerouslySetInnerHTML={{ __html: sanitizeHtml(processedContent) }}
      />
      <Separator className="mx-4" />

      <p className="prose prose-sm sm:prose lg:prose-lg xl:prose-xl max-w-none! p-4 italic text-sm text-gray-600">
        If you enjoyed this article,{" "}
        <Link
          href="https://whatsapp.com/channel/0029Vb73U7eEKyZ8IRA5Gb1W"
          target="_blank"
        >
          follow us on WhatsApp
        </Link>{" "}
        for daily tech updates, if you have an idea, need to be featured or need
        to partner, reach out to us at{" "}
        <Link href="mailto:editorial@techinika.com" target="_blank">
          editorial@techinika.com
        </Link>{" "}
        or use <Link href="/contact">our contact page</Link>.
      </p>

      <JoinConversation onJoin={`/${slug}/discussion`} />

      <AuthorSection
        author={article.author}
        isActive={article.author?.active !== false}
      />

      {nextArticle && <NextArticleLink article={nextArticle} />}
    </>
  );
}
