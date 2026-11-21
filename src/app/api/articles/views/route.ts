import { NextResponse } from "next/server";
import supabase, { getSupabaseAdmin } from "@/supabase/supabase";

export async function POST(request: Request) {
  try {
    const body = await request.json().catch(() => null);
    const slug = typeof body?.slug === "string" ? body.slug.trim() : "";
    if (!slug || slug.length > 250) {
      return NextResponse.json(
        { error: "Valid slug is required" },
        { status: 400 },
      );
    }

    const client = process.env.SUPABASE_SERVICE_ROLE_KEY
      ? getSupabaseAdmin()
      : supabase;

    const { data: article, error: fetchError } = await client
      .from("articles")
      .select("views")
      .eq("slug", slug)
      .eq("status", "published")
      .maybeSingle();

    if (fetchError || !article) {
      return NextResponse.json({ error: "Article not found" }, { status: 404 });
    }

    const { error } = await client
      .from("articles")
      .update({ views: (Number(article.views) || 0) + 1 })
      .eq("slug", slug)
      .eq("status", "published");

    if (error) {
      console.error("Error incrementing article views:", error);
      return NextResponse.json(
        { error: "Failed to track view" },
        { status: 500 },
      );
    }

    return NextResponse.json({ success: true });
  } catch (err) {
    console.error("Error in article view tracking:", err);
    return NextResponse.json(
      { error: "Internal server error" },
      { status: 500 },
    );
  }
}
