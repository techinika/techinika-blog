"use client";

import React, { useState, useEffect } from "react";
import { Send, Loader2 } from "lucide-react";
import { TopicType } from "@/types/forum";
import { getCookie, setCookie } from "cookies-next/client";

interface TopicFormProps {
  onSuccess: () => void;
}

export const TopicForm: React.FC<TopicFormProps> = ({ onSuccess }) => {
  const [title, setTitle] = useState("");
  const [description, setDescription] = useState("");
  const [type, setType] = useState<TopicType>("problem");
  const [authorName, setAuthorName] = useState("");
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [success, setSuccess] = useState(false);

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

      const data = await response.json();

      if (!response.ok) {
        throw new Error(data.error || "Failed to submit");
      }

      const trimmedName = authorName.trim();
      if (trimmedName) {
        setCookie("crtempuser_name", trimmedName, {
          path: "/",
          maxAge: 60 * 60 * 24 * 365,
          sameSite: "lax",
        });
      }

      setSuccess(true);
      setTitle("");
      setDescription("");
      setTimeout(() => {
        setSuccess(false);
        onSuccess();
      }, 2000);
    } catch (err: any) {
      setError(err.message || "Something went wrong");
    } finally {
      setIsSubmitting(false);
    }
  };

  return (
    <form onSubmit={handleSubmit} className="space-y-4">
      {error && (
        <div className="p-3 bg-red-50 text-red-700 rounded-lg text-sm">
          {error}
        </div>
      )}
      {success && (
        <div className="p-3 bg-green-50 text-green-700 rounded-lg text-sm">
          Your idea has been shared successfully!
        </div>
      )}

      <div>
        <label className="block text-sm font-medium text-gray-700 mb-1">
          I want to share a
        </label>
        <div className="flex gap-3">
          <button
            type="button"
            onClick={() => setType("problem")}
            className={`flex-1 py-2.5 px-4 rounded-lg border-2 text-sm font-semibold transition-all ${
              type === "problem"
                ? "border-red-500 bg-red-50 text-red-700"
                : "border-gray-200 bg-white text-gray-600 hover:border-gray-300"
            }`}
          >
            Problem I Face
          </button>
          <button
            type="button"
            onClick={() => setType("solution")}
            className={`flex-1 py-2.5 px-4 rounded-lg border-2 text-sm font-semibold transition-all ${
              type === "solution"
                ? "border-green-500 bg-green-50 text-green-700"
                : "border-gray-200 bg-white text-gray-600 hover:border-gray-300"
            }`}
          >
            Solution I Found
          </button>
        </div>
      </div>

      <div>
        <label className="block text-sm font-medium text-gray-700 mb-1">
          Title
        </label>
        <input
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
          className="w-full p-3 border border-gray-300 rounded-lg focus:ring-2 focus:ring-primary focus:border-primary"
        />
      </div>

      <div>
        <label className="block text-sm font-medium text-gray-700 mb-1">
          Description
        </label>
        <textarea
          value={description}
          onChange={(e) => setDescription(e.target.value)}
          placeholder={
            type === "problem"
              ? "Describe the problem in detail. Who experiences it? How often? What impact does it have?"
              : "Describe your solution. How does it work? Who does it help? What makes it innovative?"
          }
          required
          maxLength={5000}
          rows={4}
          className="w-full p-3 border border-gray-300 rounded-lg focus:ring-2 focus:ring-primary focus:border-primary resize-y"
        />
        <p className="text-xs text-gray-400 mt-1 text-right">
          {description.length}/5000
        </p>
      </div>

      <div>
        <label className="block text-sm font-medium text-gray-700 mb-1">
          Your Name
        </label>
        <input
          type="text"
          value={authorName}
          onChange={(e) => setAuthorName(e.target.value)}
          placeholder="Anonymous"
          maxLength={100}
          className="w-full p-3 border border-gray-300 rounded-lg focus:ring-2 focus:ring-primary focus:border-primary"
        />
      </div>

      <button
        type="submit"
        disabled={isSubmitting || !title.trim() || !description.trim()}
        className="w-full py-3 bg-primary text-white rounded-full font-semibold hover:bg-primary/90 transition-colors disabled:opacity-50 disabled:cursor-not-allowed flex items-center justify-center gap-2"
      >
        {isSubmitting ? (
          <>
            <Loader2 className="w-5 h-5 animate-spin" />
            Submitting...
          </>
        ) : (
          <>
            <Send className="w-4 h-4" />
            Share Your Idea
          </>
        )}
      </button>
    </form>
  );
};
