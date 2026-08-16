import React from "react";
import clsx from "clsx";
import { User, ArrowRight } from "lucide-react";
import { JoinedArticle } from "@/types/article";
import Link from "next/link";
import Image from "next/image";
import { ArticleMiniCard } from "./ArticleMiniCard";
import { AuthorList } from "@/lib/AuthorFormatter";
import { sanitizeHtml } from "@/lib/sanitize";

export const PeopleSection = ({ articles }: { articles: JoinedArticle[] }) => {
  const peopleArticles = articles
    .filter((a) => a.category?.name?.toLowerCase() === "people")
    .slice(0, 7);

  if (peopleArticles.length === 0) return null;

  const featured = peopleArticles[0];
  const rightStack = peopleArticles.slice(1, 6);
  const bottomRow = peopleArticles.slice(4, 7);


  return (
    <section className="bg-white py-16 border-t border-b border-gray-100">
      <div className="max-w-7xl mx-auto px-4">
        <div className="flex justify-between items-end mb-8">
          <div>
            <h2 className="text-3xl font-black text-gray-900 tracking-tight uppercase">
              The <span className="text-primary">People</span>
            </h2>
            <p className="text-gray-500 mt-2">
              Highlighting the people shaping Rwanda and Africa's tech future
            </p>
          </div>
          <Link href="/categories/people">
            <button className="hidden md:flex items-center gap-2 text-sm font-bold text-primary hover:gap-3 transition-all">
              VIEW ALL PEOPLE <ArrowRight size={16} />
            </button>
          </Link>
        </div>

        <div className="grid grid-cols-1 lg:grid-cols-12 gap-8">
          <div className="lg:col-span-8 flex flex-col gap-8">
            <div className="relative group cursor-pointer overflow-hidden rounded-3xl bg-gray-900 aspect-video lg:aspect-auto lg:h-[450px]">
              {(featured?.thumbnail?.url || featured.image) && (
                <Image
                  src={featured?.thumbnail?.url || featured.image}
                  alt={featured.title}
                  fill
                  sizes="(max-width: 1024px) 100vw, 66vw"
                  className="object-cover opacity-70 group-hover:scale-105 transition-transform duration-700"
                />
              )}
              <div className="absolute inset-0 bg-linear-to-t from-black via-black/20 to-transparent" />
              <div className="absolute bottom-0 left-0 p-6 lg:p-10 text-white">
                <span className="bg-primary text-white text-[10px] font-bold px-3 py-1 rounded-full uppercase tracking-widest mb-4 inline-block">
                  Featured Builder
                </span>
                <Link href={`/${featured?.slug}`}>
                  <h3 className="text-2xl lg:text-4xl font-extrabold leading-tight mb-4 group-hover:underline decoration-primary underline-offset-4">
                    {featured.title}
                  </h3>
                </Link>
                <div
                  dangerouslySetInnerHTML={{
                    __html: sanitizeHtml(
                      featured.summary || featured.content?.substring(0, 120) || "",
                    ),
                  }}
                  className="text-gray-200 line-clamp-2 max-w-2xl text-sm lg:text-base mb-4 opacity-90"
                ></div>
                <div className="flex items-center gap-3">
                  <div className="w-8 h-8 rounded-full bg-primary/20 border border-primary/30 flex items-center justify-center">
                    <User size={14} className="text-primary" />
                  </div>
                  <AuthorList
                    mainAuthor={featured?.author ?? undefined}
                    contributors={featured?.contributors ?? []}
                  />
                </div>
              </div>
            </div>

            <div className="grid grid-cols-1 sm:grid-cols-3 gap-6">
              {bottomRow.map((article, idx) => (
                <ArticleMiniCard
                  key={idx}
                  article={article}
                  horizontal={true}
                />
              ))}
            </div>
          </div>

          <div className="lg:col-span-4 flex flex-col gap-6 border-l border-gray-100 lg:pl-8">
            <h3 className="text-xs font-bold text-gray-400 uppercase tracking-[0.2em] mb-2 px-2">
              Recent Profiles
            </h3>
            <div className="flex flex-col gap-6">
              {rightStack.map((article, idx) => (
                <ArticleMiniCard key={idx} article={article} />
              ))}
            </div>
            <Link href="/categories/people">
              <button className="md:hidden w-full py-4 mt-4 border-2 border-gray-100 rounded-xl text-sm font-bold text-gray-600">
                BROWSE ALL PROFILES
              </button>
            </Link>
          </div>
        </div>
      </div>
    </section>
  );
};
