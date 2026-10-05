"use client";

import React, { useEffect, useState } from "react";
import { Loader2, Bot } from "lucide-react";
import { JoinedArticle } from "@/types/article";
import { AIArticleSummary } from "@/lib/AIGenerate";
import { updateAISummaryField } from "@/supabase/crud/UPDATE/article";
import { sanitizeHtml } from "@/lib/sanitize";
import { blocksToHtml } from "@/lib/blocksParser";

const SummarySkeleton: React.FC = () => (
  <div className="space-y-5 animate-pulse pt-2">
    <div className="h-6 bg-blue-100 rounded-lg w-1/3"></div>
    <div className="space-y-3">
      <div className="h-4 bg-gray-200 rounded w-full"></div>
      <div className="h-4 bg-gray-200 rounded w-11/12"></div>
      <div className="h-4 bg-gray-200 rounded w-5/6"></div>
      <div className="h-4 bg-gray-200 rounded w-full"></div>
    </div>
    <div className="h-3 bg-gray-200 rounded w-2/5 mt-5"></div>
  </div>
);

export default function ArticleSummary({
  article,
}: {
  article: JoinedArticle;
}) {
  const [summary, setSummary] = useState<string>(article?.ai_summary || "");
  const [summaryLoading, setSummaryLoading] = useState(false);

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
        const res = await AIArticleSummary(prompt, article?.created_at);
        if (res?.error || !res?.html) {
          setSummary(`<p>No summary available.</p>`);
        } else {
          setSummary(res.html);
          try {
            await updateAISummaryField(article.slug, res.html);
          } catch (err) {
            console.error("Failed to persist AI summary:", err);
          }
        }
      } catch (err) {
        setSummary(
          `<p class="text-red-500">Failed to generate summary. Please try again later.</p>`,
        );
        console.error("Error generating article summary:", err);
      } finally {
        setSummaryLoading(false);
      }
    };
    summarizeArticle();
  }, [contentSource, article?.created_at]);

  return (
    <div>
      <div
        className={`rounded-xl bg-white 
                           border border-gray-200 transition duration-500 ease-in-out text-sm
                           ${
                             summaryLoading
                               ? "border-l-4 border-primary/40"
                               : "border-l-4 border-primary"
                           }`}
      >
        <div className="flex items-center gap-2 p-3 rounded-t-xl bg-blue-50 border-b border-blue-100">
          <Bot className="w-4 h-4 text-primary" />
          <h2 className="text-sm font-bold text-gray-800">AI Quick Summary</h2>
        </div>

        <div>
          {summaryLoading ? (
            <div className="flex flex-col justify-center p-4">
              <SummarySkeleton />
              <div className="flex items-center justify-center mt-8 text-primary">
                <Loader2 className="animate-spin w-5 h-5 mr-2" />
                <p className="text-sm text-gray-500">
                  AI is generating insights...
                </p>
              </div>
            </div>
          ) : (
            summary && (
              <div
                dangerouslySetInnerHTML={{ __html: sanitizeHtml(summary) }}
                className="p-4 text-[13px] leading-6 text-gray-700 [&_ul]:list-disc [&_ul]:pl-5 [&_ol]:list-decimal [&_ol]:pl-5 [&_li]:mb-1 transition-opacity duration-1000 opacity-100"
              ></div>
            )
          )}
        </div>
      </div>
    </div>
  );
}
