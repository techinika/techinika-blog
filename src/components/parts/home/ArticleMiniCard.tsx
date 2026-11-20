import { AuthorList } from "@/lib/AuthorFormatter";
import { JoinedArticle } from "@/types/article";
import clsx from "clsx";
import { User } from "lucide-react";
import Link from "next/link";
import Image from "next/image";

export const ArticleMiniCard = ({
  article,
  horizontal = false,
}: {
  article: JoinedArticle;
  horizontal?: boolean;
}) => (
  <article
    className={clsx(
      "group relative flex gap-3.5 rounded-xl transition-colors",
      horizontal ? "flex-col items-stretch" : "flex-row items-start",
    )}
  >
    <Link
      href={`/${article?.slug}`}
      aria-label={article.title}
      className={clsx(
        "block shrink-0",
        horizontal ? "w-full" : "w-24",
      )}
    >
      <div
        className={clsx(
          "relative overflow-hidden rounded-xl bg-slate-100 border border-slate-200/60",
          horizontal ? "w-full aspect-16/10" : "w-24 h-20",
        )}
      >
        {article?.thumbnail?.url ?? article?.image ? (
          <Image
            src={article?.thumbnail?.url ?? article?.image ?? "/techinika.png"}
            alt={article.title}
            fill
            referrerPolicy="no-referrer"
            sizes={horizontal ? "(max-width: 640px) 100vw, 280px" : "96px"}
            className="object-cover group-hover:scale-105 transition-transform duration-500"
          />
        ) : (
          <div className="w-full h-full flex items-center justify-center text-slate-400">
            <User size={24} />
          </div>
        )}
      </div>
    </Link>
    <div className="grow min-w-0">
      <h4 className="font-bold text-[15px] sm:text-base text-slate-900 line-clamp-2 leading-snug group-hover:text-primary transition-colors">
        <Link href={`/${article?.slug}`} className="focus:outline-none">
          {article.title}
        </Link>
      </h4>
      <p className="text-xs text-slate-500 mt-1.5 font-medium truncate">
        <AuthorList
          mainAuthor={article?.author ?? undefined}
          contributors={article?.contributors ?? []}
        />
      </p>
    </div>
  </article>
);
