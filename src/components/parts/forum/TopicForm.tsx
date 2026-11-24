"use client";

import React, { useState, useSyncExternalStore } from "react";
import { Send, Loader2 } from "lucide-react";
import { TopicType } from "@/types/forum";
import { getCookie, setCookie } from "cookies-next/client";

interface TopicFormProps {
  onSuccess: () => void;
}

const subscribeNoop = () => () => {};

function getSavedAuthorNameSnapshot(): string {
  try {
    const saved = getCookie("crtempuser_name");
    return typeof saved === "string" && saved.trim() ? saved : "";
  } catch {
    return "";
  }
}

export const TopicForm: React.FC<TopicFormProps> = ({ onSuccess }) => {
  const savedAuthorName = useSyncExternalStore(
    subscribeNoop,
    getSavedAuthorNameSnapshot,
    () => "",
  );
  const [title, setTitle] = useState("");
  const [description, setDescription] = useState("");
  const [type, setType] = useState<TopicType>("problem");
  const [authorNameOverride, setAuthorNameOverride] = useState<string | null>(null);
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [success, setSuccess] = useState(false);

  const authorName = authorNameOverride ?? savedAuthorName;

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setError(null);
    setIsSubmitting(true);

    try {
      const response = await fetch("/api/forum", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          title: title.trim(),
          description: description.trim(),
          type,
          author_name: authorName.trim() || "Anonymous",
        }),
      });

      const data = await response.json().catch(() => ({}));

      if (!response.ok) {
        throw new Error(data.error || "Failed to submit");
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

      setSuccess(true);
      setTitle("");
      setDescription("");
      setTimeout(() => {
        setSuccess(false);
        onSuccess();
      }, 1500);
    } catch (err: unknown) {
      setError(err instanceof Error ? err.message : "Something went wrong");
    } finally {
      setIsSubmitting(false);
    }
  };

  return (
    <form onSubmit={handleSubmit} className="space-y-5">
      {error && (
        <div
          role="alert"
          className="p-3.5 bg-red-50 border border-red-200 text-red-700 rounded-xl text-sm"
        >
          {error}
        </div>
      )}
      {success && (
        <div
          role="status"
          className="p-3.5 bg-emerald-50 border border-emerald-200 text-emerald-800 rounded-xl text-sm font-medium"
        >
          Your idea has been shared successfully!
        </div>
      )}

      <div>
        <span className="block text-sm font-semibold text-slate-700 mb-2">
          Post Type
        </span>
        <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
          <button
            type="button"
            onClick={() => setType("problem")}
            className={`py-2.5 px-4 rounded-xl border text-sm font-semibold transition-colors ${
              type === "problem"
                ? "border-red-600 bg-red-50 text-red-700"
                : "border-slate-200 bg-white text-slate-700 hover:border-slate-300"
            }`}
          >
            Problem I Face
          </button>
          <button
            type="button"
            onClick={() => setType("solution")}
            className={`py-2.5 px-4 rounded-xl border text-sm font-semibold transition-colors ${
              type === "solution"
                ? "border-emerald-600 bg-emerald-50 text-emerald-800"
                : "border-slate-200 bg-white text-slate-700 hover:border-slate-300"
            }`}
          >
            Solution I Found
          </button>
        </div>
      </div>

      <div>
        <label
          htmlFor="forum-topic-title"
          className="block text-sm font-semibold text-slate-700 mb-1.5"
        >
          Title <span className="text-red-500">*</span>
        </label>
        <input
          id="forum-topic-title"
          type="text"
          value={title}
          onChange={(e) => setTitle(e.target.value)}
          placeholder={
            type === "problem"
              ? "e.g., Finding affordable internet in rural areas"
              : "e.g., A mobile app that connects farmers to buyers"
          }
          required
          maxLength={200}
          className="w-full px-3.5 py-2.5 border border-slate-200 rounded-xl bg-white text-sm text-slate-900 placeholder:text-slate-400 focus:outline-none focus:ring-2 focus:ring-primary/20 focus:border-primary"
        />
      </div>

      <div>
        <label
          htmlFor="forum-topic-description"
          className="block text-sm font-semibold text-slate-700 mb-1.5"
        >
          Description <span className="text-red-500">*</span>
        </label>
        <textarea
          id="forum-topic-description"
          value={description}
          onChange={(e) => setDescription(e.target.value)}
          placeholder={
            type === "problem"
              ? "Describe the problem in detail. Who experiences it? How often? What impact does it have?"
              : "Describe your solution. How does it work? Who does it help? What makes it practical?"
          }
          required
          maxLength={5000}
          rows={4}
          className="w-full px-3.5 py-2.5 border border-slate-200 rounded-xl bg-white text-sm text-slate-900 placeholder:text-slate-400 focus:outline-none focus:ring-2 focus:ring-primary/20 focus:border-primary resize-y"
        />
        <p className="text-xs text-slate-500 mt-1 text-right tabular-nums">
          {description.length}/5000
        </p>
      </div>

      <div>
        <label
          htmlFor="forum-topic-author"
          className="block text-sm font-semibold text-slate-700 mb-1.5"
        >
          Your Name
        </label>
        <input
          id="forum-topic-author"
          type="text"
          value={authorName}
          onChange={(e) => setAuthorNameOverride(e.target.value)}
          placeholder="Anonymous"
          maxLength={100}
          className="w-full px-3.5 py-2.5 border border-slate-200 rounded-xl bg-white text-sm text-slate-900 placeholder:text-slate-400 focus:outline-none focus:ring-2 focus:ring-primary/20 focus:border-primary"
        />
      </div>

      <button
        type="submit"
        disabled={isSubmitting || !title.trim() || !description.trim()}
        className="w-full py-3 bg-primary text-white rounded-xl font-semibold text-sm hover:bg-blue-700 transition-colors disabled:opacity-50 disabled:cursor-not-allowed flex items-center justify-center gap-2"
      >
        {isSubmitting ? (
          <>
            <Loader2 className="w-4 h-4 animate-spin" />
            Submitting...
          </>
        ) : (
          <>
            <Send className="w-4 h-4" />
            Publish Idea
          </>
        )}
      </button>
    </form>
  );
};
