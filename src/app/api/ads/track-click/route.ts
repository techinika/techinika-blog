import { NextResponse } from "next/server";
import supabase from "@/supabase/supabase";

export async function POST(request: Request) {
  try {
    const { ad_id } = await request.json();

    if (!ad_id) {
      return NextResponse.json(
        { error: "Ad ID is required" },
        { status: 400 }
      );
    }

    // First get current clicks count
    const { data: ad, error: fetchError } = await supabase
      .from("banner_ads")
      .select("current_clicks")
      .eq("id", ad_id)
      .single();

    if (fetchError || !ad) {
      console.error("Error fetching ad:", fetchError);
      return NextResponse.json(
        { error: "Ad not found" },
        { status: 404 }
      );
    }

    // Update with incremented value
    const { error } = await supabase
      .from("banner_ads")
      .update({ 
        current_clicks: (ad.current_clicks || 0) + 1,
        updated_at: new Date().toISOString()
      })
      .eq("id", ad_id);

    if (error) {
      console.error("Error incrementing ad clicks:", error);
      return NextResponse.json(
        { error: "Failed to track click" },
        { status: 500 }
      );
    }

    return NextResponse.json({ success: true });
  } catch (err) {
    console.error("Error in ad click tracking:", err);
    return NextResponse.json(
      { error: "Internal server error" },
      { status: 500 }
    );
  }
}