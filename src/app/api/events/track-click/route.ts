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
      .select("external_link_clicks")
      .eq("id", eventId)
      .eq("publish_status", "published")
      .maybeSingle();

    if (fetchError || !eventRow) {
      return NextResponse.json({ error: "Event not found" }, { status: 404 });
    }

    const nextCount = String((Number(eventRow.external_link_clicks) || 0) + 1);
    const { error } = await client
      .from("events")
      .update({ external_link_clicks: nextCount })
      .eq("id", eventId)
      .eq("publish_status", "published");

    if (error) {
      console.error("Error incrementing event link clicks:", error);
      return NextResponse.json(
        { error: "Failed to track click" },
        { status: 500 },
      );
    }

    return NextResponse.json({ success: true });
  } catch (err) {
    console.error("Error in event link click tracking:", err);
    return NextResponse.json(
      { error: "Internal server error" },
      { status: 500 },
    );
  }
}
