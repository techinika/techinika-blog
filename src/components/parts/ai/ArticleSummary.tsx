"use client";

import React, { useEffect, useState } from "react";
import {
  Loader2,
  Sparkles,
  ChevronDown,
  ChevronUp,
  RotateCcw,
} from "lucide-react";
import { JoinedArticle } from "@/types/article";
import { sanitizeHtml } from "@/lib/sanitize";
import { blocksToHtml } from "@/lib/blocksParser";
import { hasValidAiSummary } from "@/lib/ai-summary-utils";

const SummarySkeleton: React.FC = () => (
  <div className="space-y-3 animate-pulse pt-1">
    <div className="h-4 bg-slate-200 rounded w-full" />
    <div className="h-4 bg-slate-200 rounded w-11/12" />
    <div className="h-4 bg-slate-200 rounded w-4/5" />
  </div>
);

export default function ArticleSummary({
  article,
}: {
  article: JoinedArticle;
}) {
  const articleId = article?.id || "";
  const articleSlug = article?.slug || "";
  const contentSource =
    article?.content?.trim() || blocksToHtml(article?.blocks) || "";
  const canFetchFromServer = Boolean(
    contentSource || articleId || articleSlug,
  );
  const existingSummary = hasValidAiSummary(article?.ai_summary)
    ? article.ai_summary.trim()
    : "";

  const [generatedSummary, setGeneratedSummary] = useState<string>("");
  const [summaryLoading, setSummaryLoading] = useState<boolean>(
    !existingSummary && canFetchFromServer,
  );
  const [errorMsg, setErrorMsg] = useState<string | null>(null);
  const [expanded, setExpanded] = useState(true);

  useEffect(() => {
    if (existingSummary || !canFetchFromServer) return;

    const controller = new AbortController();

    fetch("/api/articles/summary", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ articleId, slug: articleSlug }),
      signal: controller.signal,
    })
      .then(async (res) => {
        const data = (await res.json().catch(() => null)) as {
          html?: string;
          error?: string;
        } | null;
        if (controller.signal.aborted) return;
        if (res.ok && data?.html) {
          setGeneratedSummary(data.html);
          setErrorMsg(null);
        } else {
          setErrorMsg(
            data?.error || "Unable to generate AI summary right now.",
          );
        }
      })
      .catch((err: unknown) => {
        if (controller.signal.aborted) return;
        console.error("Error generating article summary:", err);
        setErrorMsg("Failed to generate AI summary. Please try again.");
      })
      .finally(() => {
        if (!controller.signal.aborted) {
          setSummaryLoading(false);
        }
      });

    return () => {
      controller.abort();
    };
  }, [existingSummary, canFetchFromServer, articleId, articleSlug]);

  const handleRetry = async () => {
    if (!canFetchFromServer || summaryLoading) return;
    setSummaryLoading(true);
    setErrorMsg(null);

    try {
      const res = await fetch("/api/articles/summary", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ articleId, slug: articleSlug }),
      });
      const data = (await res.json().catch(() => null)) as {
        html?: string;
        error?: string;
      } | null;
      if (res.ok && data?.html) {
        setGeneratedSummary(data.html);
      } else {
        setErrorMsg(data?.error || "Unable to generate AI summary right now.");
      }
    } catch (err) {
      console.error("Error retrying article summary:", err);
      setErrorMsg("Failed to generate AI summary. Please try again.");
    } finally {
      setSummaryLoading(false);
    }
  };

  const displaySummary = existingSummary || generatedSummary;
  const isGenerating = !existingSummary && summaryLoading;

  if (!canFetchFromServer && !displaySummary) return null;

  return (
    <div className="mb-8 rounded-2xl bg-slate-50 border border-slate-200/90 overflow-hidden w-full">
      <button
        type="button"
        onClick={() => setExpanded((prev) => !prev)}
        className="w-full flex items-center justify-between gap-3 px-5 py-3.5 bg-blue-50/60 border-b border-slate-200/70 text-left hover:bg-blue-50 transition-colors"
      >
        <div className="flex items-center gap-2.5 min-w-0">
          {isGenerating ? (
            <Loader2 className="w-4 h-4 text-primary animate-spin shrink-0" />
          ) : (
            <Sparkles className="w-4 h-4 text-primary shrink-0" />
          )}
          <span className="text-sm font-bold text-slate-900">
            Quick Summary
          </span>
          {isGenerating && (
            <span className="text-xs font-medium text-primary truncate">
              · Generating...
            </span>
          )}
        </div>
        {expanded ? (
          <ChevronUp className="w-4 h-4 text-slate-500 shrink-0" />
        ) : (
          <ChevronDown className="w-4 h-4 text-slate-500 shrink-0" />
        )}
      </button>

      {expanded && (
        <div className="px-5 py-4">
          {isGenerating ? (
            <div className="space-y-4" role="status" aria-live="polite">
              <SummarySkeleton />
              <div className="flex items-center text-xs font-medium text-slate-600">
                <Loader2 className="animate-spin w-3.5 h-3.5 mr-2 text-primary shrink-0" />
                <span>Generating AI summary for this article...</span>
              </div>
            </div>
          ) : errorMsg ? (
            <div className="flex flex-wrap items-center justify-between gap-3 text-xs text-slate-600">
              <span>{errorMsg}</span>
              <button
                type="button"
                onClick={handleRetry}
                className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-lg border border-slate-200 bg-white text-slate-700 font-semibold hover:bg-slate-50 transition-colors whitespace-nowrap shrink-0"
              >
                <RotateCcw className="w-3.5 h-3.5" />
                Retry
              </button>
            </div>
          ) : (
            displaySummary && (
              <div
                dangerouslySetInnerHTML={{ __html: sanitizeHtml(displaySummary) }}
                className="prose prose-sm sm:prose-base max-w-none text-slate-700 leading-relaxed prose-p:my-2 prose-ul:my-2 prose-li:my-1"
              />
            )
          )}
        </div>
      )}
    </div>
  );
}
