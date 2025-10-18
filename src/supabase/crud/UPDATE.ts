import supabase from "../supabase";

export async function updateViewsField(
  articleId: string,
  currentValue: number
) {
  try {
    const { data, error } = await supabase
      .from("articles")
      .update({ views: currentValue + 1 })
      .eq("slug", articleId);

    if (error) {
      console.error(
        `Supabase Error: Failed to update article ${articleId} field views.`,
        error.message
      );
      return null;
    }
    console.log(data);
  } catch (err) {
    console.error(
      "An unexpected error occurred during the update process:",
      err
    );
  }
}
