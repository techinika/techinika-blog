"use client";

import React, { useState } from "react";
import { Loader2 } from "lucide-react";
import { TrendingTechnology } from "@/types/technology";
import { Button } from "@/components/ui/button";
import AIGenerate from "@/lib/AIGenerate";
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

  const handleAction = async (type: string) => {
    setLoading(true);
    const prompt = getPrompt(technology?.name ?? "", type);
    const res = await AIGenerate(prompt, type);
    setResponse(res?.html ?? `<div>No response returned</div>`);
    setLoading(false);
  };

  const getPrompt = (tech: string, type: string) => {
    switch (type) {
      case "project-ideas":
        return `Generate 5 innovative and highly possible research or project ideas that might utilize ${tech} and solve a problem, explain how it solves that problem.`;
      case "learn-more":
        return `Provide an overview of ${tech} with examples and use cases. `;
      case "real-world":
        return `List 5 real-world applications of ${tech} and how other people have used it, provide real examples, if no examples, say there is no example.`;
      default:
        return "No prompt, just say you how you can help people to figure out new ideas";
    }
  };

  return (
    <div className="bg-white border border-gray-200 rounded-2xl p-6 shadow-sm">
      <h2 className="text-xl font-semibold text-gray-800 mb-4">
        💡 Explore {technology?.name} with AI
      </h2>

      <div className="flex flex-wrap gap-3 mb-6">
        <Button
          onClick={() => handleAction("project-ideas")}
          disabled={loading}
          className="px-4 py-2 bg-primary text-white rounded-lg disabled:opacity-60"
        >
          Generate Project / Research Ideas
        </Button>

        <Button
          onClick={() => handleAction("learn-more")}
          disabled={loading}
          className="px-4 py-2 bg-green-600 text-white rounded-lg disabled:opacity-60"
        >
          Learn More About {technology?.name}
        </Button>

        <Button
          onClick={() => handleAction("real-world")}
          disabled={loading}
          className="px-4 py-2 bg-blue-600 text-white rounded-lg disabled:opacity-60"
        >
          See What People Are Doing with {technology?.name}
        </Button>
      </div>

      {loading && (
        <div className="flex items-center text-gray-500">
          <Loader2 className="animate-spin w-5 h-5 mr-2" />
          Generating response...
        </div>
      )}

      {error && <div className="text-red-600 mt-4 text-sm">{error}</div>}

      {!loading && response && (
        <div
          className="prose prose-sm sm:prose lg:prose-lg xl:prose-xl max-w-none! p-4 text-gray-700"
          dangerouslySetInnerHTML={{ __html: sanitizeHtml(response) }}
        />
      )}
    </div>
  );
}
