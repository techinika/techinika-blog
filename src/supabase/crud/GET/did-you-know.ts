import supabase from "@/supabase/supabase";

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
