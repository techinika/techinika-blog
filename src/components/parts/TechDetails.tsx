"use client";

import { TrendingTechnology } from "@/types/article";
import { StarRating } from "../ui/star-rating";
import { useMemo } from "react";
import { Cpu, Star } from "lucide-react";
import { RatingBar } from "../ui/rating-bar";

export const TechDetails = ({
  setIsDrawerOpen,
  tech,
}: {
  setIsDrawerOpen: (open: boolean) => void;
  tech: TrendingTechnology;
}) => {
  const avgRating = useMemo(() => {
    const total =
      tech.avg_practicability +
      tech.avg_innovation +
      tech.avg_adaptability +
      tech.avg_difficulty +
      tech?.avg_usefulness;
    return (total / 5).toFixed(1);
  }, [tech]);

  const totalReviews = tech?.total_ratings || 0;

  return (
    <div className="bg-white p-6 rounded-xl shadow-2xl border-t-4 border-blue-600">
      <div className="flex items-center mb-4 border-b pb-4">
        <img
          src={tech.icon ?? ""}
          alt={`${tech.name} Logo`}
          className="w-16 h-16 object-contain rounded-lg mr-4 bg-gray-100 p-2 border"
        />
        <div>
          <h1 className="text-3xl font-extrabold text-gray-900">{tech.name}</h1>
          <p className="text-sm font-medium text-blue-600 flex items-center mt-1">
            <Cpu className="w-4 h-4 mr-1" /> CORE TECHNOLOGY
          </p>
        </div>
      </div>

      <div className="flex flex-col items-center justify-center py-6 border-b border-gray-100 mb-4">
        <p className="text-sm font-semibold text-gray-500 mb-1">
          Community Average Rating
        </p>
        <div className="flex items-center space-x-2">
          <span className="text-6xl font-black text-blue-700">{avgRating}</span>
          <div className="flex flex-col">
            <StarRating rating={+avgRating} />
            <p className="text-sm text-gray-500 mt-1">
              ({totalReviews} reviews)
            </p>
          </div>
        </div>
      </div>

      <div className="space-y-3 mb-6">
        <h3 className="text-lg font-bold text-gray-800 mb-4">Description</h3>
        <p>{tech?.description}</p>
      </div>

      <button
        onClick={() => setIsDrawerOpen(true)}
        className="w-full flex items-center justify-center px-4 py-3 bg-blue-600 text-white font-semibold rounded-lg shadow-md hover:bg-blue-700 transition duration-150 transform hover:scale-[1.01] focus:outline-none focus:ring-4 focus:ring-blue-500 focus:ring-opacity-50"
      >
        <Star className="w-5 h-5 mr-2 fill-yellow-400 text-yellow-400" />
        Rate This Technology Now
      </button>
    </div>
  );
};
