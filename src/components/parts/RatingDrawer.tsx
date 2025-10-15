"use client";

import { X } from "lucide-react";
import { useCallback } from "react";
import { RatingSlider2 } from "../ui/rating-slider";
import { Button } from "../ui/button";
import { Input } from "../ui/input";
import { getCookie } from "cookies-next";

export function RatingDrawer({
  isOpen,
  onClose,
  ratings,
  setRatings,
  comment,
  setComment,
  nickname,
  setNickname,
  onSubmit,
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
}) {
  const cookieValue = getCookie("trtempuser");
  const userId = typeof cookieValue === "string" ? cookieValue : "";

  const handleRatingChange = useCallback(
    (key: string) => (value: number) => {
      setRatings(
        (prev: {
          Practicability: number;
          Innovation: number;
          Usefulness: number;
          Adaptability: number;
          Difficulty: number;
        }) => ({
          ...prev,
          [key]: value,
        })
      );
    },
    [setRatings]
  );

  const ratingCriteria = [
    { key: "Practicability", label: "Practicability" },
    { key: "Innovation", label: "Innovation" },
    { key: "Usefulness", label: "Usefulness" },
    { key: "Adaptability", label: "Adaptability" },
    { key: "Difficulty", label: "Difficulty" },
  ];

  const drawerClasses = isOpen ? "translate-x-0" : "translate-x-full";

  return (
    <div className="z-50">
      {isOpen && (
        <div
          className="fixed inset-0 bg-black opacity-30 bg-opacity-50 z-40 transition-opacity duration-300"
          onClick={onClose}
        ></div>
      )}

      <div
        style={{ minWidth: "320px" }}
        aria-modal="true"
        aria-hidden={!isOpen}
        className={`fixed top-0 right-0 w-full sm:w-96 h-full bg-white shadow-2xl p-6 z-50 transform transition-transform duration-500 ease-in-out ${drawerClasses}`}
      >
        <div className="flex justify-between items-center mb-8 pb-4 border-b">
          <h2 className="text-2xl font-bold text-blue-600">
            Rate This Technology
          </h2>
          <button
            onClick={onClose}
            className="p-2 text-gray-500 hover:text-blue-600 rounded-full transition-colors"
            aria-label="Close rating drawer"
          >
            <X className="w-6 h-6" />
          </button>
        </div>

        <div className="overflow-y-auto h-[calc(100vh-140px)] pr-2 pb-20">
          <div className="py-5">
            <h3 className="py-2 font-bold">
              Please provide your nickname (or remain anonymous)
            </h3>
            <Input
              value={userId !== "" ? userId : nickname}
              onChange={(e) => setNickname(e.target.value)}
              disabled={userId ? true : false}
            ></Input>
          </div>
          <h3 className="text-lg font-semibold mb-4 text-gray-800">
            Criteria Ratings (1-5)
          </h3>
          {ratingCriteria.map((criterion) => (
            <RatingSlider2
              key={criterion.key}
              label={criterion.label}
              value={ratings[criterion.key]}
              onChange={handleRatingChange(criterion.key)}
            />
          ))}

          <h3 className="text-lg font-semibold mt-4 mb-3 text-gray-800">
            Your Review / Comments
          </h3>
          <div className="border border-gray-300 rounded-xl p-3 bg-white shadow-md">
            <textarea
              placeholder="Provide a detailed review or feedback here..."
              value={comment}
              onChange={(e) => setComment(e.target.value)}
              rows={5}
              className="w-full text-base border-none focus:ring-0 resize-none outline-none placeholder-gray-500"
            ></textarea>
          </div>
        </div>

        {/* Submit Button */}
        <div className="absolute bottom-0 left-0 right-0 p-6 bg-white border-t shadow-md">
          <Button
            onClick={onSubmit}
            className="w-full text-white py-3 rounded-xl font-bold text-lg transition-colors duration-300 transform hover:scale-[1.01] shadow-lg"
          >
            Submit Rating & Review
          </Button>
        </div>
      </div>
    </div>
  );
}
