"use client";

import Loading from "@/app/loading";
import NotFoundPage from "@/app/not-found";
import { getTechBySlug, getTechReviews } from "@/supabase/crud/GET";
import { Review, TrendingTechnology } from "@/types/article";
import React, { useEffect, useState } from "react";
import { TechDetails } from "../parts/TechDetails";
import { ContentSection } from "../parts/TechContentSection";
import { RatingDrawer } from "../parts/RatingDrawer";
import { addNewRating } from "@/supabase/crud/INSERT";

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
  const [message, setMessage] = useState("");

  const googleAdsenseId = "ca-pub-1268572467254702";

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

  useEffect(() => {
    async function fetchData() {
      try {
        setLoading(true);
        setIsLoadingReviews(true);
        const [fetchedArticle] = await Promise.all([getTechBySlug(tech)]);
        setTechnology(fetchedArticle);
        if (fetchedArticle) {
          const reviews = await getTechReviews(fetchedArticle.id);
          setReviews(reviews);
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

  if (!technology && !loading) return <NotFoundPage />;

  if (loading) return <Loading />;

  const handleSubmit = async () => {
    console.log("Submitting Ratings:", ratings);
    console.log("Submitting Comment:", comment);

    const tech = technology?.id ?? "";

    const data = await addNewRating(comment, ratings, nickname, tech);

    setMessage("Thank you for your feedback! (Data logged to console)");
    setIsDrawerOpen(false);

    setRatings({
      Practicability: 3,
      Innovation: 3,
      Adaptability: 3,
      Usefulness: 3,
      Difficulty: 3,
    });
    setComment("");
  };

  return (
    <div>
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
      <div className="bg-white p-8 text-gray-900 min-h-screen flex flex-col">
        <div className="container mx-auto px-4">
          <div className="md:grid md:grid-cols-12 md:gap-8">
            <div className="md:col-span-4 lg:col-span-4 pt-6 md:py-8">
              <div className="md:sticky md:top-8">
                {technology && (
                  <TechDetails
                    setIsDrawerOpen={setIsDrawerOpen}
                    tech={technology}
                  />
                )}
              </div>
            </div>

            <div className="md:col-span-8 lg:col-span-8 pt-6 md:py-8">
              <ContentSection
                activeTab={activeTab}
                setActiveTab={setActiveTab}
                reviews={reviews}
                articles={[]}
                isLoadingReviews={isLoadingReviews}
              />
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}

export default OneTechPage;
