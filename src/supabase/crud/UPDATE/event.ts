import supabase from "@/supabase/supabase";

export async function updateEventViewsField(eventId: string) {
  try {
    const { data } = await supabase
      .from("events")
      .select("views")
      .eq("id", eventId)
      .single();

    await supabase
      .from("events")
      .update({ views: (data?.views ?? 0) + 1 })
      .eq("id", eventId);
  } catch (err) {
    console.error("Unexpected error updating event views:", err);
  }
}

export async function countExternalLinkClicks(eventId: string) {
  try {
    const { data } = await supabase
      .from("events")
      .select("external_link_clicks")
      .eq("id", eventId)
      .single();

    const newValue = String((Number(data?.external_link_clicks) || 0) + 1);

    const { error } = await supabase
      .from("events")
      .update({ external_link_clicks: newValue })
      .eq("id", eventId);

    if (error) {
      console.error(`Failed to update event ${eventId} link clicks:`, error.message);
    }
  } catch (err) {
    console.error("Unexpected error updating link clicks:", err);
  }
}
