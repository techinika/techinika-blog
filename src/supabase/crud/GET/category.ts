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
    .maybeSingle();

  if (error || !data) {
    if (error) {
      console.error("Error fetching category by slug:", error);
    }
    return null;
  }

  return data.id;
}

export async function getCategoryPage(slug: string) {
  const searchName = slug.replace(/-/g, " ").replace(/\b\w/g, (c) => c.toUpperCase());
  const searchPattern = `%${searchName}%`;

  const { data: category, error: catError } = await supabase
    .from("categories")
    .select("id, name, description")
    .ilike("name", `%${searchName}%`)
    .maybeSingle();

  if (catError) {
    console.error("Error fetching category:", catError);
  }

  const categoryId = category?.id;

  if (!categoryId) {
    const { data: allCategories } = await supabase
      .from("categories")
      .select("id, name, description");

    const matchedCategory = allCategories?.find(cat => 
      cat.name.toLowerCase().includes(searchName.toLowerCase()) ||
      searchName.toLowerCase().includes(cat.name.toLowerCase())
    );

    if (!matchedCategory) {
      return {
        category: {
          name: searchName,
          description: "",
        },
        top_articles: [],
        latest_articles: [],
      };
    }

    return getCategoryPageById(matchedCategory.id, matchedCategory.name, matchedCategory.description);
  }

  return getCategoryPageById(categoryId, category.name, category.description);
}

async function getCategoryPageById(categoryId: string, categoryName: string, categoryDescription: string) {
  const { data: articles, error } = await supabase
    .from("articles")
    .select(`
      *,
      author:authors!author_id (
        id,
        name,
        image_url,
        image_ref,
        username,
        image:assets!image_ref(id, url)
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
          image:assets!image_ref(id, url)
        )
      )
    `)
    .eq("category_id", categoryId)
    .eq("status", "published")
    .order("published_at", { ascending: false, nullsFirst: false })
    .order("created_at", { ascending: false });

  if (error) {
    console.error("Error fetching category articles:", error);
    return null;
  }

  return {
    category: {
      name: categoryName,
      description: categoryDescription || "",
    },
    top_articles: articles?.slice(0, 3) || [],
    latest_articles: articles?.slice(3) || [],
  };
}