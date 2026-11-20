import { ArrowRight } from "lucide-react";
import Link from "next/link";
import { JoinedArticle } from "@/types/article";
import { AuthorList } from "@/lib/AuthorFormatter";

function getReadTimeNumber(readTime: string | null | undefined): string {
  if (!readTime) return "";
  const match = readTime.match(/\d+/);
  return match ? match[0] : readTime;
}

export function NextArticleLink({ article }: { article: JoinedArticle | null }) {
  if (!article) return null;
  const readTime = getReadTimeNumber(article.read_time);

  return (
    <article className="group relative bg-white p-5 sm:p-6 rounded-2xl my-10 border border-slate-200/80 shadow-xs hover:border-slate-300 hover:shadow-md flex items-center justify-between gap-4 transition-all duration-200">
      <div className="flex-1 min-w-0">
        <p className="text-xs font-semibold uppercase tracking-[0.14em] text-primary mb-1.5">
          Up Next
        </p>
        <h4 className="text-lg sm:text-xl font-bold text-slate-950 leading-snug group-hover:text-primary transition-colors">
          <Link
            href={`/${article.slug}`}
            className="after:absolute after:inset-0 focus:outline-none"
          >
            {article.title}
          </Link>
        </h4>
        <p className="relative z-10 text-xs sm:text-sm text-slate-500 mt-2 font-medium">
          By{" "}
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
          {readTime ? ` · ${readTime} min read` : ""}
        </p>
      </div>
      <div className="w-10 h-10 rounded-xl bg-slate-50 border border-slate-200 flex items-center justify-center shrink-0 text-primary group-hover:bg-primary group-hover:text-white group-hover:border-primary transition-colors">
        <ArrowRight className="h-5 w-5" />
      </div>
    </article>
  );
}
