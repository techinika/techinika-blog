"use client";

import React, { useEffect, useState } from "react";
import { CheckCircle, TrendingUp } from "lucide-react";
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
}

function OneTechPage({ tech }: TechPageProps) {
  const [technology, setTechnology] = useState<TrendingTechnology | null>(null);
  const [loading, setLoading] = useState<boolean>(true);
  const [activeTab, setActiveTab] = useState("reviews");
  const [reviews, setReviews] = useState<Review[]>([]);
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
  const [articles, setArticles] = useState<SmallArticle[]>([]);

  useEffect(() => {
    const savedName = getCookie("crtempuser_name");
    if (typeof savedName === "string" && savedName.trim()) {
      setNickname(savedName);
    }
  }, []);

  useEffect(() => {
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
          setIsLoadingReviews(false);
        }
      } catch (error) {
        console.error("Failed to fetch technology data:", error);
        setTechnology(null);
      } finally {
        setLoading(false);
      }
    }
    fetchData();
  }, [tech]);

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
    <div className="bg-gray-50 min-h-screen">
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
        <div className="fixed top-4 left-1/2 transform -translate-x-1/2 z-50 p-4 rounded-xl bg-green-600 text-white shadow-2xl flex items-center transition duration-300 animate-in fade-in-0 slide-in-from-top-4">
          <CheckCircle className="w-5 h-5 mr-3 shrink-0" />
          <span>{message}</span>
        </div>
      )}

      <div className="bg-primary pt-16 pb-12 shadow-inner rounded-b-3xl">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <p className="text-blue-300 flex items-center text-sm font-semibold mb-2">
            <TrendingUp className="w-4 h-4 mr-1.5" /> TRENDING TECH SPOTLIGHT
          </p>
          <h1 className="text-4xl sm:text-5xl font-extrabold text-white">
            {technology?.name}
          </h1>
        </div>
      </div>

      {/* Main Content Layout */}
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-10">
        <div className="md:grid md:grid-cols-12 md:gap-8">
          {/* LEFT COLUMN: Sticky Details & Rating CTA */}
          <div className="md:col-span-4 lg:col-span-4 pt-4">
            <div className="md:sticky md:top-8 space-y-8">
              {technology && (
                <TechDetails
                  setIsDrawerOpen={setIsDrawerOpen}
                  tech={technology}
                />
              )}
            </div>
          </div>

          <div className="md:col-span-8 lg:col-span-8 pt-4">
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
      </div>
    </div>
  );
}

export default OneTechPage;
