import React from "react";
import { ArrowLeft, TrendingUp, Clock, User, Zap, Eye } from "lucide-react";
import Link from "next/link";
import Image from "next/image";
import { JoinedArticle } from "@/types/article";
import { AuthorList } from "@/lib/AuthorFormatter";

function stripHtml(html?: string | null): string {
  if (!html) return "";
  return html.replace(/<[^>]*>/g, " ").replace(/\s+/g, " ").trim();
}

export default function OneCategory({
  categoryName,
  categoryDescription,
  topArticles,
  latestArticles,
}: {
  categoryName: string;
  categoryDescription: string;
  topArticles: JoinedArticle[];
  latestArticles: JoinedArticle[];
}) {
  const hasArticles = topArticles.length > 0 || latestArticles.length > 0;

  return (
    <div className="min-h-screen bg-slate-50/60 pb-20">
      <header className="bg-slate-950 text-white py-14 sm:py-18 border-b border-slate-800">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <Link
            href="/categories/all"
            className="inline-flex items-center gap-2 text-blue-300 hover:text-white mb-6 transition-colors group text-xs font-semibold uppercase tracking-[0.14em]"
          >
            <ArrowLeft
              size={15}
              className="group-hover:-translate-x-1 transition-transform"
            />
            <span>All Categories</span>
          </Link>

          <h1 className="text-3xl sm:text-5xl font-extrabold mb-3 leading-tight tracking-tight">
            {categoryName} <span className="text-blue-400">Insights</span>
          </h1>
          <p className="text-slate-300 text-base sm:text-lg max-w-2xl leading-relaxed">
            {categoryDescription}
          </p>
        </div>
      </header>

      <main className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 mt-10">
        <div className="space-y-16">
          {topArticles.length > 0 && (
            <section>
              <div className="flex items-center gap-3 mb-7 pb-3 border-b border-slate-200">
                <div className="p-2 bg-amber-50 text-amber-600 rounded-lg border border-amber-100">
                  <TrendingUp size={18} />
                </div>
                <h2 className="text-xl sm:text-2xl font-bold text-slate-950 tracking-tight">
                  Most Popular Now
                </h2>
              </div>

              <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
                {topArticles.map((article) => (
                  <CategoryArticleCard
                    key={article?.slug}
                    article={article}
                    variant="featured"
                  />
                ))}
              </div>
            </section>
          )}

          {latestArticles.length > 0 && (
            <section>
              <div className="flex items-center gap-3 mb-7 pb-3 border-b border-slate-200">
                <div className="p-2 bg-blue-50 text-primary rounded-lg border border-blue-100">
                  <Clock size={18} />
                </div>
                <h2 className="text-xl sm:text-2xl font-bold text-slate-950 tracking-tight">
                  Latest Updates
                </h2>
              </div>

              <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
                {latestArticles.map((article) => (
                  <CategoryArticleCard
                    key={article.slug}
                    article={article}
                    variant="standard"
                  />
                ))}
              </div>
            </section>
          )}
        </div>

        {!hasArticles && (
          <div className="bg-white rounded-2xl p-12 sm:p-16 text-center border border-slate-200 mt-8">
            <div className="w-16 h-16 bg-slate-100 rounded-2xl flex items-center justify-center mx-auto mb-5">
              <Zap size={32} className="text-slate-400" />
            </div>
            <h2 className="text-2xl font-bold text-slate-900 mb-2">
              The collection is growing
            </h2>
            <p className="text-slate-600 max-w-md mx-auto">
              We haven&apos;t published any articles in{" "}
              <strong>{categoryName}</strong> yet. Stay tuned for expert
              insights coming soon.
            </p>
            <Link
              href="/categories/all"
              className="mt-7 inline-flex items-center justify-center bg-primary hover:bg-blue-700 text-white rounded-xl px-6 py-3 font-semibold transition-colors"
            >
              Explore Other Categories
            </Link>
          </div>
        )}
      </main>
    </div>
  );
}

function CategoryArticleCard({
  article,
  variant,
}: {
  article: JoinedArticle;
  variant: string;
}) {
  const summary = stripHtml(article?.summary);

  return (
    <article className="group relative bg-white rounded-2xl overflow-hidden border border-slate-200/80 shadow-xs hover:border-slate-300 hover:shadow-md transition-all duration-200 h-full flex flex-col">
      <div className="aspect-16/10 overflow-hidden relative bg-slate-100">
        <Image
          src={article?.thumbnail?.url ?? article?.image ?? "/techinika.png"}
          alt={article?.title}
          fill
          referrerPolicy="no-referrer"
          sizes="(max-width: 640px) 100vw, (max-width: 1024px) 50vw, 33vw"
          className="object-cover group-hover:scale-105 transition-transform duration-500"
        />
        {variant === "featured" && (
          <div className="absolute top-3 left-3 px-2.5 py-1 bg-slate-950/85 rounded-md text-[11px] font-semibold text-amber-300 uppercase tracking-wider flex items-center gap-1">
            <TrendingUp size={12} /> Trending
          </div>
        )}
      </div>

      <div className="p-5 grow flex flex-col">
        <div className="flex items-center gap-2 mb-2 text-[11px] font-semibold uppercase tracking-wider">
          <span className="text-primary">
            {article?.category?.name || "Topic"}
          </span>
          {article?.read_time && (
            <>
              <span className="text-slate-300">·</span>
              <span className="text-slate-500 font-medium normal-case tracking-normal">
                {article.read_time} min read
              </span>
            </>
          )}
        </div>

        <h3 className="text-lg font-bold text-slate-950 leading-snug group-hover:text-primary transition-colors mb-2 line-clamp-2">
          <Link
            href={`/${article?.slug}`}
            className="after:absolute after:inset-0 focus:outline-none"
          >
            {article?.title}
          </Link>
        </h3>

        {summary && (
          <p className="text-sm text-slate-600 line-clamp-2 leading-relaxed mb-4">
            {summary}
          </p>
        )}

        <div className="relative z-10 mt-auto pt-3.5 border-t border-slate-100 flex items-center justify-between gap-2 text-xs text-slate-500 font-medium">
          <div className="flex items-center gap-1.5 min-w-0">
            <User size={13} className="text-slate-400 shrink-0" />
            <span className="text-slate-700 font-semibold truncate">
              <AuthorList
                mainAuthor={article?.author ?? undefined}
                contributors={article?.contributors ?? []}
              />
            </span>
          </div>
          <div className="flex items-center gap-2.5 shrink-0 tabular-nums">
            <span className="flex items-center gap-1">
              <Eye size={12} /> {article.views.toLocaleString()}
            </span>
            <span>
              {new Date(
                article?.published_at ?? article?.created_at,
              ).toLocaleDateString("en-US", {
                month: "short",
                day: "numeric",
              })}
            </span>
          </div>
        </div>
      </div>
    </article>
  );
}
