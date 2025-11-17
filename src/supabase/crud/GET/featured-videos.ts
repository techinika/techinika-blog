import supabase from "@/supabase/supabase";

export const getFeaturedVideos = async () => {
  try {
    const { data, error } = await supabase.from("featured_videos").select("*");

    if (error) {
      console.error("Error fetching featured videos:", error);
      return [];
    }

    return data;
  } catch (err) {
    console.error("An unexpected error occurred:", err);
    return [];
  }
};
