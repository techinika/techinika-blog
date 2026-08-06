import { getSupabaseAdmin } from "@/supabase/supabase";
import { NextResponse } from "next/server";
import { contributeSchema } from "@/lib/schemas";
import { authenticateRequest } from "@/lib/supabase-server";

export async function POST(req: Request) {
  try {
    const auth = await authenticateRequest();
    if ("error" in auth) {
      return auth.error;
    }

    const body = await req.json();

    const parsed = contributeSchema.safeParse(body);
    if (!parsed.success) {
      return NextResponse.json(
        { success: false, message: "Validation failed", errors: parsed.error.flatten() },
        { status: 400 }
      );
    }

    const {
      title,
      summary,
      content,
      category_id,
      author_name,
      featured_images,
      sources,
      slug,
    } = parsed.data;

    const { data: article, error: articleError } = await getSupabaseAdmin()
      .from("articles")
      .insert({
        title,
        summary,
        content,
        category_id,
        featured_images,
        sources,
        slug,
        author_name,
        status: "draft",
      })
      .select()
      .single();

    if (articleError) throw articleError;

    return NextResponse.json({
      success: true,
      article_id: article.id,
      status: "draft",
    });
  } catch (error) {
    console.error(error);

    return NextResponse.json(
      { success: false, message: "Submission failed" },
      { status: 500 },
    );
  }
}
