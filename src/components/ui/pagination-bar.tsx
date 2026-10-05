import Link from "next/link";
import { cn } from "@/lib/utils";

export default function PaginationBar({
  basePath,
  currentPage,
  pageCount,
}: {
  basePath: string;
  currentPage: number;
  pageCount: number;
}) {
  if (pageCount <= 1) return null;

  const pages: (number | "…")[] = [];
  const add = (p: number | "…") => pages.push(p);

  if (pageCount <= 7) {
    for (let i = 1; i <= pageCount; i++) add(i);
  } else {
    add(1);
    if (currentPage > 3) add("…");
    for (
      let i = Math.max(2, currentPage - 1);
      i <= Math.min(pageCount - 1, currentPage + 1);
      i++
    )
      add(i);
    if (currentPage < pageCount - 2) add("…");
    add(pageCount);
  }

  const href = (p: number) =>
    p === 1 ? basePath : `${basePath}?page=${p}`;

  return (
    <nav
      className="mt-8 flex items-center justify-center gap-1.5 flex-wrap"
      aria-label="Pagination"
    >
      {currentPage > 1 && (
        <Link
          href={href(currentPage - 1)}
          className="rounded-lg border border-gray-300 bg-white px-3 py-2 text-sm font-semibold text-gray-700 hover:bg-gray-50"
        >
          Previous
        </Link>
      )}
      {pages.map((p, i) =>
        p === "…" ? (
          <span key={`e${i}`} className="px-2 text-sm text-gray-400">
            …
          </span>
        ) : (
          <Link
            key={p}
            href={href(p)}
            aria-current={p === currentPage ? "page" : undefined}
            className={cn(
              "rounded-lg border px-3 py-2 text-sm font-semibold transition-colors",
              p === currentPage
                ? "border-primary bg-primary text-white"
                : "border-gray-300 bg-white text-gray-700 hover:bg-gray-50",
            )}
          >
            {p}
          </Link>
        ),
      )}
      {currentPage < pageCount && (
        <Link
          href={href(currentPage + 1)}
          className="rounded-lg border border-gray-300 bg-white px-3 py-2 text-sm font-semibold text-gray-700 hover:bg-gray-50"
        >
          Next
        </Link>
      )}
    </nav>
  );
}

export function ClientPaginationBar({
  currentPage,
  pageCount,
  onPageChange,
}: {
  currentPage: number;
  pageCount: number;
  onPageChange: (page: number) => void;
}) {
  if (pageCount <= 1) return null;
  return (
    <nav
      className="mt-8 flex items-center justify-center gap-1.5 flex-wrap"
      aria-label="Pagination"
    >
      {currentPage > 1 && (
        <button
          onClick={() => onPageChange(currentPage - 1)}
          className="rounded-lg border border-gray-300 bg-white px-3 py-2 text-sm font-semibold text-gray-700 hover:bg-gray-50"
        >
          Previous
        </button>
      )}
      {Array.from({ length: pageCount }, (_, i) => i + 1).map((p) => (
        <button
          key={p}
          onClick={() => onPageChange(p)}
          aria-current={p === currentPage ? "page" : undefined}
          className={cn(
            "rounded-lg border px-3 py-2 text-sm font-semibold transition-colors",
            p === currentPage
              ? "border-primary bg-primary text-white"
              : "border-gray-300 bg-white text-gray-700 hover:bg-gray-50",
          )}
        >
          {p}
        </button>
      ))}
      {currentPage < pageCount && (
        <button
          onClick={() => onPageChange(currentPage + 1)}
          className="rounded-lg border border-gray-300 bg-white px-3 py-2 text-sm font-semibold text-gray-700 hover:bg-gray-50"
        >
          Next
        </button>
      )}
    </nav>
  );
}
