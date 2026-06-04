import supabase from "@/supabase/supabase";
import { CompanyReview, FeaturedStartup } from "@/types/company";

const companyRelations = `
  *,
  image:assets!image_ref(id, name, url)
`;

export const getFeaturedStartups = async (): Promise<FeaturedStartup[]> => {
  try {
    const { data, error } = await supabase
      .from("featured_startups")
      .select(companyRelations)
      .eq("status", "published");
    if (error) {
      console.error("Error fetching featured companies:", error);
      return [];
    }

    return data as unknown as FeaturedStartup[];
  } catch (err) {
    console.error("An unexpected error occurred:", err);
    return [];
  }
};

export const getOneCompany = async (
  slug: string
): Promise<FeaturedStartup | null> => {
  try {
    const { data, error } = await supabase
      .from("featured_startups")
      .select(companyRelations)
      .eq("slug", slug)
      .eq("status", "published")
      .single();
    if (error) {
      console.error("Error fetching company:", error);
      return null;
    }

    return data as unknown as FeaturedStartup;
  } catch (err) {
    console.error("An unexpected error occurred:", err);
    return null;
  }
};

export async function getCompanyRatingSummary(companyId: string) {
  const { data, error } = await supabase
    .from("company_ratings")
    .select(
      `
        *,
        user:users (
          id,
          nickname
        )
      `
    )
    .eq("company_id", companyId);

  if (error || !data) return [];

  return data as CompanyReview[];
}
