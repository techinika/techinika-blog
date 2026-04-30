"use client";

import { AuthorList } from "@/lib/AuthorFormatter";
import { JoinedArticle } from "@/types/article";
import { formatDistanceToNow } from "date-fns";
import Image from "next/image";
import Link from "next/link";

function getReadTimeNumber(readTime: string | null | undefined): string {
  if (!readTime) return "";
  const match = readTime.match(/\d+/);
  return match ? match[0] : readTime;
}

export function ArticleCard({ article }: { article: JoinedArticle }) {
  const imageUrl = article?.thumbnail?.url ?? article?.image;

  return (
    <article className="border rounded-lg overflow-hidden shadow-md transition-all duration-300 ease-in-out hover:shadow-xl hover:-translate-y-1">
      <div className="relative aspect-video">
        <Link href={`/${article.slug}`} className="block absolute inset-0">
          <Image
            src={imageUrl ?? "/image.png"}
            alt={article.title}
            fill
            className="object-cover"
          />
        </Link>
      </div>
      <div className="p-4">
        {article?.sponsored && (
          <span className="inline-block bg-yellow-100 text-yellow-800 text-xs font-semibold px-2 py-1 rounded mb-2">
            Sponsored
          </span>
        )}
        <h3 className="text-lg font-semibold mb-2">
          <Link
            href={`/${article.slug}`}
            className="hover:text-primary transition-colors"
          >
            {article.title}
          </Link>
        </h3>
        {/* <p className="text-sm text-gray-600 line-clamp-3 mb-2">
          {article?.summary}
        </p> */}
        <div className="text-xs text-gray-500">
          <span>
            {article?.author ? (
              <AuthorList
                mainAuthor={article?.author ?? undefined}
                contributors={article?.contributors ?? []}
              />
            ) : (
              "Techinika Team"
            )}{" "}
            •{" "}
          </span>
          <span>
            {formatDistanceToNow(
              new Date(article?.published_at ?? article?.created_at),
              {
                addSuffix: true,
              },
            )}{" "}
            • {getReadTimeNumber(article?.read_time)} min read
          </span>
        </div>
      </div>
    </article>
  );
}
