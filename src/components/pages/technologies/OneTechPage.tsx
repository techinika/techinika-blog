"use client";

import React, { useEffect, useState } from "react";
import { ArrowLeft, CheckCircle, TrendingUp } from "lucide-react";
import Link from "next/link";
import { SmallArticle } from "@/types/article";
import { getCookie } from "cookies-next/client";
import Loading from "@/app/loading";
import { TechDetails } from "../../parts/technologies/TechDetails";
import { ContentSection } from "../../parts/technologies/TechContentSection";
import { Review, TrendingTechnology } from "@/types/technology";
import { getArticlesByTechnology } from "@/supabase/crud/GET/article-extra";
import { getTechBySlug, getTechReviews } from "@/supabase/crud/GET/technology";
import { addNewRating } from "@/supabase/crud/INSERT/tech-rating";
import { RatingDrawer } from "@/components/parts/technologies/RatingDrawer";

interface TechPageProps {
  tech: string;
  initialTechnology?: TrendingTechnology | null;
  initialReviews?: Review[];
  initialArticles?: SmallArticle[];
}

function OneTechPage({
  tech,
  initialTechnology,
  initialReviews,
  initialArticles,
}: TechPageProps) {
  const [technology, setTechnology] = useState<TrendingTechnology | null>(
    initialTechnology ?? null,
  );
  const [loading, setLoading] = useState<boolean>(
    initialTechnology === undefined,
  );
  const [activeTab, setActiveTab] = useState("reviews");
  const [reviews, setReviews] = useState<Review[]>(initialReviews ?? []);
  const [isLoadingReviews, setIsLoadingReviews] = useState<boolean>(false);
  const [isDrawerOpen, setIsDrawerOpen] = useState(false);
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [submitError, setSubmitError] = useState<string | null>(null);
  const [ratings, setRatings] = useState({
    Practicability: 3,
    Innovation: 3,
    Usefulness: 3,
    Adaptability: 3,
    Difficulty: 3,
  });
  const [comment, setComment] = useState("");
  const [nickname, setNickname] = useState<string>("");
  const [message, setMessage] = useState("");
  const [articles, setArticles] = useState<SmallArticle[]>(
    initialArticles ?? [],
  );

  useEffect(() => {
    const savedName = getCookie("crtempuser_name");
    if (typeof savedName === "string" && savedName.trim()) {
      setNickname(savedName);
    }
  }, []);

  useEffect(() => {
    if (initialTechnology !== undefined) {
      setTechnology(initialTechnology);
      setReviews(initialReviews ?? []);
      setArticles(initialArticles ?? []);
      setLoading(false);
      return;
    }

    async function fetchData() {
      try {
        setLoading(true);
        setIsLoadingReviews(true);
        const fetchedTech = await getTechBySlug(tech);
        setTechnology(fetchedTech);
        if (fetchedTech) {
          const [reviewsData, articlesGot] = await Promise.all([
            getTechReviews(fetchedTech.id),
            getArticlesByTechnology(fetchedTech.id),
          ]);
          setReviews(reviewsData);
          setArticles(articlesGot ?? []);
        }
      } catch (error) {
        console.error("Failed to fetch technology data:", error);
        setTechnology(null);
      } finally {
        setIsLoadingReviews(false);
        setLoading(false);
      }
    }
    fetchData();
  }, [tech, initialTechnology, initialReviews, initialArticles]);

  const handleSubmit = async () => {
    if (isSubmitting || !technology?.id) return;
    setSubmitError(null);
    if (!comment.trim()) {
      setSubmitError("Please share a short comment or review with your rating.");
      return;
    }

    setIsSubmitting(true);
    try {
      const result = await addNewRating(
        comment,
        ratings,
        technology.id,
        nickname.trim() || "Anonymous",
      );

      if (result?.error) {
        const errMsg =
          typeof result.error === "string"
            ? result.error
            : (result.error as { message?: string })?.message ||
              "Failed to submit your review. Please try again.";
        setSubmitError(errMsg);
        return;
      }

      const updatedReviews = await getTechReviews(technology.id);
      setReviews(updatedReviews);

      setMessage("Thank you for your feedback! Your review has been submitted.");
      setIsDrawerOpen(false);

      setRatings({
        Practicability: 3,
        Innovation: 3,
        Adaptability: 3,
        Usefulness: 3,
        Difficulty: 3,
      });
      setComment("");

      setTimeout(() => setMessage(""), 5000);
    } catch {
      setSubmitError("Something went wrong while submitting your review.");
    } finally {
      setIsSubmitting(false);
    }
  };

  if (loading) return <Loading />;

  return (
    <div className="bg-slate-50/60 min-h-screen pb-20">
      <RatingDrawer
        isOpen={isDrawerOpen}
        onClose={() => {
          setIsDrawerOpen(false);
          setSubmitError(null);
        }}
        ratings={ratings}
        setRatings={setRatings}
        comment={comment}
        setComment={setComment}
        nickname={nickname}
        setNickname={setNickname}
        onSubmit={handleSubmit}
        isSubmitting={isSubmitting}
        error={submitError}
      />

      {message && (
        <div
          role="status"
          className="fixed top-4 left-1/2 -translate-x-1/2 z-50 px-5 py-3.5 rounded-xl bg-emerald-600 text-white shadow-lg flex items-center gap-2.5 text-sm font-medium"
        >
          <CheckCircle className="w-4 h-4 shrink-0" />
          <span>{message}</span>
        </div>
      )}

      <header className="bg-slate-950 text-white py-12 sm:py-16">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <Link
            href="/technology"
            className="inline-flex items-center gap-2 text-blue-300 hover:text-white mb-6 transition-colors group text-xs font-semibold uppercase tracking-[0.14em]"
          >
            <ArrowLeft
              size={14}
              className="group-hover:-translate-x-1 transition-transform"
            />
            All Technologies
          </Link>

          <div className="inline-flex items-center gap-1.5 text-blue-300 text-xs font-semibold uppercase tracking-[0.14em] mb-2 block">
            <TrendingUp className="w-3.5 h-3.5" /> Technology Spotlight
          </div>

          <h1 className="text-3xl sm:text-5xl font-extrabold tracking-tight">
            {technology?.name}
          </h1>
        </div>
      </header>

      <main className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 mt-8">
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-8 items-start">
          <div className="lg:col-span-4">
            <div className="lg:sticky lg:top-8">
              {technology && (
                <TechDetails
                  setIsDrawerOpen={setIsDrawerOpen}
                  tech={technology}
                />
              )}
            </div>
          </div>

          <div className="lg:col-span-8">
            <ContentSection
              activeTab={activeTab}
              setActiveTab={setActiveTab}
              reviews={reviews}
              articles={articles}
              isLoadingReviews={isLoadingReviews}
              technology={technology}
            />
          </div>
        </div>
      </main>
    </div>
  );
}

export default OneTechPage;
