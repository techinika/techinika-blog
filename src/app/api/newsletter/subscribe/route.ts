import { NextResponse } from "next/server";
import { getEnv } from "@/lib/env";
import { getEventAdminClient } from "@/lib/event-service";
import { normalizeHttpUrl } from "@/lib/utils";

const EMAIL_REGEX = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;

export async function POST(req: Request) {
  try {
    const rawBaseUrl = getEnv("LISTMONK_BASE_URL");
    const baseUrl = normalizeHttpUrl(rawBaseUrl);
    const listUuid = getEnv("LISTMONK_BLOG_LIST_UUID");

    if (!baseUrl || !listUuid) {
      return NextResponse.json(
        { message: "Newsletter is not configured" },
        { status: 503 },
      );
    }

    const supabase = getEventAdminClient();
    if (!supabase) {
      return NextResponse.json(
        { message: "Subscriber database is not configured" },
        { status: 503 },
      );
    }

    let rawEmail: unknown;
    let rawName: unknown;
    const contentType = req.headers.get("content-type") || "";

    if (contentType.includes("application/json")) {
      const body = await req.json().catch(() => null);
      if (!body || typeof body !== "object") {
        return NextResponse.json(
          { message: "Invalid request payload." },
          { status: 400 },
        );
      }
      rawEmail = (body as Record<string, unknown>).email;
      rawName = (body as Record<string, unknown>).name;
    } else {
      const body = await req.formData().catch(() => null);
      if (!body) {
        return NextResponse.json(
          { message: "Invalid request payload." },
          { status: 400 },
        );
      }
      rawEmail = body.get("email");
      rawName = body.get("name");
    }

    const email =
      typeof rawEmail === "string" ? rawEmail.trim().toLowerCase() : "";
    const name =
      typeof rawName === "string" ? rawName.trim().slice(0, 150) : "";

    if (!email || email.length > 254 || !EMAIL_REGEX.test(email)) {
      return NextResponse.json(
        { message: "Please enter a valid email address." },
        { status: 400 },
      );
    }

    // 1. Block duplicate subscriptions if email already exists in subscribers table
    const escapedEmail = email.replace(/[\\%_]/g, "\\$&");
    const { data: existingSubscriber, error: lookupError } = await supabase
      .from("subscribers")
      .select("id")
      .ilike("email", escapedEmail)
      .limit(1)
      .maybeSingle();

    if (lookupError) {
      console.error(
        "Subscriber lookup failed:",
        lookupError.message || lookupError,
      );
      return NextResponse.json(
        { message: "Unable to verify subscription status. Please try again." },
        { status: 500 },
      );
    }

    if (existingSubscriber) {
      return NextResponse.json(
        {
          success: false,
          alreadySubscribed: true,
          message: "This email is already subscribed.",
        },
        { status: 409 },
      );
    }

    // 2. Save subscriber to Listmonk
    const form = new URLSearchParams();
    form.set("email", email);
    if (name) form.set("name", name);
    form.append("l", listUuid);

    const response = await fetch(`${baseUrl}/api/public/subscription`, {
      method: "POST",
      headers: { "Content-Type": "application/x-www-form-urlencoded" },
      body: form.toString(),
      signal: AbortSignal.timeout(10000),
    });

    const data = await response.json().catch(() => ({}));

    if (!response.ok || data?.data === false) {
      console.error("Listmonk subscription failed:", response.status, data);
      return NextResponse.json(
        { message: "Something went wrong. Please try again." },
        { status: 502 },
      );
    }

    // 3. Persist subscriber to Supabase subscribers table
    const insertPayload: Record<string, unknown> = {
      email,
      subscribed: true,
      ...(name ? { name } : {}),
    };

    let { error: insertError } = await supabase
      .from("subscribers")
      .insert(insertPayload);

    // Fallback if subscribers.name column has not been migrated yet
    if (insertError?.code === "42703" && name) {
      const fallback = await supabase
        .from("subscribers")
        .insert({ email, subscribed: true });
      insertError = fallback.error;
    }

    if (insertError) {
      if (insertError.code === "23505") {
        return NextResponse.json(
          {
            success: false,
            alreadySubscribed: true,
            message: "This email is already subscribed.",
          },
          { status: 409 },
        );
      }

      console.error(
        "Failed to save subscriber to database:",
        insertError.message || insertError,
      );
      return NextResponse.json(
        { message: "Could not save your subscription. Please try again." },
        { status: 500 },
      );
    }

    return NextResponse.json({
      success: true,
      message: "Subscribed successfully!",
    });
  } catch (err) {
    console.error("Unexpected subscription error:", err);
    return NextResponse.json(
      { message: "Unexpected error. Please try again later." },
      { status: 500 },
    );
  }
}
