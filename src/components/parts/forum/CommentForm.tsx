"use client";

import React, { useState, useEffect } from "react";
import { Send, Loader2 } from "lucide-react";
import { getCookie, setCookie } from "cookies-next/client";

interface CommentFormProps {
  topicId: string;
  onSuccess: () => void;
}

export const CommentForm: React.FC<CommentFormProps> = ({
  topicId,
  onSuccess,
}) => {
  const [content, setContent] = useState("");
  const [authorName, setAuthorName] = useState("");
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [error, setError] = useState<string | null>(null);

  useEffect(() => {
    const saved = getCookie("crtempuser_name");
    if (typeof saved === "string" && saved.trim()) {
      setAuthorName(saved);
    }
  }, []);

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setError(null);
    setIsSubmitting(true);

    try {
      const response = await fetch(`/api/forum/${topicId}/comments`, {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          content: content.trim(),
          author_name: authorName.trim() || "Anonymous",
        }),
      });

      const data = await response.json();

      if (!response.ok) {
        throw new Error(data.error || "Failed to add comment");
      }

      const trimmedName = authorName.trim();
      if (trimmedName) {
        setCookie("crtempuser_name", trimmedName, {
          path: "/",
          maxAge: 60 * 60 * 24 * 365,
          sameSite: "lax",
        });
      }

      setContent("");
      onSuccess();
    } catch (err: any) {
      setError(err.message || "Something went wrong");
    } finally {
      setIsSubmitting(false);
    }
  };

  return (
    <form onSubmit={handleSubmit} className="space-y-3">
      {error && (
        <div className="p-3 bg-red-50 text-red-700 rounded-lg text-sm">
          {error}
        </div>
      )}

      <div>
        <textarea
          value={content}
          onChange={(e) => setContent(e.target.value)}
          placeholder="Share your thoughts on this idea..."
          required
          maxLength={2000}
          rows={3}
          className="w-full p-3 border border-gray-300 rounded-lg focus:ring-2 focus:ring-primary focus:border-primary resize-y text-sm"
        />
        <p className="text-xs text-gray-400 mt-1 text-right">
          {content.length}/2000
        </p>
      </div>

      <div className="flex items-center flex-wrap gap-3">
        <input
          type="text"
          value={authorName}
          onChange={(e) => setAuthorName(e.target.value)}
          placeholder="Your name (Anonymous)"
          maxLength={100}
          className="flex-1 p-2.5 border border-gray-300 rounded-lg focus:ring-2 focus:ring-primary focus:border-primary text-sm"
        />
        <button
          type="submit"
          disabled={isSubmitting || !content.trim()}
          className="py-2.5 px-6 bg-primary text-white rounded-full font-semibold text-sm hover:bg-primary/90 transition-colors disabled:opacity-50 disabled:cursor-not-allowed flex items-center gap-2 shrink-0"
        >
          {isSubmitting ? (
            <Loader2 className="w-4 h-4 animate-spin" />
          ) : (
            <>
              <Send className="w-4 h-4" />
              Comment
            </>
          )}
        </button>
      </div>
    </form>
  );
};
