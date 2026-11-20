import { TrendingUp, Eye, ArrowRight } from "lucide-react";
import { JoinedArticle } from "@/types/article";
import Link from "next/link";
import Image from "next/image";

export const TopReadSection = ({
  articles = [],
}: {
  articles: JoinedArticle[];
}) => {
  const topArticles = articles ?? [];

  if (topArticles.length === 0) return null;

  return (
    <section className="bg-white py-14 border-b border-slate-200/70">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        <div className="flex items-end justify-between gap-4 mb-8 pb-4 border-b border-slate-200/70">
          <div className="flex items-center gap-3">
            <div className="p-2 bg-blue-50 text-primary rounded-lg border border-blue-100">
              <TrendingUp size={18} />
            </div>
            <div>
              <p className="text-xs font-semibold uppercase tracking-[0.14em] text-primary">
                Reader Favorites
              </p>
              <h2 className="text-2xl font-extrabold text-slate-950 tracking-tight">
                Most Read Stories
              </h2>
            </div>
          </div>
          <Link
            href="/categories/all"
            className="text-sm font-semibold text-primary hover:text-blue-700 inline-flex items-center gap-1.5 transition-colors shrink-0"
          >
            View all <ArrowRight size={15} />
          </Link>
        </div>

        <div className="grid grid-cols-1 sm:grid-cols-2 md:grid-cols-3 lg:grid-cols-5 gap-6">
          {topArticles.map((article, index) => (
            <Link
              key={article?.slug || index}
              href={`/${article?.slug}`}
              className="group flex flex-col"
            >
              <div className="relative aspect-16/10 mb-3 rounded-xl overflow-hidden bg-slate-100 border border-slate-200/70">
                <Image
                  src={
                    article?.thumbnail?.url ?? article?.image ?? "/techinika.png"
                  }
                  alt={article.title}
                  fill
                  referrerPolicy="no-referrer"
                  sizes="(max-width: 640px) 100vw, (max-width: 768px) 50vw, (max-width: 1024px) 33vw, 20vw"
                  className="object-cover group-hover:scale-105 transition-transform duration-500"
                />
                <div className="absolute top-2.5 left-2.5 px-2 py-0.5 bg-slate-950/85 text-white text-xs font-bold rounded-md tabular-nums">
                  {String(index + 1).padStart(2, "0")}
                </div>
              </div>

              <div className="flex flex-col grow">
                <div className="flex items-center gap-2 mb-1.5 text-xs">
                  <span className="font-semibold text-primary uppercase tracking-wider text-[11px]">
                    {article.category?.name || "Article"}
                  </span>
                  <span className="text-slate-300">·</span>
                  <span className="inline-flex items-center gap-1 font-medium text-slate-500 tabular-nums">
                    <Eye size={12} /> {(article?.views ?? 0).toLocaleString()}
                  </span>
                </div>

                <h3 className="text-[15px] font-bold text-slate-900 leading-snug line-clamp-2 group-hover:text-primary transition-colors">
                  {article.title}
                </h3>
              </div>
            </Link>
          ))}
        </div>
      </div>
    </section>
  );
};

export default TopReadSection;
