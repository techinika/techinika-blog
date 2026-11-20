import Link from "next/link";
import { ChevronLeft, ChevronRight } from "lucide-react";

interface UrlPaginationProps {
  basePath: string;
  currentPage: number;
  totalPages: number;
}

export function UrlPagination({
  basePath,
  currentPage,
  totalPages,
}: UrlPaginationProps) {
  if (totalPages <= 1) return null;

  const pageHref = (page: number) =>
    page <= 1 ? basePath : `${basePath}?page=${page}`;

  const pages: number[] = [];
  const start = Math.max(1, currentPage - 2);
  const end = Math.min(totalPages, currentPage + 2);
  for (let i = start; i <= end; i++) {
    pages.push(i);
  }

  return (
    <nav
      aria-label="Pagination"
      className="flex flex-wrap items-center justify-center gap-2 mt-10"
    >
      {currentPage > 1 ? (
        <Link
          href={pageHref(currentPage - 1)}
          className="inline-flex items-center gap-1 px-3.5 py-2 rounded-xl border border-slate-200 bg-white text-sm font-semibold text-slate-700 hover:bg-slate-50 transition-colors"
        >
          <ChevronLeft size={16} /> Previous
        </Link>
      ) : (
        <span className="inline-flex items-center gap-1 px-3.5 py-2 rounded-xl border border-slate-100 bg-slate-50 text-sm font-semibold text-slate-400 cursor-not-allowed">
          <ChevronLeft size={16} /> Previous
        </span>
      )}

      {start > 1 && (
        <>
          <Link
            href={pageHref(1)}
            className="px-3.5 py-2 rounded-xl border border-slate-200 bg-white text-sm font-semibold text-slate-700 hover:bg-slate-50 transition-colors tabular-nums"
          >
            1
          </Link>
          {start > 2 && <span className="px-1 text-slate-400">...</span>}
        </>
      )}

      {pages.map((p) => (
        <Link
          key={p}
          href={pageHref(p)}
          aria-current={p === currentPage ? "page" : undefined}
          className={`px-3.5 py-2 rounded-xl text-sm font-semibold transition-colors tabular-nums ${
            p === currentPage
              ? "bg-primary text-white border border-primary"
              : "bg-white text-slate-700 border border-slate-200 hover:bg-slate-50"
          }`}
        >
          {p}
        </Link>
      ))}

      {end < totalPages && (
        <>
          {end < totalPages - 1 && (
            <span className="px-1 text-slate-400">...</span>
          )}
          <Link
            href={pageHref(totalPages)}
            className="px-3.5 py-2 rounded-xl border border-slate-200 bg-white text-sm font-semibold text-slate-700 hover:bg-slate-50 transition-colors tabular-nums"
          >
            {totalPages}
          </Link>
        </>
      )}

      {currentPage < totalPages ? (
        <Link
          href={pageHref(currentPage + 1)}
          className="inline-flex items-center gap-1 px-3.5 py-2 rounded-xl border border-slate-200 bg-white text-sm font-semibold text-slate-700 hover:bg-slate-50 transition-colors"
        >
          Next <ChevronRight size={16} />
        </Link>
      ) : (
        <span className="inline-flex items-center gap-1 px-3.5 py-2 rounded-xl border border-slate-100 bg-slate-50 text-sm font-semibold text-slate-400 cursor-not-allowed">
          Next <ChevronRight size={16} />
        </span>
      )}
    </nav>
  );
}
