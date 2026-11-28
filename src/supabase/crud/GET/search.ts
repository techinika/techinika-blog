import supabase from "@/supabase/supabase";
import { sortArticlesByPublishedDate } from "@/lib/utils";

export interface SearchArticle {
  id: string;
  title: string;
  slug: string;
  summary: string | null;
  excerpt: string | null;
  created_at: string;
  published_at: string | null;
  views: number;
  author: {
    id: string;
    name: string;
    username: string;
    image_url: string | null;
  } | null;
  category: {
    id: string;
    name: string;
  } | null;
}

function sanitizeSearchTerm(raw: string): string {
  // Strip PostgREST filter syntax metacharacters to prevent filter injection
  return raw.replace(/[,()*%\\]/g, " ").replace(/\s+/g, " ").trim().slice(0, 100);
}

export async function searchArticles(query: string): Promise<SearchArticle[]> {
  const cleanQuery = sanitizeSearchTerm(query);
  if (!cleanQuery) return [];

  try {
    const { data, error } = await supabase
      .from("articles")
      .select(
        `
        id,
        title,
        slug,
        summary,
        created_at,
        published_at,
        views,
        author:authors!author_id (
          id,
          name,
          username,
          image_url
        ),
        category:categories (
          id,
          name
        )
      `,
      )
      .eq("status", "published")
      .or(
        `title.ilike.%${cleanQuery}%,summary.ilike.%${cleanQuery}%,content.ilike.%${cleanQuery}%`,
      )
      .order("published_at", { ascending: false, nullsFirst: false })
      .order("created_at", { ascending: false })
      .limit(20);

    if (error) {
      console.error("Search error:", error);
      return [];
    }

    return sortArticlesByPublishedDate(
      (data ?? []).map((row: any) => ({
        ...row,
        excerpt: row.summary ?? null,
      })) as SearchArticle[],
    );
  } catch (err) {
    console.error("Unexpected search error:", err);
    return [];
  }
}
