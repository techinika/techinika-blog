"use client";

import React, { useState, useEffect, useCallback } from "react";
import { AlertCircle, Lightbulb, ArrowLeft, MessageCircle, User } from "lucide-react";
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

  const fetchTopic = useCallback(async () => {
    if (initialTopic) return;
    setLoading(true);
    try {
      const response = await fetch(`/api/forum?topicId=${topicId}`);
      const data = await response.json();
      if (response.ok && data.topics?.length > 0) {
        setTopic(data.topics[0]);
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
      prev
        ? { ...prev, comment_count: (prev.comment_count ?? 0) + 1 }
        : prev,
    );
  };

  if (loading) return <Loading />;

  if (!topic) {
    return (
      <div className="min-h-screen bg-gray-50 flex items-center justify-center">
        <div className="text-center">
          <h2 className="text-2xl font-bold text-gray-500 mb-4">
            Idea not found
          </h2>
          <Link
            href="/solutions-forum"
            className="text-primary hover:underline font-semibold"
          >
            Back to Solutions Forum
          </Link>
        </div>
      </div>
    );
  }

  const isProblem = topic.type === "problem";

  return (
    <div className="min-h-screen bg-gray-50">
      <div className="bg-white border-b border-gray-100">
        <div className="max-w-4xl mx-auto px-4 sm:px-6 lg:px-8 py-4">
          <Link
            href="/solutions-forum"
            className="inline-flex items-center gap-2 text-sm text-gray-500 hover:text-primary transition-colors"
          >
            <ArrowLeft className="w-4 h-4" />
            Back to Solutions Forum
          </Link>
        </div>
      </div>

      <main className="max-w-4xl mx-auto px-4 sm:px-6 lg:px-8 py-8">
        <div className="bg-white rounded-xl shadow-md border border-gray-100 p-6 sm:p-8 mb-8">
          <div className="flex items-center gap-3 mb-4">
            <div
              className={`w-12 h-12 rounded-full flex items-center justify-center ${
                isProblem
                  ? "bg-red-100 text-red-600"
                  : "bg-green-100 text-green-600"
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
                className={`text-xs font-bold uppercase tracking-wider ${
                  isProblem ? "text-red-500" : "text-green-500"
                }`}
              >
                {isProblem ? "Problem" : "Solution"}
              </span>
              <h1 className="text-2xl sm:text-3xl font-extrabold text-gray-900 mt-1">
                {topic.title}
              </h1>
            </div>
          </div>

          <p className="text-gray-700 leading-relaxed whitespace-pre-wrap mb-6">
            {topic.description}
          </p>

          <div className="flex items-center justify-between pt-4 border-t border-gray-100 text-sm text-gray-400">
            <div className="flex items-center gap-2">
              <User className="w-4 h-4" />
              <span>{topic.author_name}</span>
              <span className="mx-1">&middot;</span>
              <span>
                {formatDistanceToNow(new Date(topic.created_at), {
                  addSuffix: true,
                })}
              </span>
            </div>
            <div className="flex items-center gap-1">
              <MessageCircle className="w-4 h-4" />
              <span>{topic.comment_count ?? 0} comments</span>
            </div>
          </div>
        </div>

        <div className="bg-white rounded-xl shadow-md border border-gray-100 p-6 sm:p-8">
          <h2 className="text-lg font-bold text-gray-900 mb-6 flex items-center gap-2">
            <MessageCircle className="w-5 h-5" />
            Comments ({totalComments})
          </h2>

          {commentsLoading ? (
            <div className="text-center py-8 text-gray-400">Loading comments...</div>
          ) : (
            <CommentList
              comments={comments}
              total={totalComments}
              currentPage={commentPage}
              pageSize={20}
              onPageChange={setCommentPage}
            />
          )}

          <div className="mt-8 pt-6 border-t border-gray-100">
            <h3 className="text-sm font-semibold text-gray-700 mb-4">
              Add Your Comment
            </h3>
            <CommentForm topicId={topicId} onSuccess={handleCommentSuccess} />
          </div>
        </div>
      </main>
    </div>
  );
};
