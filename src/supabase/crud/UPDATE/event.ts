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
