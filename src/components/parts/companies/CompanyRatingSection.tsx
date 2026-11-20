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

export const RatingSection = ({ companyId }: { companyId: string }) => {
  const [reviews, setReviews] = useState<CompanyReview[]>([]);
  const [newRating, setNewRating] = useState(0);
  const [newComment, setNewComment] = useState("");
  const [nickname, setNickname] = useState("");
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [feedback, setFeedback] = useState<{ type: "error" | "success"; text: string } | null>(null);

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
      setFeedback({ type: "error", text: "Please select a star rating and enter a review." });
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
        setFeedback({ type: "error", text: "Failed to submit review. Please try again." });
        return;
      }
      setNewComment("");
      setNewRating(0);
      setFeedback({ type: "success", text: "Thank you for your review!" });
      const updated = await getCompanyRatingSummary(companyId);
      setReviews(updated);
    } catch (error) {
      console.error(error);
      setFeedback({ type: "error", text: "Failed to submit review. Please try again." });
    } finally {
      setIsSubmitting(false);
    }
  };

  return (
    <div className="bg-white p-6 rounded-xl shadow-md">
      <h3 className="text-2xl font-bold text-gray-800 mb-4 flex items-center">
        <Star className="w-6 h-6 mr-2 text-yellow-500" />
        Ratings & Reviews ({reviews.length})
      </h3>

      <div className="flex items-end mb-6 border-b pb-4">
        <span className="text-5xl sm:text-6xl font-extrabold text-gray-900 mr-4">
          {averageRating}
        </span>
        <div>
          <StarRating rating={averageRating} />
          <p className="text-sm text-gray-500 mt-1">
            out of 5 based on {reviews.length} reviews
          </p>
        </div>
      </div>

      <div className="mb-8 p-4 bg-gray-50 rounded-lg border">
        <h4 className="font-semibold text-lg mb-3">Leave Your Rating</h4>
        <form onSubmit={handleSubmit}>
          <div className="flex items-center gap-1 mb-3">
            {[1, 2, 3, 4, 5].map((star) => (
              <Star
                key={star}
                className={`w-6 h-6 cursor-pointer transition duration-150 ${
                  star <= newRating
                    ? "fill-yellow-500 text-yellow-500"
                    : "text-gray-300 hover:text-yellow-400"
                }`}
                onClick={() => setNewRating(star)}
              />
            ))}
          </div>
          <div className="mb-4">
            <label
              htmlFor="nickname"
              className="block text-sm font-medium text-gray-700 mb-2"
            >
              Nickname (Optional)
            </label>
            <Input
              id="nickname"
              type="text"
              maxLength={60}
              value={nickname}
              onChange={(e) => setNickname(e.target.value)}
              disabled={isSubmitting}
              placeholder="e.g., ExpertDev"
              className="w-full p-2 border border-gray-300 rounded-lg focus:ring-primary focus:border-primary transition"
            />
          </div>
          <textarea
            className="w-full p-2 border border-gray-300 rounded-lg focus:ring-primary focus:border-primary mb-3 text-sm"
            rows={3}
            placeholder="Share your experience (e.g., quality of opportunities, community involvement)..."
            value={newComment}
            onChange={(e) => setNewComment(e.target.value)}
            disabled={isSubmitting}
            required
          ></textarea>
          {feedback && (
            <p
              className={`text-sm font-medium mb-3 ${
                feedback.type === "error" ? "text-red-600" : "text-green-700"
              }`}
            >
              {feedback.text}
            </p>
          )}
          <Button
            type="submit"
            className="w-full py-2 rounded-lg text-white font-semibold transition duration-200 bg-primary disabled:opacity-50"
            disabled={isSubmitting}
          >
            {isSubmitting ? "Submitting..." : "Submit Review"}
          </Button>
        </form>
      </div>

      <div className="space-y-4">
        {reviews.slice(0, 5).map((review) => (
          <div key={review.id} className="border-t pt-4">
            <div className="flex justify-between items-center mb-1">
              <StarRating rating={review?.rating} />
              <span className="text-xs text-gray-400">
                {formatDistanceToNow(review?.created_at, { addSuffix: true })}
              </span>
            </div>
            <p className="text-gray-800 mb-1 text-sm">{review?.comment}</p>
            <p className="text-xs font-medium text-gray-600">
              — {review?.user?.nickname || "Anonymous"}
            </p>
          </div>
        ))}
        {reviews.length > 5 && (
          <div className="text-center text-sm text-primary cursor-pointer pt-2">
            View all {reviews.length} reviews...
          </div>
        )}
      </div>
    </div>
  );
};
