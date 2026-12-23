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
    let active = true;
    Promise.resolve()
      .then(() => getCookie("crtempuser_name"))
      .then((saved) => {
        if (active && typeof saved === "string" && saved.trim()) {
          setAuthorName((prev) => prev || saved);
        }
      })
      .catch(() => {
        // Ignore cookie read failures
      });
    return () => {
      active = false;
    };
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

      const data = await response.json().catch(() => ({}));

      if (!response.ok) {
        throw new Error(data.error || "Failed to add comment");
      }

      const trimmedName = authorName.trim();
      if (trimmedName) {
        try {
          setCookie("crtempuser_name", trimmedName, {
            path: "/",
            maxAge: 60 * 60 * 24 * 365,
            sameSite: "lax",
          });
        } catch {
          // Ignore cookie write failures
        }
      }

      setContent("");
      onSuccess();
    } catch (err: unknown) {
      setError(err instanceof Error ? err.message : "Something went wrong");
    } finally {
      setIsSubmitting(false);
    }
  };

  return (
    <form onSubmit={handleSubmit} className="space-y-4">
      {error && (
        <div
          role="alert"
          className="p-3 bg-red-50 border border-red-200 text-red-700 rounded-xl text-sm"
        >
          {error}
        </div>
      )}

      <div>
        <label htmlFor="forum-comment-content" className="sr-only">
          Your comment
        </label>
        <textarea
          id="forum-comment-content"
          value={content}
          onChange={(e) => setContent(e.target.value)}
          placeholder="Share your perspective or constructive feedback..."
          required
          maxLength={2000}
          rows={3}
          className="w-full px-3.5 py-2.5 border border-slate-200 rounded-xl bg-white text-sm text-slate-900 placeholder:text-slate-400 focus:outline-none focus:ring-2 focus:ring-primary/20 focus:border-primary resize-y"
        />
        <p className="text-xs text-slate-500 mt-1 text-right tabular-nums">
          {content.length}/2000
        </p>
      </div>

      <div className="flex items-center flex-wrap gap-3">
        <label htmlFor="forum-comment-author" className="sr-only">
          Your name
        </label>
        <input
          id="forum-comment-author"
          type="text"
          value={authorName}
          onChange={(e) => setAuthorName(e.target.value)}
          placeholder="Your name (Anonymous)"
          maxLength={100}
          className="flex-1 min-w-[200px] px-3.5 py-2.5 border border-slate-200 rounded-xl bg-white text-sm text-slate-900 placeholder:text-slate-400 focus:outline-none focus:ring-2 focus:ring-primary/20 focus:border-primary"
        />
        <button
          type="submit"
          disabled={isSubmitting || !content.trim()}
          className="py-2.5 px-6 bg-primary text-white rounded-xl font-semibold text-sm hover:bg-blue-700 transition-colors disabled:opacity-50 disabled:cursor-not-allowed inline-flex items-center gap-2 shrink-0"
        >
          {isSubmitting ? (
            <Loader2 className="w-4 h-4 animate-spin" />
          ) : (
            <>
              <Send className="w-4 h-4" />
              Post Comment
            </>
          )}
        </button>
      </div>
    </form>
  );
};
