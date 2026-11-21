"use client";

import React, { useState, useEffect, useCallback } from "react";
import {
  AlertCircle,
  Lightbulb,
  ArrowLeft,
  MessageCircle,
  User,
  Clock,
  Share2,
  Check,
} from "lucide-react";
import Link from "next/link";
import { ForumTopic, ForumComment } from "@/types/forum";
import { formatDistanceToNow } from "date-fns";
import { CommentList } from "@/components/parts/forum/CommentList";
import { CommentForm } from "@/components/parts/forum/CommentForm";
import Loading from "@/app/loading";
import { parseSafeDate } from "@/lib/utils";

interface OneTopicPageProps {
  topicId: string;
  initialTopic?: ForumTopic | null;
}

export const OneTopicPage: React.FC<OneTopicPageProps> = ({
  topicId,
  initialTopic,
}) => {
  const [topic, setTopic] = useState<ForumTopic | null>(initialTopic ?? null);
  const [comments, setComments] = useState<ForumComment[]>([]);
  const [totalComments, setTotalComments] = useState(
    initialTopic?.comment_count ?? 0,
  );
  const [commentPage, setCommentPage] = useState(1);
  const [loading, setLoading] = useState(!initialTopic);
  const [commentsLoading, setCommentsLoading] = useState(true);
  const [copied, setCopied] = useState(false);
  const [mounted, setMounted] = useState(false);

  useEffect(() => setMounted(true), []);

  const fetchTopic = useCallback(async () => {
    if (initialTopic) return;
    setLoading(true);
    try {
      const response = await fetch(`/api/forum/${topicId}`);
      const data = await response.json();
      if (response.ok && data.topic) {
        setTopic(data.topic);
      }
    } catch (err) {
      console.error("Failed to fetch topic:", err);
    } finally {
      setLoading(false);
    }
  }, [topicId, initialTopic]);

  const fetchComments = useCallback(async () => {
    setCommentsLoading(true);
    try {
      const response = await fetch(
        `/api/forum/${topicId}/comments?page=${commentPage}`,
      );
      const data = await response.json();
      if (response.ok) {
        setComments(Array.isArray(data.comments) ? data.comments : []);
        if (typeof data.total === "number") {
          setTotalComments(data.total);
        }
      }
    } catch (err) {
      console.error("Failed to fetch comments:", err);
    } finally {
      setCommentsLoading(false);
    }
  }, [topicId, commentPage]);

  useEffect(() => {
    fetchTopic();
  }, [fetchTopic]);

  useEffect(() => {
    fetchComments();
  }, [fetchComments]);

  const handleCommentSuccess = () => {
    setCommentPage(1);
    fetchComments();
    setTopic((prev) =>
      prev ? { ...prev, comment_count: (prev.comment_count ?? 0) + 1 } : prev,
    );
  };

  const handleShare = async () => {
    try {
      await navigator.clipboard.writeText(window.location.href);
      setCopied(true);
      setTimeout(() => setCopied(false), 2000);
    } catch {
      // Clipboard blocked in restricted iframe
    }
  };

  if (loading) return <Loading />;

  if (!topic) {
    return (
      <div className="min-h-screen bg-slate-50 flex items-center justify-center px-4">
        <div className="text-center max-w-md">
          <div className="w-16 h-16 mx-auto mb-4 bg-white border border-slate-200 rounded-2xl flex items-center justify-center">
            <Lightbulb className="w-8 h-8 text-slate-400" />
          </div>
          <h2 className="text-2xl font-bold text-slate-900 mb-2">
            Discussion not found
          </h2>
          <p className="text-sm text-slate-600 mb-6">
            This post might have been removed or the link may be incorrect.
          </p>
          <Link
            href="/solutions-forum"
            className="inline-flex items-center gap-2 px-5 py-2.5 bg-primary text-white rounded-xl font-semibold text-sm hover:bg-blue-700 transition-colors"
          >
            <ArrowLeft className="w-4 h-4" />
            Back to Solutions Forum
          </Link>
        </div>
      </div>
    );
  }

  const isProblem = topic.type === "problem";
  const createdDate = parseSafeDate(topic.created_at);

  return (
    <div className="min-h-screen bg-slate-50/60 pb-16">
      <header className="bg-slate-950 text-white py-10 sm:py-14">
        <div className="max-w-4xl mx-auto px-4 sm:px-6 lg:px-8">
          <Link
            href="/solutions-forum"
            className="inline-flex items-center gap-1.5 text-xs font-semibold uppercase tracking-[0.14em] text-slate-400 hover:text-white transition-colors mb-6"
          >
            <ArrowLeft className="w-3.5 h-3.5" />
            Back to Solutions Forum
          </Link>

          <div className="flex items-center gap-2.5 mb-3">
            {isProblem ? (
              <AlertCircle className="w-4 h-4 text-red-400" />
            ) : (
              <Lightbulb className="w-4 h-4 text-emerald-400" />
            )}
            <span
              className={`text-xs font-semibold uppercase tracking-[0.14em] ${
                isProblem ? "text-red-300" : "text-emerald-300"
              }`}
            >
              {isProblem ? "Problem Statement" : "Shared Solution"}
            </span>
          </div>

          <h1 className="text-2xl sm:text-4xl font-extrabold leading-[1.15] tracking-tight mb-5">
            {topic.title}
          </h1>

          <div className="flex flex-wrap items-center gap-x-6 gap-y-2 text-xs sm:text-sm text-slate-300">
            <span className="inline-flex items-center gap-1.5">
              <User className="w-4 h-4 text-blue-300" />
              {topic.author_name || "Anonymous"}
            </span>
            {mounted && createdDate && (
              <span className="inline-flex items-center gap-1.5">
                <Clock className="w-4 h-4 text-blue-300" />
                {formatDistanceToNow(createdDate, { addSuffix: true })}
              </span>
            )}
            <span className="inline-flex items-center gap-1.5">
              <MessageCircle className="w-4 h-4 text-blue-300" />
              {totalComments} {totalComments === 1 ? "comment" : "comments"}
            </span>
          </div>
        </div>
      </header>

      <main className="max-w-4xl mx-auto px-4 sm:px-6 lg:px-8 mt-8 space-y-8">
        <article className="bg-white rounded-2xl border border-slate-200/80 shadow-xs p-6 sm:p-8">
          <div className="prose prose-slate max-w-none">
            <p className="text-base sm:text-lg leading-relaxed text-slate-700 whitespace-pre-wrap">
              {topic.description}
            </p>
          </div>

          <div className="mt-8 pt-5 border-t border-slate-100 flex flex-wrap items-center justify-between gap-4">
            <span
              className={`text-xs font-semibold uppercase tracking-[0.12em] ${
                isProblem ? "text-red-600" : "text-emerald-700"
              }`}
            >
              {isProblem
                ? "Open for community solutions"
                : "Community-submitted solution"}
            </span>

            <button
              type="button"
              onClick={handleShare}
              className="inline-flex items-center gap-2 px-4 py-2 rounded-xl text-sm font-semibold text-slate-700 hover:text-slate-950 bg-slate-50 hover:bg-slate-100 border border-slate-200 transition-colors"
            >
              {copied ? (
                <>
                  <Check className="w-4 h-4 text-emerald-600" />
                  Link Copied
                </>
              ) : (
                <>
                  <Share2 className="w-4 h-4" />
                  Copy Link
                </>
              )}
            </button>
          </div>
        </article>

        <section className="bg-white rounded-2xl border border-slate-200/80 shadow-xs p-6 sm:p-8">
          <div className="flex items-center justify-between mb-6">
            <h2 className="text-xl font-extrabold text-slate-950 flex items-center gap-2">
              <MessageCircle className="w-5 h-5 text-primary" />
              Discussion
              <span className="text-sm font-semibold text-slate-500">
                ({totalComments})
              </span>
            </h2>
          </div>

          {commentsLoading ? (
            <div className="text-center py-10">
              <div className="w-7 h-7 border-2 border-primary border-t-transparent rounded-full animate-spin mx-auto mb-3" />
              <p className="text-sm text-slate-500">Loading comments...</p>
            </div>
          ) : (
            <CommentList
              comments={comments}
              total={totalComments}
              currentPage={commentPage}
              pageSize={20}
              onPageChange={setCommentPage}
            />
          )}

          <div className="mt-8 pt-6 border-t border-slate-100">
            <h3 className="text-base font-bold text-slate-950 mb-4">
              Join the Discussion
            </h3>
            <div className="bg-slate-50/70 rounded-xl p-5 border border-slate-200/70">
              <CommentForm topicId={topicId} onSuccess={handleCommentSuccess} />
            </div>
          </div>
        </section>
      </main>
    </div>
  );
};
