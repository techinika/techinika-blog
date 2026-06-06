import supabase from "@/supabase/supabase";

export async function updateOpportunityViewsField(
  slug: string,
  currentValue: number
) {
  try {
    const { error } = await supabase
      .from("opportunities")
      .update({ views: currentValue + 1 })
      .eq("slug", slug);

    if (error) {
      console.error(
        `Failed to update views for opportunity ${slug}.`,
        error.message
      );
    }
  } catch (err) {
    console.error(
      "An unexpected error occurred during the update process:",
      err
    );
  }
}

export async function updateExternalLinksClicks(slug: string) {
  try {
    const { data: opportunity, error: fetchError } = await supabase
      .from("opportunities")
      .select("external_link_clicks")
      .eq("slug", slug)
      .single();

    if (fetchError) {
      console.error("Failed to fetch opportunity:", fetchError);
      return null;
    }

    const newClicks = (opportunity?.external_link_clicks || 0) + 1;

    const { error } = await supabase
      .from("opportunities")
      .update({ external_link_clicks: newClicks })
      .eq("slug", slug);

    if (error) {
      console.error(
        `Failed to update external_link_clicks for ${slug}.`,
        error.message
      );
      return null;
    }

    return newClicks;
  } catch (err) {
    console.error(
      "An unexpected error occurred while updating external_link_clicks:",
      err
    );
  }
}
