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
  <div
    className={clsx(
      "group flex gap-4 items-center p-2 rounded-xl transition-all hover:bg-slate-50",
      horizontal ? "flex-col" : "flex-row",
    )}
  >
    <Link href={`/${article?.slug}`}>
      <div
        className={clsx(
          "relative overflow-hidden rounded-lg bg-gray-100 shrink-0",
          horizontal ? "w-full aspect-video" : "w-24 h-24",
        )}
      >
        {article?.thumbnail?.url ?? article?.image ? (
          <Image
            src={article?.thumbnail?.url ?? article?.image}
            alt={article.title}
            fill
            sizes="(max-width: 640px) 30vw, 160px"
            className="object-cover group-hover:scale-105 transition-transform duration-500"
          />
        ) : (
          <div className="w-full h-full flex items-center justify-center text-gray-400">
            <User size={32} />
          </div>
        )}
      </div>
    </Link>
    <div className="grow">
      <Link href={`/${article?.slug}`}>
        <h4 className="font-bold text-gray-900 line-clamp-2 leading-tight group-hover:text-primary transition-colors">
          {article.title}
        </h4>
      </Link>
      <p className="text-xs text-gray-500 mt-1 uppercase tracking-wider font-medium">
        <AuthorList
          mainAuthor={article?.author ?? undefined}
          contributors={article?.contributors ?? []}
        />
      </p>
    </div>
  </div>
);
