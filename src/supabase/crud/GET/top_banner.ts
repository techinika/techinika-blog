import supabase from "@/supabase/supabase";
import { TopBanner } from "@/types/top_banner";

export async function getActiveTopBanners(): Promise<TopBanner[]> {
  try {
    const { data, error } = await supabase.rpc("get_active_top_banners");

    if (error) {
      console.error("Error fetching top banners:", error);
      return [];
    }

    return data as TopBanner[];
  } catch (err) {
    console.error("Unexpected error fetching top banners:", err);
    return [];
  }
}
