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
      console.error("Newsletter subscription error:", {
        status: response.status,
        stage: data?.stage,
        code: data?.code,
        message: data?.message,
      });

      return {
        success: false,
        alreadySubscribed: Boolean(data?.alreadySubscribed),
        stage: typeof data?.stage === "string" ? data.stage : undefined,
        code: typeof data?.code === "string" ? data.code : undefined,
        message:
          data?.message || `Subscription failed (HTTP ${response.status}).`,
      };
    }

    return {
      success: true,
      alreadySubscribed: false,
      message: data.message || "Subscribed successfully!",
    };
  } catch (err) {
    const reason =
      err instanceof Error && err.message ? err.message : "Network error";
    console.error("Newsletter subscription request failed:", err);
    return {
      success: false,
      alreadySubscribed: false,
      stage: "client_fetch",
      code: "CLIENT_FETCH_ERROR",
      message: `Could not submit subscription (${reason}).`,
    };
  }
}
