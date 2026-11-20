"use client";

import React, { useEffect, useState } from "react";
import { Loader2, Sparkles, ChevronDown, ChevronUp } from "lucide-react";
import { JoinedArticle } from "@/types/article";
import { AIArticleSummary } from "@/lib/AIGenerate";
import { sanitizeHtml } from "@/lib/sanitize";
import { blocksToHtml } from "@/lib/blocksParser";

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
  const [summary, setSummary] = useState<string>(article?.ai_summary || "");
  const [summaryLoading, setSummaryLoading] = useState(false);
  const [expanded, setExpanded] = useState(true);

  const contentSource =
    article?.content?.trim() || blocksToHtml(article?.blocks) || "";

  useEffect(() => {
    const summarizeArticle = async () => {
      if (!contentSource) return;

      if (article?.ai_summary) {
        setSummary(article.ai_summary);
        return;
      }

      setSummaryLoading(true);
      setSummary("");

      try {
        const prompt = `Summarize this article for me. Keep it concise, with short lines and clear structure but no heading, I just need the result:\n\n${contentSource}`;
        const res = await AIArticleSummary(
          prompt,
          article?.created_at,
          article?.slug,
        );

        if (res?.error || !res?.html) {
          setSummary(`<p>No summary available.</p>`);
        } else {
          setSummary(res.html);
        }
      } catch (err) {
        setSummary(
          `<p class="text-red-600">Failed to generate summary. Please try again later.</p>`,
        );
        console.error("Error generating article summary:", err);
      } finally {
        setSummaryLoading(false);
      }
    };

    summarizeArticle();
  }, [contentSource, article?.created_at, article?.ai_summary, article?.slug]);

  if (!contentSource && !summary) return null;

  return (
    <div className="mb-8 rounded-2xl bg-slate-50 border border-slate-200/90 overflow-hidden max-w-[68ch]">
      <button
        type="button"
        onClick={() => setExpanded((prev) => !prev)}
        className="w-full flex items-center justify-between gap-3 px-5 py-3.5 bg-blue-50/60 border-b border-slate-200/70 text-left hover:bg-blue-50 transition-colors"
      >
        <div className="flex items-center gap-2.5">
          <Sparkles className="w-4 h-4 text-primary shrink-0" />
          <span className="text-sm font-bold text-slate-900">
            Quick Summary
          </span>
        </div>
        {expanded ? (
          <ChevronUp className="w-4 h-4 text-slate-500" />
        ) : (
          <ChevronDown className="w-4 h-4 text-slate-500" />
        )}
      </button>

      {expanded && (
        <div className="px-5 py-4">
          {summaryLoading ? (
            <div className="space-y-4">
              <SummarySkeleton />
              <div className="flex items-center text-xs font-medium text-slate-500">
                <Loader2 className="animate-spin w-3.5 h-3.5 mr-2 text-primary" />
                <span>Summarizing key points...</span>
              </div>
            </div>
          ) : (
            summary && (
              <div
                dangerouslySetInnerHTML={{ __html: sanitizeHtml(summary) }}
                className="prose prose-sm sm:prose-base max-w-none text-slate-700 leading-relaxed prose-p:my-2 prose-ul:my-2 prose-li:my-1"
              />
            )
          )}
        </div>
      )}
    </div>
  );
}
