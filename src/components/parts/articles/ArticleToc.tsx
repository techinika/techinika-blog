"use client";

import { useEffect, useState } from "react";
import { List } from "lucide-react";
import { cn } from "@/lib/utils";
import { TableOfContentsItem } from "@/types/article";

export function ArticleToc({ entries }: { entries: TableOfContentsItem[] }) {
  const [activeId, setActiveId] = useState<string | null>(null);
  const [open, setOpen] = useState(false);

  useEffect(() => {
    if (!entries?.length) return;
    const ids = entries.map((e) => e.slug).filter(Boolean);
    const observer = new IntersectionObserver(
      (obs) => {
        const visible = obs
          .filter((o) => o.isIntersecting)
          .sort((a, b) => a.boundingClientRect.top - b.boundingClientRect.top);
        if (visible[0]) setActiveId(visible[0].target.id);
      },
      { rootMargin: "-96px 0px -65% 0px", threshold: 0 },
    );
    ids.forEach((id) => {
      const el = document.getElementById(id);
      if (el) observer.observe(el);
    });
    return () => observer.disconnect();
  }, [entries]);

  if (!entries?.length) return null;

  return (
    <nav
      aria-label="On this page"
      className="rounded-xl border border-gray-200 bg-white p-4"
    >
      <button
        onClick={() => setOpen((o) => !o)}
        className="flex w-full items-center justify-between text-sm font-bold text-gray-900 md:pointer-events-none md:cursor-default"
      >
        <span className="flex items-center gap-2">
          <List className="size-4 text-primary" />
          On this page
        </span>
        <span className="text-xs font-normal text-gray-500 md:hidden">
          {open ? "Hide" : "Show"}
        </span>
      </button>
      <ul
        className={cn(
          "mt-3 space-y-0.5 border-t border-gray-100 pt-3 text-sm",
          open ? "block" : "hidden",
          "md:block",
        )}
      >
        {entries.map((e) => (
          <li key={e.slug}>
            <a
              href={`#${e.slug}`}
              className={cn(
                "block rounded-md px-2 py-1.5 transition-colors",
                e.level === 3 ? "pl-6 text-[13px]" : "",
                activeId === e.slug
                  ? "bg-blue-50 font-medium text-primary"
                  : "text-gray-600 hover:bg-gray-50 hover:text-gray-900",
              )}
            >
              {e.title}
            </a>
          </li>
        ))}
      </ul>
    </nav>
  );
}
