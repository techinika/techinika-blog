import supabase from "@/supabase/supabase";

export interface SearchArticle {
  id: string;
  title: string;
  excerpt: string | null;
  created_at: string;
  published_at: string | null;
  views: number;
  author: {
    id: string;
    name: string;
    username: string;
    image_url: string | null;
  };
  category: {
    id: string;
    name: string;
  };
}

export async function searchArticles(query: string): Promise<SearchArticle[]> {
  if (!query.trim()) return [];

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
        `title.ilike.%${query}%,summary.ilike.%${query}%,content.ilike.%${query}%`,
      )
      .order("published_at", { ascending: false, nullsFirst: false })
      .order("created_at", { ascending: false })
      .limit(20);

    if (error) {
      console.error("Search error:", error);
      return [];
    }

    return data as unknown as SearchArticle[];
  } catch (err) {
    console.error("Unexpected search error:", err);
    return [];
  }
}
