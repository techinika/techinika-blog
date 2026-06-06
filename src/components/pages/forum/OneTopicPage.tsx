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
  const [totalComments, setTotalComments] = useState(0);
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
        setComments(data.comments);
        setTotalComments(data.total);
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
      // fallback
    }
  };

  if (loading) return <Loading />;

  if (!topic) {
    return (
      <div className="min-h-screen bg-gray-50 flex items-center justify-center">
        <div className="text-center">
          <div className="w-16 h-16 mx-auto mb-4 bg-gray-100 rounded-full flex items-center justify-center">
            <Lightbulb className="w-8 h-8 text-gray-300" />
          </div>
          <h2 className="text-2xl font-bold text-gray-500 mb-2">
            Idea not found
          </h2>
          <p className="text-gray-400 mb-6">
            This idea might have been removed or the link is invalid.
          </p>
          <Link
            href="/solutions-forum"
            className="inline-flex items-center gap-2 px-5 py-2.5 bg-primary text-white rounded-full font-semibold text-sm hover:bg-primary/90 transition-colors"
          >
            <ArrowLeft className="w-4 h-4" />
            Back to Solutions Forum
          </Link>
        </div>
      </div>
    );
  }

  const isProblem = topic.type === "problem";

  return (
    <div className="min-h-screen bg-gray-50">
      <Link
        href="/solutions-forum"
        className="fixed top-4 left-4 z-50 flex items-center gap-2 px-3 py-1.5 bg-white/90 backdrop-blur-sm rounded-full shadow-md border border-gray-200 text-xs font-medium text-gray-700 hover:text-primary hover:border-primary/30 transition-all duration-200"
      >
        <ArrowLeft className="w-3.5 h-3.5" />
        Back
      </Link>

      <header
        className={`relative pt-16 pb-6 bg-gradient-to-br ${
          isProblem
            ? "from-red-600 via-red-700 to-rose-900"
            : "from-primary/80 via-primary to-primary/70"
        }`}
      >
        <div className="absolute inset-0 bg-[radial-gradient(ellipse_at_top_right,_rgba(255,255,255,0.1)_0%,_transparent_60%)]" />
      </header>

      <main className="relative max-w-4xl mx-auto px-4 sm:px-6 lg:px-8 -mt-10 pb-16 z-10">
        <article className="bg-white rounded-2xl shadow-xl border border-gray-100 p-6 sm:p-10 mb-8">
          <div className="flex items-center gap-3 mb-4">
            <div
              className={`w-12 h-12 rounded-2xl flex items-center justify-center shrink-0 ${
                isProblem ? "bg-red-100 text-red-600" : "bg-primary/10 text-primary"
              }`}
            >
              {isProblem ? (
                <AlertCircle className="w-6 h-6" />
              ) : (
                <Lightbulb className="w-6 h-6" />
              )}
            </div>
            <div>
              <span
                className={`inline-flex items-center gap-1.5 px-3 py-0.5 rounded-full text-xs font-bold uppercase tracking-wider ${
                  isProblem
                    ? "bg-red-50 text-red-600"
                    : "bg-primary/10 text-primary"
                }`}
              >
                {isProblem ? (
                  <AlertCircle className="w-3 h-3" />
                ) : (
                  <Lightbulb className="w-3 h-3" />
                )}
                {isProblem ? "Problem" : "Solution"}
              </span>
              <h1 className="text-2xl sm:text-3xl lg:text-4xl font-extrabold text-gray-900 mt-2 leading-tight">
                {topic.title}
              </h1>
            </div>
          </div>

          <div className="flex flex-wrap items-center gap-x-4 gap-y-2 text-sm text-gray-500 mb-6 pb-5 border-b border-gray-100">
            <span className="flex items-center gap-1.5">
              <User className="w-4 h-4" />
              {topic.author_name}
            </span>
            <span className="flex items-center gap-1.5">
              <Clock className="w-4 h-4" />
              {mounted
                ? formatDistanceToNow(new Date(topic.created_at), {
                    addSuffix: true,
                  })
                : ""}
            </span>
            <span className="flex items-center gap-1.5">
              <MessageCircle className="w-4 h-4" />
              {topic.comment_count ?? 0} comments
            </span>
          </div>

          <div className="prose prose-gray max-w-none">
            <p className="text-lg leading-relaxed text-gray-700 whitespace-pre-wrap">
              {topic.description}
            </p>
          </div>

          <div className="mt-8 pt-5 border-t border-gray-100 flex flex-wrap items-center justify-between gap-4">
            <div
              className={`px-4 py-2 rounded-full text-sm font-semibold ${
                isProblem ? "bg-red-50 text-red-600" : "bg-primary text-white"
              }`}
            >
              {isProblem
                ? "Looking for a solution"
                : "Sharing a discovered solution"}
            </div>
            <button
              onClick={handleShare}
              className="inline-flex items-center gap-2 px-4 py-2 rounded-full text-sm font-medium text-gray-600 hover:text-primary bg-gray-50 hover:bg-primary/5 border border-gray-200 hover:border-primary/30 transition-all"
            >
              {copied ? (
                <>
                  <Check className="w-4 h-4 text-primary" />
                  Copied!
                </>
              ) : (
                <>
                  <Share2 className="w-4 h-4" />
                  Share
                </>
              )}
            </button>
          </div>
        </article>

        <div className="bg-white rounded-2xl shadow-xl border border-gray-100 p-6 sm:p-10">
          <div className="flex items-center justify-between mb-8">
            <h2 className="text-xl font-bold text-gray-900 flex items-center gap-2">
              <MessageCircle className="w-5 h-5 text-primary" />
              Discussion
              <span className="text-sm font-normal text-gray-400 ml-1">
                ({totalComments})
              </span>
            </h2>
          </div>

          {commentsLoading ? (
            <div className="text-center py-12">
              <div className="w-8 h-8 border-2 border-primary border-t-transparent rounded-full animate-spin mx-auto mb-3" />
              <p className="text-sm text-gray-400">Loading comments...</p>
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

          <div className="mt-10 pt-8 border-t border-gray-100">
            <h3 className="text-base font-bold text-gray-900 mb-5">
              Join the Discussion
            </h3>
            <div className="bg-gray-50 rounded-xl p-5 sm:p-6">
              <CommentForm topicId={topicId} onSuccess={handleCommentSuccess} />
            </div>
          </div>
        </div>
      </main>
    </div>
  );
};
