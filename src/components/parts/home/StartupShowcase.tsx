import { ArrowRight, Building } from "lucide-react";
import { JoinedArticle } from "@/types/article";
import Link from "next/link";
import Image from "next/image";
import { AuthorList } from "@/lib/AuthorFormatter";

function stripHtml(html?: string | null): string {
  if (!html) return "";
  return html.replace(/<[^>]*>/g, " ").replace(/\s+/g, " ").trim();
}

export const StartupSection = ({
  articles = [],
}: {
  articles: JoinedArticle[];
}) => {
  const startupArticles =
    articles.length > 0
      ? articles
          .filter((a) => a.category?.name?.toLowerCase() === "startups")
          .slice(0, 6)
      : [];

  if (startupArticles.length === 0) return null;

  const hero = startupArticles[0];
  const gridItems = startupArticles.slice(1);
  const heroSummary = stripHtml(hero.summary);

  return (
    <section className="bg-slate-950 py-16 sm:py-20 overflow-hidden">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        <div className="flex flex-col md:flex-row md:items-end justify-between mb-10 gap-6 pb-6 border-b border-slate-800">
          <div className="space-y-2">
            <div className="flex items-center gap-2 text-blue-400 font-semibold tracking-[0.14em] text-xs uppercase">
              <Building size={15} />
              <span>Ecosystem Spotlight</span>
            </div>
            <h2 className="text-3xl sm:text-4xl font-extrabold text-white tracking-tight">
              The Startups
            </h2>
            <p className="text-slate-300 max-w-xl text-sm sm:text-base leading-relaxed">
              Tracking the innovations, disruptive products, and the builders
              shaping Africa&apos;s economic future.
            </p>
          </div>
          <Link
            href="/categories/startups"
            className="group inline-flex items-center gap-2.5 bg-slate-800 hover:bg-primary text-white border border-slate-700 hover:border-primary px-5 py-2.5 rounded-xl text-sm font-semibold transition-colors shrink-0 w-fit"
          >
            Explore all startups
            <ArrowRight
              size={16}
              className="group-hover:translate-x-1 transition-transform"
            />
          </Link>
        </div>

        <article className="relative group rounded-2xl overflow-hidden bg-slate-900 border border-slate-800 mb-10">
          <div className="grid lg:grid-cols-2">
            <div className="relative h-64 sm:h-80 lg:h-[440px] overflow-hidden bg-slate-950">
              <Image
                src={hero?.thumbnail?.url ?? hero.image ?? "/techinika.png"}
                fill
                referrerPolicy="no-referrer"
                sizes="(max-width: 1024px) 100vw, 50vw"
                className="object-cover group-hover:scale-[1.03] transition-transform duration-700"
                alt={hero.title}
              />
              <div
                aria-hidden="true"
                className="absolute inset-0 bg-gradient-to-r from-transparent via-transparent to-slate-900/40 hidden lg:block"
              />
            </div>

            <div className="p-6 sm:p-8 lg:p-12 flex flex-col justify-center">
              <div className="flex items-center gap-2.5 text-blue-400 mb-4">
                <span className="text-xs font-semibold uppercase tracking-[0.14em]">
                  Featured Story
                </span>
              </div>

              <h3 className="text-2xl lg:text-3xl font-extrabold text-white mb-4 leading-snug tracking-tight">
                <Link
                  href={`/${hero?.slug}`}
                  className="after:absolute after:inset-0 focus:outline-none group-hover:text-blue-300 transition-colors"
                >
                  {hero.title}
                </Link>
              </h3>

              {heroSummary && (
                <p className="text-slate-300 text-base mb-8 line-clamp-3 leading-relaxed">
                  {heroSummary}
                </p>
              )}

              <div className="relative z-10 flex items-center justify-between mt-auto pt-6 border-t border-slate-800">
                <div className="flex items-center gap-3">
                  <div className="w-9 h-9 rounded-full bg-primary/20 border border-primary/40 flex items-center justify-center text-blue-300 font-bold text-sm">
                    {hero.author?.name?.charAt(0) || "T"}
                  </div>
                  <div>
                    <p className="text-white font-semibold text-sm">
                      <AuthorList
                        mainAuthor={hero?.author ?? undefined}
                        contributors={hero?.contributors ?? []}
                      />
                    </p>
                    {(!hero.contributors || hero.contributors.length === 0) && (
                      <p className="text-slate-400 text-xs">
                        {hero?.author?.title ?? "Editorial Contributor"}
                      </p>
                    )}
                  </div>
                </div>
                <ArrowRight
                  size={18}
                  className="text-slate-400 group-hover:text-white group-hover:translate-x-1 transition-all"
                />
              </div>
            </div>
          </div>
        </article>

        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-5 gap-5">
          {gridItems.map((article, idx) => (
            <Link
              href={`/${article?.slug}`}
              key={article?.slug || idx}
              className="group bg-slate-900/90 border border-slate-800 hover:border-slate-600 rounded-2xl p-4 transition-all duration-200 flex flex-col"
            >
              <div className="relative aspect-16/10 rounded-xl overflow-hidden mb-3.5 bg-slate-950">
                <Image
                  src={
                    article?.thumbnail?.url ?? article?.image ?? "/techinika.png"
                  }
                  fill
                  referrerPolicy="no-referrer"
                  sizes="(max-width: 640px) 100vw, (max-width: 1024px) 50vw, 20vw"
                  className="object-cover group-hover:scale-105 transition-transform duration-500"
                  alt={article.title}
                />
              </div>
              <span className="text-[11px] font-semibold uppercase tracking-wider text-blue-400 mb-1.5">
                {article.category?.name || "Startups"}
              </span>
              <h4 className="text-white font-bold text-sm sm:text-[15px] leading-snug line-clamp-2 group-hover:text-blue-300 transition-colors">
                {article.title}
              </h4>
            </Link>
          ))}
        </div>
      </div>
    </section>
  );
};

export default StartupSection;
