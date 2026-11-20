import Link from "next/link";
import { Category } from "@/types/article";
import { generateSlug } from "@/lib/utils";
import { Layers } from "lucide-react";

interface CategoryNavStripProps {
  categories: Category[];
  articleCounts?: Record<string, number>;
  totalCount?: number;
  activeSlug: string;
}

export function CategoryNavStrip({
  categories,
  articleCounts = {},
  totalCount = 0,
  activeSlug,
}: CategoryNavStripProps) {
  return (
    <nav
      aria-label="Browse categories"
      className="bg-white border border-slate-200/80 rounded-2xl p-3 sm:p-4 shadow-xs"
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
