import { slugToName } from "@/lib/utils";
import supabase from "@/supabase/supabase";
import { Category } from "@/types/article";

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

    return data as Category[];
  } catch (err) {
    console.error("An unexpected error occurred:", err);
    return [] as Category[];
  }
};

export async function getCategoryIdBySlug(
  slug: string,
): Promise<string | null> {
  const name = slugToName(slug);
  const { data, error } = await supabase
    .from("categories")
    .select("id")
    .eq("name", name)
    .single();

  if (error) {
    console.error("Error fetching category by slug:", error);
    return null;
  }

  return data.id;
}

export async function getCategoryPage(slug: string) {
  const categoryId = await getCategoryIdBySlug(slug);

  if (!categoryId) return null;
  const { data, error } = await supabase.rpc("get_category_page", {
    category_slug: categoryId,
  });

  if (error) {
    console.error(error);
    return null;
  }

  return data;
}
