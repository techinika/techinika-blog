import supabase from "@/supabase/supabase";
import { ServiceRequest } from "@/types/about";

export async function sendMessage(
  message: string,
  email: string,
  name: string,
  subject: string
) {
  try {
    const { data, error } = await supabase.from("querries").insert({
      message,
      email,
      name,
      subject,
    });

    return { data, error: null };
  } catch (err) {
    console.error("An unexpected error occurred:", err);
    return { data: null, error: err };
  }
}

export async function sendRequest(data: ServiceRequest) {
  const { error } = await supabase.from("requests").insert([data]);

  if (error) {
    console.error("❌ Failed to send request:", error);
    throw new Error(error.message);
  }

  return { success: true };
}
