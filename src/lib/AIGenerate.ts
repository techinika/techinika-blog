"use server";

import { getEnv } from "@/lib/env";
import { getSupabaseAdmin } from "@/supabase/supabase";

const AI_WORKER_URL = (
  getEnv("NEXT_PUBLIC_AI_WORKER_URL") || "https://ai.api.techinika.com"
).replace(/\/+$/, "");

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
    });
  } catch (error) {
    console.error("AI worker network error:", error);
    return { error: "Failed to reach AI worker" };
  }

  const data = await res.json().catch(() => null);
  if (!res.ok) {
    return { error: data?.error || `AI worker error: ${res.status}` };
  }
  return data;
}

async function AIGenerate(prompt: string, type: string) {
  try {
    return await callAiWorker({ endpoint: "generate", prompt, type });
  } catch {
    return { error: "Failed to generate content" };
  }
}

export default AIGenerate;

export async function AIArticleSummary(
  content: string,
  date: string,
  slug?: string,
) {
  try {
    const result = await callAiWorker({ endpoint: "summary", content, date });
    if (result && !result.error && result.html && slug) {
      // Persist cached summary server-side using admin client only if not yet stored
      try {
        await getSupabaseAdmin()
          .from("articles")
          .update({ ai_summary: result.html })
          .eq("slug", slug)
          .eq("status", "published")
          .is("ai_summary", null);
      } catch (err) {
        console.error("Failed to cache AI summary:", err);
      }
    }
    return result;
  } catch {
    return { error: "Failed to generate content" };
  }
}
