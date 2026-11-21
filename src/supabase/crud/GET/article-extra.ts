import supabase from "@/supabase/supabase";
import { JoinedArticle, SmallArticle } from "@/types/article";
import { articleListRelations } from "./article";

export async function getArticlesByTechnology(
  technologyId: string,
): Promise<SmallArticle[]> {
  try {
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

    if (error) {
      console.error("Error fetching articles by technology:", error);
      return [];
    }

    return ((data ?? []) as unknown as { article: SmallArticle }[])
      .map((item) => item.article)
      .filter(Boolean)
      .sort((a, b) => {
        const dateA = new Date(a.published_at ?? a.created_at).getTime();
        const dateB = new Date(b.published_at ?? b.created_at).getTime();
        return dateB - dateA;
      });
  } catch (err) {
    console.error("Unexpected error fetching technology articles:", err);
    return [];
  }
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
        status,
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

    return ((data ?? []) as unknown as { article: SmallArticle & { status: string } }[])
      .map((item) => item.article)
      .filter((article) => article?.status === "published")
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

export async function getPeopleArticles(limit = 11) {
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
      .select(articleListRelations)
      .eq("status", "published")
      .eq("category_id", categoryData.id)
      .order("published_at", { ascending: false, nullsFirst: false })
      .order("created_at", { ascending: false })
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
    console.error("Error fetching People articles:", err);
    return {
      data: null,
      error: err instanceof Error ? err.message : String(err),
    };
  }
}

export async function getStartupArticles(limit = 6) {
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
      .select(articleListRelations)
      .eq("status", "published")
      .eq("category_id", categoryData.id)
      .order("published_at", { ascending: false, nullsFirst: false })
      .order("created_at", { ascending: false })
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
    console.error("Error fetching Startups articles:", err);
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
      .select(articleListRelations)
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
    .select(articleListRelations);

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
