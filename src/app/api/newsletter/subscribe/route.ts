import { NextResponse } from "next/server";
import { getEnv } from "@/lib/env";

const EMAIL_REGEX = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;

export async function POST(req: Request) {
  try {
    const baseUrl = getEnv("LISTMONK_BASE_URL");
    const listUuid = getEnv("LISTMONK_BLOG_LIST_UUID");

    if (!baseUrl || !listUuid) {
      return NextResponse.json(
        { message: "Newsletter is not configured" },
        { status: 503 }
      );
    }

    let email: string | undefined;
    let name: string | undefined;
    const contentType = req.headers.get("content-type") || "";

    if (contentType.includes("application/json")) {
      const body = await req.json();
      email = body?.email;
      name = body?.name;
    } else {
      const body = await req.formData();
      email = body.get("email") as string | undefined;
      name = body.get("name") as string | undefined;
    }

    email = email?.trim().toLowerCase();
    name = name?.trim();

    if (!email || !EMAIL_REGEX.test(email)) {
      return NextResponse.json(
        { message: "Please enter a valid email address." },
        { status: 400 }
      );
    }

    const form = new URLSearchParams();
    form.set("email", email);
    if (name) form.set("name", name);
    form.append("l", listUuid);

    const response = await fetch(`${baseUrl}/api/public/subscription`, {
      method: "POST",
      headers: { "Content-Type": "application/x-www-form-urlencoded" },
      body: form.toString(),
    });

    const data = await response.json().catch(() => ({}));

    if (!response.ok || data?.data === false) {
      console.error("Listmonk subscription failed:", response.status, data);
      return NextResponse.json(
        { message: "Something went wrong. Please try again." },
        { status: 502 }
      );
    }

    return NextResponse.json({ success: true, message: "Subscribed successfully!" });
  } catch (err) {
    console.error("Unexpected subscription error:", err);
    return NextResponse.json(
      { message: "Unexpected error. Please try again later." },
      { status: 500 }
    );
  }
}
