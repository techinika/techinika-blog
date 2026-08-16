
import { ArrowRight, Clock } from "lucide-react";
import Link from "next/link";
import Image from "next/image";

function LatestArticlesSection({ latestArticles, limit }: { latestArticles: any[]; limit?: number }) {
  const displayArticles = limit ? latestArticles.slice(0, limit) : latestArticles;
  
  return (
    <section className="max-w-7xl p-6 mx-auto mt-24 border-t border-slate-200 pt-16">
      <div className="flex items-center justify-between mb-10">
        <div>
          <h2 className="text-3xl font-black text-slate-900">
            Latest Articles
          </h2>
          <p className="text-slate-500 mt-2">
            Explore the newest stories from our digital laboratory.
          </p>
        </div>
        <Link href="/categories/all">
          <button className="hidden md:flex items-center gap-2 text-primary font-bold group">
            View More
            <ArrowRight
              size={18}
              className="group-hover:translate-x-1 transition-transform"
            />
          </button>
        </Link>
      </div>

      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-8">
        {displayArticles.map((article) => (
          <div
            key={article.slug}
            className="group bg-white rounded-3xl overflow-hidden shadow-sm border border-slate-100 hover:shadow-md transition-shadow"
          >
            <div className="relative h-48 overflow-hidden">
              <Image
                src={article?.thumbnail?.url ?? article?.image ?? "/techinika.png"}
                alt={article.title}
                fill
                sizes="(max-width: 640px) 100vw, (max-width: 1024px) 50vw, 33vw"
                className="object-cover group-hover:scale-110 transition-transform duration-500"
              />
              <div className="absolute top-4 left-4">
                <span className="bg-white/90 backdrop-blur px-3 py-1 rounded-lg text-xs font-bold text-primary uppercase">
                  {article?.category?.name ?? "ARTICLE"}
                </span>
              </div>
            </div>
            <div className="p-6">
              <div className="flex items-center gap-4 text-slate-400 text-xs mb-3">
                <span className="flex items-center gap-1">
                  <Clock size={12} /> {article?.read_time} min read
                </span>
              </div>
              <Link href={`/${article.slug}`}>
                <h3 className="text-lg font-bold text-slate-900 group-hover:text-primary/80 transition-colors mb-4 line-clamp-2">
                  {article.title}
                </h3>
              </Link>
              <Link href={`/${article.slug}`}>
                <button className="text-sm font-bold text-slate-600 group-hover:text-primary/80 flex items-center gap-2">
                  Read Article <ArrowRight size={16} />
                </button>
              </Link>
            </div>
          </div>
        ))}
      </div>

      <div className="mt-12 text-center md:hidden">
        <button className="w-full py-4 bg-white border border-slate-200 rounded-2xl text-slate-600 font-bold">
          View All Articles
        </button>
      </div>
    </section>
  );
}

export default LatestArticlesSection;
