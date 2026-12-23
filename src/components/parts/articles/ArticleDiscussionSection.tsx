"use client";

import React, { useEffect, useState } from "react";
import {
  MessageSquare,
  Send,
  Clock,
  ArrowLeft,
  ArrowRight,
  User,
  CheckCircle2,
  AlertCircle,
} from "lucide-react";
import { Comment } from "@/types/article";
import { formatDistanceToNow } from "date-fns";
import { getCookie } from "cookies-next";
import { getCommentsByArticle } from "@/supabase/crud/GET/comment";
import { addArticleComment } from "@/supabase/crud/INSERT/comment";
import { parseSafeDate } from "@/lib/utils";

const COMMENTS_PER_PAGE = 10;

interface ArticleDiscussionSectionProps {
  articleId: string;
  articleTitle: string;
  initialComments?: Comment[];
  onCountChange?: (count: number) => void;
}

export default function ArticleDiscussionSection({
  articleId,
  articleTitle,
  initialComments = [],
  onCountChange,
}: ArticleDiscussionSectionProps) {
  const [comments, setComments] = useState<Comment[]>(initialComments);
  const [newComment, setNewComment] = useState("");
  const [commenterName, setCommenterName] = useState("");
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [submitError, setSubmitError] = useState("");
  const [submitSuccess, setSubmitSuccess] = useState("");
  const [currentPage, setCurrentPage] = useState(1);

  const [prevInitialComments, setPrevInitialComments] =
    useState<Comment[]>(initialComments);
  if (prevInitialComments !== initialComments) {
    setPrevInitialComments(initialComments);
    setComments(initialComments);
  }

  useEffect(() => {
    let active = true;
    async function loadNickname() {
      const savedNickname = String((await getCookie("crtempuser_name")) ?? "");
      if (active && savedNickname) {
        setCommenterName((prev) => prev || savedNickname);
      }
    }
    loadNickname();
    return () => {
      active = false;
    };
  }, []);

  const totalComments = comments.length;
  const totalPages = Math.max(1, Math.ceil(totalComments / COMMENTS_PER_PAGE));

  const handleCommentSubmit = async (e: React.FormEvent<HTMLFormElement>) => {
    e.preventDefault();
    setSubmitError("");
    setSubmitSuccess("");

    if (!articleId) {
      setSubmitError("Article could not be found.");
      return;
    }

    if (!commenterName.trim()) {
      setSubmitError("Please enter a nickname to display with your comment.");
      return;
    }

    if (!newComment.trim()) {
      setSubmitError("Please write a comment before submitting.");
      return;
    }

    setIsSubmitting(true);
    try {
      const result = await addArticleComment(
        articleId,
        newComment,
        commenterName,
      );
      if (result?.error) {
        setSubmitError(
          typeof result.error === "object" &&
            result.error !== null &&
            "message" in result.error
            ? String((result.error as { message: string }).message)
            : "Failed to post comment. Please try again.",
        );
        return;
      }

      setNewComment("");
      setSubmitSuccess("Your comment has been posted.");
      setCurrentPage(1);

      const refreshed = await getCommentsByArticle(articleId);
      if (Array.isArray(refreshed)) {
        const sorted = [...refreshed].sort((a, b) => {
          const bTime = parseSafeDate(b.created_at)?.getTime() ?? 0;
          const aTime = parseSafeDate(a.created_at)?.getTime() ?? 0;
          return bTime - aTime;
        });
        setComments(sorted);
        onCountChange?.(sorted.length);
      } else if (result?.data) {
        const updated = [result.data as Comment, ...comments];
        setComments(updated);
        onCountChange?.(updated.length);
      }
    } catch (error) {
      console.error("Error adding comment:", error);
      setSubmitError("Failed to post comment. Please try again.");
    } finally {
      setIsSubmitting(false);
    }
  };

  const handlePageChange = (page: number) => {
    if (page >= 1 && page <= totalPages) {
      setCurrentPage(page);
    }
  };

  const startIndex = (currentPage - 1) * COMMENTS_PER_PAGE;
  const visibleComments = comments.slice(
    startIndex,
    startIndex + COMMENTS_PER_PAGE,
  );

  return (
    <section
      id="discussion"
      aria-labelledby="discussion-heading"
      className="scroll-mt-24 mt-12 pt-4"
    >
      <div className="flex flex-wrap items-baseline justify-between gap-2 mb-6">
        <div>
          <p className="text-xs font-semibold uppercase tracking-[0.14em] text-primary mb-1">
            Reader Discussion
          </p>
          <h2
            id="discussion-heading"
            className="text-2xl sm:text-3xl font-extrabold text-slate-950 tracking-tight flex items-center gap-2.5"
          >
            <span>Comments</span>
            <span className="text-base font-semibold text-slate-500 tabular-nums">
              ({totalComments})
            </span>
          </h2>
        </div>
        <p className="text-xs text-slate-500">
          No account needed — pick a display name to join.
        </p>
      </div>

      {/* Comment Composer */}
      <div className="bg-slate-50/80 p-5 sm:p-6 rounded-2xl border border-slate-200 mb-8">
        <form onSubmit={handleCommentSubmit} className="space-y-4">
          <div>
            <label
              htmlFor="article-commenter-nickname"
              className="block text-sm font-semibold text-slate-800 mb-1.5"
            >
              Display Name
            </label>
            <input
              id="article-commenter-nickname"
              type="text"
              maxLength={60}
              placeholder="Your name or nickname"
              value={commenterName}
              onChange={(e) => setCommenterName(e.target.value)}
              disabled={isSubmitting}
              className="w-full sm:max-w-sm px-3.5 py-2.5 bg-white border border-slate-300 rounded-xl text-sm text-slate-900 placeholder:text-slate-400 focus:outline-none focus:ring-2 focus:ring-primary/20 focus:border-primary transition"
            />
          </div>

          <div>
            <div className="flex items-center justify-between mb-1.5">
              <label
                htmlFor="article-comment-message"
                className="block text-sm font-semibold text-slate-800"
              >
                Share your thoughts on &ldquo;{articleTitle}&rdquo;
              </label>
              <span className="text-xs text-slate-400 tabular-nums">
                {newComment.length}/2000
              </span>
            </div>
            <textarea
              id="article-comment-message"
              placeholder="Write your comment..."
              rows={4}
              maxLength={2000}
              value={newComment}
              onChange={(e) => setNewComment(e.target.value)}
              className="w-full px-3.5 py-3 bg-white border border-slate-300 rounded-xl text-[15px] text-slate-900 placeholder:text-slate-400 resize-y focus:outline-none focus:ring-2 focus:ring-primary/20 focus:border-primary transition leading-relaxed"
              disabled={isSubmitting}
            />
          </div>

          {submitError && (
            <p
              role="alert"
              className="flex items-center gap-2 text-red-600 text-sm font-medium"
            >
              <AlertCircle size={16} className="shrink-0" />
              <span>{submitError}</span>
            </p>
          )}
          {submitSuccess && (
            <p className="flex items-center gap-2 text-emerald-700 text-sm font-medium">
              <CheckCircle2 size={16} className="shrink-0" />
              <span>{submitSuccess}</span>
            </p>
          )}

          <div className="flex items-center justify-end">
            <button
              type="submit"
              disabled={isSubmitting}
              className="inline-flex items-center justify-center gap-2 w-full sm:w-auto px-5 py-2.5 bg-primary hover:bg-blue-700 text-white text-sm font-semibold rounded-xl transition disabled:opacity-50"
            >
              <Send className="w-4 h-4" />
              <span>{isSubmitting ? "Posting..." : "Post Comment"}</span>
            </button>
          </div>
        </form>
      </div>

      {/* Comments Thread */}
      {visibleComments.length === 0 ? (
        <div className="bg-white p-8 rounded-2xl border border-slate-200 text-center">
          <MessageSquare className="w-8 h-8 text-slate-300 mx-auto mb-2.5" />
          <p className="text-slate-700 font-semibold mb-1">No comments yet</p>
          <p className="text-sm text-slate-500">
            Be the first reader to share your perspective on this story.
          </p>
        </div>
      ) : (
        <div className="space-y-4">
          {visibleComments.map((comment) => (
            <div
              key={comment?.id}
              className="bg-white p-5 rounded-2xl border border-slate-200/80 shadow-xs"
            >
              <div className="flex flex-wrap items-center justify-between gap-2 mb-3">
                <div className="flex items-center gap-2.5">
                  <div className="w-8 h-8 rounded-full bg-blue-50 border border-blue-100 text-primary flex items-center justify-center shrink-0">
                    <User className="w-4 h-4" />
                  </div>
                  <span className="font-bold text-slate-900 text-sm sm:text-[15px]">
                    {comment?.user?.nickname || "Reader"}
                  </span>
                </div>
                <div className="flex items-center text-xs text-slate-500">
                  <Clock className="w-3.5 h-3.5 mr-1 shrink-0" />
                  {(() => {
                    const commentDate = parseSafeDate(comment?.created_at);
                    return commentDate
                      ? formatDistanceToNow(commentDate, { addSuffix: true })
                      : "Recently";
                  })()}
                </div>
              </div>
              <p className="text-slate-700 text-[15px] leading-relaxed whitespace-pre-wrap">
                {comment?.message}
              </p>
            </div>
          ))}
        </div>
      )}

      {totalComments > COMMENTS_PER_PAGE && (
        <div className="flex flex-wrap justify-center items-center gap-3 mt-8">
          <button
            type="button"
            onClick={() => handlePageChange(currentPage - 1)}
            disabled={currentPage === 1}
            className="flex items-center px-4 py-2 text-sm font-semibold text-slate-700 bg-white border border-slate-200 rounded-xl hover:bg-slate-50 disabled:opacity-50 transition"
          >
            <ArrowLeft className="w-4 h-4 mr-1.5" /> Previous
          </button>

          <span className="text-sm font-medium text-slate-600 tabular-nums">
            Page {currentPage} of {totalPages}
          </span>

          <button
            type="button"
            onClick={() => handlePageChange(currentPage + 1)}
            disabled={currentPage === totalPages}
            className="flex items-center px-4 py-2 text-sm font-semibold text-slate-700 bg-white border border-slate-200 rounded-xl hover:bg-slate-50 disabled:opacity-50 transition"
          >
            Next <ArrowRight className="w-4 h-4 ml-1.5" />
          </button>
        </div>
      )}
    </section>
  );
}
