import React from "react";
import { Clock, ArrowRight } from "lucide-react";
import { JoinedArticle } from "@/types/article";
import Link from "next/link";
import Image from "next/image";
import { AuthorList } from "@/lib/AuthorFormatter";
import { safeFormatDate } from "@/lib/utils";

function stripHtml(html?: string | null): string {
  if (!html) return "";
  return html.replace(/<[^>]*>/g, " ").replace(/\s+/g, " ").trim();
}

function getReadTimeText(readTime?: string | null): string {
  if (!readTime) return "";
  const match = readTime.match(/\d+/);
  return match ? `${match[0]} min read` : readTime;
}

export const LatestNewsSection = ({
  articles,
}: {
  articles: JoinedArticle[];
}) => {
  const latestFive = articles.slice(0, 5);
  if (latestFive.length === 0) return null;

  const featured = latestFive[0];
  const others = latestFive.slice(1);
  const featuredSummary = stripHtml(featured.summary);
  const featuredReadTime = getReadTimeText(featured.read_time);

  return (
    <section className="bg-white py-10 sm:py-14">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        <div className="flex items-end justify-between gap-4 mb-7">
          <div>
            <p className="text-xs font-semibold uppercase tracking-[0.14em] text-primary mb-1">
              Front Page
            </p>
            <h2 className="text-2xl sm:text-3xl font-extrabold tracking-tight text-slate-950">
              Latest Stories
            </h2>
          </div>
          <Link
            href="/categories/all"
            className="inline-flex items-center gap-1.5 text-sm font-semibold text-primary hover:text-blue-700 transition-colors shrink-0"
          >
            All articles <ArrowRight size={15} />
          </Link>
        </div>

        <div className="grid grid-cols-1 lg:grid-cols-12 gap-8 lg:gap-10 items-start">
          {/* Featured First Story Card */}
          <article className="lg:col-span-7 group relative overflow-hidden rounded-2xl bg-slate-950 min-h-[360px] sm:min-h-[430px] lg:min-h-[480px] flex flex-col justify-end shadow-sm">
            <Image
              src={featured?.thumbnail?.url ?? featured.image ?? "/techinika.png"}
              alt={featured.title}
              fill
              priority
              referrerPolicy="no-referrer"
              sizes="(max-width: 1024px) 100vw, 58vw"
              className="object-cover transition-transform duration-700 group-hover:scale-[1.03]"
            />

            {/* High-contrast directional scrim ensures crisp white text over bright imagery */}
            <div
              aria-hidden="true"
              className="absolute inset-0 bg-gradient-to-t from-slate-950 via-slate-950/80 to-slate-950/15"
            />
            <div
              aria-hidden="true"
              className="absolute inset-x-0 bottom-0 h-2/3 bg-gradient-to-t from-black/85 via-slate-950/55 to-transparent"
            />

            <div className="relative z-10 p-6 sm:p-8 lg:p-10 flex flex-col justify-end">
              <div className="flex flex-wrap items-center gap-2 text-xs font-semibold uppercase tracking-[0.14em] text-blue-300 mb-3">
                <span>{featured.category?.name || "Featured"}</span>
                {featuredReadTime && (
                  <>
                    <span className="text-slate-400">·</span>
                    <span className="text-slate-200 font-medium normal-case tracking-normal">
                      {featuredReadTime}
                    </span>
                  </>
                )}
              </div>

              <h3 className="text-2xl sm:text-3xl lg:text-[2.15rem] font-extrabold text-white leading-[1.18] tracking-tight mb-3">
                <Link
                  href={`/${featured?.slug}`}
                  className="after:absolute after:inset-0 focus:outline-none group-hover:underline decoration-blue-300 underline-offset-4"
                >
                  {featured.title}
                </Link>
              </h3>

              {featuredSummary && (
                <p className="text-slate-200 text-sm sm:text-base leading-relaxed line-clamp-2 max-w-2xl mb-4">
                  {featuredSummary}
                </p>
              )}

              <div className="relative z-20 flex flex-wrap items-center gap-x-2.5 gap-y-1 text-xs sm:text-sm text-slate-200 font-medium">
                <span>
                  By{" "}
                  <span className="text-white font-semibold">
                    <AuthorList
                      mainAuthor={featured?.author ?? undefined}
                      contributors={featured?.contributors ?? []}
                    />
                  </span>
                </span>
                <span className="text-slate-400">·</span>
                <time dateTime={featured.published_at ?? featured.created_at}>
                  {safeFormatDate(
                    featured.published_at ?? featured.created_at,
                    {
                      month: "short",
                      day: "numeric",
                      year: "numeric",
                    },
                    "",
                  )}
                </time>
              </div>
            </div>
          </article>

          {/* Secondary Latest Stories List */}
          <div className="lg:col-span-5 flex flex-col divide-y divide-slate-200/80">
            {others.map((article) => {
              const readTime = getReadTimeText(article.read_time);
              return (
                <article
                  key={article.id || article.slug}
                  className="group relative flex gap-4 py-4 first:pt-0 last:pb-0 items-start"
                >
                  <div className="relative w-24 h-20 sm:w-32 sm:h-24 shrink-0 overflow-hidden rounded-xl bg-slate-100 border border-slate-200/60">
                    <Image
                      src={
                        article?.thumbnail?.url ??
                        article?.image ??
                        "/techinika.png"
                      }
                      alt={article.title}
                      fill
                      referrerPolicy="no-referrer"
                      sizes="(max-width: 640px) 96px, 128px"
                      className="object-cover transition-transform duration-500 group-hover:scale-105"
                    />
                  </div>
                  <div className="flex flex-col min-w-0 flex-1">
                    <div className="flex items-center gap-2 text-[11px] font-semibold uppercase tracking-wider text-primary mb-1">
                      <span>{article.category?.name || "News"}</span>
                    </div>
                    <h4 className="text-base font-bold text-slate-900 leading-snug group-hover:text-primary transition-colors line-clamp-2">
                      <Link
                        href={`/${article?.slug}`}
                        className="after:absolute after:inset-0 focus:outline-none"
                      >
                        {article.title}
                      </Link>
                    </h4>
                    <div className="flex flex-wrap items-center gap-2 mt-2 text-xs text-slate-500 font-medium">
                      <span className="inline-flex items-center gap-1">
                        <Clock size={12} />
                        {safeFormatDate(
                          article.published_at ?? article.created_at,
                          {
                            month: "short",
                            day: "numeric",
                          },
                          "",
                        )}
                      </span>
                      {readTime && (
                        <>
                          <span className="text-slate-300">·</span>
                          <span>{readTime}</span>
                        </>
                      )}
                    </div>
                  </div>
                </article>
              );
            })}

            <div className="pt-5 sm:hidden">
              <Link
                href="/categories/all"
                className="w-full py-3 px-4 border border-slate-200 rounded-xl text-sm font-semibold text-slate-800 flex items-center justify-center gap-2 hover:bg-slate-50 transition-colors"
              >
                Browse all stories <ArrowRight size={15} />
              </Link>
            </div>
          </div>
        </div>
      </div>
    </section>
  );
};
