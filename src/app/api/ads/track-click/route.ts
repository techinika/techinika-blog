import { NextResponse } from "next/server";
import supabase, { getSupabaseAdmin } from "@/supabase/supabase";

const UUID_REGEX =
  /^[0-9a-f]{8}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{12}$/i;

export async function POST(request: Request) {
  try {
    const body = await request.json().catch(() => null);
    const ad_id = typeof body?.ad_id === "string" ? body.ad_id.trim() : "";

    if (!ad_id || !UUID_REGEX.test(ad_id)) {
      return NextResponse.json(
        { error: "Valid ad ID is required" },
        { status: 400 },
      );
    }

    const client = process.env.SUPABASE_SERVICE_ROLE_KEY
      ? getSupabaseAdmin()
      : supabase;

    const { data: ad, error: fetchError } = await client
      .from("banner_ads")
      .select("current_clicks, status")
      .eq("id", ad_id)
      .maybeSingle();

    if (fetchError || !ad || (ad.status && ad.status !== "active")) {
      return NextResponse.json({ error: "Ad not found" }, { status: 404 });
    }

    const { error } = await client
      .from("banner_ads")
      .update({
        current_clicks: (Number(ad.current_clicks) || 0) + 1,
        updated_at: new Date().toISOString(),
      })
      .eq("id", ad_id);

    if (error) {
      console.error("Error incrementing ad clicks:", error);
      return NextResponse.json(
        { error: "Failed to track click" },
        { status: 500 },
      );
    }

    return NextResponse.json({ success: true });
  } catch (err) {
    console.error("Error in ad click tracking:", err);
    return NextResponse.json(
      { error: "Internal server error" },
      { status: 500 },
    );
  }
}