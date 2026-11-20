import React from "react";
import { User, ArrowRight } from "lucide-react";
import { JoinedArticle } from "@/types/article";
import Link from "next/link";
import Image from "next/image";
import { ArticleMiniCard } from "./ArticleMiniCard";
import { AuthorList } from "@/lib/AuthorFormatter";

function stripHtml(html?: string | null): string {
  if (!html) return "";
  return html.replace(/<[^>]*>/g, " ").replace(/\s+/g, " ").trim();
}

export const PeopleSection = ({ articles }: { articles: JoinedArticle[] }) => {
  const peopleArticles = articles
    .filter((a) => a.category?.name?.toLowerCase() === "people")
    .slice(0, 7);

  if (peopleArticles.length === 0) return null;

  const featured = peopleArticles[0];
  const rightStack = peopleArticles.slice(1, 6);
  const bottomRow = peopleArticles.slice(4, 7);
  const featuredExcerpt = stripHtml(
    featured.summary || featured.content?.substring(0, 180) || "",
  );

  return (
    <section className="bg-white py-14 sm:py-16 border-t border-b border-slate-200/70">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        <div className="flex flex-col sm:flex-row sm:items-end justify-between gap-4 mb-8 pb-4 border-b border-slate-200/70">
          <div>
            <p className="text-xs font-semibold uppercase tracking-[0.14em] text-primary mb-1">
              Profiles & Interviews
            </p>
            <h2 className="text-2xl sm:text-3xl font-extrabold text-slate-950 tracking-tight">
              The People
            </h2>
            <p className="text-slate-600 mt-1.5 text-sm sm:text-base">
              Highlighting the builders shaping Rwanda and Africa&apos;s tech future.
            </p>
          </div>
          <Link
            href="/categories/people"
            className="hidden md:inline-flex items-center gap-1.5 text-sm font-semibold text-primary hover:text-blue-700 transition-colors shrink-0"
          >
            View all profiles <ArrowRight size={15} />
          </Link>
        </div>

        <div className="grid grid-cols-1 lg:grid-cols-12 gap-8">
          <div className="lg:col-span-8 flex flex-col gap-8">
            <article className="relative group overflow-hidden rounded-2xl bg-slate-950 min-h-[360px] sm:min-h-[420px] lg:h-[460px] flex flex-col justify-end shadow-sm">
              <Image
                src={featured?.thumbnail?.url || featured.image || "/techinika.png"}
                alt={featured.title}
                fill
                referrerPolicy="no-referrer"
                sizes="(max-width: 1024px) 100vw, 66vw"
                className="object-cover group-hover:scale-[1.03] transition-transform duration-700"
              />
              <div
                aria-hidden="true"
                className="absolute inset-0 bg-gradient-to-t from-slate-950 via-slate-950/80 to-slate-950/20"
              />
              <div
                aria-hidden="true"
                className="absolute inset-x-0 bottom-0 h-2/3 bg-gradient-to-t from-black/85 via-slate-950/55 to-transparent"
              />

              <div className="relative z-10 p-6 sm:p-8 lg:p-10 text-white">
                <span className="text-blue-300 text-xs font-semibold uppercase tracking-[0.14em] mb-2.5 inline-block">
                  Featured Builder
                </span>
                <h3 className="text-2xl sm:text-3xl lg:text-4xl font-extrabold leading-[1.16] tracking-tight mb-3">
                  <Link
                    href={`/${featured?.slug}`}
                    className="after:absolute after:inset-0 focus:outline-none group-hover:underline decoration-blue-300 underline-offset-4"
                  >
                    {featured.title}
                  </Link>
                </h3>
                {featuredExcerpt && (
                  <p className="text-slate-200 line-clamp-2 max-w-2xl text-sm sm:text-base leading-relaxed mb-4">
                    {featuredExcerpt}
                  </p>
                )}
                <div className="relative z-20 flex items-center gap-2.5 text-xs sm:text-sm text-slate-200 font-medium">
                  <div className="w-7 h-7 rounded-full bg-white/10 border border-white/20 flex items-center justify-center shrink-0">
                    <User size={13} className="text-blue-200" />
                  </div>
                  <AuthorList
                    mainAuthor={featured?.author ?? undefined}
                    contributors={featured?.contributors ?? []}
                  />
                </div>
              </div>
            </article>

            {bottomRow.length > 0 && (
              <div className="grid grid-cols-1 sm:grid-cols-3 gap-6">
                {bottomRow.map((article, idx) => (
                  <ArticleMiniCard
                    key={article.id || article.slug || idx}
                    article={article}
                    horizontal={true}
                  />
                ))}
              </div>
            )}
          </div>

          <div className="lg:col-span-4 flex flex-col gap-5 lg:border-l lg:border-slate-200/80 lg:pl-8">
            <h3 className="text-xs font-semibold text-slate-500 uppercase tracking-[0.14em]">
              Recent Profiles
            </h3>
            <div className="flex flex-col divide-y divide-slate-200/70">
              {rightStack.map((article, idx) => (
                <div key={article.id || article.slug || idx} className="py-3 first:pt-0 last:pb-0">
                  <ArticleMiniCard article={article} />
                </div>
              ))}
            </div>
            <Link
              href="/categories/people"
              className="md:hidden block text-center w-full py-3.5 mt-2 border border-slate-200 rounded-xl text-sm font-semibold text-slate-700 hover:bg-slate-50 transition-colors"
            >
              Browse all profiles
            </Link>
          </div>
        </div>
      </div>
    </section>
  );
};
