import { slugToName } from "@/lib/utils";
import supabase from "@/supabase/supabase";
import { Category } from "@/types/article";

const categoryCache = {
  data: null as Category[] | null,
  counts: null as Record<string, number> | null,
  totalCount: null as number | null,
  timestamp: 0,
};

const CACHE_TTL = 5 * 60 * 1000;

export const getCategories = async (): Promise<Category[]> => {
  const now = Date.now();
  if (categoryCache.data && now - categoryCache.timestamp < CACHE_TTL) {
    return categoryCache.data;
  }

  try {
    const { data, error } = await supabase
      .from("categories")
      .select("id, name, created_at")
      .order("name", { ascending: true });

    if (error) {
      console.error("Error fetching categories:", error);
      return categoryCache.data || [];
    }

    categoryCache.data = data as Category[];
    categoryCache.timestamp = now;
    return categoryCache.data;
  } catch (err) {
    console.error("An unexpected error occurred:", err);
    return categoryCache.data || [];
  }
};

export async function getCategoryArticleCounts(): Promise<Record<string, number>> {
  const now = Date.now();
  if (categoryCache.counts && now - categoryCache.timestamp < CACHE_TTL) {
    return categoryCache.counts;
  }

  try {
    const { data, error } = await supabase
      .from("articles")
      .select("category_id")
      .eq("status", "published");

    if (error) {
      console.error("Error fetching article counts:", error);
      return categoryCache.counts || {};
    }

    const counts: Record<string, number> = {};
    (data ?? []).forEach((article) => {
      if (article.category_id) {
        counts[article.category_id] = (counts[article.category_id] || 0) + 1;
      }
    });

    categoryCache.counts = counts;
    categoryCache.timestamp = now;
    return counts;
  } catch (err) {
    console.error("Unexpected error fetching article counts:", err);
    return categoryCache.counts || {};
  }
}

export async function getTotalArticleCount(): Promise<number> {
  const now = Date.now();
  if (categoryCache.totalCount !== null && now - categoryCache.timestamp < CACHE_TTL) {
    return categoryCache.totalCount;
  }

  try {
    const { count, error } = await supabase
      .from("articles")
      .select("*", { count: "exact", head: true })
      .eq("status", "published");

    if (error) {
      console.error("Error fetching total article count:", error);
      return categoryCache.totalCount || 0;
    }

    categoryCache.totalCount = count ?? 0;
    categoryCache.timestamp = now;
    return categoryCache.totalCount;
  } catch (err) {
    console.error("Unexpected error fetching total article count:", err);
    return categoryCache.totalCount || 0;
  }
}

export async function invalidateCategoryCache() {
  categoryCache.data = null;
  categoryCache.counts = null;
  categoryCache.totalCount = null;
  categoryCache.timestamp = 0;
}

export async function getCategoryIdBySlug(
  slug: string,
): Promise<string | null> {
  const name = slugToName(slug);
  const { data, error } = await supabase
    .from("categories")
    .select("id")
    .eq("name", name)
    .single();

  if (error) {
    console.error("Error fetching category by slug:", error);
    return null;
  }

  return data.id;
}

export async function getCategoryPage(slug: string) {
  const categoryId = await getCategoryIdBySlug(slug);

  if (!categoryId) return null;
  const { data, error } = await supabase.rpc("get_category_page", {
    category_slug: categoryId,
  });

  if (error) {
    console.error(error);
    return null;
  }

  return data;
}