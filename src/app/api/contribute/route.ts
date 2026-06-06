import { getSupabaseAdmin } from "@/supabase/supabase";
import { NextResponse } from "next/server";
import { contributeSchema } from "@/lib/schemas";

export async function POST(req: Request) {
  try {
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
        status: "published",
        published_at: new Date(),
      })
      .select()
      .single();

    if (articleError) throw articleError;

    fetch(`${process.env.NEXT_PUBLIC_SITE_URL || 'https://techinika.com'}/api/push/send`, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({
        title: 'New Article Published!',
        message: title,
        url: `/${slug}`,
        articleId: article.id,
      }),
    }).catch(console.error);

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
