import supabase from "@/supabase/supabase";
import { DidYouKnow } from "@/types/article";

export const getDidYouKnow = async () => {
  try {
    const { count } = await supabase
      .from("quick_bytes")
      .select("*", { count: "exact", head: true })
      .eq("status", "published");

    if (!count) return null;

    const randomIndex = Math.floor(Math.random() * count);

    const { data, error } = await supabase
      .from("quick_bytes")
      .select("*")
      .eq("status", "published")
      .range(randomIndex, randomIndex);

    if (error) {
      console.error(error);
      return null;
    }

    return data;
  } catch (err) {
    console.error(err);
    return null;
  }
};

export const getAllDidYouKnows = async () => {
  try {
    const { data, error } = await supabase
      .from("quick_bytes")
      .select("*")
      .eq("status", "published");

    if (error) {
      console.error(error);
      return null;
    }

    return data;
  } catch (err) {
    console.error(err);
    return null;
  }
};

export const getDidYouKnowBySlug = async (slug: string) => {
  try {
    const { data, error } = await supabase
      .from("quick_bytes")
      .select("*")
      .eq("slug", slug)
      .single();

    if (error) {
      console.error("Error fetching fact by slug:", error);
      return null;
    }

    return data as DidYouKnow;
  } catch (err) {
    console.error("Unexpected error:", err);
    return null;
  }
};

export type RelatedDidYouKnow = {
  title: string;
  summary: string;
  slug: string;
};

export const getRelatedDidYouKnows = async (excludeSlug: string) => {
  try {
    const { data, error } = await supabase
      .from("quick_bytes")
      .select("title, summary, slug")
      .neq("slug", excludeSlug)
      .limit(3);

    if (error) {
      console.error("Error fetching related facts:", error);
      return [];
    }

    return data as RelatedDidYouKnow[];
  } catch (err) {
    console.error("Unexpected error:", err);
    return [];
  }
};
