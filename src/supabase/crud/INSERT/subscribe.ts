import supabase from "@/supabase/supabase";

export async function addSubscriber(email: string) {
  try {
    if (!email) {
      return { success: false, message: "Email is required" };
    }

    const { data: existing, error: fetchError } = await supabase
      .from("subscribers")
      .select("id, subscribed")
      .eq("email", email)
      .single();

    // If not found → create new subscriber
    if (fetchError && fetchError.code === "PGRST116") {
      const { error: insertError } = await supabase
        .from("subscribers")
        .insert({ email, subscribed: true });

      if (insertError) {
        console.error("Insert error:", insertError.message);
        return { success: false, message: "Failed to subscribe" };
      }

      return {
        success: true,
        message: "Subscribed successfully",
      };
    }

    // Already subscribed
    if (existing?.subscribed === true) {
      return {
        success: false,
        message: "You are already subscribed",
      };
    }

    // Was unsubscribed → resubscribe
    const { error: updateError } = await supabase
      .from("subscribers")
      .update({ subscribed: true })
      .eq("email", email);

    if (updateError) {
      console.error("Update error:", updateError.message);
      return { success: false, message: "Failed to resubscribe" };
    }

    return {
      success: true,
      message: "You have subscribed successfully again",
    };
  } catch (err) {
    console.error("Unexpected error:", err);
    return { success: false, message: "Something went wrong" };
  }
}

export async function unsubscribeUser(email: string) {
  try {
    if (!email) {
      return { success: false, message: "Email is required" };
    }

    const { data: existing, error: fetchError } = await supabase
      .from("subscribers")
      .select("id")
      .eq("email", email)
      .single();

    if (fetchError || !existing) {
      return {
        success: false,
        message: "Subscriber not found",
      };
    }

    const { error: updateError } = await supabase
      .from("subscribers")
      .update({ subscribed: false })
      .eq("email", email);

    if (updateError) {
      console.error("Unsubscribe error:", updateError.message);
      return { success: false, message: "Failed to unsubscribe" };
    }

    return {
      success: true,
      message: "You have been unsubscribed successfully",
    };
  } catch (err) {
    console.error("Unexpected error:", err);
    return { success: false, message: "Something went wrong" };
  }
}
