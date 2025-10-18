import {
  JoinedArticle,
  Opportunity,
  Review,
  SmallArticle,
  TrendingTechnology,
} from "@/types/article";
import supabase from "../supabase";

export const getArticleBySlug = async (
  slug: string
): Promise<JoinedArticle | null> => {
  try {
    const { data, error } = await supabase
      .from("articles")
      .select(
        `
        *,
        author:authors (
          id,
          name,
          image_url
        ),
        category:categories (
          id,
          name
        )
      `
      )
      .eq("slug", slug)
      .eq("status", "published")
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

export async function getArticlesByCategory(categoryId: string) {
  try {
    const { data, error } = await supabase
      .from("articles")
      .select(
        `
        *,
        author:authors (
          id,
          name,
          created_at, 
          lang,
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
      .eq("category_id", categoryId)
      .eq("status", "published");

    if (error) {
      throw new Error(error.message);
    }

    return { data, error: null };
  } catch (err) {
    console.error("Error fetching articles by category:", err);
    return {
      data: null,
      error: err instanceof Error ? err.message : String(err),
    };
  }
}

export const getArticles = async (): Promise<JoinedArticle[]> => {
  try {
    const { data, error } = await supabase
      .from("articles")
      .select(
        `
        *,
        author:authors!author_id (
          id,
          name,
          image_url,
          created_at,
          lang,
          bio,
          external_link
        ),
        category:categories (
          id,
          name
        )
      `
      )
      .order("created_at", { ascending: false })
      .eq("status", "published");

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

export const getOpportunities = async (): Promise<Opportunity[]> => {
  try {
    const { data, error } = await supabase
      .from("opportunities")
      .select(
        `
        *,
        company:featured_startups (
           id,
            created_at,
            lang,
            name,
            country,
            logo_url,
            description,
            learn_more_links,
            industry,
            location,
            avg_rating,
            reviews_count,
            status,
            roles,
            is_featured,
            website,
            email,
            tags,
            slug
        )
      `
      )
      .order("created_at", { ascending: false })
      .eq("status", "published");
    if (error) {
      console.error("Error fetching opportunities:", error);
      return [];
    }

    return data as unknown as Opportunity[];
  } catch (err) {
    console.error("An unexpected error occurred:", err);
    return [];
  }
};

export const getOneOpportunity = async (
  slug: string
): Promise<Opportunity | null> => {
  try {
    const { data, error } = await supabase
      .from("opportunities")
      .select(
        `
        *,
        company:featured_startups (
            id,
            created_at,
            lang,
            name,
            country,
            logo_url,
            description,
            learn_more_links,
            industry,
            location,
            avg_rating,
            reviews_count,
            status,
            roles,
            is_featured,
            website,
            email,
            tags,
            slug
        )
      `
      )
      .eq("slug", slug)
      .eq("status", "published")
      .single();
    if (error) {
      console.error("Error fetching opportunity:", error);
      return null;
    }

    return data as unknown as Opportunity;
  } catch (err) {
    console.error("An unexpected error occurred:", err);
    return null;
  }
};

export async function getArticlesByTechnology(
  technologyId: string
): Promise<SmallArticle[]> {
  const { data, error } = await supabase
    .from("article_technologies")
    .select(
      `
      article:articles (
        id,
        title,
        summary,
        slug,
        image,
        created_at
      )
    `
    )
    .eq("technology_id", technologyId);

  if (error) throw new Error(error.message);

  return (data ?? []).map((item) => item.article) as unknown as SmallArticle[];
}

export const getTechReviews = async (techId: string): Promise<Review[]> => {
  try {
    const { data, error } = await supabase
      .from("ratings")
      .select(
        `
        *,
        user:users (
          id,
          nickname
        )
        `
      )
      .order("created_at", { ascending: false })
      .eq("tech_id", techId);

    if (error) {
      console.error("Error fetching ratings:", error);
      return [];
    }

    return data as unknown as Review[];
  } catch (err) {
    console.error("An unexpected error occurred:", err);
    return [];
  }
};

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

export const getAuthors = async () => {
  try {
    const { data, error } = await supabase
      .from("authors")
      .select("*")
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

export const getTrendingTechnologies = async () => {
  try {
    const { data, error } = await supabase
      .from("trending_technologies")
      .select("*")
      .eq("status", "published")
      .order("total_ratings", { ascending: false });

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

export const getFeaturedStartups = async () => {
  try {
    const { data, error } = await supabase
      .from("featured_startups")
      .select("*")
      .eq("status", "published");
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

export const getTechBySlug = async (
  slug: string
): Promise<TrendingTechnology | null> => {
  try {
    const { data, error } = await supabase
      .from("trending_technologies")
      .select()
      .eq("slug", slug)
      .eq("status", "published")
      .single();

    if (error) {
      console.error("Error fetching article:", error);
      return null;
    }

    return data as unknown as TrendingTechnology;
  } catch (err) {
    console.error("An unexpected error occurred:", err);
    return null;
  }
};
