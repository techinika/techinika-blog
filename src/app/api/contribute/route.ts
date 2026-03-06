import { supabaseAdmin } from "@/supabase/supabase";
import { NextResponse } from "next/server";

export async function POST(req: Request) {
  try {
    const body = await req.json();

    const {
      title,
      summary,
      content,
      category_id,
      author_name,
      featured_images,
      sources,
      slug,
    } = body;

    const { data: article, error: articleError } = await supabaseAdmin
      .from("articles")
      .insert({
        title,
        summary,
        content,
        category_id,
        featured_images,
        sources,
        slug,
        status: "draft",
      })
      .select()
      .single();

    if (articleError) throw articleError;

    const { error: authorError } = await supabaseAdmin.from("authors").insert({
      name: author_name,
      role: "contributor",
      status: "pending",
    });

    if (authorError) throw authorError;

    return NextResponse.json({
      success: true,
      article_id: article.id,
    });
  } catch (error) {
    console.error(error);

    return NextResponse.json(
      { success: false, message: "Submission failed" },
      { status: 500 },
    );
  }
}
