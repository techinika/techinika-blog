import { NextResponse } from "next/server";
import { revalidatePath } from "next/cache";
import { checkRateLimit } from "@/lib/rate-limit";
import { generateAndCacheArticleSummary } from "@/lib/ai-summary";

export const dynamic = "force-dynamic";

export async function POST(request: Request) {
  const limit = checkRateLimit(request, {
    bucket: "article_ai_summary",
    limit: 15,
    windowMs: 60_000,
  });

  if (!limit.allowed) {
    return NextResponse.json(
      { error: "Too many summary requests. Please try again shortly." },
      {
        status: 429,
        headers: { "Retry-After": String(limit.retryAfterSeconds) },
      },
    );
  }

  const body = (await request.json().catch(() => null)) as {
    articleId?: unknown;
    slug?: unknown;
  } | null;

  const articleId =
    typeof body?.articleId === "string" ? body.articleId : undefined;
  const slug = typeof body?.slug === "string" ? body.slug : undefined;

  try {
    const result = await generateAndCacheArticleSummary({
      articleId,
      slug,
      signal: request.signal,
    });

    if (result.error || !result.html) {
      return NextResponse.json(
        { error: result.error || "Unable to generate AI summary right now." },
        { status: result.status || 500 },
      );
    }

    if (!result.cached && result.slug) {
      try {
        revalidatePath(`/${result.slug}`);
      } catch (err) {
        console.error("Failed to revalidate article path:", err);
      }
    }

    return NextResponse.json({
      html: result.html,
      cached: Boolean(result.cached),
    });
  } catch (err) {
    console.error("Unexpected error generating article summary:", err);
    return NextResponse.json(
      { error: "Failed to generate AI summary." },
      { status: 500 },
    );
  }
}
