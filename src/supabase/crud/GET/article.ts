import supabase from "@/supabase/supabase";
import { JoinedArticle, SmallArticle } from "@/types/article";

export const getArticleBySlug = async (
  slug: string,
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
        ),
         contributors:article_contributors (
          author:authors (
            id,
            name,
            title,
            image_url,
            username
          )
        )
      `,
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

export const getSmallArticleBySlug = async (
  slug: string,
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
      `,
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
        ),
         contributors:article_contributors (
          author:authors (
            id,
            name,
            title,
            image_url,
            username
          )
        )
      `,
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
        ),
         contributors:article_contributors (
          author:authors (
            id,
            name,
            title,
            image_url,
            username
          )
        )
      `,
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

export async function getArticlesByTechnology(
  technologyId: string,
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
    `,
    )
    .eq("technology_id", technologyId);

  if (error) throw new Error(error.message);

  return (data ?? []).map((item) => item.article) as unknown as SmallArticle[];
}

export const getArticlesByCompany = async (
  companyId: string,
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
        created_at
      )
      `,
      )
      .eq("company_id", companyId);
    if (error) {
      console.error("Error fetching articles by company:", error);
      return [];
    }

    return (data ?? []).map(
      (item) => item.article,
    ) as unknown as SmallArticle[];
  } catch (err) {
    console.error("Unexpected error fetching company articles:", err);
    return [];
  }
};

export const getLatestArticles = async () => {
  try {
    const { data, error } = await supabase
      .from("articles")
      .select(
        `slug, title, image, read_time, category:categories (
          id,
          name
        ), contributors:article_contributors (
          author:authors (
            id,
            name,
            title,
            image_url,
            username
          )
        )`,
      )
      .eq("status", "published")
      .order("created_at", { ascending: false })
      .limit(3);

    if (error) {
      console.error("Error fetching latest articles:", error);
      return [];
    }

    return data ?? [];
  } catch (err) {
    console.error("Unexpected error fetching articles:", err);
    return [];
  }
};

export async function getPeopleArticles() {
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
          title,
          image_url,
          external_link,
          username       
        ),
        category:categories!inner (
          id,
          name
        ),
         contributors:article_contributors (
          author:authors (
            id,
            name,
            title,
            image_url,
            username
          )
        )
      `,
      )
      .eq("status", "published")
      .eq("categories.name", "People")
      .order("created_at", { ascending: false })
      .limit(9);

    if (error) {
      throw new Error(error.message);
    }

    return { data, error: null };
  } catch (err) {
    console.error("Error fetching People articles:", err);
    return {
      data: null,
      error: err instanceof Error ? err.message : String(err),
    };
  }
}

export async function getStartupArticles() {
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
          title,
          image_url,
          external_link,
          username       
        ),
        category:categories!inner (
          id,
          name
        ),
         contributors:article_contributors (
          author:authors (
            id,
            name,
            title,
            image_url,
            username
          )
        )
      `,
      )
      .eq("status", "published")
      .eq("categories.name", "Startups")
      .order("created_at", { ascending: false })
      .limit(6);

    if (error) {
      throw new Error(error.message);
    }

    return { data, error: null };
  } catch (err) {
    console.error("Error fetching People articles:", err);
    return {
      data: null,
      error: err instanceof Error ? err.message : String(err),
    };
  }
}

export async function getLatestHomeArticles(limit = 5) {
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
          title,
          image_url,
          external_link,
          username
        ),
        category:categories (
          id,
          name
        ),
         contributors:article_contributors (
          author:authors (
            id,
            name,
            title,
            image_url,
            username
          )
        )
      `,
      )
      .eq("status", "published")
      .order("created_at", { ascending: false })
      .limit(limit);

    if (error) {
      throw new Error(error.message);
    }

    return { data, error: null };
  } catch (err) {
    console.error("Error fetching latest articles:", err);
    return {
      data: null,
      error: err instanceof Error ? err.message : String(err),
    };
  }
}

export async function getTopViewedArticles(limit = 10) {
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
          title,
          image_url,
          external_link,
          username
        ),
        category:categories (
          id,
          name
        ),
         contributors:article_contributors (
          author:authors (
            id,
            name,
            title,
            image_url,
            username
          )
        )
      `,
      )
      .eq("status", "published")
      .order("views", { ascending: false })
      .limit(limit);

    if (error) {
      throw new Error(error.message);
    }

    return { data, error: null };
  } catch (err) {
    console.error("Error fetching top viewed articles:", err);
    return {
      data: null,
      error: err instanceof Error ? err.message : String(err),
    };
  }
}

export async function getLatestArticlePerCategory() {
  const { data, error } = await supabase.rpc("get_latest_article_per_category")
    .select(`
      *,
      author:authors!author_id (
        id,
        name,
        image_url,
        username
      ),
      category:categories (
        id,
        name
      )
    `);

  if (error) {
    console.error(error);
    return [];
  }

  return data as JoinedArticle[];
}
