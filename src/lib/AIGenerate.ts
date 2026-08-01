"use server";

const AI_WORKER_URL = (
  process.env.NEXT_PUBLIC_AI_WORKER_URL || "http://localhost:8788"
).replace(/\/+$/, "");

async function callAiWorker(body: Record<string, unknown>) {
  const res = await fetch(`${AI_WORKER_URL}/api/ai/${body.endpoint || "generate"}`, {
    method: "POST",
    headers: {
      "Content-Type": "application/json",
      "X-API-Key": process.env.WORKER_API_KEY || "",
    },
    body: JSON.stringify(body),
  });

  if (!res.ok) {
    return { error: "Failed to generate content" };
  }

  return res.json();
}

async function AIGenerate(prompt: string, type: string) {
  try {
    return await callAiWorker({ endpoint: "generate", prompt, type });
  } catch (error) {
    return { error: "Failed to generate content" };
  }
}

export default AIGenerate;

export async function AIArticleSummary(content: string, date: string) {
  try {
    return await callAiWorker({ endpoint: "summary", content, date });
  } catch (error) {
    return { error: "Failed to generate content" };
  }
}
