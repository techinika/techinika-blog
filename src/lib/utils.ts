import { clsx, type ClassValue } from "clsx"
import { twMerge } from "tailwind-merge"
import { allArticles } from "@/content/articles";

export function cn(...inputs: ClassValue[]) {
  return twMerge(clsx(inputs))
}

export function getArticleBySlug(slug: string) {
  return allArticles.find(
    (article) => article.title.replace(/\s+/g, "-").toLowerCase() === slug
  );
}
