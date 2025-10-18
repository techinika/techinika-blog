"use client";

import React, { useEffect, useState, useMemo } from "react";
import {
  CheckCircle,
  X,
  Cpu,
  BookOpen,
  MessageCircle,
  Sliders,
  Send,
  User,
  ChevronRight,
  TrendingUp,
} from "lucide-react";
import { Review, SmallArticle, TrendingTechnology } from "@/types/article";
import { googleAdsenseId } from "@/lib/utils";
import {
  getArticlesByTechnology,
  getTechBySlug,
  getTechReviews,
} from "@/supabase/crud/GET";
import { addNewRating } from "@/supabase/crud/INSERT";
import Loading from "@/app/loading";
import NotFoundPage from "@/app/not-found";
import { TechDetails } from "../parts/TechDetails";
import { ContentSection } from "../parts/TechContentSection";
import { RatingDrawer } from "../parts/RatingDrawer";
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
  const [ratings, setRatings] = useState({
    Practicability: 3,
    Innovation: 3,
    Usefulness: 3,
    Adaptability: 3,
    Difficulty: 3,
  });
  const [comment, setComment] = useState("");
  const [nickname, setNickname] = useState<string>("");
  const [message, setMessage] = useState(""); // State for success message
  const [articles, setArticles] = useState<SmallArticle[]>([]);

  // AdSense Effect (Logic Preserved)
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

  // Data Fetching Effect (Logic Preserved)
  useEffect(() => {
    async function fetchData() {
      try {
        setLoading(true);
        setIsLoadingReviews(true);
        const [fetchedTech] = await Promise.all([getTechBySlug(tech)]);
        setTechnology(fetchedTech);
        if (fetchedTech) {
          const reviews = await getTechReviews(fetchedTech.id);
          const articlesGot = await getArticlesByTechnology(fetchedTech.id);
          setReviews(reviews);
          setArticles(articlesGot ?? []);
          setIsLoadingReviews(false);
        }
      } catch (error) {
        console.error("Failed to fetch article data:", error);
        setTechnology(null);
      } finally {
        setLoading(false);
      }
    }
    fetchData();
  }, [tech]);

  // Submit Handler (Logic Preserved)
  const handleSubmit = async () => {
    await addNewRating(comment, ratings, technology?.id ?? "", nickname);

    const updatedReviews = await getTechReviews(technology?.id ?? "");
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
    setNickname("");

    setTimeout(() => setMessage(""), 5000);
  };

  if (loading) return <Loading />;
  if (!technology && !loading) return <NotFoundPage />;

  return (
    <div className="bg-gray-50 min-h-screen">
      <RatingDrawer
        isOpen={isDrawerOpen}
        onClose={() => setIsDrawerOpen(false)}
        ratings={ratings}
        setRatings={setRatings}
        comment={comment}
        setComment={setComment}
        nickname={nickname}
        setNickname={setNickname}
        onSubmit={handleSubmit}
      />

      {message && (
        <div className="fixed top-4 left-1/2 transform -translate-x-1/2 z-50 p-4 rounded-xl bg-green-600 text-white shadow-2xl flex items-center transition duration-300 animate-in fade-in-0 slide-in-from-top-4">
          <CheckCircle className="w-5 h-5 mr-3" />
          {message}
        </div>
      )}

      <div className="bg-blue-700 pt-16 pb-12 shadow-inner">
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
