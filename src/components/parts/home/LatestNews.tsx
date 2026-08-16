import React from "react";
import { Clock, ChevronRight, ArrowRight } from "lucide-react";
import { JoinedArticle } from "@/types/article";
import Link from "next/link";
import Image from "next/image";
import { AuthorList } from "@/lib/AuthorFormatter";

export const LatestNewsSection = ({
  articles,
}: {
  articles: JoinedArticle[];
}) => {
  const latestFive = articles.slice(0, 5);
  if (latestFive.length === 0) return null;

  const featured = latestFive[0];
  const others = latestFive.slice(1);

  return (
    <section className="bg-white py-12 border-b border-gray-100">
      <div className="max-w-7xl mx-auto px-4">
        <div className="flex items-center justify-between mb-8">
          <div className="flex items-center gap-3">
            <span className="relative flex h-3 w-3">
              <span className="animate-ping absolute inline-flex h-full w-full rounded-full bg-red-400 opacity-75"></span>
              <span className="relative inline-flex rounded-full h-3 w-3 bg-red-500"></span>
            </span>
            <h2 className="text-xl font-black tracking-tight text-gray-900 uppercase">
              The Latest <span className="text-gray-400">/ 05</span>
            </h2>
          </div>
          <Link href="/categories/all">
            <button className="hidden sm:flex items-center gap-2 text-xs font-bold text-primary hover:gap-3 transition-all">
              VIEW ALL NEWS <ArrowRight size={14} />
            </button>
          </Link>
        </div>

        <div className="grid grid-cols-1 lg:grid-cols-12 gap-8">
          <div className="lg:col-span-7 group cursor-pointer">
            <div className="relative aspect-16/10 sm:aspect-video overflow-hidden rounded-2xl bg-gray-100">
              <Link href={`/${featured?.slug}`}>
                <Image
                  src={featured?.thumbnail?.url ?? featured.image ?? "/techinika.png"}
                  alt={featured.title}
                  fill
                  priority
                  sizes="(max-width: 1024px) 100vw, 58vw"
                  className="object-cover transition-transform duration-700 group-hover:scale-105"
                />
              </Link>
              <div className="absolute inset-0 bg-linear-to-t from-black/80 via-transparent to-transparent flex flex-col justify-end p-6 sm:p-10">
                <span className="bg-primary text-white text-[10px] font-bold px-3 py-1 rounded-full w-fit mb-4">
                  {featured.category?.name || "Featured"}
                </span>
                <Link href={`/${featured?.slug}`}>
                  <h3 className="text-2xl sm:text-4xl font-bold text-white leading-tight group-hover:underline decoration-primary">
                    {featured.title}
                  </h3>
                </Link>
                <div className="flex items-center gap-4 mt-4 text-gray-300 text-xs font-medium uppercase tracking-wider">
                  <span>
                    {new Date(featured.created_at).toLocaleDateString("en-US", {
                      month: "long",
                      day: "numeric",
                    })}
                  </span>
                  <span className="w-1.5 h-1.5 rounded-full bg-primary" />
                  <span>
                    By{" "}
                    <AuthorList
                      mainAuthor={featured?.author ?? undefined}
                      contributors={featured?.contributors ?? []}
                    />
                  </span>
                </div>
              </div>
            </div>
          </div>

          <div className="lg:col-span-5 flex flex-col gap-6">
            {others.map((article, idx) => (
              <div
                key={idx}
                className="flex gap-2 group cursor-pointer items-start"
              >
                <Link href={`/${article?.slug}`}>
                  <div className="relative w-20 h-20 sm:w-32 sm:h-20 shrink-0 overflow-hidden rounded-xl bg-gray-100">
                    <Image
                      src={article?.thumbnail?.url ?? article?.image ?? "/techinika.png"}
                      alt={article.title}
                      fill
                      sizes="80px"
                      className="object-cover transition-transform duration-500 group-hover:scale-110"
                    />
                  </div>
                </Link>
                <div className="flex flex-col justify-center">
                  <span className="text-[10px] font-bold text-primary uppercase tracking-widest mb-1">
                    {article.category?.name}
                  </span>
                  <Link href={`/${article?.slug}`}>
                    <h4 className="text-sm sm:text-base font-bold text-gray-900 leading-snug group-hover:text-primary transition-colors line-clamp-2">
                      {article.title}
                    </h4>
                  </Link>
                  <div className="flex items-center gap-2 mt-2 text-[10px] text-gray-400 font-semibold uppercase">
                    <Clock size={10} />
                    <span>
                      {new Date(article.created_at).toLocaleDateString()}
                    </span>
                  </div>
                </div>
              </div>
            ))}

            <Link href={`/categories/all`}>
              <button className="sm:hidden w-full py-4 border-2 border-gray-100 rounded-xl text-xs font-black text-gray-900 flex items-center justify-center gap-2">
                BROWSE ALL UPDATES <ChevronRight size={14} />
              </button>
            </Link>
          </div>
        </div>
      </div>
    </section>
  );
};
