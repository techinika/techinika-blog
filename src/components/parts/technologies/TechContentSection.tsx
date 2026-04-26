"use client";

import {
  BookOpen,
  ChevronRight,
  MessageCircle,
  Sparkles,
  User,
} from "lucide-react";
import { StarRating } from "../../ui/star-rating";
import Link from "next/link";
import Loading from "@/app/loading";
import { formatDistanceToNow } from "date-fns";
import { SmallArticle } from "@/types/article";
import { Review, TrendingTechnology } from "@/types/technology";
import GeminiTechAssistant from "../ai/AIAssistant";

const ArticleCard = ({ article }: { article: SmallArticle }) => (
  <Link
    href={`/${article?.slug}`}
    target="_blank"
    rel="noopener noreferrer"
    className="block p-4 bg-white border border-gray-200 rounded-lg shadow-sm hover:shadow-md transition duration-200 hover:border-blue-300"
  >
    <div className="flex items-start">
      <BookOpen className="w-5 h-5 text-primary mt-1 flex-shrink-0" />
      <div className="ml-3">
        <h4 className="font-semibold text-gray-900 leading-snug hover:text-primary">
          {article.title}
        </h4>
        <p className="text-sm text-gray-500 mt-1">
          <span className="mx-1">Published: </span>{" "}
          {formatDistanceToNow(new Date(article.published_at ?? article.created_at), { addSuffix: true })}
        </p>
      </div>
      <ChevronRight className="w-5 h-5 text-gray-400 ml-auto flex-shrink-0" />
    </div>
  </Link>
);

const ReviewCard = ({ review }: { review: Review }) => {
  const avgRating =
    (review.adaptability +
      review.difficulty +
      review.innovation +
      review.practicability +
      review.usefulness) /
    5;

  return (
    <div className="p-5 bg-gray-50 rounded-xl border border-gray-200 shadow-inner">
      <div className="flex items-center justify-between mb-3">
        <div className="flex items-center">
          <User className="w-5 h-5 text-primary mr-2" />
          <span className="font-bold text-gray-900">
            {review?.user?.nickname}
          </span>
        </div>
        <div className="flex items-center">
          <StarRating rating={avgRating} />
          <span className="text-xs text-gray-500 ml-2">({avgRating}/5)</span>
        </div>
      </div>
      <p className="text-gray-700 italic border-l-4 border-yellow-400 pl-3 leading-relaxed">
        {`"${review.comment}"`}
      </p>
    </div>
  );
};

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
      label: "Community Reviews",
      icon: MessageCircle,
      count: technology?.total_ratings || 0,
    },
    {
      id: "articles",
      label: "Related Articles",
      icon: BookOpen,
      count: articles.length,
    },
    { id: "llm", label: "LLM Insights", icon: Sparkles, count: 3 },
  ];

  let content;

  if (isLoadingReviews && activeTab === "reviews") {
    content = <Loading />;
  } else {
    switch (activeTab) {
      case "reviews":
        content = (
          <div className="space-y-6">
            {reviews.length > 0 ? (
              reviews.map((review) => (
                <ReviewCard key={review.id} review={review} />
              ))
            ) : (
              <div className="text-center py-10 text-gray-600 bg-gray-100 rounded-lg">
                <p className="font-medium">
                  Be the first to rate and review {technology?.name}!
                </p>
              </div>
            )}
          </div>
        );
        break;
      case "articles":
        content = (
          <div className="space-y-4">
            {articles.length > 0 ? (
              articles.map((article) => (
                <ArticleCard key={article.id} article={article} />
              ))
            ) : (
              <div className="text-center py-10 text-gray-600 bg-gray-100 rounded-lg">
                <p className="font-medium">
                  No articles found for this technology yet.
                </p>
              </div>
            )}
          </div>
        );
        break;
      case "llm":
        content = <GeminiTechAssistant technology={technology} />;
        break;
      default:
        content = <p className="text-red-500">Invalid tab selected.</p>;
    }
  }

  return (
    <div className="bg-white p-6 rounded-xl shadow-2xl border-t-4 border-yellow-400">
      <div className="border-b border-gray-200 mb-6">
        <nav className="-mb-px flex space-x-6 overflow-x-auto">
          {tabs.map((tab) => (
            <button
              key={tab.id}
              onClick={() => setActiveTab(tab.id)}
              className={`
                                whitespace-nowrap py-3 px-1 border-b-2 font-semibold flex items-center transition duration-200
                                ${
                                  activeTab === tab.id
                                    ? "border-primary text-primary"
                                    : "border-transparent text-gray-500 hover:text-gray-700 hover:border-gray-300"
                                }
                            `}
            >
              <tab.icon className="w-5 h-5 mr-2" />
              {tab.label}
              {tab.count > 0 && (
                <span
                  className={`ml-2 px-2 py-0.5 rounded-full text-xs font-bold ${
                    activeTab === tab.id
                      ? "bg-blue-100 text-primary"
                      : "bg-gray-100 text-gray-600"
                  }`}
                >
                  {tab.count}
                </span>
              )}
            </button>
          ))}
        </nav>
      </div>

      {content}
    </div>
  );
};
