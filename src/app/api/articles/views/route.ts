import { NextResponse } from "next/server";
import supabase from "@/supabase/supabase";

export async function POST(request: Request) {
  try {
    const { slug } = await request.json();

    if (!slug) {
      return NextResponse.json({ error: "Slug is required" }, { status: 400 });
    }

    const { data: article, error: fetchError } = await supabase
      .from("articles")
      .select("views")
      .eq("slug", slug)
      .single();

    if (fetchError || !article) {
      console.error("Error fetching article views:", fetchError);
      return NextResponse.json({ error: "Article not found" }, { status: 404 });
    }

    const { error } = await supabase
      .from("articles")
      .update({ views: (Number(article.views) || 0) + 1 })
      .eq("slug", slug);

    if (error) {
      console.error("Error incrementing article views:", error);
      return NextResponse.json(
        { error: "Failed to track view" },
        { status: 500 }
      );
    }

    return NextResponse.json({ success: true });
  } catch (err) {
    console.error("Error in article view tracking:", err);
    return NextResponse.json(
      { error: "Internal server error" },
      { status: 500 }
    );
  }
}
