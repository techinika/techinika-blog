import { getEnv } from "@/lib/env";
import { getSupabaseAdmin } from "@/supabase/supabase";
import { blocksToHtml } from "@/lib/blocksParser";
import {
  extractWorkerSummaryHtml,
  hasValidAiSummary,
} from "@/lib/ai-summary-utils";

export { extractWorkerSummaryHtml, hasValidAiSummary };

export function getAiWorkerUrl(): string {
  return (
    getEnv("NEXT_PUBLIC_AI_WORKER_URL") || "https://ai.api.techinika.com"
  ).replace(/\/+$/, "");
}

export interface AiWorkerResponse extends Record<string, unknown> {
  html?: string;
  text?: string;
  summary?: string;
  error?: string;
}

export async function callAiWorker(
  body: Record<string, unknown>,
  signal?: AbortSignal,
): Promise<AiWorkerResponse> {
  const endpoint =
    typeof body.endpoint === "string" && body.endpoint.trim()
      ? body.endpoint.trim()
      : "generate";
  const timeoutSignal = AbortSignal.timeout(20000);
  const combinedSignal = signal
    ? AbortSignal.any([signal, timeoutSignal])
    : timeoutSignal;

  let res: Response;
  try {
    res = await fetch(`${getAiWorkerUrl()}/api/ai/${endpoint}`, {
      method: "POST",
      headers: {
        "Content-Type": "application/json",
        "X-API-Key": getEnv("WORKER_API_KEY") || "",
      },
      body: JSON.stringify(body),
      signal: combinedSignal,
    });
  } catch (error) {
    console.error("AI worker network error:", error);
    return { error: "Failed to reach AI service" };
  }

  const data = (await res.json().catch(() => null)) as Record<
    string,
    unknown
  > | null;
  if (!res.ok) {
    const errMessage =
      typeof data?.error === "string" && data.error.trim()
        ? data.error
        : `AI service error: ${res.status}`;
    return { error: errMessage };
  }
  return data ?? {};
}

const UUID_REGEX =
  /^[0-9a-f]{8}-[0-9a-f]{4}-[1-5][0-9a-f]{3}-[89ab][0-9a-f]{3}-[0-9a-f]{12}$/i;

export async function generateAndCacheArticleSummary(params: {
  articleId?: string;
  slug?: string;
  signal?: AbortSignal;
}): Promise<{
  html?: string;
  slug?: string;
  cached?: boolean;
  error?: string;
  status?: number;
}> {
  const cleanId =
    typeof params.articleId === "string" &&
    UUID_REGEX.test(params.articleId.trim())
      ? params.articleId.trim()
      : "";
  const cleanSlug =
    typeof params.slug === "string" ? params.slug.trim().slice(0, 250) : "";

  if (!cleanId && !cleanSlug) {
    return { error: "Article identifier is required", status: 400 };
  }

  const admin = getSupabaseAdmin();
  let query = admin
    .from("articles")
    .select(
      "id, slug, title, lang, content, blocks, published_at, created_at, ai_summary",
    )
    .eq("status", "published");

  if (cleanId) {
    query = query.eq("id", cleanId);
  } else {
    query = query.eq("slug", cleanSlug).limit(1);
  }

  const { data: article, error: fetchError } = await query.maybeSingle();

  if (fetchError || !article) {
    return { error: "Published article not found", status: 404 };
  }

  if (hasValidAiSummary(article.ai_summary)) {
    return { html: article.ai_summary, slug: article.slug, cached: true };
  }

  const contentSource =
    (typeof article.content === "string" ? article.content.trim() : "") ||
    blocksToHtml(article.blocks) ||
    "";

  if (!contentSource) {
    return {
      error: "No article content available to summarize",
      status: 422,
    };
  }

  const prompt = `Summarize this article for me. Keep it concise, with short lines and clear structure but no heading, I just need the result:\n\n${contentSource}`;
  const result = await callAiWorker(
    {
      endpoint: "summary",
      content: prompt,
      title: article.title,
      lang: article.lang,
      date: article.published_at ?? article.created_at,
    },
    params.signal,
  );

  if (typeof result.error === "string" && result.error) {
    return { error: result.error, status: 502 };
  }

  const summaryHtml = extractWorkerSummaryHtml(result);
  if (!summaryHtml) {
    return { error: "AI service returned an empty summary", status: 502 };
  }

  try {
    let updateQuery = admin
      .from("articles")
      .update({ ai_summary: summaryHtml })
      .eq("id", article.id)
      .eq("status", "published");

    updateQuery =
      article.ai_summary === null
        ? updateQuery.is("ai_summary", null)
        : updateQuery.eq("ai_summary", article.ai_summary);

    await updateQuery;
  } catch (err) {
    console.error("Failed to cache AI summary:", err);
  }

  return { html: summaryHtml, slug: article.slug, cached: false };
}
