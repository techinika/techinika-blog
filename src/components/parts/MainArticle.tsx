"use client";

// components/main-article-card.tsx
import Image from "next/image";
import Link from "next/link";
import { Badge } from "@/components/ui/badge";
import { JoinedArticle } from "@/types/article";
import { formatDistanceToNow } from "date-fns";

export function MainArticleCard({ article }: { article: JoinedArticle }) {
  return (
    <article className="rounded-lg overflow-hidden border shadow-lg transition-all duration-300 ease-in-out hover:shadow-xl hover:scale-[1.01]">
      <Link href={`/${article.slug}`}>
        <div className="grid grid-cols-1 md:grid-cols-2 gap-0">
          <div className="relative w-full aspect-video md:aspect-[3/2]">
            <Image
              src={article.image ?? "/image.png"}
              alt={article.title}
              fill
              className="object-cover"
            />
          </div>
          {/* Text Content */}
          <div className="p-6 flex flex-col justify-center">
            <Badge variant="secondary" className="w-fit mb-2">
              {article?.category?.name}
            </Badge>
            <h1 className="text-3xl md:text-4xl font-bold mb-2 hover:text-primary transition-colors">
              {article.title}
            </h1>
            <p className="text-gray-600 mb-4 line-clamp-3">
              {article.summary}
              ...
            </p>
            <div className="flex items-center text-sm text-gray-500">
              <span>
                {article?.author ? (
                  <Link href={`/author/${article?.author?.username}`}>
                    {article?.author?.name}
                  </Link>
                ) : (
                  "Techinika Team"
                )}
              </span>

              <span className="mx-1">•</span>
              <span>
                {formatDistanceToNow(article?.created_at, { addSuffix: true })}
              </span>
              <span className="mx-1">•</span>
              <span>{article?.read_time} minutes read</span>
            </div>
          </div>
        </div>
      </Link>
    </article>
  );
}
