import supabase from "../supabase";

export async function addSubscriber(email: string) {
  try {
    const { data, error } = await supabase
      .from("subscribers")
      .insert({ email });

    // Handle specific error cases, such as a duplicate email.
    if (error) {
      if (error.code === "23505") {
        console.error("This email is already subscribed!");
      } else {
        console.error("Supabase insertion error:", error.message);
      }
      return { data: null, error };
    }

    console.log("Successfully subscribed:", email);
    return { data, error: null };
  } catch (err) {
    console.error("An unexpected error occurred:", err);
    return { data: null, error: err };
  }
}
