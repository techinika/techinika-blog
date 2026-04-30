import supabase from "@/supabase/supabase";
import { JoinedArticle, SmallArticle } from "@/types/article";
import { assetSelectStr } from "@/lib/supabase-constants";

export const articleRelations = `
*,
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
  )
`;

export const getArticleBySlug = async (
  slug: string,
): Promise<JoinedArticle | null> => {
  try {
    const { data, error } = await supabase
      .from("articles")
      .select(articleRelations)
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
      .select(articleRelations)
      .eq("category_id", categoryId)
      .eq("status", "published")
      .order("published_at", { ascending: false })
      .limit(limit);

    if (error) {
      throw new Error(error.message);
    }

    return {
      data: (data as unknown as JoinedArticle[]).sort((a, b) => {
        const dateA = new Date(a.published_at ?? a.created_at).getTime();
        const dateB = new Date(b.published_at ?? b.created_at).getTime();
        return dateB - dateA;
      }),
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
      .select(articleRelations)
      .eq("status", "published")
      .order("published_at", { ascending: false })
      .limit(limit);

    if (error) {
      console.error("Error fetching articles:", error);
      return [];
    }

    return (data as unknown as JoinedArticle[]).sort((a, b) => {
      const dateA = new Date(a.published_at ?? a.created_at).getTime();
      const dateB = new Date(b.published_at ?? b.created_at).getTime();
      return dateB - dateA;
    });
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
        created_at,
        published_at
      )
    `,
    )
    .eq("technology_id", technologyId);

  if (error) throw new Error(error.message);

  return ((data ?? []) as unknown as { article: SmallArticle }[])
    .map((item) => item.article)
    .sort((a, b) => {
      const dateA = new Date(a.published_at ?? a.created_at).getTime();
      const dateB = new Date(b.published_at ?? b.created_at).getTime();
      return dateB - dateA;
    });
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
        created_at,
        published_at
      )
      `,
      )
      .eq("company_id", companyId);
    if (error) {
      console.error("Error fetching articles by company:", error);
      return [];
    }

    return ((data ?? []) as unknown as { article: SmallArticle }[])
      .map((item) => item.article)
      .sort((a, b) => {
        const dateA = new Date(a.published_at ?? a.created_at).getTime();
        const dateB = new Date(b.published_at ?? b.created_at).getTime();
        return dateB - dateA;
      });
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
        `slug, title, image, read_time, created_at, published_at, category:categories (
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
      .eq("status", "published");

    if (error) {
      console.error("Error fetching latest articles:", error);
      return [];
    }

    return (data ?? []).sort((a, b) => {
      const dateA = new Date(a.published_at ?? a.created_at).getTime();
      const dateB = new Date(b.published_at ?? b.created_at).getTime();
      return dateB - dateA;
    });
  } catch (err) {
    console.error("Unexpected error fetching articles:", err);
    return [];
  }
};

export async function getPeopleArticles() {
  try {
    const { data: categoryData, error: categoryError } = await supabase
      .from("categories")
      .select("id")
      .eq("name", "People")
      .single();

    if (categoryError || !categoryData) {
      console.error("Error fetching People category:", categoryError);
      return { data: null, error: categoryError?.message };
    }

    const { data, error } = await supabase
      .from("articles")
      .select(articleRelations)
      .eq("status", "published")
      .eq("category_id", categoryData.id);

    if (error) {
      throw new Error(error.message);
    }

    return {
      data: (data as unknown as JoinedArticle[]).sort((a, b) => {
        const dateA = new Date(a.published_at ?? a.created_at).getTime();
        const dateB = new Date(b.published_at ?? b.created_at).getTime();
        return dateB - dateA;
      }),
      error: null,
    };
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
    const { data: categoryData, error: categoryError } = await supabase
      .from("categories")
      .select("id")
      .eq("name", "Startups")
      .single();

    if (categoryError || !categoryData) {
      console.error("Error fetching Startups category:", categoryError);
      return { data: null, error: categoryError?.message };
    }

    const { data, error } = await supabase
      .from("articles")
      .select(articleRelations)
      .eq("status", "published")
      .eq("category_id", categoryData.id);

    if (error) {
      throw new Error(error.message);
    }

    return {
      data: (data as unknown as JoinedArticle[]).sort((a, b) => {
        const dateA = new Date(a.published_at ?? a.created_at).getTime();
        const dateB = new Date(b.published_at ?? b.created_at).getTime();
        return dateB - dateA;
      }),
      error: null,
    };
  } catch (err) {
    console.error("Error fetching Startups articles:", err);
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
      .select(articleRelations)
      .eq("status", "published");

    if (error) {
      throw new Error(error.message);
    }

    return {
      data: (data as unknown as JoinedArticle[])
        .sort((a, b) => {
          const dateA = new Date(a.published_at ?? a.created_at).getTime();
          const dateB = new Date(b.published_at ?? b.created_at).getTime();
          return dateB - dateA;
        })
        .slice(0, limit),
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

export async function getTopViewedArticles(limit = 10) {
  try {
    const { data, error } = await supabase
      .from("articles")
      .select(articleRelations)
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
  const { data, error } = await supabase
    .rpc("get_latest_article_per_category")
    .select(articleRelations);

  if (error) {
    console.error(error);
    return [];
  }

  return (data as unknown as JoinedArticle[]).sort((a, b) => {
    const dateA = new Date(a.published_at ?? a.created_at).getTime();
    const dateB = new Date(b.published_at ?? b.created_at).getTime();
    return dateB - dateA;
  });
}
