import supabase from "@/supabase/supabase";

export async function updateViewsField(
  articleId: string,
  currentValue: string
) {
  const newValue = String(Number(currentValue) + 1);
  try {
    const { data, error } = await supabase
      .from("articles")
      .update({ views: newValue })
      .eq("slug", articleId);

    if (error) {
      console.error(
        `Supabase Error: Failed to update article ${articleId} field views.`,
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

export async function updateAISummaryField(
  articleId: string,
  newValue: string
) {
  try {
    const { data, error } = await supabase
      .from("articles")
      .update({ ai_summary: newValue })
      .eq("slug", articleId);

    if (error) {
      console.error(
        `Supabase Error: Failed to update article ${articleId} field ai_summary.`,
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
