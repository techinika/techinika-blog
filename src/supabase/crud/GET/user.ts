import supabase, { getSupabaseAdmin } from "@/supabase/supabase";

export async function signUpOrLoginUser(
  email: string,
  fullName: string,
): Promise<string> {
  // Check if user exists by attempting to sign in with OTP
  const { error: otpError } = await supabase.auth.signInWithOtp({
    email,
    options: {
      shouldCreateUser: true,
      data: {
        full_name: fullName,
      },
    },
  });

  if (otpError) {
    throw new Error(`Failed to send verification: ${otpError.message}`);
  }

  // For now, we'll create a temporary user ID and handle verification later
  // In production, you'd redirect to a verification page
  throw new Error(
    "Please check your email for a verification link to complete registration",
  );
}

export async function getCurrentUserId(): Promise<string> {
  const {
    data: { user },
  } = await supabase.auth.getUser();

  if (!user) {
    throw new Error("Please log in to register for events");
  }

  return user.id;
}

export async function ensureUserExists(
  email: string,
  fullName: string,
): Promise<string> {
  // This function should be called after user is authenticated
  // It ensures the author record exists

  const {
    data: { user },
  } = await supabase.auth.getUser();

  if (!user) {
    throw new Error("User not authenticated");
  }

  // Check if author record exists
  const { data: existingAuthor } = await supabase
    .from("authors")
    .select("id")
    .eq("id", user.id)
    .single();

  if (!existingAuthor) {
    // Create author record
    const { error: authorError } = await supabase.from("authors").insert({
      id: user.id,
      name: fullName,
      role: "undecided",
    });

    if (authorError) {
      console.error("Failed to create author record:", authorError);
    }
  }

  return user.id;
}

export async function getOrCreateProfileUser() {
  const {
    data: { user },
    error,
  } = await getSupabaseAdmin().auth.getUser();

  if (error || !user) {
    throw new Error("Unable to get auth user");
  }

  const { data: existingUser } = await supabase
    .from("users")
    .select("id")
    .eq("id", user.id)
    .single();

  if (existingUser) {
    return existingUser.id;
  }

  const { error: insertError } = await supabase.from("users").insert({
    id: user.id,
    email: user.email,
  });

  if (insertError) {
    throw insertError;
  }

  return user.id;
}
