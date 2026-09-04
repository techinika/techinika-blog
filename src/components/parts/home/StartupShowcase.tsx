
import {
  User,
  ArrowRight,
  Rocket,
  Calendar,
  ChevronRight,
  Building,
} from "lucide-react";
import { JoinedArticle } from "@/types/article";
import Link from "next/link";
import Image from "next/image";
import { AuthorList } from "@/lib/AuthorFormatter";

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

  return (
    <section className="bg-[#0f172a] py-20 font-sans overflow-hidden">
      <div className="max-w-7xl mx-auto px-4">
        <div className="flex flex-col md:flex-row md:items-end justify-between mb-12 gap-6">
          <div className="space-y-2">
            <div className="flex items-center gap-2 text-primary font-bold tracking-widest text-xs uppercase">
              <Building size={16} />
              <span>Ecosystem Spotlight</span>
            </div>
            <h2 className="text-4xl md:text-5xl font-black text-white tracking-tighter uppercase">
              The{" "}
              <span className="text-primary underline decoration-4 underline-offset-8">
                Startups
              </span>
            </h2>
            <p className="text-slate-400 max-w-xl text-lg">
              Tracking the innovations, disruptive products, and the builders
              shaping Africa's economic future.
            </p>
          </div>
          <Link
            href="/categories/startups"
            className="group flex items-center gap-3 bg-slate-800 hover:bg-primary/80 text-white px-6 py-3 rounded-full text-sm font-bold transition-all duration-300"
          >
            EXPLORE THE DIRECTORY
            <ArrowRight
              size={18}
              className="group-hover:translate-x-1 transition-transform"
            />
          </Link>
        </div>

        <div className="relative group rounded-[4px] overflow-hidden bg-slate-800 border border-slate-700 shadow-2xl mb-12">
          <div className="grid lg:grid-cols-2">
            <div className="relative h-64 lg:h-[480px] overflow-hidden">
              <Image
                src={hero?.thumbnail?.url ?? hero.image ?? "/techinika.png"}
                fill
                sizes="(max-width: 1024px) 100vw, 50vw"
                className="object-cover group-hover:scale-105 transition-transform duration-1000"
                alt={hero.title}
              />
              <div className="absolute inset-0 bg-linear-to-r from-[#0f172a]/80 to-transparent hidden lg:block" />
            </div>
            <div className="p-8 lg:p-12 flex flex-col justify-center">
              <div className="flex items-center gap-3 text-primary mb-6">
                <span className="h-px w-8 bg-primary" />
                <span className="text-xs font-bold uppercase tracking-widest">
                  Must Read Article
                </span>
              </div>
              <Link href={`/${hero?.slug}`}>
                <h3 className="text-2xl lg:text-4xl font-bold text-white mb-6 leading-tight group-hover:text-primary transition-colors">
                  {hero.title}
                </h3>
              </Link>
              <p className="text-slate-300 text-lg mb-8 line-clamp-3 font-light leading-relaxed">
                {hero.summary}
              </p>
              <div className="flex items-center justify-between mt-auto pt-8 border-t border-slate-700/50">
                <div className="flex items-center gap-3">
                  <div className="w-10 h-10 rounded-full bg-primary flex items-center justify-center text-white font-bold">
                    {hero.author?.name?.charAt(0) || "S"}
                  </div>
                  <div>
                    <p className="text-white font-bold text-sm">
                      <AuthorList
                        mainAuthor={hero?.author ?? undefined}
                        contributors={hero?.contributors ?? []}
                      />{" "}
                    </p>
                    {hero.contributors &&
                    hero?.contributors?.length > 0 ? null : (
                      <p className="text-slate-500 text-xs">
                        {hero?.author?.title ?? "Principal Contributor"}
                      </p>
                    )}
                  </div>
                </div>
                <ChevronRight className="text-slate-500 group-hover:text-white transition-colors" />
              </div>
            </div>
          </div>
        </div>

        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-5 gap-6">
          {gridItems.map((article, idx) => (
            <Link href={`/${article?.slug}`} key={article?.slug || idx}>
              <div className="group relative bg-slate-800/40 border border-slate-700/50 rounded-2xl p-4 hover:bg-slate-800 hover:border-primary/50 transition-all duration-300">
                <div className="relative aspect-square rounded-xl overflow-hidden mb-4">
                  <Image
                    src={
                      (article?.thumbnail?.url ?? article?.image) ||
                      "https://images.unsplash.com/photo-1559136555-9303baea8ebd?auto=format&fit=crop&q=80&w=400"
                    }
                    fill
                    sizes="(max-width: 640px) 50vw, (max-width: 1024px) 33vw, 20vw"
                    className="object-cover grayscale group-hover:grayscale-0 transition-all duration-500"
                    alt={article.title}
                  />
                </div>
                <h4 className="text-white font-bold text-sm leading-snug line-clamp-2 group-hover:text-blue-300">
                  {article.title}
                </h4>
                <div className="mt-4 flex items-center justify-between text-[10px] text-slate-500 font-bold uppercase tracking-tighter">
                  <span>{article.category?.name}</span>
                  <span className="bg-slate-700/50 px-2 py-0.5 rounded text-primary tracking-normal capitalize font-normal italic">
                    Analysis
                  </span>
                </div>
              </div>
            </Link>
          ))}
        </div>
      </div>
    </section>
  );
};

export default StartupSection;
