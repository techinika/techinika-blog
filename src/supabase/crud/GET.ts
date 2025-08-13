import { JoinedArticle } from "@/types/article";
import supabase from "../supabase";

/**
 * Fetches a single article and its related author and category from Supabase.
 * @param slug The unique slug of the article.
 * @returns A promise that resolves to the article data or null.
 */
export const getArticleBySlug = async (
  slug: string
): Promise<JoinedArticle | null> => {
  try {
    const { data, error } = await supabase
      .from("articles")
      .select(
        `
        id,
        created_at,
        lang,
        title,
        slug,
        date,
        read_time,
        image,
        content,
        table_of_contents,
        author:authors (
          id,
          name,
          bio,
          image_url,
          external_link
        ),
        category:categories (
          id,
          name
        )
      `
      )
      .eq("slug", slug)
      .single();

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

/**
 * Fetches all articles with their authors and categories, ordered by creation date.
 * @returns A promise that resolves to an array of joined article data.
 */
export const getArticles = async (): Promise<JoinedArticle[]> => {
  try {
    const { data, error } = await supabase
      .from("articles")
      .select(
        `
        id,
        created_at,
        lang,
        title,
        slug,
        date,
        read_time,
        image,
        content,
        table_of_contents,
        author:authors (
          id,
          name,
          bio,
          image_url,
          external_link
        ),
        category:categories (
          id,
          name
        )
      `
      )
      .order("created_at", { ascending: false });

    if (error) {
      console.error("Error fetching articles:", error);
      return [];
    }

    return data as unknown as JoinedArticle[];
  } catch (err) {
    console.error("An unexpected error occurred:", err);
    return [];
  }
};

/**
 * Fetches all categories, ordered alphabetically.
 * @returns A promise that resolves to an array of category data.
 */
export const getCategories = async () => {
  try {
    const { data, error } = await supabase
      .from("categories")
      .select("id, name, created_at")
      .order("name", { ascending: true });

    if (error) {
      console.error("Error fetching categories:", error);
      return [];
    }

    return data;
  } catch (err) {
    console.error("An unexpected error occurred:", err);
    return [];
  }
};

/**
 * Fetches all authors, ordered alphabetically.
 * @returns A promise that resolves to an array of author data.
 */
export const getAuthors = async () => {
  try {
    const { data, error } = await supabase
      .from("authors")
      .select("id, name, bio, image_url, external_link, created_at")
      .order("name", { ascending: true });

    if (error) {
      console.error("Error fetching authors:", error);
      return [];
    }

    return data;
  } catch (err) {
    console.error("An unexpected error occurred:", err);
    return [];
  }
};

/**
 * Fetches all trending technologies.
 * @returns A promise that resolves to an array of trending technology data.
 */
export const getTrendingTechnologies = async () => {
  try {
    const { data, error } = await supabase
      .from("trending_technologies")
      .select("*");

    if (error) {
      console.error("Error fetching trending technologies:", error);
      return [];
    }

    return data;
  } catch (err) {
    console.error("An unexpected error occurred:", err);
    return [];
  }
};

/**
 * Fetches all featured startups.
 * @returns A promise that resolves to an array of featured startup data.
 */
export const getFeaturedStartups = async () => {
  try {
    const { data, error } = await supabase
      .from("featured_startups")
      .select("*");

    if (error) {
      console.error("Error fetching featured startups:", error);
      return [];
    }

    return data;
  } catch (err) {
    console.error("An unexpected error occurred:", err);
    return [];
  }
};

/**
 * Fetches all quick bytes.
 * @returns A promise that resolves to an array of quick byte data.
 */
export const getQuickBytes = async () => {
  try {
    const { data, error } = await supabase.from("quick_bytes").select("*");

    if (error) {
      console.error("Error fetching quick bytes:", error);
      return [];
    }

    return data;
  } catch (err) {
    console.error("An unexpected error occurred:", err);
    return [];
  }
};

/**
 * Fetches all featured videos.
 * @returns A promise that resolves to an array of featured video data.
 */
export const getFeaturedVideos = async () => {
  try {
    const { data, error } = await supabase.from("featured_videos").select("*");

    if (error) {
      console.error("Error fetching featured videos:", error);
      return [];
    }

    return data;
  } catch (err) {
    console.error("An unexpected error occurred:", err);
    return [];
  }
};
