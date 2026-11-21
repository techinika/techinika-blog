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
import { parseSafeDate } from "@/lib/utils";

const ArticleCard = ({ article }: { article: SmallArticle }) => (
  <Link
    href={`/${article?.slug}`}
    className="group block p-4 bg-slate-50/50 border border-slate-200/80 rounded-xl hover:bg-white hover:border-slate-300 transition duration-150"
  >
    <div className="flex items-start gap-3.5">
      <BookOpen className="w-5 h-5 text-primary mt-0.5 shrink-0" />
      <div className="min-w-0 grow">
        <h4 className="font-bold text-slate-950 leading-snug group-hover:text-primary transition-colors">
          {article.title}
        </h4>
        <p className="text-xs text-slate-500 mt-1.5">
          Published{" "}
          {(() => {
            const pubDate = parseSafeDate(article.published_at ?? article.created_at);
            return pubDate
              ? formatDistanceToNow(pubDate, { addSuffix: true })
              : "recently";
          })()}
        </p>
      </div>
      <ChevronRight className="w-4 h-4 text-slate-400 group-hover:text-primary shrink-0 mt-1" />
    </div>
  </Link>
);

const ReviewCard = ({ review }: { review: Review }) => {
  const avgRating =
    ((Number(review.adaptability) || 0) +
      (Number(review.difficulty) || 0) +
      (Number(review.innovation) || 0) +
      (Number(review.practicability) || 0) +
      (Number(review.usefulness) || 0)) /
    5;

  return (
    <div className="p-5 bg-slate-50/70 rounded-xl border border-slate-200/80">
      <div className="flex flex-wrap items-center justify-between gap-2 mb-3">
        <div className="flex items-center gap-2">
          <User className="w-4 h-4 text-primary" />
          <span className="font-bold text-sm text-slate-950">
            {review?.user?.nickname || "Anonymous"}
          </span>
        </div>
        <div className="flex items-center gap-2">
          <StarRating rating={avgRating} />
          <span className="text-xs font-medium text-slate-500 tabular-nums">
            ({avgRating.toFixed(1)}/5)
          </span>
        </div>
      </div>
      <p className="text-sm text-slate-700 leading-relaxed">
        &ldquo;{review.comment}&rdquo;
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
      count: reviews.length || technology?.total_ratings || 0,
    },
    {
      id: "articles",
      label: "Related Articles",
      icon: BookOpen,
      count: articles.length,
    },
    { id: "llm", label: "LLM Insights", icon: Sparkles, count: 0 },
  ];

  let content;

  if (isLoadingReviews && activeTab === "reviews") {
    content = <Loading />;
  } else {
    switch (activeTab) {
      case "reviews":
        content = (
          <div className="space-y-4">
            {reviews.length > 0 ? (
              reviews.map((review) => (
                <ReviewCard key={review.id} review={review} />
              ))
            ) : (
              <div className="text-center py-12 text-slate-600 bg-slate-50 rounded-xl border border-slate-200/70">
                <p className="font-semibold text-sm">
                  Be the first to rate and review {technology?.name}!
                </p>
              </div>
            )}
          </div>
        );
        break;
      case "articles":
        content = (
          <div className="space-y-3">
            {articles.length > 0 ? (
              articles.map((article) => (
                <ArticleCard key={article.id} article={article} />
              ))
            ) : (
              <div className="text-center py-12 text-slate-600 bg-slate-50 rounded-xl border border-slate-200/70">
                <p className="font-semibold text-sm">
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
    <div className="bg-white p-6 rounded-2xl shadow-xs border border-slate-200/80">
      <div className="border-b border-slate-200 mb-6">
        <nav className="-mb-px flex gap-6 overflow-x-auto" aria-label="Technology tabs">
          {tabs.map((tab) => (
            <button
              type="button"
              key={tab.id}
              onClick={() => setActiveTab(tab.id)}
              className={`whitespace-nowrap pb-3.5 px-1 border-b-2 font-semibold text-sm sm:text-base flex items-center gap-2 transition-colors ${
                activeTab === tab.id
                  ? "border-primary text-primary"
                  : "border-transparent text-slate-500 hover:text-slate-800"
              }`}
            >
              <tab.icon className="w-4 h-4" />
              <span>{tab.label}</span>
              {tab.count > 0 && (
                <span className="text-xs tabular-nums opacity-75">
                  ({tab.count})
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
