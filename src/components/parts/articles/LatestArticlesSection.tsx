import { ArrowRight, Clock } from "lucide-react";
import Link from "next/link";
import Image from "next/image";

function LatestArticlesSection({
  latestArticles,
  limit,
}: {
  latestArticles: any[];
  limit?: number;
}) {
  const displayArticles = limit
    ? latestArticles.slice(0, limit)
    : latestArticles;

  if (!displayArticles || displayArticles.length === 0) return null;

  return (
    <section className="w-full pt-4">
      <div className="flex flex-wrap items-end justify-between gap-4 mb-8">
        <div>
          <h2 className="text-2xl sm:text-3xl font-extrabold text-slate-950 tracking-tight">
            Latest Articles
          </h2>
          <p className="text-slate-600 text-sm sm:text-base mt-1">
            Explore the newest stories and analysis from Techinika.
          </p>
        </div>
        <Link
          href="/categories/all"
          className="hidden md:inline-flex items-center gap-1.5 text-sm text-primary font-semibold group hover:underline"
        >
          View All Stories
          <ArrowRight
            size={16}
            className="group-hover:translate-x-1 transition-transform"
          />
        </Link>
      </div>

      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-6">
        {displayArticles.map((article) => (
          <article
            key={article.slug}
            className="group relative bg-white rounded-2xl overflow-hidden shadow-xs border border-slate-200/80 hover:border-slate-300 hover:shadow-md transition-all duration-200 flex flex-col h-full"
          >
            <div className="relative aspect-16/10 overflow-hidden bg-slate-100">
              <Image
                src={
                  article?.thumbnail?.url ?? article?.image ?? "/techinika.png"
                }
                alt={article.title}
                fill
                referrerPolicy="no-referrer"
                sizes="(max-width: 640px) 100vw, (max-width: 1024px) 50vw, 33vw"
                className="object-cover group-hover:scale-105 transition-transform duration-500"
              />
            </div>

            <div className="p-5 flex flex-col grow">
              <div className="flex items-center gap-2 text-[11px] font-semibold uppercase tracking-wider mb-2">
                <span className="text-primary">
                  {article?.category?.name ?? "Article"}
                </span>
                {article?.read_time && (
                  <>
                    <span className="text-slate-300">·</span>
                    <span className="text-slate-500 font-medium normal-case tracking-normal inline-flex items-center gap-1">
                      <Clock size={12} /> {article.read_time} min read
                    </span>
                  </>
                )}
              </div>

              <h3 className="text-lg font-bold text-slate-950 group-hover:text-primary transition-colors mb-4 line-clamp-2 leading-snug">
                <Link
                  href={`/${article.slug}`}
                  className="after:absolute after:inset-0 focus:outline-none"
                >
                  {article.title}
                </Link>
              </h3>

              <span className="mt-auto text-xs font-semibold text-primary inline-flex items-center gap-1.5">
                Read Article <ArrowRight size={14} />
              </span>
            </div>
          </article>
        ))}
      </div>

      <div className="mt-8 text-center md:hidden">
        <Link
          href="/categories/all"
          className="w-full py-3.5 bg-white border border-slate-200 rounded-xl text-slate-700 font-semibold text-sm flex items-center justify-center gap-1.5 hover:bg-slate-50 transition-colors"
        >
          View All Articles <ArrowRight size={15} />
        </Link>
      </div>
    </section>
  );
}

export default LatestArticlesSection;
