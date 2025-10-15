"use client";

import { MessageSquare, Newspaper, Sparkles } from "lucide-react";
import { StarRating } from "../ui/star-rating";
import { Review, SmallArticle, Tab, TrendingTechnology } from "@/types/article";
import Link from "next/link";
import Loading from "@/app/loading";
import GeminiTechAssistant from "./AIAssistant";
import { formatDistanceToNow } from "date-fns";

const ReviewCard = ({ review }: { review: Review }) => {
  const avgRating =
    (review.practicability +
      review.innovation +
      review.usefulness +
      review.difficulty +
      review.adaptability) /
    5;
  return (
    <div className="p-5 bg-white shadow-md rounded-xl border border-gray-100">
      <div className="flex justify-between items-center mb-3">
        <span className="font-bold text-blue-600">
          {review.user?.nickname ?? "User"}
        </span>
        <StarRating rating={avgRating} />
      </div>
      <p className="text-gray-700 text-sm leading-relaxed mb-3">
        {review.comment}
      </p>
      <span className="text-xs text-gray-400">
        Posted{" "}
        {formatDistanceToNow(new Date(review?.created_at), { addSuffix: true })}
        ;
      </span>
    </div>
  );
};

const ArticleCard = ({ article }: { article: SmallArticle }) => (
  <Link
    href={`/${article?.slug}`}
    target="_blank"
    rel="noopener noreferrer"
    className="block p-5 shadow-md shadow-md hover:shadow-2xl rounded-xl transition duration-200 border"
  >
    <h3 className="text-lg font-semibold text-gray-800 hover:text-blue-600 transition">
      {article?.title}
    </h3>
    <div className="flex justify-between items-center mt-2 text-sm text-gray-500">
      <span>
        Published:{" "}
        {formatDistanceToNow(new Date(article?.created_at), {
          addSuffix: true,
        })}
      </span>
    </div>
  </Link>
);

export const ContentSection = ({
  activeTab,
  setActiveTab,
  reviews,
  articles,
  isLoadingReviews,
  technology,
}: {
  activeTab: string;
  setActiveTab: (id: string) => void;
  reviews: Review[];
  articles: SmallArticle[];
  isLoadingReviews: boolean;
  technology: TrendingTechnology | null;
}) => {
  const tabs = [
    {
      id: "reviews",
      label: "Reviews",
      icon: MessageSquare,
      count: reviews.length,
    },
    {
      id: "articles",
      label: "Articles",
      icon: Newspaper,
      count: articles.length,
    },
    {
      id: "llm",
      label: "LLM Insights",
      icon: Sparkles,
      count: 3,
    },
  ];

  const TabButton = ({ tab }: { tab: Tab }) => (
    <button
      onClick={() => setActiveTab(tab.id)}
      className={`
        px-6 py-3 text-lg font-semibold transition-colors duration-200 
        flex items-center space-x-2 
        ${
          activeTab === tab.id
            ? "text-blue-600 border-b-4 border-blue-600"
            : "text-gray-500 hover:text-blue-500 hover:border-b-4 hover:border-gray-200"
        }
      `}
    >
      <tab.icon className="w-5 h-5" />
      <span>{tab.label}</span>
      <span className="text-xs bg-gray-100 text-gray-600 rounded-full px-2 py-0.5">
        {tab.count}
      </span>
    </button>
  );

  return (
    <div className="w-full">
      <div className="flex border-b border-gray-200 overflow-x-auto whitespace-nowrap sticky top-0 bg-white z-10 shadow-sm">
        {tabs.map((tab) => (
          <TabButton key={tab.id} tab={tab} />
        ))}
      </div>

      <div className="p-6 md:p-8 space-y-6">
        {/* Reviews Tab Content */}
        {activeTab === "reviews" && (
          <div className="space-y-4">
            <h2 className="text-2xl font-bold text-gray-800">
              Community Reviews ({reviews.length})
            </h2>
            <div className="space-y-6">
              {!isLoadingReviews &&
                reviews.map((review) => (
                  <ReviewCard key={review.id} review={review} />
                ))}
              {isLoadingReviews && <Loading />}
            </div>
          </div>
        )}

        {activeTab === "articles" && (
          <div className="space-y-4">
            <h2 className="text-2xl font-bold text-gray-800">
              Related Articles ({articles.length})
            </h2>
            <div className="space-y-6">
              {articles.map((article, index) => (
                <ArticleCard key={index + 1} article={article} />
              ))}
            </div>
          </div>
        )}

        {activeTab === "llm" && (
          <div className="space-y-4">
            <div className="space-y-6">
              <GeminiTechAssistant technology={technology} />
            </div>
          </div>
        )}
      </div>
    </div>
  );
};
