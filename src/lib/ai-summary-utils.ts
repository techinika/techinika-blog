export function hasValidAiSummary(value: unknown): value is string {
  if (typeof value !== "string") return false;
  const trimmed = value.trim();
  if (!trimmed) return false;
  const lower = trimmed.toLowerCase();
  if (lower === "null" || lower === "undefined") return false;
  const stripped = trimmed
    .replace(/<[^>]*>/g, " ")
    .replace(/&nbsp;/gi, " ")
    .trim();
  return stripped.length > 0;
}

export function extractWorkerSummaryHtml(result: unknown): string | null {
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
  ].find(
    (val): val is string =>
      typeof val === "string" && val.trim().length > 0,
  );

  if (!candidate) return null;

  // Strip accidental markdown code fences returned by LLMs
  const unfenced = candidate
    .trim()
    .replace(/^```(?:html|markdown|md)?\s*/i, "")
    .replace(/\s*```$/i, "")
    .trim();

  if (!hasValidAiSummary(unfenced)) return null;

  if (/<[a-z][\s\S]*>/i.test(unfenced)) {
    return unfenced;
  }

  const paragraphs = unfenced
    .split(/\n{2,}/)
    .map((p) => p.trim())
    .filter(Boolean)
    .map((p) => `<p>${p.replace(/\n/g, "<br />")}</p>`);
  return paragraphs.join("\n") || `<p>${unfenced}</p>`;
}
