import supabase from "@/supabase/supabase";
import { Author, AuthorCard } from "@/types/users";
import { SmallArticle } from "@/types/article";

export async function getAuthorByUsername(
  username: string,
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
      `,
      )
      .eq("author_id", author.id)
      .eq("status", "published")
      .order("created_at", { ascending: false })
      .limit(9);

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

export async function getAuthorArticles(
  authorId: string, 
  limit: number = 9, 
  offset: number = 0
): Promise<SmallArticle[]> {
  try {
    const { data: articles, error } = await supabase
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
      `,
      )
      .eq("author_id", authorId)
      .eq("status", "published")
      .order("created_at", { ascending: false })
      .range(offset, offset + limit - 1);

    if (error) {
      console.error("Error fetching author articles:", error.message);
      return [];
    }

    return articles as unknown as SmallArticle[];
  } catch (err) {
    console.error("Unexpected error fetching author articles:", err);
    return [];
  }
}

export async function getAuthorContributedArticles(
  authorId: string,
  limit: number = 9,
  offset: number = 0
): Promise<SmallArticle[]> {
  try {
    const { data: contributorRecords, error: contributorError } = await supabase
      .from("article_contributors")
      .select("article_id")
      .eq("author_id", authorId);

    if (contributorError) {
      console.error("Error fetching contributor records:", contributorError.message);
      return [];
    }

    if (!contributorRecords || contributorRecords.length === 0) {
      return [];
    }

    const articleIds = contributorRecords.map((c) => c.article_id);

    const { data: articles, error } = await supabase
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
        author:authors (
          id,
          name,
          username
        ),
        created_at,
        views
      `,
      )
      .in("id", articleIds)
      .eq("status", "published")
      .order("created_at", { ascending: false })
      .range(offset, offset + limit - 1);

    if (error) {
      console.error("Error fetching contributed articles:", error.message);
      return [];
    }

    return articles as unknown as SmallArticle[];
  } catch (err) {
    console.error("Unexpected error fetching contributed articles:", err);
    return [];
  }
}

export async function searchAuthorArticles(
  authorId: string,
  searchTerm: string,
  limit: number = 9,
  offset: number = 0
): Promise<SmallArticle[]> {
  try {
    const { data: articles, error } = await supabase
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
      `,
      )
      .eq("author_id", authorId)
      .eq("status", "published")
      .or(`title.ilike.%${searchTerm}%,summary.ilike.%${searchTerm}%`)
      .order("created_at", { ascending: false })
      .range(offset, offset + limit - 1);

    if (error) {
      console.error("Error searching author articles:", error.message);
      return [];
    }

    return articles as unknown as SmallArticle[];
  } catch (err) {
    console.error("Unexpected error searching author articles:", err);
    return [];
  }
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

export const getAuthors = async () => {
  try {
    const { data, error } = await supabase
      .from("authors")
      .select("username")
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

export const fetchAuthors = async (): Promise<AuthorCard[]> => {
  try {
    const { data, error } = await supabase
      .from("authors")
      .select("name, title, image_url, username")
      .eq("role", "author")
      .order("created_at", { ascending: false });

    if (error) {
      console.error("Error fetching authors:", error);
      return [];
    }

    return data as AuthorCard[];
  } catch (err) {
    console.error("Unexpected error fetching authors:", err);
    return [];
  }
};
