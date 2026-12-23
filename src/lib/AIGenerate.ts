"use server";

import { revalidatePath } from "next/cache";
import { getSupabaseAdmin } from "@/supabase/supabase";
import {
  callAiWorker,
  generateAndCacheArticleSummary,
} from "@/lib/ai-summary";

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

export async function AIArticleSummary(
  _content: string,
  _date: string,
  slug?: string,
  articleId?: string,
) {
  try {
    const result = await generateAndCacheArticleSummary({
      articleId,
      slug,
    });
    if (result.error || !result.html) {
      return { error: result.error || "Failed to generate content" };
    }
    if (!result.cached && result.slug) {
      try {
        revalidatePath(`/${result.slug}`);
      } catch (err) {
        console.error("Failed to revalidate article path:", err);
      }
    }
    return { html: result.html };
  } catch {
    return { error: "Failed to generate content" };
  }
}
