import { NextResponse } from "next/server";
import supabase, { getSupabaseAdmin } from "@/supabase/supabase";
import { UUID_REGEX } from "@/lib/event-service";

export async function POST(request: Request) {
  try {
    const body = await request.json().catch(() => null);
    const eventId = typeof body?.eventId === "string" ? body.eventId.trim() : "";
    if (!eventId || !UUID_REGEX.test(eventId)) {
      return NextResponse.json(
        { error: "Valid event ID is required" },
        { status: 400 },
      );
    }

    const client = process.env.SUPABASE_SERVICE_ROLE_KEY
      ? getSupabaseAdmin()
      : supabase;

    const { data: eventRow, error: fetchError } = await client
      .from("events")
      .select("views")
      .eq("id", eventId)
      .eq("publish_status", "published")
      .maybeSingle();

    if (fetchError || !eventRow) {
      return NextResponse.json({ error: "Event not found" }, { status: 404 });
    }

    const { error } = await client
      .from("events")
      .update({ views: (Number(eventRow.views) || 0) + 1 })
      .eq("id", eventId)
      .eq("publish_status", "published");

    if (error) {
      console.error("Error incrementing event views:", error);
      return NextResponse.json(
        { error: "Failed to track view" },
        { status: 500 },
      );
    }

    return NextResponse.json({ success: true });
  } catch (err) {
    console.error("Error in event view tracking:", err);
    return NextResponse.json(
      { error: "Internal server error" },
      { status: 500 },
    );
  }
}
