"use client";

import { Input } from "@/components/ui/input";
import { Send, Sliders, X } from "lucide-react";
import { useMemo } from "react";

export const RatingDrawer = ({
  isOpen,
  onClose,
  ratings,
  setRatings,
  comment,
  setComment,
  nickname,
  setNickname,
  onSubmit,
  isSubmitting = false,
  error = null,
}: {
  isOpen: boolean;
  onClose: () => void;
  ratings: { [key: string]: number };
  setRatings: React.Dispatch<
    React.SetStateAction<{
      Practicability: number;
      Innovation: number;
      Usefulness: number;
      Adaptability: number;
      Difficulty: number;
    }>
  >;
  comment: string;
  setComment: (comment: string) => void;
  nickname: string;
  setNickname: (n: string) => void;
  onSubmit: () => void;
  isSubmitting?: boolean;
  error?: string | null;
}) => {
  const ratingCriteria = useMemo(() => Object.keys(ratings), [ratings]);

  const handleRatingChange = (key: string, value: number) => {
    setRatings((prev) => ({ ...prev, [key]: value }));
  };

  const overallAverage = useMemo(() => {
    const values = Object.values(ratings);
    if (values.length === 0) return 0;
    const sum = values.reduce((acc, val) => acc + val, 0);
    return (sum / values.length).toFixed(1);
  }, [ratings]);

  if (!isOpen) return null;

  return (
    <div className="fixed inset-0 z-50 overflow-y-auto">
      <div
        className="fixed inset-0 bg-gray-900 opacity-40 transition-opacity"
        onClick={onClose}
      ></div>
      <div className="fixed right-0 top-0 bottom-0 w-full sm:w-[450px] bg-white shadow-2xl overflow-y-auto transform transition-transform duration-300 ease-in-out">
        <div className="p-6 h-full flex flex-col">
          <div className="flex justify-between items-center pb-4 border-b border-gray-200">
            <h2 className="text-2xl font-bold text-gray-800 flex items-center">
              <Sliders className="w-6 h-6 mr-2 text-primary" />
              Submit Your Rating
            </h2>
            <button
              onClick={onClose}
              className="text-gray-400 hover:text-gray-600 transition"
            >
              <X className="w-6 h-6" />
            </button>
          </div>

          <div className="grow py-6 overflow-y-auto">
            {/* Overall Score */}
            <div className="p-4 bg-blue-50 rounded-lg border border-blue-200 mb-6 flex justify-between items-center">
              <span className="text-lg font-semibold text-primary">
                Your Average Score:
              </span>
              <span className="text-3xl font-black text-primary">
                {overallAverage} / 5
              </span>
            </div>

            {/* Rating Sliders */}
            <div className="space-y-6 mb-8">
              {ratingCriteria.map((key) => (
                <div key={key}>
                  <div className="flex justify-between items-center mb-1">
                    <label className="text-sm font-medium text-gray-700">
                      {key}:
                    </label>
                    <span className="text-xl font-bold text-primary">
                      {ratings[key]}
                    </span>
                  </div>
                  <Input
                    type="range"
                    min="1"
                    max="5"
                    step="1"
                    value={ratings[key]}
                    onChange={(e) =>
                      handleRatingChange(key, parseInt(e.target.value))
                    }
                    className="w-full h-2 bg-gray-200 rounded-lg appearance-none cursor-pointer range-lg focus:outline-none focus:ring-2 focus:ring-primary"
                    style={{ accentColor: "#4f46e5" }} // Custom color for the slider thumb
                  />
                  <div className="flex justify-between text-xs text-gray-500 mt-1">
                    <span>Poor (1)</span>
                    <span>Excellent (5)</span>
                  </div>
                </div>
              ))}
            </div>

            {/* Nickname Input */}
            <div className="mb-6">
              <label
                htmlFor="nickname"
                className="block text-sm font-medium text-gray-700 mb-2"
              >
                Nickname (Optional)
              </label>
              <Input
                id="nickname"
                type="text"
                value={nickname}
                onChange={(e) => setNickname(e.target.value)}
                placeholder="e.g., ExpertDev"
                className="w-full p-2 border border-gray-300 rounded-lg focus:ring-primary focus:border-primary transition"
              />
            </div>

            {/* Comment/Review Area */}
            <div className="mb-6">
              <label
                htmlFor="comment"
                className="block text-sm font-medium text-gray-700 mb-2"
              >
                Your Comment / Review
              </label>
              <textarea
                id="comment"
                rows={4}
                value={comment}
                onChange={(e) => setComment(e.target.value)}
                placeholder="Share your experience, insights, and concerns..."
                className="w-full p-3 border border-gray-300 rounded-lg focus:ring-primary focus:border-primary transition"
              />
            </div>
            {error && (
              <div className="p-3 mb-4 bg-red-50 border border-red-200 text-red-700 text-sm rounded-lg">
                {error}
              </div>
            )}
          </div>

          <div className="pt-4 border-t border-gray-200">
            <button
              onClick={onSubmit}
              disabled={isSubmitting}
              className="w-full flex items-center justify-center px-4 py-3 bg-green-600 text-white font-semibold rounded-lg shadow-lg hover:bg-green-700 disabled:opacity-50 disabled:cursor-not-allowed transition duration-150 transform hover:scale-[1.005]"
            >
              <Send className="w-5 h-5 mr-2" />
              {isSubmitting ? "Submitting..." : "Submit Rating & Review"}
            </button>
          </div>
        </div>
      </div>
    </div>
  );
};
