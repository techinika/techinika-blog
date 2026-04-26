"use client";

import { ArrowRight } from "lucide-react";
import Link from "next/link";
import { JoinedArticle } from "@/types/article";
import { AuthorList } from "@/lib/AuthorFormatter";

function getReadTimeNumber(readTime: string | null | undefined): string {
  if (!readTime) return "";
  const match = readTime.match(/\d+/);
  return match ? match[0] : readTime;
}

export function NextArticleLink({ article }: { article: JoinedArticle }) {
  if (!article) return null;

  return (
    <div className="bg-white p-6 rounded-lg my-12 border shadow-md flex items-center transition-all duration-300 hover:shadow-lg hover:bg-gray-50">
      <div className="flex-1">
        <h4 className="text-sm font-semibold text-gray-500 mb-1">Up Next</h4>
        <Link
          href={`/${article.slug}`}
          className="text-xl font-bold text-gray-900 hover:underline"
        >
          {article.title}
        </Link>
        <p className="text-sm text-gray-600 mt-2">
          By{" "}
          {article?.author ? (
            <AuthorList
              mainAuthor={article?.author ?? undefined}
              contributors={article?.contributors ?? []}
            />
          ) : (
            "Techinika Team"
          )}{" "}
          • {getReadTimeNumber(article.read_time)} min read
        </p>
      </div>
      <Link href={`/${article.slug}`}>
        <ArrowRight className="h-6 w-6 text-primary ml-4" />
      </Link>
    </div>
  );
}
