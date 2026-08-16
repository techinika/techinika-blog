"use client";

import { useMemo } from "react";
import { Cpu, Star } from "lucide-react";
import Image from "next/image";
import { TrendingTechnology } from "@/types/technology";
import { StarRating } from "@/components/ui/star-rating";
import { Button } from "@/components/ui/button";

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
    <div className="bg-white p-6 rounded-xl shadow-2xl border-t-4 border-primary">
      <div className="flex items-center mb-4 border-b pb-4">
        <Image
          src={tech.icon ?? ""}
          alt={`${tech.name} Logo`}
          width={64}
          height={64}
          className="w-16 h-16 object-contain rounded-lg mr-4 bg-gray-100 p-2 border"
        />
        <div>
          <h1 className="text-3xl font-extrabold text-gray-900">{tech.name}</h1>
          <p className="text-sm font-medium text-primary flex items-center mt-1">
            <Cpu className="w-4 h-4 mr-1" /> CORE TECHNOLOGY
          </p>
        </div>
      </div>

      <div className="flex flex-col items-center justify-center py-6 border-b border-gray-100 mb-4">
        <p className="text-sm font-semibold text-gray-500 mb-1">
          Community Average Rating
        </p>
        <div className="flex items-center space-x-2">
          <span className="text-6xl font-black text-primary">{avgRating}</span>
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

      <Button
        onClick={() => setIsDrawerOpen(true)}
        className="w-full flex items-center justify-center px-4 py-3 bg-primary text-white font-semibold rounded-lg shadow-md transition duration-150 transform hover:scale-[1.01] focus:outline-none focus:ring-4 focus:ring-opacity-50"
      >
        <Star className="w-5 h-5 mr-2 fill-yellow-400 text-yellow-400" />
        Rate This Technology Now
      </Button>
    </div>
  );
};
