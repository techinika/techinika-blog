import supabase from "@/supabase/supabase";
import { ServiceRequest } from "@/types/about";

const EMAIL_REGEX = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;

export async function sendMessage(
  message: string,
  email: string,
  name: string,
  subject: string,
) {
  try {
    const cleanEmail = typeof email === "string" ? email.trim().toLowerCase() : "";
    const cleanMessage = typeof message === "string" ? message.trim() : "";
    const cleanName = typeof name === "string" ? name.trim().slice(0, 120) : "";
    const cleanSubject = typeof subject === "string" ? subject.trim().slice(0, 200) : "";

    if (!cleanEmail || cleanEmail.length > 254 || !EMAIL_REGEX.test(cleanEmail)) {
      return { data: null, error: { message: "Please provide a valid email address." } };
    }

    if (!cleanMessage || cleanMessage.length > 5000) {
      return { data: null, error: { message: "Please enter a message (under 5000 characters)." } };
    }

    const { data, error } = await supabase.from("querries").insert({
      message: cleanMessage,
      email: cleanEmail,
      name: cleanName || "Visitor",
      subject: cleanSubject || "General Inquiry",
    });

    if (error) {
      console.error("Failed to insert contact message:", error);
      return { data: null, error };
    }

    return { data, error: null };
  } catch (err) {
    console.error("An unexpected error occurred:", err);
    return { data: null, error: err };
  }
}

export async function sendRequest(data: ServiceRequest) {
  const cleanEmail = typeof data.email === "string" ? data.email.trim().toLowerCase() : "";
  const cleanName = typeof data.name === "string" ? data.name.trim().slice(0, 120) : "";
  const cleanDetails = typeof data.details === "string" ? data.details.trim().slice(0, 5000) : "";

  if (!cleanName || !cleanEmail || !EMAIL_REGEX.test(cleanEmail) || !cleanDetails) {
    throw new Error("Please complete all required fields with a valid email.");
  }

  const { error } = await supabase.from("requests").insert([
    {
      package_id: String(data.package_id || "").slice(0, 100),
      package_title: String(data.package_title || "").slice(0, 200),
      package_price: String(data.package_price || "").slice(0, 100),
      name: cleanName,
      email: cleanEmail,
      company: typeof data.company === "string" ? data.company.trim().slice(0, 150) : "",
      phone: typeof data.phone === "string" ? data.phone.trim().slice(0, 40) : "",
      details: cleanDetails,
    },
  ]);

  if (error) {
    console.error("Failed to send request:", error);
    throw new Error("Failed to submit request. Please try again.");
  }

  return { success: true };
}
