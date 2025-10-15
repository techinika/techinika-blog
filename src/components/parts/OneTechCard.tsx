"use client";

import { TrendingTechnology } from "@/types/article";
import { useMemo } from "react";
import { Separator } from "../ui/separator";
import { Card, CardContent, CardFooter, CardHeader } from "../ui/card";

export const TechCard = ({ tech }: { tech: TrendingTechnology }) => {
  const avgRating = useMemo(() => {
    const total =
      tech.avg_practicability +
      tech.avg_innovation +
      tech.avg_adaptability +
      tech.avg_difficulty;
    return (total / 4).toFixed(1);
  }, [tech]);

  return (
    <Card className="bg-gray-50 hover:bg-gray-100 transition duration-300 transform hover:-translate-y-1 cursor-pointer">
      <CardHeader>
        <div className="text-5xl text-center flex items-center justify-center">
          <img src={tech?.icon ?? ""} className="h-10 w-10" />
        </div>
        <h3 className="text-xl font-bold text-blue-600 text-center py-2">
          {tech.name}
        </h3>
      </CardHeader>
      <CardContent className="h-15 overflow-hidden">
        <p className="text-sm text-gray-500">{tech.description}</p>
      </CardContent>

      <Separator />

      <CardFooter className="flex justify-between items-center">
        <div className="text-start">
          <p className="text-xs">Avg. Score</p>
          <p className="text-xl font-bold text-gray-600">{avgRating}</p>
        </div>
        <div className="text-right">
          <p className="text-xs">Total Ratings</p>
          <p className="text-xl font-bold text-gray-600">
            {tech.total_ratings.toLocaleString() || 0}
          </p>
        </div>
      </CardFooter>
    </Card>
  );
};
