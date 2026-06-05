import supabase from "@/supabase/supabase";
import { Opportunity } from "@/types/opportunity";

export const getOpportunities = async (): Promise<Opportunity[]> => {
  try {
    const { data, error } = await supabase
      .from("opportunities")
      .select(
        `
        *,
        company:featured_startups (
           id,
            created_at,
            lang,
            name,
            country,
            logo_url,
            image_ref,
            image:assets!image_ref(id, name, url),
            description,
            learn_more_links,
            industry,
            location,
            avg_rating,
            reviews_count,
            status,
            roles,
            is_featured,
            website,
            email,
            tags,
            slug
        )
      `,
      )
      .order("created_at", { ascending: false })
      .eq("status", "published");
    if (error) {
      console.error("Error fetching opportunities:", error);
      return [];
    }

    return data as unknown as Opportunity[];
  } catch (err) {
    console.error("An unexpected error occurred:", err);
    return [];
  }
};

export const getOneOpportunity = async (
  slug: string,
): Promise<Opportunity | null> => {
  try {
    const { data, error } = await supabase
      .from("opportunities")
      .select(
        `
        *,
        company:featured_startups (
            id,
            created_at,
            lang,
            name,
            country,
            logo_url,
            image_ref,
            image:assets!image_ref(id, name, url),
            description,
            learn_more_links,
            industry,
            location,
            avg_rating,
            reviews_count,
            status,
            roles,
            is_featured,
            website,
            email,
            tags,
            slug
        )
      `,
      )
      .eq("slug", slug)
      .eq("status", "published")
      .single();
    if (error) {
      console.error("Error fetching opportunity:", error);
      return null;
    }

    return data as unknown as Opportunity;
  } catch (err) {
    console.error("An unexpected error occurred:", err);
    return null;
  }
};

export const getOpportunitiesByCompany = async (
  companyId: string,
): Promise<Opportunity[]> => {
  try {
    const { data, error } = await supabase
      .from("opportunities")
      .select(
        `
        id,
        title,
        slug,
        description,
        type,
        organization,
        expires_at,
        salary,
        location,
        tags,
        seo_description,
        full_description,
        created_at,
        company_id
      `,
      )
      .eq("company_id", companyId)
      .order("created_at", { ascending: false });

    if (error) {
      console.error("Error fetching opportunities:", error);
      return [];
    }

    return data as unknown as Opportunity[];
  } catch (err) {
    console.error("Unexpected error fetching opportunities:", err);
    return [];
  }
};

export const getUpcomingOpportunities = async (): Promise<Opportunity[]> => {
  try {
    const today = new Date();
    today.setHours(0, 0, 0, 0);

    const { data, error } = await supabase
      .from("opportunities")
      .select(
        `
        *,
        company:featured_startups (
           id,
            created_at,
            lang,
            name,
            country,
            logo_url,
            image_ref,
            image:assets!image_ref(id, name, url),
            description,
            learn_more_links,
            industry,
            location,
            avg_rating,
            reviews_count,
            status,
            roles,
            is_featured,
            website,
            email,
            tags,
            slug
        )
      `,
      )
      .eq("status", "published")
      .gte("expires_at", today.toISOString())
      .order("expires_at", { ascending: true });

    if (error) {
      console.error("Error fetching opportunities:", error);
      return [];
    }

    return data as unknown as Opportunity[];
  } catch (err) {
    console.error("An unexpected error occurred:", err);
    return [];
  }
};
