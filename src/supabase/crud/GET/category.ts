import supabase from "@/supabase/supabase";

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
