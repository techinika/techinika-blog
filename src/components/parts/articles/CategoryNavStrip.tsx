import Link from "next/link";
import { Category } from "@/types/article";
import { generateSlug } from "@/lib/utils";
import { ChevronRight, Layers } from "lucide-react";

interface CategoryNavStripProps {
  categories: Category[];
  articleCounts?: Record<string, number>;
  totalCount?: number;
  activeSlug: string;
  variant?: "sidebar" | "strip";
  className?: string;
}

export function CategoryNavStrip({
  categories,
  articleCounts = {},
  totalCount = 0,
  activeSlug,
  variant = "sidebar",
  className = "",
}: CategoryNavStripProps) {
  if (variant === "strip") {
    return (
      <nav
        aria-label="Browse categories"
        className={`bg-white border border-slate-200/80 rounded-2xl p-3 sm:p-4 shadow-xs ${className}`}
      >
        <div className="flex flex-wrap items-center gap-2">
          <Link
            href="/categories/all"
            className={`inline-flex items-center gap-2 px-4 py-2 rounded-xl text-sm font-semibold transition-colors ${
              activeSlug === "all"
                ? "bg-slate-950 text-white"
                : "bg-slate-100/80 text-slate-700 hover:bg-slate-200/70"
            }`}
          >
            <Layers size={14} />
            <span>All Categories</span>
            {totalCount > 0 && (
              <span
                className={`text-xs tabular-nums ${
                  activeSlug === "all" ? "text-slate-300" : "text-slate-500"
                }`}
              >
                ({totalCount})
              </span>
            )}
          </Link>

          {categories.map((cat) => {
            const slug = generateSlug(cat.name);
            const isActive = activeSlug === slug;
            const count = articleCounts[cat.id];

            return (
              <Link
                key={cat.id || slug}
                href={`/categories/${slug}`}
                className={`inline-flex items-center gap-1.5 px-3.5 py-2 rounded-xl text-sm font-semibold transition-colors ${
                  isActive
                    ? "bg-primary text-white"
                    : "bg-slate-100/80 text-slate-700 hover:bg-blue-50 hover:text-primary"
                }`}
              >
                <span>{cat.name}</span>
                {typeof count === "number" && (
                  <span
                    className={`text-xs tabular-nums ${
                      isActive ? "text-blue-100" : "text-slate-500"
                    }`}
                  >
                    ({count})
                  </span>
                )}
              </Link>
            );
          })}
        </div>
      </nav>
    );
  }

  return (
    <aside
      className={`lg:sticky lg:top-[calc(var(--banner-height,0px)+5.25rem)] lg:self-start ${className}`}
    >
      <nav
        aria-label="Browse categories"
        className="bg-white border border-slate-200/80 rounded-2xl p-4 sm:p-5 shadow-xs lg:max-h-[calc(100vh-7rem)] lg:overflow-y-auto"
      >
        <div className="flex items-center justify-between mb-3.5">
          <h2 className="text-xs font-bold uppercase tracking-[0.14em] text-slate-500">
            Categories
          </h2>
          <span className="text-xs font-medium text-slate-400 tabular-nums">
            {categories.length}
          </span>
        </div>

        <ul className="flex flex-wrap lg:flex-col gap-1.5">
          <li className="w-auto lg:w-full">
            <Link
              href="/categories/all"
              className={`flex items-center justify-between gap-2 px-3.5 py-2.5 rounded-xl text-sm font-semibold transition-colors ${
                activeSlug === "all"
                  ? "bg-slate-950 text-white"
                  : "bg-slate-50/70 lg:bg-transparent text-slate-700 hover:bg-slate-100"
              }`}
            >
              <span className="inline-flex items-center gap-2 min-w-0">
                <Layers size={15} className="shrink-0" />
                <span className="truncate">All Categories</span>
              </span>
              <span className="inline-flex items-center gap-1.5 shrink-0">
                {totalCount > 0 && (
                  <span
                    className={`text-xs tabular-nums ${
                      activeSlug === "all" ? "text-slate-300" : "text-slate-400"
                    }`}
                  >
                    {totalCount}
                  </span>
                )}
                <ChevronRight
                  size={14}
                  className={`hidden lg:inline ${
                    activeSlug === "all" ? "text-slate-300" : "text-slate-300"
                  }`}
                />
              </span>
            </Link>
          </li>

          {categories.map((cat) => {
            const slug = generateSlug(cat.name);
            const isActive = activeSlug === slug;
            const count = articleCounts[cat.id];

            return (
              <li key={cat.id || slug} className="w-auto lg:w-full">
                <Link
                  href={`/categories/${slug}`}
                  className={`flex items-center justify-between gap-2 px-3.5 py-2.5 rounded-xl text-sm font-semibold transition-colors ${
                    isActive
                      ? "bg-primary text-white"
                      : "bg-slate-50/70 lg:bg-transparent text-slate-700 hover:bg-blue-50/70 hover:text-primary"
                  }`}
                >
                  <span className="truncate">{cat.name}</span>
                  <span className="inline-flex items-center gap-1.5 shrink-0">
                    {typeof count === "number" && (
                      <span
                        className={`text-xs tabular-nums ${
                          isActive ? "text-blue-100" : "text-slate-400"
                        }`}
                      >
                        {count}
                      </span>
                    )}
                    <ChevronRight
                      size={14}
                      className={`hidden lg:inline ${
                        isActive ? "text-blue-200" : "text-slate-300"
                      }`}
                    />
                  </span>
                </Link>
              </li>
            );
          })}
        </ul>
      </nav>
    </aside>
  );
}
