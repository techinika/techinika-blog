export async function subscribeToNewsletter(email: string, name?: string) {
  try {
    const cleanEmail = email.trim();
    const cleanName = name?.trim();

    const response = await fetch("/api/newsletter/subscribe", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({
        email: cleanEmail,
        name: cleanName || undefined,
      }),
    });

    const data = await response.json().catch(() => ({}));

    if (!response.ok) {
      return {
        success: false,
        alreadySubscribed: Boolean(data?.alreadySubscribed),
        message: data.message || "Something went wrong.",
      };
    }

    return {
      success: true,
      alreadySubscribed: false,
      message: data.message || "Subscribed successfully!",
    };
  } catch (err) {
    console.error("Newsletter subscription error:", err);
    return {
      success: false,
      alreadySubscribed: false,
      message: "Unexpected error. Please try again.",
    };
  }
}
