import supabase from "@/supabase/supabase";

export async function updateEventViewsField(
  eventId: string,
  currentValue: number
) {
  try {
    const { data, error } = await supabase
      .from("events")
      .update({ views: currentValue + 1 })
      .eq("slug", eventId);

    if (error) {
      console.error(
        `Supabase Error: Failed to update event ${eventId} field views.`,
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

export async function countExternalLinkClicks(
  eventId: string,
  currentValue: string
) {
  const newValue = String((Number(currentValue) || 0) + 1);
  try {
    const { data, error } = await supabase
      .from("events")
      .update({ external_link_clicks: newValue })
      .eq("slug", eventId);

    if (error) {
      console.error(
        `Supabase Error: Failed to update event ${eventId} field external_link_clicks.`,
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
