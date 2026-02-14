import supabase, { supabaseAdmin } from "@/supabase/supabase";

export async function getCurrentUserId(): Promise<string> {
  const {
    data: { user },
  } = await supabaseAdmin.auth.getUser();

  if (!user) {
    const { data, error } = await supabaseAdmin.auth.signInAnonymously();
    if (error || !data.user) {
      throw new Error("Unable to identify user");
    }
    return data.user.id;
  }

  return user.id;
}

export async function getOrCreateProfileUser() {
  const {
    data: { user },
    error,
  } = await supabaseAdmin.auth.getUser();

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
