"use client";

import { TrendingTechnology } from "@/types/article";
import { StarRating } from "../ui/star-rating";
import { Button } from "../ui/button";
import { useMemo } from "react";
import { RatingSlider } from "../ui/rating-slider";
import { Star } from "lucide-react";

export const TechDetails = ({
  tech,
  setIsDrawerOpen,
}: {
  tech: TrendingTechnology;
  setIsDrawerOpen: (open: boolean) => void;
}) => {
  const avgRating = useMemo(() => {
    const total =
      tech.avg_practicability +
      tech.avg_innovation +
      tech.avg_adaptability +
      tech.avg_difficulty;
    return (total / 4).toFixed(1);
  }, [tech]);

  return (
    <div className="w-full p-6 space-y-8 bg-white border-r border-gray-100 rounded-xl md:shadow-lg md:rounded-r-none md:p-8">
      <div className="flex items-center space-x-4">
        <img
          className="p-3 bg-indigo-50 rounded-full w-15 h-15"
          src={tech.icon ?? ""}
        />
        <h1 className="text-2xl font-extrabold text-gray-900">{tech.name}</h1>
      </div>

      <div className="space-y-4">
        <h2 className="text-lg font-semibold text-gray-800 border-b pb-2">
          Quick Facts
        </h2>
        <div className="grid grid-cols-2 gap-4 text-sm">
          <div className="flex flex-col">
            <span className="text-gray-500">Community Score</span>
            <StarRating rating={+avgRating} />
          </div>
        </div>
      </div>

      <div className="space-y-4">
        <h2 className="text-lg font-semibold text-gray-800 border-b pb-2">
          Rating Details
        </h2>
        <div className="grid grid-cols-2 gap-4 text-sm">
          <RatingSlider
            criterion="Practicality"
            value={tech.avg_practicability}
          />
          <RatingSlider criterion="Innovation" value={tech.avg_innovation} />
          <RatingSlider criterion="Useful" value={tech.avg_usefulness} />
          <RatingSlider criterion="Difficulty" value={tech.avg_difficulty} />
          <RatingSlider
            criterion="Adaptability"
            value={tech.avg_adaptability}
          />
        </div>
      </div>

      <div className="space-y-4">
        <h2 className="text-lg font-semibold text-gray-800 border-b pb-2">
          Detailed Description
        </h2>
        <p className="text-gray-600 leading-relaxed text-sm">
          {tech.description}
        </p>
      </div>

      <Button
        onClick={() => setIsDrawerOpen(true)}
        className="w-full py-3 text-white rounded-lg shadow transition duration-150 flex items-center justify-center font-bold text-lg"
        size="lg"
      >
        <Star className="h-5 w-5" /> Rate This Technology
      </Button>
    </div>
  );
};
