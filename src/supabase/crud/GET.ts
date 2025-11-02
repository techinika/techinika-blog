/* eslint-disable @typescript-eslint/no-explicit-any */
import {
  Author,
  Comment,
  CompanyReview,
  FeaturedStartup,
  JoinedArticle,
  Opportunity,
  Review,
  SmallArticle,
  TrendingTechnology,
} from "@/types/article";
import supabase from "../supabase";
import { EventInterface } from "@/types/event";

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
          image_url,
          username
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

export const getCommentsByArticle = async (id: string) => {
  try {
    const { data, error } = await supabase
      .from("comments")
      .select(
        `
        *,
        user:users (
          id,
          nickname
        )
      `
      )
      .eq("article_id", id)
      .eq("status", "published");
    if (error) {
      console.error("Error fetching article:", error);
      return null;
    }

    return data as unknown as Comment[];
  } catch (err) {
    console.error("An unexpected error occurred:", err);
    return [];
  }
};

export const getSmallArticleBySlug = async (
  slug: string
): Promise<SmallArticle | null> => {
  try {
    const { data, error } = await supabase
      .from("articles")
      .select(
        `
        id,
        slug,
        title,
        summary,
        created_at,
        tags
      `
      )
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
          external_link,
          username       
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
          external_link,
          username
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

export const getFeaturedStartups = async (): Promise<FeaturedStartup[]> => {
  try {
    const { data, error } = await supabase
      .from("featured_startups")
      .select("*")
      .eq("status", "published");
    if (error) {
      console.error("Error fetching featured startups:", error);
      return [];
    }

    return data as unknown as FeaturedStartup[];
  } catch (err) {
    console.error("An unexpected error occurred:", err);
    return [];
  }
};

export const getOneCompany = async (
  slug: string
): Promise<FeaturedStartup | null> => {
  try {
    const { data, error } = await supabase
      .from("featured_startups")
      .select(`*`)
      .eq("slug", slug)
      .eq("status", "published")
      .single();
    if (error) {
      console.error("Error fetching company:", error);
      return null;
    }

    return data as unknown as FeaturedStartup;
  } catch (err) {
    console.error("An unexpected error occurred:", err);
    return null;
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

export const getOpportunitiesByCompany = async (
  companyId: string
): Promise<Opportunity[]> => {
  try {
    const { data, error } = await supabase
      .from("opportunities")
      .select(
        `
        id,
        title,
        description,
        type,
        organization,
        expires_at,
        salary,
        location,
        tags,
        seo_description,
        full_description,
        created_at,
        company_id
      `
      )
      .eq("company_id", companyId)
      .order("created_at", { ascending: false });

    if (error) {
      console.error("Error fetching opportunities:", error);
      return [];
    }

    return data as unknown as Opportunity[];
  } catch (err) {
    console.error("Unexpected error fetching opportunities:", err);
    return [];
  }
};

export const getArticlesByCompany = async (
  companyId: string
): Promise<SmallArticle[]> => {
  try {
    const { data, error } = await supabase
      .from("article_companies")
      .select(
        `
        article:articles (
        id,
        title,
        summary,
        slug,
        image,
        created_at,
        username
      )
      `
      )
      .eq("company_id", companyId);
    if (error) {
      console.error("Error fetching articles by company:", error);
      return [];
    }

    return (data ?? []).map(
      (item) => item.article
    ) as unknown as SmallArticle[];
  } catch (err) {
    console.error("Unexpected error fetching company articles:", err);
    return [];
  }
};

export async function getCompanyRatingSummary(companyId: string) {
  const { data, error } = await supabase
    .from("company_ratings")
    .select(
      `
        *,
        user:users (
          id,
          nickname
        )
      `
    )
    .eq("company_id", companyId);

  if (error || !data) return [];

  return data as CompanyReview[];
}

export async function getAuthor(username: string) {
  try {
    const { data: author, error: authorError } = await supabase
      .from("authors")
      .select("*")
      .eq("username", username)
      .single();

    if (authorError || !author) {
      console.error("Error fetching author:", authorError?.message);
      return null;
    }

    return author;
  } catch (error) {
    console.error("Unexpected error in getAuthorByUsername:", error);
  }
}

export async function getAuthorByUsername(
  username: string
): Promise<Author | null> {
  try {
    const { data: author, error: authorError } = await supabase
      .from("authors")
      .select("*")
      .eq("username", username)
      .single();

    if (authorError || !author) {
      console.error("Error fetching author:", authorError?.message);
      return null;
    }

    const { data: articles, error: articlesError } = await supabase
      .from("articles")
      .select(
        `
        id,
        title,
        slug,
        summary,
        image,
        category:categories (
          id,
          name
        ),
        created_at,
        views
      `
      )
      .eq("author_id", author.id)
      .eq("status", "published")
      .order("created_at", { ascending: false });

    if (articlesError) {
      console.error("Error fetching articles:", articlesError.message);
      return { ...author, articles: [] };
    }

    return { ...author, articles: articles ?? [] };
  } catch (err) {
    console.error("Unexpected error in getAuthorByUsername:", err);
    return null;
  }
}
