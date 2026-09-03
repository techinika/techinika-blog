export async function subscribeToNewsletter(email: string, name?: string) {
  try {
    const response = await fetch("/api/newsletter/subscribe", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ email, name: name || undefined }),
    });

    const data = await response.json().catch(() => ({}));

    if (!response.ok) {
      return { success: false, message: data.message || "Something went wrong." };
    }

    return { success: true, message: data.message || "Subscribed successfully!" };
  } catch (err) {
    console.error("Newsletter subscription error:", err);
    return { success: false, message: "Unexpected error. Please try again." };
  }
}
