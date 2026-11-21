"use client";

import { getCookie } from "cookies-next";
import { Star } from "lucide-react";
import { useEffect, useMemo, useState } from "react";
import { formatDistanceToNow } from "date-fns";
import { CompanyReview } from "@/types/company";
import { getCompanyRatingSummary } from "@/supabase/crud/GET/company";
import { addCompanyRating } from "@/supabase/crud/INSERT/company-rating";
import { StarRating } from "@/components/ui/star-rating";
import { Input } from "@/components/ui/input";
import { Button } from "@/components/ui/button";
import { parseSafeDate } from "@/lib/utils";

export const RatingSection = ({ companyId }: { companyId: string }) => {
  const [reviews, setReviews] = useState<CompanyReview[]>([]);
  const [newRating, setNewRating] = useState(0);
  const [newComment, setNewComment] = useState("");
  const [nickname, setNickname] = useState("");
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [showAllReviews, setShowAllReviews] = useState(false);
  const [feedback, setFeedback] = useState<{
    type: "error" | "success";
    text: string;
  } | null>(null);

  useEffect(() => {
    const fetchData = async () => {
      const savedNickname = String((await getCookie("crtempuser_name")) ?? "");
      if (savedNickname) setNickname(savedNickname);
      try {
        const data = await getCompanyRatingSummary(companyId);
        setReviews(data);
      } catch (error) {
        console.error("Failed to fetch reviews:", error);
      }
    };
    fetchData();
  }, [companyId]);

  const averageRating = useMemo(() => {
    if (reviews.length === 0) return 0;
    const total = reviews.reduce((sum, review) => sum + review.rating, 0);
    return parseFloat((total / reviews.length).toFixed(1));
  }, [reviews]);

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setFeedback(null);

    if (newRating === 0 || newComment.trim() === "") {
      setFeedback({
        type: "error",
        text: "Please select a star rating and enter a review.",
      });
      return;
    }

    setIsSubmitting(true);
    try {
      const result = await addCompanyRating(
        companyId,
        newRating,
        newComment,
        nickname,
      );
      if (result?.error) {
        setFeedback({
          type: "error",
          text: "Failed to submit review. Please try again.",
        });
        return;
      }
      setNewComment("");
      setNewRating(0);
      setFeedback({ type: "success", text: "Thank you for your review!" });
      const updated = await getCompanyRatingSummary(companyId);
      setReviews(updated);
    } catch (error) {
      console.error(error);
      setFeedback({
        type: "error",
        text: "Failed to submit review. Please try again.",
      });
    } finally {
      setIsSubmitting(false);
    }
  };

  const visibleReviews = showAllReviews ? reviews : reviews.slice(0, 5);

  return (
    <div className="bg-white p-6 rounded-2xl shadow-xs border border-slate-200/80">
      <h3 className="text-xl font-bold text-slate-950 mb-4 flex items-center gap-2">
        <Star className="w-5 h-5 text-amber-500 fill-amber-400" />
        Ratings &amp; Reviews ({reviews.length})
      </h3>

      <div className="flex items-end pb-5 mb-6 border-b border-slate-100">
        <span className="text-5xl font-extrabold text-slate-950 mr-4 tabular-nums">
          {averageRating}
        </span>
        <div>
          <StarRating rating={averageRating} />
          <p className="text-xs text-slate-500 mt-1">
            out of 5 based on {reviews.length}{" "}
            {reviews.length === 1 ? "review" : "reviews"}
          </p>
        </div>
      </div>

      <div className="mb-7 p-4 bg-slate-50 rounded-xl border border-slate-200/70">
        <h4 className="font-bold text-slate-900 mb-3 text-sm">
          Leave Your Rating
        </h4>
        <form onSubmit={handleSubmit} className="space-y-3.5">
          <div className="flex items-center gap-1" role="group" aria-label="Star rating">
            {[1, 2, 3, 4, 5].map((star) => (
              <button
                key={star}
                type="button"
                aria-label={`Rate ${star} out of 5`}
                aria-pressed={star <= newRating}
                onClick={() => setNewRating(star)}
                className="p-0.5 rounded focus:outline-none focus:ring-2 focus:ring-primary/30"
              >
                <Star
                  className={`w-6 h-6 transition ${
                    star <= newRating
                      ? "fill-amber-400 text-amber-400"
                      : "text-slate-300 hover:text-amber-300"
                  }`}
                />
              </button>
            ))}
          </div>

          <div>
            <label
              htmlFor="company-review-nickname"
              className="block text-xs font-semibold text-slate-700 mb-1.5"
            >
              Nickname (Optional)
            </label>
            <Input
              id="company-review-nickname"
              type="text"
              maxLength={60}
              value={nickname}
              onChange={(e) => setNickname(e.target.value)}
              disabled={isSubmitting}
              placeholder="e.g., KigaliDev"
              className="bg-white border-slate-200 text-sm"
            />
          </div>

          <div>
            <label
              htmlFor="company-review-comment"
              className="block text-xs font-semibold text-slate-700 mb-1.5"
            >
              Review
            </label>
            <textarea
              id="company-review-comment"
              className="w-full p-2.5 bg-white border border-slate-200 rounded-lg focus:outline-none focus:ring-2 focus:ring-primary/20 focus:border-primary text-sm resize-none"
              rows={3}
              placeholder="Share your experience with this company..."
              value={newComment}
              onChange={(e) => setNewComment(e.target.value)}
              disabled={isSubmitting}
              required
            />
          </div>

          {feedback && (
            <p
              className={`text-xs font-semibold ${
                feedback.type === "error" ? "text-red-600" : "text-emerald-700"
              }`}
            >
              {feedback.text}
            </p>
          )}

          <Button
            type="submit"
            className="w-full py-2.5 rounded-xl text-white font-semibold bg-primary hover:bg-blue-700 disabled:opacity-50"
            disabled={isSubmitting}
          >
            {isSubmitting ? "Submitting..." : "Submit Review"}
          </Button>
        </form>
      </div>

      <div className="space-y-4">
        {visibleReviews.length === 0 ? (
          <p className="text-sm text-slate-500 text-center py-2">
            No reviews yet. Be the first to rate!
          </p>
        ) : (
          visibleReviews.map((review) => (
            <div key={review.id} className="pt-4 border-t border-slate-100 first:border-t-0 first:pt-0">
              <div className="flex justify-between items-center mb-1.5">
                <StarRating rating={review?.rating} />
                <span className="text-xs text-slate-400">
                  {(() => {
                    const reviewDate = parseSafeDate(review?.created_at);
                    return reviewDate
                      ? formatDistanceToNow(reviewDate, { addSuffix: true })
                      : "";
                  })()}
                </span>
              </div>
              <p className="text-slate-800 mb-1.5 text-sm leading-relaxed">
                {review?.comment}
              </p>
              <p className="text-xs font-semibold text-slate-500">
                — {review?.user?.nickname || "Anonymous"}
              </p>
            </div>
          ))
        )}

        {reviews.length > 5 && (
          <button
            type="button"
            onClick={() => setShowAllReviews((prev) => !prev)}
            className="w-full text-center text-xs font-semibold text-primary hover:underline pt-2"
          >
            {showAllReviews
              ? "Show fewer reviews"
              : `View all ${reviews.length} reviews`}
          </button>
        )}
      </div>
    </div>
  );
};
