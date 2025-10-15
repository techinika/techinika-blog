"use client";

import Loading from "@/app/loading";
import NotFoundPage from "@/app/not-found";
import {
  getArticlesByTechnology,
  getTechBySlug,
  getTechReviews,
} from "@/supabase/crud/GET";
import { Review, SmallArticle, TrendingTechnology } from "@/types/article";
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
  const [articles, setArticles] = useState<SmallArticle[]>([]);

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

  console.log(articles);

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

  if (!technology && !loading) return <NotFoundPage />;

  if (loading) return <Loading />;

  const handleSubmit = async () => {
    await addNewRating(comment, ratings, technology?.id ?? "", nickname);

    setReviews(await getTechReviews(technology?.id ?? ""));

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
                articles={articles}
                isLoadingReviews={isLoadingReviews}
                technology={technology}
              />
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}

export default OneTechPage;
