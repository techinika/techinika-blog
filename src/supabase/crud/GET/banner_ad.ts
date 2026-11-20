import supabase from "@/supabase/supabase";
import { BannerAd } from "@/types/banner_ad";
import { assetSelectStr } from "@/lib/supabase-constants";

export async function getBannerAds(
  location: "sidebar" | "article_inline",
  limit: number = 5,
  page?: string,
  category?: string,
): Promise<BannerAd[]> {
  try {
    const query = supabase
      .from("banner_ads")
      .select(`*, image:assets!image_ref(${assetSelectStr})`)
      .eq("is_active", true)
      .eq("location", location)
      .order("display_order", { ascending: true })
      .limit(limit);

    const { data, error } = await query;

    if (error) {
      console.error("Error fetching banner ads:", error);
      return [];
    }

    if (!data) return [];

    const now = new Date();
    const filtered = data.filter((ad) => {
      if (ad.start_date && new Date(ad.start_date) > now) return false;
      if (ad.end_date && new Date(ad.end_date) < now) return false;
      if (ad.max_views > 0 && ad.current_views >= ad.max_views) return false;
      // if (
      //   page &&
      //   ad.target_pages &&
      //   !ad.target_pages.split(",").includes(page) &&
      //   ad.target_pages !== ""
      // )
      //   return false;
      // if (
      //   category &&
      //   ad.target_categories &&
      //   !ad.target_categories.split(",").includes(category) &&
      //   ad.target_categories !== ""
      // )
      //   return false;
      return true;
    }).map((ad: any) => ({
      ...ad,
      image: ad.image && Array.isArray(ad.image) ? ad.image[0] || null : ad.image
    }));

    return filtered as BannerAd[];
  } catch (err) {
    console.error("Unexpected error fetching banner ads:", err);
    return [];
  }
}

export async function getSidebarAds(
  page?: string,
  category?: string,
  limit: number = 5,
): Promise<BannerAd[]> {
  return getBannerAds("sidebar", limit, page, category);
}

export async function getArticleInlineAds(
  articleSlug?: string,
  category?: string,
  limit: number = 1,
): Promise<BannerAd[]> {
  return getBannerAds("article_inline", limit, articleSlug, category);
}
