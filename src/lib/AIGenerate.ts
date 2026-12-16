"use server";

import { revalidatePath } from "next/cache";
import { getEnv } from "@/lib/env";
import { getSupabaseAdmin } from "@/supabase/supabase";
import { blocksToHtml } from "@/lib/blocksParser";

const AI_WORKER_URL = (
  getEnv("NEXT_PUBLIC_AI_WORKER_URL") || "https://ai.api.techinika.com"
).replace(/\/+$/, "");

const ALLOWED_TECH_PROMPT_TYPES = new Set([
  "project-ideas",
  "learn-more",
  "real-world",
]);

function buildServerTechPrompt(techName: string, type: string): string {
  switch (type) {
    case "project-ideas":
      return `Generate 5 innovative and practical research or project ideas that utilize ${techName} to solve a real problem, and explain how each solves that problem.`;
    case "learn-more":
      return `Provide a clear overview of ${techName} with practical examples and use cases.`;
    case "real-world":
      return `List 5 real-world applications of ${techName} and how organizations or builders use it, with concrete examples.`;
    default:
      return "";
  }
}

async function callAiWorker(body: Record<string, unknown>) {
  let res: Response;
  try {
    res = await fetch(`${AI_WORKER_URL}/api/ai/${body.endpoint || "generate"}`, {
      method: "POST",
      headers: {
        "Content-Type": "application/json",
        "X-API-Key": getEnv("WORKER_API_KEY") || "",
      },
      body: JSON.stringify(body),
      signal: AbortSignal.timeout(20000),
    });
  } catch (error) {
    console.error("AI worker network error:", error);
    return { error: "Failed to reach AI service" };
  }

  const data = await res.json().catch(() => null);
  if (!res.ok) {
    return { error: data?.error || `AI service error: ${res.status}` };
  }
  return data;
}

async function AIGenerate(techName: string, type: string) {
  try {
    const cleanTech =
      typeof techName === "string" ? techName.trim().slice(0, 100) : "";
    const cleanType = typeof type === "string" ? type.trim() : "";

    if (!cleanTech || !ALLOWED_TECH_PROMPT_TYPES.has(cleanType)) {
      return { error: "Invalid technology assistant request" };
    }

    const { data: techRow } = await getSupabaseAdmin()
      .from("trending_technologies")
      .select("name")
      .ilike("name", cleanTech)
      .maybeSingle();

    const verifiedTechName = techRow?.name || cleanTech;
    const serverPrompt = buildServerTechPrompt(verifiedTechName, cleanType);

    return await callAiWorker({
      endpoint: "generate",
      prompt: serverPrompt,
      type: cleanType,
    });
  } catch {
    return { error: "Failed to generate content" };
  }
}

export default AIGenerate;

function extractWorkerSummaryHtml(result: unknown): string | null {
  if (!result || typeof result !== "object") return null;
  const r = result as Record<string, unknown>;
  const nested =
    r.data && typeof r.data === "object"
      ? (r.data as Record<string, unknown>)
      : null;

  const candidate = [
    r.html,
    r.summary,
    r.text,
    r.content,
    r.result,
    r.message,
    nested?.html,
    nested?.summary,
    nested?.text,
  ].find((val): val is string => typeof val === "string" && val.trim().length > 0);

  if (!candidate) return null;
  const trimmed = candidate.trim();
  if (/<[a-z][\s\S]*>/i.test(trimmed)) {
    return trimmed;
  }

  // Convert plain text paragraphs into basic HTML paragraphs
  const paragraphs = trimmed
    .split(/\n{2,}/)
    .map((p) => p.trim())
    .filter(Boolean)
    .map((p) => `<p>${p.replace(/\n/g, "<br />")}</p>`);
  return paragraphs.join("\n") || `<p>${trimmed}</p>`;
}

export async function AIArticleSummary(
  _content: string,
  _date: string,
  slug?: string,
  articleId?: string,
) {
  try {
    const cleanId =
      typeof articleId === "string" &&
      /^[0-9a-f]{8}-[0-9a-f]{4}-[1-5][0-9a-f]{3}-[89ab][0-9a-f]{3}-[0-9a-f]{12}$/i.test(
        articleId.trim(),
      )
        ? articleId.trim()
        : "";
    const cleanSlug = typeof slug === "string" ? slug.trim().slice(0, 250) : "";
    if (!cleanId && !cleanSlug) {
      return { error: "Article identifier is required" };
    }

    const admin = getSupabaseAdmin();
    let query = admin
      .from("articles")
      .select("id, slug, title, lang, content, blocks, published_at, created_at, ai_summary")
      .eq("status", "published");

    if (cleanId) {
      query = query.eq("id", cleanId);
    } else {
      query = query.eq("slug", cleanSlug).limit(1);
    }

    const { data: article, error: fetchError } = await query.maybeSingle();

    if (fetchError || !article) {
      return { error: "Published article not found" };
    }

    if (article.ai_summary) {
      return { html: article.ai_summary };
    }

    const contentSource =
      article.content?.trim() || blocksToHtml(article.blocks) || "";

    if (!contentSource) {
      return { error: "No article content available to summarize" };
    }

    const prompt = `Summarize this article for me. Keep it concise, with short lines and clear structure but no heading, I just need the result:\n\n${contentSource}`;
    const result = await callAiWorker({
      endpoint: "summary",
      content: prompt,
      title: article.title,
      lang: article.lang,
      date: article.published_at ?? article.created_at,
    });

    if (result && typeof result === "object" && "error" in result && result.error) {
      return { error: String(result.error) };
    }

    const summaryHtml = extractWorkerSummaryHtml(result);
    if (!summaryHtml) {
      return { error: "AI service returned an empty summary" };
    }

    try {
      await admin
        .from("articles")
        .update({ ai_summary: summaryHtml })
        .eq("id", article.id)
        .eq("status", "published")
        .is("ai_summary", null);

      if (article.slug) {
        revalidatePath(`/${article.slug}`);
      }
    } catch (err) {
      console.error("Failed to cache AI summary:", err);
    }

    return { html: summaryHtml };
  } catch {
    return { error: "Failed to generate content" };
  }
}
