import supabase from "@/supabase/supabase";
import { JoinedArticle, SmallArticle } from "@/types/article";
import { assetSelectStr } from "@/lib/supabase-constants";
import { sortArticlesByPublishedDate } from "@/lib/utils";

export const articleRelations = `*,
  author:authors!author_id (
    id,
    name,
    image_url,
    image_ref,
    username,
    title,
    bio,
    x_handle,
    github_handle,
    linkedin_handle,
    external_link,
    active,
    image:assets!image_ref(${assetSelectStr})
  ),
  category:categories (
    id,
    name
  ),
  thumbnail:assets (
    id,
    url
  ),
  contributors:article_contributors (
    author:authors (
      id,
      name,
      title,
      image_url,
      image_ref,
      username,
      active,
      image:assets!image_ref(${assetSelectStr})
    )
  )`;

export const articleListRelations = `
  id,
  title,
  slug,
  summary,
  image,
  created_at,
  updated_at,
  published_at,
  date,
  views,
  tags,
  read_time,
  category_id,
  author_id,
  author:authors!author_id (
    id,
    name,
    image_url,
    image_ref,
    username,
    title,
    active,
    image:assets!image_ref(${assetSelectStr})
  ),
  category:categories (
    id,
    name
  ),
  thumbnail:assets (
    id,
    url
  ),
  contributors:article_contributors (
    author:authors (
      id,
      name,
      title,
      image_url,
      image_ref,
      username,
      active,
      image:assets!image_ref(${assetSelectStr})
    )
  )`;

export const getArticleBySlug = async (
  slug: string,
): Promise<JoinedArticle | null> => {
  try {
    const { data, error } = await supabase
      .from("articles")
      .select(articleRelations)
      .eq("slug", slug)
      .eq("status", "published")
      .limit(1)
      .maybeSingle();

    if (error) {
      console.error("Error fetching article:", error);
      return null;
    }

    return data as unknown as JoinedArticle;
  } catch (err) {
    console.error("An unexpected error occurred:", err);
    return null;
  }
};

export const getSmallArticleBySlug = async (
  slug: string,
): Promise<SmallArticle | null> => {
  try {
    const { data, error } = await supabase
      .from("articles")
      .select("id, slug, title, summary, created_at, published_at, tags")
      .eq("slug", slug)
      .eq("status", "published")
      .single();

    if (error) {
      console.error("Error fetching article:", error);
      return null;
    }

    return data as unknown as SmallArticle;
  } catch (err) {
    console.error("An unexpected error occurred:", err);
    return null;
  }
};

export async function getArticlesByCategory(
  categoryId: string,
  limit: number = 50,
) {
  try {
    const { data, error } = await supabase
      .from("articles")
      .select(articleListRelations)
      .eq("category_id", categoryId)
      .eq("status", "published")
      .order("published_at", { ascending: false, nullsFirst: false })
      .order("created_at", { ascending: false })
      .limit(limit);

    if (error) {
      throw new Error(error.message);
    }

    return {
      data: sortArticlesByPublishedDate((data as unknown as JoinedArticle[]) ?? []),
      error: null,
    };
  } catch (err) {
    console.error("Error fetching articles by category:", err);
    return {
      data: null,
      error: err instanceof Error ? err.message : String(err),
    };
  }
}

export const getArticles = async (
  limit: number = 20,
): Promise<JoinedArticle[]> => {
  try {
    const { data, error } = await supabase
      .from("articles")
      .select(articleListRelations)
      .eq("status", "published")
      .order("published_at", { ascending: false, nullsFirst: false })
      .order("created_at", { ascending: false })
      .limit(limit);

    if (error) {
      console.error("Error fetching articles:", error);
      return [];
    }

    return sortArticlesByPublishedDate((data as unknown as JoinedArticle[]) ?? []);
  } catch (err) {
    console.error("An unexpected error occurred:", err);
    return [];
  }
};

export const getArticleSlugs = async (limit: number = 10000) => {
  try {
    const { data, error } = await supabase
      .from("articles")
      .select("slug, tags, created_at, updated_at, published_at")
      .eq("status", "published")
      .order("published_at", { ascending: false, nullsFirst: false })
      .order("created_at", { ascending: false })
      .limit(limit);

    if (error) {
      console.error("Error fetching article slugs:", error);
      return [];
    }

    return data ?? [];
  } catch (err) {
    console.error("Unexpected error fetching article slugs:", err);
    return [];
  }
};

export const getLatestArticles = async (limit: number = 10) => {
  try {
    const { data, error } = await supabase
      .from("articles")
      .select(
        `slug, title, image, read_time, created_at, published_at, author_id,
        author:authors!author_id (
          id,
          name,
          title,
          image_url,
          username,
          active
        ),
        category:categories (
          id,
          name
        ), contributors:article_contributors (
          author:authors (
            id,
            name,
            title,
            image_url,
            username,
            active
          )
        )`,
      )
      .eq("status", "published")
      .order("published_at", { ascending: false, nullsFirst: false })
      .order("created_at", { ascending: false })
      .limit(limit);

    if (error) {
      console.error("Error fetching latest articles:", error);
      return [];
    }

    return sortArticlesByPublishedDate(data ?? []);
  } catch (err) {
    console.error("Unexpected error fetching articles:", err);
    return [];
  }
};

export async function getLatestHomeArticles(limit = 5) {
  try {
    const { data, error } = await supabase
      .from("articles")
      .select(articleListRelations)
      .eq("status", "published")
      .order("published_at", { ascending: false, nullsFirst: false })
      .order("created_at", { ascending: false })
      .limit(limit);

    if (error) {
      throw new Error(error.message);
    }

    return {
      data: sortArticlesByPublishedDate(
        (data as unknown as JoinedArticle[]) ?? [],
      ).slice(0, limit),
      error: null,
    };
  } catch (err) {
    console.error("Error fetching latest articles:", err);
    return {
      data: null,
      error: err instanceof Error ? err.message : String(err),
    };
  }
}

export async function getPaginatedPublishedArticles(
  page: number = 1,
  pageSize: number = 9,
): Promise<{ articles: JoinedArticle[]; totalCount: number }> {
  try {
    const safePage = Math.max(1, page);
    const from = (safePage - 1) * pageSize;
    const to = from + pageSize - 1;

    const { data, count, error } = await supabase
      .from("articles")
      .select(articleListRelations, { count: "exact" })
      .eq("status", "published")
      .order("published_at", { ascending: false, nullsFirst: false })
      .order("created_at", { ascending: false })
      .range(from, to);

    if (error) {
      console.error("Error fetching paginated articles:", error);
      return { articles: [], totalCount: 0 };
    }

    return {
      articles: sortArticlesByPublishedDate(
        (data as unknown as JoinedArticle[]) ?? [],
      ),
      totalCount: count ?? 0,
    };
  } catch (err) {
    console.error("Unexpected error fetching paginated articles:", err);
    return { articles: [], totalCount: 0 };
  }
}
