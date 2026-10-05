import React from "react";
import {
  TrendingUp,
  Calendar,
  User,
  Zap,
  Eye,
  BookOpenText,
} from "lucide-react";
import Link from "next/link";
import Image from "next/image";
import { JoinedArticle } from "@/types/article";
import { AuthorList } from "@/lib/AuthorFormatter";
import { Breadcrumb } from "@/components/ui/breadcrumb";
import CategorySidebarNav from "@/components/parts/articles/CategorySidebarNav";
import PaginationBar from "@/components/ui/pagination-bar";

interface CategoryItem {
  id: string;
  name: string;
  created_at?: string;
}

export default function OneCategory({
  categoryName,
  categoryDescription,
  topArticles,
  latestArticles,
  categories = [],
  currentSlug,
  page = 1,
}: {
  categoryName: string;
  categoryDescription: string;
  topArticles: JoinedArticle[];
  latestArticles: JoinedArticle[];
  categories?: CategoryItem[];
  currentSlug?: string;
  page?: number;
}) {
  const allArticles = [...topArticles, ...latestArticles];
  const PER_PAGE = 9;
  const pageCount = Math.max(1, Math.ceil(allArticles.length / PER_PAGE));
  const currentPage = Math.min(page, pageCount);
  const pagedArticles = allArticles.slice(
    (currentPage - 1) * PER_PAGE,
    currentPage * PER_PAGE,
  );

  return (
    <div className="min-h-screen bg-gray-50">
      <div className="max-w-[1400px] mx-auto px-4 py-6">
        <Breadcrumb
          crumbs={[
            { label: "Categories", href: "/categories/all" },
            { label: categoryName },
          ]}
        />

        <header className="mt-4 mb-6">
          <h1 className="flex items-center gap-2 text-2xl font-extrabold text-gray-900">
            <BookOpenText className="size-6 text-primary" />
            {categoryName}
          </h1>
          <p className="mt-1 max-w-2xl text-sm text-gray-500">
            {categoryDescription}
            {allArticles.length > 0 && ` · ${allArticles.length} articles`}
          </p>
        </header>

        <div className="grid gap-8 lg:grid-cols-[240px_minmax(0,1fr)]">
          <aside className="hidden lg:block" aria-label="Categories">
            <CategorySidebarNav categories={categories} currentSlug={currentSlug} />
          </aside>

          <div>
            {pagedArticles.length > 0 ? (
              <>
                <div className="grid grid-cols-1 md:grid-cols-2 xl:grid-cols-3 gap-6">
                  {pagedArticles.map((article: any) => (
                    <CategoryArticleCard
                      key={article?.slug}
                      article={article}
                      variant="standard"
                    />
                  ))}
                </div>

                <PaginationBar
                  basePath={`/categories/${currentSlug}`}
                  currentPage={currentPage}
                  pageCount={pageCount}
                />
              </>
            ) : (
              <div className="bg-white rounded-xl p-20 text-center border border-gray-200">
                <div className="w-20 h-20 bg-gray-50 rounded-full flex items-center justify-center mx-auto mb-6">
                  <Zap size={40} className="text-gray-300" />
                </div>
                <h2 className="text-2xl font-bold text-gray-800 mb-2">
                  The collection is growing
                </h2>
                <p className="text-gray-500 max-w-sm mx-auto">
                  We haven't published any articles in{" "}
                  <strong>{categoryName}</strong> yet. Stay tuned for expert
                  insights coming soon!
                </p>
                <Link href="/categories/all">
                  <button className="mt-8 bg-primary hover:bg-primary/90 text-white rounded-lg px-8 py-4 font-bold border-none cursor-pointer transition-all">
                    Explore Other Categories
                  </button>
                </Link>
              </div>
            )}
          </div>
        </div>
      </div>
    </div>
  );
}

export function CategoryArticleCard({
  article,
  variant,
}: {
  article: JoinedArticle;
  variant: string;
}) {
  return (
    <div className="group cursor-pointer">
      <div className="bg-white rounded-xl overflow-hidden border border-gray-200 hover:border-blue-200 hover:shadow-md transition-all duration-300 h-full flex flex-col">
        <Link href={`/${article?.slug}`} className="aspect-16/10 overflow-hidden relative block">
          <Image
            src={article?.thumbnail?.url ?? article?.image ?? "/techinika.png"}
            alt={article?.title}
            fill
            sizes="(max-width: 640px) 100vw, (max-width: 1024px) 50vw, 33vw"
            className="object-cover group-hover:scale-105 transition-transform duration-700"
          />
          {variant === "featured" && (
            <div className="absolute top-4 left-4 px-3 py-1 bg-amber-500/90 backdrop-blur-md rounded-full text-[10px] font-black text-white uppercase tracking-widest shadow-lg flex items-center gap-1">
              <TrendingUp size={10} /> Trending
            </div>
          )}
        </Link>

        <div className="p-4 grow flex flex-col">
          <div className="flex items-center gap-2 mb-3">
            <span className="px-2 py-0.5 bg-blue-50 text-primary text-[10px] font-bold uppercase tracking-wider rounded">
              {article?.category?.name || "Topic"}
            </span>
            <span className="text-[10px] text-gray-400 font-bold">•</span>
            <span className="text-[10px] text-gray-400 font-bold uppercase tracking-wider">
              {article?.read_time} Min Read
            </span>
          </div>

          <h3 className="text-lg font-bold text-gray-900 leading-snug group-hover:text-primary transition-colors mb-4 line-clamp-2">
            <Link href={`/${article?.slug}`}>{article?.title}</Link>
          </h3>

          <div className="mt-auto pt-4 border-t border-gray-100 flex items-center justify-between">
            <div className="flex items-center gap-2">
              <div className="w-6 h-6 rounded-full bg-gray-100 flex items-center justify-center text-gray-400">
                <User size={12} />
              </div>
              <span className="text-xs font-semibold text-gray-600">
                <AuthorList
                  mainAuthor={article?.author ?? undefined}
                  contributors={article?.contributors ?? []}
                />
              </span>
            </div>
            <div className="flex items-center gap-2 text-xs text-gray-400 font-medium">
              <span className="flex items-center gap-1">
                <Eye size={12} /> {article.views.toLocaleString()}
              </span>
              <span className="flex items-center gap-1">
                <Calendar size={12} />
                {new Date(article?.published_at ?? article?.created_at).toLocaleDateString(undefined, {
                  month: "short",
                  day: "numeric",
                })}
              </span>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}
