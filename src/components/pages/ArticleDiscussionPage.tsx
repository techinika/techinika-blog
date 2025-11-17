"use client";

import React, { useEffect, useState } from "react";
import {
  MessageSquare,
  Send,
  BookOpen,
  Clock,
  Users,
  ArrowLeft,
  ArrowRight,
  User,
} from "lucide-react";
import { Comment, SmallArticle } from "@/types/article";
import Link from "next/link";
import { formatDistanceToNow } from "date-fns";
import Loading from "@/app/loading";
import { googleAdsenseId } from "@/lib/utils";
import { getCookie } from "cookies-next";
import { getSmallArticleBySlug } from "@/supabase/crud/GET/article";
import { getCommentsByArticle } from "@/supabase/crud/GET/comment";
import { addArticleComment } from "@/supabase/crud/INSERT/comment";

const COMMENTS_PER_PAGE = 10;

interface ArticlePageProps {
  slug: string;
}

const ArticleCommentsPage = ({ slug }: ArticlePageProps) => {
  const [comments, setComments] = useState<Comment[]>([]);
  const [article, setArticle] = useState<SmallArticle | null>(null);
  const [newComment, setNewComment] = useState("");
  const [commenterName, setCommenterName] = useState("");
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [submitError, setSubmitError] = useState("");
  const [loading, setLoading] = useState(false);
  const [userId, setUserId] = useState("");
  const [refetch, setRefetch] = useState(false);

  const [currentPage, setCurrentPage] = useState(1);
  const totalComments = comments.length;
  const totalPages = Math.ceil(totalComments / COMMENTS_PER_PAGE);

  useEffect(() => {
    const script = document.createElement("script");
    script.src = `https://pagead2.googlesyndication.com/pagead/js/adsbygoogle.js?client=${googleAdsenseId}`;
    script.async = true;
    script.crossOrigin = "anonymous";
    document.body.appendChild(script);

    script.onload = () => {
      try {
        (window.adsbygoogle = window.adsbygoogle || []).push({});
      } catch (e) {
        console.error("Adsense push failed:", e);
      }
    };
  }, []);

  const handleCommentSubmit = async (e: { preventDefault: () => void }) => {
    e.preventDefault();
    setSubmitError("");

    if (!article?.id) {
      alert("No article selected");
      return null;
    }

    if (!commenterName && !userId) {
      alert("Please add your nickname.");
      return null;
    }

    setIsSubmitting(true);
    try {
      await addArticleComment(article?.id, newComment, commenterName);
      setRefetch(true);
    } catch (error) {
      console.error("Error adding comment:", error);
      setSubmitError("Failed to post comment. Please try again.");
    } finally {
      setIsSubmitting(false);
    }
  };

  useEffect(() => {
    async function fetchData() {
      try {
        const userId = (await getCookie("crtempuser")) ?? "";
        setUserId(userId);
        setLoading(true);
        const fetchedArticle = await getSmallArticleBySlug(slug);
        setArticle(fetchedArticle);
        if (fetchedArticle) {
          const all = await getCommentsByArticle(fetchedArticle?.id);
          setComments(all ?? []);
        }
      } catch (error) {
        console.error("Failed to fetch article data:", error);
      } finally {
        setLoading(false);
        setRefetch(false);
      }
    }
    fetchData();
  }, [slug, refetch]);

  const handlePageChange = (page: number) => {
    if (page >= 1 && page <= totalPages) {
      setCurrentPage(page);
    }
  };

  const startIndex = (currentPage - 1) * COMMENTS_PER_PAGE;
  const visibleComments = comments.slice(
    startIndex,
    startIndex + COMMENTS_PER_PAGE
  );

  const renderPagination = () => {
    if (totalComments <= COMMENTS_PER_PAGE) return null;

    return (
      <div className="flex justify-center items-center space-x-2 mt-8">
        <button
          onClick={() => handlePageChange(currentPage - 1)}
          disabled={currentPage === 1}
          className="flex items-center px-4 py-2 text-sm font-semibold text-gray-700 bg-white border border-gray-300 rounded-lg hover:bg-gray-100 disabled:opacity-50 transition"
        >
          <ArrowLeft className="w-4 h-4 mr-1" /> Previous
        </button>

        <span className="text-sm font-medium text-gray-700">
          Page {currentPage} of {totalPages}
        </span>

        <button
          onClick={() => handlePageChange(currentPage + 1)}
          disabled={currentPage === totalPages}
          className="flex items-center px-4 py-2 text-sm font-semibold text-gray-700 bg-white border border-gray-300 rounded-lg hover:bg-gray-100 disabled:opacity-50 transition"
        >
          Next <ArrowRight className="w-4 h-4 ml-1" />
        </button>
      </div>
    );
  };

  if (loading) return <Loading />;

  return (
    <div className="min-h-screen bg-gray-50 font-sans">
      <header className="bg-primary text-white p-6 md:p-12 shadow-2xl rounded-b-3xl">
        <div className="max-w-7xl mx-auto">
          <h1 className="text-4xl md:text-5xl font-extrabold mb-3 leading-tight">
            {article?.title}
          </h1>
          <p className="text-blue-200 text-lg mb-6">{article?.summary}</p>
          <Link
            href={`/${slug}`}
            className="inline-flex items-center px-6 py-3 bg-white text-primary font-bold rounded-full shadow-lg hover:bg-gray-100 transition transform hover:scale-[1.02]"
          >
            <BookOpen className="w-5 h-5 mr-2" /> Read Full Article
          </Link>
        </div>
      </header>

      <main className="max-w-7xl mx-auto p-4 md:p-8">
        <div className="bg-white p-6 md:p-8 rounded-xl shadow-2xl border border-gray-100 mb-10">
          <h2 className="text-2xl font-bold text-gray-900 mb-6 flex items-center">
            <MessageSquare className="w-6 h-6 mr-2 text-primary" /> Join the
            Conversation
          </h2>

          <form onSubmit={handleCommentSubmit} className="space-y-4">
            <div className="flex space-x-4">
              <input
                type="text"
                placeholder="Your Nickname (ex: TechWiz)"
                value={userId ? userId : commenterName}
                onChange={(e) => setCommenterName(e.target.value)}
                disabled={userId ? true : false}
                className="w-full p-3 border border-gray-300 rounded-lg focus:ring-blue-500 focus:border-blue-500 transition"
              />
            </div>

            <textarea
              placeholder="Type your comment here..."
              rows={3}
              value={newComment}
              onChange={(e) => setNewComment(e.target.value)}
              className="w-full p-3 border border-gray-300 rounded-lg resize-none focus:ring-blue-500 focus:border-blue-500 transition"
              disabled={isSubmitting}
            />

            {submitError && (
              <p className="text-red-600 text-sm font-semibold">
                {submitError}
              </p>
            )}

            <button
              type="submit"
              className="flex items-center px-6 py-3 bg-green-600 text-white font-bold rounded-lg shadow-md hover:bg-green-700 transition transform hover:scale-[1.01] disabled:opacity-50"
            >
              {isSubmitting ? (
                "Posting..."
              ) : (
                <>
                  <Send className="w-5 h-5 mr-2" /> Post Comment
                </>
              )}
            </button>
          </form>
        </div>

        <h3 className="text-2xl font-bold text-gray-900 mb-6 flex items-center">
          <Users className="w-6 h-6 mr-2 text-gray-600" />
          {totalComments} Comment{totalComments !== 1 ? "s" : ""}
        </h3>

        <div className="space-y-6">
          {visibleComments.map((comment) => (
            <div
              key={comment?.id}
              className="bg-white p-6 rounded-xl shadow-lg border border-gray-100 hover:shadow-xl transition duration-300"
            >
              <div className="flex items-center justify-between mb-3 border-b pb-3">
                <div className="font-extrabold text-blue-600 text-lg flex items-center">
                  <User className="w-5 h-5 mr-2 text-blue-400" />
                  {comment?.user?.nickname}
                </div>
                <div className="flex items-center text-sm text-gray-500">
                  <Clock className="w-4 h-4 mr-1" />
                  {formatDistanceToNow(new Date(comment?.created_at))}
                </div>
              </div>
              <p className="text-gray-800 leading-relaxed whitespace-pre-wrap">
                {comment?.message}
              </p>
            </div>
          ))}
        </div>

        {renderPagination()}
      </main>
    </div>
  );
};

export default ArticleCommentsPage;
