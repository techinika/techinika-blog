import supabase from "@/supabase/supabase";

export async function updateOpportunityViewsField(
  opportunityId: string,
  currentValue: number
) {
  try {
    const { data, error } = await supabase
      .from("opportunities")
      .update({ views: currentValue + 1 })
      .eq("slug", opportunityId);

    if (error) {
      console.error(
        `Supabase Error: Failed to update opportunity ${opportunityId} field views.`,
        error.message
      );
      return null;
    }
  } catch (err) {
    console.error(
      "An unexpected error occurred during the update process:",
      err
    );
  }
}

export async function updateExternalLinksClicks(opportunityId: string) {
  try {
    const { data: opportunity, error: fetchError } = await supabase
      .from("opportunities")
      .select("external_link_clicks")
      .eq("slug", opportunityId)
      .single();

    if (fetchError) {
      console.error("Failed to fetch opportunity:", fetchError);
      return null;
    }

    const newClicks = (opportunity?.external_link_clicks || 0) + 1;

    const { error } = await supabase
      .from("opportunities")
      .update({ external_link_clicks: newClicks })
      .eq("slug", opportunityId);

    if (error) {
      console.error(
        `Supabase Error: Failed to update external_link_clicks for ${opportunityId}.`,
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
