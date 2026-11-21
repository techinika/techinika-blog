import { AuthorList } from "@/lib/AuthorFormatter";
import { parseSafeDate } from "@/lib/utils";
import { JoinedArticle } from "@/types/article";
import { formatDistanceToNow } from "date-fns";
import Image from "next/image";
import Link from "next/link";

function getReadTimeNumber(readTime: string | null | undefined): string {
  if (!readTime) return "";
  const match = readTime.match(/\d+/);
  return match ? match[0] : readTime;
}

function stripHtml(html?: string | null): string {
  if (!html) return "";
  return html.replace(/<[^>]*>/g, " ").replace(/\s+/g, " ").trim();
}

export function ArticleCard({ article }: { article: JoinedArticle }) {
  const imageUrl = article?.thumbnail?.url ?? article?.image;
  const summary = stripHtml(article?.summary);
  const readTime = getReadTimeNumber(article?.read_time);

  return (
    <article className="group relative bg-white border border-slate-200/80 rounded-2xl overflow-hidden shadow-xs transition-all duration-200 hover:border-slate-300 hover:shadow-md flex flex-col h-full">
      <div className="relative aspect-16/10 bg-slate-100 overflow-hidden">
        <Image
          src={imageUrl ?? "/techinika.png"}
          alt={article.title}
          fill
          referrerPolicy="no-referrer"
          sizes="(max-width: 640px) 100vw, (max-width: 1024px) 50vw, 33vw"
          className="object-cover transition-transform duration-500 group-hover:scale-105"
        />
      </div>
      <div className="p-5 flex flex-col grow">
        <div className="flex flex-wrap items-center gap-2 text-[11px] font-semibold uppercase tracking-wider mb-2">
          {article?.category?.name && (
            <span className="text-primary">{article.category.name}</span>
          )}
          {article?.sponsored && (
            <span className="text-amber-700">· Sponsored</span>
          )}
          {readTime && (
            <span className="text-slate-500 font-medium normal-case tracking-normal">
              {article?.category?.name || article?.sponsored ? "· " : ""}
              {readTime} min read
            </span>
          )}
        </div>

        <h3 className="text-lg font-bold text-slate-950 leading-snug mb-2 group-hover:text-primary transition-colors line-clamp-2">
          <Link
            href={`/${article.slug}`}
            className="after:absolute after:inset-0 focus:outline-none"
          >
            {article.title}
          </Link>
        </h3>

        {summary && (
          <p className="text-sm text-slate-600 line-clamp-2 leading-relaxed mb-4">
            {summary}
          </p>
        )}

        <div className="relative z-10 mt-auto pt-3.5 border-t border-slate-100 flex flex-wrap items-center gap-x-2 gap-y-1 text-xs text-slate-500 font-medium">
          <span className="text-slate-700 font-semibold">
            {article?.author ? (
              <AuthorList
                mainAuthor={article?.author ?? undefined}
                contributors={article?.contributors ?? []}
              />
            ) : (
              "Techinika Team"
            )}
          </span>
          <span className="text-slate-300">·</span>
          <span>
            {(() => {
              const pubDate = parseSafeDate(article?.published_at ?? article?.created_at);
              return pubDate
                ? formatDistanceToNow(pubDate, { addSuffix: true })
                : "Recently";
            })()}
          </span>
        </div>
      </div>
    </article>
  );
}
