"use client";

import React, { useState } from "react";
import { Loader2, Sparkles } from "lucide-react";
import AIGenerate from "@/lib/AIGenerate";
import { TrendingTechnology } from "@/types/technology";
import { Button } from "@/components/ui/button";
import { sanitizeHtml } from "@/lib/sanitize";

interface GeminiTechAssistantProps {
  technology: TrendingTechnology | null;
}

export default function GeminiTechAssistant({
  technology,
}: GeminiTechAssistantProps) {
  const [response, setResponse] = useState<string>("");
  const [loading, setLoading] = useState<boolean>(false);
  const [error, setError] = useState<string>("");

  const handleAction = async (
    type: "project-ideas" | "learn-more" | "real-world",
  ) => {
    const techName = technology?.name?.trim();
    if (!techName) return;

    setLoading(true);
    setError("");
    try {
      const res = await AIGenerate(techName, type);
      if (res?.error) {
        setError(String(res.error));
        setResponse("");
      } else {
        setResponse(
          typeof res?.html === "string" && res.html.trim()
            ? res.html
            : typeof res?.text === "string" && res.text.trim()
              ? res.text
              : "<p>No response returned.</p>",
        );
      }
    } catch {
      setError("Failed to generate insights right now. Please try again.");
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="bg-white border border-slate-200/80 rounded-2xl p-6 shadow-xs">
      <h2 className="text-xl font-bold text-slate-950 mb-4 flex items-center gap-2">
        <Sparkles className="w-5 h-5 text-primary shrink-0" />
        <span>Explore {technology?.name} with AI</span>
      </h2>

      <div className="flex flex-wrap gap-3 mb-6">
        <Button
          type="button"
          onClick={() => handleAction("project-ideas")}
          disabled={loading}
          className="px-4 py-2 bg-primary text-white rounded-xl disabled:opacity-60"
        >
          Generate Project / Research Ideas
        </Button>

        <Button
          type="button"
          onClick={() => handleAction("learn-more")}
          disabled={loading}
          className="px-4 py-2 bg-emerald-600 hover:bg-emerald-700 text-white rounded-xl disabled:opacity-60"
        >
          Learn More About {technology?.name}
        </Button>

        <Button
          type="button"
          onClick={() => handleAction("real-world")}
          disabled={loading}
          className="px-4 py-2 bg-blue-600 hover:bg-blue-700 text-white rounded-xl disabled:opacity-60"
        >
          See What People Are Doing with {technology?.name}
        </Button>
      </div>

      {loading && (
        <div className="flex items-center text-slate-500 text-sm">
          <Loader2 className="animate-spin w-4 h-4 mr-2 text-primary" />
          Generating response...
        </div>
      )}

      {error && (
        <div
          role="alert"
          className="p-3.5 rounded-xl bg-red-50 border border-red-200 text-red-700 text-sm mt-2"
        >
          {error}
        </div>
      )}

      {!loading && response && (
        <div
          className="prose prose-slate prose-sm sm:prose-base max-w-none p-4 text-slate-700"
          dangerouslySetInnerHTML={{ __html: sanitizeHtml(response) }}
        />
      )}
    </div>
  );
}
