"use client";

import React, { useEffect, useState } from "react";
import Link from "next/link";
import {
  MessageSquare,
  Send,
  Clock,
  User,
  ArrowLeft,
  ArrowRight,
} from "lucide-react";
import { formatDistanceToNow } from "date-fns";
import { Comment } from "@/types/article";
import { getCookie } from "cookies-next";
import { getSmallArticleBySlug } from "@/supabase/crud/GET/article";
import { getCommentsByArticle } from "@/supabase/crud/GET/comment";
import { addArticleComment } from "@/supabase/crud/INSERT/comment";

const COMMENTS_PER_PAGE = 5;

export default function ArticleComments({ slug }: { slug: string }) {
  const [comments, setComments] = useState<Comment[]>([]);
  const [articleId, setArticleId] = useState<string | null>(null);
  const [newComment, setNewComment] = useState("");
  const [commenterName, setCommenterName] = useState("");
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [submitError, setSubmitError] = useState("");
  const [loading, setLoading] = useState(true);
  const [userId, setUserId] = useState("");
  const [refetch, setRefetch] = useState(false);
  const [currentPage, setCurrentPage] = useState(1);

  const totalComments = comments.length;
  const totalPages = Math.ceil(totalComments / COMMENTS_PER_PAGE);

  useEffect(() => {
    async function fetchData() {
      try {
        const uid = (await getCookie("crtempuser")) ?? "";
        setUserId(uid);
        setLoading(true);
        const fetched = await getSmallArticleBySlug(slug);
        if (fetched) {
          setArticleId(fetched.id);
          const all = await getCommentsByArticle(fetched.id);
          setComments(all ?? []);
        }
      } catch (e) {
        console.error("Failed to fetch comments:", e);
      } finally {
        setLoading(false);
        setRefetch(false);
      }
    }
    fetchData();
  }, [slug, refetch]);

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setSubmitError("");
    if (!articleId) return;
    if (!commenterName && !userId) {
      setSubmitError("Please add your nickname.");
      return;
    }
    setIsSubmitting(true);
    try {
      await addArticleComment(articleId, newComment, commenterName);
      setNewComment("");
      setRefetch(true);
    } catch {
      setSubmitError("Failed to post comment. Please try again.");
    } finally {
      setIsSubmitting(false);
    }
  };

  const startIndex = (currentPage - 1) * COMMENTS_PER_PAGE;
  const visibleComments = comments.slice(
    startIndex,
    startIndex + COMMENTS_PER_PAGE,
  );

  return (
    <section
      id="comments"
      className="mt-8 rounded-xl border border-gray-200 bg-white p-6"
    >
      <h2 className="text-xl font-bold text-gray-900 mb-4 flex items-center">
        <MessageSquare className="w-5 h-5 mr-2 text-primary" />
        {totalComments} Comment{totalComments === 1 ? "" : "s"}
      </h2>

      <form onSubmit={handleSubmit} className="space-y-3 mb-6">
        <input
          type="text"
          placeholder="Your Nickname"
          value={userId ? userId : commenterName}
          onChange={(e) => setCommenterName(e.target.value)}
          disabled={!!userId}
          className="w-full p-3 text-sm border border-gray-300 rounded-lg focus:ring-primary focus:border-primary transition"
        />
        <textarea
          placeholder="Type your comment here..."
          rows={3}
          value={newComment}
          onChange={(e) => setNewComment(e.target.value)}
          disabled={isSubmitting}
          className="w-full p-3 text-sm border border-gray-300 rounded-lg resize-none focus:ring-primary focus:border-primary transition"
        />
        {submitError && (
          <p className="text-red-600 text-sm font-semibold">{submitError}</p>
        )}
        <button
          type="submit"
          disabled={isSubmitting}
          className="flex items-center px-5 py-2.5 text-sm bg-primary text-white font-bold rounded-lg hover:opacity-90 transition disabled:opacity-50"
        >
          {isSubmitting ? (
            "Posting..."
          ) : (
            <>
              <Send className="w-4 h-4 mr-2" /> Post Comment
            </>
          )}
        </button>
      </form>

      {loading ? (
        <p className="text-sm text-gray-500">Loading comments...</p>
      ) : (
        <div className="space-y-4">
          {visibleComments.map((comment) => (
            <div key={comment?.id} className="border-b border-gray-100 pb-4 last:border-0">
              <div className="flex items-center justify-between mb-1.5">
                <div className="font-semibold text-primary text-sm flex items-center">
                  <User className="w-4 h-4 mr-1.5" />
                  {comment?.user?.nickname}
                </div>
                <div className="flex items-center text-xs text-gray-500">
                  <Clock className="w-3.5 h-3.5 mr-1" />
                  {formatDistanceToNow(new Date(comment?.created_at))}
                </div>
              </div>
              <p className="text-sm text-gray-700 leading-relaxed whitespace-pre-wrap">
                {comment?.message}
              </p>
            </div>
          ))}
          {totalComments === 0 && (
            <p className="text-sm text-gray-500">No comments yet — be the first.</p>
          )}
        </div>
      )}

      {totalPages > 1 && (
        <div className="flex justify-center items-center gap-3 mt-6">
          <button
            onClick={() => setCurrentPage((p) => Math.max(1, p - 1))}
            disabled={currentPage === 1}
            className="flex items-center px-3 py-1.5 text-xs font-semibold text-gray-700 bg-white border border-gray-300 rounded-lg hover:bg-gray-50 disabled:opacity-50"
          >
            <ArrowLeft className="w-3.5 h-3.5 mr-1" /> Previous
          </button>
          <span className="text-xs font-medium text-gray-600">
            Page {currentPage} of {totalPages}
          </span>
          <button
            onClick={() => setCurrentPage((p) => Math.min(totalPages, p + 1))}
            disabled={currentPage === totalPages}
            className="flex items-center px-3 py-1.5 text-xs font-semibold text-gray-700 bg-white border border-gray-300 rounded-lg hover:bg-gray-50 disabled:opacity-50"
          >
            Next <ArrowRight className="w-3.5 h-3.5 ml-1" />
          </button>
        </div>
      )}

      <div className="mt-6 pt-4 border-t border-gray-100">
        <Link
          href={`/${slug}/discussion`}
          className="text-sm font-medium text-primary hover:underline"
        >
          View full discussion →
        </Link>
      </div>
    </section>
  );
}
