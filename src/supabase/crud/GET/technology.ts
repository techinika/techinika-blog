import supabase from "@/supabase/supabase";
import { Review, TrendingTechnology } from "@/types/technology";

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
