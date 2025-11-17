
import supabase from "@/supabase/supabase";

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
